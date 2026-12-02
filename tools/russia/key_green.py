"""Key a Veo green-screen clip to a transparent WebM (VP9 + alpha) for the map scenes.

    python3 -I tools/russia/key_green.py <in.mp4> <out.webm> [lo hi]

Matte from green dominance (g - max(r, b)): fully opaque below `lo`, fully clear above `hi`. Spill is removed by
capping green at max(r, b) + a little. Specks the generator scattered on the backdrop (small connected blobs) are
dropped, and the generator's sparkle mark (a pale, semi-transparent star near the lower-right corner) is cleared:
inside its box any pixel that is still greenish is made transparent, so riders passing through keep their colours.
"""
import subprocess
import sys

import numpy as np
from scipy import ndimage

src, dst = sys.argv[1], sys.argv[2]
LO, HI = (float(sys.argv[3]), float(sys.argv[4])) if len(sys.argv) > 4 else (22.0, 58.0)
W, H, FPS = 1920, 1080, 24
STAR = (slice(850, 955), slice(1685, 1795))  # y, x box around the sparkle

dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                        "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", "18", "-row-mt", "1", "-auto-alt-ref", "0",
                        "-deadline", "good", "-cpu-used", "2", dst], stdin=subprocess.PIPE)
n = 0
while True:
    buf = dec.stdout.read(W * H * 3)
    if len(buf) < W * H * 3:
        break
    a = np.frombuffer(buf, np.uint8).reshape(H, W, 3).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    gs = g - np.maximum(r, b)
    alpha = np.clip(1 - (gs - LO) / (HI - LO), 0, 1)
    # the sparkle: pale green, clear it inside its box
    sub = gs[STAR]
    alpha[STAR] = np.where(sub > 8, 0, alpha[STAR])
    # drop specks: keep only connected regions of a real size
    solid = alpha > 0.35
    lab, k = ndimage.label(solid)
    if k:
        sizes = ndimage.sum(solid, lab, index=np.arange(1, k + 1))
        keep = np.zeros(k + 1, bool)
        keep[1:] = sizes >= 400
        alpha = alpha * ndimage.binary_dilation(keep[lab], iterations=3)
    alpha = ndimage.gaussian_filter(alpha, 0.6)
    # despill
    cap = np.maximum(r, b) + 6
    g2 = np.minimum(g, cap)
    out = np.dstack([r, g2, b, alpha * 255]).clip(0, 255).astype(np.uint8)
    enc.stdin.write(out.tobytes())
    n += 1
enc.stdin.close()
enc.wait()
print("frames", n, "->", dst)
