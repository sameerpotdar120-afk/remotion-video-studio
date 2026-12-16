"""Turn a cast drawing plus its config (chars/<id>.json: part names, kinds and seed points) into the data the
Blender build needs. Runs outside Blender (cv2).

python3 -I segment.py <drawing.png> <chars/id.json> <out_dir>

Writes out_dir/parts.json (outlines, rows, colours, paint patches, ink lines, all in drawing px) and
out_dir/maps.npz (per-part inflation heights), plus out_dir/parts.png (a check picture). Derived data only: the
drawing itself is never written out.

A part = the regions under its seed points (regions.py), the ink between them, and its holes filled. Every other
region inside a part's outline is paint on it (eye whites, pockets, buttons) unless the config names it as
another part. Ink inside a part (not its outer band, which the 3D outline hull draws) becomes ink decals on it.
"""
import json
import os
import sys

import cv2
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import regions as R  # noqa: E402

INK_W = 9           # half the drawing's outer outline: the 3D hull draws it outside the surface
ELL = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))  # noqa: E731


# ------------------------------------------------------------------ polygons
def shapes(mask, eps=0.8, min_area=6, min_hole=4):
    cs, hier = cv2.findContours(mask.astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    res = []
    if hier is None:
        return res
    hier = hier[0]
    for i, c in enumerate(cs):
        if hier[i][3] != -1 or cv2.contourArea(c) < min_area:
            continue
        sh = {'outer': [[float(x), float(y)] for x, y in cv2.approxPolyDP(c, eps, True)[:, 0, :]], 'holes': []}
        j = hier[i][2]
        while j != -1:
            if cv2.contourArea(cs[j]) >= min_hole:
                h = cv2.approxPolyDP(cs[j], eps, True)[:, 0, :]
                if len(h) >= 3:
                    sh['holes'].append([[float(x), float(y)] for x, y in h])
            j = hier[j][0]
        if len(sh['outer']) >= 3:
            res.append(sh)
    return res


def warp_field(src, dst, step=4, smooth=40.0, n=220):
    """A smooth 2D displacement that carries the outline of mask `src` onto the outline of mask `dst`: pairs
    each outline point of one with the nearest of the other (both ways, so a lobe either side misses is pulled
    out too), then a thin-plate spline through the pairs. Returned on a grid every `step` px: (2, H/step+1,
    W/step+1) of (dx, dy) in px."""
    from scipy.interpolate import RBFInterpolator
    H, W = src.shape

    def outline(m):
        cs, _ = cv2.findContours(m.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        c = max(cs, key=cv2.contourArea)[:, 0].astype(float)
        return c[np.linspace(0, len(c) - 1, min(n, len(c))).astype(int)]

    def nearest(m):
        edge = (m.astype(np.uint8) - cv2.erode(m.astype(np.uint8), np.ones((3, 3), np.uint8))).astype(bool)
        _, lab = cv2.distanceTransformWithLabels((~edge).astype(np.uint8), cv2.DIST_L2, 5,
                                                 labelType=cv2.DIST_LABEL_PIXEL)
        ys, xs = np.nonzero(edge)
        idx = np.zeros(lab.max() + 1, int)
        # label k belongs to the k-th zero pixel in row-major order
        idx[lab[ys, xs]] = np.arange(len(ys))
        return lambda q: np.c_[xs[idx[lab[q[:, 1].astype(int), q[:, 0].astype(int)]]],
                              ys[idx[lab[q[:, 1].astype(int), q[:, 0].astype(int)]]]].astype(float)
    a, b = outline(src), outline(dst)
    na, nb = nearest(src), nearest(dst)
    s_pts = np.r_[a, na(b)]
    d_pts = np.r_[nb(a), b]
    rbf = RBFInterpolator(s_pts, d_pts - s_pts, kernel='thin_plate_spline', smoothing=smooth)
    gy, gx = np.mgrid[0:H + step:step, 0:W + step:step]
    g = np.c_[gx.ravel(), gy.ravel()].astype(float)
    d = rbf(g)
    # away from both outlines the spline only extrapolates (it can run to hundreds of px): fade it out there so
    # hat geometry far off the silhouette isn't flung about
    un = (src.astype(bool) | dst.astype(bool)).astype(np.uint8)
    dist = cv2.distanceTransform(1 - un, cv2.DIST_L2, 5)
    dg = dist[np.clip(gy, 0, H - 1), np.clip(gx, 0, W - 1)].ravel()
    fade = np.exp(-(np.maximum(dg - 40.0, 0) / 80.0) ** 2)
    d = d * fade[:, None]
    return np.stack([d[:, 0].reshape(gx.shape), d[:, 1].reshape(gx.shape)]).astype(np.float32)


def fill_holes(m):
    m = m.astype(np.uint8)
    n, lb = cv2.connectedComponents(1 - m, connectivity=4)
    bd = np.unique(np.r_[lb[0], lb[-1], lb[:, 0], lb[:, -1]])
    return (m | ~np.isin(lb, bd)).astype(np.uint8)


def biggest(m):
    n, lb, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8))
    if n < 2:
        return m.astype(np.uint8) * 0
    return (lb == 1 + np.argmax(st[1:, 4])).astype(np.uint8)


def head_proxy(head_mask, bg, depth=1.0, given=None):
    """Ellipse fitted to the head's outline where it meets the background (jaw, cheeks, the open skull): the
    skull a hat hides, as (cx, cy, ax, ay, angle_deg, rz). given: (cx, cy, ax, ay, angle) from the config, for a
    head walled in by hair, beard and hat, whose outline barely meets the background."""
    if given:
        cx, cy, ax, ay, ang = given
        return [float(cx), float(cy), float(ax), float(ay), float(ang), float(min(ax, ay) * depth)]
    cs, _ = cv2.findContours(head_mask.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    c = max(cs, key=cv2.contourArea)[:, 0, :]
    near_bg = cv2.dilate(bg.astype(np.uint8), ELL(14)).astype(bool)
    pts = np.array([q for q in c if near_bg[q[1], q[0]]], np.float32)
    if len(pts) < 20:
        pts = c.astype(np.float32)
    (cx, cy), (w, h), ang = cv2.fitEllipse(pts)
    return [float(cx), float(cy), float(w / 2), float(h / 2), float(ang), float(min(w, h) / 2 * depth)]


def rows_of(mask, step=4):
    r = []
    for y in range(0, mask.shape[0], step):
        xs = np.nonzero(mask[y])[0]
        if len(xs):
            r.append([y, int(xs.min()), int(xs.max())])
    return r


# ------------------------------------------------------------------ colours
def orange_rim(L, A, B):
    """The drawings' warm rim light: orange (hue under ~64 deg in Lab, strongly coloured, bright). Gold trim and
    buttons are yellower (hue ~70) and must stay paint, so hue, not 'a > x and b > y', tells them apart."""
    A = np.asarray(A, float) - 128
    B = np.asarray(B, float) - 128
    hue = np.degrees(np.arctan2(B, A))
    return (hue > 20) & (hue < 64) & (np.hypot(A, B) > 52) & (np.asarray(L) > 60)   # skin is ~35-45 chroma


def palette(im, lab, m, allow_ink=False, q=None):
    """Toon colours for a part from its own pixels: base (lit), shade, dark, hi (sRGB 0-255). The orange and cold
    rim lights are left out (the shader draws them), and so is the ink."""
    A, B, L = lab[..., 1], lab[..., 2], lab[..., 0]
    orange = orange_rim(L, A, B)
    sel = m & ~orange & ((L >= R.INK_L + 6) | allow_ink)
    if sel.sum() < 30:
        sel = m & (L >= R.INK_L)
    if sel.sum() < 5:
        sel = m
    if sel.sum() == 0:
        print('  WARNING: empty part, grey palette')
        return dict(base=[128, 128, 128], shade=[100, 100, 100], dark=[60, 60, 60], hi=[200, 200, 200])
    px = im[sel][:, ::-1].astype(float)          # RGB
    l = L[sel]
    # lightness percentiles of dark, shade, base (lit) and highlight; a part drawn mostly in shade (a face with
    # its stubble) passes higher ones ('pal_q') so its lit colour is the drawing's lit colour
    q = np.percentile(l, q or [8, 30, 62, 96])

    def around(v, w=6):
        k = np.abs(l - v) <= w
        return np.median(px[k], axis=0) if k.sum() > 3 else np.median(px, axis=0)
    dark, shade, base, hi = (around(v) for v in q)
    return dict(base=[int(v) for v in base], shade=[int(v) for v in shade], dark=[int(v) for v in dark],
                hi=[int(v) for v in hi])


# ------------------------------------------------------------------ inflation (sphere-swept local radius)
def local_radius(m):
    """For each pixel of m the radius of the biggest disc inside m that covers it (reverse distance transform):
    a tube's pixels all get the tube's half width, a blob's its own."""
    d = cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 5)
    # medial points: local maxima of the distance
    mx = cv2.dilate(d, np.ones((3, 3), np.uint8))
    med = (d >= mx - 0.5) & (d > 1.0)
    out = np.zeros_like(d)
    rs = d[med]
    if len(rs) == 0:
        return d, d
    for r in np.unique(np.round(rs).astype(int)):
        sel = (med & (np.round(d).astype(int) == r)).astype(np.uint8)
        if r < 1 or not sel.any():
            continue
        cov = cv2.dilate(sel, ELL(int(r)))
        out = np.where(cov > 0, np.maximum(out, r), out)
    out[m == 0] = 0
    return d, out


def inflate_heights(m):
    d, r = local_radius(m)
    r = np.maximum(r, d)
    h = np.sqrt(np.clip(2 * r * d - d * d, 0, None))
    return h.astype(np.float32)


# ------------------------------------------------------------------ revolved hats and helmets
def rev_frame(a, front):
    """Orthonormal u, v round axis a, with u pointing along `front` (the face's direction) projected off a."""
    a = np.asarray(a, float)
    f = np.asarray(front, float)
    u = f - a * f.dot(a)
    if np.linalg.norm(u) < 1e-6:
        u = np.cross(a, [0.0, 1.0, 0.0])
    u /= np.linalg.norm(u)
    v = np.cross(a, u)
    return u, v


def rev_surface(rev, n_seg=48):
    """Points (n_ring, n_seg, 3) of a fitted revolved part, in px coordinates (x right, y depth away from the
    camera, z = drawing y, down). Ring k sits at t_k = T*k/(n-1) along the axis, but no lower than the rim:
    T_rim(phi) = T*(1 - drop*(1 + cos(phi))/2), phi measured from the front (a helmet's visor is shorter than
    its skirt at the back and sides)."""
    O, a, T, r = np.array(rev['O']), np.array(rev['a']), rev['T'], np.array(rev['r'])
    u, v = rev_frame(a, rev['front'])
    n = len(r)
    phi = np.linspace(0, 2 * np.pi, n_seg, endpoint=False)
    t_rim = T * (1 - rev.get('drop', 0.0) * (1 + np.cos(phi)) / 2)
    tk = T * np.arange(n) / (n - 1)
    t = np.minimum(tk[:, None], t_rim[None, :])
    rr = np.interp(t, tk, r)
    return (O[None, None, :] + a[None, None, :] * t[..., None]
            + rr[..., None] * (np.cos(phi)[None, :, None] * u + np.sin(phi)[None, :, None] * v))


def rev_render(rev, shape):
    H, W = shape
    pts = rev_surface(rev)
    img = np.zeros((H, W), np.uint8)
    q = np.round(pts[..., [0, 2]]).astype(np.int32)
    nr, ns = q.shape[:2]
    for k in range(nr - 1):
        for j in range(ns):
            j2 = (j + 1) % ns
            cv2.fillConvexPoly(img, np.array([q[k, j], q[k, j2], q[k + 1, j2], q[k + 1, j]]), 1)
    return img.astype(bool)


def revolve_fit(target, care, front, n_ring=24, iters=4, drop0=0.0):
    """A revolved part (helmet, hat crown with brim, turban) whose silhouette (ortho, camera along +y) matches
    target: the axis tilt is searched on a grid, then the ring radii, the axis top, its length and the rim drop
    by coordinate descent. care: pixels that count (what a hat hides behind it, the face under a brim, is
    don't-care)."""
    H, W = target.shape
    ys, xs = np.nonzero(target)
    y0, y1 = ys.min(), ys.max()
    tgt = target.astype(bool)
    x_mid = (xs.min() + xs.max()) / 2

    def loss(rev):
        return ((rev_render(rev, (H, W)) ^ tgt) & care).sum()

    best = None
    for tilt_cam in (-30, -15, 0, 15, 30):            # axis top toward (-) or away from (+) the camera
        for tilt_side in (-20, -10, 0, 10, 20):        # axis top toward the viewer's left (+)
            tc, tsd = np.radians(tilt_cam), np.radians(tilt_side)
            a = np.array([np.sin(tsd) * np.cos(tc), np.sin(tc), np.cos(tsd) * np.cos(tc)])
            O = np.array([x_mid, 0.0, float(y0)])
            T = (y1 - y0) / max(abs(a[2]), 0.3)
            rr = []
            for k in range(n_ring):
                c = O + a * T * k / (n_ring - 1)
                row = np.nonzero(tgt[min(max(int(round(c[2])), 0), H - 1)])[0]
                rr.append((row.max() - row.min()) / 2 if len(row) else 1.0)
            rev = dict(O=O, a=a, T=T, r=np.array(rr, float), front=front, drop=drop0)
            ls = loss(rev)
            if best is None or ls < best[0]:
                best = (ls, rev)
    ls, rev = best
    for it in range(iters):
        for st in (0.10, 0.05, 0.025):
            for k in range(n_ring):
                for f in (1 + st, 1 - st):
                    r2 = rev['r'].copy()
                    r2[k] = max(r2[k] * f, 1.0)
                    cand = dict(rev, r=r2)
                    l2 = loss(cand)
                    if l2 < ls:
                        ls, rev = l2, cand
            for key, deltas in (('O', ([4, 0, 0], [-4, 0, 0], [0, 0, 4], [0, 0, -4])),
                                ('T', (1.04, 0.96)), ('drop', (0.04, -0.04))):
                for d in deltas:
                    cand = dict(rev)
                    if key == 'O':
                        cand['O'] = rev['O'] + np.array(d, float)
                    elif key == 'T':
                        cand['T'] = rev['T'] * d
                    else:
                        cand['drop'] = float(np.clip(rev['drop'] + d, 0, 0.6))
                    l2 = loss(cand)
                    if l2 < ls:
                        ls, rev = l2, cand
    fit = rev_render(rev, (H, W))
    iou = ((fit & tgt) & care).sum() / max(((fit | tgt) & care).sum(), 1)
    out = dict(O=rev['O'].tolist(), a=rev['a'].tolist(), T=float(rev['T']), r=rev['r'].tolist(),
               front=list(map(float, front)), drop=float(rev['drop']), loss=int(ls), iou=float(iou))
    return out, fit


# ------------------------------------------------------------------ main
def main():
    src, cfg_path, out = sys.argv[1], sys.argv[2], sys.argv[3]
    os.makedirs(out, exist_ok=True)
    cfg = json.load(open(cfg_path))
    im, lab = R.load(src)
    lbl, ink, bg, _ = R.regions(im, lab)
    H, W = lbl.shape
    sil = fill_holes(biggest((~bg).astype(np.uint8)))

    def region_at(x, y):
        v = lbl[int(y), int(x)]
        if v > 0:
            return v
        # a seed on a line: the nearest region
        win = lbl[max(0, y - 6):y + 7, max(0, x - 6):x + 7]
        vals = win[win > 0]
        return int(np.bincount(vals).argmax()) if len(vals) else 0

    owner = np.zeros_like(lbl)            # region id -> part index + 1
    parts = cfg['parts']
    taken = {}
    part_regs = [set() for _ in parts]     # one region may be split between parts by their clip boxes

    def clipmask(p):
        """A part's 'clip' box [x0, y0, x1, y1] (keep inside) and 'cut' boxes (remove): splits one painted area
        that no ink line divides (a face running into its ear and neck)."""
        c = np.ones((H, W), bool)
        if p.get('clip'):
            x0, y0, x1, y1 = p['clip']
            c[:] = False
            c[max(y0, 0):y1, max(x0, 0):x1] = True
        for x0, y0, x1, y1 in p.get('cut', []):
            c[max(y0, 0):y1, max(x0, 0):x1] = False
        if p.get('_colmask') is not None:
            c &= p['_colmask']
        return c
    for i, p in enumerate(parts):
        ids = {region_at(x, y) for x, y in p.get('seeds', []) + p.get('paint_seeds', [])}
        ids.discard(0)
        for r in ids:
            if r in taken and taken[r] != i and not (p.get('clip') or parts[taken[r]].get('clip')):
                print('  WARNING: region %d (%s) already taken by %s' % (r, p['name'], parts[taken[r]]['name']))
            part_regs[i].add(r)
            if r not in taken:
                taken[r] = i
        if not ids:
            print('  WARNING: %s has no regions (seeds on background?)' % p['name'])
        p['_paint_ids'] = sorted({region_at(x, y) for x, y in p.get('paint_seeds', [])} - {0})
    # a region two parts' seeds both land in, with no clip box between them (a face running into a white beard
    # with no line drawn): split its pixels by colour, each to the part whose seed colours they are nearest
    mlab_s = cv2.medianBlur(lab.astype(np.uint8), 9).astype(float)
    for p in parts:
        p['_colmask'] = None
    shared = {}
    for i, p in enumerate(parts):
        if p.get('no_colour_split') or p.get('clip'):      # a clip box already splits it
            continue
        for x, y in p.get('seeds', []):
            r = region_at(x, y)
            if r:
                shared.setdefault(r, {}).setdefault(i, []).append(mlab_s[y, x])
    for r, owners in shared.items():
        if len(owners) < 2:
            continue
        rm = lbl == r
        ks = sorted(owners)
        cols = np.array([np.mean(owners[k], axis=0) for k in ks])
        px = mlab_s[rm]
        # hue and chroma decide, lightness only a little: a white beard's shaded locks are darker but still
        # greyer than skin
        wgt = np.array([0.3, 1.0, 1.0]) ** 2
        d = (((px[:, None, :] - cols[None]) ** 2) * wgt).sum(-1)
        own = np.zeros((H, W), np.int32) - 1
        own[rm] = np.array(ks)[d.argmin(1)]
        # parts of the same colour (white side hair and a white goatee on one face) can't be told apart by colour:
        # their pixels go to whichever of them has the nearest seed
        dc = np.sqrt((((cols[:, None] - cols[None]) ** 2) * wgt).sum(-1))
        grp = list(range(len(ks)))
        for a in range(len(ks)):
            for b in range(a + 1, len(ks)):
                if dc[a, b] < 18:
                    ga, gb = grp[a], grp[b]
                    grp = [ga if g == gb else g for g in grp]
        for g in set(grp):
            mem = [ks[a] for a in range(len(ks)) if grp[a] == g]
            if len(mem) < 2:
                continue
            ys_, xs_ = np.nonzero(np.isin(own, mem))
            best = np.full(len(xs_), np.inf)
            who = np.zeros(len(xs_), np.int32)
            for k in mem:
                for x, y in parts[k].get('seeds', []):
                    if region_at(x, y) != r:
                        continue
                    dd = (xs_ - x) ** 2 + (ys_ - y) ** 2
                    who = np.where(dd < best, k, who)
                    best = np.minimum(best, dd)
            own[ys_, xs_] = who
            print('  region %d: %s share a colour, split by nearest seed' % (r, [parts[k]['name'] for k in mem]))
        for k in ks:
            mk = cv2.morphologyEx((own == k).astype(np.uint8), cv2.MORPH_OPEN, ELL(7))
            mk = cv2.morphologyEx(mk, cv2.MORPH_CLOSE, ELL(7))
            n_, lb_ = cv2.connectedComponents(mk, connectivity=8)          # only the pieces holding a seed
            keep = {lb_[y, x] for x, y in parts[k].get('seeds', [])} - {0}
            mk = np.isin(lb_, list(keep)) if keep else mk.astype(bool)
            cm = ~rm | mk
            parts[k]['_colmask'] = cm if parts[k]['_colmask'] is None else (parts[k]['_colmask'] & cm)
            print('  region %d split by colour: %s gets %d px' % (r, parts[k]['name'], int(mk.sum())))
    # unclaimed regions walled in by ink (a pocket flap against the outline, the rim-lit strip beside it) belong
    # to the part they touch most: absorbed into its mask, still painted in their own colour
    absorbed = {}
    p_absorb_bg = cfg.get('absorb_bg', 0.2)
    nreg = lbl.max() + 1
    sizes = np.bincount(lbl[lbl > 0].ravel(), minlength=nreg)
    seed_m = [np.isin(lbl, list(part_regs[i])) & clipmask(parts[i]) for i in range(len(parts))]
    for _ in range(3):
        grown = [cv2.dilate((sm | np.isin(lbl, [r for r, k in absorbed.items() if k == i])).astype(np.uint8),
                            ELL(2 * INK_W + 4)).astype(bool) for i, sm in enumerate(seed_m)]
        anyg = np.any(grown, axis=0)
        cand = np.unique(lbl[anyg & (lbl > 0)])
        added = 0
        for r in cand:
            if r in taken or r in absorbed or sizes[r] < 30:
                continue
            rm = lbl == r
            ys, xs = np.nonzero(rm)
            if ys.min() == 0 or xs.min() == 0 or ys.max() == H - 1 or xs.max() == W - 1:
                continue                                    # touches the frame: backdrop, not the figure
            y0, y1, x0, x1 = max(ys.min() - 16, 0), ys.max() + 17, max(xs.min() - 16, 0), xs.max() + 17
            sub = rm[y0:y1, x0:x1]
            ring = cv2.dilate(sub.astype(np.uint8), ELL(12)).astype(bool) & ~sub
            if bg[y0:y1, x0:x1][ring].mean() > p_absorb_bg:
                continue
            tot = [(g[y0:y1, x0:x1] & sub).sum() for g in grown]
            k = int(np.argmax(tot))
            if tot[k] == 0 or parts[k]['kind'] == 'ref':
                continue
            absorbed[r] = k
            added += 1
        if not added:
            break
    # masks: regions + the ink between them (closing across lines), holes filled
    masks = []
    for i, p in enumerate(parts):
        m = ((np.isin(lbl, list(part_regs[i])) & clipmask(p)) |
             np.isin(lbl, [r for r, k in absorbed.items() if k == i])).astype(np.uint8)
        if p.get('take_ink') and m.any():
            # a part painted mostly in ink black (a belt): its ink within the rows its seeds span joins it
            ys = np.nonzero(m.any(1))[0]
            box = np.zeros_like(m)
            box[ys.min() + 2:ys.max() - 1] = 1
            cand = ((ink & box) | m).astype(np.uint8)
            n_, lb_ = cv2.connectedComponents(cand, connectivity=8)
            keep = np.unique(lb_[m > 0])
            m = np.isin(lb_, keep[keep > 0]).astype(np.uint8)
        m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, ELL(int(p.get('close', 6))))
        if p.get('fill', True):
            m = fill_holes(m)
            # a hole whose rim is partly the part's ink (a dark pocket flap drawn against the outline) is open to the
            # background through that ink, so fill again with the ink next to the part counted as the part
            ink_near = ink.astype(bool) & cv2.dilate(m, ELL(INK_W + 4)).astype(bool)
            m2 = (m.astype(bool) | ink_near).astype(np.uint8)
            hole = fill_holes(m2).astype(bool) & ~m2.astype(bool)
            hole = cv2.dilate(hole.astype(np.uint8), ELL(INK_W)).astype(bool) & (hole | ink_near)
            m = (m.astype(bool) | hole).astype(np.uint8)
        if p.get('clip') or p.get('cut'):
            # hole filling can reach past a clip box (a shoe ringed by the floor shadow's ink): the box bounds it
            box = np.ones((H, W), bool)
            if p.get('clip'):
                x0, y0, x1, y1 = p['clip']
                box[:] = False
                box[y0:y1, x0:x1] = True
            for x0, y0, x1, y1 in p.get('cut', []):
                box[y0:y1, x0:x1] = False
            m = (m.astype(bool) & box).astype(np.uint8)
        masks.append(m)
    # a hat whose underside is drawn dark (a Brodie's brim) loses those pixels to ink and its outline comes out bitten;
    # 'hull' takes the part's convex hull minus background and the other parts (the brim's outline is convex)
    for i, p in enumerate(parts):
        if not p.get('hull') or not masks[i].any():
            continue
        cs, _ = cv2.findContours(masks[i], cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        hm = np.zeros_like(masks[i])
        cv2.fillPoly(hm, [cv2.convexHull(np.vstack(cs))], 1)
        others = np.zeros(hm.shape, bool)
        for j, m_ in enumerate(masks):
            if j != i:
                others |= cv2.erode(m_, ELL(3)).astype(bool)
        hm = hm.astype(bool) & ~bg.astype(bool) & ~others
        n_, lb_ = cv2.connectedComponents(hm.astype(np.uint8), connectivity=4)
        keep = np.unique(lb_[masks[i] > 0])
        masks[i] = cv2.morphologyEx(np.isin(lb_, keep[keep > 0]).astype(np.uint8), cv2.MORPH_OPEN, ELL(5))
        print('  %s hull mask %+d px' % (p['name'], int(masks[i].sum()) - int(hm.sum())))
    # 'poly': outlines traced by hand from the drawing, added to the part (a brim's underside that hair hangs over
    # and that no region or colour separates from it)
    for i, p in enumerate(parts):
        for poly in p.get('poly', []):
            pm = np.zeros_like(masks[i])
            cv2.fillPoly(pm, [np.array(poly, np.int32)], 1)
            masks[i] = masks[i] | (pm & ~bg.astype(bool)).astype(np.uint8)     # a traced edge never takes background
    # a band (belt, sash) is part of the body it wraps: the body's outline runs through it
    hosts = {}
    for i, p in enumerate(parts):
        if p['kind'] != 'band':
            continue
        cand = [j for j, q in enumerate(parts) if j != i and q['kind'] == 'loft']
        if p.get('on'):
            cand = [j for j, q in enumerate(parts) if q['name'] == p['on']]
        if cand:
            h = max(cand, key=lambda j: (cv2.dilate(masks[j], ELL(INK_W)).astype(bool) & masks[i].astype(bool)).sum())
            hosts[i] = h
            masks[h] = fill_holes(cv2.morphologyEx(masks[h] | masks[i], cv2.MORPH_CLOSE, ELL(INK_W)))
    # each pixel of ink belongs to the part it lies inside; ink on the silhouette's outer band to nobody
    out_band = (sil & ~cv2.erode(sil, ELL(2 * INK_W + 4))).astype(bool)
    P = {'id': cfg['id'], 'ink_w': INK_W, 'parts': [], 'size': [W, H]}
    maps = {}
    dbg = (im * 0.3).astype(np.uint8)
    rng = np.random.default_rng(3)
    claimed = np.zeros((H, W), bool)

    def with_parts(mk, q):
        # the skull's outline: the head plus the parts drawn round it ('proxy_with': hair, beard, ears), so a face
        # walled in by hair still meets the background along most of its outline
        out_ = mk.astype(bool).copy()
        for nm in q.get('proxy_with', []):
            out_ |= masks[[j for j, t in enumerate(parts) if t['name'] == nm][0]].astype(bool)
        return fill_holes(cv2.morphologyEx(out_.astype(np.uint8), cv2.MORPH_CLOSE, ELL(9))).astype(bool) if q.get('proxy_with') else mk
    for i, p in enumerate(parts):
        m = masks[i].astype(bool)
        # what the other parts in front of it hide (config 'under': parts drawn over this one)
        own_regions = [r for r in part_regs[i] if r not in p['_paint_ids']]
        regpix = np.isin(lbl, own_regions) & clipmask(p)
        inner = cv2.erode(m.astype(np.uint8), ELL(int(p.get('inner_px', INK_W)))).astype(bool)
        e = dict(name=p['name'], kind=p['kind'], cfg={k: v for k, v in p.items() if not k.startswith('_')})
        e['pal'] = palette(im, lab, inner if p.get('take_ink') else regpix, allow_ink=bool(p.get('take_ink')),
                           q=p.get('pal_q'))
        e['shape'] = shapes(inner, 1.0, 50)
        e['rows'] = rows_of(inner)
        if p['kind'] == 'head' and p.get('under'):
            # the skull under a hat: the ellipse through the visible jaw and cheeks, inside the hat's outline
            prox = head_proxy(with_parts(m, p), bg, given=p.get('proxy'))
            ell = np.zeros_like(m, np.uint8)
            cv2.ellipse(ell, ((prox[0], prox[1]), (prox[2] * 2, prox[3] * 2), prox[4]), 1, -1)
            hid = np.zeros_like(m, bool)
            for nm in p['under']:
                k = [j for j, q in enumerate(parts) if q['name'] == nm][0]
                hid |= masks[k].astype(bool)
            full = inner | (cv2.erode(ell, ELL(INK_W)).astype(bool) & hid)
            full = fill_holes(cv2.morphologyEx(full.astype(np.uint8), cv2.MORPH_CLOSE, ELL(5))).astype(bool)
            e['rows'] = rows_of(full)
            e['proxy'] = prox
        if p['kind'] == 'loft' and e['rows'] and p.get('row_sigma'):
            # an outline that jumps sideways (the body widening where an arm cut off above it ends) makes a shelf in
            # the loft: ease the edges over a few rows
            rr = np.array(e['rows'], float)
            k = np.exp(-0.5 * (np.arange(-30, 31) / (p['row_sigma'] / 4.0)) ** 2)
            k /= k.sum()
            for c_ in (1, 2):
                pad = np.pad(rr[:, c_], 30, mode='edge')
                rr[:, c_] = np.convolve(pad, k, mode='same')[30:-30]
            e['rows'] = [[int(a), int(round(b)), int(round(c))] for a, b, c in rr]
        if p['kind'] == 'loft' and e['rows'] and p.get('extend_up', True):
            # a limb that starts under another part (legs under a tunic) carries on up behind it, so no gap or
            # outline shows where it meets that part, even when the figure turns
            y_top, xl, xr = e['rows'][0]
            above = np.zeros((H, W), bool)
            for j, q in enumerate(parts):
                if j != i and q['kind'] in ('loft', 'band', 'inflate'):
                    above |= masks[j].astype(bool)
            win = above[max(0, y_top - 2 * INK_W - 8):y_top, xl:xr + 1]
            if p.get('extend_force') or (win.size and win.any(0).mean() > 0.5):
                up = int(p.get('extend_px', 0.6 * (xr - xl)))
                e['rows'] = [[y, xl, xr] for y in range(y_top - up, y_top, 4)] + e['rows']
        if p['kind'] == 'band' and i in hosts:
            # a band wraps the part it sits on: that part's width and depth over the band's rows
            h = hosts[i]
            hm = cv2.erode(masks[h], ELL(INK_W)).astype(bool)
            ys = np.nonzero(inner.any(1))[0]
            hr = [r for r in rows_of(hm) if ys.min() <= r[0] <= ys.max()]
            if hr:
                e['rows'] = hr
                e['host_depth'] = parts[h].get('depth', [0.62, 0.66])
        e['bbox'] = [int(v) for v in cv2.boundingRect(inner.astype(np.uint8))]
        # paint: other regions inside this part that no part claims
        pids = np.unique(lbl[m & (lbl > 0)])
        paint = []
        for r in pids:
            if r in taken and r not in p['_paint_ids']:
                continue
            rm = (lbl == r) & ~bg.astype(bool)
            # a region that only touches the part (the background along a traced edge, a brow under a visor)
            # is not painted on it
            if rm.sum() < p.get('min_paint', 25) or (rm & m).sum() < p.get('paint_inside', 0.6) * rm.sum():
                continue
            rm &= m
            col = np.median(im[rm][:, ::-1], axis=0)
            la = np.median(lab[rm], axis=0)
            if bool(orange_rim(la[0], la[1], la[2])) or (la[2] < 118 and la[0] > 90):
                continue                                    # a rim-light strip, drawn by the rim lines
            pal = palette(im, lab, rm)
            for sh in shapes(rm, 0.8, 20):
                sh['col'] = [int(v) for v in col]
                sh['pal'] = pal
                paint.append(sh)
        if p.get('recolour', p['kind'] == 'head'):
            # areas of another colour inside the part's own regions, where the drawing has no ink line between them
            # (hair running into the face): split off by colour and painted with their own palette
            # tested on a median-filtered picture so hair drawn as dense hatching reads as one patch of hair colour
            # (its strokes are drawn again on top as ink decals)
            mlab = cv2.medianBlur(lab.astype(np.uint8), p.get('recolour_k', 9)).astype(float)
            L, A, B = mlab[..., 0], mlab[..., 1], mlab[..., 2]
            bl, ba, bb = (np.median(c[regpix]) for c in (L, A, B))
            ab = np.hypot(A - ba, B - bb)
            rim = orange_rim(L, A, B) | ((B < 118) & (L > 90))
            dif = (((ab > p.get('recolour_ab', 14)) & (A < ba + 5)) | (L < bl - 70) | ((L > bl + 35) & (ab > 8)))
            dom = (regpix | (ink.astype(bool) & cv2.dilate(regpix.astype(np.uint8), ELL(9)).astype(bool))) & inner
            cand = dom & ~rim & dif
            nz = cfg.get('face', {}).get('nose')
            if nz and p['kind'] == 'head':
                nm_ = np.zeros((H, W), np.uint8)
                cv2.fillPoly(nm_, [np.array(nz, np.int32)], 1)
                cand &= ~cv2.dilate(nm_, ELL(9)).astype(bool)     # the nose is its own piece with its own colours
            cand = cv2.morphologyEx(cand.astype(np.uint8), cv2.MORPH_OPEN, ELL(5))
            cand = cv2.morphologyEx(cand, cv2.MORPH_CLOSE, ELL(7))
            n_, lb_, st_, _ = cv2.connectedComponentsWithStats(cand)
            for j in range(1, n_):
                if st_[j, 4] < p.get('recolour_min', 150):
                    continue
                bm = lb_ == j
                pal = palette(im, lab, bm)
                cp = bm & ~ink.astype(bool)
                c_ = [int(v) for v in np.median(im[cp if cp.sum() > 20 else bm][:, ::-1], axis=0)]
                print('  %s recolour %d px %s' % (p['name'], st_[j, 4], c_))
                for sh in shapes(bm, 0.8, 30):
                    sh['col'] = c_
                    sh['pal'] = pal
                    sh['recolour'] = int(st_[j, 4])
                    paint.append(sh)
        if p['kind'] == 'head' and p.get('blush', True):
            # cheek blush: a faint red glow with red hatch strokes on it, no ink round either, so no regions of
            # their own. The glow is painted as a patch halfway between skin and glow colour; the strokes as
            # coloured lines (e['lines']) on top.
            A = lab[..., 1]
            skin_a = np.median(A[regpix])
            nink = ~ink.astype(bool)
            red = (A > skin_a + p.get('blush_da', 7)) & inner & nink
            red = cv2.morphologyEx(red.astype(np.uint8), cv2.MORPH_CLOSE, ELL(9))
            red = cv2.morphologyEx(red, cv2.MORPH_OPEN, ELL(5))
            n_, lb_, st_, _ = cv2.connectedComponentsWithStats(red)
            skin_rgb = np.median(im[regpix][:, ::-1], axis=0)
            e['lines'] = []
            for j in range(1, n_):
                if st_[j, 4] < p.get('blush_min', 250):
                    continue
                bm = lb_ == j
                strokes = bm & (A > skin_a + p.get('stroke_da', 16))
                soft = bm & ~cv2.dilate(strokes.astype(np.uint8), ELL(2)).astype(bool)
                col = (np.median(im[soft][:, ::-1], axis=0) + skin_rgb) / 2 if soft.sum() > 20 else skin_rgb
                c_ = [int(v) for v in col]
                pal = dict(base=c_, shade=[int(v * 0.9) for v in c_], dark=[int(v * 0.8) for v in c_], hi=c_)
                for sh in shapes(bm, 0.8, 50):
                    sh['col'] = c_
                    sh['pal'] = pal
                    paint.append(sh)
                if strokes.sum() > 20:
                    sc = [int(v) for v in np.median(im[strokes][:, ::-1], axis=0)]
                    for sh in shapes(strokes, 0.6, 6):
                        sh['col'] = sc
                        e['lines'].append(sh)
        if p.get('gloss', p['kind'] in ('hat', 'inflate', 'loft', 'band')):
            # gloss: a soft bright highlight (a helmet's shine, a boot's toe cap), no ink round it either
            L = lab[..., 0]
            base_l = np.median(L[regpix]) if regpix.any() else np.median(L[inner])
            Aa, Bb = lab[..., 1], lab[..., 2]
            rimlit = orange_rim(L, Aa, Bb) | (Bb < 118)        # orange or cold rim light, not a shine
            hi = (L > base_l + p.get('gloss_dl', 45)) & inner & ~ink.astype(bool) & ~rimlit
            hi = cv2.morphologyEx(hi.astype(np.uint8), cv2.MORPH_OPEN, ELL(3))
            n_, lb_, st_, _ = cv2.connectedComponentsWithStats(hi)
            for j in range(1, n_):
                if st_[j, 4] < p.get('gloss_min', 60):
                    continue
                bm = lb_ == j
                c_ = [int(v) for v in np.median(im[bm][:, ::-1], axis=0)]
                pal = dict(base=c_, shade=c_, dark=c_, hi=c_)
                for sh in shapes(bm, 0.8, 30):
                    sh['col'] = c_
                    sh['pal'] = pal
                    sh['flat'] = True
                    paint.append(sh)
        e['paint'] = paint
        # ink inside the part, away from its outer band
        band = (m & ~cv2.erode(m.astype(np.uint8), ELL(p.get('ink_band', INK_W + 2))).astype(bool))
        pin = ink & m & ~band & ~out_band & ~claimed     # ink another part already took (a beard over the jaw)
        pin = cv2.morphologyEx(pin.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
        e['ink'] = shapes(pin, 0.7, p.get('min_ink', 12))
        claimed |= pin.astype(bool)
        if p['kind'] in ('inflate', 'head'):
            maps[p['name']] = inflate_heights(inner)
        # where the drawing shows this part (build.py's projection paints the drawing there and nowhere else)
        others = set().union(*[set(part_regs[j]) for j in range(len(parts)) if j != i]) - set(own_regions)
        maps['mask_' + p['name']] = (m & ~np.isin(lbl, list(others)) & clipmask(p)).astype(np.uint8)
        if p['kind'] == 'hat':
            import hats
            yaw = cfg.get('face', {}).get('yaw', 30)
            wgt = np.ones(m.shape, np.float32)
            occ = None
            for nm in p.get('dont_care', []):
                k = [j for j, q in enumerate(parts) if q['name'] == nm][0]
                wgt[masks[k].astype(bool)] = p.get('face_w', 1.0)
            if p.get('on'):
                k = [j for j, q in enumerate(parts) if q['name'] == p['on']][0]
                occ = head_proxy(with_parts(masks[k], parts[k]), bg, p.get('head_depth', 1.0), given=parts[k].get('proxy'))
                print('  head proxy', [round(v) for v in occ])
            style = p.get('style', 'helmet')
            init = hats.init_from(inner, style)
            if occ is not None:
                init['ox'] = occ[0]          # a hat sits centred on the head
            init.update(p.get('init', {}))
            free = p.get('free') or [k for k in hats.KEYS if style != 'helmet' or k not in ('rb', 'span', 'bc', 'droop', 'bw')]
            free = [k for k in free if not (style in ('helmet', 'beret') and k in ('rb', 'span', 'bc', 'droop', 'bw'))]
            if p.get('brim_tilt'):
                free = list(free) + ['bx', 'by', 'b2c', 'b2s']
                for k in ('bx', 'by', 'b2c', 'b2s'):
                    init.setdefault(k, 0.0)
            if occ is not None:
                free = [k for k in free if k != 'ox']
            if style in ('helmet', 'beret') or p.get('dome'):
                free = [k for k in free if k != 'r0']      # a dome closes at the axis (r0 = 0)
                init['r0'] = 0.0
            if style in ('brim', 'tophat'):
                free = [k for k in free if k not in ('span', 'bc', 'bw')]
            starts = [dict(tc=tc, ts=ts) for tc in p.get('start_tc', (-12, 0, 12))
                      for ts in p.get('start_ts', (-15, 0, 15))]
            contain = None
            if occ is not None:
                contain = hats.skull_points(occ, cv2.dilate(m.astype(np.uint8), ELL(6)), nape=p.get('nape', 0.15))
            hp, fit, iou = hats.fit(inner, wgt, yaw, init, free, starts=starts, log=print, occ=occ,
                                    contain=contain, lam=p.get('contain_w', 3.0), tilt_w=p.get('tilt_w', 4.0),
                                    global_search=bool(p.get('global', False)))
            e['hat'] = dict(params=hp, yaw=yaw, iou=iou, occ=occ, warp_step=4)
            print('  %s hat iou %.3f' % (p['name'], iou))
            # the parametric hat has the right 3D form; bend it in the picture plane so its front view is the
            # drawing's outline (the same bend carries the hidden back, so turns stay a hat)
            full = hats.render(hp, yaw, (H, W), 1.0, occ=occ)
            maps['warp_' + p['name']] = warp_field(full, inner, 4, smooth=p.get('warp_smooth', 300.0))
            wq = maps['warp_' + p['name']]
            print('  %s warp max %.1f px' % (p['name'], np.abs(wq).max()))
            v = np.zeros((H, W, 3), np.uint8)
            v[..., 1] = inner * 255
            v[..., 2] = fit * 255
            v[wgt < 1] //= 3
            cv2.imwrite(os.path.join(out, 'hat_%s.png' % p['name']), v)
        P['parts'].append(e)
        c = rng.integers(80, 255, 3)
        dbg[m] = (dbg[m] * 0.4 + c * 0.6).astype(np.uint8)
        for sh in e['shape']:
            cv2.polylines(dbg, [np.array(sh['outer'], np.int32)], True, (255, 255, 255), 1)
        for sh in e['ink']:
            cv2.polylines(dbg, [np.array(sh['outer'], np.int32)], True, (0, 0, 255), 1)
        for sh in e['paint']:
            cv2.polylines(dbg, [np.array(sh['outer'], np.int32)], True, (0, 255, 255), 1)
        x, y, w, h = e['bbox']
        cv2.putText(dbg, p['name'], (x + 4, y + 16), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (255, 255, 255), 1)
    # stick limbs: centre lines from the config, radius from the ink's width there
    P['sticks'] = []
    # all dark pixels, not just 'ink': a thick black forearm is wide enough to count as dark cloth there
    dist_ink = cv2.distanceTransform((lab[..., 0] < R.INK_L).astype(np.uint8), cv2.DIST_L2, 5)
    for s in cfg.get('sticks', []):
        pts = np.array([q[:2] for q in s['pts']], float)
        ws = []
        for a, b in zip(pts[:-1], pts[1:]):
            for t in np.linspace(0.2, 0.8, 7):
                q = a + (b - a) * t
                x, y = int(q[0]), int(q[1])
                win = dist_ink[max(0, y - 6):y + 7, max(0, x - 6):x + 7]
                if win.size:
                    ws.append(win.max())
        r = float(np.median(ws)) if ws else 6.0
        P['sticks'].append(dict(s, r_px=s.get('r_px', r)))
        cv2.polylines(dbg, [pts.astype(np.int32)], False, (0, 255, 0), 2)
    # seam ink: the lines between two parts (a helmet's lip over the face, the tunic's hem over the legs). Each
    # part's own ink stops short of its edge and the 3D outline only shows against the background, so these are
    # laid on whichever surface is in front at that pixel.
    solid = np.zeros((H, W), bool)
    away = np.zeros((H, W), np.uint8)
    for i, p in enumerate(parts):
        if p['kind'] == 'ref':
            away |= cv2.dilate(masks[i], ELL(INK_W + 6))
        else:
            solid |= masks[i].astype(bool)
    for s in P['sticks']:
        cv2.polylines(away, [np.array([q[:2] for q in s['pts']], np.int32)], False, 1, int(2 * s['r_px'] + 10))
    near = cv2.dilate(solid.astype(np.uint8), ELL(INK_W + 4)).astype(bool)
    seam = ink.astype(bool) & near & ~out_band & ~claimed & ~away.astype(bool)
    seam = cv2.morphologyEx(seam.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    P['seam'] = shapes(seam, 0.7, 20)
    dbg[seam.astype(bool)] = (0, 255, 255)
    P['hands'] = cfg.get('hands', [])
    P['face'] = dict(cfg.get('face', {}))
    if P['face'].get('nose'):
        nm = np.zeros((H, W), np.uint8)
        cv2.fillPoly(nm, [np.array(P['face']['nose'], np.int32)], 1)
        nm = cv2.erode(nm, ELL(3)).astype(bool) & ~ink.astype(bool)
        P['face']['nose_pal'] = palette(im, lab, nm)
    if 'key' in cfg:
        P['key'] = cfg['key']
    P['sil_rows'] = rows_of(sil)
    json.dump(P, open(os.path.join(out, 'parts.json'), 'w'))
    np.savez_compressed(os.path.join(out, 'maps.npz'), **maps)
    cv2.imwrite(os.path.join(out, 'parts.png'), dbg)
    for e in P['parts']:
        print('%-12s %-8s paint %3d ink %3d base %s' % (e['name'], e['kind'], len(e['paint']), len(e['ink']),
                                                        e['pal']['base']))


if __name__ == '__main__':
    main()
