"""Remove the small "Veo" text mark from 720p Veo clips (bottom-right corner), the same exact way destar.py removes
the star: the mark is a fixed semi-transparent white overlay, so per pixel frame = s * picture + c, and the picture
comes back as (frame - c) / s. A thin band along the letter edges (smeared by compression) is refilled from its
neighbours.

  fit:    python3 -I tools/alexander/deveo.py fit <clip.mp4 ...>      -> tools/alexander/veotext_<width>.npz
  apply:  python3 -I tools/alexander/deveo.py <clip.mp4 ...>          originals stay in <dir>/orig/
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.ndimage import binary_dilation, binary_erosion, gaussian_filter

HERE = Path(__file__).parent
# the box around the mark at 1280x720 (mark itself: x 1243-1263, y 695-703); scaled for other widths
BOX720 = (1232, 686, 44, 28)


def probe(p: Path) -> tuple[int, int, str]:
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries",
                          "stream=width,height,r_frame_rate", "-of", "json", str(p)],
                         capture_output=True, text=True, check=True).stdout
    s = json.loads(out)["streams"][0]
    return s["width"], s["height"], s["r_frame_rate"]


def box(w: int) -> tuple[int, int, int, int]:
    k = w / 1280
    return tuple(round(v * k) for v in BOX720)


def crops(p: Path, x0: int, y0: int, bw: int, bh: int) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-vf", f"crop={bw}:{bh}:{x0}:{y0}",
                          "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, bh, bw, 3).astype(np.float64)


def fit(clips: list[Path]) -> None:
    w, h, _ = probe(clips[0])
    x0, y0, bw, bh = box(w)
    yy, xx = np.mgrid[0:bh, 0:bw]
    ring = (xx < 5) | (xx >= bw - 5) | (yy < 5) | (yy >= bh - 5)
    A = np.c_[np.ones(ring.sum()), xx[ring], yy[ring]]
    Af = np.stack([np.ones((bh, bw)), xx, yy], -1)
    bgs, frames = [], []
    for c in clips:
        for f in crops(c, x0, y0, bw, bh):
            g = f.mean(-1)
            coef = np.linalg.lstsq(A, g[ring], rcond=None)[0]
            if (g[ring] - A @ coef).std() < 2.5:
                bgs.append(Af @ coef)
                frames.append(g)
    if len(bgs) < 50:
        sys.exit(f"only {len(bgs)} frames with a smooth corner; add clips with sky, water or plain ground there")
    bg, g = np.array(bgs), np.array(frames)
    bm, gm = bg.mean(0), g.mean(0)
    sl = ((bg - bm) * (g - gm)).sum(0) / np.maximum(((bg - bm) ** 2).sum(0), 1e-6)
    ic = gm - sl * bm
    mark = (abs(1 - sl) > 0.03) | (abs(ic) > 4)
    mark[ring] = False
    mark &= binary_dilation(sl < 0.8, iterations=2)    # keep only the letters and their rim, not fitting noise
    sl[~mark], ic[~mark] = 1.0, 0.0
    np.savez(HERE / f"veotext_{w}.npz", s=sl, c=ic)
    print(f"fitted {w}px mark from {len(bg)} frames, min s {sl.min():.3f}, max c {ic.max():.1f}, {mark.sum()} px")


def clean(p: Path) -> None:
    orig = p.parent / "orig" / p.name
    if not orig.exists():
        orig.parent.mkdir(exist_ok=True)
        shutil.copy2(p, orig)
    w, h, fps = probe(orig)
    m = np.load(HERE / f"veotext_{w}.npz")
    sl, ic = m["s"][..., None], m["c"][..., None]
    x0, y0, bw, bh = box(w)
    mark = (m["s"] != 1) | (m["c"] != 0)
    band = binary_dilation(mark, iterations=1) & ~binary_erosion(mark, iterations=1)
    keep = (~band).astype(np.float64)
    den = gaussian_filter(keep, 1.2)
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
        c = (fr[y0:y0 + bh, x0:x0 + bw].astype(np.float64) - ic) / sl
        for ch in range(3):
            fill = gaussian_filter(c[..., ch] * keep, 1.2) / np.maximum(den, 1e-6)
            c[..., ch][band] = fill[band]
        fr[y0:y0 + bh, x0:x0 + bw] = np.clip(c, 0, 255).round().astype(np.uint8)
        enc.stdin.write(fr.tobytes())
    enc.stdin.close()
    dec.wait()
    if enc.wait() != 0:
        sys.exit(f"encode failed: {p}")
    tmp.replace(p)
    print(f"{p.name}: {w}x{h} cleaned")


if __name__ == "__main__":
    if sys.argv[1] == "fit":
        fit([Path(a) for a in sys.argv[2:]])
    else:
        for arg in sys.argv[1:]:
            clean(Path(arg))
