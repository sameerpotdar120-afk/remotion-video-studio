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
SHARPEN = tuple(float(v) for v in os.environ.get('POST_SHARPEN', '1.0,1.0').split(','))
if SHARPEN[0] <= 0:
    SHARPEN = None


# depth of field in post: POST_DOF='y:sigma,y:sigma,...' (reference px, gaussian sigma, linear between knots), for a
# render made with DOF=0. The reference's blur is not one lens: its top is ~1.4x blurrier than a single focus plane
# allows while the scissor rings at the bottom (nearer the camera) stay crisp, so the blur follows the frame's height
DOF_KNOTS = [tuple(float(v) for v in k.split(':')) for k in os.environ.get('POST_DOF', '').split(',') if k]


DOF_KNOTS_R = [tuple(float(v) for v in k.split(':')) for k in os.environ.get('POST_DOF_R', '').split(',') if k]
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


def row_blur(rgb, a, knots, knots_r=None):
    """Blur premultiplied linear rgb + alpha by a per-pixel sigma (sigma_map), blending a ladder of blur levels."""
    from scipy.ndimage import gaussian_filter
    h, w = rgb.shape[:2]
    sig = sigma_map(h, w, knots, knots_r)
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
        blk = pm[ya:yb] if s == 0 else np.stack([gaussian_filter(pm[ya:yb, :, c], s) for c in range(4)], -1)
        r0, r1 = rows[0], rows[-1] + 1
        out[r0:r1] += wgt[r0:r1, :, None] * blk[r0 - ya:r1 - ya]
    a2 = out[..., 3:]
    return out[..., :3] / np.maximum(a2, 1e-5), a2


def finish(src, dst, vig=0.22, grade=GRADE, sharpen=SHARPEN):
    im = np.asarray(Image.open(src).convert('RGBA')).astype(np.float32) / 255
    h, w = im.shape[:2]
    rgb, a = im[..., :3], im[..., 3:]
    lin = rgb ** 2.2
    for c, k in enumerate('rgb'):
        g, o, p = (tuple(grade[k]) + (1.0,))[:3]       # gain, offset, power (power grades keep black black)
        lin[..., c] = np.clip(g * np.clip(lin[..., c], 0, None) ** p + o * a[..., 0], 0, None)
    if DOF_KNOTS:
        lin, a = row_blur(lin, a, DOF_KNOTS, DOF_KNOTS_R)
    rgb = np.clip(lin, 0, None) ** (1 / 2.2)
    if sharpen:                                      # unsharp mask on the graded image (amount, radius px)
        from scipy.ndimage import gaussian_filter
        amt, rad = sharpen
        wa = np.maximum(gaussian_filter(a[..., 0], rad), 1e-4)       # alpha-normalised: no halo at the leg's edge
        blur = np.stack([gaussian_filter(rgb[..., c] * a[..., 0], rad) / wa for c in range(3)], -1)
        rgb = np.clip(rgb + amt * (rgb - blur), 0, 1)
    y, x = np.mgrid[0:h, 0:w]
    t = np.clip(((x / w) + (y / h)) / 2, 0, 1)[..., None]
    bg = (np.array(BG_A) / 255) * (1 - t) + (np.array(BG_B) / 255) * t
    r = np.sqrt(((x - w / 2) / (w / 2)) ** 2 + ((y - h / 2) / (h / 2)) ** 2)
    # the reference darkens toward the bottom corners (ratio ~0.8 there) but not the top ones: weight by height
    vb = float(os.environ.get('VIG_BOT', 0.8))
    # the vignette darkens the subject only: the reference's sky stays bright blue into the bottom corners
    rgb = rgb * (1 - vig * (1 + vb * (y / h) ** 2) * np.clip((r - 0.6) / 0.8, 0, 1) ** 1.6)[..., None]
    out = rgb * a + bg * (1 - a)
    Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)).save(dst, quality=95)


if __name__ == '__main__':
    finish(sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 0.22)
