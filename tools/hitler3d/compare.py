"""Side by side: the drawing | our render composited on the drawing's own background | 50 % blend.

python3 -I compare.py ref.png render.png out.jpg [x0,y0,x1,y1] [scale]
The background is the drawing with the character inpainted away (cached next to ref as ref_bg.png).
"""
import os
import sys

import cv2
import numpy as np

ref, ren, out = sys.argv[1:4]
box = [int(v) for v in sys.argv[4].split(',')] if len(sys.argv) > 4 else None
sc = float(sys.argv[5]) if len(sys.argv) > 5 else 1.0
R = cv2.imread(ref)
bgp = os.path.splitext(ref)[0] + '_bg.png'
if not os.path.exists(bgp):
    lab = cv2.cvtColor(R, cv2.COLOR_BGR2LAB).astype(np.float32)
    ch = np.hypot(lab[..., 1] - 128, lab[..., 2] - 128)
    cand = ((lab[..., 0] < 35) | (ch > 22)).astype(np.uint8)
    m = cv2.dilate(cand, np.ones((31, 31), np.uint8))
    small = cv2.resize(R, (256, 384), interpolation=cv2.INTER_AREA)
    ms = cv2.resize(m, (256, 384), interpolation=cv2.INTER_NEAREST)
    bg = cv2.inpaint(small, ms, 12, cv2.INPAINT_TELEA)
    bg = cv2.GaussianBlur(cv2.resize(bg, (R.shape[1], R.shape[0]), interpolation=cv2.INTER_CUBIC), (0, 0), 6)
    cv2.imwrite(bgp, bg)
bg = cv2.imread(bgp).astype(np.float32)
Q = cv2.imread(ren, cv2.IMREAD_UNCHANGED)
if Q.shape[:2] != R.shape[:2]:
    Q = cv2.resize(Q, (R.shape[1], R.shape[0]), interpolation=cv2.INTER_AREA)
a = Q[..., 3:4].astype(np.float32) / 255
comp = (Q[..., :3].astype(np.float32) * a + bg * (1 - a)).clip(0, 255).astype(np.uint8)
cv2.imwrite(os.path.splitext(ren)[0] + '_comp.png', comp)
blend = cv2.addWeighted(R, 0.5, comp, 0.5, 0)
if box:
    x0, y0, x1, y1 = box
    R, comp, blend = R[y0:y1, x0:x1], comp[y0:y1, x0:x1], blend[y0:y1, x0:x1]
img = np.hstack([R, comp, blend])
if sc != 1:
    img = cv2.resize(img, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA if sc < 1 else cv2.INTER_CUBIC)
cv2.imwrite(out, img)
