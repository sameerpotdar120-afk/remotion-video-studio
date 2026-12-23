"""Scissors cast-shadow model: fill the plate outlines and sample the ring tubes, place them with rig.ScissorPose,
cast along the key onto the skin, project, and score the IoU against a shadow mask taken from an image.
Run from tools/3d: python3 shadow_fit.py <reference> [render]   grid via env HB (ring B heights, m), TW (twist_b), HP
(pivot heights, m), INC / TILT (key angles, deg, rig.sun_travel_cut). ROI env 'x0,y0,x1,y1' (default: ring B's shadow;
'450,1500,800,1920' takes in the shank's too).
Validate on a render first (model vs render IoU): only score regions where the model matches its own render."""
import sys, os, numpy as np, cv2
from scipy import ndimage as nd
from matplotlib.path import Path as MPath
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from leg import Leg
import suture, rig, scissors as SC

BOX = (250, 1440, 1000, 1920)            # scissors region of the 5.6 s frame
ROI = tuple(int(v) for v in os.environ.get('ROI', '450,1580,760,1920').split(','))   # ring B's shadow (the blade's is hidden by the steel)


def mask(path, frac=0.68):
    """Skin (not steel, sky or thread) darker than frac x the local lit level (85th percentile over 71 px)."""
    im = cv2.imread(path).astype(float)
    x0, y0, x1, y1 = BOX; c = im[y0:y1, x0:x1]
    L = c.mean(2); steel = c[..., 0] > c[..., 2] + 8
    skin = ~steel & (L <= 200)
    lit = nd.percentile_filter(np.where(skin, L, 0.0), 85, size=71)
    return nd.binary_opening(skin & (cv2.blur(L, (5, 5)) < frac * lit), iterations=2), steel


leg, cam = rig.setup(Leg, suture.plan)
KEY = np.asarray(rig.sun_travel_cut(cam), float); KEY /= np.linalg.norm(KEY)


def local_points(s, step=0.25e-3):
    plates, rings, caps, dims = SC.build(s)
    pts = {}
    for k, poly in plates.items():
        poly = np.asarray(poly); lo, hi = poly.min(0), poly.max(0)
        gx, gy = np.meshgrid(np.arange(lo[0], hi[0], step), np.arange(lo[1], hi[1], step))
        g = np.c_[gx.ravel(), gy.ravel()]; g = g[MPath(poly).contains_points(g)]
        P = np.c_[g, np.full(len(g), SC.HALVES[k]['layer'] * SC.LAYER_Z)]
        pts[k] = np.vstack([P, np.asarray(rings[k]).reshape(-1, 3)])
    return pts


def predict(heights=None, twist_b=None, key=None):
    key = KEY if key is None else key
    pose = rig.ScissorPose(cam, leg, heights=heights, twist_b=twist_b)
    x0, y0, x1, y1 = BOX; m = np.zeros((y1 - y0, x1 - x0), np.uint8)
    for k, P in local_points(pose.s).items():
        S = rig.cast_to_skin(leg, pose.to_world(P, k), key)
        J = np.round(cam.project(S[np.isfinite(S[:, 0])])).astype(int)
        ok = (J[:, 0] >= x0) & (J[:, 0] < x1) & (J[:, 1] >= y0) & (J[:, 1] < y1)
        m[J[ok, 1] - y0, J[ok, 0] - x0] = 1
    m = cv2.morphologyEx(cv2.dilate(m, np.ones((3, 3), np.uint8)), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    return m.astype(bool)


def iou(a, b, excl):
    x0, y0 = BOX[:2]; roi = np.zeros_like(a); roi[ROI[1] - y0:ROI[3] - y0, ROI[0] - x0:ROI[2] - x0] = True
    a = a & roi & ~excl; b = b & roi & ~excl
    return (a & b).sum() / max((a | b).sum(), 1)


if __name__ == '__main__':
    ref, st_r = mask(sys.argv[1])
    if len(sys.argv) > 2:
        ours, st_o = mask(sys.argv[2])
        pr = predict()
        if os.environ.get('SAVE'):
            x0, y0 = BOX[:2]
            viz = np.zeros(pr.shape + (3,), np.uint8); viz[..., 2] = ref * 255; viz[..., 1] = pr * 255; viz[..., 0] = ours * 255
            cv2.imwrite(os.environ['SAVE'], viz)
        print('model vs render %.3f   model vs reference %.3f   render vs reference %.3f'
              % (iou(pr, ours, st_o), iou(pr, ref, st_r), iou(ours, ref, st_r | st_o)))
    res = []
    incs = [float(v) for v in os.environ.get('INC', str(rig.SUN_INC)).split(',')]
    tilts = [float(v) for v in os.environ.get('TILT', str(rig.SUN_TILT)).split(',')]
    for inc in incs:
        for tl in tilts:
            key = np.asarray(rig.sun_travel_cut(cam, inc, tl), float); key /= np.linalg.norm(key)
            for hp in [float(v) for v in os.environ.get('HP', str(rig.SC_HEIGHTS['pivot'])).split(',')]:
                for h in [float(v) for v in os.environ.get('HB', '0.009').split(',')]:
                    for tw in [float(v) for v in os.environ.get('TW', str(rig.SC_TWIST_B)).split(',')]:
                        sc = iou(predict({'ringB': h, 'pivot': hp}, tw, key), ref, st_r); res.append((sc, inc, tl, hp, h, tw))
                        print('inc %5.1f tilt %5.1f pivot %.4f ringB %.4f twist %+.1e  IoU %.3f' % (inc, tl, hp, h, tw, sc), flush=True)
    print('best', max(res))
