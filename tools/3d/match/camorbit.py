"""Fit the camera's orbit (CAM_DAZ, CAM_BETA) for another frame of the shot: the cut's ends are held by CAM_SIM, the
leg's outline is matched to the reference frame's sky edge. usage (from tools/3d, CAM_SIM set):
    python3 match/camorbit.py ref_frame.png  [daz list] [beta list]"""
import os, sys, math, itertools
import numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import rig, suture
from leg import Leg
ROWS = tuple(int(v) for v in os.environ.get('ORBIT_ROWS', '450,600,900,1200,1500').split(','))
a = cv2.imread(sys.argv[1]).astype(float); sky = (a[..., 0] - a[..., 2] > 60) & (a[..., 0] > 150)
ref = {}
for y in ROWS:
    nz = np.nonzero(~sky[y])[0]; ref[y] = (nz.min(), nz.max())
print('ref', ref)
dazs = [float(v) for v in (sys.argv[2] if len(sys.argv) > 2 else '-6,-4,-2,0,2,4,6').split(',')]
betas = [float(v) for v in (sys.argv[3] if len(sys.argv) > 3 else '14').split(',')]
os.environ.pop('CAM_DAZ', None)
leg, cam0 = rig.setup(Leg, suture.plan)
A = np.array([float(v) for v in os.environ['CAM_SIM'].split(',')]).reshape(2, 3)
tp, bt = (A @ np.r_[q, 1.0] for q in (rig.REF_TOP, rig.REF_BOT))
P = leg.build()['P']
res = []
for daz, beta in itertools.product(dazs, betas):
    cam = rig.solve_camera(leg, math.radians(rig.CAM_AZIM_DEG + daz), beta_deg=beta, top=tp, bot=bt)
    sil = rig.silhouette(leg, cam, rows=ROWS, P=P)
    # each edge counts on its own: an edge at the frame border says nothing (left/right fill the frame alike)
    err = [(sil[y][0] - ref[y][0] if ref[y][0] > 5 else np.nan, sil[y][1] - ref[y][1] if ref[y][1] < 1074 else np.nan)
           for y in ROWS]
    e = np.array(err, float); rms = float(np.sqrt(np.nanmean(e ** 2)))
    res.append((rms, daz, beta))
    print('daz %+.1f beta %.1f rms %.1f  L/R err' % (daz, beta, rms), ' '.join('%+.0f/%+.0f' % t for t in err), flush=True)
print('best', min(res))
