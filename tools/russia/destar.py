"""Remove the Veo/Gemini sparkle watermark from Veo clips, exactly.

The sparkle is a white star laid over the picture at about 30% opacity, always at the same spot: centred at
(0.906 W, 0.833 H). Because it is a fixed white overlay, it can be subtracted: picture = (frame - a*255) / (1 - a),
where a is the star's opacity at each pixel. That brings back the real texture under the star (no blur patch).
At 1080p the mark also has a bright rim and a dark shadow line, so the fit learns opacity and colour per pixel.

  fit:    python3 -I tools/russia/destar.py fit <width> <clip.mp4 ...>
          learns the opacity map from frames where the area around the star is smooth (sky, snow, water, night)
          and saves tools/russia/star_<width>.npz
  apply:  python3 -I tools/russia/destar.py <clip.mp4 ...>
          originals are kept in <dir>/orig/; cleaned files replace them under the same name.
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.ndimage import binary_dilation, binary_erosion, gaussian_filter

HERE = Path(__file__).parent


def probe(p: Path) -> tuple[int, int, str]:
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries",
                          "stream=width,height,r_frame_rate", "-of", "json", str(p)],
                         capture_output=True, text=True, check=True).stdout
    s = json.loads(out)["streams"][0]
    return s["width"], s["height"], s["r_frame_rate"]


def box(w: int, h: int) -> tuple[int, int, int]:
    r = round(w * 0.0375)                      # 48 px at 1280, 72 px at 1920
    return round(w * 0.906) - r, round(h * 0.833) - r, 2 * r


def crops(p: Path, x0: int, y0: int, n: int) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-vf", f"crop={n}:{n}:{x0}:{y0}",
                          "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, n, n, 3).astype(np.float64)


def fit(width: int, clips: list[Path]) -> None:
    """Per pixel, the mark is an affine change: frame = s * picture + c (s = 1 - opacity, c = opacity * mark colour).
    The fill is a white star, but at 1080p it also has a brighter rim and a thin dark shadow line, so both s and c
    are learned for every pixel by regressing the frame on the background (a plane fitted to the smooth ring)."""
    w, h, _ = probe(clips[0])
    x0, y0, n = box(w, h)
    r = n // 2
    yy, xx = np.mgrid[0:n, 0:n]
    ring = np.maximum(abs(xx - r + .5), abs(yy - r + .5)) > r - round(n * 0.1)
    A = np.c_[np.ones(ring.sum()), xx[ring], yy[ring]]
    Af = np.stack([np.ones((n, n)), xx, yy], -1)
    bgs, frames = [], []
    for c in clips:
        for f in crops(c, x0, y0, n):
            g = f.mean(-1)
            coef = np.linalg.lstsq(A, g[ring], rcond=None)[0]
            if (g[ring] - A @ coef).std() < 2.5:        # smooth background around the star
                bgs.append(Af @ coef)
                frames.append(g)
    if not bgs:
        sys.exit("no frames with a smooth background around the star in these clips; add clips with sky, snow or water")
    bg, g = np.array(bgs), np.array(frames)
    bm, gm = bg.mean(0), g.mean(0)
    sl = ((bg - bm) * (g - gm)).sum(0) / np.maximum(((bg - bm) ** 2).sum(0), 1e-6)
    ic = gm - sl * bm
    mark = (abs(1 - sl) > 0.03) | (abs(ic) > 4)
    mark[ring] = False
    sl[~mark], ic[~mark] = 1.0, 0.0
    np.savez(HERE / f"star_{width}.npz", s=sl, c=ic)
    print(f"fitted {width}px mark from {len(bg)} frames (background range {bg.min():.0f}-{bg.max():.0f}), "
          f"min s {sl.min():.3f}, {mark.sum()} px")


def destar(p: Path) -> None:
    orig = p.parent / "orig" / p.name
    if not orig.exists():
        orig.parent.mkdir(exist_ok=True)
        shutil.copy2(p, orig)
    w, h, fps = probe(orig)
    m = np.load(HERE / f"star_{w}.npz")
    sl, ic = m["s"][..., None], m["c"][..., None]
    x0, y0, n = box(w, h)
    # the star's outline is a sub-pixel line that video compression smears, so after subtracting, a thin band along
    # it is refilled from its neighbours (a normalised blur that ignores the band itself)
    mark = (m["s"] != 1) | (m["c"] != 0)
    k = max(1, round(w / 960))                          # 1 px at 720p, 2 px at 1080p
    band = binary_dilation(mark, iterations=k) & ~binary_erosion(mark, iterations=k)
    keep = (~band).astype(np.float64)
    den = gaussian_filter(keep, 1.2 * k)
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", str(orig), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                           stdout=subprocess.PIPE)
    tmp = p.with_suffix(".tmp.mp4")
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}",
                            "-r", fps, "-i", "-", "-i", str(orig), "-map", "0:v", "-map", "1:a?", "-c:v", "libx264",
                            "-crf", "12", "-preset", "slow", "-pix_fmt", "yuv420p", "-c:a", "copy", str(tmp)],
                           stdin=subprocess.PIPE)
    size = w * h * 3
    while True:
        buf = dec.stdout.read(size)
        if len(buf) < size:
            break
        fr = np.frombuffer(buf, np.uint8).reshape(h, w, 3).copy()
        c = fr[y0:y0 + n, x0:x0 + n].astype(np.float64)
        clean = (c - ic) / sl
        for ch in range(3):
            fill = gaussian_filter(clean[..., ch] * keep, 1.2 * k) / np.maximum(den, 1e-6)
            clean[..., ch][band] = fill[band]
        fr[y0:y0 + n, x0:x0 + n] = np.clip(clean, 0, 255).round().astype(np.uint8)
        enc.stdin.write(fr.tobytes())
    enc.stdin.close()
    dec.wait()
    if enc.wait() != 0:
        sys.exit(f"encode failed: {p}")
    tmp.replace(p)
    print(f"{p.name}: {w}x{h} cleaned")


if __name__ == "__main__":
    if sys.argv[1] == "fit":
        fit(int(sys.argv[2]), [Path(a) for a in sys.argv[3:]])
    else:
        for arg in sys.argv[1:]:
            destar(Path(arg))
