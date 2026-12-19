"""Refit leg.rshape (rig.REF_RSHAPE: the calf's ridges right of the cut) through the RENDER's own transfer.

    cd tools/3d && python3 fit_rshape.py <reference.png> <our_render.jpg> [out.npy] [--rows=560:1400:120]
        [--zk=0.21,0.24,...] [--learn_max=1400] [--xmin_low=760]

Learns g(n.l) -> graded lightness from our render (rendered with the CURRENT key and shape), then fits the ridges so
g(n.l) matches the reference's lightness right of the cut (rows 560-1400, x 700 to the edge), keeping the right
silhouette. A bare Lambert key + ambient model misses the fill, bounce, SSS and grade, and called a shape good whose
render put the terminator ~20 px off. Refit after any key change, then fit_outline.py, then render.
Prints the new amplitude table (mm) and per-band lightness: ref / ours / predicted."""
import sys, time, numpy as np
from PIL import Image
from scipy.optimize import least_squares
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rig, leg as L, suture
from scipy import ndimage as nd
ld = lambda p: nd.uniform_filter(np.asarray(Image.open(p).convert('L')).astype(float), 9)
REF = sys.argv[1]
ref = ld(REF); our = ld(sys.argv[2])
lg, cam = rig.setup(L.Leg, suture.plan)
t = np.asarray(rig.sun_travel_cut(cam)); t /= np.linalg.norm(t)
opt = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--'))
sys.argv = [a for a in sys.argv if not a.startswith('--')]
r0_, r1_, rs_ = (int(v) for v in opt.get('rows', '560:1400:120').split(':'))
bands = [(y, y + rs_) for y in range(r0_, r1_ - rs_ + 1, rs_)]
LEARN_MAX = int(opt.get('learn_max', 1400))      # rows below this carry the scissors' shadows: fit them, don't learn g there
XMIN_LOW = int(opt.get('xmin_low', 760))         # and only right of this column below LEARN_MAX
xs = np.arange(700, 960, 10)
zk0 = np.asarray(rig.REF_RSHAPE[0]); dk = np.array([0.40, 0.58, 0.76, 0.94, 1.12, 1.30]); SG = 0.13
zk = np.array([float(v) for v in opt['zk'].split(',')]) if 'zk' in opt else zk0
sil = {}
for b in bands:
    yc = (b[0] + b[1]) // 2; im = np.asarray(Image.open(REF).convert('RGB')).astype(float)[yc]
    sil[b] = np.nonzero((im[:, 0] - im[:, 2]) > 0)[0].max()
xs_b = {b: xs[(xs < sil[b] - 25) & ((b[0] < LEARN_MAX) | (xs >= XMIN_LOW))] for b in bands}
med = lambda img, b, x: np.median(img[b[0]:b[1], x:x + 10])
Yr = {b: np.array([med(ref, b, x) for x in xs_b[b]]) for b in bands}
Yo = {b: np.array([med(our, b, x) for x in xs_b[b]]) for b in bands}


def geometry(lg):
    P = lg.build()['P']; du = np.gradient(P, axis=0); dv = np.gradient(P, axis=1)
    N = np.cross(du, dv); N /= np.linalg.norm(N, axis=-1, keepdims=True)
    ax, ay = lg.axis(P[..., 2]); out = np.stack([P[..., 0] - ax, P[..., 1] - ay, 0 * ax], -1)
    N = np.where((N * out).sum(-1, keepdims=True) < 0, -N, N)
    Pf = P.reshape(-1, 3); Nf = N.reshape(-1, 3); Q = cam.project(Pf)
    return Nf, Q, (Nf * (cam.C - Pf)).sum(-1) > 0


def nl_cols(G, b):
    Nf, Q, vis = G; sel = (Q[:, 1] > b[0]) & (Q[:, 1] < b[1]) & vis
    out = []
    for x in xs_b[b]:
        m = sel & (Q[:, 0] >= x) & (Q[:, 0] < x + 10)
        out.append(np.clip(Nf[m] @ -t, 0, None).mean() if m.any() else np.nan)
    return np.array(out)


G = geometry(lg)
nl0 = np.concatenate([nl_cols(G, b) for b in bands]); yo = np.concatenate([Yo[b] for b in bands])
learn = np.concatenate([np.full(len(xs_b[b]), b[1] <= LEARN_MAX) for b in bands])
ok = np.isfinite(nl0) & learn
coef = np.polyfit(nl0[ok], yo[ok], 3)
g0 = lambda n: np.polyval(coef, np.clip(n, nl0[ok].min(), nl0[ok].max()))
# per band: yo = a_b g0(n) + c_b (the render's albedo, AO, fill and blur per row, which the shape doesn't change)
AB = {}
for b in bands:
    n_b = nl_cols(G, b); o = np.isfinite(n_b)
    AB[b] = np.linalg.lstsq(np.c_[g0(n_b[o]), np.ones(o.sum())], Yo[b][o], rcond=None)[0] if o.sum() > 3 else (1.0, 0.0)
gb = lambda n, b: AB[b][0] * g0(n) + AB[b][1]
fitted = np.concatenate([gb(nl_cols(G, b), b) for b in bands])
print('transfer fit rms global %.2f, per band %.2f (grey levels), n.l range %.3f..%.3f'
      % (np.sqrt(np.mean((g0(nl0[ok]) - yo[ok]) ** 2)), np.sqrt(np.nanmean((fitted - yo) ** 2)), nl0[ok].min(), nl0[ok].max()))
yr = np.concatenate([Yr[b] for b in bands])
print('start: ours-ref rms %.2f, model-ref rms %.2f' % (np.sqrt(np.nanmean((yo - yr) ** 2)), np.sqrt(np.nanmean((fitted - yr) ** 2))), flush=True)


def f(q):
    lg.rshape = (zk, dk, q.reshape(len(zk), len(dk)), SG)
    G = geometry(lg); res = []
    for b in bands:
        r = (gb(nl_cols(G, b), b) - Yr[b]) / 10.0
        res.append(np.nan_to_num(r))
        Nf, Q, vis = G; yc = (b[0] + b[1]) / 2; s2 = (np.abs(Q[:, 1] - yc) < 3) & vis
        res.append(np.array([(Q[s2, 0].max() - sil[b]) * 0.05]))
    return np.r_[np.concatenate(res), (q - q0) * 200]


A0 = np.array([[np.interp(z, zk0, rig.REF_RSHAPE[2][:, k]) for k in range(len(dk))] for z in zk])
q0 = A0.ravel().copy()
sol = least_squares(f, q0, diff_step=0.05, x_scale=0.001, max_nfev=40, verbose=1)
A = sol.x.reshape(len(zk), len(dk))
lg.rshape = (zk, dk, A, SG); G = geometry(lg)
fin = np.concatenate([gb(nl_cols(G, b), b) for b in bands])
print('final: model-ref rms %.2f' % np.sqrt(np.nanmean((fin - yr) ** 2)))
print('zk', zk.tolist()); print('A (mm):'); print(np.round(A * 1000, 3))
if len(sys.argv) > 3:
    np.save(sys.argv[3], A)
for b in bands:
    print(b, 'ref ', ' '.join('%3d' % v for v in Yr[b][::2]))
    print(b, 'ours', ' '.join('%3d' % v for v in Yo[b][::2]))
    print(b, 'new ', ' '.join('%3d' % v for v in gb(nl_cols(G, b), b)[::2]))
