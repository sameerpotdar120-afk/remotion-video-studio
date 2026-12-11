"""Thread path dump (DEBUG_THREAD=<npz>) -> points under the skin that the camera can still see (tube front in front of
the skin along that pixel ray), away from the holes. Run: python3 tools/3d/exposed.py <dump.npz> [thread_r]"""
import sys, numpy as np
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from leg import Leg; import suture, rig
leg, cam = rig.setup(Leg, suture.plan)
d = np.load(sys.argv[1]); P, S, J = d['path'], d['sdf'], d['proj']
r = float(sys.argv[2]) if len(sys.argv) > 2 else 0.00041
k = np.nonzero(S < -0.00005)[0]
sd = cam.skin_depth(leg, J[k, 0], J[k, 1], d0=0.40)
ex = k[(cam.depth(P[k]) - r) < sd - 0.00002]
# skip those right at a hole
from scipy.spatial import cKDTree
hd = cKDTree(np.vstack([d['A'], d['B']])).query(P[ex])[0]
ex2 = ex[hd > 0.0006]
print('under-skin pts', len(k), 'exposed', len(ex), 'exposed away from holes', len(ex2))
if len(ex2):
    segs = np.split(ex2, np.nonzero(np.diff(ex2) > 2)[0] + 1)
    for s in segs: print('  idx', s[0], s[-1], 'px', J[s[0]].round(0), 'sdf mm', (S[s].min()*1000).round(2), (S[s].max()*1000).round(2))
