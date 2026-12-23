"""Thread width and brightness per loop: FWHM of profiles across each white stroke's skeleton, plus its peak.
Run: python3 tools/3d/thread_width.py <image> [x0,y0,x1,y1]   (default box: the stitch line of the 5.6 s frame)
Match brightness before width: a dimmer, softer tube measures wider at FWHM yet looks thinner.
--total: FWHM of the desaturation profile instead, which takes in the grey shaded underside (skin is orange, the
thread grey to white; brightness alone sees only the lit top, and the overlay of a centreline on it looks offset)."""
import sys, cv2, numpy as np
from scipy import ndimage as nd
from skimage.morphology import skeletonize


def run(path, box=(400, 540, 740, 1400), total=False):
    im = cv2.imread(path).astype(float); g = im.mean(2)
    x0, y0, x1, y1 = box; roi = g[y0:y1, x0:x1]
    des = (1 - (im.max(2) - im.min(2)) / np.maximum(im.max(2), 1))[y0:y1, x0:x1]
    prof_img, thr = (des, 0.15) if total else (roi, 30)
    sat = (im.max(2) - im.min(2))[y0:y1, x0:x1]
    m = nd.binary_opening((roi > 175) & (sat < 55), iterations=1)
    lab, n = nd.label(m); res = []
    for i in range(1, n + 1):
        c = lab == i
        if c.sum() < 150:
            continue
        sk = np.argwhere(skeletonize(c)); ws, pk = [], []
        for k in range(2, len(sk) - 2, 2):
            yy, xx = sk[k]
            nb = sk[(np.abs(sk[:, 0] - yy) <= 3) & (np.abs(sk[:, 1] - xx) <= 3)]
            if len(nb) < 3:
                continue
            t = np.linalg.svd(nb - nb.mean(0))[2][0]; nrm = np.array([-t[1], t[0]])
            ts = np.arange(-9, 9.01, 0.25)
            pts = (np.array([yy, xx])[None] + ts[:, None] * nrm[None]).T
            pr = nd.map_coordinates(prof_img, pts, order=1)
            bg = np.median(np.r_[pr[:8], pr[-8:]]); pkv = pr[len(ts) // 2 - 4:len(ts) // 2 + 5].max()
            if pkv - bg < thr:
                continue
            above = ts[pr > bg + (pkv - bg) / 2]
            ws.append(above.max() - above.min())
            pk.append(nd.map_coordinates(roi, pts, order=1)[len(ts) // 2 - 4:len(ts) // 2 + 5].max())
        if ws:
            res.append((int(sk[:, 0].mean()) + y0, round(float(np.median(ws)), 2), int(np.median(pk))))
    return res


if __name__ == '__main__':
    total = '--total' in sys.argv; args = [a for a in sys.argv[1:] if a != '--total']
    box = tuple(int(v) for v in args[1].split(',')) if len(args) > 1 else (400, 540, 740, 1400)
    r = run(args[0], box, total)
    for y, w, p in r:
        print('row %4d  width %.2f px  peak %d' % (y, w, p))
    if r:
        print('median width %.2f px, peak %d' % (np.median([x[1] for x in r]), np.median([x[2] for x in r])))
