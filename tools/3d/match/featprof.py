"""Measure the wound's features in a render against the reference frame, so dials are set from numbers, not by eye.
usage: python3 featprof.py ref.png ours.jpg [ours2.jpg ...]
  red:    the inflamed lobes (Lab a* > 150 on OpenCV's 0-255 scale, L > 70): area, IoU with the reference, and the
          left/right edge error per 100 px row (ours - ref, px; + = ours further right)
  thread: the stitches (HSV s < 45, v > 150, opened 5 px): area, thickness (2 x p95 of the distance transform) and median
          colour, BGR
  yellow: the healing fill (Lab b* > 170, L > 140): area
(At 15 s judging by eye said our thread was too thin; measured it was 21 px against the reference's 18, and the
thicker thread made the wound score worse. Measure first.)"""
import sys
import numpy as np, cv2


def red(a):
    lab = cv2.cvtColor(a, cv2.COLOR_BGR2LAB).astype(int)
    return (lab[..., 1] > 150) & (lab[..., 0] > 70)


def thread(a):
    hsv = cv2.cvtColor(a, cv2.COLOR_BGR2HSV).astype(int)
    m = (hsv[..., 1] < 45) & (hsv[..., 2] > 150)
    return cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5))) > 0


def yellow(a):
    lab = cv2.cvtColor(a, cv2.COLOR_BGR2LAB).astype(int)
    return (lab[..., 2] > 170) & (lab[..., 0] > 140)


def thread_stats(a):
    m = thread(a)
    dt = cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 5)
    th = 2 * np.percentile(dt[dt > 0], 95) if (dt > 0).any() else 0.0
    return m.sum(), th, np.median(a[m], 0) if m.any() else np.zeros(3)


r = cv2.imread(sys.argv[1])
R = red(r)
n, th, col = thread_stats(r)
print('ref    red %6d  thread %6d px %4.1f thick BGR %s  yellow %6d' % (R.sum(), n, th, col.astype(int), yellow(r).sum()))
for f in sys.argv[2:]:
    a = cv2.imread(f)
    if a.shape != r.shape:
        a = cv2.resize(a, (r.shape[1], r.shape[0]))
    O = red(a)
    n, th, col = thread_stats(a)
    print('%-6s red %6d IoU %.2f  thread %6d px %4.1f thick BGR %s  yellow %6d' % (
        f.split('/')[-1][:6], O.sum(), (R & O).sum() / max((R | O).sum(), 1), n, th, col.astype(int), yellow(a).sum()))
    le, re_ = [], []
    for y in range(100, r.shape[0], 100):
        xr, xo = np.nonzero(R[y])[0], np.nonzero(O[y])[0]
        if len(xr) and len(xo):
            le.append(int(xo.min() - xr.min())); re_.append(int(xo.max() - xr.max()))
    if le:
        print('       red edge err L', le, ' R', re_, ' rms %.0f / %.0f' % (np.sqrt(np.mean(np.square(le))), np.sqrt(np.mean(np.square(re_)))))
