"""Measure the sky's height profile in a reference frame and print a BG_PROFILE for post.py.

The sky is not the same in every frame of a moving shot: as the camera tilts, the deep blue at the top grows or
shrinks. post.py paints the sky as a colour per height (BG_PROFILE='y:r,g,b;...'); this reads it from the frame.

usage: python3 skyprof.py ref.png [step=240] [margin=25]
Sky pixels: blue clearly above red (b > r + 25), at least `margin` px from any non-sky pixel (off the rim and the
blur halo). Each knot is the median over a band of +-step/2 rows; bands with too few sky pixels are skipped.
"""
import sys

import cv2
import numpy as np

ref = sys.argv[1]
step = int(sys.argv[2]) if len(sys.argv) > 2 else 240
margin = int(sys.argv[3]) if len(sys.argv) > 3 else 25

im = cv2.imread(ref)[..., ::-1].astype(np.float32)
h = im.shape[0]
sky = (im[..., 2] > im[..., 0] + 25).astype(np.uint8)
dist = cv2.distanceTransform(sky, cv2.DIST_L2, 5)
core = dist >= margin
knots = []
for y in range(step // 2, h, step):
    band = core[max(0, y - step // 2):y + step // 2]
    if band.sum() < 200:
        continue
    px = im[max(0, y - step // 2):y + step // 2][band]
    rgb = np.median(px, 0)
    knots.append(f'{int(y * 1920 / h)}:{int(rgb[0])},{int(rgb[1])},{int(rgb[2])}')
print(';'.join(knots))
