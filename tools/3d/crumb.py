"""Isotropic albedo mottle for the skin ('crumb'): soft pale and darker blotches with no direction.

    python3 tools/3d/crumb.py out/<cache>        -> <cache>/skin_crumb.png (uint16, same UV as skin_albedo, 0.5 = none)

Why (Dec 13, p82 at 6x, far left x 120-260 y 1000-1200): the reference's texture there is crumbly pale-pink blotches,
1-3 px to 8 px, round (d/dy : d/dx 0.6-0.9 at 1-3 px), its pale lobes less red AND less yellow than the skin around
them, a little darker in narrow valleys (skew -0.35 at 5.6 px). Ours there is the sideways streak and flake layers of
skin_maps (ratio 1.9 at 1 px, +25 % energy at 2.8 px, pale-skewed +0.3). The relief version of an isotropic layer
(iso_relief.py) read as brown goosebumps on the left (p67): the reference's far left is colour, not bumps, so this one
is albedo only. Placed by a zone (skin_crumbz.png or a uniform CRUMB_Z in scene_v2).

Uses skin_maps' grid and noise, its own random stream (seed + 307): the other maps are untouched.
"""
import os
import sys
import json
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import skin_maps as SM

LO, HI = (float(v) for v in os.environ.get('CRUMB_BAND', '0.00030,0.0012').split(','))   # blotch wavelengths (m)
COARSE = float(os.environ.get('CRUMB_COARSE', 0.5))    # share of a 1-3 mm band under it (the 5-8 px blotches)
VALLEY = float(os.environ.get('CRUMB_VALLEY', 0.1))    # skew toward narrow dark valleys and broad pale tops (0 = symmetric)


def build(cache, seed=None):
    meta = json.load(open(os.path.join(cache, 'skin_meta.json')))
    seed = meta['seed'] if seed is None else seed
    rng = np.random.default_rng(seed + 307)
    nu, nv = meta['size']
    shape = (nv, nu)
    n = SM.band_noise(shape, LO, HI, rng)
    if COARSE > 0:
        n = n + COARSE * SM.band_noise(shape, 0.001, 0.003, rng)
    n /= n.std() + 1e-12
    if VALLEY > 0:       # pale tops broad and round, the darker valleys between them narrow: skew about -6 x VALLEY
        n = n - VALLEY * (n ** 2 - 1)      # (a soft-plus at 0.35 gave -1.45, four times the reference's)
    n -= n.mean(); n /= n.std() + 1e-12
    from PIL import Image
    c16 = np.clip(0.5 + n / 8.0, 0, 1)        # +-4 sigma
    out = os.path.join(cache, 'skin_crumb.png')
    Image.fromarray((c16[::-1] * 65535 + 0.5).astype(np.uint16)).save(out)
    print('wrote', out, 'skew %.2f' % float((n ** 3).mean()), 'clipped %.4f' % float((np.abs(n) > 4).mean()))


if __name__ == '__main__':
    build(os.path.abspath(sys.argv[1]))
