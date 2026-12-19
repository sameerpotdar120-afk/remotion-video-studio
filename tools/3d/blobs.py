"""Dark and pale skin features per region: count per 1e4 clean-skin px, mean contrast (%), mean size (px), elongation.

    python3 tools/3d/blobs.py <reference.png> <ours.jpg> [--x0=X --y0=Y]     (ours may be a crop render)

A dark feature is a 2-60 px blob more than 9% below its 15-px local median, a pale one more than 6% above it. The
reference's skin texture is mostly PALE flakes and dots; ours was mostly dark dashes: count both, and their contrast.
"""
from __future__ import annotations

import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fit_skin_tone import clean_skin  # noqa: E402

REGIONS = {'left-smooth': (60, 650, 230, 1150), 'left-flaky': (240, 650, 500, 1150), 'right-lit': (640, 450, 840, 1150),
           'right-shade': (860, 450, 1020, 1150), 'low-left': (60, 1250, 480, 1750), 'top': (150, 330, 900, 600)}


def feats(a, m, sign, thr):
    L = a.mean(2)
    med = ndi.median_filter(L, size=15)
    c = sign * (L / np.maximum(med, 1) - 1)
    f = (c > thr) & m
    lab, n = ndi.label(f)
    if n == 0:
        return lab, np.zeros(0, bool), np.zeros(0), np.zeros(0), np.zeros(0)
    idx = np.arange(1, n + 1)
    size = ndi.sum(f, lab, idx)
    con = ndi.mean(c, lab, idx)
    sl = ndi.find_objects(lab)
    el = np.array([max(s[1].stop - s[1].start, 1) / max(s[0].stop - s[0].start, 1) for s in sl])
    ok = (size >= 2) & (size <= 60)
    return lab, ok, size, con, el


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    opt = dict(a[2:].split('=') for a in sys.argv[1:] if a.startswith('--'))
    R = np.asarray(Image.open(args[0]).convert('RGB')).astype(float)
    O = np.asarray(Image.open(args[1]).convert('RGB')).astype(float)
    if O.shape[0] > R.shape[0]:
        O = np.asarray(Image.fromarray(O.astype(np.uint8)).resize(R.shape[1::-1], Image.LANCZOS)).astype(float)
    x0, y0 = int(opt.get('x0', 0)), int(opt.get('y0', 0))
    h, w = O.shape[:2]
    Rc = R[y0:y0 + h, x0:x0 + w]
    m = clean_skin(Rc) & clean_skin(O)
    # (clean_skin drops pixels below 0.85 x local median as shadow: dark specks must stay in, so redo it loosely)
    skin = lambda a: (a[..., 0] - a[..., 2] > 15) & (a.mean(2) > 40) & ~ndi.binary_dilation(a[..., 1] < 45, iterations=25)
    m = skin(Rc) & skin(O)
    print('%-12s %-34s %-34s' % ('region', 'ref dark n/con/size/el | pale', 'ours dark | pale'))
    res = {}
    for nm, a in (('ref', Rc), ('ours', O)):
        res[nm] = [feats(a, m, -1, 0.09), feats(a, m, 1, 0.06)]
    for rn, (bx0, by0, bx1, by1) in REGIONS.items():
        bx0, bx1, by0, by1 = bx0 - x0, bx1 - x0, by0 - y0, by1 - y0
        if bx0 < 0 or by0 < 0 or bx1 > w or by1 > h:
            continue
        area = m[by0:by1, bx0:bx1].sum()
        out = []
        for nm in ('ref', 'ours'):
            for lab, ok, size, con, el in res[nm]:
                ids = np.unique(lab[by0:by1, bx0:bx1]); ids = ids[ids > 0] - 1
                ids = ids[ok[ids]] if len(ids) else ids
                out.append('%5.1f %4.1f %4.1f %3.1f' % (len(ids) / max(area, 1) * 1e4, 100 * con[ids].mean() if len(ids) else 0,
                                                     size[ids].mean() if len(ids) else 0, np.median(el[ids]) if len(ids) else 0))
        print('%-12s %s | %s    %s | %s' % ((rn,) + tuple(out)))


if __name__ == '__main__':
    main()
