"""Seams between neighbouring drawings, picked where they agree (graph cut on the body surface).

python3 -I pairs.py MD [--vox 6] [--ls 20] [--eps 0.02]

Halfway between two drawn angles (225 deg: the right side and the back) vdmat gives each texel to the drawing that
faced it best, by (n.d + 0.02)^8. Where the drawings disagree (C11: the side drawing's hairline behind the ear is hair,
the back drawing's is skin) that choice changes smoothly over the round head, so a 50/50 mix of the two showed as a
translucent hair lobe with a ghosted outline. Here the hand-over is chosen per pair of neighbouring drawings by a min
cut on a voxel graph of the surface: the data term is the same normal preference, cutting between two nodes costs
what the drawings disagree there. So the seam runs where both drawings show the same colour (invisible), and a
patch they disagree on goes whole to one of them (one hairline, one outline).

Reads MD/tex_<view>.png (+ tex_sideB / tex_sideMB from project.py) and MD/texel_pos.npy, texel_nrm.npy; writes
MD/pair_<A>_<B>.png (grey, 255 = drawing A wins). vdmat reads them when present. Needs PyMaxflow.
"""
import os
import sys
import cv2
import numpy as np
import maxflow

argv = sys.argv[1:]
MD = argv[0]


def opt(n, d):
    return argv[argv.index(n) + 1] if n in argv else d


VOX = float(opt('--vox', 6))       # voxel edge in view pixels
LS = float(opt('--ls', 20))        # cost of cutting through full disagreement, per voxel of seam (data is <= 1 per voxel)
EPS = float(opt('--eps', 0.02))    # cost of cutting where the drawings agree
SMOOTH = int(opt('--smooth', 2))   # averaging passes over the node graph after the cut
BETA = float(opt('--beta', 1.0))   # data cost of showing a drawing's colour it saw at a grazing angle where the two disagree
GRZ = 0.6                          # n.d below which a view counts as grazing (linear to 0)
SHARP = 8.0                        # vdmat.SHARP
NG_COS = (0.05, 0.2)               # vdmat.NGRAZE_COS: texels a drawing saw edge-on show its neighbour's colour
KEYS = [('side', 0.0), ('34', 45.0), ('front', 90.0), ('34m', 135.0), ('sideM', 180.0), ('back', 270.0)]
BACK_SIGN = {'side': -1.0, 'sideM': 1.0}

pos = np.load(os.path.join(MD, 'texel_pos.npy')); nrm = np.load(os.path.join(MD, 'texel_nrm.npy'))
R = pos.shape[0]
valid = ~np.isnan(pos[:, :, 0])
P = pos[valid].astype(np.float32); N = nrm[valid].astype(np.float32)
del pos, nrm
N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
n = len(P)
print('texels', n)


def tex(k):
    p = os.path.join(MD, 'tex_%s.png' % k)
    if not os.path.exists(p):
        return None, None
    im = cv2.imread(p, cv2.IMREAD_UNCHANGED)
    col = im[valid][:, :3].astype(np.float32) / 255.0
    al = im[valid][:, 3].astype(np.float32) / 255.0 if im.shape[2] == 4 else np.ones(n, np.float32)
    return col, al


def ndot(t):
    a = np.radians(t)
    return N[:, 0] * np.cos(a) - N[:, 1] * np.sin(a)


# surface nodes: voxel x normal bin (6 dominant-axis bins), so the two faces of a thin part are separate nodes
vi = np.floor(P / VOX).astype(np.int64)
vi -= vi.min(0)
dims = vi.max(0) + 3
ax = np.abs(N).argmax(1); sg = (N[np.arange(n), ax] > 0).astype(np.int64)
nb = ax * 2 + sg


def key(v, b):
    return ((v[:, 0] * dims[1] + v[:, 1]) * dims[2] + v[:, 2]) * 6 + b


kt = key(vi, nb)
keys, inv, cnt = np.unique(kt, return_inverse=True, return_counts=True)
M = len(keys)
nsum = np.zeros((M, 3), np.float64)
for c in range(3):
    nsum[:, c] = np.bincount(inv, N[:, c], minlength=M)
nmean = nsum / (np.linalg.norm(nsum, axis=1, keepdims=True) + 1e-9)
kv = np.stack([keys // 6 // dims[2] // dims[1], keys // 6 // dims[2] % dims[1], keys // 6 % dims[2]], 1)
kb = keys % 6
print('nodes', M)

# node pairs: 26-neighbourhood (half of it) and the same voxel, any bins, normals within ~70 deg
offs = [(dx, dy, dz) for dx in (-1, 0, 1) for dy in (-1, 0, 1) for dz in (-1, 0, 1)]
offs = [o for o in offs if o > (0, 0, 0)] + [(0, 0, 0)]
E0, E1 = [], []
for o in offs:
    vo = kv + np.array(o)
    for b in range(6):
        if o == (0, 0, 0):
            sel = kb < b
        else:
            sel = slice(None)
        q = key(vo[sel], np.full(len(vo[sel]), b))
        j = np.searchsorted(keys, q)
        j = np.clip(j, 0, M - 1)
        hit = keys[j] == q
        src = np.arange(M)[sel][hit]; dst = j[hit]
        ok = (nmean[src] * nmean[dst]).sum(1) > 0.35
        E0.append(src[ok]); E1.append(dst[ok])
E0 = np.concatenate(E0); E1 = np.concatenate(E1)
print('edges', len(E0))
area = cnt / np.median(cnt)          # node area in voxel faces (about)

have = [(k, t) for k, t in KEYS if os.path.exists(os.path.join(MD, 'tex_%s.png' % k))]
for i in range(len(have)):
    (ka, ta), (kb_, tb) = have[i], have[(i + 1) % len(have)]
    if len(have) < 2 or (tb - ta) % 360 > 180:
        continue
    mid = ta + ((tb - ta) % 360) / 2
    # each drawing's colour as vdmat shows it at the midpoint: a side drawing turned toward the back is the defaced
    # one, and texels a drawing saw edge-on (or past its outline) show the other drawing's colour
    def shown(k, t, other):
        kk = k
        if k in BACK_SIGN:
            dd = ((mid - t + 180) % 360) - 180
            if dd * BACK_SIGN[k] > 0 and os.path.exists(os.path.join(MD, 'tex_%sB.png' % k)):
                kk = k + 'B'
        return tex(kk)
    ca, aa = shown(ka, ta, kb_)
    cb, ab = shown(kb_, tb, ka)
    da, db = ndot(ta), ndot(tb)
    ga = np.maximum(1 - np.clip((da - NG_COS[0]) / (NG_COS[1] - NG_COS[0]), 0, 1), 1 - aa)
    gb = np.maximum(1 - np.clip((db - NG_COS[0]) / (NG_COS[1] - NG_COS[0]), 0, 1), 1 - ab)
    ea = ca + (cb - ca) * ga[:, None]
    eb = cb + (ca - cb) * gb[:, None]
    D = np.linalg.norm(ea - eb, axis=1)
    f = np.clip((D - 0.06) / 0.2, 0, 1)
    pa = (np.maximum(da, 0) + 0.02) ** SHARP; pb = (np.maximum(db, 0) + 0.02) ** SHARP
    g = pa / (pa + pb)
    # only texels the camera at the midpoint can see matter for the data term
    seen = ndot(mid) > -0.05
    fn = np.bincount(inv, f, minlength=M) / cnt
    ns = np.maximum(np.bincount(inv, seen.astype(np.float64), minlength=M), 1)
    gn = np.bincount(inv, g * seen, minlength=M) / ns
    # where they disagree, a drawing that saw the texel at a grazing angle is the less trustworthy one: its ink there
    # is stretched (the side drawing's nape outline smeared down the neck at 225 deg on C11 p10)
    ua = np.bincount(inv, f * (1 - np.clip(da / GRZ, 0, 1)) * seen, minlength=M) / ns
    ub = np.bincount(inv, f * (1 - np.clip(db / GRZ, 0, 1)) * seen, minlength=M) / ns
    sn = np.bincount(inv, seen.astype(np.float64), minlength=M) > 0
    w = LS * (EPS + 0.5 * (fn[E0] + fn[E1]))
    G = maxflow.Graph[float](M, len(E0))
    ids = G.add_nodes(M)
    G.add_edges(ids[E0], ids[E1], w, w)
    # sink side = drawing B: a node there pays its source capacity, so source cap = cost of B
    costA = area * ((1 - gn) + BETA * ua) * sn; costB = area * (gn + BETA * ub) * sn
    G.add_grid_tedges(ids, costB, costA)
    flow = G.maxflow()
    isB = G.get_grid_segments(ids)
    # a few averaging passes over the graph soften the seam's voxel steps (a ragged cut through the wreath's leaf on
    # C11 p9) into a short cross-fade, 2-3 voxels wide
    ln = np.where(isB, 0.0, 1.0)
    deg = np.bincount(E0, minlength=M) + np.bincount(E1, minlength=M) + 1.0
    for _ in range(SMOOTH):
        ln = (ln + np.bincount(E0, ln[E1], minlength=M) + np.bincount(E1, ln[E0], minlength=M)) / deg
    lab = (0.04 + 0.92 * ln[inv]).astype(np.float32)
    plain = (g > 0.5).astype(np.float32)
    moved = np.abs((lab > 0.5) != (plain > 0.5)) & seen
    print('%s/%s at %.1f: disagree %.1f%% of seen texels, %d texels moved off the normal choice (%.1f%%), flow %.0f'
          % (ka, kb_, mid, 100 * (f[seen] > 0.5).mean(), moved.sum(), 100 * moved.mean(), flow))
    img = np.zeros((R, R), np.uint8)
    img[valid] = (lab * 255).astype(np.uint8)
    filled = valid.copy()
    for _ in range(12):
        dil = cv2.dilate(img, np.ones((3, 3), np.uint8))
        nf = cv2.dilate(filled.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
        new = nf & ~filled
        img[new] = dil[new]; filled = nf
    cv2.imwrite(os.path.join(MD, 'pair_%s_%s.png' % (ka, kb_)), img)
print('pairs written')
