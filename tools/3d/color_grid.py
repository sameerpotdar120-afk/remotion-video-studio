"""Colour error per cell on skin: CIELAB delta E of the cell means, reference vs ours, worst cells first.

    python3 tools/3d/color_grid.py <reference.png> <ours.jpg> [cell=60] [top=15]
Prints a map of delta E (one char per cell: . <3, - <6, + <10, # >=10) and the worst cells with dL, da, db
(da > 0: ours should be redder, db > 0: ours should be yellower). Skin cells only (no sky, steel, thread, cut).
"""
from __future__ import annotations

import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi


def lab(rgb):
    c = rgb / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ M.T / np.array([0.9505, 1.0, 1.089])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def main():
    R = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
    O = np.asarray(Image.open(sys.argv[2]).convert('RGB').resize(R.shape[1::-1], Image.LANCZOS)).astype(float)
    cell = int(sys.argv[3]) if len(sys.argv) > 3 else 60
    top = int(sys.argv[4]) if len(sys.argv) > 4 else 15
    sk = lambda a: (a[..., 0] - a[..., 2] > 15) & (a.mean(2) > 40) & ~ndi.binary_dilation(a[..., 1] < 45, iterations=8)
    m = sk(R) & sk(O)
    LR, LO = lab(R), lab(O)
    H, W = m.shape
    rows, worst = [], []
    for y in range(0, H - cell + 1, cell):
        line = ''
        for x in range(0, W - cell + 1, cell):
            mm = m[y:y + cell, x:x + cell]
            if mm.sum() < cell * cell * 0.5:
                line += ' '; continue
            d = LR[y:y + cell, x:x + cell][mm].mean(0) - LO[y:y + cell, x:x + cell][mm].mean(0)
            e = np.linalg.norm(d)
            line += '.' if e < 3 else '-' if e < 6 else '+' if e < 10 else '#'
            worst.append((e, x, y, d))
        rows.append('%4d %s' % (y, line))
    print('\n'.join(rows))
    es = np.array([w[0] for w in worst])
    print('mean dE %.2f  median %.2f  p90 %.2f  cells %d' % (es.mean(), np.median(es), np.percentile(es, 90), len(es)))
    for e, x, y, d in sorted(worst, key=lambda w: -w[0])[:top]:
        print('x %4d y %4d  dE %4.1f  dL %+5.1f da %+5.1f db %+5.1f' % (x, y, e, *d))


if __name__ == '__main__':
    main()
