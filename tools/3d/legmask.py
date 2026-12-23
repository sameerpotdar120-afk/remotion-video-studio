"""Which pixels see the leg (the camera ray meets the skin) at reference resolution, for post.py's far-object blur.

Run: python3 tools/3d/legmask.py <out.png> [step]   (ray-marched at 1/step resolution, then upsampled)
The far leg and its shorts sit ~2x the focus distance away, so the reference blurs them by tens of px; a blur by screen
position alone left them sharp. Pixels that are opaque in the render but miss the leg (above the scissors) are far."""
import os, sys, time
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from leg import Leg
import suture, rig

out = sys.argv[1]; step = int(sys.argv[2]) if len(sys.argv) > 2 else 8
leg, cam = rig.setup(Leg, suture.plan)
t0 = time.time()
ys, xs = np.mgrid[step // 2:1920:step, step // 2:1080:step]
px, py = xs.ravel().astype(float), ys.ravel().astype(float)
hit = np.zeros(px.shape, bool)
# march from 6 cm in front of the solved camera distance to 14 cm past it, 0.5 mm steps. (Dec 15: a fixed 0.40 -> 0.60 m
# started INSIDE the leg once the shot pushed in to 0.377 m at 13.0 s: every ray read 0.40, post blurred the whole frame)
d0, d1 = cam.dist - 0.06, cam.dist + 0.14
d = np.full(px.shape, d0)
for _ in range(int((d1 - d0) / 0.0005) + 1):
    m = ~hit & (d < d1)
    if not m.any():
        break
    inside = leg.sdf(cam.ray_point(px[m], py[m], d[m])) < 0
    idx = np.nonzero(m)[0]; hit[idx[inside]] = True
    d[idx[~inside]] += 0.0005
mask = hit.reshape(ys.shape).astype(np.float32)
img = Image.fromarray((mask * 255).astype(np.uint8)).resize((1080, 1920), Image.BILINEAR)
img.save(out)
# depth along the view axis where the ray meets the skin (nan where it misses), for post.py's thin-lens blur floor
dep = np.where(hit, d, np.nan).reshape(ys.shape).astype(np.float32)
np.savez_compressed(os.path.splitext(out)[0] + '_depth.npz', depth=dep, step=step, cam_dist=cam.dist)   # cam_dist: post's focus follows it
print('legmask', out, 'hit', round(hit.mean(), 3), round(time.time() - t0, 1), 's')
