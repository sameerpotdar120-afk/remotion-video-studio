"""Refit the calf outline (rig.REF_SIL_TAB) to the reference's skin/sky edges, with the camera held from rig.setup.

    cd tools/3d && python3 fit_outline.py <reference.png> [--rows=450:1876:75] [--iters=4]

The reference edge on each row is the 50% point of the skin-to-sky change in (blue - red), searched outward from
inside the leg; rows where the thread or the scissors reach the edge are dropped (an edge that jumps more than 25 px
from its neighbours). The model edge is rig.silhouette() of the built mesh (it matched the rendered alpha within 1 px).
Gauss-Newton on the 13 + 13 knot offsets with a finite-difference Jacobian, a little smoothing across knots, then a
full rig.setup() with the new table to check that the camera solve didn't move. Prints the table to paste into rig.py.
"""
from __future__ import annotations

import os
import sys

import numpy as np
from PIL import Image

import rig
import suture
from leg import Leg


def ref_edges(path, rows):
    a = np.asarray(Image.open(path).convert('RGB')).astype(float)
    out = {}
    for y in rows:
        s = a[y - 3:y + 4].mean(0)
        bl = s[:, 2] - s[:, 0]
        mid = bl[400:680].mean()
        sky = 110.0
        thr = mid + 0.5 * (sky - mid)
        # right: first x from 680 outward above thr; left: first x from 400 inward
        r = next((x for x in range(680, a.shape[1]) if bl[x] > thr), np.nan)
        l = next((x for x in range(400, 0, -1) if bl[x] > thr), np.nan)
        # sub-pixel: interpolate the crossing
        if np.isfinite(r):
            r = r - 1 + (thr - bl[r - 1]) / max(bl[r] - bl[r - 1], 1e-6)
        if np.isfinite(l):
            l = l + 1 - (thr - bl[l + 1]) / max(bl[l] - bl[l + 1], 1e-6)
        if os.environ.get('OUTLINE_MEASURE', 'br') == 'g':
            # (Dec 12) the reference's hue turns blue ~5 px before its brightness rises: a thin dark-blue rim inside the
            # edge, so the (blue - red) midpoint sits inside the silhouette. Refine to the 50 % point of green between
            # 25-35 px inside and outside the hue edge (our render's green edge matches the model outline within 1 px)
            g = s[:, 1]
            def gcross(x0, d):
                if not np.isfinite(x0):
                    return np.nan
                x0 = int(round(x0)); W = len(g)
                if not (36 <= x0 < W - 36):
                    return np.nan
                gi = np.median(g[x0 - 35 * d:x0 - 25 * d:d]); go = np.median(g[x0 + 25 * d:x0 + 35 * d:d])
                t, sg = 0.5 * (gi + go), np.sign(go - gi)
                for x in range(x0 - 20 * d, x0 + 25 * d, d):
                    if (g[x] - t) * sg > 0:
                        fr = (t - g[x - d]) / (g[x] - g[x - d]) if g[x] != g[x - d] else 0.5
                        xc = (x - d) + d * fr
                        return xc if abs(xc - x0) <= 15 else np.nan   # thread, steel or shorts nearby
                return np.nan
            r, l = gcross(r, 1), gcross(l, -1)
        out[y] = (l, r)
    # drop rows whose edge jumps from both neighbours (thread, steel or the shorts at the edge)
    ys = sorted(out)
    for side in (0, 1):
        v = np.array([out[y][side] for y in ys])
        for i, y in enumerate(ys):
            nb = [v[j] for j in (i - 1, i + 1) if 0 <= j < len(ys) and np.isfinite(v[j])]
            if not np.isfinite(v[i]) or (nb and min(abs(v[i] - n) for n in nb) > 25):
                lr = list(out[y]); lr[side] = np.nan; out[y] = tuple(lr)
    return out


def model_edges(leg, cam, rows, tab):
    leg.sil_tab = tab
    P = leg.build()['P']
    return rig.silhouette(leg, cam, rows=rows, P=P)


def main():
    opt = dict(a[2:].split('=') for a in sys.argv[2:] if a.startswith('--'))
    r0, r1, st = (int(v) for v in opt.get('rows', '450:1876:75').split(':'))
    rows = tuple(range(r0, r1, st))
    iters = int(opt.get('iters', 4))
    ref = ref_edges(sys.argv[1], rows)
    leg, cam = rig.setup(Leg, suture.plan)
    zk, dl, dr = (np.array(v, float) for v in rig.REF_SIL_TAB)
    x = np.r_[dl, dr]
    n = len(zk)

    def resid(x):
        m = model_edges(leg, cam, rows, (zk, x[:n], x[n:]))
        e = []
        for y in rows:
            for s in (0, 1):
                e.append(ref[y][s] - m[y][s] if np.isfinite(ref[y][s]) and np.isfinite(m[y][s]) else np.nan)
        return np.array(e)

    e = resid(x)
    print('start: mean |err| %.2f px, max %.1f' % (np.nanmean(np.abs(e)), np.nanmax(np.abs(e))))
    ok = np.isfinite(e)
    # left edge: a larger radius moves it LEFT (smaller x); right edge: larger radius moves it right
    for it in range(iters):
        J = np.zeros((len(e), 2 * n))
        h = 0.0005
        for k in range(2 * n):
            xp = x.copy(); xp[k] += h
            J[:, k] = (resid(xp) - e) / h                # d(ref - model)/dx
        Jo, eo = J[ok], e[ok]
        lam = 3e5                                        # smoothness across knots (second difference), per side
        D = np.zeros((2 * (n - 2), 2 * n))
        for s in (0, 1):
            for i in range(n - 2):
                D[s * (n - 2) + i, s * n + i:s * n + i + 3] = (1, -2, 1)
        # minimise |eo - Jo dx|^2 + lam |D (x + dx)|^2  (eo = ref - model; model moves by -Jo dx... sign folded in J)
        A = Jo.T @ Jo + lam * D.T @ D + 1e4 * np.eye(2 * n)
        b = Jo.T @ (-eo) - lam * D.T @ (D @ x)
        dx = np.linalg.solve(A, b)
        x = x + dx
        e = resid(x)
        ok = np.isfinite(e)
        print('iter %d: mean |err| %.2f px, max %.1f' % (it + 1, np.nanmean(np.abs(e)), np.nanmax(np.abs(e))))
    print('rows', rows)
    print('ref  ', [tuple(round(v) if np.isfinite(v) else None for v in ref[y]) for y in rows])
    print('resid', np.round(e.reshape(-1, 2), 1).tolist())
    # check with a full solve
    rig.REF_SIL_TAB = (zk, x[:n], x[n:])
    leg2, cam2 = rig.setup(Leg, suture.plan)
    m2 = rig.silhouette(leg2, cam2, rows=rows)
    e2 = np.array([[ref[y][s] - m2[y][s] for s in (0, 1)] for y in rows])
    print('full re-solve: mean |err| %.2f px, max %.1f' % (np.nanmean(np.abs(e2)), np.nanmax(np.abs(e2))))
    fmt = lambda v: ', '.join('%.5f' % t for t in v)
    print('REF_SIL_TAB = (np.linspace(%.2f, %.2f, %d),\n               np.array([%s]),\n               np.array([%s]))'
          % (zk[0], zk[-1], n, fmt(x[:n]), fmt(x[n:])))


if __name__ == '__main__':
    main()
