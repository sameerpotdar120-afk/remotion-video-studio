"""Skin texture maps for the calf, built at physical scale (metres) so they read as real skin, not glass.

A smooth noise bump reads as glass at this distance: most procedural detail is smaller than a pixel and averages
out. What the reference shows (and what real lower-leg skin has) is structure at 0.1-3 mm, so each layer below is
generated at its real size on a texel of 0.07 mm (finer than a pixel of the full-resolution render, ~0.1 mm):

relief (height, metres)
- skin-line network: the dermatoglyphic furrows of non-glabrous skin, a rhomboid cell pattern, cells ~0.75 mm,
  furrows ~40 um deep (aged/dry leg skin is in the 30-70 um range), cell plateaus slightly domed
- follicles on a blue-noise layout, ~1.4 mm apart (~50 / cm^2, lower leg): a small pit each; about a third sit on a
  raised papule 0.25-0.5 mm across, 30-90 um high (the bumps that catch a grazing light)
- orange-peel unevenness 0.5-2 mm (~20 um) and broad undulation 3-10 mm (~60 um), band-limited noise
colour (albedo multiplier around 1)
- melanin patches 1-5 cm, haemoglobin (redness) patches 0.5-3 cm, mottling 1-4 mm
- follicle specks: the hair shaft seen through/at the skin (dark core ~0.07 mm) with a faint grey-blue halo, and
  stubble ends on most of them
- a few freckles / small naevi, furrow cavities a touch darker, dry-skin scale patches a touch lighter
roughness
- furrows and dry scale duller, sebum patches glossier, follicle openings duller

Writes 16-bit height, 8-bit albedo multiplier (value / ALB_SCALE) and 8-bit roughness PNGs plus the follicle list
(th, z) so the hair grows from the same follicles. Pure numpy/scipy/PIL (system python3); deterministic per seed.

UV convention (scene_v2 assigns it): u = (th - TH0) * R(th, z) in metres around the leg, v = z.
"""
from __future__ import annotations

import json
import os
import sys
import time

import numpy as np
from scipy.spatial import cKDTree

TEXEL = 0.00007
TH0, U_SPAN = -3.55, 0.186          # th from TH0, arc length span (m): covers the visible side with margin
V0, V_SPAN = 0.19, 0.25             # z range
# (Dec 19) SM_TEXEL / SM_TH0 / SM_U_SPAN / SM_V0 / SM_V_SPAN: wide shots (26-30 s) see the whole lower leg, ankle to
# knee and round the back; outside the default span the maps clamp into streaks. There a pixel is ~0.25 mm of skin,
# so a coarser texel keeps the maps a sane size
TEXEL = float(os.environ.get('SM_TEXEL', TEXEL))
TH0 = float(os.environ.get('SM_TH0', TH0)); U_SPAN = float(os.environ.get('SM_U_SPAN', U_SPAN))
V0 = float(os.environ.get('SM_V0', V0)); V_SPAN = float(os.environ.get('SM_V_SPAN', V_SPAN))
ALB_SCALE = 1.3                     # albedo multiplier stored as value / ALB_SCALE
H_RANGE = 0.00060                   # height stored over [-H_RANGE/2, +H_RANGE/2]
# Lesson from the 5.6 s frame (Dec 11): at this distance the reference's skin is nearly FLAT; its detail is colour
# (stubble dashes, mottling stretched round the leg), not relief. 1-3 mm bumps under a grazing key read as orange peel
# or stucco, and sharpening makes it worse. BUMPS scales the coarse relief (orange peel, domes, papules).
BUMPS = float(os.environ.get('SM_BUMPS', 0.22))
STUBBLE = float(os.environ.get('SM_STUBBLE', 0.9))   # share of follicles with a stubble dash lying on the skin
STREAK = float(os.environ.get('SM_STREAK', 1.5))     # strength of the mottling stretched round the leg
STREAK_DARK = float(os.environ.get('SM_STREAK_DARK', 1.0))   # dark lobes of the albedo streaks, relative
PALE_TINT = tuple(float(v) for v in os.environ.get('SM_PALE_TINT', '1.04,1.08').split(','))  # g, b gain of pale lobes
DARK_TINT = tuple(float(v) for v in os.environ.get('SM_DARK_TINT', '1.04,1.08').split(','))  # g, b loss of dark lobes
TAN_COUPLE = float(os.environ.get('SM_TAN_COUPLE', 0.0))   # colour rotation by local lightness (0 = off)
TAN_MID = float(os.environ.get('SM_TAN_MID', 0.0))      # the same rotation on the 0.4-2 mm band only (0 = off)
TAN_VEC = tuple(float(v) for v in os.environ.get('SM_TAN_VEC', '-0.4,0,1.2').split(','))
PALE_TINT_F = PALE_TINT if 'SM_PALE_TINT' in os.environ else (1.05, 1.10)          # (the small flakes' old default)
LEAN_MU = float(os.environ.get('SM_LEAN', 1.571))     # stubble direction from straight down (rad): pi/2 = round the leg
LEAN_SD = float(os.environ.get('SM_LEAN_SD', 0.40))
# dashes: the reference's are ~5 px (0.5 mm) long, 1-2 px wide; 0.34 x 0.05 mm vanished at 1x (c1, Dec 11)
DASH_L = float(os.environ.get('SM_DASH_L', 0.00033))
DASH_W = float(os.environ.get('SM_DASH_W', 0.00009))
UND_ANISO = float(os.environ.get('SM_UND_ANISO', 2.0))   # broad undulation: >1 stretches it round the leg
UND_K = float(os.environ.get('SM_UND_K', 0.4))
PIG_BLOB = float(os.environ.get('SM_PIG_BLOB', 0.6))  # strength of the round pigment spots (1.0 read as dirt at 2x)


def band_noise(shape, lo_m, hi_m, rng, aniso=1.0):
    """Gaussian noise band-limited to wavelengths between lo_m and hi_m (metres), unit std."""
    n0, n1 = shape
    f0 = np.fft.fftfreq(n0, TEXEL)[:, None]
    f1 = np.fft.rfftfreq(n1, TEXEL)[None, :] * aniso
    f = np.sqrt(f0 ** 2 + f1 ** 2)
    lo_f, hi_f = 1.0 / hi_m, 1.0 / lo_m
    w = np.exp(-0.5 * (np.log(np.maximum(f, 1e-9) / np.sqrt(lo_f * hi_f)) / (0.5 * np.log(hi_f / lo_f) + 1e-9)) ** 2)
    w[0, 0] = 0
    x = np.fft.irfft2(np.fft.rfft2(rng.standard_normal(shape).astype(np.float32)) * w, s=shape)
    return (x / (x.std() + 1e-12)).astype(np.float32)


def jittered(spacing, rng, jitter=0.45, aniso=(1.0, 1.0), angle=0.0):
    """Blue-noise-ish points over the map (metres, (u, v)), optionally on a rotated, stretched lattice."""
    su, sv = spacing * aniso[0], spacing * aniso[1]
    span = np.hypot(U_SPAN, V_SPAN) * 1.1
    gu, gv = np.meshgrid(np.arange(-span / 2, span / 2, su), np.arange(-span / 2, span / 2, sv))
    gu = gu + rng.uniform(-jitter, jitter, gu.shape) * su
    gv = gv + rng.uniform(-jitter, jitter, gv.shape) * sv
    ca, sa = np.cos(angle), np.sin(angle)
    u = ca * gu.ravel() - sa * gv.ravel() + U_SPAN / 2
    v = sa * gu.ravel() + ca * gv.ravel() + V_SPAN / 2
    k = (u > -0.002) & (u < U_SPAN + 0.002) & (v > -0.002) & (v < V_SPAN + 0.002)
    return np.c_[u[k], v[k]]


def build(out_dir, seed=11, verbose=True):
    t0 = time.time()
    rng = np.random.default_rng(seed)
    nu, nv = int(round(U_SPAN / TEXEL)), int(round(V_SPAN / TEXEL))
    shape = (nv, nu)                                   # rows = v (z), cols = u
    uu = (np.arange(nu) + 0.5) * TEXEL
    vv = (np.arange(nv) + 0.5) * TEXEL
    log = (lambda *a: print('  skin_maps', *a, '%.0fs' % (time.time() - t0), flush=True)) if verbose else (lambda *a: 0)
    log('grid', nu, 'x', nv)

    H = np.zeros(shape, np.float32)                    # metres
    ALB = np.ones(shape + (3,), np.float32)
    RGH = np.full(shape, 0.50, np.float32)
    U, V = np.meshgrid(uu.astype(np.float32), vv.astype(np.float32))
    Q = np.c_[U.ravel(), V.ravel()]

    # ---- skin-line network: rhomboid cells (lattice rotated ~25 deg, stretched 1.5 : 1), furrows at the cell edges
    ang = np.radians(25.0)
    pts = jittered(0.00075, rng, 0.40, aniso=(1.0, 0.68), angle=ang)
    ca, sa = np.cos(-ang), np.sin(-ang)
    def to_cell_space(P):                              # undo the stretch so cells become round for the distance test
        x = ca * P[:, 0] - sa * P[:, 1]; y = sa * P[:, 0] + ca * P[:, 1]
        return np.c_[x, y / 0.68]
    tree = cKDTree(to_cell_space(pts))
    d, _ = tree.query(to_cell_space(Q), k=2, workers=-1)
    edge = (0.5 * (d[:, 1] - d[:, 0])).reshape(shape).astype(np.float32)   # ~ distance to the nearest cell wall
    cellr = d[:, 0].reshape(shape).astype(np.float32)
    depth = 0.000009 * (1.0 + 0.35 * band_noise(shape, 0.002, 0.02, rng))  # shallow: the reference shows bumps, not a rhomboid net
    furrow = np.exp(-(edge / 0.000080) ** 2)        # soft walls: steep narrow furrows glint like glass
    H += -depth * furrow + 0.000006 * np.exp(-(cellr / 0.00035) ** 2)   # smooth cell crown (a clipped one leaves a glinting kink)
    # finer secondary lines (sub-pixel: kept shallow, they mostly roughen the specular)
    pts2 = jittered(0.00030, rng, 0.45, aniso=(1.0, 0.8), angle=-np.radians(35))
    d2, _ = cKDTree(pts2).query(Q, k=2, workers=-1)
    edge2 = (0.5 * (d2[:, 1] - d2[:, 0])).reshape(shape).astype(np.float32)
    furrow2 = np.exp(-(edge2 / 0.00004) ** 2)
    H += -0.000004 * furrow2
    log('skin lines')

    # ---- unevenness: orange peel and broad undulation
    # orange peel: soft RAISED bumps 0.4-1.2 mm (skewed noise: rounded tops, narrow valleys), what a raking light picks out
    # texture comes in patches: a 1-3 cm mask leaves ~40 % of the leg smooth, the rest bumpy (as on the reference)
    zone = np.clip(0.75 + 0.55 * band_noise(shape, 0.010, 0.030, rng), 0.12, 1.4).astype(np.float32)
    op = band_noise(shape, 0.0005, 0.0015, rng)
    H += BUMPS * zone * 0.000010 * (np.logaddexp(0, 2.2 * op) / 2.2 - 0.35)
    H += BUMPS * 0.000018 * band_noise(shape, 0.0012, 0.003, rng)
    # sparse soft domes 0.6-1.4 mm across, ~one per 6 mm^2, placed freely (not on the follicle grid): the raised,
    # lit bumps the reference shows on otherwise smooth skin
    dom = jittered(0.0025, rng, 0.48)
    dom_r = rng.lognormal(np.log(0.00042), 0.28, len(dom)); dom_h = rng.uniform(0.000025, 0.000055, len(dom))
    dd, di = cKDTree(dom).query(Q, k=1, workers=-1)
    dd = dd.reshape(shape).astype(np.float32); di = di.reshape(shape)
    H += BUMPS * zone * dom_h[di].astype(np.float32) * np.exp(-(dd / dom_r[di].astype(np.float32)) ** 2 * 1.6)
    # broad 3-10 mm undulation: stretched ALONG the leg (aniso 0.7) it read as vertical ridges right of the cut under the
    # raking key (p37 at 3x); the reference's texture there runs round the leg (h/v 1.5-1.8). Same draws at any aniso
    H += UND_K * 0.000025 * band_noise(shape, 0.003, 0.010, rng, aniso=UND_ANISO)
    log('unevenness')

    # ---- follicles: pits, papules, stubble specks
    fol = jittered(0.0014, rng, 0.42)
    nf = len(fol)
    papule = rng.random(nf) < 0.15
    ring = rng.random(nf) < 0.045                       # ~2 / cm^2: a raised ring round an open pore, ~1 mm across
    pap_r = np.where(ring, rng.uniform(0.00040, 0.00058, nf), rng.uniform(0.00020, 0.00040, nf))
    pap_h = np.where(ring, rng.uniform(0.000080, 0.000140, nf), rng.uniform(0.000020, 0.000045, nf)) * (papule | ring) * BUMPS
    hair = rng.random(nf) < max(0.45, STUBBLE)          # a visible shaft / stubble end
    shaft_r = rng.uniform(0.000070, 0.000130, nf)
    # stubble: a short dark shaft lying along the skin in the hair stream (down the leg, leaning a little sideways)
    # reference at 4x: dashes 3-6 px (0.3-0.6 mm) long, 1-2 px wide, dark brown, 15-25 px apart; the rest are dots.
    # Direction measured (specks.py, dark components > 2:1): ~85% of the reference's dashes lie within 30 deg of
    # horizontal in the frame, i.e. ROUND the leg, on both sides of the cut (a first guess 'down the leg, leaning'
    # spread them from diagonal to vertical). lean is from straight down; pi/2 = round the leg
    lean = rng.normal(LEAN_MU, LEAN_SD, nf)
    sdir = np.c_[np.sin(lean), -np.cos(lean)]
    dash = rng.random(nf) < STUBBLE / max(0.45, STUBBLE)
    # varied like real stubble (identical crisp rectangles read as sprinkles at 2x, p30): length, width, darkness,
    # a slight curve
    s_len = rng.lognormal(np.log(DASH_L), 0.50, nf) * dash
    s_wid = rng.uniform(0.6, 1.4, nf)
    s_curv = rng.normal(0.0, 250.0, nf)                  # 1/m: a slight bow (600 read as commas)
    # (Dec 12: SM_DASH_DARK='lo,hi,pow' skews the dashes toward faint: the reference's vary from barely there to dark
    # brown, ours read uniformly crisp at 4x; the default keeps the old uniform 0.35-0.85)
    _dlo, _dhi, _dpw = (float(v) for v in os.environ.get('SM_DASH_DARK', '0.35,0.85,1.0').split(','))
    shaft_dark = np.where(dash, _dlo + (_dhi - _dlo) * rng.uniform(0, 1, nf) ** _dpw, rng.uniform(0.25, 0.55, nf)) * hair
    dist, idx = cKDTree(fol).query(Q, k=1, workers=-1)
    dist = dist.reshape(shape).astype(np.float32); idx = idx.reshape(shape)
    r_p = pap_r[idx].astype(np.float32)
    H += pap_h[idx].astype(np.float32) * np.exp(-(dist / r_p) ** 2 * 2.0)            # papule
    H += -0.000010 * np.exp(-(dist / 0.00008) ** 2)                                     # follicle pit (shallow: deep pits glint)
    H += -0.000030 * ring[idx] * np.exp(-(dist / 0.00015) ** 2)                         # open pore in the ring
    core = np.exp(-(dist / shaft_r[idx].astype(np.float32)) ** 2 * 1.6) * shaft_dark[idx].astype(np.float32)
    halo = np.exp(-(dist / 0.00014) ** 2) * hair[idx]
    # two nearest follicles: a long dash ran past its own cell and was cut square at the edge
    _, idx2 = cKDTree(fol).query(Q, k=2, workers=-1)
    for j in range(2):
        ij = idx2[:, j].reshape(shape)
        vec = (Q - fol[ij.ravel()]).reshape(shape + (2,)).astype(np.float32)
        sd = sdir[ij].astype(np.float32)
        along = vec[..., 0] * sd[..., 0] + vec[..., 1] * sd[..., 1]
        perp = np.abs(vec[..., 0] * sd[..., 1] - vec[..., 1] * sd[..., 0] - s_curv[ij].astype(np.float32) * along ** 2)
        sl = s_len[ij].astype(np.float32)
        # soft round ends (a root taper read as arrowheads at 3x)
        streak = (np.exp(-(perp / (DASH_W * s_wid[ij].astype(np.float32))) ** 2)
                  * np.clip(along / 0.00012 + 0.5, 0, 1) * np.clip((sl - along) / 0.00015, 0, 1)) * hair[ij] * (sl > 0)
        core = np.maximum(core, 0.85 * streak * shaft_dark[ij].astype(np.float32))
    # shaft dots and pigment spots sit in the epidermis, ABOVE the scattering dermis: they go to a separate map
    # (skin_pig) that scene_v2 lays on as a non-scattering layer, so subsurface light does not blur them away
    # pigmented follicle spots: soft, irregular brown blobs 0.2-0.5 mm round about half the follicles (what reads as
    # the dark specks on the reference's shaded side; a bare shaft dot alone is sub-pixel at this distance)
    # placed at random (Poisson, ~25 / cm^2, denser in 1-2 cm clusters), not on the follicle grid, which reads as a pattern
    npg = int(U_SPAN * V_SPAN * 1e4 * 11)
    pgp = np.c_[rng.uniform(0, U_SPAN, npg), rng.uniform(0, V_SPAN, npg)]
    from scipy.ndimage import gaussian_filter
    clus = gaussian_filter(rng.standard_normal((64, 64)), 3.0, mode='wrap')   # ~1 cm cluster field
    clus /= clus.std()
    ci = np.clip((pgp / np.array([U_SPAN, V_SPAN]) * 63).astype(int), 0, 63)
    pgp = pgp[rng.random(npg) < np.clip(0.35 + 0.55 * clus[ci[:, 1], ci[:, 0]], 0.02, 1)]
    npg = len(pgp)
    pig_r = rng.lognormal(np.log(0.00026), 0.45, npg); pig_k = rng.uniform(0.25, 0.70, npg) * PIG_BLOB
    pig_e = rng.uniform(0.6, 1.0, npg); pig_a = rng.uniform(0, np.pi, npg)   # elongation and angle: irregular shapes
    wob = (1.0 + 0.30 * band_noise(shape, 0.0004, 0.0012, rng)).clip(0.3, None)   # smooth wobble: solid irregular spots
    _, ipg = cKDTree(pgp).query(Q, k=3, workers=-1)   # 3 nearest, so a big spot is not cut at its Voronoi edge
    blob = np.zeros(shape, np.float32)
    for j in range(3):
        ij = ipg[:, j].reshape(shape)
        vp = (Q - pgp[ij.ravel()]).reshape(shape + (2,)).astype(np.float32)
        ca_, sa_ = np.cos(pig_a[ij]).astype(np.float32), np.sin(pig_a[ij]).astype(np.float32)
        px = vp[..., 0] * ca_ + vp[..., 1] * sa_; py = (-vp[..., 0] * sa_ + vp[..., 1] * ca_) / pig_e[ij].astype(np.float32)
        blob = np.maximum(blob, np.exp(-(px ** 2 + py ** 2) / pig_r[ij].astype(np.float32) ** 2 * wob)
                          * pig_k[ij].astype(np.float32))
    PIG = np.maximum(blob, 0.85 * core)
    ALB *= (1.0 - 0.13 * halo[..., None] * np.array([1.0, 0.95, 0.80], np.float32))  # grey-blue halo: less red loss
    RGH += 0.12 * np.exp(-(dist / 0.0001) ** 2)
    # pink perifollicular tint on the papules
    ALB *= (1.0 - 0.06 * (pap_h[idx] > 0).astype(np.float32)[..., None] * np.exp(-(dist / r_p) ** 2)[..., None]
            * np.array([-0.3, 1.0, 0.9], np.float32))
    log('follicles', nf)

    # ---- pigment and blood
    mel = band_noise(shape, 0.010, 0.050, rng)
    hem = band_noise(shape, 0.010, 0.040, rng)
    mot = band_noise(shape, 0.001, 0.004, rng)
    ALB *= (1.0 - 0.065 * mel[..., None] * np.array([1.0, 1.15, 1.35], np.float32))
    ALB *= (1.0 - 0.050 * np.clip(hem, -1.5, 2.5)[..., None] * np.array([-0.15, 1.0, 0.85], np.float32))
    ALB *= (1.0 + 0.020 * mot[..., None])
    # mottling stretched round the leg (~3:1, 1.5-5 mm long): the soft pale/dark streaks of the reference's left side
    # and the faint sideways grain right of the cut; mostly colour, a trace of relief so a raking light catches it
    # in patches, not an even grain (an even field read as brushed wood): a 5-20 mm mask, mean ~1
    strk = band_noise(shape, 0.0008, 0.003, rng, aniso=float(os.environ.get('SM_STRK_ANISO', 3.0)))   # (Dec 12 knob)
    spatch = np.clip(0.45 + 0.85 * band_noise(shape, 0.005, 0.020, rng), 0.0, 2.2)
    strk = strk * spatch
    # (Dec 12) the reference's dry band is pale plates with soft warm valleys between them; symmetric streaks put
    # dark grey dashes down to -50..-70% between our pale ones (5x the reference's dark specks at 2x). STREAK_DARK
    # scales only the dark lobes of the albedo streaks (1 = symmetric, as before); the relief keeps both
    strk_a = np.where(strk < 0, strk * STREAK_DARK, strk)
    # pale lobes: dry scale is whitish, so it gains more in green and blue than in red (the reference's texture
    # gets LESS saturated as it gets lighter, chroma/L slope -0.17 at 8 px; a plain multiplier gave +0.16)
    tint = np.where((strk_a > 0)[..., None], np.array([1.0, PALE_TINT[0], PALE_TINT[1]], np.float32),
                    np.array([1.0, DARK_TINT[0], DARK_TINT[1]], np.float32))   # dark lobes: warm tan valleys
    ALB *= (1.0 + STREAK * 0.07 * strk_a[..., None] * tint)
    # pale pink patches 4-12 mm (the reference's left side): broad, soft, lighter and a touch pinker
    pp = np.clip(band_noise(shape, 0.004, 0.012, rng, aniso=1.6) - 0.4, 0, None)
    ALB *= (1.0 + STREAK * 0.05 * pp[..., None] * np.array([1.0, 0.97, 0.97], np.float32))
    H += STREAK * 0.000004 * strk
    # pale dry flakes (reference, left of the cut at 3x): irregular pale bits 0.3-1 mm stretched sideways, in patches
    # (Dec 12, SM_FLK_SCALE: band 0.25-0.9 mm made them 8-15 px x 2-3 px in the frame; the reference's dry-band flakes
    # are ~15-30 x 4-8 px, and at 2-4 px its texture runs sideways 1.6-2.3 vs our 0.8-1.4. Same draws at any scale)
    _fks = float(os.environ.get('SM_FLK_SCALE', 1.0))
    flk = band_noise(shape, 0.00025 * _fks, 0.0009 * _fks, rng, aniso=float(os.environ.get('SM_FLK_ANISO', 2.5)))
    fzone = np.clip(0.6 + 0.6 * band_noise(shape, 0.008, 0.025, rng), 0, 1.3)
    # SM_FLK_K (Dec 14): strength of these baked pale dashes alone. At 1.0 they read as pale horizontal streaks
    # all over the leg (p119, x 240-600); the reference's left skin has none. Scales the value, not the draws
    flake = np.clip(flk - 1.1, 0, 1.2) * fzone * float(os.environ.get('SM_FLK_K', 1.0))
    ALB *= (1.0 + STREAK * 0.16 * flake[..., None] * np.array([1.0, PALE_TINT_F[0], PALE_TINT_F[1]], np.float32))
    H += STREAK * 0.000008 * flake
    # big dry flakes (reference, left of the cut, x 240-500 at 4x: pale plates ~0.5 x 0.25 mm, 13 px, crowded, with
    # darker cracks between): their own map, skin_flake.png, NOT baked in; scene_v2 places them with a zone map fitted
    # to the reference (fit_skin_tone.py --only=flake, skin_flakez.png), so they appear only where its skin is dry
    # (3x look, d2: the reference's are long soft pale streaks round the leg, 0.7-1.6 mm x 0.2-0.4 mm, ~4:1)
    fl_lo, fl_hi, fl_an, fl_cut = (float(os.environ.get(k, d)) for k, d in
                                   (('SM_FLAKE_LO', 0.0005), ('SM_FLAKE_HI', 0.0018), ('SM_FLAKE_ANISO', 4.0), ('SM_FLAKE_CUT', 0.6)))
    flk2 = band_noise(shape, fl_lo, fl_hi, np.random.default_rng(seed + 101), aniso=fl_an)   # own stream: the
    # other layers keep their draws (the fitted maps were measured on them)
    FLK = np.clip(flk2 - fl_cut, 0, 1.25) / 1.25
    # scaly cells (Dec 12, SM_FLAKE_CELL = cell spacing in m, 0 = off): at 2x the reference's dry band is crackled,
    # pale plates 10-20 px (1.2-2.4 mm) across, a little wider round the leg, with thin dark cracks between them;
    # band noise has no edges. Voronoi plates, flat-topped and dropping to a narrow groove at each wall (raised and
    # paler through the flake layer, so the key shades the grooves), patchy so not every cell lifts
    fcell = float(os.environ.get('SM_FLAKE_CELL', 0.0))
    if fcell > 0:
        cst5 = float(os.environ.get('SM_FLAKE_CELL_ST', 0.65)); cw5 = float(os.environ.get('SM_FLAKE_CELL_W', 0.00012))
        r5 = np.random.default_rng(seed + 103)
        pts5 = jittered(fcell, r5, 0.45, aniso=(1.0, cst5))
        P5 = np.c_[pts5[:, 0], pts5[:, 1] / cst5]; Q5 = np.c_[Q[:, 0], Q[:, 1] / cst5]
        d5, i5 = cKDTree(P5).query(Q5, k=2, workers=-1)
        e5 = (0.5 * (d5[:, 1] - d5[:, 0])).reshape(shape).astype(np.float32) * cst5     # metres to the nearest wall
        plate = 1.0 - np.exp(-(e5 / cw5) ** 2)
        lift = r5.uniform(0.35, 1.0, len(P5))[i5[:, 0]].reshape(shape).astype(np.float32)   # each plate its own lift
        patch = np.clip(band_noise(shape, 0.003, 0.010, r5) * 0.8 + 0.7, 0, 1)
        FLK = np.maximum(FLK * float(os.environ.get('SM_FLAKE_CELL_KEEP', 0.5)), plate * lift * patch)
        log('flake cells', fcell, cst5, cw5)
    # freckles / small naevi
    nfr = int(U_SPAN * V_SPAN * 1e4 * 0.35)
    fr = np.c_[rng.uniform(0, U_SPAN, nfr), rng.uniform(0, V_SPAN, nfr)]
    fr_r = rng.lognormal(np.log(0.00045), 0.45, nfr); fr_k = rng.uniform(0.25, 0.6, nfr)
    dfr, ifr = cKDTree(fr).query(Q, k=1, workers=-1)
    dfr = dfr.reshape(shape).astype(np.float32); ifr = ifr.reshape(shape)
    spot = np.clip(1.4 - dfr / fr_r[ifr].astype(np.float32), 0, 1) ** 1.5 * fr_k[ifr].astype(np.float32)
    ALB *= (1.0 - spot[..., None] * np.array([0.40, 0.52, 0.58], np.float32))
    log('pigment', nfr, 'freckles')

    # ---- cavities, dry scale, sebum
    ALB *= (1.0 - 0.03 * furrow[..., None])
    # crease net (Dec 12): at 3x the reference's shaded calf shows a net of short dark wavy lines, mostly round the leg,
    # 10-25 px (0.9-2.2 mm) long, ~2 px (0.18 mm) wide, broken. The 0.75 mm furrows above are 3 % darker and vanish
    # at this distance. A coarser, more stretched lattice, its walls darkened (yellower/redder as they darken, like
    # the rest of this skin) and broken by noise. SM_CREASE=0 (default) leaves the maps unchanged
    CREASE = float(os.environ.get('SM_CREASE', 0.0))
    # SM_CREASE_PIG puts the lines in the non-scattering pigment map instead: in the albedo the dermis' subsurface
    # light blurred 0.15-0.2 mm lines to nothing (crop, v11h-v11k)
    CREASE_PIG = float(os.environ.get('SM_CREASE_PIG', 0.0))
    if CREASE > 0 or CREASE_PIG > 0:
        csp = float(os.environ.get('SM_CREASE_SP', 0.0013)); cst = float(os.environ.get('SM_CREASE_ST', 0.50))
        cw = float(os.environ.get('SM_CREASE_W', 0.00008))
        ang3 = np.radians(float(os.environ.get('SM_CREASE_ANG', 12.0)))
        pts3 = jittered(csp, np.random.default_rng(seed + 101), 0.45, aniso=(1.0, cst), angle=ang3)
        c3, s3 = np.cos(-ang3), np.sin(-ang3)
        P3 = np.c_[c3 * pts3[:, 0] - s3 * pts3[:, 1], (s3 * pts3[:, 0] + c3 * pts3[:, 1]) / cst]
        Q3 = np.c_[c3 * Q[:, 0] - s3 * Q[:, 1], (s3 * Q[:, 0] + c3 * Q[:, 1]) / cst]
        d3, _ = cKDTree(P3).query(Q3, k=2, workers=-1)
        e3 = (0.5 * (d3[:, 1] - d3[:, 0])).reshape(shape).astype(np.float32) * cst   # back to metres across a wall
        cr = np.exp(-(e3 / cw) ** 2)
        hz = float(os.environ.get('SM_CREASE_HORIZ', 0.0))   # favour walls running round the leg (along u)
        if hz > 0:
            from scipy.ndimage import gaussian_filter as _gfo
            gy, gx = np.gradient(e3)
            # orientation from the smoothed structure tensor: at a wall's centre the gradient flips sign and is noise
            syy, sxx = _gfo(gy * gy, 3.0), _gfo(gx * gx, 3.0)
            cr = cr * (syy / (sxx + syy + 1e-20)) ** hz
        brk = np.clip(band_noise(shape, 0.0008, 0.004, np.random.default_rng(seed + 102)) * 1.5 + 0.35, 0, 1)
        cr = cr * brk
        ctint = tuple(float(v) for v in os.environ.get('SM_CREASE_TINT', '0.85,1.0,1.25').split(','))
        ALB *= (1.0 - CREASE * cr[..., None] * np.array(ctint, np.float32))
        if os.environ.get('SM_CREASE_SEP', '1') == '1':
            # its own map (skin_crease.png), laid on outside the fitted speck density: that map scales the pigment
            # layer 0.1-1.9x across the leg, and the reference's crease net is even (crop: 1.2x too strong at the
            # lower right, 0.75x at the right with the same lines in skin_pig)
            CRS = CREASE_PIG * cr
        else:
            PIG = np.maximum(PIG, CREASE_PIG * cr)
        log('crease net', CREASE, CREASE_PIG, csp, cst)
    dry = np.clip(band_noise(shape, 0.008, 0.030, rng) - 0.3, 0, None)
    scale = dry * (1 - 0.5 * furrow) * np.clip(band_noise(shape, 0.0005, 0.0015, rng), 0, None)
    ALB *= (1.0 + 0.03 * np.clip(scale, 0, 2)[..., None])
    # dry flakes lift a little at their edges: soft raised plates, so a raking light gives pale tops and darker rims
    from scipy.ndimage import gaussian_filter as _gf
    H += 0.000024 * _gf(np.clip(scale, 0, 1.5), 2.5)
    RGH += 0.14 * furrow + 0.10 * np.clip(scale, 0, 1.5) - 0.06 * band_noise(shape, 0.002, 0.008, rng)
    # tan coupling (Dec 12): in the reference, at 0.4-6 mm, darker skin is yellower and redder (b/L -0.38..-0.53,
    # a/L -0.13..-0.21 in Lab) and lighter skin whiter, as melanin varies; our layers each carried their own tint
    # (the pale pink patches even redden the light ones). Rotate the albedo's colour by its local log lightness,
    # luminance kept (0.2126 x 0.4 ~ 0.0722 x 1.2): darker -> R up, B down; lighter -> whiter. (-1.15, 0.25, 0.9) at 1.0
    # overshot: a/L -1.6, and the red, scattering furthest under the skin, smeared the texture's contrast
    if TAN_COUPLE:
        lum = (ALB * np.array([0.2126, 0.7152, 0.0722], np.float32)).sum(-1)
        d = np.log(np.maximum(lum, 1e-3) / np.maximum(_gf(lum, 0.006 / TEXEL), 1e-3))
        ALB *= np.exp(np.clip(d, -0.6, 0.6)[..., None] * TAN_COUPLE * np.array(TAN_VEC, np.float32))
    # a second band, 0.4-2 mm: at 0.3 the 8 px texture matched (C/L -0.17) but 4-20 px stayed at b/L -0.14 against -0.41
    if TAN_MID:
        lum = (ALB * np.array([0.2126, 0.7152, 0.0722], np.float32)).sum(-1)
        d = np.log(np.maximum(_gf(lum, 0.0004 / TEXEL), 1e-3) / np.maximum(_gf(lum, 0.002 / TEXEL), 1e-3))
        ALB *= np.exp(np.clip(d, -0.6, 0.6)[..., None] * TAN_MID * np.array(TAN_VEC, np.float32))
    log('cavities, dry scale, sebum')

    # ---- write
    from PIL import Image
    os.makedirs(out_dir, exist_ok=True)
    h16 = np.clip(H / H_RANGE + 0.5, 0, 1)
    Image.fromarray((h16[::-1] * 65535 + 0.5).astype(np.uint16)).save(os.path.join(out_dir, 'skin_height.png'))
    Image.fromarray((np.clip(ALB / ALB_SCALE, 0, 1)[::-1] * 255 + 0.5).astype(np.uint8)).save(
        os.path.join(out_dir, 'skin_albedo.png'))
    Image.fromarray((np.clip(RGH, 0, 1)[::-1] * 255 + 0.5).astype(np.uint8)).save(os.path.join(out_dir, 'skin_rough.png'))
    Image.fromarray((np.clip(PIG, 0, 1)[::-1] * 255 + 0.5).astype(np.uint8)).save(os.path.join(out_dir, 'skin_pig.png'))
    if 'CRS' in locals():
        Image.fromarray((np.clip(CRS, 0, 1)[::-1] * 255 + 0.5).astype(np.uint8)).save(os.path.join(out_dir, 'skin_crease.png'))
    Image.fromarray((np.clip(FLK, 0, 1)[::-1] * 255 + 0.5).astype(np.uint8)).save(os.path.join(out_dir, 'skin_flake.png'))
    meta = dict(TEXEL=TEXEL, TH0=TH0, U_SPAN=U_SPAN, V0=V0, V_SPAN=V_SPAN, ALB_SCALE=ALB_SCALE, H_RANGE=H_RANGE,
                seed=seed, size=[nu, nv], h_std_um=float(H.std() * 1e6), clipped=float((np.abs(H) > H_RANGE / 2).mean()))
    np.savez(os.path.join(out_dir, 'follicles.npz'), u=fol[:, 0], v=fol[:, 1] + V0, hair=hair, lean=lean)
    json.dump(meta, open(os.path.join(out_dir, 'skin_meta.json'), 'w'), indent=1)
    log('written', out_dir, meta)
    return meta


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', '..', 'out', '3d_cache')
    build(os.path.abspath(out))
