"""Skin texture amplitude per column band: fine and mid band-pass contrast (%) and the horizontal/vertical ratio.

    python3 tools/3d/texture_amp.py <reference.png> <ours.jpg> [y0 y1] [--x0=X --y0=Y]   (ours may be a crop)

fine = |G(0.7) - G(1.5)| of log lightness, mid = |G(1.5) - G(5)|, mean over clean skin (no thread, steel, cut or cast
shadow in either image), in % of lightness. h/v = mean |d/dy| / mean |d/dx| of the mid band: above 1 the texture runs
in horizontal ridges (flakes round the leg), below 1 in vertical streaks. A crop render passes its offset with --x0/--y0.
"""
from __future__ import annotations

import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fit_skin_tone import clean_skin  # noqa: E402


def bands(a):
    L = np.log(a.mean(2) + 4.0)
    g07, g15, g5 = (ndi.gaussian_filter(L, s) for s in (0.7, 1.5, 5.0))
    return g07 - g15, g15 - g5


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    opt = dict(a[2:].split('=') for a in sys.argv[1:] if a.startswith('--'))
    R = np.asarray(Image.open(args[0]).convert('RGB')).astype(float)
    O = np.asarray(Image.open(args[1]).convert('RGB')).astype(float)
    x0, y0 = int(opt.get('x0', 0)), int(opt.get('y0', 0))
    if O.shape[0] > R.shape[0]:                       # a full render at a higher resolution
        O = np.asarray(Image.fromarray(O.astype(np.uint8)).resize(R.shape[1::-1], Image.LANCZOS)).astype(float)
    h, w = O.shape[:2]
    R = R[y0:y0 + h, x0:x0 + w]
    ya, yb = (int(args[2]), int(args[3])) if len(args) > 3 else (y0, y0 + h)
    ya, yb = max(ya - y0, 0), min(yb - y0, h)
    m = clean_skin(R) & clean_skin(O)
    m[:, :8] = m[:, -8:] = False; m[:8] = m[-8:] = False
    out = []
    for name, a in (('ref', R), ('ours', O)):
        f, md = bands(a)
        gy, gx = np.abs(np.diff(md, axis=0))[:, :-1], np.abs(np.diff(md, axis=1))[:-1]
        row = []
        for x in range(0, w - 30, 60):
            sl = (slice(ya, yb), slice(x, x + 60))
            mm = m[sl]
            if mm.sum() < 800:
                row.append(None); continue
            hv = gy[ya:yb - 1, x:x + 60][mm[:-1, :gy[ya:yb - 1, x:x + 60].shape[1]]].mean() / \
                gx[ya:yb - 1, x:x + 60][mm[:-1, :gx[ya:yb - 1, x:x + 60].shape[1]]].mean()
            row.append((100 * np.abs(f[sl])[mm].mean(), 100 * np.abs(md[sl])[mm].mean(), hv))
        out.append(row)
    print('x(abs)  ref f/m/hv        ours f/m/hv')
    for i, (r, o) in enumerate(zip(*out)):
        if r is None:
            continue
        print('%4d   %.2f %.2f %.2f    %.2f %.2f %.2f' % ((x0 + i * 60,) + r + o))


if __name__ == '__main__':
    main()
