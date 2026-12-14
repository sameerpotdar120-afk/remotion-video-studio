"""Track the cut's two ends (rig.REF_TOP / REF_BOT on the hero frame) into another frame by template matching, and
print the CAM_SIM similarity that maps them exactly. A global affine (camsim.py) mixes the orbit's parallax into its
scale; the camera solve only needs these two points, the orbit is fitted on the outline after (camorbit.py).
usage: BASE_REF=hero.png python3 match/anchors.py frame.png [camsim affine as a search guess]"""
import os, sys
import numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import rig
a = cv2.imread(os.environ.get('BASE_REF', 'ref56.png'), 0); b = cv2.imread(sys.argv[1], 0)
G = np.array([float(v) for v in sys.argv[2].split(',')]).reshape(2, 3) if len(sys.argv) > 2 else np.eye(2, 3)
H, R = 40, 120
out = []
for p in (rig.REF_TOP, rig.REF_BOT):
    x, y = int(p[0]), int(p[1]); gx, gy = (G @ np.r_[p, 1.0]).astype(int)
    t = a[y - H:y + H, x - H:x + H]
    best = None
    for s in (0.94, 0.97, 1.0, 1.03, 1.06, 1.10, 1.15, 1.2):        # the frame may be closer: try scales
        ts = cv2.resize(t, None, fx=s, fy=s); h2 = ts.shape[0] // 2
        y0, x0 = max(0, gy - R), max(0, gx - R)
        win = b[y0:gy + R, x0:gx + R]
        if win.shape[0] < ts.shape[0] or win.shape[1] < ts.shape[1]:
            continue
        r = cv2.matchTemplate(win, ts, cv2.TM_CCOEFF_NORMED); _, mv, _, ml = cv2.minMaxLoc(r)
        if best is None or mv > best[0]:
            best = (mv, x0 + ml[0] + h2, y0 + ml[1] + h2, s)
    out.append(best); print('anchor', p, '->', best[1:3], 'scale %.2f cc %.3f' % (best[3], best[0]), file=sys.stderr)
P0 = np.array([rig.REF_TOP, rig.REF_BOT]); P1 = np.array([[o[1], o[2]] for o in out], float)
# similarity through two points: z1 = k * z0 + c (complex form)
z0 = P0[:, 0] + 1j * P0[:, 1]; z1 = P1[:, 0] + 1j * P1[:, 1]
k = (z1[1] - z1[0]) / (z0[1] - z0[0]); c = z1[0] - k * z0[0]
A = np.array([[k.real, -k.imag, c.real], [k.imag, k.real, c.imag]])
print(','.join('%.5f' % v for v in A.ravel()))
