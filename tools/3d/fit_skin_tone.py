"""Fit a broad skin-tone map (erythema, sallow and pale patches) to a reference frame, in the skin's UV space.

Run (system python3, needs PIL):
    python3 tools/3d/fit_skin_tone.py <reference.png> <our_graded.jpg> [--update] [--only=tone|speck|detail|flake]
(count specks on a full-resolution render: upscaled half-res blurs them away)

It compares smoothed colour, pixel by pixel on clean skin only (no thread, steel, cut or cast shadows, in either
image), turns the ratio into an albedo multiplier per channel (through post.GRADE's power, so the graded result moves
by the measured ratio), projects every pixel onto the leg through the scene's camera, and writes the multiplier as a
low-resolution UV texture, out/3d_cache/skin_ery.png (value/128 = multiplier). scene_v2 multiplies the skin's base
colour by it. It also writes skin_speck.png: the ratio of dark-speck density (reference / ours) per ~1 cm, which
scene_v2 uses to thin the pigment layer and the fine albedo detail where the reference's skin is clean. With --update the new correction multiplies the existing map (one more round after a render with it).

What it can and can't do: it moves colour at the scale of a few mm and up (blood under the skin, sallow and pale
patches, the redder rims). Lightness is limited to +-15% and smoothed wider, so it nudges shading without painting
the reference's light onto the skin. Fine detail (pores, specks, hairs) stays procedural (skin_maps.py).
"""
from __future__ import annotations

import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import post  # noqa: E402
import rig  # noqa: E402
import suture  # noqa: E402
from leg import Leg  # noqa: E402

CACHE = os.environ.get('SKIN_MAPS', os.path.join(HERE, '..', '..', 'out', '3d_cache'))
NU, NV = 96, 128                       # UV texels (~2 mm each)
SIG_C, SIG_L = 20.0, 50.0              # image-space smoothing (px) for colour and for lightness
# a finer residual tone pass (Dec 12): the 2 mm / 50 px fit can't hold the reference's sharp pale-to-tan edge left of
# the cut or the bright strip before it. TONE_FINE=1 fits 4x finer texels with 10 px smoothing into skin_ery_fine.png,
# a multiplier on top of skin_ery (fit it from a render that already has skin_ery, without --update the first time)
TONE_FINE = os.environ.get('TONE_FINE', '0') == '1'
if TONE_FINE:
    NU, NV = 384, 512
    SIG_C = SIG_L = float(os.environ.get('TONE_FINE_SIG', 10.0))
LUM_LO, LUM_HI = (0.80, 1.20) if TONE_FINE else (0.85, 1.15)
STEP = 2 if TONE_FINE else 4           # sample every STEP px


def lin(a):
    return (np.clip(a, 0, 255) / 255.0) ** 2.2


def masked_blur(img, m, sig):
    w = ndi.gaussian_filter(m.astype(float), sig)
    out = np.stack([ndi.gaussian_filter(img[..., c] * m, sig) for c in range(img.shape[-1])], -1)
    return out / np.maximum(w, 1e-6)[..., None], w


def clean_skin(a):
    """Skin pixels that are not thread, steel, the cut, or a cast shadow (a pixel well below its local median)."""
    # Dec 14: SKIN_RB_MIN / SKIN_L_MIN (default 6 / 15, were 15 / 40) let the fit reach the dark shaded skin at the top right, which it
    # never measured: ours read a neutral (43,35,33) there against the reference's warm (47,30,18)
    skin = (a[..., 0] - a[..., 2] > float(os.environ.get('SKIN_RB_MIN', 6))) & (a.mean(2) > float(os.environ.get('SKIN_L_MIN', 15)))
    L = a.mean(2)
    med = ndi.median_filter(L, size=31)
    shadow = L < 0.85 * med
    cut = ndi.binary_dilation(a[..., 1] < 45, iterations=25)
    # SKIN_CUT_XMAX (Dec 14): the dark-green test meant for the cut also dropped the shaded skin under the shorts
    # (x 800-900, y 40-200, G 26-36), so that patch was never fitted; there is no cut right of this x
    if os.environ.get('SKIN_CUT_XMAX', '760'):
        cut[:, int(float(os.environ.get('SKIN_CUT_XMAX', '760')) * a.shape[1] / 1080):] = False
    # SKIN_INFLAM_RG (Dec 15, frames 11 s on): the healing swell is modelled (leg LEG_SWELL, scene INFLAM), so its red
    # must not be baked into the skin tone, where it would carry into every later frame: drop pixels with R - G above
    # this (the red lobes read ~95, plain skin ~55), dilated SKIN_INFLAM_DIL px. '' = off
    if os.environ.get('SKIN_INFLAM_RG'):
        red = a[..., 0].astype(float) - a[..., 1] > float(os.environ['SKIN_INFLAM_RG'])
        cut |= ndi.binary_dilation(red, iterations=int(float(os.environ.get('SKIN_INFLAM_DIL', 20)) * a.shape[1] / 1080))
    # SKIN_FILL_GB (Dec 15, frames 15 s on): likewise the yellow healing fill (leg LEG_FILL, scene FILL_COL): drop pixels
    # with G - B above this (the fill reads ~120, skin ~20-45), dilated SKIN_INFLAM_DIL px. '' = off
    if os.environ.get('SKIN_FILL_GB'):
        yel = a[..., 1].astype(float) - a[..., 2] > float(os.environ['SKIN_FILL_GB'])
        cut |= ndi.binary_dilation(yel, iterations=int(float(os.environ.get('SKIN_INFLAM_DIL', 20)) * a.shape[1] / 1080))
    return skin & ~shadow & ~cut


def speck_density(a, m, cell=100):
    """Dark specks (2-40 px blobs 12% below the local median) per 1e4 clean-skin px, on a cell grid, upsampled."""
    L = a.mean(2)
    sp = (L < 0.88 * ndi.median_filter(L, size=15)) & m
    lab, n = ndi.label(sp)
    sizes = ndi.sum(sp, lab, range(1, n + 1))
    ok = np.r_[False, (sizes >= 2) & (sizes <= 40)]
    com = np.array(ndi.center_of_mass(sp, lab, range(1, n + 1))) if n else np.zeros((0, 2))
    cy, cx = com[:, 0], com[:, 1]
    H, W = L.shape
    gh, gw = H // cell + 1, W // cell + 1
    cnt = np.zeros((gh, gw)); area = np.zeros((gh, gw))
    for k in np.nonzero(ok)[0]:
        cnt[int(cy[k - 1]) // cell, int(cx[k - 1]) // cell] += 1
    np.add.at(area, (np.arange(H)[:, None] // cell * np.ones((1, W), int), np.arange(W)[None, :] // cell), m)
    dens = cnt / np.maximum(area, 1) * 1e4
    return np.kron(dens, np.ones((cell, cell)))[:H, :W], np.kron(area, np.ones((cell, cell)))[:H, :W]


def detail_amp(a, m, lo=1.0, hi=6.0, sig=35.0, clipv=0.08):
    """Local amplitude of skin texture: mean |band-pass| of log lightness (scales lo..hi px, the pores, flakes and
    skin lines at this distance), clipped so a speck or a hair counts like texture, not like a spike; masked blur."""
    L = np.log(a.mean(2) + 4.0)
    dog = ndi.gaussian_filter(L, lo) - ndi.gaussian_filter(L, hi)
    v = np.minimum(np.abs(dog), clipv)
    amp, w = masked_blur(v[..., None], m, sig)
    return amp[..., 0], w


def big_pale_density(a, m, cell=60, thr=0.06, smin=8, smax=80):
    """Big pale flakes (8-80 px blobs more than 6% above the 15-px local median) per 1e4 skin px, cell grid."""
    L = a.mean(2)
    f = (L > (1 + thr) * ndi.median_filter(L, size=15)) & m
    lab, n = ndi.label(f)
    H, W = L.shape
    cnt = np.zeros((H // cell + 1, W // cell + 1)); area = np.zeros_like(cnt)
    if n:
        idx = np.arange(1, n + 1)
        size = ndi.sum(f, lab, idx)
        com = np.array(ndi.center_of_mass(f, lab, idx))
        for k in np.nonzero((size >= smin) & (size <= smax))[0]:
            cnt[int(com[k, 0]) // cell, int(com[k, 1]) // cell] += 1
    np.add.at(area, (np.arange(H)[:, None] // cell * np.ones((1, W), int), np.arange(W)[None, :] // cell), m)
    dens = ndi.uniform_filter(cnt, 3) / np.maximum(ndi.uniform_filter(area, 3), 1) * 1e4
    return np.kron(dens, np.ones((cell, cell)))[:H, :W], np.kron(ndi.uniform_filter(area, 3), np.ones((cell, cell)))[:H, :W]


def splat(leg, cam, meta, xs, ys, vals, eps=0.5):
    P = cam.skin_point(leg, xs.astype(float), ys.astype(float))
    good = ~np.isnan(P).any(1)
    P, vv = P[good], vals[good]
    ax, ay = leg.axis(P[:, 2])
    th = np.arctan2(P[:, 1] - ay, P[:, 0] - ax)
    th = meta['TH0'] + np.mod(th - meta['TH0'], 2 * np.pi)
    u = (th - meta['TH0']) * leg.radius(th, P[:, 2]) / meta['U_SPAN']
    v = (P[:, 2] - meta['V0']) / meta['V_SPAN']
    iu = np.clip((u * NU).astype(int), 0, NU - 1); iv = np.clip((v * NV).astype(int), 0, NV - 1)
    acc = np.zeros((NV, NU, vv.shape[1])); cnt = np.zeros((NV, NU))
    np.add.at(acc, (iv, iu), vv); np.add.at(cnt, (iv, iu), 1.0)
    sm = np.stack([ndi.gaussian_filter(acc[..., c], 1.5) for c in range(vv.shape[1])], -1)
    cw = ndi.gaussian_filter(cnt, 1.5)
    return (sm + eps) / (cw + eps)[..., None], cnt, cw


def save_map(M, name, update, lo=0.1):
    out = os.path.join(CACHE, name)
    if update and os.path.exists(out):
        old = np.asarray(Image.open(out).convert('RGB')).astype(float)[::-1] / 128.0
        M = old * M
    M = np.clip(M, lo, 1.95)
    if M.shape[-1] == 1:
        M = np.repeat(M, 3, -1)
    Image.fromarray((M[::-1] * 128 + 0.5).astype(np.uint8)).save(out)       # texture v runs bottom-up
    print('wrote', out)
    return M


def main():
    ref_p, our_p = sys.argv[1], sys.argv[2]
    update = '--update' in sys.argv
    only = next((v.split('=', 1)[1] for v in sys.argv if v.startswith('--only=')), '')   # 'tone' or 'speck'
    R = np.asarray(Image.open(ref_p).convert('RGB')).astype(float)
    H, W = R.shape[:2]
    O = np.asarray(Image.open(our_p).convert('RGB').resize((W, H), Image.LANCZOS)).astype(float)
    m = clean_skin(R) & clean_skin(O)
    # (the top 300 rows were left out while the knee and shorts were unmatched; the skin test already drops the dark
    # shorts, and leaving the rows out left the top-left 5-8 dE off, too dark and too yellow: fit from row ERY_TOP)
    m[:int(os.environ.get('ERY_TOP', 60))] = False
    m = ndi.binary_erosion(m, iterations=2)
    Rl, Ol = lin(R), lin(O)
    rb, w = masked_blur(Rl, m, SIG_C); ob, _ = masked_blur(Ol, m, SIG_C)
    p = np.array([(tuple(post.GRADE[k]) + (1.0,))[2] for k in 'rgb'])
    k = np.clip(rb / np.maximum(ob, 1e-5), 0.3, 3.0) ** (1.0 / p)            # albedo multiplier per channel
    lum = k @ np.array([0.30, 0.59, 0.11])
    chroma = k / lum[..., None]
    lumb, _ = masked_blur(lum[..., None], m & (w > 0.3), SIG_L)
    k = chroma * np.clip(lumb, LUM_LO, LUM_HI)
    ok = m & (w > 0.3)
    ys, xs = np.nonzero(ok[::STEP, ::STEP]); ys *= STEP; xs *= STEP
    print('samples', len(xs))

    leg, cam = rig.setup(Leg, suture.plan)
    meta = __import__('json').load(open(os.path.join(CACHE, 'skin_meta.json')))
    M, cnt, cw = splat(leg, cam, meta, xs, ys, k[ys, xs])
    print('texels measured', int((cnt > 0).sum()), 'of', NU * NV,
          '| multiplier r %.2f-%.2f g %.2f-%.2f b %.2f-%.2f' % tuple(
              v for c in range(3) for v in np.percentile(M[..., c][cw > 0.5], [5, 95])))
    if only == 'flake':
        # big pale dry flakes: the reference has them crowded left of the cut and here and there low left; ours had none.
        # First round (no zone map yet, or no --update): zone = reference density / its 95th percentile. Later rounds
        # (--update, on a render made with the zone): ratio reference / ours multiplies the zone
        def plain(a):
            return (a[..., 0] - a[..., 2] > 15) & (a.mean(2) > 40) & ~ndi.binary_dilation(a[..., 1] < 45, iterations=25)
        mf = plain(R) & plain(O); mf[:300] = False; mf[:, :40] = False
        dr, ar = big_pale_density(R, mf)
        if update and os.path.exists(os.path.join(CACHE, 'skin_flakez.png')):
            do, _ = big_pale_density(O, mf)
            val = np.clip((dr + 1.0) / (do + 1.0), 0.1, 1.9)
        else:
            update = False
            val = np.clip(dr / max(np.percentile(dr[mf & (ar > 1500)], 95), 1e-3), 0.0, 1.5)
        okf = mf & (ar > 1500)
        ys4, xs4 = np.nonzero(okf[::STEP, ::STEP]); ys4 *= STEP; xs4 *= STEP
        F, cnt4, cw4 = splat(leg, cam, meta, xs4, ys4, val[ys4, xs4][:, None], eps=0.02)
        _, (iy, ix) = ndi.distance_transform_edt(cw4 <= 0.5, return_indices=True)
        F = F[iy, ix]
        print('flake zone p5-p50-p95 %.2f %.2f %.2f' % tuple(np.percentile(F[..., 0], [5, 50, 95])))
        save_map(F, 'skin_flakez.png', update, lo=0.0)
        return
    if only == 'papule':
        # (Dec 14) sparse raised papules (papules.py): small bright blobs (3-25 px, 10 % above the 15 px median) per
        # 1e4 skin px. First round (no skin_papz.png or no --update): zone = (reference - ours) / reference p95, where
        # the reference has MORE than ours; later rounds (--update, on a render made with the zone): ratio ref / ours
        def small_bright(a, m, cell=60):
            L = a.mean(2)
            f = (L > 1.10 * ndi.median_filter(L, size=15)) & m
            lab, n = ndi.label(f)
            H, W = L.shape
            cnt = np.zeros((H // cell + 1, W // cell + 1)); area = np.zeros_like(cnt)
            if n:
                idx = np.arange(1, n + 1)
                size = ndi.sum(f, lab, idx); com = np.array(ndi.center_of_mass(f, lab, idx))
                for kk in np.nonzero((size >= 3) & (size <= 25))[0]:
                    cnt[int(com[kk, 0]) // cell, int(com[kk, 1]) // cell] += 1
            np.add.at(area, (np.arange(H)[:, None] // cell * np.ones((1, W), int), np.arange(W)[None, :] // cell), m)
            dens = ndi.uniform_filter(cnt, 3) / np.maximum(ndi.uniform_filter(area, 3), 1) * 1e4
            return np.kron(dens, np.ones((cell, cell)))[:H, :W], np.kron(ndi.uniform_filter(area, 3), np.ones((cell, cell)))[:H, :W]

        def plain(a):
            return (a[..., 0] - a[..., 2] > 30) & (a.mean(2) > 60) & ~ndi.binary_dilation(a[..., 1] < 45, iterations=25)
        mp = plain(R) & plain(O); mp[:200] = False
        dr, ar = small_bright(R, mp); do, _ = small_bright(O, mp)
        if update and os.path.exists(os.path.join(CACHE, 'skin_papz.png')):
            val = np.clip((dr + 1.0) / (do + 1.0), float(os.environ.get('PAPZ_LO', 0.3)), 1.9)
        else:
            update = False
            val = np.clip((dr - do) / max(np.percentile(dr[mp & (ar > 1500)], 95), 1e-3), 0.0, 1.5)
        okp = mp & (ar > 1500)
        ys4, xs4 = np.nonzero(okp[::STEP, ::STEP]); ys4 *= STEP; xs4 *= STEP
        F, cnt4, cw4 = splat(leg, cam, meta, xs4, ys4, val[ys4, xs4][:, None], eps=0.02)
        _, (iy, ix) = ndi.distance_transform_edt(cw4 <= 0.5, return_indices=True)
        F = F[iy, ix]
        print('papule zone p5-p50-p95 %.2f %.2f %.2f' % tuple(np.percentile(F[..., 0], [5, 50, 95])))
        save_map(F, 'skin_papz.png', update, lo=0.0)
        return
    if only == 'orient':
        # (Dec 12) direction of the fine texture as well as its amount. Two renders with the same skin_detail: ours
        # (our_p) with the isotropic relief off, and one (--iso=<jpg>) with it at a uniform zone --isoz=Z0. Their
        # difference gives the iso layer's d/dx and d/dy energy per unit zone^2; ours alone gives the streaky layers'.
        # Per region solve  a*H + b*I = reference  for (x, y) energies: a scales skin_detail (by sqrt a, --update
        # style), b = zone^2 of skin_isoz.png. The 1 px band: there the reference is 0.6-1.2 beside the cut and at the
        # far left, 2-3.4 in the dry band and far right, ours 1.5-4 everywhere (orimap.py)
        iso_p = next(v.split('=', 1)[1] for v in sys.argv if v.startswith('--iso='))
        z0 = float(next((v.split('=', 1)[1] for v in sys.argv if v.startswith('--isoz=')), '1'))   # the uniform ISO_Z of the --iso render
        I2 = np.asarray(Image.open(iso_p).convert('RGB').resize((W, H), Image.LANCZOS)).astype(float)
        md = m & clean_skin(I2); md[:, :40] = False
        md = ndi.binary_erosion(md, iterations=2)
        def dir_energy(a, s=float(os.environ.get('ORIENT_BAND', 1.0)), clipg=0.04):
            Lg = np.log(a.mean(2) + 4.0)
            d = ndi.gaussian_filter(Lg, s) - ndi.gaussian_filter(Lg, 2 * s)
            gx = np.clip(ndi.gaussian_filter1d(d, s, axis=1, order=1), -clipg, clipg)
            gy = np.clip(ndi.gaussian_filter1d(d, s, axis=0, order=1), -clipg, clipg)
            e, w_ = masked_blur(np.stack([gx ** 2, gy ** 2], -1), md, 35.0)
            return e, w_
        er, wr = dir_energy(R); e1, _ = dir_energy(O); e2, _ = dir_energy(I2)
        Hx, Hy = e1[..., 0], e1[..., 1]
        eps = 1e-3 * np.median(Hx[md])
        Ix = np.maximum(e2[..., 0] - Hx, eps) / z0 ** 2; Iy = np.maximum(e2[..., 1] - Hy, eps) / z0 ** 2
        Rx, Ry = er[..., 0], er[..., 1]
        det_ = Hx * Iy - Hy * Ix
        a = (Rx * Iy - Ry * Ix) / np.where(np.abs(det_) > 1e-12, det_, 1e-12)
        b = (Hx * Ry - Hy * Rx) / np.where(np.abs(det_) > 1e-12, det_, 1e-12)
        # the non-negative corner solutions where the plain solve leaves the quadrant (least squares on the one layer)
        a_only = (Hx * Rx + Hy * Ry) / (Hx ** 2 + Hy ** 2)
        b_only = np.maximum((Ix * Rx + Iy * Ry) / (Ix ** 2 + Iy ** 2), 0)
        bad = (a < 0) | (b < 0)
        a = np.where(bad, np.where(b < 0, a_only, 0.0), a); b = np.where(bad, np.where(b < 0, 0.0, b_only), b)
        okd = md & (wr > 0.3)
        print('reference y/x p10-50-90 %.2f %.2f %.2f | ours %.2f %.2f %.2f | iso layer %.2f %.2f %.2f' % (
            *np.percentile((Ry / Rx)[okd], [10, 50, 90]), *np.percentile((Hy / Hx)[okd], [10, 50, 90]),
            *np.percentile((Iy / Ix)[okd], [10, 50, 90])))
        ys3, xs3 = np.nonzero(okd[::STEP, ::STEP]); ys3 *= STEP; xs3 *= STEP
        # ORIENT_ZONE (Dec 13): which layer the --iso render switched on. 'iso' (default): skin_isoh relief at ISO_Z,
        # stored as zone = ISO_Z / ISO_K in skin_isoz.png. 'crumb': crumb.py's albedo mottle at CRUMB_Z = --isoz, stored
        # as the CRUMB_Z itself in skin_crumbz.png (byte / 128, up to 1.9)
        ozone = os.environ.get('ORIENT_ZONE', 'iso')
        zdiv, bmax = (1.0, 3.6) if ozone == 'crumb' else (float(os.environ.get('ISO_K', 8.0)), 230.0)
        vals = np.c_[np.sqrt(np.clip(a[ys3, xs3], 0.04, 3.6)), np.sqrt(np.clip(b[ys3, xs3], 0.0, bmax)) / zdiv]   # zone x ISO_K = the ISO_Z it stands for
        D, cnt3, cw3 = splat(leg, cam, meta, xs3, ys3, vals, eps=0.02)
        _, (iy, ix) = ndi.distance_transform_edt(cw3 <= 0.5, return_indices=True)
        D = D[iy, ix]
        print('detail scale p5-50-95 %.2f %.2f %.2f | iso zone p5-50-95 %.2f %.2f %.2f' % (
            *np.percentile(D[..., 0][cw3 > 0.5], [5, 50, 95]), *np.percentile(D[..., 1][cw3 > 0.5], [5, 50, 95])))
        if os.environ.get('ORIENT_DETAIL', '1') == '1':
            save_map(D[..., :1], 'skin_detail.png', True)
        save_map(D[..., 1:], 'skin_crumbz.png' if ozone == 'crumb' else 'skin_isoz.png', False, lo=0.0)
        return
    if only == 'detail':
        # texture amplitude: the reference is nearly smooth at the far left and has strong flakes left of the cut;
        # ours was even. Ratio of local band-pass amplitude (ref / ours) -> skin_detail.png, which scales the relief
        # and the albedo detail in scene_v2
        md = m.copy(); md[:, :40] = False
        ar, wr = detail_amp(R, md); ao, _ = detail_amp(O, md)
        ratio = np.clip(ar / np.maximum(ao, 1e-4), 0.15, 1.9)
        okd = md & (wr > 0.3)
        ys3, xs3 = np.nonzero(okd[::STEP, ::STEP]); ys3 *= STEP; xs3 *= STEP
        D, cnt3, cw3 = splat(leg, cam, meta, xs3, ys3, ratio[ys3, xs3][:, None])
        print('detail ratio p5-p50-p95 %.2f %.2f %.2f' % tuple(np.percentile(D[..., 0][cw3 > 0.5], [5, 50, 95])))
        _, (iy, ix) = ndi.distance_transform_edt(cw3 <= 0.5, return_indices=True)
        D = D[iy, ix]
        save_map(D, 'skin_detail.png', update)
        return
    if only != 'speck':
        save_map(M, 'skin_ery_fine.png' if TONE_FINE else 'skin_ery.png', update)
    if only == 'tone':
        return
    # speck density: the reference's skin is clean above and left of the cut, stubbly low right; ours was even
    def plain_skin(a):
        return (a[..., 0] - a[..., 2] > 15) & (a.mean(2) > 40) & ~ndi.binary_dilation(a[..., 1] < 45, iterations=25)
    ms = plain_skin(R) & plain_skin(O); ms[:300] = False       # (not the tone mask: that one drops dark pixels)
    dr, ar = speck_density(R, ms); do, _ = speck_density(O, ms)
    ratio = np.clip((dr + 0.5) / (do + 0.5), 0.1, 1.9)
    okc = ms & (ar > 2000)
    ys2, xs2 = np.nonzero(okc[::STEP, ::STEP]); ys2 *= STEP; xs2 *= STEP
    S_, cnt2, cw2 = splat(leg, cam, meta, xs2, ys2, ratio[ys2, xs2][:, None])
    print('speck ratio p5-p95 %.2f-%.2f' % tuple(np.percentile(S_[..., 0][cw2 > 0.5], [5, 95])))
    # texels it could not measure (the top 300 rows are left out: shorts shadow, heavy blur) took 1.0, full specks,
    # so the top of the leg kept every speck where the reference is clean: give them their nearest measured value
    if '--no-fill' not in sys.argv:
        _, (iy, ix) = ndi.distance_transform_edt(cw2 <= 0.5, return_indices=True)
        S_ = S_[iy, ix]
        print('speck: filled', int((cw2 <= 0.5).sum()), 'unmeasured texels from their nearest measured one')
    save_map(S_, 'skin_speck.png', update)


if __name__ == '__main__':
    main()
