# Code-made surfaces for the calf Short: walnut desk (WD01) and mustard paper (MU01).
# python3 scripts/calf_textures.py  -> public/calf/WD01.webp, MU01.webp
import numpy as np
from PIL import Image, ImageFilter
rng = np.random.default_rng(7)
def fbm(h, w, scales, amps):
    out = np.zeros((h, w), np.float32)
    for s, a in zip(scales, amps):
        n = rng.random((max(2, h // s[0]), max(2, w // s[1]))).astype(np.float32)
        out += a * np.array(Image.fromarray((n * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC), np.float32) / 255
    return out
H, W = 2400, 1600
# walnut: long vertical grain with wavy rings and dark streaks
y, x = np.mgrid[0:H, 0:W].astype(np.float32)
warp = fbm(H, W, [(400, 160), (120, 60)], [60, 18])
rings = np.sin((x + warp * 3.2) * 0.085) * 0.5 + 0.5
streak = fbm(H, W, [(300, 6), (80, 3)], [0.7, 0.3])
v = 0.55 * rings ** 3 + 0.45 * streak
base = np.array([92, 56, 32], np.float32); dark = np.array([40, 22, 12], np.float32)
img = dark + (base - dark) * (0.35 + 0.65 * v[..., None])
light = 1.0 + 0.18 * np.exp(-(((x - W * 0.3) / (W * 0.8)) ** 2 + ((y - H * 0.25) / (H * 0.7)) ** 2))[..., None]
img = np.clip(img * light, 0, 255).astype(np.uint8)
Image.fromarray(img).filter(ImageFilter.GaussianBlur(0.8)).save('public/calf/WD01.webp', quality=88)
# mustard paper: warm flat colour, soft blotches, fine fibres
blot = fbm(H, W, [(500, 500), (150, 150)], [0.6, 0.4])
fib = fbm(H, W, [(4, 4), (2, 12)], [0.5, 0.5])
c0 = np.array([226, 170, 58], np.float32); c1 = np.array([206, 146, 40], np.float32)
img = c1 + (c0 - c1) * blot[..., None]
img += (fib[..., None] - 0.5) * 14
vig = 1 - 0.18 * (((x - W / 2) / (W / 2)) ** 2 + ((y - H / 2) / (H / 2)) ** 2)[..., None] * 0.5
img = np.clip(img * vig, 0, 255).astype(np.uint8)
Image.fromarray(img).save('public/calf/MU01.webp', quality=90)
print('ok')
