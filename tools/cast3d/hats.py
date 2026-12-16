"""Parametric hats and helmets for the cast, fitted to the drawing's silhouette (pure numpy: imported by
segment.py for the fit and by build.py inside Blender for the mesh).

Coordinates are drawing px: x right, y depth (+ away from the camera), z = the drawing's y (down).

One model covers the cast: a crown of revolution round a tilted axis (5 radius knots from the top, t = 0, to the
rim, t = h), a skirt that hangs lower at the back than at the front (drop: a Stahlhelm), and a brim (a full disc
for a Brodie helmet, bush hat, top hat or homburg; a partial one, `span` degrees wide, for a cap's visor) that
droops by `droop` px at its edge.
"""
import math

import numpy as np

N_RING = 26
N_SEG = 64
KEYS = ('ox', 'oz', 'tc', 'ts', 'h', 'r0', 'r1', 'r2', 'r3', 'r4', 'drop', 'dp', 'rb', 'span', 'bc', 'droop',
        'bw')


def frame(tc, ts, yaw):
    """Axis a (top to rim, pointing down in px) tilted tc degrees about x (top away from the camera for tc > 0)
    and ts degrees sideways (top toward the viewer's left for ts > 0); u along the face's direction."""
    tc, ts = math.radians(tc), math.radians(ts)
    a = np.array([math.sin(ts) * math.cos(tc), -math.sin(tc), math.cos(ts) * math.cos(tc)])
    f = np.array([math.sin(math.radians(yaw)), -math.cos(math.radians(yaw)), 0.0])
    u = f - a * f.dot(a)
    u /= np.linalg.norm(u)
    v = np.cross(a, u)
    return a, u, v


def profile(p, t):
    """Crown radius at axis distance t (0..h): Catmull-Rom through the 5 knots, spaced on sqrt(t/h) so the
    radius rises like a dome's near the top (knots even in t make a cone with a point on top)."""
    k = np.array([p['r0'], p['r1'], p['r2'], p['r3'], p['r4']], float)
    x = np.sqrt(np.clip(t / max(p['h'], 1e-6), 0, 1)) * 4
    i = np.clip(np.floor(x).astype(int), 0, 3)
    s = x - i
    P0 = k[np.clip(i - 1, 0, 4)]
    P1 = k[i]
    P2 = k[np.clip(i + 1, 0, 4)]
    P3 = k[np.clip(i + 2, 0, 4)]
    return 0.5 * ((2 * P1) + (-P0 + P2) * s + (2 * P0 - 5 * P1 + 4 * P2 - P3) * s * s +
                  (-P0 + 3 * P1 - 3 * P2 + P3) * s ** 3)


def mesh(p, yaw, n_ring=N_RING, n_seg=N_SEG):
    """-> crown (n_ring, n_seg, 3), brim (2..., n_seg, 3) or None, rim t per azimuth."""
    a, u, v = frame(p['tc'], p['ts'], yaw)
    O = np.array([p['ox'], 0.0, p['oz']])
    phi = np.linspace(0, 2 * np.pi, n_seg, endpoint=False)
    t_rim = p['h'] * (1 - p['drop'] * ((1 + np.cos(phi)) / 2) ** p.get('dp', 1.0))
    tk = p['h'] * (1 - np.cos(np.linspace(0, np.pi / 2, n_ring)))       # rings denser near the top
    tk = p['h'] * np.linspace(0, 1, n_ring) ** 1.0 * 0.5 + tk * 0.5
    t = np.minimum(tk[:, None], t_rim[None, :])
    r = np.maximum(profile(p, t), 0.0)
    dirs = np.cos(phi)[:, None] * u + np.sin(phi)[:, None] * v
    crown = O + a * t[..., None] + r[..., None] * dirs[None]
    brim = None
    if p['rb'] > 1.0:
        # brim width falls off outside the span (smooth window round the centre azimuth bc)
        if p['span'] >= 359:
            w = np.ones_like(phi)
        else:
            d = np.abs((phi - math.radians(p['bc']) + np.pi) % (2 * np.pi) - np.pi)
            half = math.radians(p['span']) / 2
            w = np.clip((half - d) / math.radians(max(p.get('bw', 25), 1)) + 0.5, 0, 1)
            w = w * w * (3 - 2 * w)
        rr = r[-1]
        rings = []
        for s in (0.0, 0.5, 1.0):
            rad = rr + (p['rb'] - rr) * w * s
            dt = p['droop'] * (w * s) ** 2
            rings.append(O + a * (t_rim + dt)[:, None] + rad[:, None] * dirs)
        brim = np.stack(rings)
    return crown, brim, t_rim


def quads(grid, closed_top=False):
    nr, ns = grid.shape[:2]
    out = []
    for k in range(nr - 1):
        for j in range(ns):
            j2 = (j + 1) % ns
            out.append((k * ns + j, k * ns + j2, (k + 1) * ns + j2, (k + 1) * ns + j))
    return out


def behind(occ, pts):
    """True where points (..., 3) lie behind the head proxy occ = (cx, cy, ax, ay, ang_deg, rz): an ellipsoid
    whose outline is the ellipse fitted to the visible jaw and cheeks, rz deep."""
    if occ is None:
        return np.zeros(pts.shape[:-1], bool)
    cx, cy, ax, ay, ang, rz = occ
    c, s_ = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    dx, dy = pts[..., 0] - cx, pts[..., 2] - cy
    u = (dx * c + dy * s_) / ax
    v = (-dx * s_ + dy * c) / ay
    e = u * u + v * v
    front = -rz * np.sqrt(np.clip(1 - e, 0, None))
    return (e < 1) & (pts[..., 1] > front)


def render(p, yaw, shape, scale=1.0, aa=False, occ=None):
    """Silhouette of the hat: bool (or float coverage with aa) image of `shape` drawn at `scale` of px. With a
    head proxy occ, the pieces of hat behind the head are left out (they can't be seen)."""
    import cv2
    H, W = shape
    img = np.zeros((H, W), np.uint8)
    crown, brim, _ = mesh(p, yaw, 18, 40)
    sh = 2
    for g in (crown, brim):
        if g is None:
            continue
        cen = (g[:-1, :] + np.roll(g[:-1, :], -1, axis=1) + g[1:, :] + np.roll(g[1:, :], -1, axis=1)) / 4
        hid = behind(occ, cen)
        q = np.round(g[..., [0, 2]] * scale * (1 << sh)).astype(np.int32)
        nr, ns = q.shape[:2]
        for k in range(nr - 1):
            for j in range(ns):
                if hid[k, j]:
                    continue
                j2 = (j + 1) % ns
                cv2.fillConvexPoly(img, np.array([q[k, j], q[k, j2], q[k + 1, j2], q[k + 1, j]]), 255,
                                   cv2.LINE_AA if aa else cv2.LINE_8, sh)
    return img.astype(np.float32) / 255.0 if aa else img > 127


STEP = dict(dp=0.3, ox=6, oz=6, tc=6, ts=4, h=0.06, r0=0.08, r1=0.06, r2=0.06, r3=0.06, r4=0.06, drop=0.05, rb=0.06,
            span=20, bc=15, droop=6, bw=8)
REL = {'h', 'r0', 'r1', 'r2', 'r3', 'r4', 'rb'}
LIM = dict(dp=(0.3, 6.0), tc=(-50, 50), ts=(-35, 35), drop=(0, 0.85), span=(60, 360), droop=(-40, 60), bw=(8, 60), h=(5, 2000),
           r0=(0, 1500), r1=(0, 1500), r2=(0, 1500), r3=(0, 1500), r4=(0, 1500), rb=(0, 2000))
def outside(p, yaw, pts, wall=8.0):
    """How far (px) each point (N, 3) pokes out of the crown's inner wall; 0 inside or below the rim (where the
    head is meant to show)."""
    a, u, v = frame(p['tc'], p['ts'], yaw)
    d = pts - np.array([p['ox'], 0.0, p['oz']])
    t = d @ a
    rv = d - t[:, None] * a
    rad = np.linalg.norm(rv, axis=1)
    phi = np.arctan2(rv @ v, rv @ u)
    t_rim = p['h'] * (1 - p['drop'] * ((1 + np.cos(phi)) / 2) ** p.get('dp', 1.0))
    r = profile(p, np.clip(t, 0, p['h'])) - wall
    out = np.maximum(rad - r, 0) + np.maximum(-t, 0)
    return np.where(t > t_rim, 0.0, out)


def skull_points(occ, mask=None, n=24, nape=0.15):
    """Points on the head proxy ellipsoid; with a mask, only those whose picture position is inside it, plus the
    back of the skull down to `nape` (a fraction of the head's half height below its centre): a helmet or hat
    covers the back of the head even where the face shows below the brim in front."""
    cx, cy, ax, ay, ang, rz = occ
    c, s_ = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    th, ps = np.meshgrid(np.linspace(0, 2 * np.pi, n, endpoint=False), np.linspace(-1.35, 1.35, n // 2))
    lu, lv, ld = np.cos(ps) * np.cos(th), np.cos(ps) * np.sin(th), np.sin(ps)
    x = cx + ax * lu * c - ay * lv * s_
    y = cy + ax * lu * s_ + ay * lv * c
    pts = np.c_[x.ravel(), (rz * ld).ravel(), y.ravel()]
    if mask is not None:
        xi = np.clip(pts[:, 0].astype(int), 0, mask.shape[1] - 1)
        yi = np.clip(pts[:, 2].astype(int), 0, mask.shape[0] - 1)
        back = (pts[:, 1] > 0.2 * rz) & (pts[:, 2] < cy + nape * ay)
        pts = pts[(mask[yi, xi] > 0) | back]
    return pts


def fit(target, weight, yaw, init, free, starts=None, scale=0.5, log=None, maxfev=1500, occ=None, contain=None,
        lam=3.0, tilt_w=0.0):
    """Powell on the weighted L1 between the hat's anti-aliased silhouette and target, at `scale` resolution,
    from each start in `starts` (dicts of overrides, e.g. tilts). weight: per-pixel cost (0 = don't care)."""
    import cv2
    from scipy.optimize import minimize
    H, W = target.shape
    hs, ws = int(H * scale), int(W * scale)
    tgt = cv2.resize(target.astype(np.float32), (ws, hs), interpolation=cv2.INTER_AREA)
    wt = cv2.resize(weight.astype(np.float32), (ws, hs), interpolation=cv2.INTER_AREA)

    def unpack(x, base):
        q = dict(base)
        for k, xv in zip(free, x):
            v = base[k] * (1 + xv * STEP[k]) if k in REL else base[k] + xv * STEP[k]
            if k in LIM:
                v = float(np.clip(v, *LIM[k]))
            q[k] = v
        return q

    best = None
    for st in (starts or [{}]):
        base = dict(init, **st)

        def f(x):
            q = unpack(x, base)
            loss = float((wt * np.abs(render(q, yaw, (hs, ws), scale, aa=True, occ=occ) - tgt)).sum())
            if contain is not None and len(contain):
                # the skull under the hat stays inside it (else the back of the head pokes out in a turn)
                loss += lam * float(outside(q, yaw, contain).sum())
            # the front view can't tell a hat tipped toward the camera from one sitting level, so prefer level
            # (a hat tipped forward slides over the face in a side view)
            loss += tilt_w * q['tc'] ** 2
            return loss
        r = minimize(f, np.zeros(len(free)), method='Powell', options=dict(maxfev=maxfev, xtol=0.05, ftol=1e-4))
        q = unpack(r.x, base)
        if log:
            log('  start %s loss %.0f' % (st, r.fun))
        if best is None or r.fun < best[0]:
            best = (r.fun, q)
    p = best[1]
    if log and contain is not None and len(contain):
        o = outside(p, yaw, contain)
        log('  skull outside: %d of %d points, max %.1f px' % ((o > 0).sum(), len(o), o.max()))
    fitm = render(p, yaw, target.shape, occ=occ)
    care = weight > 0
    tg = target.astype(bool)
    iou = (fitm & tg & care).sum() / max(((fitm | tg) & care).sum(), 1)
    return p, fitm, float(iou)


def init_from(target, kind):
    ys, xs = np.nonzero(target)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    w, h = x1 - x0, y1 - y0
    p = dict(ox=(x0 + x1) / 2, oz=float(y0), tc=0.0, ts=0.0, h=h * 0.8, r0=0.0, r1=w * 0.36, r2=w * 0.43,
             r3=w * 0.46, r4=w * 0.47, drop=0.0, dp=1.0, rb=0.0, span=360.0, bc=0.0, droop=0.0, bw=25.0)
    if kind == 'helmet':            # dome with a skirt
        p.update(h=h * 0.9, drop=0.25)
    elif kind == 'brim':            # crown + full brim
        p.update(h=h * 0.55, r0=w * 0.25, r1=w * 0.3, r2=w * 0.32, r3=w * 0.33, r4=w * 0.33, rb=w * 0.5)
    elif kind == 'visor':           # crown + partial brim at the front
        p.update(h=h * 0.6, rb=w * 0.6, span=150.0, bc=0.0)
    elif kind == 'tophat':
        p.update(h=h * 0.75, r0=w * 0.3, r1=w * 0.3, r2=w * 0.29, r3=w * 0.28, r4=w * 0.28, rb=w * 0.5)
    elif kind == 'beret':
        p.update(h=h * 0.6, r0=w * 0.3, r1=w * 0.5, r2=w * 0.5, r3=w * 0.42, r4=w * 0.32)
    return p
