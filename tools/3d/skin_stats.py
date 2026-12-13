"""Skin texture statistics of a render against the reference, in one window (reference px).

  dark / pale specks: share of pixels 6 L below / above their 6 px surround (1 px smoothed)
  colour slopes: Lab a, b and chroma regressed on L in a band-pass (high-pass 8 px; 4-20 px; 15-60 px). Real skin
  whose variation is melanin gets yellower and redder as it darkens (negative slopes; the 5.6 s reference: C/L -0.17
  at 8 px, b/L -0.38 at 4-20, -0.53 at 15-60); a plain albedo multiplier gives positive ones (lighter = more orange).

usage: python3 skin_stats.py REF.png RENDER.jpg x0,y0,x1,y1 [--crop=X0,Y0]   (--crop: RENDER is a crop starting there)"""
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
from skimage.color import rgb2lab


def window(path, box, origin=(0, 0), full=None):
    im = Image.open(path).convert('RGB')
    if full and origin == (0, 0):
        im = im.resize(full)
    a = np.asarray(im)
    x0, y0, x1, y1 = box
    return a[y0 - origin[1]:y1 - origin[1], x0 - origin[0]:x1 - origin[0]] / 255.


def stats(img):
    L = rgb2lab(img); L = np.dstack([L, np.hypot(L[..., 1], L[..., 2])])
    d = (G(L[..., 0], 1) - G(L[..., 0], 6))[8:-8, 8:-8]
    out = ['dark %.3f%% pale %.3f%%' % (100 * (d < -6).mean(), 100 * (d > 6).mean())]
    for name, f in (('hp8', lambda c: L[..., c] - G(L[..., c], 8)), ('4-20', lambda c: G(L[..., c], 4) - G(L[..., c], 20)),
                    ('15-60', lambda c: G(L[..., c], 15) - G(L[..., c], 60))):
        l = f(0)[20:-20, 20:-20].ravel()
        sl = [np.polyfit(l, f(c)[20:-20, 20:-20].ravel(), 1)[0] for c in (1, 2, 3)]
        out.append('%s: Lsd %.2f a/L %+.2f b/L %+.2f C/L %+.2f' % (name, l.std(), *sl))
    return ' | '.join(out)


if __name__ == '__main__':
    ref, ren, box = sys.argv[1], sys.argv[2], tuple(int(v) for v in sys.argv[3].split(','))
    org = next((tuple(int(v) for v in a.split('=')[1].split(',')) for a in sys.argv[4:] if a.startswith('--crop=')), (0, 0))
    r = window(ref, box)
    print('ref   ', stats(r))
    print('render', stats(window(ren, box, org, full=Image.open(ref).size)))
