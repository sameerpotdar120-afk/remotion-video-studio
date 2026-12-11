"""Composite a transparent render over the studio-blue gradient and add the close-up vignette."""
import sys
import numpy as np
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
vig = float(sys.argv[3]) if len(sys.argv) > 3 else 0.45
im = np.asarray(Image.open(src).convert('RGBA')).astype(np.float32) / 255
h, w = im.shape[:2]
y, x = np.mgrid[0:h, 0:w]
t = np.clip(((x / w) + (y / h)) / 2, 0, 1)[..., None]
a, b = np.array([138, 197, 241]) / 255, np.array([162, 219, 255]) / 255
bg = a * (1 - t) + b * t
rgb = im[..., :3] * im[..., 3:] + bg * (1 - im[..., 3:])      # premultiplied-looking over
r = np.sqrt(((x - w / 2) / (w / 2)) ** 2 + ((y - h / 2) / (h / 2)) ** 2)
v = 1 - vig * np.clip((r - 0.55) / 0.85, 0, 1) ** 1.6
rgb = rgb * v[..., None]
Image.fromarray((np.clip(rgb, 0, 1) * 255 + 0.5).astype(np.uint8)).save(dst, quality=95)
