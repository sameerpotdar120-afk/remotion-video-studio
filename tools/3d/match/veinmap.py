"""Trace a coloured feature of a reference frame back onto the skin, as a map over (d across the cut, z up the leg):
the bright orange tissue network that grows over the closed seam at 20-22 s, the dark scab it turns into at 23-24 s.
The leg's height field (LEG_VEIN) raises it and the scene colours it (VEIN_*), so its shape is the reference's own.
The map is fitted from the reference: it stays in the cache, never in the repo.
usage (from tools/3d, the frame's env set, CAM_SIM etc.):
    python3 match/veinmap.py ref.png out.npz [orange|dark|clot|mask:<png>] [dilate_px]
clot: the 19 s dark-red blobs on the lobes (see below); raise them with LEG_VEIN and colour them with VEIN_COL.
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
    # VEINMAP_ORANGE = 'rmin,gmax,bmax,rgmin' (Dec 18): at 22.5 s the strands darken to ~(162,27,0) and the default
    # rule kept 51k of their ~123k px; '150,110,90,100' traces them without taking the lobes (~(105,45,25))
    _ro = [float(v) for v in os.environ.get('VEINMAP_ORANGE', '200,130,80,110').split(',')]
    m = (r > _ro[0]) & (g < _ro[1]) & (b < _ro[2]) & (r - g > _ro[3])
elif mode.startswith('mask:'):
    # a hand-drawn mask (white = feature) at the reference's size: the 19.5 s scabs are red like the lobes they sit on,
    # so no colour rule separates them; draw them from a gridded zoom (kept with the maps, never in the repo)
    m = cv2.imread(mode[5:], cv2.IMREAD_GRAYSCALE) > 127
elif mode == 'clot':
    # the 19 s clots: small dark-red blobs on the lobes. Dark against their surroundings (22 L under a 41 px median),
    # red (a* > 150), dark in absolute terms (blob mean L < 95), 250-3000 px: smaller marks are cracks and thread shade
    lab = cv2.cvtColor(a, cv2.COLOR_BGR2LAB).astype(float)
    bg = cv2.medianBlur(lab[..., 0].astype(np.uint8), 41).astype(float)
    m0 = cv2.morphologyEx((((bg - lab[..., 0]) > 22) & (lab[..., 1] > 150)).astype(np.uint8), cv2.MORPH_OPEN,
                          np.ones((3, 3)))
    n, lb, st, _ = cv2.connectedComponentsWithStats(m0)
    # compact blobs only (bounding box aspect < 2.2, filling > 45 % of it): the long thin dark marks are thread shadows
    # and cracks along the left lobe, which raised as clots drew a saw-tooth along the fill's left edge (f195-f198)
    keep = [i for i in range(1, n) if 250 < st[i, 4] < 3000 and lab[..., 0][lb == i].mean() < 95
            and max(st[i, 2], st[i, 3]) < 2.2 * min(st[i, 2], st[i, 3]) and st[i, 4] > 0.45 * st[i, 2] * st[i, 3]]
    m = np.isin(lb, keep)
    print('clots', len(keep))
else:
    lab = cv2.cvtColor(a, cv2.COLOR_BGR2LAB).astype(int)
    m = (lab[..., 1] > 150) & (lab[..., 0] < 105)
m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3)))
# VEINMAP_DX (px, Dec 17): shift the mask before projecting it. At 20 s the raised strands rendered ~25 px right of the
# reference's (the map is traced on the leg's height field, the render adds bump relief and the strands' own lift)
# 'y:dx,y:dx,...' (Dec 17): a shift per row, linear between knots. At 20.5 s the -25 px that fitted 20 s held for rows
# 0-640 while the lower strands still landed 7-19 px right
_dxs = os.environ.get('VEINMAP_DX', '0')
if ':' in _dxs:
    _kn = np.array([[float(v) for v in k.split(':')] for k in _dxs.split(',')])
    _sh = np.rint(np.interp(np.arange(m.shape[0]), _kn[:, 0], _kn[:, 1])).astype(int)
    m = np.stack([np.roll(m[y], _sh[y]) for y in range(m.shape[0])])
elif int(_dxs):
    m = np.roll(m, int(_dxs), axis=1)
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
if mode == 'dark':
    keep = np.abs(d) < 0.004
    d, z, val = d[keep], z[keep], val[keep]
STEP = 0.00005
D = np.arange(-0.008, 0.008 + STEP, STEP)
Z = np.arange(leg.Z0 - 0.006, leg.Z1 + 0.006 + STEP, STEP)
iu = np.clip(((d - D[0]) / STEP).round().astype(int), 0, len(D) - 1)
iv = np.clip(((z - Z[0]) / STEP).round().astype(int), 0, len(Z) - 1)
acc = np.zeros((len(Z), len(D))); cnt = np.zeros_like(acc)
np.add.at(acc, (iv, iu), val); np.add.at(cnt, (iv, iu), 1.0)
# clots: wider smoothing and no closing across d (with them each blob became a comb of ridges along d, f195-f198)
blob = mode == 'clot' or mode.startswith('mask:')
sg = 2.5 if blob else 1.0
sm = ndi.gaussian_filter(acc, sg); cw = ndi.gaussian_filter(cnt, sg)
M = np.where(cw > 0.05, sm / np.maximum(cw, 1e-6), 0.0)
# the seam's own line gets few rays (the camera looks past the closed gap's walls): close the map across d
if not blob:
    M = np.maximum(M, ndi.grey_closing(M, size=(1, 9)))
np.savez_compressed(out, d=D, z=Z, m=M.astype(np.float32), seen=(cw > 0.05))
print('mask px', int(m.sum()), '| samples', len(d), '| map', M.shape, 'cover %.4f' % (M > 0.5).mean(),
      '| d %.1f..%.1f mm z %.1f..%.1f mm' % (D[0] * 1e3, D[-1] * 1e3, Z[0] * 1e3, Z[-1] * 1e3))
