"""Keep a rebuilt albedo's broad tone: rescale <new>/skin_albedo_raw.png so its local mean (per channel, gaussian
SIG texels of 0.07 mm) equals <ref>/skin_albedo.png's, and write <new>/skin_albedo.png. The fitted maps
(skin_ery, skin_detail, skin_speck, skin_flakez) were measured on the old albedo; this keeps them valid when only the
fine structure changed. Use SIG 115 (8 mm) when the change is colour at 0.4-6 mm (SM_TAN_COUPLE), so that is kept.

usage: python3 alb_match.py out/3d_cache_v10e out/3d_cache_v11e [SIG]"""
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G

Image.MAX_IMAGE_PIXELS = None
SIG = float(sys.argv[3]) if len(sys.argv) > 3 else 30.0
o = np.asarray(Image.open(sys.argv[1] + '/skin_albedo.png').convert('RGB')).astype(np.float32)
n = np.asarray(Image.open(sys.argv[2] + '/skin_albedo_raw.png').convert('RGB')).astype(np.float32)
k = np.stack([G(o[..., c], SIG) / np.maximum(G(n[..., c], SIG), 1) for c in range(3)], -1)
print('ratio p1/p50/p99', np.percentile(k, [1, 50, 99]).round(3))
Image.fromarray((np.clip(n * k, 0, 255) + 0.5).astype(np.uint8)).save(sys.argv[2] + '/skin_albedo.png')
