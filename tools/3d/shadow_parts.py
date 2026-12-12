"""Outline each scissor part's cast shadow (plate A yellow, plate B green, ring A magenta, ring B orange-blue) on images,
under the current rig (key, heights, bow, twist; all env-overridable: SUN_INC/SUN_TILT, SC_H_PIVOT/SC_H_RINGB/SC_H_TIPA,
SC_BOW_A, SC_TWIST_B). Shows WHICH part makes a wrong shadow before any fit.
    cd tools/3d && python3 shadow_parts.py out.png image1 [image2 ...]
Dec 12: it showed that ring A (lifted 20 mm) threw its shadow onto lit skin and shank B's drifted 170 px off the shank
near the pivot (the reference: ~40-60), so the heights fitted under the old key were the problem, not the key."""
import sys, os, numpy as np, cv2
from matplotlib.path import Path as MPath
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from leg import Leg
import suture, rig, scissors as SC

X0, Y0, X1, Y1 = 300, 1400, 1080, 1920
COLS = {('A', 'plate'): (0, 255, 255), ('B', 'plate'): (0, 255, 0), ('A', 'ring'): (255, 0, 255), ('B', 'ring'): (255, 128, 0)}


def masks(step=0.25e-3):
    leg, cam = rig.setup(Leg, suture.plan)
    key = np.asarray(rig.sun_travel_cut(cam), float); key /= np.linalg.norm(key)
    pose = rig.ScissorPose(cam, leg)
    plates, rings, caps, dims = SC.build(pose.s)
    out = {}
    for k in ('A', 'B'):
        poly = np.asarray(plates[k]); lo, hi = poly.min(0), poly.max(0)
        gx, gy = np.meshgrid(np.arange(lo[0], hi[0], step), np.arange(lo[1], hi[1], step))
        g = np.c_[gx.ravel(), gy.ravel()]; g = g[MPath(poly).contains_points(g)]
        parts = {'plate': np.c_[g, np.full(len(g), SC.HALVES[k]['layer'] * SC.LAYER_Z)],
                 'ring': np.asarray(rings[k]).reshape(-1, 3)}
        for nm, P in parts.items():
            S = rig.cast_to_skin(leg, pose.to_world(P, k), key)
            J = np.round(cam.project(S[np.isfinite(S[:, 0])])).astype(int)
            m = np.zeros((Y1 - Y0, X1 - X0), np.uint8)
            ok = (J[:, 0] >= X0) & (J[:, 0] < X1) & (J[:, 1] >= Y0) & (J[:, 1] < Y1)
            m[J[ok, 1] - Y0, J[ok, 0] - X0] = 1
            out[(k, nm)] = cv2.morphologyEx(cv2.dilate(m, np.ones((3, 3), np.uint8)), cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    return out


if __name__ == '__main__':
    M = masks(); tiles = []
    for path in sys.argv[2:]:
        c = cv2.imread(path)[Y0:Y1, X0:X1].copy()
        for key, m in M.items():
            cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
            cv2.drawContours(c, cs, -1, COLS[key], 2)
        tiles += [c, np.full((Y1 - Y0, 6, 3), 255, np.uint8)]
    cv2.imwrite(sys.argv[1], np.hstack(tiles[:-1]))
