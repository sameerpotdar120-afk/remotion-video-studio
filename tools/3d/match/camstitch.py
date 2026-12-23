"""Fit the camera to the stitches: once the camera pushes in (15 s on) the skin-texture similarity (CAM_SIM chained by
SIFT) leaves the stitches 40-80 px off in mid-frame, and the stitches are the one feature that is the same object in
both pictures. Fits the cut's two end points (the CAM_SIM targets) and the orbit (daz, beta) so the projected stitches
land on the reference's.
usage (from tools/3d, the frame's env set, CAM_SIM and CAM_DAZ / CAM_BETA as rendered):
    python3 match/camstitch.py ref.png our_render.jpg
Each stitch's anchor is the midpoint of its two holes lifted 1 mm along the normal. The render's own stitch centroids,
against the same anchors under the render's camera, give a per-stitch bias (thread shape, the loop's arc) that is
added to the projection before comparing with the reference. Prints the new CAM_SIM / CAM_DAZ / CAM_BETA."""
import os, sys, math
import numpy as np, cv2
from scipy.optimize import minimize
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import rig, suture
from leg import Leg


def centroids(path):
    a = cv2.imread(path)
    hsv = cv2.cvtColor(a, cv2.COLOR_BGR2HSV).astype(int)
    m = ((hsv[..., 1] < 45) & (hsv[..., 2] > 150)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5)))
    n, _, st, c = cv2.connectedComponentsWithStats(m)
    return np.array([c[i] for i in range(1, n) if st[i][4] > 1500])


def anchors(leg):
    h = leg.holes
    out = []
    for k in range(0, len(h) - 1, 2):
        (za, da), (zb, db) = h[k], h[k + 1]
        z, d = 0.5 * (za + zb), 0.5 * (da + db)
        _, n, _, _ = leg.frame_at(d, z)
        out.append(leg.surface_at(d, z) + 0.001 * n)
    return np.array(out)


def match(proj, obs, tol=90):
    """Pairs each observed centroid with the nearest projected anchor (each anchor once)."""
    pairs, used = [], set()
    for j, o in enumerate(obs):
        dd = np.linalg.norm(proj - o, axis=1)
        for i in np.argsort(dd):
            if i not in used and dd[i] < tol:
                pairs.append((i, j)); used.add(i); break
    return pairs


ref_c, our_c = centroids(sys.argv[1]), centroids(sys.argv[2])
daz0 = float(os.environ.get('CAM_DAZ', 0)); beta0 = float(os.environ.get('CAM_BETA', 14))
leg, cam0 = rig.setup(Leg, suture.plan)
# the camera is solved on the leg BEFORE the healing dials (rig.setup applies LEG_GAP_K / LEG_SWELL / LEG_FILL after
# its solve): re-solving on the dialled leg moved the cut's surface points and the x=0 camera with them (49.6 px
# against the render's 37.9 at 15 s)
_saved = {k: os.environ.pop(k) for k in ('LEG_GAP_K', 'LEG_SWELL', 'LEG_FILL') if k in os.environ}
leg_s, _ = rig.setup(Leg, suture.plan)
os.environ.update(_saved)
A = np.array([float(v) for v in os.environ['CAM_SIM'].split(',')]).reshape(2, 3)
tp0, bt0 = (A @ np.r_[q, 1.0] for q in (rig.REF_TOP, rig.REF_BOT))
P = anchors(leg)
pr0 = cam0.project(P)
pb = match(pr0, our_c)
bias = np.zeros_like(pr0)
for i, j in pb:
    bias[i] = our_c[j] - pr0[i]
print('render: %d of %d stitches found, bias median %s' % (len(pb), len(P), np.median([bias[i] for i, _ in pb], 0).round(1)))
pr = match(pr0 + bias, ref_c)
print('reference: %d stitches matched' % len(pr))
e0 = np.array([ref_c[j] - (pr0[i] + bias[i]) for i, j in pr])
print('current error per stitch (ref - ours, px):', e0.round(0).astype(int).tolist(), ' rms %.1f' % np.sqrt((e0 ** 2).sum(1).mean()))


def cost(x):
    tp = tp0 + x[0:2]; bt = bt0 + x[2:4]
    try:
        cam = rig.solve_camera(leg_s, math.radians(rig.CAM_AZIM_DEG + daz0 + x[4]), beta_deg=beta0 + x[5], top=tp, bot=bt)
    except Exception:
        return 1e9
    p = cam.project(P) + bias
    e = np.array([ref_c[j] - p[i] for i, j in pr])
    return float((e ** 2).sum(1).mean()) + 0.5 * (x[4] ** 2 + x[5] ** 2)     # a weak pull toward the trend's orbit


print('cost at x=0 (solve_camera, should match the line above): %.1f' % math.sqrt(cost(np.zeros(6))))
sim0 = np.zeros((7, 6)); sim0[1:] = np.diag([15, 15, 15, 15, 3, 3])      # steps: 15 px for the ends, 3 deg for the orbit
res = minimize(cost, np.zeros(6), method='Nelder-Mead', options=dict(maxiter=1500, xatol=0.05, fatol=0.05, initial_simplex=sim0))
x = res.x
print('fit rms %.1f px  (top %+.0f,%+.0f  bot %+.0f,%+.0f  daz %+.2f  beta %+.2f)' % ((np.sqrt(res.fun),) + tuple(x)))
# the new similarity: same rotation/scale form, mapping REF_TOP/REF_BOT to the moved ends
s0, s1 = np.asarray(rig.REF_TOP, float), np.asarray(rig.REF_BOT, float)
d0, d1 = tp0 + x[0:2], bt0 + x[2:4]
v, w = s1 - s0, d1 - d0
zc = complex(*w) / complex(*v); a, b = zc.real, zc.imag
t = d0 - np.array([a * s0[0] - b * s0[1], b * s0[0] + a * s0[1]])
print('CAM_SIM=%.5f,%.5f,%.5f,%.5f,%.5f,%.5f CAM_DAZ=%.2f CAM_BETA=%.2f' % (a, -b, t[0], b, a, t[1], daz0 + x[4], beta0 + x[5]))
