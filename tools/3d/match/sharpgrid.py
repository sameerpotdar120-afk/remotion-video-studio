"""Sharpness match per patch: |log(ours/ref)| of fine (0-1.5 px) and mid (1.5-6 px) high-pass std, 120x160 px cells,
cells where the reference has texture (mid std > 1) only. Lower is better; prints the mean and the signed mean (>0 = ours
too sharp). usage: sharpgrid.py ref.png img1 [img2...] [--map]   (--map prints the fine log-ratio grid of the last image)"""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as g


def bands(p):
    a = np.asarray(Image.open(p).convert('L').resize((1080, 1920)), float)
    return a - g(a, 1.5), g(a, 1.5) - g(a, 6)


def cells(x):
    return np.array([[x[y:y + 160, c:c + 120].std() for c in range(0, 1080, 120)] for y in range(0, 1920, 160)])


args = [a for a in sys.argv[1:] if not a.startswith('--')]
rf, rm = (cells(b) for b in bands(args[0]))
ok = rm > 1.0
for p in args[1:]:
    of, om = (cells(b) for b in bands(p))
    lf, lm = np.log((of + .3) / (rf + .3)), np.log((om + .3) / (rm + .3))
    print('%-14s fine %.3f (%+.3f)  mid %.3f (%+.3f)' % (p.split('/')[-1], np.abs(lf[ok]).mean(), lf[ok].mean(),
                                                         np.abs(lm[ok]).mean(), lm[ok].mean()))
if '--map' in sys.argv:
    for r, row in enumerate(lf):
        print('%4d ' % (r * 160) + ' '.join('%+5.1f' % v if ok[r, c] else '   . ' for c, v in enumerate(row)))
