"""Compare a render with the reference in one crop: brightness and texture strength across the frame.

    python3 tools/3d/measure.py <ref.png> <ours.png|jpg> x0,y0,x1,y1

Ours may be the full frame or a BORDER crop of exactly that box. Per 50-px column it prints, for skin pixels only
(the thread and the dark gap are dropped):
- L: median lightness, the large-scale light/tone (fix with light, grade or the tone map)
- fine: std of (L - blur3), detail under ~0.3 mm at the 5.6 s scale (stubble, pores, flakes)
- mid: std of (blur3 - blur12), 0.3-1.2 mm (mottling, bumps, folds)
Read texture relative to L: if ours matches in absolute terms on a dark (grazing-lit) side but not on the lit side,
our texture is coming from relief and theirs from colour.
"""
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter


def lum(a):
    return a @ np.array([0.3, 0.59, 0.11], np.float32)


def profile(a):
    l = lum(a)
    sat = a.max(2) - a.min(2)
    ok = (l > 70) & ~((sat < 60) & (l > 170))
    col = np.array([np.median(l[:, i][ok[:, i]]) if ok[:, i].sum() > 20 else np.nan for i in range(l.shape[1])])
    hp = l - gaussian_filter(l, 3)
    hp2 = gaussian_filter(l, 3) - gaussian_filter(l, 12)
    def band(h):
        return np.array([np.std(h[:, i:i + 50][ok[:, i:i + 50]]) for i in range(0, l.shape[1], 50)])
    return col[::50], band(hp), band(hp2)


def main():
    ref = np.asarray(Image.open(sys.argv[1]).convert('RGB'), np.float32)
    ours = np.asarray(Image.open(sys.argv[2]).convert('RGB'), np.float32)
    x0, y0, x1, y1 = map(int, sys.argv[3].split(','))
    if ours.shape[0] != y1 - y0:
        ours = ours[y0:y1, x0:x1]
    ref = ref[y0:y1, x0:x1]
    for name, a in (('ref', ref), ('ours', ours)):
        L, f, m = profile(a)
        print('%-4s L   ' % name, ' '.join('%4.0f' % v for v in L))
        print('%-4s fine' % name, ' '.join('%4.1f' % v for v in f))
        print('%-4s mid ' % name, ' '.join('%4.1f' % v for v in m))


if __name__ == '__main__':
    main()
