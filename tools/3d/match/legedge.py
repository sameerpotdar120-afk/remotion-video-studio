"""legedge.py ref.png render.jpg [rows]  - compare the near leg's left/right edge per row (sky = blue > red + 25).

Prints each row's edges, width and centre for both images, then the mean width ratio (ref/ours) and centre shift
(ref - ours, px at 1080x1920). Feed them to the camera affine: A' = s A, t' = s t + (1 - s) c + (dx, 0).
Found at 0.5 s (Dec 20): camsim framed the leg ~6% narrow and ~16 px right; fixing it took 9.14 -> 8.64.
"""
import sys
import numpy as np
from PIL import Image


def edges(path, rows):
    a = np.asarray(Image.open(path).convert('RGB').resize((1080, 1920))).astype(float)
    sky = a[..., 2] > a[..., 0] + 25
    out = []
    for y in rows:
        r = ~sky[y]
        x0 = int(np.argmax(r))
        x1 = x0 + int(np.argmax(~r[x0:]))
        out.append((y, x0, x1))
    return out


def main():
    ref, ours = sys.argv[1], sys.argv[2]
    rows = [int(v) for v in sys.argv[3].split(',')] if len(sys.argv) > 3 else [700, 900, 1100, 1300, 1500, 1700]
    er, eo = edges(ref, rows), edges(ours, rows)
    ratios, shifts = [], []
    for (y, a0, a1), (_, b0, b1) in zip(er, eo):
        wr, wo = a1 - a0, b1 - b0
        ok = wr > 50 and wo > 50
        print(f'y {y}: ref {a0}-{a1} w {wr}  ours {b0}-{b1} w {wo}' + ('' if ok else '  (skipped)'))
        if ok:
            ratios.append(wr / wo)
            shifts.append((a0 + a1) / 2 - (b0 + b1) / 2)
    if ratios:
        print(f'width ratio {np.mean(ratios):.3f}  centre shift {np.mean(shifts):+.1f} px')


if __name__ == '__main__':
    main()
