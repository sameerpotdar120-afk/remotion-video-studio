"""Trace a coloured feature of a reference frame back onto the skin, as a map over (d across the cut, z up the leg):
the bright orange tissue network that grows over the closed seam at 20-22 s, the dark scab it turns into at 23-24 s.
The leg's height field (LEG_VEIN) raises it and the scene colours it (VEIN_*), so its shape is the reference's own.
The map is fitted from the reference: it stays in the cache, never in the repo.
usage (from tools/3d, the frame's env set, CAM_SIM etc.):
    python3 match/veinmap.py ref.png out.npz [orange|dark] [dilate_px]
orange: R > 200, G < 130, B < 80, R - G > 110 (the network reads ~(255,70,20)); dark: Lab a* > 150 and L < 105 inside
the seam (the scab ~(120,40,35)), limited to 4 mm of the cut's line."""
import os, sys
import numpy as np, cv2
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import rig, suture
from leg import Leg

ref, out = sys.argv[1], sys.argv[2]
mode = sys.argv[3] if len(sys.argv) > 3 else 'orange'
dil = int(sys.argv[4]) if len(sys.argv) > 4 else 1
a = cv2.imread(ref)
b, g, r = (a[..., i].astype(int) for i in range(3))
if mode == 'orange':
    m = (r > 200) & (g < 130) & (b < 80) & (r - g > 110)
else:
    lab = cv2.cvtColor(a, cv2.COLOR_BGR2LAB).astype(int)
    m = (lab[..., 1] > 150) & (lab[..., 0] < 105)
m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3)))
if dil > 0:
    m = cv2.dilate(m, np.ones((2 * dil + 1, 2 * dil + 1), np.uint8))
leg, cam = rig.setup(Leg, suture.plan)
# sample every pixel of a 2 px grid, inside and outside the mask (outside = 0), so the map is a coverage fraction
ys, xs = np.mgrid[0:a.shape[0]:2, 0:a.shape[1]:2]
ys, xs = ys.ravel(), xs.ravel()
P = cam.skin_point(leg, xs.astype(float), ys.astype(float))
ok = ~np.isnan(P).any(1)
P, val = P[ok], m[ys[ok], xs[ok]].astype(float)
z = P[:, 2]
ax, ay = leg.axis(z)
th = np.arctan2(P[:, 1] - ay, P[:, 0] - ax)
phi = np.angle(np.exp(1j * (th - leg.centre(z))))
d = phi * leg.radius(th, z) - getattr(leg, 'gap_dx', 0.0)
if mode != 'orange':
    keep = np.abs(d) < 0.004
    d, z, val = d[keep], z[keep], val[keep]
STEP = 0.00005
D = np.arange(-0.008, 0.008 + STEP, STEP)
Z = np.arange(leg.Z0 - 0.006, leg.Z1 + 0.006 + STEP, STEP)
iu = np.clip(((d - D[0]) / STEP).round().astype(int), 0, len(D) - 1)
iv = np.clip(((z - Z[0]) / STEP).round().astype(int), 0, len(Z) - 1)
acc = np.zeros((len(Z), len(D))); cnt = np.zeros_like(acc)
np.add.at(acc, (iv, iu), val); np.add.at(cnt, (iv, iu), 1.0)
sm = ndi.gaussian_filter(acc, 1.0); cw = ndi.gaussian_filter(cnt, 1.0)
M = np.where(cw > 0.05, sm / np.maximum(cw, 1e-6), 0.0)
# the seam's own line gets few rays (the camera looks past the closed gap's walls): close the map across d
M = np.maximum(M, ndi.grey_closing(M, size=(1, 9)))
np.savez_compressed(out, d=D, z=Z, m=M.astype(np.float32), seen=(cw > 0.05))
print('mask px', int(m.sum()), '| samples', len(d), '| map', M.shape, 'cover %.4f' % (M > 0.5).mean(),
      '| d %.1f..%.1f mm z %.1f..%.1f mm' % (D[0] * 1e3, D[-1] * 1e3, Z[0] * 1e3, Z[-1] * 1e3))
