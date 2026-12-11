"""Finish a stitches render: colour grade fitted to the reference, studio-blue backdrop, light vignette.

Run: python3 tools/3d/post.py <render.png (RGBA, transparent film)> <out.jpg> [vignette 0..1]
The grade is a per-channel gain/offset in linear light, fitted on matched skin regions (lit, mid, shadow) of our
render against the reference frame; the backdrop is the reference's diagonal blue gradient.
"""
import sys
import numpy as np
from PIL import Image

GRADE = {  # linear-light gain, offset per channel (fitted: tools/3d/fit_grade.py)
    'r': (0.6712, 0.067), 'g': (0.7305, 0.0315), 'b': (0.9674, -0.0025),  # fitted on the EXPOSURE=-0.4 render
}
BG_A, BG_B = (138, 197, 241), (162, 219, 255)


def finish(src, dst, vig=0.22, grade=GRADE):
    im = np.asarray(Image.open(src).convert('RGBA')).astype(np.float32) / 255
    h, w = im.shape[:2]
    rgb, a = im[..., :3], im[..., 3:]
    lin = rgb ** 2.2
    for c, k in enumerate('rgb'):
        g, o = grade[k]
        lin[..., c] = np.clip(lin[..., c] * g + o * a[..., 0], 0, None)
    rgb = lin ** (1 / 2.2)
    y, x = np.mgrid[0:h, 0:w]
    t = np.clip(((x / w) + (y / h)) / 2, 0, 1)[..., None]
    bg = (np.array(BG_A) / 255) * (1 - t) + (np.array(BG_B) / 255) * t
    out = rgb * a + bg * (1 - a)
    r = np.sqrt(((x - w / 2) / (w / 2)) ** 2 + ((y - h / 2) / (h / 2)) ** 2)
    out = out * (1 - vig * np.clip((r - 0.6) / 0.8, 0, 1) ** 1.6)[..., None]
    Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)).save(dst, quality=95)


if __name__ == '__main__':
    finish(sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 0.22)
