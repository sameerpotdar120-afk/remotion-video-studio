"""Measure the inflamed red band around the cut in a reference frame: its rows, median colour and width per row.
usage: python3 match/redprof.py ref_t.png   (red = Lab a* > 24, L > 30; components centred at x 380-800)"""
import sys, cv2, numpy as np
from skimage.color import rgb2lab
from scipy import ndimage as ndi
im = cv2.imread(sys.argv[1])[..., ::-1]
lab = rgb2lab(im / 255.)
red = ndi.binary_opening((lab[..., 1] > 24) & (lab[..., 0] > 30), iterations=2)
lab_, n = ndi.label(red); sz = ndi.sum(red, lab_, range(1, n + 1)); big = np.argmax(sz) + 1
# keep the components near the cut column (x 380-800)
keep = np.zeros_like(red)
for i in range(1, n + 1):
    if sz[i - 1] < 500: continue
    ys, xs = np.nonzero(lab_ == i)
    if 380 < xs.mean() < 800: keep |= lab_ == i
ys = np.nonzero(keep.any(1))[0]
print('red rows', ys.min(), ys.max(), 'px', keep.sum(), 'median', np.median(im[keep], 0).astype(int))
for y in range(ys.min(), ys.max(), max(60, (ys.max() - ys.min()) // 12)):
    xs = np.nonzero(keep[y])[0]
    print(y, 'x', xs.min() if len(xs) else '-', xs.max() if len(xs) else '-', 'w', (xs.max() - xs.min()) if len(xs) else 0)
