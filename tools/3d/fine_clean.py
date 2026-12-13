"""Neutralise the fine tone map (skin_ery_fine.png) around cast shadows.

Run: TONE_FINE=1 SKIN_MAPS=<cache> python3 tools/3d/fine_clean.py <reference.png> <our_graded.jpg> [--dil=20] [--ymin=1300]

Why (Dec 13): the fine tone pass (fit_skin_tone.py, TONE_FINE=1, 10 px smoothing) drops cast shadows by a local test
(L < 0.85 x the 31 px median), but a penumbra a few px wide passes it, and where the reference's shadow sits a few px
off ours the ratio there is a shadow edge, not a skin tone. It baked an orange band and a cyan rim along the scissors'
shadow (crop cfr0: lit skin 145 -> 178 -> 176,137,97 -> 85,80,61 into the shadow; with SKIN_ERY_FINE=0 a clean
edge). This pulls the map to 1 wherever either image has a shadow edge within --dil px, blended by coverage.
"""
from __future__ import annotations

import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import fit_skin_tone as F  # noqa: E402
import rig  # noqa: E402
import suture  # noqa: E402
from leg import Leg  # noqa: E402


def shadow_edges(a, dil):
    L = a.mean(2)
    sh = L < 0.85 * ndi.median_filter(L, size=31)
    sh |= L < 0.85 * ndi.median_filter(L[::2, ::2], size=61).repeat(2, 0).repeat(2, 1)[:L.shape[0], :L.shape[1]]
    sh = ndi.binary_opening(sh, iterations=1)
    return ndi.binary_dilation(sh, iterations=dil)


def main():
    assert F.TONE_FINE, 'run with TONE_FINE=1'
    ref_p, our_p = sys.argv[1], sys.argv[2]
    dil = int(next((v.split('=')[1] for v in sys.argv if v.startswith('--dil=')), 20))
    R = np.asarray(Image.open(ref_p).convert('RGB')).astype(float)
    H, W = R.shape[:2]
    O = np.asarray(Image.open(our_p).convert('RGB').resize((W, H), Image.LANCZOS)).astype(float)
    skin = ((R[..., 0] - R[..., 2] > 15) | (O[..., 0] - O[..., 2] > 15))
    zone = (shadow_edges(R, dil) | shadow_edges(O, dil)) & skin
    # (--ymin: only below this row; the cut and the loops' shadows above keep the fine tone they were fitted for)
    zone[:int(next((v.split('=')[1] for v in sys.argv if v.startswith('--ymin=')), 0))] = False
    print('zone px', int(zone.sum()))
    ys, xs = np.nonzero(zone[::F.STEP, ::F.STEP]); ys *= F.STEP; xs *= F.STEP
    leg, cam = rig.setup(Leg, suture.plan)
    meta = json.load(open(os.path.join(F.CACHE, 'skin_meta.json')))
    _, cnt, cw = F.splat(leg, cam, meta, xs, ys, np.ones((len(xs), 1)))
    # coverage of each texel by the zone, against all skin samples that land in it
    ys_a, xs_a = np.nonzero(skin[::F.STEP, ::F.STEP]); ys_a *= F.STEP; xs_a *= F.STEP
    _, cnt_a, cw_a = F.splat(leg, cam, meta, xs_a, ys_a, np.ones((len(xs_a), 1)))
    cov = np.clip(cw / np.maximum(cw_a, 1e-6), 0.0, 1.0)
    cov = ndi.gaussian_filter(cov, 1.0)
    path = os.path.join(F.CACHE, 'skin_ery_fine.png')
    M = np.asarray(Image.open(path).convert('RGB')).astype(float)[::-1] / 128.0
    M2 = M * (1 - cov[..., None]) + cov[..., None]
    print('texels touched (cov > 0.5)', int((cov > 0.5).sum()), 'of', cov.size,
          '| |M-1| mean there %.3f -> %.3f' % (np.abs(M - 1)[cov > 0.5].mean(), np.abs(M2 - 1)[cov > 0.5].mean()))
    F.save_map(M2, 'skin_ery_fine.png', False)


if __name__ == '__main__':
    main()
