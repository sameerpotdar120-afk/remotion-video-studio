"""Carve a visual hull from the turnaround masks (orthographic views) and write a mesh.

usage: python3 -I carve.py VIEWDIR [--vox 8] [--q-angle auto|DEG] [--tol 3]

Reads VIEWDIR/views.json and <view>_mask.png from views.py (optional <view>_unknown.png: pixels that must not carve,
e.g. hands and a rifle that the views draw inconsistently). Writes VIEWDIR/hull.npz (volume + params) and hull.ply.

Coordinates (world units = pixels of the views, z up from the ground line):
  x = the character's left (viewer's right in the front view), y = depth (+y toward his back), z = up.
  front: camera at -y, image right = +x       side: camera at +x (his left), image right = +y
  back:  camera at +y, image right = -x       34:   camera along (cos t, -sin t), image right = (sin t, cos t)
The front view sets x = 0 (its symmetry axis), the side view sets y = 0. The back and 3/4 offsets (and the 3/4 angle)
are searched to make the hull's silhouettes agree with those views.
Every row of the views is the same height of the body, so each z slice carves independently in 2D.
"""
import sys, os, json, math
import numpy as np, cv2

argv = sys.argv[1:]
D = argv[0]


def opt(name, default):
    return argv[argv.index(name) + 1] if name in argv else default


VOX = int(opt('--vox', 8))
# px of slack outside each mask before a view carves: the GPT views disagree by a few px (front/side) to tens of px
# (the 3/4 view is drawn, not projected)
TOLS = dict(front=4, side=4, back=4, **{'34': 24, '34m': 24})
for kv in opt('--tol', '').split(','):
    if kv:
        k, v = kv.split('=')
        TOLS[k] = float(v)
# the back view is the front's mirror in silhouette, so it only adds the artist's disagreements: texture only
CARVE = opt('--carve', 'front,side,34').split(',')
info = json.load(open(os.path.join(D, 'views.json')))
names = [n for n in ['front', 'side', 'back', '34'] if n in info]


def load(nm):
    TOL = TOLS[nm]
    m = cv2.imread(os.path.join(D, nm + '_mask.png'), 0) > 127
    up = os.path.join(D, nm + '_unknown.png')
    unk = cv2.imread(up, 0) > 127 if os.path.exists(up) else np.zeros_like(m)
    keep = m | unk
    if TOL > 0:
        keep = cv2.dilate(keep.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * int(TOL) + 1,) * 2)) > 0
    return m, keep


M = {nm: load(nm) for nm in names}
ground = max(info[n]['bottom'] for n in names)
top = min(info[n]['top'] for n in names)


def row_cols(keep, r0):
    """Keep mask rows r0..r0+VOX-1 OR'ed, as a boolean column profile; columns beyond the frame are unknown (True)."""
    return keep[r0:r0 + VOX].any(0)


def axis_front(m):
    # symmetry axis of the front silhouette: the helmet / top of the head (the rifle and hands are off-centre)
    rows = m[top:top + int(0.15 * (ground - top))]
    c = [(r.nonzero()[0][0] + r.nonzero()[0][-1]) / 2 for r in rows if r.any()]
    return float(np.median(c))


cxf = axis_front(M['front'][0])
cxs = float(np.median(np.nonzero(M['side'][0][top:top + int(0.3 * (ground - top))])[1]))

nz = (ground - top) // VOX + 2
W = 1600                                 # half extent of x/y in px
xs = np.arange(-W, W, VOX, dtype=np.float32) + VOX / 2
X, Y = np.meshgrid(xs, xs, indexing='ij')   # [ix, iy]


def proj(nm, cx, ang=None):
    if nm == 'front':
        u = cx + X
    elif nm == 'side':
        u = cx + Y
    elif nm == 'back':
        u = cx - X
    elif nm == '34':
        t = math.radians(ang)
        u = cx + X * math.sin(t) + Y * math.cos(t)
    else:                                   # '34m': mirrored 3/4, image right = (sin t, -cos t)
        t = math.radians(ang)
        u = cx + X * math.sin(t) - Y * math.cos(t)
    return np.round(u).astype(np.int32)


def carve(views, params):
    vol = np.ones((len(xs), len(xs), nz), bool)
    for nm in views:
        u = proj(nm, *params[nm])
        w = M[nm][1].shape[1]
        inside = (u >= 0) & (u < w)
        uc = np.clip(u, 0, w - 1)
        for k in range(nz):
            r0 = ground - (k + 1) * VOX + 1
            if r0 + VOX <= 0:
                vol[:, :, k] = False
                continue
            prof = row_cols(M[nm][1], max(r0, 0))
            # beyond the frame is unknown only next to rows where the silhouette runs off that edge (a clipped hand)
            rows = M[nm][0][max(r0 - 4 * VOX, 0):r0 + 5 * VOX]
            out_l = (u < 0) & rows[:, 0].any()
            out_r = (u >= w) & rows[:, -1].any()
            vol[:, :, k] &= (prof[uc] & inside) | out_l | out_r
    return vol


def rel_sil(vol, nm, ang=None):
    """Hull silhouette in a view at cx = 0, columns offset by 2W: shape (nz, 4W). Shifting it gives any cx."""
    u = proj(nm, 0.0, ang) + 2 * W
    out = np.zeros((nz, 4 * W), bool)
    kk = np.broadcast_to(np.arange(nz), vol.shape)
    uu = np.broadcast_to(u[:, :, None], vol.shape)
    out[kk[vol], uu[vol]] = True
    # each voxel covers VOX columns (more when seen at an angle): widen the marks so the silhouette is solid
    span = int(math.ceil(VOX * (1.0 if ang is None else abs(math.sin(math.radians(ang))) + abs(math.cos(math.radians(ang))))))
    out = cv2.dilate(out.astype(np.uint8), np.ones((1, span + 1), np.uint8)) > 0
    return out


def sil(vol, nm, cx, ang=None, rel=None):
    r = rel_sil(vol, nm, ang) if rel is None else rel
    w = M[nm][0].shape[1]
    c = int(round(cx))
    out = np.zeros((nz, w), bool)
    # out[:, u] = r[:, u - c + 2W]
    lo, hi = max(0, c - 2 * W), min(w, c + 2 * W)
    out[:, lo:hi] = r[:, lo - c + 2 * W:hi - c + 2 * W]
    return out


def mask_blocks(nm):
    m = M[nm][0]
    out = np.zeros((nz, m.shape[1]), bool)
    for k in range(nz):
        r0 = ground - (k + 1) * VOX + 1
        if r0 + VOX > 0:
            out[k] = m[max(r0, 0):r0 + VOX].any(0)
    return out


def iou(a, b):
    return (a & b).sum() / max((a | b).sum(), 1)


params = {'front': (cxf,), 'side': (cxs,)}
base = carve(['front', 'side'], params)
log = {}
if 'back' in names:
    # opposite orthographic views have mirrored silhouettes: align the back to the mirrored front
    mb = mask_blocks('back')
    best = None
    rb = rel_sil(base, 'back')
    for cx in np.arange(cxf - 300, cxf + 300, 2):
        s = iou(sil(base, 'back', cx, rel=rb), mb)
        if best is None or s > best[0]:
            best = (s, cx)
    params['back'] = (float(best[1]),)
    log['back'] = dict(iou=float(best[0]), cx=float(best[1]))
    print('back cx %.0f iou %.4f' % (best[1], best[0]))
if '34' in names:
    # The 3/4 drawing is not a strict projection of the body the front and side describe (on C02 the ears say 46 deg,
    # the nose says the face is half as deep), and the front+side hull is boxy, so no silhouette score pins the angle
    # (IoU against the 3/4 mask was flat over 20-70 deg). Turnaround sheets draw 3/4 at 45: take that, and centre it
    # on the front+side hull by IoU.
    a = float(opt('--q-angle', 45))
    mq = mask_blocks('34')
    rq = rel_sil(base, '34', a)
    res = []
    for step, rng, c0 in ((16, 800, cxf), (2, 24, None)):
        cc = c0 if c0 is not None else res[-1][1]
        res = sorted([(iou(sil(base, '34', cx, a, rel=rq), mq), cx) for cx in np.arange(cc - rng, cc + rng + 1, step)])
    s, c = res[-1]
    params['34'] = (float(c), a)
    log['34'] = dict(iou_front_side_hull=float(s), cx=float(c), angle=a)
    print('34 angle %.0f cx %.0f iou %.4f' % (a, c, s))
    if '--no-mirror' not in argv:
        # the body is near symmetric: the mirrored 3/4 drawing is a view from his front-right, which no sheet has.
        # With it the cross-sections become octagons instead of quads (rounder after smoothing).
        w = M['34'][0].shape[1]
        M['34m'] = (M['34'][0][:, ::-1].copy(), M['34'][1][:, ::-1].copy())
        params['34m'] = (float(w - 1 - c), a)
        names.append('34m')
        if '34' in CARVE:
            CARVE.append('34m')

vol = carve([n for n in CARVE if n in names], params)
for nm in names:
    p = params[nm]
    s = iou(sil(vol, nm, *p), mask_blocks(nm))
    log.setdefault(nm, {})['final_iou'] = float(s)
    print('final %s iou %.4f' % (nm, s))

np.savez_compressed(os.path.join(D, 'hull.npz'), vol=vol, vox=VOX, W=W, ground=ground, top=top)
json.dump(dict(params={k: list(v) for k, v in params.items()}, vox=VOX, W=W, ground=ground, top=top, log=log),
          open(os.path.join(D, 'hull.json'), 'w'), indent=1)

# mesh: smooth the occupancy a little so the facets of a 4-view hull round off, then marching cubes
from scipy.ndimage import gaussian_filter
from skimage.measure import marching_cubes
f = gaussian_filter(np.pad(vol, 2).astype(np.float32), float(opt('--smooth', 1.2)))
v, faces, _, _ = marching_cubes(f, 0.5)
v -= 2
# voxel index -> world px: x = xs[i], y = xs[j], z = (k + 0.5) * VOX
P = np.stack([v[:, 0] * VOX - W + VOX / 2, v[:, 1] * VOX - W + VOX / 2, (v[:, 2] + 0.5) * VOX], 1)
with open(os.path.join(D, 'hull.ply'), 'w') as fh:
    fh.write('ply\nformat ascii 1.0\nelement vertex %d\nproperty float x\nproperty float y\nproperty float z\n'
             'element face %d\nproperty list uchar int vertex_indices\nend_header\n' % (len(P), len(faces)))
    np.savetxt(fh, P, fmt='%.2f')
    np.savetxt(fh, np.hstack([np.full((len(faces), 1), 3), faces[:, ::-1]]), fmt='%d')
print('mesh', len(P), 'verts', len(faces), 'faces')
