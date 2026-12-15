"""Paint the GPT turnaround art onto the unwrapped part mesh: every texel takes its colour from the views that see it
most squarely (cosine^P weights, z-buffer visibility), blended, holes filled from the nearest painted texel in 3D.

usage: python3 -I project.py CHAR.json VIEWDIR MESHDIR [--p 4] [--views front,side,back,34,sideM]

VIEWDIR has views.json and the masks (views.py); MESHDIR has texel_pos.npy / texel_nrm.npy (tex_prep.py).
Writes MESHDIR/albedo.png (all views blended, cos^P), MESHDIR/tex_<view>.png (that drawing alone wherever it sees
the texel, albedo elsewhere: the shader cross-fades these by camera angle, so each drawn angle shows its drawing
exactly; cartoon turnarounds put the features where no single head can, and a blend of them ghosts) and
MESHDIR/project.json (the view offsets it found, coverage per view).
sideM is the side drawing used for his right side (mirror symmetry; no sheet shows that side).
The back and 3/4 offsets are searched so the mesh's silhouette best fills those drawings' masks.
"""
import sys, os, json, math
import numpy as np, cv2
from scipy.spatial import cKDTree

argv = sys.argv[1:]
CH = json.load(open(argv[0])); VD = argv[1]; MD = argv[2]


def opt(n, d):
    return argv[argv.index(n) + 1] if n in argv else d


P_EXP = float(opt('--p', 8))
VIEWS = opt('--views', 'front,side,back,34,sideM,34m').split(',')
info = json.load(open(os.path.join(VD, 'views.json')))
G = CH['ground']
pos = np.load(os.path.join(MD, 'texel_pos.npy')); nrm = np.load(os.path.join(MD, 'texel_nrm.npy'))
R = pos.shape[0]
valid = ~np.isnan(pos[:, :, 0])
P = pos[valid].astype(np.float64); N = nrm[valid].astype(np.float64)
N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
print('texels', len(P))

IMG, MASK = {}, {}
for v in ('front', 'side', 'back', '34'):
    IMG[v] = cv2.imread(info[v]['path'])
    MASK[v] = cv2.imread(os.path.join(VD, v + '_mask.png'), 0) > 127
H, W = MASK['front'].shape
SC = 4                       # z-buffer / silhouette grid is 1/SC of the view


def poly_mask(pts, shape):
    m = np.zeros(shape, np.uint8)
    cv2.fillPoly(m, [np.array(pts, np.int32)], 1)
    return m > 0


def view_geom(v, c, t=45.0):
    """(direction to camera d, image-right r, offset c) -> u, depth for all texels."""
    a = math.radians(t)
    if v == 'front':
        d, r = (0, -1, 0), (1, 0, 0)
    elif v in ('side',):
        d, r = (1, 0, 0), (0, 1, 0)
    elif v == 'sideM':               # his right side, t = 180: image right is his front (-y). (0, 1, 0) here put the
        d, r = (-1, 0, 0), (0, -1, 0)  # flipped drawing on backwards: his face on the back of his head
    elif v == 'back':
        d, r = (0, 1, 0), (-1, 0, 0)
    elif v == '34':
        d, r = (math.cos(a), -math.sin(a), 0), (math.sin(a), math.cos(a), 0)
    elif v == '34m':                 # the 3/4 drawing flipped = a view from his front-right (t = 180 - 45)
        b = math.radians(180 - t)
        d, r = (math.cos(b), -math.sin(b), 0), (math.sin(b), math.cos(b), 0)
    d, r = np.array(d, float), np.array(r, float)
    u = c + P @ r
    depth = -(P @ d)
    return d, u, depth


def silhouette(u, vrow):
    s = np.zeros((H // SC, W // SC), bool)
    ui = np.floor(u / SC).astype(int); vi = np.floor(vrow / SC).astype(int)
    ok = (ui >= 0) & (ui < W // SC) & (vi >= 0) & (vi < H // SC)
    s[vi[ok], ui[ok]] = True
    return cv2.morphologyEx(s.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)) > 0


vrow = G - P[:, 2]
small = {v: cv2.resize(MASK[v].astype(np.uint8), (W // SC, H // SC), interpolation=cv2.INTER_AREA) > 0 for v in MASK}


def search(v, c0, rng, t=45.0):
    best = None
    _, u0, _ = view_geom(v, 0.0, t)
    for step, span in ((16, rng), (2, 20)):
        cc = c0 if best is None else best[1]
        for c in np.arange(cc - span, cc + span + 1, step):
            s = silhouette(u0 + c, vrow)
            iou = (s & small[v]).sum() / max((s | small[v]).sum(), 1)
            if best is None or iou > best[0]:
                best = (iou, c)
    return best


C = {'front': CH['cx_front'], 'side': CH['cx_side'], 'sideM': CH['cx_side']}
log = {}
for v in ('front', 'side'):
    _, u, _ = view_geom(v, C[v])
    s = silhouette(u, vrow)
    log[v + '_iou'] = float((s & small[v]).sum() / max((s | small[v]).sum(), 1))
if 'back' in VIEWS:
    iou, c = search('back', W - CH['cx_front'], 400)
    C['back'] = float(c); log['back'] = dict(cx=float(c), iou=float(iou))
if '34' in VIEWS:
    iou, c = search('34', CH['cx_front'], 600)
    C['34'] = float(c); log['34'] = dict(cx=float(c), iou=float(iou))
    C['34m'] = float(W - 1 - c)
print('offsets', C, log)

# per-view exclusions (things drawn in front of the body that are built separately: rifle, hands)
EXC = {}
for v in ('front', 'side', 'back', '34'):
    m = np.zeros((H, W), bool)
    for pts in CH.get('paint_exclude', {}).get(v, {}).values():
        m |= poly_mask(pts, (H, W))
    EXC[v] = m
    # a part built as its own mesh (the helmet) is cut out of every drawing by its colour: the side drawing's brim
    # underside sits right in front of the forehead, and the body's forehead took it (black blocks by the brow at
    # 20 deg). Its ink rim goes with it (dark pixels within "grow" px), the skin and hair beside it stay.
    pc = CH.get('paint_exclude_color')
    if pc:
        hsv = cv2.cvtColor(IMG[v].astype(np.uint8), cv2.COLOR_BGR2HSV_FULL).astype(np.float32)
        hh, ss, vv_ = hsv[..., 0] * 360 / 256, hsv[..., 1] / 255, hsv[..., 2] / 255
        hm = ((hh >= pc['h'][0]) & (hh <= pc['h'][1]) & (ss >= pc['s'][0]) & (ss <= pc['s'][1])
              & (vv_ >= pc['v'][0]) & (vv_ <= pc['v'][1]))
        hm[pc['rows'][1]:] = False; hm[:pc['rows'][0]] = False
        hm = cv2.morphologyEx(hm.astype(np.uint8), cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
        # the gloss streak and the pale rim ring fall outside the colour range: close the gaps inside the helmet
        hm = cv2.morphologyEx(hm, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41)))
        g = pc.get('grow', 24)
        near = cv2.dilate(hm, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * g + 1, 2 * g + 1))) > 0
        hm = (hm > 0) | (near & (vv_ < 0.3))
        EXC[v] |= hm
        cv2.imwrite(os.path.join(MD, 'excl_%s.png' % v), (hm * 255).astype(np.uint8))
EXC['sideM'] = EXC['side'][:, ::-1].copy(); EXC['34m'] = EXC['34'][:, ::-1].copy()
# things that sit on one side only (a satchel on his left hip): a flipped drawing would paint them on the other
# side, so they are excluded from the flipped view (polygons in the source drawing's pixels)
for v, srcv in (('sideM', 'side'), ('34m', '34')):
    for pts in CH.get('mirror_exclude', {}).get(srcv, {}).values():
        EXC[v] |= poly_mask(pts, (H, W))[:, ::-1]


sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from prop_cut import cut_mask  # noqa: E402


def inpaint_props(img, mask, polys, colors=None, mirror=None):
    """Remove a prop built in 3D (the rifle) from a drawing: fill it from the body around it, not the background
    (background pixels near it are filled too, then only the prop's own pixels are kept)."""
    out = img.copy(); hole = np.zeros(mask.shape, bool)
    for name, pts in polys:
        # only the prop's own pixels (and their anti-aliased rim), not the jacket the polygon also takes in;
        # "paint_inpaint_colors" is one mode for all, or {prop: mode}. A hand's skin cut grows over its ink outline.
        col = colors.get(name) if isinstance(colors, dict) else colors
        g = 31 if col == 'skin' else 7
        pm = cv2.dilate(cut_mask(img, mask, pts, col).astype(np.uint8), np.ones((g, g), np.uint8)) > 0
        pm &= poly_mask(pts, mask.shape)
        ys, xs = np.nonzero(pm)
        y0, y1 = max(ys.min() - 120, 0), min(ys.max() + 120, mask.shape[0])
        x0, x1 = max(xs.min() - 120, 0), min(xs.max() + 120, mask.shape[1])
        body = mask[y0:y1, x0:x1] & ~pm[y0:y1, x0:x1]
        body = cv2.erode(body.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0   # past the body's ink edge
        unk = (~body).astype(np.uint8)
        crop = cv2.inpaint(out[y0:y1, x0:x1], unk, 25, cv2.INPAINT_TELEA)
        sel = pm[y0:y1, x0:x1]
        out[y0:y1, x0:x1][sel] = crop[sel]
        if mirror and name in mirror['props']:
            # fill from the drawing mirrored about the body's axis (straps, belt and pouches come back drawn, where
            # a smear would cross them): Tommy's back drawing slings the rifle on the other shoulder from the 3D one
            c = mirror['axis']
            yy, xx = np.nonzero(pm)
            xm = np.round(2 * c - xx).astype(int)
            ok = (xm >= 0) & (xm < mask.shape[1])
            ok[ok] &= mask[yy[ok], xm[ok]] & ~pm[yy[ok], xm[ok]]
            if mirror.get('skip') is not None:   # one-sided things (a satchel, its strap) must not come back mirrored
                ok[ok] &= ~mirror['skip'][yy[ok], xm[ok]]
            out[yy[ok], xx[ok]] = img[yy[ok], xm[ok]]
            # where the mirror lands on something one-sided (Fritz's satchel behind his stock), reflect the row about
            # the nearer edge of the hole instead: the belt and the tunic run on across it, where TELEA smears
            sk = mirror.get('skip')
            good = mask & ~pm & (~sk if sk is not None else True)
            todo = pm.copy(); todo[yy[ok], xx[ok]] = False
            for y in np.unique(np.nonzero(todo)[0]):
                row = np.nonzero(pm[y])[0]
                for run in np.split(row, np.nonzero(np.diff(row) > 1)[0] + 1):
                    run = run[todo[y, run]] if len(run) else run
                    if not len(run):
                        continue
                    # the hole's edges in this row around the run
                    lft = np.nonzero(~pm[y, :run[0]])[0]; rgt = np.nonzero(~pm[y, run[-1]:])[0]
                    xl = lft[-1] if len(lft) else -1
                    xr = run[-1] + rgt[0] if len(rgt) else mask.shape[1]
                    sl, sr = 2 * xl - run, 2 * xr - run
                    first = np.where(run - xl <= xr - run, sl, sr); second = np.where(run - xl <= xr - run, sr, sl)
                    for s_ in (second, first):          # the nearer edge's reflection wins (written last)
                        v = (s_ >= 0) & (s_ < mask.shape[1])
                        v[v] &= good[y, s_[v]]
                        out[y, run[v]] = img[y, s_[v]]
        hole |= pm
    return out, hole


INP = {}
INP_W = 0.05       # an inpainted patch only fills what no real drawing sees
for v in ('front', 'side', 'back', '34'):
    polys = list(CH.get('paint_inpaint', {}).get(v, {}).items())
    if polys:
        mi = CH.get('paint_inpaint_mirror', {}).get(v)
        sk = None
        for pts in CH.get('paint_inpaint_mirror_skip', {}).get(v, {}).values():
            sk = poly_mask(pts, MASK[v].shape) if sk is None else sk | poly_mask(pts, MASK[v].shape)
        IMG[v], INP[v] = inpaint_props(IMG[v], MASK[v], polys, CH.get('paint_inpaint_colors'),
                                       dict(props=mi, axis=C[v], skip=sk) if mi else None)
        cv2.imwrite(os.path.join(MD, 'inpaint_%s.jpg' % v), cv2.resize(IMG[v], None, fx=0.25, fy=0.25))
def r_of(v):
    """image-right direction of a view (as view_geom)"""
    a0 = np.array
    if v == 'front': return a0([1.0, 0, 0])
    if v == 'side': return a0([0, 1.0, 0])
    if v == 'sideM': return a0([0, -1.0, 0])
    if v == 'back': return a0([-1.0, 0, 0])
    t = math.radians(45.0 if v == '34' else 135.0)
    return a0([math.sin(t), math.cos(t), 0])


def read_ply_verts(path):
    with open(path) as fh:
        n = 0
        for line in fh:
            if line.startswith('element vertex'):
                n = int(line.split()[2])
            if line.startswith('end_header'):
                break
        return np.loadtxt(fh, max_rows=n, usecols=(0, 1, 2))


OCC = None
for grp in CH.get('groups', []):
    gp = os.path.join(MD, grp + '.ply')
    if os.path.exists(gp):
        g = read_ply_verts(gp)
        OCC = g if OCC is None else np.vstack([OCC, g])
PRIO = dict(front=1.0, side=1.0, sideM=0.8, back=0.9, **{'34': 0.7, '34m': 0.5})
PRIO.update(CH.get('paint_prio', {}))

FLIP = {'34m': '34', 'sideM': 'side'}
for v, srcv in FLIP.items():
    IMG[v] = IMG[srcv][:, ::-1].copy(); MASK[v] = MASK[srcv][:, ::-1].copy()
    if srcv in INP:
        INP[v] = INP[srcv][:, ::-1].copy()
C['sideM'] = float(W - 1 - CH['cx_side'])
acc = np.zeros((len(P), 3)); wsum = np.zeros(len(P))
COL, WV, ALPHA, DIST, EXT, WB = {}, {}, {}, {}, {}, {}
EXT_PX = float(opt('--ext', 40))
for v in VIEWS:
    src = v
    d, u, depth = view_geom(v, C[v])
    ui = np.floor(u / SC).astype(int); vi = np.floor(vrow / SC).astype(int)
    ok = (ui >= 0) & (ui < W // SC) & (vi >= 0) & (vi < H // SC)
    zb = np.full((H // SC, W // SC), np.inf)
    np.minimum.at(zb, (vi[ok], ui[ok]), depth[ok])
    if OCC is not None:
        # separately built groups (a helmet with its own flat colour) hide the body behind them: the hair under
        # the brim must not take the brim's pixels. Their vertices are ~12 px apart: splat, then a min filter.
        od = -(OCC @ d); ou = np.floor((C[v] + OCC @ r_of(v)) / SC).astype(int); ov = np.floor((G - OCC[:, 2]) / SC).astype(int)
        oo = (ou >= 0) & (ou < W // SC) & (ov >= 0) & (ov < H // SC)
        ozb = np.full_like(zb, np.inf)
        np.minimum.at(ozb, (ov[oo], ou[oo]), od[oo])
        ozb = cv2.erode(np.where(np.isinf(ozb), 1e9, ozb).astype(np.float32), np.ones((5, 5), np.uint8))
        zb = np.minimum(zb, np.where(ozb >= 1e9, np.inf, ozb))
    vis = np.zeros(len(P), bool)
    vis[ok] = depth[ok] <= zb[vi[ok], ui[ok]] + 30.0
    cosv = N @ d
    w = np.clip(cosv, 0, 1) ** P_EXP * PRIO[v]
    # the view's own texture paints right up to its silhouette (where the drawing has its ink line); only the blend
    # (albedo) leaves out the grazing texels
    w[cosv <= 0] = 0
    w[~vis] = 0
    # only paint from pixels inside the drawn character (not the background) and not excluded
    uu = np.clip(np.round(u).astype(int), 0, W - 1); vv = np.clip(np.round(vrow).astype(int), 0, H - 1)
    inside = (u >= 0) & (u < W) & (vrow >= 0) & (vrow < H)
    # the drawing, extended outward: each pixel within EXT_PX of the character takes the colour of the nearest pixel
    # well inside it (the ink line), so the body's surface just past the drawn outline (the parts are a little fat)
    # paints as a continuation of the ink, not as other views' colours: between drawn angles that band showed as a
    # pale halo outside the ink line. At the drawn angle itself it is trimmed away (alpha).
    if src not in EXT:
        core = cv2.erode(MASK[src].astype(np.uint8), np.ones((7, 7), np.uint8))
        # extend from solid pixels only: the ink (dark) or the deep inside, never the outline's anti-aliased rim (a
        # grey-beige blend that came out as pale streaks)
        din = cv2.distanceTransform(MASK[src].astype(np.uint8), cv2.DIST_L2, 5)
        solid = (core > 0) & ((IMG[src].mean(2) < 70) | (din > 40))
        dist, lab = cv2.distanceTransformWithLabels((~solid).astype(np.uint8), cv2.DIST_L2, cv2.DIST_MASK_PRECISE,
                                                    labelType=cv2.DIST_LABEL_PIXEL)
        dist = np.where(core > 0, 0, dist).astype(np.float32)   # inside the drawing: its own pixels
        zy, zx = np.nonzero(solid)
        lut_y = np.zeros(lab.max() + 1, np.int32); lut_x = np.zeros(lab.max() + 1, np.int32)
        lut_y[lab[zy, zx]] = zy; lut_x[lab[zy, zx]] = zx
        ext = IMG[src][lut_y[lab], lut_x[lab]]
        ext[core > 0] = IMG[src][core > 0]
        EXT[src] = (ext, dist, core > 0)
        del lab
    img_ext, dist_core, core = EXT[src]
    m = (dist_core[vv, uu] <= EXT_PX) & ~EXC[src][vv, uu] & inside
    w[~m] = 0
    w_core = core[vv, uu]           # only the drawing's own pixels go into the blend (albedo)
    if src in INP:
        w[INP[src][vv, uu] & inside] *= INP_W
    # the view's own texture also takes every texel that is frontmost at its pixel, whatever its normal says: a
    # decimated fold (a flipped triangle) facing away still shows at this angle, and painted from the blend it came
    # out as dark ink specks on the cheek. Weight 0 in the blend.
    front_most = np.zeros(len(P), bool)
    front_most[ok] = depth[ok] <= zb[vi[ok], ui[ok]] + 6.0
    own = (w > 0) | (front_most & m & (cosv > -0.6))
    idx = np.nonzero(own)[0]
    # bilinear colour
    col = np.zeros((len(idx), 3), np.float32)
    for s0 in range(0, len(idx), 4096 * 64):
        sl = idx[s0:s0 + 4096 * 64]
        mx = u[sl].astype(np.float32).reshape(-1, 1); my = vrow[sl].astype(np.float32).reshape(-1, 1)
        n = len(sl); cols = 4096; rows = (n + cols - 1) // cols
        pad = rows * cols - n
        mx = np.pad(mx[:, 0], (0, pad)).reshape(rows, cols); my = np.pad(my[:, 0], (0, pad)).reshape(rows, cols)
        smp = cv2.remap(img_ext, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        col[s0:s0 + len(sl)] = smp.reshape(-1, 3)[:n]
    wb = w[idx] * (cosv[idx] >= 0.08) * w_core[idx]   # 0 for the frontmost-only texels
    acc[idx] += col * wb[:, None]; wsum[idx] += wb
    COL[v] = (idx, col); WB[v] = wb
    # alpha: where the body reaches past this drawing's outline (the 3D parts are a little fat), the view's own
    # texture is see-through, so at its angle the silhouette is the drawing's. Every texel on the ray is cut (not just
    # the visible one), else the inside of the far side would show. Off the image frame: unknown, keep.
    # soft edge: 0 within 3 px of the outline (where colour is not painted: the mask's anti-aliased rim), 1 from 6 px
    # in, sampled bilinearly, so the trimmed silhouette is smooth, not a staircase of texels
    if src not in DIST:
        DIST[src] = cv2.distanceTransform(MASK[src].astype(np.uint8), cv2.DIST_L2, 5).astype(np.float32)
    dsm = np.zeros(len(P), np.float32)
    for s0 in range(0, len(P), 4096 * 64):
        sl = slice(s0, s0 + 4096 * 64)
        n = len(u[sl]); cols = 4096; rows = (n + cols - 1) // cols; pad = rows * cols - n
        mx = np.pad(u[sl].astype(np.float32), (0, pad)).reshape(rows, cols)
        my = np.pad(vrow[sl].astype(np.float32), (0, pad)).reshape(rows, cols)
        dsm[sl] = cv2.remap(DIST[src], mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0).reshape(-1)[:n]
    ALPHA[v] = np.where(inside, np.clip((dsm - 3.0) / 3.0, 0, 1), 1.0)
    log.setdefault('coverage', {})[v] = float((w > 0).mean())
    print(v, 'paints %.1f%% of texels' % (100 * (w > 0).mean()))

have = wsum > 0
out = np.zeros((len(P), 3))
out[have] = acc[have] / wsum[have, None]
miss = ~have
log['unpainted'] = float(miss.mean())
print('unpainted %.2f%%' % (100 * miss.mean()))
if miss.any():
    tree = cKDTree(P[have])
    _, j = tree.query(P[miss], k=4)
    out[miss] = out[have][j].mean(1)
def write_tex(vals, path, alpha=None):
    tex = np.zeros((R, R, 3 if alpha is None else 4), np.uint8)
    if alpha is None:
        tex[valid] = np.clip(vals, 0, 255).astype(np.uint8)
    else:
        tex[valid] = np.concatenate([np.clip(vals, 0, 255), alpha[:, None] * 255.0], 1).astype(np.uint8)
    bleed(tex)
    cv2.imwrite(path, tex)


def bleed(tex):
    # bleed the islands into the gutters so bilinear lookups at island edges stay on colour
    filled = valid.copy()
    for _ in range(12):
        dil = cv2.dilate(tex, np.ones((3, 3), np.uint8))
        nf = cv2.dilate(filled.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
        new = nf & ~filled
        tex[new] = dil[new]; filled = nf


write_tex(out, os.path.join(MD, 'albedo.png'))
for v in VIEWS:
    idx, col = COL[v]
    vals = out.copy(); vals[idx] = col
    write_tex(vals, os.path.join(MD, 'tex_%s.png' % v), ALPHA[v])
    log.setdefault('trimmed', {})[v] = float(1 - ALPHA[v].mean())
# Defaced side textures (tex_sideB / tex_sideMB). Past the side angle toward the back (225 deg) the side drawing's
# eye, brow and mouth sat on the hull's flat side wall, which faces the camera there, and read as a ghost face through
# the back drawing's hair. A real back-3/4 view shows a plain cheek. CH['deface']['side'] lists polygons (side drawing
# pixels) over those features; inside them the drawing is inpainted from the skin around, and vdmat swaps to this
# texture as the camera turns from the side toward the back.
DEF = CH.get('deface', {}).get('side')
if DEF:
    def sample(img, uu_, vv_):
        res = np.zeros((len(uu_), 3), np.float32)
        for s0 in range(0, len(uu_), 4096 * 64):
            n = len(uu_[s0:s0 + 4096 * 64]); cols = 4096; rows = (n + cols - 1) // cols; pad = rows * cols - n
            mx = np.pad(uu_[s0:s0 + n].astype(np.float32), (0, pad)).reshape(rows, cols)
            my = np.pad(vv_[s0:s0 + n].astype(np.float32), (0, pad)).reshape(rows, cols)
            res[s0:s0 + n] = cv2.remap(img, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).reshape(-1, 3)[:n]
        return res
    acc_d = acc.copy()
    dm = np.zeros((H, W), np.uint8)
    for p_ in DEF:
        cv2.fillPoly(dm, [np.array(p_, np.int32)], 255)
    for v in ('side', 'sideM'):
        if v not in COL:
            continue
        m_ = dm if v == 'side' else dm[:, ::-1].copy()
        # flat skin, not an inpaint: the polygons touch the brow's and cap's ink, which an inpaint smears inward.
        # Skin = the polygon's warm, light pixels (R - B > 40, mean > 100: not ink, not the eye's white); feathered edge.
        src_ = EXT[v][0]
        # no silhouette ink either: the drawing's outline belongs to its own angle. Turned 45 deg off (225, 300) the
        # side drawing's cheek and jaw outline lay across the surface the camera now faces (C11 p7: an inked jaw and
        # a second ear rim). Dark pixels within OUTW px inside the drawing's edge (and the extension past it) take the
        # nearest interior non-ink colour; the 3D outline draws the silhouette at every angle. A dark material at the
        # edge (black beret, boots) has no light pixel near enough and keeps its colour.
        OUTW = float(CH.get('deoutline_px', 45))
        if OUTW > 0:
            mk_ = MASK[v].astype(np.uint8)
            din_ = cv2.distanceTransform(mk_, cv2.DIST_L2, 5)
            keep_ = (mk_ > 0) & ~(((src_.mean(2) < 70) & (din_ < OUTW)) | (din_ < 10))   # + the anti-aliased rim
            d2_, l2_ = cv2.distanceTransformWithLabels((~keep_).astype(np.uint8), cv2.DIST_L2, cv2.DIST_MASK_PRECISE,
                                                       labelType=cv2.DIST_LABEL_PIXEL)
            ky_, kx_ = np.nonzero(keep_)
            ly_ = np.zeros(l2_.max() + 1, np.int32); lx_ = np.zeros(l2_.max() + 1, np.int32)
            ly_[l2_[ky_, kx_]] = ky_; lx_[l2_[ky_, kx_]] = kx_
            rep_ = ~keep_ & (d2_ < OUTW + 30)
            src_ = src_.copy(); src_[rep_] = src_[ly_[l2_[rep_]], lx_[l2_[rep_]]]
            del l2_, d2_, din_
            print(v, 'deoutlined', int(rep_.sum()), 'px')
        px_ = src_[m_ > 0].astype(np.float32)
        sk = px_[(px_[:, 2] - px_[:, 0] > 40) & (px_.mean(1) > 100)]
        fill = np.median(sk, 0) if len(sk) else np.median(px_, 0)
        fa = cv2.GaussianBlur((m_ > 0).astype(np.float32), (0, 0), 4)[:, :, None]
        dimg = (src_ * (1 - fa) + fill[None, None, :] * fa).astype(np.uint8)
        if v == 'side':
            cv2.imwrite(os.path.join(MD, 'deface_side.jpg'), cv2.resize(dimg, (W // 4, H // 4)))
        idx, _ = COL[v]
        _, u, _ = view_geom(v, C[v])
        colB = sample(dimg, u[idx], vrow[idx])
        COL[v + 'B'] = (idx, colB)
        acc_d[idx] += (colB - COL[v][1]) * WB[v][:, None]
    # the blend under the back drawing's texture (texels the back drawing never saw: the cheek at 300 deg) is also
    # rebuilt from the defaced side drawings, else the moustache and the mouth's ink ghosted there
    out_d = out.copy()
    out_d[have] = acc_d[have] / wsum[have, None]
    if miss.any():
        out_d[miss] = out_d[have][j].mean(1)
    for v in ('side', 'sideM'):
        if v + 'B' in COL:
            idx, colB = COL[v + 'B']
            vals = out_d.copy(); vals[idx] = colB
            write_tex(vals, os.path.join(MD, 'tex_%sB.png' % v), ALPHA[v])
            print(v, 'defaced texture written')
    if 'back' in COL:
        idx, col = COL['back']
        vals = out_d.copy(); vals[idx] = col
        # texels the back drawing never saw (the face's edge at 300 deg) took the all-view blend, where the front and
        # 3/4 drawings' eyes and glasses dominate: C08 p3 still showed a lens and an eye there after the deface. They
        # take the defaced side drawing of their side instead (x > 0 his left: side; x < 0: sideM), where it saw them.
        if CH.get('back_fill', 'side') == 'side':
            seen_b = np.zeros(len(P), bool); seen_b[idx] = True
            nfill = 0
            for v, sgn in (('side', 1), ('sideM', -1)):
                if v + 'B' in COL:
                    ix, cb = COL[v + 'B']
                    sel = ~seen_b[ix] & (P[ix, 0] * sgn > 0)
                    vals[ix[sel]] = cb[sel]; nfill += int(sel.sum())
            print('back fill from the defaced side drawings:', nfill, 'texels')
        # ears belong to the side drawings: at 300 deg the back drawing's ear (drawn where its outline is) and the side
        # drawing's ear (where the ear part is) showed as two ears. Texels inside the ear parts' boxes (40 px margin)
        # take the defaced side texture of their side (x > 0 his left: side; x < 0: sideM).
        own = CH.get('side_owns', [k for k, pt in CH['parts'].items() if k.startswith('ear') and pt.get('kind') == 'ellipsoid'])
        inb = np.zeros(len(P), bool)
        for k in own:
            fr, sd = CH['parts'][k]['front'], CH['parts'][k]['side']
            bx = (fr[0] - CH['cx_front'] - 40, fr[2] - CH['cx_front'] + 40)
            by = (sd[0] - CH['cx_side'] - 40, sd[2] - CH['cx_side'] + 40)
            bz = (G - fr[3] - 40, G - fr[1] + 40)
            inb |= (P[:, 0] > bx[0]) & (P[:, 0] < bx[1]) & (P[:, 1] > by[0]) & (P[:, 1] < by[1]) & (P[:, 2] > bz[0]) & (P[:, 2] < bz[1])
        for v, sgn in (('side', 1), ('sideM', -1)):
            if v + 'B' in COL:
                ix, cb = COL[v + 'B']
                sel = inb[ix] & (P[ix, 0] * sgn > 0)
                vals[ix[sel]] = cb[sel]
        if own:
            print('ears from the side drawings:', own, int(inb.sum()), 'texels')
        write_tex(vals, os.path.join(MD, 'tex_back.png'), ALPHA['back'])
        print('back texture refilled from the defaced blend')
json.dump(dict(offsets=C, log=log), open(os.path.join(MD, 'project.json'), 'w'), indent=1)
