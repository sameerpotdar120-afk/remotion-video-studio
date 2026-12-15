"""Build a toon character's body from parts fitted to the turnaround views, as one smooth mesh.

usage: python3 -I parts.py CHAR.json VIEWDIR OUTDIR [--vox 12] [--k 40] [--only a,b]

CHAR.json (tools/toon3d/chars/*.json) holds, per part, an outline polygon in the front and side views (image px).
A part's silhouette in a view is the view mask (views.py) inside its polygon, minus the shared "exclude" polygons
(hands, rifle, bags: built separately) and any "minus_front"/"minus_side" polygons or parts.
Kinds:
  loft       per row of the views: an origin-centred superellipse |dx/a|^n + |dy/b|^n = 1 whose x extent is the
             part's front silhouette in that row and y extent its side silhouette ("round": the depth is capped at
             the width across the limb, for arms whose side outline overlaps the torso)
  ellipsoid  from a front box (x0, y0, x1, y1) and a side box, or "depth": [y0, y1] in world px
  disc       an ear: a flattened ellipsoid turned by "yaw" degrees about z, sized so both views see its box
  box        a rounded box from a front and a side box
  tilted     an ellipsoid in world px ("c", "r"), pitched about x by "pitch" degrees; "half" keeps its top half
  mirror     "of": another part (listed before it) reflected in x, for a limb a drawing crops off
  brim       a hat brim: an elliptic plate ("rx", "ry") of half-thickness "t" with a rounded rim, pitched like
             "tilted" and drooping "droop": [at the x ends, at the y ends] px below its centre (a bowl upside down)
The parts are unioned with a smooth minimum (k px), sampled on a grid and meshed with marching cubes.
Writes OUTDIR/body.ply, OUTDIR/parts.npz (signed field) and OUTDIR/parts_sil.png (silhouettes against the masks).
"""
import sys, os, json, math
import numpy as np, cv2
from scipy.ndimage import gaussian_filter1d, median_filter, gaussian_filter, distance_transform_edt, map_coordinates
from skimage.measure import marching_cubes

argv = sys.argv[1:]
CH = json.load(open(argv[0]))
VD, OUT = argv[1], argv[2]
os.makedirs(OUT, exist_ok=True)


def opt(n, d):
    return argv[argv.index(n) + 1] if n in argv else d


VOX = float(opt('--vox', 12))
K = float(opt('--k', 40))
ONLY = opt('--only', '')
# build the surface this many px outside the parts: the view textures then trim it back to each drawing's outline
# (alpha), so a drawn angle never shows a gap where the parts fall short of the drawing
INFLATE = float(opt('--inflate', 0))
CXF, CXS, G = CH['cx_front'], CH['cx_side'], CH['ground']
MASK = {v: cv2.imread(os.path.join(VD, v + '_mask.png'), 0) > 127 for v in ('front', 'side', 'back', '34')}
H, Wimg = MASK['front'].shape


def poly_mask(pts):
    m = np.zeros((H, Wimg), np.uint8)
    cv2.fillPoly(m, [np.array(pts, np.int32)], 1)
    return m > 0


EXCL = {v: np.zeros((H, Wimg), bool) for v in ('front', 'side')}
for v in ('front', 'side'):
    for pts in CH.get('exclude', {}).get(v, {}).values():
        EXCL[v] |= poly_mask(pts)


def part_sil(name, view, excl=True):
    p = CH['parts'][name]
    m = MASK[view] & poly_mask(p[view])
    if excl:
        m &= ~EXCL[view]
    for sub in p.get('minus_' + view, []):
        m &= ~poly_mask(CH['parts'][sub][view] if isinstance(sub, str) else sub)
    return m


# world grid
xs = np.arange(-1600, 1600, VOX) + VOX / 2
ys = np.arange(-1600, 1600, VOX) + VOX / 2
zs = np.arange(0, G + VOX, VOX) + VOX / 2


def rows_extents(m):
    """For each z sample: (lo, hi) of the silhouette in image columns, NaN where empty."""
    lo = np.full(len(zs), np.nan); hi = np.full(len(zs), np.nan)
    for k, z in enumerate(zs):
        r0 = int(G - z - VOX / 2); r1 = int(G - z + VOX / 2)
        r0, r1 = max(r0, 0), min(r1, H)
        if r1 <= r0:
            continue
        cols = np.nonzero(m[r0:r1].any(0))[0]
        if len(cols):
            lo[k], hi[k] = cols[0], cols[-1] + 1
    return lo, hi


def smooth_track(v, valid, sigma=1.5):
    """Median then Gaussian along z, over the valid run only (keeps the part's ends where they are)."""
    out = v.copy()
    idx = np.nonzero(valid)[0]
    if len(idx) < 3:
        return out
    seg = v[idx[0]:idx[-1] + 1].copy()
    # fill internal gaps by interpolation
    ok = ~np.isnan(seg)
    seg[~ok] = np.interp(np.nonzero(~ok)[0], np.nonzero(ok)[0], seg[ok])
    seg = median_filter(seg, 5, mode='nearest')
    seg = gaussian_filter1d(seg, sigma, mode='nearest')
    out[idx[0]:idx[-1] + 1] = seg
    return out


def reliable_extents(name, view):
    """Row extents of the part, NaN where a separately-built thing (hand, bag, rifle) covers the part's edge in
    that row: there the drawing doesn't show where the part ends (the satchel and hand hide the whole hip in the
    side view, which cut the torso off at the belt). Those rows are interpolated from their neighbours."""
    lo, hi = rows_extents(part_sil(name, view))
    lo0, hi0 = rows_extents(part_sil(name, view, excl=False))
    if CH.get('per_edge_extents'):
        # judge each edge on its own: C03's rifle lies along his whole back in the side view, so every torso row
        # lost both edges and the chest front came from rows far away (240 px short). An edge with no reliable row
        # at all falls back to the outline clipped by the part's polygon.
        for e, e0 in ((lo, lo0), (hi, hi0)):
            bad = (np.abs(e - e0) > 20) | (np.isnan(e) & ~np.isnan(e0))
            if (~bad & ~np.isnan(e0)).sum() < 3:
                e[:] = e0
            else:
                e[bad] = np.nan
        return lo, hi, ~np.isnan(lo0)
    bad = (np.abs(lo - lo0) > 20) | (np.abs(hi - hi0) > 20) | (np.isnan(lo) & ~np.isnan(lo0))
    lo[bad] = np.nan; hi[bad] = np.nan
    return lo, hi, ~np.isnan(lo0)


def fill_run(v, run):
    """Interpolate NaNs over the run (constant beyond the known ends)."""
    out = v.copy()
    ok = ~np.isnan(v) & run
    if ok.sum() == 0:
        return out
    k = np.nonzero(run)[0]
    out[k] = np.interp(k, np.nonzero(ok)[0], v[ok])
    return out


def field_loft(name):
    p = CH['parts'][name]
    fl, fh, fr = reliable_extents(name, 'front')
    sl, sh, sr = reliable_extents(name, 'side')
    valid = fr & sr
    fl, fh, sl, sh = (fill_run(t, valid) for t in (fl, fh, sl, sh))
    # "smooth": Gaussian sigma along z in px (the face's side outline jumps at the open mouth; ridges otherwise)
    sg = p.get('smooth', 24) / VOX
    cx = smooth_track((fl + fh) / 2 - CXF, valid, sg); a = smooth_track((fh - fl) / 2, valid, sg)
    cy = smooth_track((sl + sh) / 2 - CXS, valid, sg); b = smooth_track((sh - sl) / 2, valid, sg)
    if p.get('round'):
        # a slanted limb's horizontal slice is r/cos(slant) wide and r deep
        slope = np.gradient(cx) / VOX
        b = np.minimum(b, a / np.sqrt(1 + slope ** 2))
    n = p.get('n', 2.0)
    f = np.full((len(xs), len(ys), len(zs)), 1e4, np.float32)
    X, Y = np.meshgrid(xs, ys, indexing='ij')
    for k in np.nonzero(valid)[0]:
        if not (a[k] > 1 and b[k] > 1):
            continue
        dx = np.abs(X - cx[k]) / a[k]; dy = np.abs(Y - cy[k]) / b[k]
        r = (dx ** n + dy ** n) ** (1 / n)
        f[:, :, k] = (r - 1) * min(a[k], b[k])
    # cap the ends: beyond the first/last valid row the distance grows with the z gap
    ks = np.nonzero(valid)[0]
    if len(ks):
        for kk, ke in ((range(ks[0] - 1, -1, -1), ks[0]), (range(ks[-1] + 1, len(zs)), ks[-1])):
            for k in kk:
                gap = abs(k - ke) * VOX
                if gap > 400:
                    break
                f[:, :, k] = np.maximum(f[:, :, ke], 0) + gap
    info = dict(rows=int(valid.sum()))
    return f, info


def box_world(bf, bs):
    x0, x1 = bf[0] - CXF, bf[2] - CXF
    z0, z1 = G - bf[3], G - bf[1]
    if bs is not None:
        y0, y1 = bs[0] - CXS, bs[2] - CXS
        z0 = (z0 + G - bs[3]) / 2; z1 = (z1 + G - bs[1]) / 2
    else:
        y0 = y1 = None
    return x0, x1, y0, y1, z0, z1


def grid():
    return np.meshgrid(xs.astype(np.float32), ys.astype(np.float32), zs.astype(np.float32), indexing='ij')


UNCUT = {}


def field_tilted(name):
    """An ellipsoid given in world px ("c", "r"), pitched by "pitch" degrees about x (positive: its back end lower;
    a Brodie helmet's dome and flat brim, which no per-row loft can build). "half": keep only above its own
    equator plane (the dome sits on the brim)."""
    p = CH['parts'][name]
    c = np.array(p['c'], float); r = np.array(p['r'], float)
    a = math.radians(p.get('pitch', 0.0))
    X, Y, Z = grid()
    dx, dy, dz = X - c[0], Y - c[1], Z - c[2]
    yl = dy * math.cos(a) - dz * math.sin(a)
    zl = dy * math.sin(a) + dz * math.cos(a)
    n = p.get('n', 2.0)        # > 2: a superellipsoid (a Stahlhelm's flat-topped, full-sided dome)
    ax, ay = np.abs(dx / r[0]), np.abs(yl / r[1])
    hb = None
    if p.get('cut_by'):
        cp = CH['parts'][p['cut_by']]
        if p.get('ruled_cut'):
            # the cut's height is read where this direction meets the wall and held level inward: a cut that
            # climbs inward (the skirt's droop power 4.5) leaves the rim a thin wedge, which the edge rounding ate
            # (C02's side flare ended at Y 1800 instead of 1950)
            q0 = np.maximum((ax ** n + ay ** n) ** (1.0 / n), 0.05)
            hb = brim_local(cp, c[0] + dx / q0, c[1] + dy / q0, Z)[2]
        else:
            hb = brim_local(cp, X, Y, Z)[2]
    fl = p.get('flare')
    if fl and hb is not None:
        # the wall bells out toward the cut (a Stahlhelm's flare: C02's visor 35% past the dome, the sides 23%,
        # the neck 4%), by direction, over the last "h" px above the rim: one shell, no separate plate
        qh = (ax ** n + ay ** n) ** (1.0 / n) + 1e-6
        ux, vy = (ax / qh) ** 2, (ay / qh) ** 2
        amt = fl['x'] * ux + np.where(yl > 0, fl['back'], fl['front']) * vy
        hh = fl['h']
        if isinstance(hh, (list, tuple)):      # [sides, front, back]: the visor turns out over a shorter height
            hh = hh[0] * ux + np.where(yl > 0, hh[2], hh[1]) * vy
        # the bell, and below the cut its tangent carried on (a straight cone), which the lip's cut closes: a thin
        # lip. Measured on C02's side drawing: visor top 25 deg down (bell slope at the cut 2*amt*R/h = 2.1), underside 8
        t = np.clip(1 - hb / hh, 0, None)
        s = 1 + amt * np.where(t <= 1, t ** 2, np.minimum(2 * t - 1, 6.0))
        ax, ay = ax / s, ay / s
        lip = fl.get('lip')
        if lip:
            # the flare turns down past the wall: the cut drops tan(lip) per px outside it (degrees, [sides, front,
            # back]). A level cut left C02's visor pointing up (tip 200 px above the side drawing's) and showed its
            # underside from the front, where the drawing shows the visor's top
            q0 = (np.abs(dx / r[0]) ** n + np.abs(yl / r[1]) ** n) ** (1.0 / n)
            tl = np.tan(np.radians(lip[0])) * ux + np.tan(np.radians(np.where(yl > 0, lip[2], lip[1]))) * vy
            hb = hb + tl * np.clip(q0 - 1, 0, None) * (r[0] * ux + r[1] * vy)
    az = np.abs(zl / r[2])
    if p.get('wall'):
        az = np.where(zl < 0, 0, az)    # below its equator the dome goes straight down as a wall (to the cut)
    q = (ax ** n + ay ** n + az ** n) ** (1.0 / n)
    f = (q - 1) * r.min()
    if p.get('half'):
        f = np.maximum(f, -zl)
    UNCUT[name] = f.astype(np.float32)      # depth inside the wall, for painting the cut's underside
    if hb is not None:
        # keep only what is above another part's mid-surface (a dome whose foot follows a drooping skirt)
        f = np.maximum(f, -hb)
    return f.astype(np.float32), dict(c=c.tolist(), r=r.tolist(), pitch=p.get('pitch', 0.0), n=n)


def brim_frame(p):
    c = np.array(p['c'], float); a = math.radians(p.get('pitch', 0.0))
    return c, a, p['rx'], p['ry'], p.get('t', 45.0), p.get('droop', [0.0, 0.0])


def brim_local(p, X, Y, Z):
    """Local coordinates of a brim: (x, yl along the pitched plate, signed height above its drooping mid-surface,
    normalised planform radius)."""
    c, a, rx, ry, t, droop = brim_frame(p)
    dx, dy, dz = X - c[0], Y - c[1], Z - c[2]
    yl = dy * math.cos(a) - dz * math.sin(a)
    zl = dy * math.sin(a) + dz * math.cos(a)
    u2, v2 = (dx / rx) ** 2, (yl / ry) ** 2
    # droop [sides, front/back] or [sides, front, back]; "droop_pow" [pu, pv] (default 2, 2): a high side power keeps
    # the plate flat inside and bends it down only near the rim (a Stahlhelm's flare, 815 -> 987 px wide over
    # Y 1600-1900 in C02's front view, where a parabola put the flare 60-110 px inside the drawing)
    dx_ = droop[0]; dyf = droop[1]; dyb = droop[2] if len(droop) > 2 else droop[1]
    pu, pv = p.get('droop_pow', [2.0, 2.0])
    h = zl + dx_ * np.abs(dx / rx) ** pu + np.where(yl > 0, dyb, dyf) * np.abs(yl / ry) ** pv
    return dx, yl, h, np.sqrt(u2 + v2)


def field_brim(name):
    """A Brodie helmet's brim. The drawings see its top from the front, the back and the side at once: no flat
    disc does that from a level camera, a drooping one does (side tips 21 deg apart, the sides 250 px lower in the
    front view, the brim surface 150 px above the tips' chord where the dome sits)."""
    p = CH['parts'][name]
    c, a, rx, ry, t, _ = brim_frame(p)
    X, Y, Z = grid()
    _, _, h, rho = brim_local(p, X, Y, Z)
    d_in = (rho - 1) * min(rx, ry) + t          # in-plane distance past the rim's core circle
    f = np.sqrt(np.maximum(d_in, 0) ** 2 + h ** 2) - t
    return f.astype(np.float32), dict(c=c.tolist(), rx=rx, ry=ry, t=t, pitch=p.get('pitch', 0.0), droop=p.get('droop'))


def field_ellipsoid(name):
    p = CH['parts'][name]
    x0, x1, y0, y1, z0, z1 = box_world(p['front'], p.get('side'))
    if 'depth' in p:
        y0, y1 = p['depth']
    c = np.array([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]); r = np.array([(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2])
    X, Y, Z = grid()
    # n_front > 2: the front half's horizontal section is a superellipse (fuller front corners: a cartoon face's
    # cheeks, which the 3/4 drawing shows past the nose where a round head ends short)
    n = p.get('n_front', 2.0)
    ax, ay = np.abs(X - c[0]) / r[0], np.abs(Y - c[1]) / r[1]
    hz = np.where(Y < c[1], (ax ** n + ay ** n) ** (2.0 / n), ax ** 2 + ay ** 2)
    q = np.sqrt(hz + ((Z - c[2]) / r[2]) ** 2)
    return ((q - 1) * r.min()).astype(np.float32), dict(c=c.tolist(), r=r.tolist(), n_front=n)


def field_disc(name):
    p = CH['parts'][name]
    x0, x1, y0, y1, z0, z1 = box_world(p['front'], p['side'])
    c = np.array([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2])
    yaw = math.radians(p['yaw'])
    # in-plane horizontal axis u = (cos yaw, sin yaw); its projections: front |cos|, side |sin|
    wf, ws = (x1 - x0) / 2, (y1 - y0) / 2
    ru = (wf / max(abs(math.cos(yaw)), 0.2) + ws / max(abs(math.sin(yaw)), 0.2)) / 2
    rz = (z1 - z0) / 2; rt = p.get('thick', 60) / 2
    X, Y, Z = grid()
    u = (X - c[0]) * math.cos(yaw) + (Y - c[1]) * math.sin(yaw)
    t = -(X - c[0]) * math.sin(yaw) + (Y - c[1]) * math.cos(yaw)
    q = np.sqrt((u / ru) ** 2 + (t / rt) ** 2 + ((Z - c[2]) / rz) ** 2)
    return ((q - 1) * rt).astype(np.float32), dict(c=c.tolist(), ru=ru, rz=rz)


def field_box(name):
    p = CH['parts'][name]
    x0, x1, y0, y1, z0, z1 = box_world(p['front'], p['side'])
    rr = p.get('round', 40)
    c = np.array([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]); h = np.array([(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2]) - rr
    X, Y, Z = grid()
    q = np.stack([np.abs(X - c[0]) - h[0], np.abs(Y - c[1]) - h[1], np.abs(Z - c[2]) - h[2]])
    out = np.linalg.norm(np.maximum(q, 0), axis=0) + np.minimum(q.max(0), 0) - rr
    return out.astype(np.float32), dict(c=c.tolist(), h=h.tolist())


def smin(a, b, k):
    if k <= 0:
        return np.minimum(a, b)
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


KIND = dict(loft=field_loft, ellipsoid=field_ellipsoid, tilted=field_tilted, brim=field_brim, disc=field_disc, box=field_box)
names = [n for n in CH['parts'] if (not ONLY or n in ONLY.split(',')) and CH['parts'][n].get('kind') != 'off']
F = None
log = {}
def round_part(f, r):
    """Morphological opening by a ball of radius r px (erode then dilate, via distance transforms) on the part's
    occupancy, returned as a signed distance (px). Loft ends are flat caps (shoulder tops, the jacket hem, the chin
    read as shelves at 3/4 angles); this rounds every convex edge to radius r and keeps everything thicker than 2r."""
    occ = f < 0
    if not occ.any():
        return f
    idx = np.argwhere(occ)
    pad = int(math.ceil(r / VOX)) + 3
    lo = np.maximum(idx.min(0) - pad, 0); hi = np.minimum(idx.max(0) + pad + 1, occ.shape)
    sl = tuple(slice(a, b) for a, b in zip(lo, hi))
    o = occ[sl]
    din = distance_transform_edt(o) * VOX
    er = din > r
    dout = distance_transform_edt(~er) * VOX
    op = dout <= r
    sd = (distance_transform_edt(~op) - distance_transform_edt(op)) * VOX
    sd = gaussian_filter(sd, 1.5)          # voxel EDTs are terraced: rings on the surface otherwise
    out = np.full(f.shape, 1e4, np.float32)
    out[sl] = sd
    return out


GROUPS = {}    # parts with "group": built as their own mesh (OUT/<group>.ply), not merged into the body
GPARTS = {}    # group -> {part: field}, for painting the group's vertices by part
FIELDS = {}   # finished fields of the parts a "mirror" part reflects (only those: each grid is ~170 MB)
MIRRORED = {CH['parts'][n].get('of') for n in names if CH['parts'][n]['kind'] == 'mirror'}
for nm in names:
    if CH['parts'][nm]['kind'] == 'mirror':
        # the other side's part reflected in x (the grid is symmetric about x = 0): C11's front and back drawings
        # crop off one arm each, so his left arm is his right one mirrored
        src = CH['parts'][nm]['of']
        if src not in FIELDS:
            raise SystemExit('mirror part %s must come after %s' % (nm, src))
        f, info = FIELDS[src][::-1].copy(), dict(mirror_of=src)
        rr = 0
    else:
        f, info = KIND[CH['parts'][nm]['kind']](nm)
        rr = CH['parts'][nm].get('round_r', 0)
    if rr > 0:
        f = round_part(f, rr)
        info['round_r'] = rr
    if nm in MIRRORED:
        FIELDS[nm] = f
    log[nm] = info
    print(nm, info)
    grp = CH['parts'][nm].get('group')
    if grp:
        GROUPS[grp] = f if grp not in GROUPS else smin(GROUPS[grp], f, CH['parts'][nm].get('k', K))
        GPARTS.setdefault(grp, {})[nm] = f
        continue
    F = f if F is None else smin(F, f, CH['parts'][nm].get('k', K))
F = gaussian_filter(F, 1.0)
np.savez_compressed(os.path.join(OUT, 'parts.npz'), F=F.astype(np.float16), vox=VOX, x0=xs[0], y0=ys[0], z0=zs[0])

def write_ply(field, path, level, paint=None):
    v, faces, _, _ = marching_cubes(field, level)
    P = np.stack([xs[0] + v[:, 0] * VOX, ys[0] + v[:, 1] * VOX, zs[0] + v[:, 2] * VOX], 1)
    col = paint(v, P) if paint else None
    with open(path, 'w') as fh:
        fh.write('ply\nformat ascii 1.0\nelement vertex %d\nproperty float x\nproperty float y\nproperty float z\n' % len(P))
        if col is not None:
            fh.write('property uchar red\nproperty uchar green\nproperty uchar blue\n')
        fh.write('element face %d\nproperty list uchar int vertex_indices\nend_header\n' % len(faces))
        if col is not None:
            np.savetxt(fh, np.hstack([P, col]), fmt='%.2f %.2f %.2f %d %d %d')
        else:
            np.savetxt(fh, P, fmt='%.2f')
        np.savetxt(fh, np.hstack([np.full((len(faces), 1), 3), faces]), fmt="%d")   # skimage winding: normals point to +F (outside)
    return P


P = write_ply(F, os.path.join(OUT, 'body.ply'), INFLATE)
def group_paint(grp):
    """Flat toon colours per vertex, by the part it belongs to (the nearest part surface): {"colors": {part: rgb},
    "under": {"part": p, "rgb": ..}: a brim's underside (its normal against the drooping plate's up), "seam":
    {"between": [a, b], "w": px, "rgb": ..}: an ink line where two parts meet (the dome's foot on the brim)."""
    spec = CH['groups'][grp].get('paint')
    if not spec:
        return None
    fields = GPARTS[grp]

    def paint(v, P):
        names_ = list(fields)
        fv = np.stack([map_coordinates(fields[n], v.T, order=1, mode='nearest') for n in names_])
        near = np.argmin(np.abs(fv), 0)
        col = np.zeros((len(P), 3))
        for i, n in enumerate(names_):
            col[near == i] = spec['colors'].get(n, spec['colors'].get('*', [128, 128, 128]))
        g = np.stack(np.gradient(GROUPS[grp]))
        nrm = np.stack([map_coordinates(g[k], v.T, order=1, mode='nearest') for k in range(3)], 1)
        nrm /= np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-9
        rm = spec.get('rim')        # a brim's top lightens toward its rolled edge (the drawings' pale ring)
        if rm:
            rho = brim_local(CH['parts'][rm['part']], *P.T)[3]
            w = np.clip((rho - rm['from']) / (rm['to'] - rm['from']), 0, 1)[:, None] * (near == names_.index(rm['part']))[:, None]
            col = col * (1 - w) + np.array(rm['rgb'], float) * w
        bd = spec.get('band')      # a lighter band low on the wall, by height above the cut (C02's flare band)
        if bd:
            hb = brim_local(CH['parts'][bd['part']], *P.T)[2]
            w = np.clip((bd['to'] - hb) / (bd['to'] - bd['from']), 0, 1)[:, None]
            col = col * (1 - w) + np.array(bd['rgb'], float) * w
        u = spec.get('under')
        if u:
            bp = CH['parts'][u['part']]
            e = 2.0
            up = np.stack([(brim_local(bp, *(P + e * np.eye(3)[k]).T)[2] - brim_local(bp, *(P - e * np.eye(3)[k]).T)[2]) / (2 * e)
                           for k in range(3)], 1)
            up /= np.linalg.norm(up, axis=1, keepdims=True)
            dn = (nrm * up).sum(1)
            on = (near == names_.index(u['part'])) if u['part'] in names_ else np.ones(len(P), bool)
            w = np.clip((0.05 - dn) / 0.25, 0, 1)[:, None] * on[:, None]
            urgb = np.tile(np.array(u['rgb'], float), (len(P), 1))
            inn = u.get('inner')
            if inn:
                # the drawings show the hair right under the rim (back, sides) and the dark underside only under
                # the visor: away from the wall, or behind the dome's middle, the underside takes the hair's colour
                d_in = -map_coordinates(UNCUT[inn['of']], v.T, order=1, mode='nearest')
                cy = CH['parts'][inn['of']]['c'][1]
                k = np.clip((d_in - inn['w']) / 40.0, 0, 1) if not inn.get('front_only') else \
                    np.maximum(np.clip((d_in - inn['w']) / 40.0, 0, 1), np.clip((P[:, 1] - (cy + inn.get('hair_from', -300))) / 200.0, 0, 1))
                urgb = urgb * (1 - k[:, None]) + np.array(inn['rgb'], float) * k[:, None]
            col = col * (1 - w) + urgb * w
        sm = spec.get('seam')
        if sm:
            a, b = (names_.index(n) for n in sm['between'])
            d = np.maximum(np.abs(fv[a]), np.abs(fv[b]))
            w = np.clip((sm['w'] - d) / (0.35 * sm['w']), 0, 1)[:, None]
            col = col * (1 - w) + np.array(sm['rgb'], float) * w
        return np.clip(np.round(col), 0, 255).astype(int)
    return paint


for grp, fg in GROUPS.items():
    # a group is not trimmed by the drawings' outlines (it has no projected art), so no inflation
    write_ply(gaussian_filter(fg, 1.0), os.path.join(OUT, grp + '.ply'), 0.0, group_paint(grp))
    print('group', grp)
print('mesh', len(P), 'verts')

# silhouettes against the masks (front: x, side: y; rows = z)
occ = F < 0
for fg in GROUPS.values():
    occ |= fg < 0
sil_f = occ.any(1).T[::-1]   # z down, x right
sil_s = occ.any(0).T[::-1]


def to_img(sil, cx):
    img = np.zeros((H, Wimg), np.uint8)
    for k in range(sil.shape[0]):
        z = zs[len(zs) - 1 - k]
        r0, r1 = int(G - z - VOX / 2), int(G - z + VOX / 2)
        if r1 <= 0 or r0 >= H:
            continue
        cols = np.nonzero(sil[k])[0]
        for c in cols:
            u0 = int(cx + xs[0] + c * VOX - VOX / 2); img[max(r0, 0):r1, max(u0, 0):max(u0 + int(VOX), 0)] = 1
    return img


res = []
for view, sil, cx in (('front', sil_f, CXF), ('side', sil_s, CXS)):
    img = to_img(sil, cx) > 0
    m = MASK[view] & ~EXCL[view]
    iou = (img & m).sum() / max((img | m).sum(), 1)
    log[view + '_iou'] = float(iou)
    print(view, 'iou (excluded props/hands left out) %.4f' % iou)
    vis = np.zeros((H, Wimg, 3), np.uint8)
    vis[m & img] = (200, 200, 200); vis[m & ~img] = (0, 0, 255); vis[img & ~m] = (255, 120, 0)
    vis[EXCL[view]] = vis[EXCL[view]] // 3 + 40
    res.append(cv2.resize(vis, (Wimg // 6, H // 6), interpolation=cv2.INTER_AREA))
cv2.imwrite(os.path.join(OUT, 'parts_sil.png'), np.hstack(res))
json.dump(log, open(os.path.join(OUT, 'parts_log.json'), 'w'), indent=1, default=float)
