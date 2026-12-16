"""Finish a stitches render: colour grade fitted to the reference, studio-blue backdrop, light vignette.

Run: python3 tools/3d/post.py <render.png (RGBA, transparent film)> <out.jpg> [vignette 0..1]
The grade is a per-channel gain and power in linear light (out = gain * x ** power, so black stays black), fitted on
matched skin cells, the steel and the cut's core of our render against the reference frame; the backdrop is the
reference's diagonal blue gradient.
"""
import sys
import numpy as np
from PIL import Image

GRADE = {  # linear-light (gain, offset, power) per channel, fitted on skin cells only of the scene_v2 defaults render
    # (fitting the steel too pushed blue's power to 0.92 against green's 0.68, so dim skin turned yellow: g/b 1.48 where
    # the reference holds ~1.31; the steel's blue comes from STEEL_COL instead)
    'r': (1.1124, 0.0, 0.7074), 'g': (0.8851, 0.0, 0.6784), 'b': (0.9494, 0.0, 0.7399),
}
BG_A, BG_B = (132, 192, 251), (148, 208, 255)   # the reference's sky: saturated, (131-157, 190-212, 245-255)


import os
# the reference was sharpened (thin dark outlines on the thread); POST_SHARPEN='amount,radius' (0 = off)
SHARPEN = tuple(float(v) for v in os.environ.get('POST_SHARPEN', '1.25,1.0').split(','))   # fitted with POST_DOF (p28)
if SHARPEN[0] <= 0:
    SHARPEN = None


# depth of field in post: POST_DOF='y:sigma,y:sigma,...' (reference px, gaussian sigma, linear between knots), for a
# render made with DOF=0. The reference's blur is not one lens: its top is ~1.4x blurrier than a single focus plane
# allows while the scissor rings at the bottom (nearer the camera) stay crisp, so the blur follows the frame's height
# fitted on p28 (DOF=0) against the reference's per-row fine and mid contrast (score 7.8 -> 3.9); POST_DOF='' = off
DOF_KNOTS = [tuple(float(v) for v in k.split(':')) for k in os.environ.get(
    'POST_DOF', '0:2.75,300:2.40,600:1.15,900:0.80,1200:0.90,1500:1.00,1920:0.80').split(',') if k]


DOF_KNOTS_R = [tuple(float(v) for v in k.split(':')) for k in os.environ.get(
    'POST_DOF_R', '0:3.25,300:2.60,600:1.85,900:1.15,1200:0.75,1500:0.30,1920:1.00').split(',') if k]
_MAPS = os.environ.get('SKIN_MAPS', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'out', '3d_cache_v7'))
for _k, _f in (('POST_FAR_MASK', 'legmask.png'), ('POST_DOF_DEPTH', 'legmask_depth.npz')):   # legmask.py writes both
    if _k not in os.environ and os.path.exists(os.path.join(_MAPS, _f)):
        os.environ[_k] = os.path.join(_MAPS, _f)
DOF_X = tuple(float(v) for v in os.environ.get('POST_DOF_X', '300,750').split(','))


def sigma_map(h, w, knots, knots_r=None, xs=DOF_X):
    """Gaussian sigma per pixel: knots by reference row at x <= xs[0], knots_r at x >= xs[1], linear between
    (the right of the leg is deeper, so blurrier off the focus band than the left)."""
    def prof(kn):
        ys, ss = np.array([k[0] for k in kn]), np.array([k[1] for k in kn])
        if os.environ.get('POST_Y0'):     # a BORDER crop at full scale: its row 0 is reference row POST_Y0
            return np.interp(float(os.environ['POST_Y0']) + np.arange(h), ys, ss)
        return np.interp(np.arange(h), ys * h / 1920, ss * h / 1920)
    sl = prof(knots)
    if not knots_r:
        return np.repeat(sl[:, None], w, 1)
    sr = prof(knots_r)
    x0 = float(os.environ.get('POST_X0', 0))
    if not os.environ.get('POST_Y0'):
        x_ref = np.arange(w) * 1080 / w
    else:
        x_ref = x0 + np.arange(w)
    t = np.clip((x_ref - xs[0]) / (xs[1] - xs[0]), 0, 1)
    return sl[:, None] * (1 - t[None]) + sr[:, None] * t[None]


def depth_floor(h, w):
    """Thin-lens blur floor from legmask.py's depth: sigma = K |d - df| / d (reference px), where the ray meets the leg.
    The leg's right side curves away to ~2x the depth off-focus of the column the knots were fitted on, and the
    reference blurs its silhouette over ~20 px; a blur by x and y alone left it sharp."""
    path = os.environ.get('POST_DOF_DEPTH')
    if not path:
        return None
    from scipy.ndimage import zoom
    z = np.load(path); dep = z['depth']; st = int(z['step'])
    k = float(os.environ.get('POST_DOF_K', 48.0))   # 57 = f/6 at the solved focus; 48 keeps the fitted top
    df = float(os.environ.get('POST_DOF_DF', 0.4857))
    # (Dec 15) the focus follows the camera: fitted at the hero camera's 0.4881 m, the cut drifted out of focus as the
    # shot pushes in (11.0 s: camera 0.451 m, cut 4-6x softer than the reference's). POST_DOF_FOLLOW=0 keeps df fixed
    if 'cam_dist' in z.files and os.environ.get('POST_DOF_FOLLOW', '1') != '0':
        df = df * float(z['cam_dist']) / float(os.environ.get('POST_DOF_HERO_DIST', 0.4881))
    sig = np.where(np.isfinite(dep), k * np.abs(dep - df) / np.where(np.isfinite(dep), dep, 1.0), 0.0)
    sig = zoom(sig, (1920 / sig.shape[0], 1080 / sig.shape[1]), order=1)[:1920, :1080]
    # Dec 12: the blur is gathered (each pixel picks the level of its own sigma), so a floor set only where the ray
    # meets the leg blurred the silhouette inward and left the sky beside it sharp. Grow it out over the sky
    grow = int(float(os.environ.get('POST_DOF_GROW', 12)))
    if grow > 0:
        from scipy.ndimage import grey_dilation
        sig = np.maximum(sig, grey_dilation(sig, size=(1, 2 * grow + 1)))
    if os.environ.get('POST_Y0'):
        y0, x0 = int(float(os.environ['POST_Y0'])), int(float(os.environ.get('POST_X0', 0)))
        return sig[y0:y0 + h, x0:x0 + w]
    return zoom(sig, (h / 1920, w / 1080), order=1)[:h, :w] * h / 1920


KERNEL = os.environ.get('POST_KERNEL', 'disc')   # fitted with the knots above (p29: 3.79 vs gauss 3.94)


def _blur(x, s):
    """Blur one channel by 'sigma' s: a gaussian, or a lens disc of the same variance (radius 2 s). A lens' disc kills
    mid frequencies harder than a gaussian that leaves the same fine contrast: the reference's top kept its fine
    contrast with half our mid (1.5-6 px) contrast under a gaussian."""
    from scipy.ndimage import gaussian_filter
    if KERNEL != 'disc' or s < 0.5:
        return gaussian_filter(x, s)
    from scipy.signal import fftconvolve
    R = 2.0 * s
    n = int(np.ceil(R)) + 1
    yy, xx = np.mgrid[-n:n + 1, -n:n + 1]
    k = np.clip(R + 0.5 - np.hypot(yy, xx), 0, 1)        # antialiased disc
    k /= k.sum()
    xp = np.pad(x, n, mode='reflect')
    return fftconvolve(xp, k, mode='same')[n:-n, n:-n]


def row_blur(rgb, a, knots, knots_r=None):
    """Blur premultiplied linear rgb + alpha by a per-pixel sigma (sigma_map), blending a ladder of blur levels."""
    from scipy.ndimage import gaussian_filter
    h, w = rgb.shape[:2]
    sig = sigma_map(h, w, knots, knots_r)
    fl = depth_floor(h, w)
    if fl is not None:
        sig = np.maximum(sig, fl)
    if THREAD_A is not None and THREAD_A.shape == (h, w):
        # (Dec 12) the reference's top loops stay crisp where the skin around them is soft (edge: 87% of the drop
        # within 3 px against our 77%; core 252 against 231): the thread's own pixels take POST_THREAD_K of the sigma
        from scipy.ndimage import grey_dilation, gaussian_filter
        m = gaussian_filter(grey_dilation(THREAD_A, size=(3, 3)), 0.7)
        sig = sig * (1.0 - (1.0 - THREAD_K) * np.clip(m, 0, 1))
    step = 0.25
    levels = np.arange(0.0, sig.max() + step, step)
    pm = np.concatenate([rgb * a, a], -1)
    out = np.zeros_like(pm)
    for s in levels:
        wgt = np.clip(1.0 - np.abs(sig - s) / step, 0, 1)     # tent weights: neighbouring levels sum to 1
        if not wgt.any():
            continue
        rows = np.nonzero(wgt.any(1))[0]
        pad = int(4 * s) + 2
        ya, yb = max(rows[0] - pad, 0), min(rows[-1] + pad + 1, h)
        blk = pm[ya:yb] if s == 0 else np.stack([_blur(pm[ya:yb, :, c], s) for c in range(4)], -1)
        r0, r1 = rows[0], rows[-1] + 1
        out[r0:r1] += wgt[r0:r1, :, None] * blk[r0 - ya:r1 - ya]
    a2 = out[..., 3:]
    return out[..., :3] / np.maximum(a2, 1e-5), a2


def steel_defocus(src, lin, a):
    """Near-object defocus for the steel (the reference's scissors are nearer the camera than the skin and out of focus:
    ring A's edges smear 5-8 px; ours were crisp). Reads the steel pass (scene_v2 STEEL_MASK=1: rgb = camera depth in m,
    alpha = coverage, 16-bit) from POST_STEEL or '<render>_steel.png', splits the steel off, fills the skin under it
    from around it, blurs the steel by the same thin-lens sigma as depth_floor (K |d - df| / d), and lays it back on."""
    path = os.environ.get('POST_STEEL') or os.path.splitext(src)[0] + '_steel.png'
    if os.environ.get('POST_STEEL') == '' or not os.path.exists(path):
        return lin, a
    import cv2
    from scipy.ndimage import gaussian_filter, distance_transform_edt
    m = cv2.imread(path, cv2.IMREAD_UNCHANGED).astype(np.float32) / 65535.0
    sa_full, dep_full = m[..., 3], m[..., 2] / np.maximum(m[..., 3], 1e-6)     # cv2: BGRA
    # (pixels the thread half-covers read 0.6-0.9 m, behind the leg: the steel never is, clamp)
    dep_full = np.minimum(dep_full, float(os.environ.get('POST_STEEL_ZMAX', 0.52)))
    h, w = lin.shape[:2]
    if os.environ.get('POST_Y0'):
        y0, x0 = int(float(os.environ['POST_Y0'])), int(float(os.environ.get('POST_X0', 0)))
        sa, dep = sa_full[y0:y0 + h, x0:x0 + w], dep_full[y0:y0 + h, x0:x0 + w]
    else:
        sa, dep = sa_full, dep_full
    if sa.shape != (h, w) or sa.max() < 0.01:
        return lin, a
    # (K 36 softened ring A as the reference's but blurred blade B, which the reference keeps crisp: its blur is not one
    # depth rule (ring A smeared 5-8 px, ring B soft, blade B sharp; likely the moving handle's motion). K 8, floor 1.0
    # (edge gradient p99 vs the reference: blade B tip 15.7/17.0, pivot 14.8/23.6) and ring A gets its own zone below)
    k = float(os.environ.get('POST_STEEL_K', 8.0))
    df = float(os.environ.get('POST_DOF_DF', 0.4857))
    # depth = colour / alpha is noise where alpha is small (edges): trust alpha > 0.5, extend outward from there
    sig = np.where(sa > 0.5, k * np.abs(dep - df) / np.maximum(dep, 1e-3), 0.0)       # reference px (crops are 1:1)
    # (K 48, the skin's, gave ring A sigma 7.5 and turned it translucent; the reference's ring A stays solid with
    # edges smeared ~5-8 px, and ring B, half as far in front of the skin, is as soft: a smaller K plus a floor)
    sig = np.where(sa > 0.5, np.maximum(sig, float(os.environ.get('POST_STEEL_MIN', 1.0)) * (dep < df)), 0.0)
    sig = np.minimum(sig, float(os.environ.get('POST_STEEL_MAX', 12.0)))
    # extra blur zones, reference px 'x0,y0,x1,y1,sigma[;...]' (soft 20 px edges): ring A by default
    for zs in filter(None, os.environ.get('POST_STEEL_ZONES', '150,1350,450,1580,2.0').split(';')):
        zx0, zy0, zx1, zy1, zsg = (float(v) for v in zs.split(','))
        ox, oy = (float(os.environ.get('POST_X0', 0)), float(os.environ.get('POST_Y0', 0))) if os.environ.get('POST_Y0') else (0.0, 0.0)
        sc = 1.0 if os.environ.get('POST_Y0') else 1920.0 / h
        yy, xx = np.mgrid[0:h, 0:w]
        X, Y = xx * sc + ox, yy * sc + oy
        wz = np.clip(np.minimum.reduce([X - zx0, zx1 - X, Y - zy0, zy1 - Y]) / 20.0, 0, 1)
        sig = np.where(sa > 0.5, np.maximum(sig, zsg * wz / sc), sig)
    if not os.environ.get('POST_Y0'):
        sig = sig * h / 1920
    # extend the sigma outward from the steel (its blur spreads onto the skin around it)
    _, (iy, ix) = distance_transform_edt(sa <= 0.5, return_indices=True)
    sig = sig[iy, ix]
    # skin under the steel: normalised blur of what is around it, wider passes for the bigger holes
    wgt = (1 - sa) * a[..., 0]
    fill = lin.copy()
    hole = sa > 0.01
    for s in (3.0, 8.0, 20.0):
        num = np.stack([gaussian_filter(lin[..., c] * wgt, s) for c in range(3)], -1)
        den = gaussian_filter(wgt, s)[..., None]
        ok = (den[..., 0] > 0.05) & hole
        fill[ok] = (num / np.maximum(den, 1e-6))[ok]
        hole = hole & ~ok
    bg = lin * (1 - sa[..., None]) + fill * sa[..., None]
    # blur the premultiplied steel by its per-pixel sigma (tent-weighted ladder, as row_blur)
    pm = np.concatenate([lin * sa[..., None], sa[..., None]], -1)
    out = np.zeros_like(pm)
    step = 0.5
    for s in np.arange(0.0, sig.max() + step, step):
        wt = np.clip(1.0 - np.abs(sig - s) / step, 0, 1)
        if not wt.any():
            continue
        blk = pm if s == 0 else np.stack([_blur(pm[..., c], s) for c in range(4)], -1)
        out += wt[..., None] * blk
    sb, ab = out[..., :3], np.clip(out[..., 3:], 0, 1)
    lin2 = sb + bg * (1 - ab)
    a2 = np.maximum(a, ab)
    print('steel defocus: sigma p50/p95/max %.1f/%.1f/%.1f px' % (np.median(sig[sa > 0.5]), np.percentile(sig[sa > 0.5], 95), sig.max()))
    return lin2, a2


THREAD_A = None
THREAD_K = float(os.environ.get('POST_THREAD_K', 0.5))


def finish(src, dst, vig=0.22, grade=GRADE, sharpen=SHARPEN):
    global THREAD_A
    im = np.asarray(Image.open(src).convert('RGBA')).astype(np.float32) / 255
    h, w = im.shape[:2]
    # thread coverage from scene_v2 THREAD_MASK=1 (POST_THREAD, or '<render>_thread.png'; POST_THREAD='' = off)
    tpath = os.environ.get('POST_THREAD') or os.path.splitext(src)[0] + '_thread.png'
    if os.environ.get('POST_THREAD') != '' and os.path.exists(tpath):
        import cv2
        ta = cv2.imread(tpath, cv2.IMREAD_UNCHANGED)
        ta = ta[..., 3].astype(np.float32) / (65535.0 if ta.dtype == np.uint16 else 255.0)
        THREAD_A = ta if ta.shape == (h, w) else cv2.resize(ta, (w, h), interpolation=cv2.INTER_AREA)
        print('thread mask', tpath, 'K', THREAD_K, 'cover', round(float(THREAD_A.mean()), 4))
    rgb, a = im[..., :3], im[..., 3:]
    lin = rgb ** 2.2
    for c, k in enumerate('rgb'):
        g, o, p = (tuple(grade[k]) + (1.0,))[:3]       # gain, offset, power (power grades keep black black)
        lin[..., c] = np.clip(g * np.clip(lin[..., c], 0, None) ** p + o * a[..., 0], 0, None)
    lin, a = steel_defocus(src, lin, a)
    if DOF_KNOTS:
        far = None
        if os.environ.get('POST_FAR_MASK') and not os.environ.get('POST_Y0'):
            # far objects (the other leg and its shorts, ~2x the focus distance): opaque pixels whose ray misses our
            # leg (legmask.py), above POST_FAR_YMAX; blurred on their own layer and laid under the near layer, so the
            # near leg does not bleed into them
            lm = np.asarray(Image.open(os.environ['POST_FAR_MASK']).convert('L').resize((w, h)), np.float32) / 255
            # Dec 12: grown first. The mask's anti-aliased edge put a sliver of our own leg on the far layer, and its
            # 14-px blur smeared skin 40 px into the sky (the reference's edge goes skin to sky in ~16 px)
            fd = int(float(os.environ.get('POST_FAR_DILATE', 8)) * h / 1920)
            if fd > 0:
                from scipy.ndimage import maximum_filter
                lm = maximum_filter(lm, size=2 * fd + 1)
            ymax = float(os.environ.get('POST_FAR_YMAX', 1300)) * h / 1920
            far = (1 - lm) * (np.arange(h)[:, None] < ymax)
        if far is not None:
            from scipy.ndimage import gaussian_filter
            fs = float(os.environ.get('POST_FAR_SIGMA', 14)) * h / 1920
            fa = a[..., 0] * far
            # behind the leg is unknown, not empty: normalise the far layer's blur by the pixels it can see (else
            # its alpha thins at the leg's edge and the sky shows as a pale fringe)
            known = np.maximum(gaussian_filter(1 - lm, fs), 1e-4)
            fb = np.maximum(gaussian_filter(fa, fs), 1e-6)
            fcol = np.stack([gaussian_filter(lin[..., c] * fa, fs) for c in range(3)], -1) / fb[..., None]
            falpha = np.clip(fb / known, 0, 1)
            fpm = np.concatenate([fcol * falpha[..., None], falpha[..., None]], -1)
            na = a * (1 - far)[..., None]
            nl, na2 = row_blur(lin, na, DOF_KNOTS, DOF_KNOTS_R)
            a = na2 + fpm[..., 3:] * (1 - na2)
            lin = (nl * na2 + fpm[..., :3] * (1 - na2)) / np.maximum(a, 1e-5)
        else:
            lin, a = row_blur(lin, a, DOF_KNOTS, DOF_KNOTS_R)
    rgb = np.clip(lin, 0, None) ** (1 / 2.2)
    # (Dec 16) POST_REDLIFT = 'rg0,rg1,r0,r1,kg,kb' (sRGB 0-255 thresholds): the reference's lit inflamed lobes roll off
    # toward pink, (226,144,149) at 19.5 s where ours held a saturated (221,130,102), while their shade matches
    # ((158,68,62) / (165,81,61)): a highlight desaturation of strong reds, not an albedo. Pixels with R-G past rg0..rg1
    # and R past r0..r1 move kg / kb of the way from G / B toward R. Plain skin (R-G ~55) is left alone. '' = off
    _rl = os.environ.get('POST_REDLIFT', '')
    if _rl:
        _p = [float(v) for v in _rl.split(',')]
        rg0, rg1, r0, r1, kg, kb = _p[:6]
        R8, G8 = rgb[..., 0] * 255, rgb[..., 1] * 255
        wgt = (np.clip((R8 - G8 - rg0) / max(rg1 - rg0, 1e-3), 0, 1) * np.clip((R8 - r0) / max(r1 - r0, 1e-3), 0, 1))
        if len(_p) >= 8:   # (Dec 17) 'gb0,gb1': leave orange alone (G well above B; the lobes' reds have G ~ B). 20 s
            gb0, gb1 = _p[6:8]   # strands (255,57,0) were lifted to (252,112,80)
            wgt = wgt * np.clip(1.0 - (G8 - rgb[..., 2] * 255 - gb0) / max(gb1 - gb0, 1e-3), 0, 1)
        rgb = rgb.copy()
        rgb[..., 1] += kg * wgt * (rgb[..., 0] - rgb[..., 1])
        rgb[..., 2] += kb * wgt * (rgb[..., 0] - rgb[..., 2])
    if sharpen:                                     # unsharp mask on the graded image (amount, radius px)
        from scipy.ndimage import gaussian_filter
        amt, rad = sharpen
        wa = np.maximum(gaussian_filter(a[..., 0], rad), 1e-4)       # alpha-normalised: no halo at the leg's edge
        blur = np.stack([gaussian_filter(rgb[..., c] * a[..., 0], rad) / wa for c in range(3)], -1)
        rgb = np.clip(rgb + amt * (rgb - blur), 0, 1)
    y, x = np.mgrid[0:h, 0:w]
    t = np.clip(((x / w) + (y / h)) / 2, 0, 1)[..., None]
    bg = (np.array(BG_A) / 255) * (1 - t) + (np.array(BG_B) / 255) * t
    # Dec 12: the reference's sky is not a diagonal ramp but a height profile, deep at the top (115,173,249 at y 120,
    # beside the shorts), palest at y 1100-1500 (155,213,255), then 140,205,255 at the bottom; both edges alike
    # (sky pixels 6 px inside every blue patch, 240-px bands). BG_PROFILE='' keeps the ramp
    prof = os.environ.get('BG_PROFILE', '120:115,173,249;360:119,182,255;600:130,200,255;840:144,210,255;'
                          '1080:150,210,255;1320:154,213,255;1560:151,212,255;1800:140,205,255')
    if prof:
        kn = np.array([[float(v) for v in k.replace(':', ',').split(',')] for k in prof.split(';')])
        yy = (y[:, :1] * (1920.0 / h) + (float(os.environ.get('POST_Y0', 0)) if os.environ.get('POST_Y0') else 0.0))
        col = np.stack([np.interp(yy[:, 0], kn[:, 0], kn[:, c]) for c in (1, 2, 3)], -1) / 255
        bg = np.broadcast_to(col[:, None, :], (h, w, 3)).copy()
    r = np.sqrt(((x - w / 2) / (w / 2)) ** 2 + ((y - h / 2) / (h / 2)) ** 2)
    # the reference darkens toward the bottom corners (ratio ~0.8 there) but not the top ones: weight by height
    vb = float(os.environ.get('VIG_BOT', 0.8))
    # the vignette darkens the subject only: the reference's sky stays bright blue into the bottom corners
    v = (vig * (1 + vb * (y / h) ** 2) * np.clip((r - 0.6) / 0.8, 0, 1) ** 1.6)[..., None]
    # warm toward the bottom edge: the reference's bottom-left corner darkens in blue far more than in red (cell at
    # x 60-120, y 1860: (161,91,37) against our neutral (176,99,66), dE 18). Channel weights reach VIG_RGB_BOT at the
    # bottom edge, (1,1,1) above ~y 1300 (weight (y/h)^VIG_BOT_POW)
    wb = np.array([float(t) for t in os.environ.get('VIG_RGB_BOT', '1.2,1.2,2.0').split(',')])
    t = ((y / h) ** float(os.environ.get('VIG_BOT_POW', 8)))[..., None]
    rgb = rgb * np.clip(1 - v * (1 + (wb - 1) * t), 0, 1)
    # Dec 14: the reference's sky darkens and deepens right beside the leg: on the right edge, 3 px out it reads
    # ~(100,130,205) against (150,212,255) 40 px out, back to full sky by ~20 px; the left edge has a faint violet
    # tint. Ours went skin -> pale grey-blue -> flat sky. BG_RIM_R / BG_RIM_L = 'd:r,g,b;...' (px from the opaque
    # edge, multipliers on the sky), right set for x > half the frame. '' = off
    for side, knots in (('R', os.environ.get('BG_RIM_R', '0:0.6,0.72,1;6:0.72,0.84,1.02;12:0.88,0.94,1.01;20:1,1,1')), ('L', os.environ.get('BG_RIM_L', '0:1.14,0.86,1;4:1.06,0.94,1;9:1,1,1'))):
        if not knots:
            continue
        from scipy.ndimage import distance_transform_edt
        kn = np.array([[float(v) for v in k.replace(':', ',').split(',')] for k in knots.split(';')])
        d = distance_transform_edt(a[..., 0] < 0.5) * (1920.0 / h)
        m = np.stack([np.interp(d, kn[:, 0], kn[:, c]) for c in (1, 2, 3)], -1)
        half = ((x + float(os.environ.get('POST_X0', 0) or 0) * w / 1080.0) > w / 2) if side == 'R' else \
            ((x + float(os.environ.get('POST_X0', 0) or 0) * w / 1080.0) <= w / 2)
        bg = np.where(half[..., None], bg * m, bg)
    out = rgb * a + bg * (1 - a)
    # video grain (Dec 14): the reference's flat sky carries hp(sigma 1) noise B 1.07 G 0.55 R 0.84 levels, ours
    # 0.4-0.65; most of it is chroma (4:2:0 video), so luma noise at full size plus Cb/Cr noise at half size.
    # POST_GRAIN='luma,chroma' in 8-bit levels, '' = off. Fixed seed: stills and crops stay reproducible
    _g = os.environ.get('POST_GRAIN', '0.6,1.5')
    if _g:
        gy, gc = (float(v) for v in _g.split(','))
        rng = np.random.default_rng(int(os.environ.get('POST_GRAIN_SEED', 56)))
        H, W = out.shape[:2]
        ny = rng.standard_normal((H, W)) * gy / 255.0
        cb, cr = (np.kron(rng.standard_normal(((H + 1) // 2, (W + 1) // 2)), np.ones((2, 2)))[:H, :W] * gc / 255.0
                  for _ in range(2))
        # fade out near 0 and 1: the sky's blue sits at 255 and clipped noise would darken it (-1.2 levels)
        hr = np.clip(np.minimum(out, 1.0 - out) / (4.0 * max(gy, gc) / 255.0), 0.0, 1.0)
        out = out + hr * np.stack([ny + 1.402 * cr, ny - 0.344 * cb - 0.714 * cr, ny + 1.772 * cb], -1)
    Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)).save(dst, quality=95)


if __name__ == '__main__':
    finish(sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 0.22)
