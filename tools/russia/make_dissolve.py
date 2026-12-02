"""Snow-dissolve masks, release particles and a frost texture for scene 1 (and reused later).

    python3 -I tools/russia/make_dissolve.py

- public/russia/fx/dissolve_NN.png: alpha masks (960x540) for the live shot blowing apart left to right in the wind.
  The field is v = 0.55 * x-ramp + 0.75 * multi-scale noise (stretched along x, like wind streaks); frame k keeps the
  pixels with v above a threshold that sweeps from below the minimum to above the maximum.
- public/russia/fx/dissolve.json: frames count, fps, and particles released where the picture breaks (x, y, release
  frame, size, speed), so the snow seems to come off the picture itself.
- public/russia/fx/frost.png: a soft white frost texture (alpha) for the board.
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

OUT = Path(__file__).resolve().parents[2] / "public" / "russia" / "fx"
OUT.mkdir(parents=True, exist_ok=True)
W, H, N, FPS = 960, 540, 20, 30
rng = np.random.default_rng(7)


def noise(h, w, scales, aniso=(1.0, 3.0)):
    acc = np.zeros((h, w), np.float32)
    amp = 1.0
    for s in scales:
        f = ndimage.gaussian_filter(rng.standard_normal((h, w)).astype(np.float32), (s / aniso[0], s * aniso[1] / 3))
        f = (f - f.mean()) / (f.std() + 1e-6)
        acc += amp * f
        amp *= 0.55
    acc = (acc - acc.min()) / (acc.max() - acc.min())
    return acc


n = noise(H, W, [40, 16, 6, 2])
ramp = np.tile(np.linspace(0, 1, W, dtype=np.float32), (H, 1))
v = 0.55 * ramp + 0.75 * n
v = (v - v.min()) / (v.max() - v.min())
ths = np.linspace(-0.08, 1.08, N)
for k, th in enumerate(ths):
    keep = np.clip((v - th) * 14, 0, 1)
    a = (keep * 255).astype(np.uint8)
    rgba = np.dstack([np.full_like(a, 255)] * 3 + [a])
    Image.fromarray(rgba, "RGBA").save(OUT / f"dissolve_{k:02d}.png", optimize=True)

# particles: sample where the picture is, release when the threshold passes them
parts = []
ys, xs = rng.integers(0, H, 1400), rng.integers(0, W, 1400)
for x, y in zip(xs, ys):
    val = v[y, x]
    fr = float(np.interp(val, ths, np.arange(N)))
    parts.append([round(float(x) * 2, 1), round(float(y) * 2, 1), round(fr, 2), round(float(rng.uniform(1.2, 4.2)), 2),
                  round(float(rng.uniform(380, 1100)), 1), round(float(rng.uniform(-260, 60)), 1), round(float(rng.uniform(0, 1)), 3)])
json.dump({"frames": N, "fps": FPS, "particles": parts}, open(OUT / "dissolve.json", "w"), separators=(",", ":"))

# frost: blotchy white with fine crystals
f = noise(1024, 1024, [60, 20, 6], aniso=(1.0, 3.0))
fine = noise(1024, 1024, [2, 1], aniso=(1.0, 3.0))
a = np.clip((f - 0.35) * 1.8, 0, 1) * 0.75 + np.clip((fine - 0.55) * 3, 0, 1) * 0.35
a = (np.clip(a, 0, 1) * 255).astype(np.uint8)
Image.fromarray(np.dstack([np.full_like(a, 255)] * 3 + [a]), "RGBA").save(OUT / "frost.png", optimize=True)
print("ok", len(parts), "particles")
