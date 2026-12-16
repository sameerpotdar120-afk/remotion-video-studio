"""Side by side: the drawing | our render on the drawing's own background | 50 % blend.

python3 -I compare.py <drawing.png> <render.png> <out.jpg> [x0,y0,x1,y1] [scale]
The background is the drawing with the character inpainted away (regions.py's background mask), cached as
<render dir>/bg.png. Outputs stay in scratch (never in the repo: the drawing is the creator's).
"""
import os
import sys

import cv2
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import regions as R  # noqa: E402

ref, ren, out = sys.argv[1:4]
box = [int(v) for v in sys.argv[4].split(',')] if len(sys.argv) > 4 and sys.argv[4] != '-' else None
sc = float(sys.argv[5]) if len(sys.argv) > 5 else 0.5
im, lab = R.load(ref)
bgp = os.path.join(os.path.dirname(os.path.abspath(ren)), 'bg.png')
if not os.path.exists(bgp):
    _, _, bg, _ = R.regions(im, lab)
    small = cv2.resize(im, None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA)
    hole = cv2.resize((~bg).astype(np.uint8), (small.shape[1], small.shape[0]), interpolation=cv2.INTER_NEAREST)
    hole = cv2.dilate(hole, np.ones((5, 5), np.uint8))
    fill = cv2.inpaint(small, hole, 9, cv2.INPAINT_TELEA)
    fill = cv2.GaussianBlur(cv2.resize(fill, (im.shape[1], im.shape[0]), interpolation=cv2.INTER_CUBIC), (0, 0), 6)
    b = np.where(bg[..., None], im, fill)
    cv2.imwrite(bgp, b)
B = cv2.imread(bgp)
r = cv2.imread(ren, cv2.IMREAD_UNCHANGED)
r = cv2.resize(r, (im.shape[1], im.shape[0]), interpolation=cv2.INTER_AREA)
a = r[..., 3:4].astype(np.float32) / 255
comp = (r[..., :3] * a + B * (1 - a)).astype(np.uint8)
blend = cv2.addWeighted(im, 0.5, comp, 0.5, 0)
tiles = [im, comp, blend]
if box:
    x0, y0, x1, y1 = box
    tiles = [t[y0:y1, x0:x1] for t in tiles]
v = np.hstack(tiles)
cv2.imwrite(out, cv2.resize(v, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 90])
