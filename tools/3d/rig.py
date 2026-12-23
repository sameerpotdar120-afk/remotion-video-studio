"""Camera and frame fitting for the stitches shot. Pure numpy, so it runs in Blender and in plain Python.

The reference frame (5.6 s) is matched by measurement, not by eye:
- the camera is solved so the cut's top and bottom land on the reference pixels, and its azimuth around the leg so
  the calf's silhouette edges land where the reference's do;
- the cut's centre line is back-projected from the gap measured in the reference, so it wanders the same way;
- the stitch holes are planned from rules (spacing, rise, offsets) whose values were fitted to the reference loops.
"""
from __future__ import annotations

import math
import numpy as np

W_PX, H_PX = 1080, 1920
LENS, SENSOR = 100.0, 36.0
F_PX = H_PX * LENS / SENSOR

# ---------------------------------------------------------------- measurements from the reference frame (pixels)
REF_TOP, REF_BOT = np.array([560.0, 430.0]), np.array([575.0, 1420.0])
# centre of the red gap, every 30 px down the cut
REF_GAP = np.array([[565, 480], [566, 510], [568, 570], [564, 600], [560, 630], [551, 660], [540, 720], [536, 750],
                    [531, 810], [534, 840], [535, 870], [537, 900], [547, 930], [550, 960], [550, 990],
                    [557, 1050], [556, 1080], [556, 1110], [556, 1140], [556, 1170], [557, 1200], [562, 1260],
                    [564, 1290], [573, 1350], [576, 1380], [584, 1410]], float)
# calf silhouette (left, right) at rows 600, 900, 1200, 1500
REF_SIL = {600: (42, 983), 900: (38, 1035), 1200: (40, 1055), 1500: (50, 1031)}
# stitch loops, top to bottom: (left end x, y), (right end x, y) where the thread meets the skin
REF_LOOPS = np.array([
    [[530, 493], [561, 452]], [[522, 571], [584, 527]], [[525, 629], [572, 610]], [[494, 709], [553, 690]],
    [[495, 799], [555, 776]], [[490, 920], [567, 842]], [[507, 1004], [575, 921]], [[518, 1086], [573, 1024]],
    [[521, 1173], [582, 1107]], [[532, 1260], [592, 1191]], [[535, 1352], [592, 1279]], [[537, 1440], [602, 1366]]],
    float)


def look_basis(C, T, roll):
    f = (T - C) / np.linalg.norm(T - C)
    r = np.cross(f, [0, 0, 1.0]); r /= np.linalg.norm(r)
    u = np.cross(r, f)
    cr, sr = math.cos(roll), math.sin(roll)
    return f, r * cr + u * sr, -r * sr + u * cr


class Cam:
    def __init__(self, C, f, r, u):
        self.C, self.f, self.r, self.u = C, f, r, u

    def project(self, p):
        v = np.asarray(p, float) - self.C
        z = v @ self.f
        return np.stack([W_PX / 2 + F_PX * (v @ self.r) / z, H_PX / 2 - F_PX * (v @ self.u) / z], -1)

    def depth(self, p):
        return (np.asarray(p, float) - self.C) @ self.f

    def ray_point(self, px, py, depth):
        px = np.asarray(px, float); py = np.asarray(py, float); depth = np.asarray(depth, float)
        x = (px - W_PX / 2) / F_PX; y = -(py - H_PX / 2) / F_PX
        return (self.C + self.f * depth[..., None] + self.r * (x * depth)[..., None]
                + self.u * (y * depth)[..., None])

    def skin_depth(self, leg, px, py, d0=None, step=0.0005):
        """Depth along the view axis where the ray through (px, py) first meets the skin (vectorised).
        d0 (start of the march) defaults to 6 cm in front of the cut's centre, from the solved camera's distance: a fixed
        0.30 m started INSIDE the leg once the camera pushed in past it (15 s, ~0.28 m), every ray 'hit' at once and
        fit_skin_tone splatted the whole frame onto the map's edge column (the tone rounds then did nothing)"""
        if d0 is None:
            d0 = max(0.02, getattr(self, 'dist', 0.36) - 0.06)
        px = np.atleast_1d(np.asarray(px, float)); py = np.atleast_1d(np.asarray(py, float))
        d = np.full(px.shape, d0); hit = np.zeros(px.shape, bool)
        for _ in range(600):
            inside = leg.sdf(self.ray_point(px, py, d)) < 0
            hit |= inside
            if hit.all():
                break
            d = np.where(hit, d, d + step)
        lo, hi = d - step, d.copy()
        for _ in range(40):
            mid = 0.5 * (lo + hi)
            ins = leg.sdf(self.ray_point(px, py, mid)) < 0
            hi = np.where(ins, mid, hi); lo = np.where(ins, lo, mid)
        out = 0.5 * (lo + hi)
        return np.where(hit, out, np.nan)

    def skin_point(self, leg, px, py):
        return self.ray_point(px, py, self.skin_depth(leg, px, py))


def solve_camera(leg, azim=0.0, beta_deg=14.0, dist=0.55, top=None, bot=None):
    """Camera that puts the cut's ends on REF_TOP / REF_BOT (or top / bot). azim swings it around the leg (radians,
    about +Z)."""
    REF_TOP_, REF_BOT_ = (REF_TOP if top is None else np.asarray(top, float)), (REF_BOT if bot is None else np.asarray(bot, float))
    Ptop = leg.surface_at(0.0, leg.Z1 - 0.001)
    Pbot = leg.surface_at(0.0, leg.Z0 + 0.001)
    Wc = leg.surface_at(0.0, 0.5 * (leg.Z0 + leg.Z1))
    _, n_c, a_c, u_c = leg.frame_at(0.0, 0.5 * (leg.Z0 + leg.Z1))
    ca, sa = math.cos(azim), math.sin(azim)
    Rz = np.array([[ca, -sa, 0], [sa, ca, 0], [0, 0, 1.0]])
    n_v = Rz @ n_c; u_v = Rz @ u_c
    beta = math.radians(beta_deg)
    view_dir = n_v * math.cos(beta) - u_v * math.sin(beta)
    roll = 0.0
    T = Wc.copy()
    L_ref = np.linalg.norm(REF_BOT_ - REF_TOP_)
    ang_ref = math.atan2(REF_BOT_[0] - REF_TOP_[0], REF_BOT_[1] - REF_TOP_[1])
    for _ in range(80):
        C = Wc + view_dir * dist
        cam = Cam(C, *look_basis(C, T, roll))
        pt, pb = cam.project(Ptop), cam.project(Pbot)
        dist *= np.linalg.norm(pb - pt) / L_ref
        mid_err = 0.5 * (pt + pb) - 0.5 * (REF_TOP_ + REF_BOT_)
        depth = cam.depth(Wc)
        T = T + cam.r * (mid_err[0] * depth / F_PX) - cam.u * (mid_err[1] * depth / F_PX)
        roll += (math.atan2(pb[0] - pt[0], pb[1] - pt[1]) - ang_ref) * 0.8
    C = Wc + view_dir * dist
    cam = Cam(C, *look_basis(C, T, roll))
    cam.Wc, cam.n_c, cam.a_c, cam.u_c, cam.dist = Wc, n_c, a_c, u_c, dist
    return cam


def silhouette(leg, cam, rows=(600, 900, 1200, 1500), band=4, P=None):
    """Left/right x of the calf outline at the given image rows (from the dense skin grid)."""
    if P is None:
        P = leg.build()['P']
    P = P[::2, ::2].reshape(-1, 3)
    Q = cam.project(P)
    out = {}
    for y in rows:
        sel = np.abs(Q[:, 1] - y) < band
        out[y] = (float(Q[sel, 0].min()), float(Q[sel, 0].max())) if sel.any() else (np.nan, np.nan)
    return out


def fit_centre(leg, cam):
    """Back-project the reference gap centre onto the skin and make the cut follow it."""
    pts = cam.skin_point(leg, REF_GAP[:, 0], REF_GAP[:, 1])
    ok = np.isfinite(pts).all(-1)
    pts = pts[ok]
    z = pts[:, 2]
    ax, ay = leg.axis(z)
    th = np.arctan2(pts[:, 1] - ay, pts[:, 0] - ax)
    o = np.argsort(z); z, th = z[o], th[o]
    # light smoothing (3-tap), then extend flat beyond the ends
    th_s = th.copy(); th_s[1:-1] = 0.25 * th[:-2] + 0.5 * th[1:-1] + 0.25 * th[2:]
    zt = np.r_[0.0, z[0] - 0.01, z, z[-1] + 0.01, 1.0]
    tt = np.r_[th_s[0], th_s[0], th_s, th_s[-1], th_s[-1]]
    leg.centre_tab = (zt, tt)
    return z, th_s


def to_cut_coords(leg, p):
    """(z, d) of skin points: height and signed arc distance from the cut's centre line."""
    p = np.asarray(p, float)
    z = p[..., 2]
    ax, ay = leg.axis(z)
    th = np.arctan2(p[..., 1] - ay, p[..., 0] - ax)
    d = np.angle(np.exp(1j * (th - leg.centre(z)))) * leg.radius(th, z)
    return z, d


def fit_frame(leg, azim_grid=None, verbose=True):
    """Solve azimuth (silhouette), cut line (gap) and camera together; returns the camera."""
    leg.plan_stitches()
    P = leg.build()['P']
    best = None
    for az in (azim_grid if azim_grid is not None else np.radians(np.arange(-30, 31, 3))):
        cam = solve_camera(leg, az)
        sil = silhouette(leg, cam, P=P)
        err = np.nanmean([abs(sil[y][0] - REF_SIL[y][0]) for y in REF_SIL])
        if verbose:
            print('azim', round(math.degrees(az), 1), 'left edges', [round(sil[y][0]) for y in REF_SIL],
                  'right', [round(sil[y][1]) for y in REF_SIL], 'err', round(err, 1))
        if best is None or err < best[0]:
            best = (err, az)
    return best[1]


# ---------------------------------------------------------------- light, fitted to the reference
SUN_AZ, SUN_EL = 55.0, 10.0         # key light from the camera's left (deg off the view axis) and from above:
# grazing, from the loop shadows (~50 px for ~3 mm loops) and their slope (~0.3 down per right); the calf's lit right
# half then needs a soft fill from the front-right (FILL_*), as in a key/fill studio setup
FILL_AZ, FILL_EL = -35.0, 20.0


# key light set in the CUT's frame (what the shadows measure): degrees off the skin normal from the left, and tilt down
# the leg. Dec 12: fitted to ring B's shadow (rigid, measured outline: tools ringb_key in the skill) and checked on
# the loops: (56, +16) puts the blob's top at 1735 px (reference 1740, the old (60, -3) 1704) and its left edge at 525
# (reference 525), turns the loop shadows down-right at ~1 in 3 as in the reference (the old key ran them level), and
# opens the reference's lit gap between the shank and blade shadows at (650-680, 1560-1590)
SUN_INC, SUN_TILT = (float(__import__('os').environ.get(k, d)) for k, d in (('SUN_INC', 56.0), ('SUN_TILT', 17.0)))
# strip softbox (specular only): where the lit side's mirror rays point at the reference's highlight band (x 215-245,
# rows 620-1340; tools: fit/stripdir.py); a tall strip covers the band's change of angle down the leg
STRIP_DIR, STRIP_DIST, STRIP_W, STRIP_L = (-0.9766, 0.0798, 0.1995), 2.0, 0.15, 1.2


def sun_travel_cut(cam, inc=SUN_INC, tilt=SUN_TILT):
    """Direction the key light travels, from the cut's own frame (n out of the skin, a across to the right, u up)."""
    i, e = math.radians(inc), math.radians(tilt)
    t = -math.cos(i) * cam.n_c + math.sin(i) * (math.cos(e) * cam.a_c - math.sin(e) * cam.u_c)
    return t / np.linalg.norm(t)


# Key as a point lamp (Dec 13): KEY_LAMP='auto' or 'x,y,z' (m). The loops' '>' shadows fit a key travelling almost
# level (inc 59, tilt 3: shadow cost 15.7 px against 20.8 under 56/17) while ring B's shadow, 4 cm lower, keeps 56/17;
# one lamp ~0.45 m up-left gives both (its two back-traced rays pass within 2 cm). 'auto' places it where the ray that
# travels like sun(KEY_LAMP_A inc, tilt) through the cut at z_A meets the one like sun(KEY_LAMP_B) at z_B.
KEY_LAMP = __import__('os').environ.get('KEY_LAMP', 'auto')   # (default since p81; KEY_LAMP= for the sun)
KEY_LAMP_A = tuple(float(v) for v in __import__('os').environ.get('KEY_LAMP_A', '0.305,59,3').split(','))
KEY_LAMP_B = tuple(float(v) for v in __import__('os').environ.get('KEY_LAMP_B', '0.218,56,17').split(','))


def key_lamp(leg, cam):
    """The key lamp's position (m), or None for the sun key."""
    if not KEY_LAMP:
        return None
    if KEY_LAMP != 'auto':
        return np.array([float(v) for v in KEY_LAMP.split(',')])
    (z1, i1, e1), (z2, i2, e2) = KEY_LAMP_A, KEY_LAMP_B
    p1, p2 = leg.point(leg.centre(z1), z1), leg.point(leg.centre(z2), z2)
    t1, t2 = sun_travel_cut(cam, i1, e1), sun_travel_cut(cam, i2, e2)
    (s1, s2), *_ = np.linalg.lstsq(np.c_[-t1, t2], p2 - p1, rcond=None)
    return 0.5 * ((p1 - s1 * t1) + (p2 - s2 * t2))


def key_travel_at(leg, cam, p):
    """Direction the key's light travels at point(s) p: from the lamp, or the sun's one direction."""
    L = key_lamp(leg, cam)
    if L is None:
        return np.broadcast_to(sun_travel_cut(cam), np.shape(p)).copy()
    d = np.asarray(p, float) - L
    return d / np.linalg.norm(d, axis=-1, keepdims=True)


def sun_travel(cam, az=SUN_AZ, el=SUN_EL):
    """Direction a light travels (unit), from the camera's horizontal frame (az: from the left of the view axis)."""
    fh = cam.f * np.array([1, 1, 0.0]); fh /= np.linalg.norm(fh)
    rh = np.cross(fh, [0, 0, 1.0])
    if rh @ cam.r < 0:
        rh = -rh
    a, e = math.radians(az), math.radians(el)
    return math.cos(e) * (math.cos(a) * fh + math.sin(a) * rh) - math.sin(e) * np.array([0, 0, 1.0])


def cast_to_skin(leg, P, t, step=0.0005, max_len=0.08):
    """Where rays from points P along direction t first meet the skin (vectorised march + bisection)."""
    P = np.atleast_2d(np.asarray(P, float))
    s = np.zeros(len(P)); hit = leg.sdf(P) < 0
    for _ in range(int(max_len / step)):
        if hit.all():
            break
        s = np.where(hit, s, s + step)
        hit |= leg.sdf(P + t * s[:, None]) < 0
    lo, hi = np.maximum(s - step, 0), s.copy()
    for _ in range(30):
        mid = 0.5 * (lo + hi)
        ins = leg.sdf(P + t * mid[:, None]) < 0
        hi = np.where(ins, mid, hi); lo = np.where(ins, lo, mid)
    out = P + t * hi[:, None]
    out[~hit] = np.nan
    return out


# ---------------------------------------------------------------- scissors pose
SC_PIVOT_PX = (650.0, 1508.0)
SC_ANCHORS = {'pivot': (650.0, 1508.0), 'ringB': (433.0, 1805.0), 'tipA': (900.0, 1484.0)}   # tipA: on blade A, short of the tip (the tip itself is past the calf's edge)
SC_HEIGHTS = {k: float(__import__('os').environ.get('SC_H_' + k.upper(), d))
              for k, d in (('pivot', 0.002), ('ringB', 0.009), ('tipA', 0.0045))}   # above the skin along the view axis.
# Dec 12, under the (56, +17) key: the reference's blade shadow hugs blade A and its shank strip runs ~60 px off shank
# B, so pivot 2 mm and tipA 4.5 mm (blade A then clears the skin by 0.4 mm; lower and its middle dips in); ring B
# keeps 9 mm (blob top 1736, x 528-602; reference 1740, 525-612). Before (60, -3): 4 / 9 / 8 mm, fitted to the
# hand-traced shank/ring shadow of the reference under the cut-relative key (tilt -3), IoU 0.42, every part >= 1.4 mm clear)
# ring B turned about its long axis: extra depth per pixel right of its centre. With ring B's round tall wire (its
# shadow fills), 3.5e-5 narrows the shadow to the reference's ~95 px capsule (0: a 150 px oval; the old flat-ring fit
# found no gain from twist up to 5e-6: too small a range to see it)
SC_TWIST_B = float(__import__('os').environ.get('SC_TWIST_B', 3.0e-5))
# ring B tilted about its horizontal axis: extra depth per pixel below its centre (positive = its lower end nearer the
# skin, so its shadow ends higher). Dec 14: the reference's ring B shadow ends in a round bottom at y ~1905; ours ran
# off the frame
SC_TILT_B = float(__import__('os').environ.get('SC_TILT_B', 0.0))
# handle A bent toward the camera: lift at its ring (m), growing along the shank. Dec 12: 0.020 threw ring A's shadow
# onto the lit skin at x 720-860 (the reference has none there, nor round ring A); 0.008 lays it into the shank strip
# by the pivot, where the reference is dark, with its hole near the reference's lit notch
# (Dec 14: 0.004. Looked at 2x with contrast, the reference's lit patch right of the shank stroke is open skin that runs
# down to the frame's bottom, not a ring's hole; at 0.008 ring A drew a curved dark band across it. At 0.004 its shadow
# hides under shank B's steel, as the reference shows no ring A shadow at all. With two tone rounds: p105)
SC_BOW_A = float(__import__('os').environ.get('SC_BOW_A', 0.004))
SC_RING_A = (322.0, 1461.0)


class ScissorPose:
    """Places the scissors so every part stays on its measured pixel, on a plane tilted off the skin by the heights
    read from their shadows: each local point slides along its own camera ray to the plane's depth."""

    def __init__(self, cam, leg, heights=None, twist_b=None, bow_a=None):
        self.cam = cam
        self.twist_b = SC_TWIST_B if twist_b is None else twist_b
        self.bow_a = SC_BOW_A if bow_a is None else bow_a
        h = dict(SC_HEIGHTS, **(heights or {}))
        px = np.array([SC_ANCHORS[k] for k in ('pivot', 'ringB', 'tipA')])
        dep = np.array([cam.skin_depth(leg, x, y)[0] - h[k] for k, (x, y) in zip(('pivot', 'ringB', 'tipA'), px)])
        A = np.c_[np.ones(3), px - np.array(SC_PIVOT_PX)]
        self.coef = np.linalg.solve(A, dep)               # depth = c0 + c1 (px - 650) + c2 (py - 1508)
        self.depth_pivot = self.coef[0]
        self.s = self.depth_pivot / F_PX                  # metres per pixel at the pivot (scissors.py scale)

    def plane_depth(self, px, py):
        return self.coef[0] + self.coef[1] * (px - SC_PIVOT_PX[0]) + self.coef[2] * (py - SC_PIVOT_PX[1])

    def to_world(self, P, half=None):
        """Scissor-local points (X right, Y up, Z toward camera; metres at the pivot's scale) -> world.
        half='B' applies the finger ring's twist (it grows in along the shank)."""
        P = np.asarray(P, float)
        px = SC_PIVOT_PX[0] + P[..., 0] / self.s
        py = SC_PIVOT_PX[1] - P[..., 1] / self.s
        d = self.plane_depth(px, py)
        if half == 'B' and self.twist_b:
            rb = np.array(SC_ANCHORS['ringB']); pv = np.array(SC_PIVOT_PX); g = rb - pv
            tt = ((px - pv[0]) * g[0] + (py - pv[1]) * g[1]) / (g @ g)
            w = np.clip((tt - 0.45) / 0.4, 0, 1); w = w * w * (3 - 2 * w)
            d = d + self.twist_b * (px - rb[0]) * w
            if SC_TILT_B:
                d = d + SC_TILT_B * (py - rb[1]) * w
        if half == 'A' and self.bow_a:
            ra = np.array(SC_RING_A); pv = np.array(SC_PIVOT_PX); g = ra - pv
            tt = np.clip(((px - pv[0]) * g[0] + (py - pv[1]) * g[1]) / (g @ g), 0, None)
            w = np.clip((tt - 0.25) / 0.75, 0, None)
            d = d - self.bow_a * w * w
        return self.cam.ray_point(px, py, d - P[..., 2] * (d / self.depth_pivot))


# ---------------------------------------------------------------- one call: leg + camera fitted to the reference
LEG_RSCALE, CAM_AZIM_DEG, WOUND_HALFWIDTH = 0.94, -16.5, 0.0019
# visible gap half-width, applied AFTER the camera and cut line are solved with WOUND_HALFWIDTH (the solve back-projects
# the reference's gap centre, so changing the width there moves the camera and every fitted stitch): 1.9 mm read
# ~45 px wide at row 990 where the reference's wall + dark core is ~31 px
WOUND_W_VIS = float(__import__('os').environ.get('WOUND_W', 0.0014))
WOUND_PROF = __import__('os').environ.get('WOUND_PROF', '0.345:1.0,0.325:1.0,0.31:0.85,0.295:0.85,0.283:1.2,0.26:1.3')   # 'z:mult,...' (z up the leg, m)
# calf shape right of the cut (leg.rshape), fitted to the reference's shading there: the skin stays evenly lit out to
# x ~800, then turns over at a sharper edge. Dec 12 refit under the (56, +16) key THROUGH OUR RENDER'S OWN TRANSFER
# (a cubic g(n.l) -> graded lightness learned from p43 at the same key, so fill, bounce, SSS and the grade are in it;
# a bare Lambert key + ambient model said the old shape fitted while the render's terminator sat ~20 px right):
# predicted rms right of the cut 8.0 -> 2.1 grey levels (rows 560-1400, x 700 to the edge)
REF_RSHAPE = (np.array([0.24, 0.30, 0.36]), np.array([0.40, 0.58, 0.76, 0.94, 1.12, 1.30]),
              np.array([[-0.187, 0.038, 0.159, -1.099, -0.514, -0.242],
                        [0.200, 0.518, -0.176, -1.265, -0.351, -0.145],
                        [-0.620, -0.947, -1.591, -0.238, -0.059, -0.024]]) * 1e-3, 0.13)
# outline correction (leg.sil_tab): radius offsets (m) on the sides forming the picture's left / right edges, fitted
# to where the reference's skin meets the blue background (tools/3d/fit_outline.py, every 60 px from y 200 to 1875,
# camera held from setup: mean 0.9 px). The first fit (~2 px) went stale as later solves moved the camera: by p38
# both edges sat 7-14 px left of the reference and sky showed in the top-left corner, where the reference is all skin.
# Refit whenever the camera solve, the cut or the rig change.
# (Dec 12: refit to the BRIGHTNESS edge, OUTLINE_MEASURE=g, 0.61 px: the reference's hue turns blue ~5 px before its
# brightness rises, so the (blue - red) fit left our right edge 6-10 px short by brightness, which put the worst
# 60 px grid cells, L +7, all down the right edge). Right side only: the left edge agreed within 1-2 px, and the
# refit's top left knots, unconstrained where the reference's leg runs off the frame, sagged and let sky into the
# top-left corner again (p58), so the left side keeps the earlier fit
REF_SIL_TAB = (np.linspace(0.18, 0.42, 13),
               np.array([-0.01123, -0.01006, -0.00887, -0.00768, -0.00648, -0.00624, -0.00679, -0.00623, -0.00672,
                         -0.00550, -0.00103, 0.00344, 0.00791]),
               np.array([-0.01191, -0.00674, -0.00154, 0.00376, 0.00697, 0.00836, 0.00800, 0.00597, 0.00279,
                         0.00030, -0.00067, -0.00044, -0.00021]))

# Per-stitch fit to the reference strokes (top stitch first): holes in cut coordinates (z up the leg, d across the
# cut, metres) and the elastica's slack, clamp angles and twist, chosen so each loop's visible centreline lands on the
# reference's white stroke and its cast shadow on the reference's '>' shadow (chamfer distances, mean px; the stroke
# alone can't show how high a face-on loop stands, its shadow can). The clamp angles (from the skin normal) are kept
# at 45 deg or more: the reference's loop ends taper to points, so the thread leaves and enters the skin low, where
# upright exits (the earlier 0-25 deg fit) showed round ends. twist turns the loop's plane about its chord (deg);
# side_a / side_b turn each end along the cut (deg): both turned up the leg make the reference's S. Scored against each
# stroke's centreline (medial axis): against the 8 px wide stroke mask any straight line inside it scored zero.
# Fitted with the eased hole contact (rope.elastica) and a penalty on bends over 25 deg per segment (no waves).
# (Dec 13: refit under the key lamp, shadow weight 1.0, fit/stitchK.py: every centreline equal or better, shadows
# lower; mean shadow 13.1 px against 14.8 for the p71 table under the same lamp, centreline 5.26 against 7.74)
# (Dec 13, later: loops 5-11 refit against a filled shadow mask, fit/stitchL.py: the reference's shadows are soft bands
# 8-10 px wide and the old mask kept only their outlines; loop 7's shadow cost 23.6 -> 12.0, loop 9's 17.3 -> 12.8)
REF_STITCHES = [
    dict(zA=0.34510, dA=-0.00320, zB=0.35080, dB=0.00220, slack=1.67, exit=33, entry=86, twist=-13, side_a=-36, side_b=-20),   # centreline 5.90 px, shadow 6.9 px (exit floor 20 deg, Dec 13)
    dict(zA=0.33630, dA=-0.00410, zB=0.34280, dB=0.00310, slack=1.86, exit=54, entry=88, twist=-3, side_a=-40, side_b=-28),   # centreline 5.62 px, shadow 5.0 px (exit floor 20 deg, Dec 13)
    dict(zA=0.33180, dA=-0.00280, zB=0.33360, dB=0.00310, slack=1.92, exit=35, entry=86, twist=2, side_a=-28, side_b=-5),   # centreline 4.67 px, shadow 7.6 px (exit floor 20 deg, Dec 13)
    dict(zA=0.32390, dA=-0.00420, zB=0.32550, dB=0.00300, slack=1.88, exit=36, entry=66, twist=10, side_a=-47, side_b=-17),   # centreline 3.05 px, shadow 7.7 px (exit floor 20 deg, Dec 13)
    dict(zA=0.31520, dA=-0.00310, zB=0.31720, dB=0.00300, slack=2.52, exit=69, entry=79, twist=13, side_a=-39, side_b=-26),   # centreline 8.04 px, shadow 6.6 px (exit floor 20 deg, Dec 13)
    dict(zA=0.30390, dA=-0.00470, zB=0.31160, dB=0.00410, slack=1.36, exit=75, entry=70, twist=1, side_a=-36, side_b=-35),   # centreline 8.19 px, shadow 10.9 px (filled shadow mask, Dec 13)
    dict(zA=0.29680, dA=-0.00390, zB=0.30360, dB=0.00320, slack=1.41, exit=88, entry=65, twist=-14, side_a=-32, side_b=-39),   # centreline 5.07 px, shadow 9.3 px (filled shadow mask, Dec 13)
    dict(zA=0.28810, dA=-0.00310, zB=0.29560, dB=0.00310, slack=1.72, exit=66, entry=77, twist=-3, side_a=-44, side_b=-23),   # centreline 2.84 px, shadow 12.0 px (filled shadow mask, Dec 13)
    dict(zA=0.28080, dA=-0.00288, zB=0.28723, dB=0.00308, slack=1.28, exit=75, entry=77, twist=-10, side_a=6, side_b=14),   # centreline 2.93 px, shadow 14.3 px (filled shadow mask, Dec 13)
    dict(zA=0.27299, dA=-0.00268, zB=0.27916, dB=0.00363, slack=1.54, exit=88, entry=72, twist=-16, side_a=-37, side_b=-35),   # centreline 3.71 px, shadow 12.8 px (filled shadow mask, Dec 13)
    dict(zA=0.26541, dA=-0.00297, zB=0.27124, dB=0.00309, slack=1.61, exit=72, entry=63, twist=35, side_a=-25, side_b=37),   # centreline 3.06 px, shadow 6.7 px (filled shadow mask, Dec 13)
    dict(zA=0.25704, dA=-0.00362, zB=0.26409, dB=0.00322, slack=1.59, exit=88, entry=64, twist=5, side_a=-65, side_b=-68),   # centreline 5.51 px, shadow 7.9 px (filled shadow mask, Dec 13)
]


# SUT_SPAN='kA,kB' (Dec 19): scale every stitch's hole offsets from the cut (dA left, dB right). At 0.5-4.5 s the
# reference's loops reach ~8 mm left and ~5.5 mm right of the gap where the hero table has ~3.5 / 3 mm
if __import__('os').environ.get('SUT_SPAN'):
    _ka, _kb = (float(v) for v in __import__('os').environ['SUT_SPAN'].split(','))
    for _st in REF_STITCHES:
        _st['dA'] *= _ka; _st['dB'] *= _kb
# per-stitch overrides for tests: REF_ST='9:side_b=-5,entry=70;3:slack=1.8' (stitch index from the top)
for _it in filter(None, __import__('os').environ.get('REF_ST', '').split(';')):
    _i, _kv = _it.split(':')
    for _p in _kv.split(','):
        _k, _v = _p.split('=')
        REF_STITCHES[int(_i)][_k] = float(_v)


def setup(Leg, plan, **leg_kw):
    """Build the leg, plan the stitches, and fit camera + cut line to the reference. Returns (leg, cam)."""
    kw = dict(rscale=LEG_RSCALE, wound_halfwidth=WOUND_HALFWIDTH); kw.update(leg_kw)
    leg = Leg(**kw)
    if REF_STITCHES:
        leg.stitch_table = REF_STITCHES
    leg.sil_tab = REF_SIL_TAB
    leg.rshape = REF_RSHAPE
    plan(leg); leg.build()
    az = math.radians(CAM_AZIM_DEG)
    for _ in range(2):
        cam = solve_camera(leg, az); fit_centre(leg, cam); leg.build()
    cam = solve_camera(leg, az)
    if WOUND_W_VIS and abs(WOUND_W_VIS - leg.W) > 1e-9:
        leg.W = WOUND_W_VIS; leg.build()
    if WOUND_PROF:
        # gap width along the cut, after the solve like WOUND_W: the reference's dark gap (thread-free rows) is 27-30 px
        # at the top, 19-24 in the middle and 29-37 at the bottom, where ours ran a flat 25-29
        kv = sorted((float(a), float(b)) for a, b in (q.split(':') for q in WOUND_PROF.split(',')))
        leg.w_prof = (np.array([k for k, _ in kv]), np.array([v for _, v in kv])); leg.build()
    _rt = __import__('os').environ.get('LEG_RTOP', '0.4,0.6,0.0008')
    if _rt:
        # the right half of the gap narrowed at the top (leg.py), after the solve so the camera stays put
        leg.rtop = tuple(float(v) for v in _rt.split(',')); leg.build()
    _st = __import__('os').environ.get('LEG_SIL_TOP', '0.399,0.418,0.008')
    if _st:
        # (Dec 13) the reference's right outline curves LEFT above row ~150 (skin -> the shorts' black inside: x 862 at
        # row 5, 900 at 80, 937 at 155) where the table's knots, unconstrained above the sky (fit rows 200+), ran it
        # straight up at 915-933: 53 px off at the top. A linear taper of the right side from z0 to z1 (m, amp) fitted
        # it to 3.3 px rms (fit/siltop2.py); rows 170+ unchanged. After the solve, so the camera stays put
        z0, z1, amp = (float(v) for v in _st.split(','))
        zk, dl, dr = leg.sil_tab
        zz = np.unique(np.r_[zk, np.linspace(0.38, 0.50, 61)])
        leg.sil_tab = (zz, np.interp(zz, zk, dl), np.interp(zz, zk, dr) - amp * np.clip((zz - z0) / (z1 - z0), 0, 1))
        leg.build()
    _stl = __import__('os').environ.get('LEG_SIL_TOPL', '')
    if _stl:
        # (Dec 21) the same taper on the LEFT side (z0, z1, amp m). At 0.5 s the reference's shorts narrow toward the
        # top-left (outline x 100 at the hem -> ~150 at row 0) where ours widened with the thigh (-> ~60) and covered
        # the sky in the frame's top-left corner. The shorts follow the leg's radius, so they taper too
        z0, z1, amp = (float(v) for v in _stl.split(','))
        zk, dl, dr = leg.sil_tab
        zz = np.unique(np.r_[zk, np.linspace(0.38, 0.60, 89)])
        leg.sil_tab = (zz, np.interp(zz, zk, dl) - amp * np.clip((zz - z0) / (z1 - z0), 0, 1), np.interp(zz, zk, dr))
        leg.build()
    leg.cam_hero = cam      # the hero frame's camera: things placed from its pixels (lights, far leg) stay world-fixed
    _sim = __import__('os').environ.get('CAM_SIM', '')
    if _sim:
        # (Dec 14) other frames of the same continuous shot: the world stays as fitted to ref56 and only the camera
        # moves. CAM_SIM = 'a,b,tx,c,d,ty' is the 2x3 affine taking ref56 pixels to this frame's pixels (ECC on the
        # frames, refvid tools); the cut's ends are mapped through it and the camera alone is re-solved
        A = np.array([float(v) for v in _sim.split(',')]).reshape(2, 3)
        tp, bt = (A @ np.r_[q, 1.0] for q in (REF_TOP, REF_BOT))
        # (Dec 20) the re-solve aims at the cut's ends on its centre line, which sit on the gap's floor: a wider WOUND_W
        # moved them and so the camera (3.5 s, WOUND_W .0035: the leg's left outline 21 px right, the frame-edge
        # cells +8 dE). Solve at the default visible width, then put the asked width back
        _w_ask = leg.W
        if abs(_w_ask - 0.0014) > 1e-9:
            leg.W = 0.0014; leg.build()
        # CAM_DAZ / CAM_BETA (deg): the move also orbits the leg (7.0 s: the outline moved +30 px, the cut +12); fitted
        # on the silhouette with match/camorbit.py
        cam = solve_camera(leg, az + math.radians(float(__import__('os').environ.get('CAM_DAZ', 0.0))),
                           beta_deg=float(__import__('os').environ.get('CAM_BETA', 14.0)), top=tp, bot=bt)
        if abs(leg.W - _w_ask) > 1e-9:
            leg.W = _w_ask; leg.build()
    # (Dec 15) the healing stages, after every camera solve (the CAM_SIM re-solve
    # included: before it, the swell moved the 10.0 s camera from 0.476 to 0.454 m) so the camera stays put: LEG_GAP_K scales the gap's width (the lips
    # closing, 10 s on), LEG_SWELL = 'amp,width,offset,lobe' (m) raises both lips (leg.height)
    _gk = __import__('os').environ.get('LEG_GAP_K', '')
    if _gk:
        leg.gap_k = float(_gk); leg.build()
    _sw = __import__('os').environ.get('LEG_SWELL', '')
    if _sw:
        leg.swell = tuple(float(v) for v in _sw.split(',')); leg.build()
    _vn = __import__('os').environ.get('LEG_VEIN', '')   # tissue network map (leg.height, match/veinmap.py)
    if _vn:
        _vp = _vn.split(',')
        _vz = np.load(_vp[0])
        leg.vein = (_vz['d'], _vz['z'], _vz['m'], float(_vp[1]) if len(_vp) > 1 else 0.0006,
                    float(_vp[2]) if len(_vp) > 2 else 0.25)
        leg.build()
    _fl = __import__('os').environ.get('LEG_FILL', '')   # healing fill level 0..1 in the gap (leg.height)
    if _fl:
        leg.fill = float(_fl); leg.build()
    return leg, cam
