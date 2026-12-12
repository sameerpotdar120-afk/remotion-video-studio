"""Scissors built straight from measurements in the reference frame (pixels), so the projection matches it exactly.

The scissors lie in a plane facing the camera at depth D. On such a plane a pixel offset maps to metres by one scale
(s = D / focal_px), so a shape drawn in pixels is the same shape in 3D. Local axes: X = image right, Y = image up,
Z = toward the camera. Pure numpy; returns grids that the Blender script turns into meshes.

Reference measurements (5.6 s frame, 1080x1920, y down):
- pivot (gold screw) at (650, 1508), screw ~25 px across
- half A (BACK layer): blade to tip (990, 1475); handle to oval ring centred (322, 1461), ring outer 176x142 px
- half B (FRONT layer): blade to tip (922, 1248); handle to oval ring centred (433, 1805), ring outer 158x174 px
- blades ~52 px wide at the base, cutting edges face each other; ring wire ~22 px thick; shanks ~34 px at the pivot
- the thread lies in the open jaws: behind blade B near the pivot, just above blade A's edge, out to the right edge
"""
from __future__ import annotations

import math
import os
import numpy as np

PIVOT = np.array([650.0, 1508.0])
HALVES = {
    # tip, ring centre, ring outer size (w, h) as seen, layer (-1 back, +1 front), edge side (+1 = CCW side)
    'A': dict(tip=(990.0, 1475.0), ring=(322.0, 1461.0), ring_wh=(176.0, 142.0), layer=-1, edge=+1, round=2.0),
    # ring B: traced 354-515 x 1715-1875 with a ~22 px wire; the ring is tilted, so as built its picture is squashed
    # (158x155 rendered 153x130): the built size is set so the render lands on the traced box
    # (p40: wire 16 drew a 31-34 px band against the reference's 20-26 and a small hole; 11 matches. The reference's
    # ring B shadow is a SOLID blob: a flat ribbon can't fill its hole's shadow, a round wire ~2x as tall as wide can
    # under this low key, so ring B's wire is round: round=2.2)
    'B': dict(tip=(922.0, 1248.0), ring=(434.0, 1797.0), ring_wh=(166.0, 191.0), layer=+1, edge=-1, wire=11.0, round=2.2),
}
# Each half's plate outline traced from the reference's steel pixels (5.6 s frame, rows/columns every 15-20 px:
# blue-grey pixels, b > r + 12, not sky, not the white thread). Half A (back): ring A's shank, widening toward the
# pivot, then blade A with its straight cutting edge along y ~1466 (about 40 px ABOVE the pivot) out to the tip.
# Half B (front): blade B from its tip down to the pivot (the jaws' V at ~(745, 1462) holds the thread), then the
# shank that drops steeply and turns left into ring B. Overlap near the pivot (A behind B) is closed by straight runs.
TRACED = {
    'A': [(392, 1478), (402, 1486), (412, 1489), (420, 1488), (440, 1482), (460, 1476), (480, 1472), (500, 1468), (520, 1466),
          (540, 1464), (600, 1465), (700, 1466), (800, 1466), (900, 1467), (960, 1469), (982, 1471), (992, 1475),
          (980, 1480), (960, 1487), (940, 1495), (920, 1501), (900, 1505), (880, 1509), (860, 1512), (840, 1515),
          (820, 1517), (800, 1519), (780, 1521), (760, 1523), (740, 1526), (720, 1529), (700, 1531), (680, 1533),
          (650, 1534), (620, 1532), (590, 1527), (560, 1520), (540, 1511), (520, 1504), (500, 1501), (480, 1503),
          (460, 1505), (440, 1508), (420, 1511), (410, 1514), (400, 1516), (390, 1518), (380, 1519), (365, 1522)],
    'B': [(922, 1244), (916, 1260), (903, 1275), (887, 1290), (875, 1305), (859, 1320), (847, 1335), (831, 1350),
          (819, 1365), (805, 1380), (791, 1395), (777, 1410), (763, 1425), (750, 1440), (744, 1455), (735, 1470),
          (720, 1485), (700, 1500), (685, 1515), (675, 1530), (665, 1540), (643, 1560), (623, 1580), (607, 1600),
          (589, 1620), (569, 1640), (547, 1660), (521, 1680), (491, 1700), (482, 1704), (480, 1712), (464, 1717),
          (446, 1717), (434, 1712), (440, 1704), (454, 1700), (480, 1680), (504, 1660), (524, 1640), (552, 1620), (562, 1600), (568, 1580),
          (576, 1560), (584, 1540), (592, 1520), (605, 1500), (625, 1480), (645, 1462), (656, 1455), (672, 1440),
          (688, 1425), (704, 1410), (724, 1395), (738, 1380), (756, 1365), (772, 1350), (792, 1335), (808, 1320),
          (828, 1305), (848, 1290), (870, 1275), (892, 1260), (912, 1248)],
}
BLADE_BASE_PX = 52.0
EDGE_PX = 8.0
WIRE_PX = 12.5          # ring wire half-width in the picture
SHANK_W_PX = (46.0, 26.0)  # shank width at the pivot -> at the ring
BOSS_PX = 27.0
SCREW_PX = 16.5
THICK = 0.0016           # plate thickness (m)
LAYER_Z = 0.00085        # each half sits this far in front of / behind the middle plane


def chaikin(P, n=2):
    """Corner-cutting smoothing of a closed polygon (the traced points have kinks the bevel would show)."""
    for _ in range(n):
        Q = np.roll(P, -1, 0)
        P = np.stack([0.75 * P + 0.25 * Q, 0.25 * P + 0.75 * Q], 1).reshape(-1, 2)
    return P


# Dec 12: handle A rendered 4-6 px thinner than its trace (the reference's own steel pixels, matched within 1 px):
# the bevel and the steel defocus pull the visible edge in. Grow the traced outline outward there (px, by x: full
# left of GROW_X0, none right of GROW_X1). Env SC_GROW_A.
GROW = {'A': (float(os.environ.get('SC_GROW_A', 3.0)), 600.0, 650.0)}


def grow(P, key):
    if key not in GROW or GROW[key][0] == 0:
        return P
    g, x0, x1 = GROW[key]
    Q = np.roll(P, -1, 0) - np.roll(P, 1, 0)
    n = np.stack([Q[:, 1], -Q[:, 0]], -1); n /= np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9)
    if np.sum(n * (P - P.mean(0))) < 0:                                  # make n point outward
        n = -n
    w = np.clip((x1 - P[:, 0]) / (x1 - x0), 0, 1)
    return P + n * (g * w)[:, None]


def to_local(px, s):
    """Pixel (x, y-down) -> plane-local metres (X right, Y up) relative to the pivot."""
    p = np.asarray(px, float) - PIVOT
    return np.array([p[..., 0] * s, -p[..., 1] * s]).T if p.ndim > 1 else np.array([p[0] * s, -p[1] * s])


def ring_semi_axes(w, h, ang):
    """Semi-axes (along the handle, across it) of an ellipse rotated by ang whose bounding box is w x h."""
    c2, s2 = math.cos(ang) ** 2, math.sin(ang) ** 2
    W2, H2 = (w / 2) ** 2, (h / 2) ** 2
    det = c2 * c2 - s2 * s2
    if abs(det) < 1e-6:
        return w / 2, h / 2
    a2 = (W2 * c2 - H2 * s2) / det
    b2 = (H2 * c2 - W2 * s2) / det
    return math.sqrt(max(a2, 1.0)), math.sqrt(max(b2, 1.0))


def _rot(v, deg):
    a = math.radians(deg)
    return np.array([v[0] * math.cos(a) - v[1] * math.sin(a), v[0] * math.sin(a) + v[1] * math.cos(a)])


def plate_outline(spec, s, n_blade=70, n_shank=50):
    """Outline (in plane-local metres) of one half as ONE flat plate: blade -> pivot -> broad shank to the ring.

    Measured on the reference: blade 52 px wide at the pivot with a straight cutting edge and a curved spine, the
    shank ~46 px wide at the pivot narrowing to ~26 px where it meets the ring.
    """
    tip = to_local(spec['tip'], s)
    L = np.linalg.norm(tip); d = tip / L; m = _rot(d, 90)
    sg = spec['edge']
    rc = to_local(spec['ring'], s)
    dist = np.linalg.norm(rc); g = rc / dist
    ang = math.atan2(g[1], g[0])
    a_out, b_out = ring_semi_axes(spec['ring_wh'][0], spec['ring_wh'][1], ang)
    a_c = (a_out - WIRE_PX) * s
    near = rc - g * (a_c - WIRE_PX * s * 0.5)
    # blade: offsets along m (edge side faces the other blade)
    t = np.linspace(1.0, 0.0, n_blade)[:, None]
    c_bl = t * L * d
    edge = sg * EDGE_PX * s * (1 - t)
    spine = -sg * (BLADE_BASE_PX - EDGE_PX) * s * (1 - t ** 1.6)
    side1_bl = c_bl + m * edge; side2_bl = c_bl + m * spine
    # shank: bezier from the pivot (straight on from the blade) bending into the ring along g
    p0 = np.zeros(2); p1 = -d * dist * 0.32; p2 = near - g * dist * 0.30; p3 = near
    u = np.linspace(0, 1, n_shank)[1:, None]
    c_sh = (1 - u) ** 3 * p0 + 3 * (1 - u) ** 2 * u * p1 + 3 * (1 - u) * u ** 2 * p2 + u ** 3 * p3
    tg = np.gradient(np.vstack([p0, c_sh]), axis=0)[1:]
    tg /= np.linalg.norm(tg, axis=-1, keepdims=True)
    nrm = np.stack([-tg[:, 1], tg[:, 0]], -1)                         # left of the walking direction
    # at the pivot the plate spans m in [edge, spine]; express that across the shank's normal and blend to symmetric
    o_e, o_s = sg * EDGE_PX * s, -sg * (BLADE_BASE_PX - EDGE_PX) * s
    centre0 = 0.5 * (o_e + o_s); half0 = 0.5 * abs(o_e - o_s) * (SHANK_W_PX[0] / BLADE_BASE_PX)
    flip = np.sign(np.sum(nrm[0] * m))                                # shank normal vs blade normal
    k = u ** 0.8
    centre = centre0 * flip * (1 - k)
    half = half0 * (1 - k) + 0.5 * SHANK_W_PX[1] * s * k
    side1_sh = c_sh + nrm * (centre + half); side2_sh = c_sh + nrm * (centre - half)
    # stitch the two sides into one closed outline: blade side1 (tip->pivot), shank one side, back along the other
    # decide which shank side continues blade side1 (the one nearer to it at the pivot)
    if np.linalg.norm(side1_sh[0] - side1_bl[-1]) > np.linalg.norm(side2_sh[0] - side1_bl[-1]):
        side1_sh, side2_sh = side2_sh, side1_sh
    outline = np.vstack([side1_bl, side1_sh, side2_sh[::-1], side2_bl[::-1][:-1]])
    return outline, (d, m, L)


def tube(path, radius, sides=28, flat=1.0, closed=False):
    path = np.asarray(path, float); n = len(path)
    tg = (np.roll(path, -1, 0) - np.roll(path, 1, 0)) if closed else np.gradient(path, axis=0)
    tg /= np.linalg.norm(tg, axis=-1, keepdims=True)
    nx = np.cross(tg, [0, 0, 1.0]); nx /= np.maximum(np.linalg.norm(nx, axis=-1, keepdims=True), 1e-9)
    ny = np.cross(tg, nx)
    a = np.linspace(0, 2 * np.pi, sides, endpoint=False)
    rad = np.broadcast_to(np.asarray(radius, float), (n,))[:, None, None]
    ring = np.cos(a)[None, :, None] * nx[:, None] + flat * np.sin(a)[None, :, None] * ny[:, None]
    g = path[:, None] + rad * ring
    return np.concatenate([g, g[:1]], 0) if closed else g


def ring(spec, s):
    rc = to_local(spec['ring'], s)
    g = rc / np.linalg.norm(rc)
    ang = math.atan2(g[1], g[0])
    a_out, b_out = ring_semi_axes(spec['ring_wh'][0], spec['ring_wh'][1], ang)
    wire = float(os.environ.get('SC_WIRE_' + spec['key'], spec.get('wire', WIRE_PX))) if 'key' in spec else spec.get('wire', WIRE_PX)
    a_c, b_c = (a_out - wire) * s, (b_out - wire) * s
    z0 = spec['layer'] * LAYER_Z
    th = np.linspace(0, 2 * np.pi, 180, endpoint=False)
    ex, ey = a_c * np.cos(th), b_c * np.sin(th)
    ca, sa = math.cos(ang), math.sin(ang)
    path = np.stack([rc[0] + ca * ex - sa * ey, rc[1] + sa * ex + ca * ey, np.full_like(th, z0)], -1)
    # wire as wide as measured in the picture; thickness: SC_RING_ROUND x its half-width (0 = as thick as the plate).
    # A flat oval only caught the key as a 1-px line on its sides; the reference's rings show broad highlights there
    rr = float(os.environ.get('SC_RING_ROUND_' + spec.get('key', ''), os.environ.get('SC_RING_ROUND', spec.get('round', 0.0))))
    return tube(path, wire * s, sides=32, flat=max(THICK * 0.5, rr * wire * s) / (wire * s), closed=True)


def build(s):
    """Plate outlines + ring grids in plane-local metres, the capsules for the thread physics, and dimensions."""
    plates, rings, caps = {}, {}, []
    for key, spec in HALVES.items():
        outline, (d, m, L) = plate_outline(spec, s)
        if key in TRACED:
            outline = to_local(grow(chaikin(np.array(TRACED[key], float), 2), key), s)
        plates[key] = outline
        rings[key] = ring(dict(spec, key=key), s)
        z0 = spec['layer'] * LAYER_Z
        for t0, t1 in ((0.0, 0.3), (0.3, 0.6), (0.6, 0.85), (0.85, 1.0)):
            tm = 0.5 * (t0 + t1)
            mid_off = -spec['edge'] * 0.5 * (BLADE_BASE_PX - 2 * EDGE_PX) * s * (1 - tm)
            a = np.r_[d * t0 * L + m * mid_off, z0]; b = np.r_[d * t1 * L + m * mid_off, z0]
            caps.append((a, b, THICK * 0.7))
    return plates, rings, caps, dict(screw_r=SCREW_PX * s)
