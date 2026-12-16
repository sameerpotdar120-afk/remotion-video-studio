"""Segment the creator's GPT drawing of the dictator (1024x1536) into the shapes the 3D build needs.

python3 -I seg.py <ref.png> <out_parts.json> [<debug.png>]

Everything is in the drawing's own pixels. The drawing stays out of the repo; parts.json is derived data only
(outlines and centre lines), like tools/saddam3d/parts.json.
"""
import json
import sys

import cv2
import numpy as np

src, out = sys.argv[1], sys.argv[2]
dbg = sys.argv[3] if len(sys.argv) > 3 else None
im = cv2.imread(src)
H, W = im.shape[:2]
lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
L, A, B = lab[..., 0], lab[..., 1], lab[..., 2]
chroma = np.hypot(A - 128, B - 128)

# ---------------------------------------------------------------- silhouette (everything not background)
cand = ((L < 35) | (chroma > 22)).astype(np.uint8)
n, lbl = cv2.connectedComponents(1 - cand)
border = np.unique(np.r_[lbl[0], lbl[-1], lbl[:, 0], lbl[:, -1]])
sil = (~np.isin(lbl, border)).astype(np.uint8)
sil = cv2.morphologyEx(sil, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
n, lbl, st, _ = cv2.connectedComponentsWithStats(sil)
sil = (lbl == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
n, l2 = cv2.connectedComponents(1 - sil)
bd = np.unique(np.r_[l2[0], l2[-1], l2[:, 0], l2[:, -1]])
sil = (sil | ~np.isin(l2, bd)).astype(np.uint8)

skin = ((L > 110) & (A > 140) & (B > 145)).astype(np.uint8)
ink = (L < 45).astype(np.uint8)
INK_W = 9          # the drawing's outer outline is ~17 px wide; the 3D hull draws it outside the surface


def contour(mask, eps=0.8, min_area=6):
    """Outer outlines (px) of a mask's pieces, holes ignored."""
    return [c['outer'] for c in shapes(mask, eps, min_area)]


def shapes(mask, eps=0.8, min_area=6, min_hole=4):
    """Each piece of a mask as {'outer': [...], 'holes': [[...], ...]} (px)."""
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


def biggest(mask):
    n, lb, st, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8))
    if n < 2:
        return mask * 0
    return (lb == 1 + np.argmax(st[1:, 4])).astype(np.uint8)


def large(mask, area):
    n, lb, st, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8))
    keep = [i for i in range(1, n) if st[i, 4] >= area]
    return np.isin(lb, keep).astype(np.uint8)


P = {}
# ---------------------------------------------------------------- head
HEAD_BOTTOM = 606
head = sil.copy()
head[HEAD_BOTTOM:] = 0
head = biggest(head)
inner = cv2.erode(head, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * INK_W + 1, 2 * INK_W + 1)))
# ear: skin + its ink on the left between the hair and the jaw
ear_box = np.zeros_like(head)
ear_box[338:512, 160:300] = 1
ear_skin = biggest(skin & ear_box & (np.indices(skin.shape)[1] < 292))
ear = cv2.morphologyEx(ear_skin, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
P['ear'] = contour(ear, 1.0)[0]
P['ear_ink'] = shapes(ink & ear_box & cv2.dilate(ear, np.ones((3, 3), np.uint8)) &
                       cv2.erode(ear, np.ones((5, 5), np.uint8)), 0.7, 20)
# head rows (inside the ink); behind the ear the skull's edge is bridged with a smooth curve
rows = []
for y in range(14, HEAD_BOTTOM - 8, 3):
    xs = np.nonzero(inner[y])[0]
    if len(xs) == 0:
        continue
    rows.append([y, int(xs.min()), int(xs.max())])
rows = np.array(rows, float)
ys = rows[:, 0]
y0, y1 = 330.0, 522.0
xl0 = np.interp(y0, ys, rows[:, 1])
xl1 = np.interp(y1, ys, rows[:, 1])
d0 = (np.interp(y0, ys, rows[:, 1]) - np.interp(y0 - 12, ys, rows[:, 1])) / 12
d1 = (np.interp(y1 + 12, ys, rows[:, 1]) - np.interp(y1, ys, rows[:, 1])) / 12
for i, y in enumerate(ys):
    if y0 < y < y1:
        t = (y - y0) / (y1 - y0)
        h00, h10, h01, h11 = 2*t**3 - 3*t**2 + 1, t**3 - 2*t**2 + t, -2*t**3 + 3*t**2, t**3 - t**2
        rows[i, 1] = h00 * xl0 + h10 * d0 * (y1 - y0) + h01 * xl1 + h11 * d1 * (y1 - y0)
P['head_rows'] = rows.tolist()
P['ink_w'] = INK_W

# face: skin region of the head (not the ear), and the features enclosed in it
# the hair: the big non-skin masses inside the head that reach its edge (an opening cuts the thin brow line
# that touches it), grown back over their own thin strands; the orange-lit strands at the top left are added
orange = (B > 182) & (A > 150)
nonskin = (head & (~skin.astype(bool) | orange) & ~ear.astype(bool)).astype(np.uint8)
nonskin[372:] = 0
core = cv2.morphologyEx(nonskin, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (23, 23)))
core = large(core, 1500)
band = (head & ~cv2.erode(head, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (45, 45)))).astype(bool)
n, lc = cv2.connectedComponents(core)
keep = np.unique(lc[band & (core > 0)])
core = np.isin(lc, keep[keep > 0]).astype(np.uint8)
hair = (cv2.dilate(core, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17))) & nonskin)
topleft = np.zeros_like(hair)
cv2.fillPoly(topleft, [np.array([(262, 0), (450, 0), (450, 66), (400, 84), (350, 94), (312, 108), (288, 122),
                                 (262, 122)], np.int32)], 1)
hair = hair | (topleft & head)
# the left lock reaches the head's edge (its outer strands are orange-lit, which the colour test misses)
yy, xx = np.indices(hair.shape)
lock = (inner & ~cv2.erode(inner, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41))) & (yy < 345) & (xx < 330)
        & ~cv2.dilate(ear, np.ones((9, 9), np.uint8)).astype(bool))
hair = hair | lock.astype(np.uint8)
hair = large(cv2.morphologyEx(hair, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)), 1500) & inner
P['hair'] = contour(hair, 1.0, 400)
# features: everything not skin inside the face (not the hair, not the ear, not the outer outline band)
feat = (inner & ~skin.astype(bool) & ~ear.astype(bool) & ~cv2.dilate(hair, np.ones((3, 3), np.uint8)).astype(bool)
        ).astype(np.uint8)
feat[HEAD_BOTTOM - 20:] = 0
face_skin = biggest(skin & inner & ~ear.astype(bool))
# hair highlight streaks: lighter grey-blue and orange pixels inside the hair
hl = ((L > 22) & (L < 130) & (hair > 0)).astype(np.uint8)
hl = cv2.morphologyEx(hl, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
P['hair_hi'] = []
for c in contour(hl, 0.8, 25):
    m = np.zeros_like(hl)
    cv2.fillPoly(m, [np.array(c, np.int32)], 1)
    col = np.median(im[(m > 0) & (hl > 0)], axis=0)[::-1]          # the strand's own colour (RGB)
    P['hair_hi'].append({'outer': c, 'col': [int(v) for v in col]})
P['hair_orange'] = []
ho = ((chroma > 40) & (B > 150) & (hair > 0)).astype(np.uint8)
for c in contour(ho, 0.8, 20):
    m = np.zeros_like(ho)
    cv2.fillPoly(m, [np.array(c, np.int32)], 1)
    col = np.median(im[(m > 0) & (ho > 0)], axis=0)[::-1]
    P['hair_orange'].append({'outer': c, 'col': [int(v) for v in col]})

# eye whites (light, not skin) and the features' ink
light = ((L > 180) & ~skin.astype(bool)).astype(np.uint8)
P['eye_white'] = contour(light & feat, 0.8, 30)
MUST = (548, 312, 662, 382)
fi = (ink & feat).astype(np.uint8)
mbox = np.zeros_like(fi)
mbox[MUST[1]:MUST[3], MUST[0]:MUST[2]] = 1
must = biggest(cv2.morphologyEx((L < 70).astype(np.uint8) & feat & mbox, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)))
P['moustache'] = contour(must, 0.8, 100)[0]
fi[must > 0] = 0
# drop ink pieces lying along the head's edge (the outer outline where it is drawn thicker than INK_W*2: the
# 3D hull draws that); keep the strokes that merely start at the edge (stubble hatching)
edge = (inner & ~cv2.erode(inner, np.ones((9, 9), np.uint8))).astype(bool)
n, lf = cv2.connectedComponents(fi)
for i in range(1, n):
    m = lf == i
    if (m & edge).sum() > 60:
        fi[m & cv2.dilate(edge.astype(np.uint8), np.ones((15, 15), np.uint8)).astype(bool)] = 0
P['face_ink'] = shapes(fi, 0.7, 12)
# soft shade patches in the face (the drawing's pink-orange shading: eye sockets, under the nose, lip)
shade = (skin & face_skin & (L < 170) & (L > 110)).astype(np.uint8)
shade = cv2.morphologyEx(shade, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
P['face_shade'] = contour(shade, 1.0, 60)

# ---------------------------------------------------------------- body rows (for the lofts)
def rows_of(mask, y0, y1, step=4):
    r = []
    for y in range(y0, y1, step):
        xs = np.nonzero(mask[y])[0]
        if len(xs):
            r.append([y, int(xs.min()), int(xs.max())])
    return r


body_in = cv2.erode(sil, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * INK_W + 1, 2 * INK_W + 1)))
P['sil_rows'] = rows_of(sil, 0, H, 4)
P['in_rows'] = rows_of(body_in, 0, H, 4)


def runs(row):
    xs = np.nonzero(row)[0]
    if len(xs) == 0:
        return []
    cuts = np.nonzero(np.diff(xs) > 1)[0]
    starts = np.r_[xs[0], xs[cuts + 1]]
    ends = np.r_[xs[cuts], xs[-1]]
    return [(int(a), int(b)) for a, b in zip(starts, ends)]


# breeches (two legs, split at the crotch), the stick legs, boot shafts, feet
LEGSPLIT = 527
br = []
for y in range(1050, 1238, 3):
    rr = [r for r in runs(body_in[y]) if r[1] - r[0] > 20]
    if len(rr) == 1 and y < 1120:
        a, b = rr[0]
        br.append([y, a, LEGSPLIT, LEGSPLIT, b])
    elif len(rr) >= 2:
        br.append([y, rr[0][0], rr[0][1], rr[-1][0], rr[-1][1]])
P['breech_rows'] = br
sticks = []
for y in range(1242, 1300, 3):
    rr = [r for r in runs(sil[y]) if r[1] - r[0] < 40]
    if len(rr) >= 2:
        sticks.append([y, (rr[0][0] + rr[0][1]) / 2, rr[0][1] - rr[0][0] + 1, (rr[-1][0] + rr[-1][1]) / 2,
                       rr[-1][1] - rr[-1][0] + 1])
P['leg_sticks'] = sticks
boots = []
for y in range(1310, 1440, 3):
    rr = [r for r in runs(body_in[y]) if r[1] - r[0] > 20]
    if len(rr) >= 2:
        boots.append([y, rr[0][0], rr[0][1], rr[-1][0], rr[-1][1]])
P['boot_rows'] = boots
feet = sil.copy()
feet[:1425] = 0
feet = cv2.erode(feet, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * INK_W + 1, 2 * INK_W + 1)))
fl, fr_ = feet.copy(), feet.copy()
fl[:, 475:] = 0
fr_[:, :475] = 0
P['foot_L'] = contour(biggest(fl), 1.0, 200)[0]
P['foot_R'] = contour(biggest(fr_), 1.0, 200)[0]
# ---------------------------------------------------------------- body details (lines and painted patches)
yy, xx = np.indices(L.shape)
bin2 = cv2.erode(sil, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * INK_W + 5, 2 * INK_W + 5)))
body = (bin2 > 0) & (yy >= HEAD_BOTTOM - 2) & (yy < 1302)
bink = (((L < 45) & (yy < 1046) | (L < 14) & (yy >= 1046)) & body).astype(np.uint8)
edge = (bin2 & ~cv2.erode(bin2, np.ones((9, 9), np.uint8))).astype(bool) & body
n, lb = cv2.connectedComponents(bink)
for i in range(1, n):
    m = lb == i
    if (m & edge).sum() > 60:
        bink[m & cv2.dilate(edge.astype(np.uint8), np.ones((15, 15), np.uint8)).astype(bool)] = 0
P['body_ink'] = shapes(bink, 0.7, 14)
# light patches: shirt, neck, buttons, buckle (not the orange or blue rim light, which the shader draws)
orange_b = (B > 170) & (A > 150)
blue_b = (B < 120)
light_b = ((L > 118) & ~orange_b & ~blue_b & body).astype(np.uint8)
light_b = cv2.morphologyEx(light_b, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
P['body_paint'] = []
for sh in shapes(light_b, 0.8, 30):
    m = np.zeros_like(light_b)
    cv2.fillPoly(m, [np.array(sh['outer'], np.int32)], 1)
    for h in sh['holes']:
        cv2.fillPoly(m, [np.array(h, np.int32)], 0)
    col = np.median(im[(m > 0) & (light_b > 0)], axis=0)[::-1]
    sh['col'] = [int(v) for v in col]
    P['body_paint'].append(sh)
# boots: black with grey-blue sheen streaks
boots_m = (bin2 > 0) & (yy >= 1302)
bp = ((L > 25) & (L < 140) & ~orange_b & boots_m).astype(np.uint8)
bp = cv2.morphologyEx(bp, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
P['boot_paint'] = []
for sh in shapes(bp, 0.8, 25):
    m = np.zeros_like(bp)
    cv2.fillPoly(m, [np.array(sh['outer'], np.int32)], 1)
    sh['col'] = [int(v) for v in np.median(im[(m > 0) & (bp > 0)], axis=0)[::-1]]
    P['boot_paint'].append(sh)
json.dump(P, open(out, 'w'))
print('parts:', {k: (len(v) if isinstance(v, list) else v) for k, v in P.items()})

if dbg:
    v = (im * 0.35).astype(np.uint8)
    def draw(polys, col, th=1):
        for p in polys:
            cv2.polylines(v, [np.array(p, np.int32)], True, col, th)
    draw([P['ear']], (0, 255, 255), 2)
    draw(P['hair'], (255, 0, 255), 2)
    draw([c['outer'] for c in P['hair_hi']], (200, 200, 200))
    draw([c['outer'] for c in P['hair_orange']], (0, 140, 255))
    draw(P['eye_white'], (255, 255, 255))
    draw([P['moustache']], (0, 255, 0), 2)
    draw([c['outer'] for c in P['face_ink']] + [h for c in P['face_ink'] for h in c['holes']], (0, 0, 255))
    draw(P['face_shade'], (255, 180, 0))
    draw([c['outer'] for c in P['ear_ink']], (0, 200, 0))
    draw([c['outer'] for c in P['body_ink']] + [h for c in P['body_ink'] for h in c['holes']], (0, 0, 255))
    draw([c['outer'] for c in P['body_paint']], (0, 255, 255))
    draw([c['outer'] for c in P['boot_paint']], (255, 255, 0))
    draw([P['foot_L'], P['foot_R']], (0, 255, 0), 2)
    for y, a, b in P['head_rows'][::3]:
        cv2.circle(v, (int(a), int(y)), 2, (0, 255, 0), -1)
        cv2.circle(v, (int(b), int(y)), 2, (0, 255, 0), -1)
    cv2.imwrite(dbg, v)
