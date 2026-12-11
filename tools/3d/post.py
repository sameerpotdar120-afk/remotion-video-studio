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


def finish(src, dst, vig=0.22, grade=GRADE, sharpen=SHARPEN):
    im = np.asarray(Image.open(src).convert('RGBA')).astype(np.float32) / 255
    h, w = im.shape[:2]
    rgb, a = im[..., :3], im[..., 3:]
    lin = rgb ** 2.2
    for c, k in enumerate('rgb'):
        g, o, p = (tuple(grade[k]) + (1.0,))[:3]       # gain, offset, power (power grades keep black black)
        lin[..., c] = np.clip(g * np.clip(lin[..., c], 0, None) ** p + o * a[..., 0], 0, None)
    rgb = lin ** (1 / 2.2)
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
