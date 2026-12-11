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


def row_blur(rgb, a, knots):
    """Blur premultiplied linear rgb + alpha by a sigma that varies with the row (interpolated between levels)."""
    from scipy.ndimage import gaussian_filter
    h = rgb.shape[0]
    ys, ss = np.array([k[0] for k in knots]), np.array([k[1] for k in knots])
    if os.environ.get('POST_Y0'):         # a BORDER crop at full scale: its row 0 is reference row POST_Y0
        sig = np.interp(float(os.environ['POST_Y0']) + np.arange(h), ys, ss)
    else:
        sig = np.interp(np.arange(h), ys * h / 1920, ss * h / 1920)
    levels = np.unique(np.r_[0.0, np.arange(0.25, sig.max() + 0.5, 0.25)])
    pm = np.concatenate([rgb * a, a], -1)
    out = np.zeros_like(pm)
    lo = np.clip(np.searchsorted(levels, sig, 'right') - 1, 0, len(levels) - 1)
    for i, s in enumerate(levels):
        rows = (lo == i) | (lo == i - 1)
        if not rows.any():
            continue
        r0, r1 = np.nonzero(rows)[0][[0, -1]]
        pad = int(4 * s) + 2
        ya, yb = max(r0 - pad, 0), min(r1 + pad + 1, h)
        blk = pm[ya:yb] if s == 0 else np.stack([gaussian_filter(pm[ya:yb, :, c], s) for c in range(4)], -1)
        nxt = levels[min(i + 1, len(levels) - 1)]
        for y in range(r0, r1 + 1):
            if lo[y] == i:          # weight of this level for rows whose sigma lies in [s, nxt)
                wgt = 1.0 - (sig[y] - s) / max(nxt - s, 1e-6) if nxt > s else 1.0
            elif lo[y] == i - 1:    # upper neighbour of the previous level
                prev = levels[i - 1]; wgt = (sig[y] - prev) / max(s - prev, 1e-6)
            else:
                continue
            out[y] += wgt * blk[y - ya]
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
        lin, a = row_blur(lin, a, DOF_KNOTS)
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
