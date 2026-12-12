"""Isotropic relief layer for the skin: discrete raised bumps and a fine orange peel, no direction.

    python3 tools/3d/iso_relief.py out/<cache>        -> <cache>/skin_isoh.png (uint16, same UV and H_RANGE as skin_height)

Why (Dec 12, orientation map orimap.py, 1 px band, d/dy^2 : d/dx^2 in 40 px windows): the reference's fine texture is
horizontal in the dry band (2-3.4) and far right (2.4-3.3) but isotropic beside the cut and at the far left (0.6-1.2):
there it is small raised bumps lit by the key, not streaks. Ours ran 1.5-4 everywhere, because every detail layer in
skin_maps is stretched round the leg and one amplitude map (skin_detail.png) scales them all. This layer is placed by
its own zone map (skin_isoz.png, fit_skin_tone.py --only=orient), so the two can be mixed region by region.

Uses skin_maps' grid (TEXEL, spans) and noise helpers, its own random stream (seed + 211): the other maps are untouched.
"""
import os
import sys
import json
import numpy as np
from scipy.spatial import cKDTree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import skin_maps as SM

PAP_SP = float(os.environ.get('ISO_PAP_SP', 0.00055))    # bump spacing (m): the reference shows ~5 px between bumps
PAP_KEEP = float(os.environ.get('ISO_PAP_KEEP', 0.6))    # share of lattice points that carry a bump
PAP_R = float(os.environ.get('ISO_PAP_R', 0.00013))      # median bump radius (m): 2-4 px across at this distance
PAP_H = tuple(float(v) for v in os.environ.get('ISO_PAP_H', '0.000010,0.000030').split(','))   # bump height range (m)
PEEL = float(os.environ.get('ISO_PEEL', 0.000004))       # fine orange peel std (m), 0.25-0.7 mm


def build(cache, seed=None):
    meta = json.load(open(os.path.join(cache, 'skin_meta.json')))
    seed = meta['seed'] if seed is None else seed
    rng = np.random.default_rng(seed + 211)
    nu, nv = meta['size']
    shape = (nv, nu)
    T = SM.TEXEL
    uu = (np.arange(nu) + 0.5) * T
    vv = (np.arange(nv) + 0.5) * T
    H = np.zeros(shape, np.float32)
    # discrete domes, placed on a jittered lattice (no direction), each its own size and height
    # (an axis-aligned lattice at 0.45 jitter showed as rows round the leg at 2x: turned 37 deg, full jitter)
    pts = SM.jittered(PAP_SP, rng, 0.5, angle=np.radians(37))
    pts = pts[rng.random(len(pts)) < PAP_KEEP]
    r = rng.lognormal(np.log(PAP_R), 0.30, len(pts)).astype(np.float32)
    h = rng.uniform(PAP_H[0], PAP_H[1], len(pts)).astype(np.float32)
    tree = cKDTree(pts)
    for j0 in range(0, nv, 512):                         # in row blocks: 9.5 M texels at once is ~1 GB of query output
        j1 = min(j0 + 512, nv)
        Q = np.c_[np.tile(uu, j1 - j0), np.repeat(vv[j0:j1], nu)]
        d, i = tree.query(Q, k=1, workers=-1)
        d = d.reshape(j1 - j0, nu).astype(np.float32); i = i.reshape(j1 - j0, nu)
        H[j0:j1] = h[i] * np.exp(-1.6 * (d / r[i]) ** 2)
    # fine orange peel: skewed so the tops are round and the valleys narrow (what a raking light picks out)
    op = SM.band_noise(shape, 0.00025, 0.0007, rng)
    H += PEEL * (np.logaddexp(0, 2.2 * op) / 2.2 - 0.35)
    H -= H.mean()
    HR = meta['H_RANGE']
    from PIL import Image
    h16 = np.clip(H / HR + 0.5, 0, 1)
    out = os.path.join(cache, 'skin_isoh.png')
    Image.fromarray((h16[::-1] * 65535 + 0.5).astype(np.uint16)).save(out)
    print('wrote', out, 'bumps', len(pts), 'std %.1f um' % (H.std() * 1e6), 'clipped %.4f' % (np.abs(H) > HR / 2).mean())


if __name__ == '__main__':
    build(os.path.abspath(sys.argv[1]))
