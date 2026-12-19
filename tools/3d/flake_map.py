"""Rebuild only the big dry flakes (skin_flake.png) of a skin_maps cache, with other SM_FLAKE_* settings.

    SM_FLAKE_LO=0.0011 SM_FLAKE_HI=0.004 python3 tools/3d/flake_map.py out/<cache>

The same draw as skin_maps.build (its own random stream, seed + 101, band noise -> clip at SM_FLAKE_CUT), so a cache
built with these settings by skin_maps gets the same map; the other maps are untouched. A full skin_maps run takes
minutes and gigabytes and must not overlap a render; this takes seconds and ~0.5 GB.

Why (Dec 13, dry band x 250-400 y 700-900 at 3x): the reference's dry skin is pale plates 20-50 px long and 5-10 px
tall (about 1.8-4.5 mm x 0.45-0.9 mm), sideways (5.6 px band d/dy : d/dx 1.94); ours were 8-20 px dashes and the
5.6 px band ran round (1.05). The v12h band was 0.75-2.7 mm at 5:1.
"""
import os
import sys
import json
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import skin_maps as SM


def build(cache):
    meta = json.load(open(os.path.join(cache, 'skin_meta.json')))
    nu, nv = meta['size']
    fl_lo, fl_hi, fl_an, fl_cut = (float(os.environ.get(k, d)) for k, d in
                                   (('SM_FLAKE_LO', 0.0005), ('SM_FLAKE_HI', 0.0018), ('SM_FLAKE_ANISO', 4.0),
                                    ('SM_FLAKE_CUT', 0.6)))
    flk2 = SM.band_noise((nv, nu), fl_lo, fl_hi, np.random.default_rng(meta['seed'] + 101), aniso=fl_an)
    FLK = np.clip(flk2 - fl_cut, 0, 1.25) / 1.25
    from PIL import Image
    out = os.path.join(cache, 'skin_flake.png')
    Image.fromarray((np.clip(FLK, 0, 1)[::-1] * 255 + 0.5).astype(np.uint8)).save(out)
    print('wrote', out, 'band %.2f-%.2f mm aniso %.1f cut %.2f cover %.3f' % (fl_lo * 1e3, fl_hi * 1e3, fl_an, fl_cut,
                                                                         float((FLK > 0).mean())))


if __name__ == '__main__':
    build(os.path.abspath(sys.argv[1]))
