"""Sparse raised papules for the skin: the reference's low-left skin (x 240-600, y 1320-1920) carries 3-4x more small
bright bumps (3-25 px blobs 10 % above the 15 px median) than ours: domes ~0.3-0.5 mm across, 3-5 mm apart, each with
a lit top and a short dark side under the key. iso_relief's bumps are a dense fine field beside the cut; this is a
separate, sparse, taller layer with its own zone map (skin_papz.png, fit_skin_tone.py --only=papule).

    python3 tools/3d/papules.py out/<cache>      -> <cache>/skin_paph.png (uint16, same UV and H_RANGE as skin_height)

Own random stream (seed + 307): the other maps are untouched.
"""
import os
import sys
import json
import numpy as np
from scipy.spatial import cKDTree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import skin_maps as SM

SP = float(os.environ.get('PAP2_SP', 0.0030))        # lattice spacing (m): the reference shows 3-5 mm between bumps
KEEP = float(os.environ.get('PAP2_KEEP', 0.7))       # share of lattice points that carry a bump
R = float(os.environ.get('PAP2_R', 0.00018))         # median dome radius (m): 0.3-0.5 mm across
H = tuple(float(v) for v in os.environ.get('PAP2_H', '0.00008,0.00020').split(','))   # dome height range (m)


def build(cache, seed=None):
    meta = json.load(open(os.path.join(cache, 'skin_meta.json')))
    seed = meta['seed'] if seed is None else seed
    rng = np.random.default_rng(seed + 307)
    nu, nv = meta['size']
    T = SM.TEXEL
    uu = (np.arange(nu) + 0.5) * T
    vv = (np.arange(nv) + 0.5) * T
    out = np.zeros((nv, nu), np.float32)
    pts = SM.jittered(SP, rng, 0.5, angle=np.radians(23))
    pts = pts[rng.random(len(pts)) < KEEP]
    r = rng.lognormal(np.log(R), 0.25, len(pts)).astype(np.float32)
    h = rng.uniform(H[0], H[1], len(pts)).astype(np.float32)
    tree = cKDTree(pts)
    for j0 in range(0, nv, 512):
        j1 = min(j0 + 512, nv)
        Q = np.c_[np.tile(uu, j1 - j0), np.repeat(vv[j0:j1], nu)]
        d, i = tree.query(Q, k=1, workers=-1)
        d = d.reshape(j1 - j0, nu).astype(np.float32); i = i.reshape(j1 - j0, nu)
        out[j0:j1] = h[i] * np.exp(-1.6 * (d / r[i]) ** 2)
    HR = meta['H_RANGE']
    from PIL import Image
    h16 = np.clip(out / HR + 0.5, 0, 1)          # 0.5 = flat skin; domes only rise
    path = os.path.join(cache, 'skin_paph.png')
    Image.fromarray((h16[::-1] * 65535 + 0.5).astype(np.uint16)).save(path)
    print('wrote', path, 'bumps', len(pts), 'max %.0f um' % (out.max() * 1e6), 'clipped %.4f' % (out > HR / 2).mean())


if __name__ == '__main__':
    build(os.path.abspath(sys.argv[1]))
