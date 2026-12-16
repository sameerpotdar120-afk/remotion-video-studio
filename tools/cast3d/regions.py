"""Split a cast drawing (the creator's GPT character sheets, 1024x1536) into ink-bounded regions.

python3 -I regions.py <drawing.png> <out_dir>

Writes out_dir/regions.npz (label image, ink mask, background mask, Lab image) and out_dir/regions.png: every
region over 150 px numbered at its centroid, so the character's config (chars/<id>.json) can name its parts by
seed points. The drawings stay out of the repo; only the configs (seed coordinates) are committed.

Ink = L* < 26 (cv2 Lab, 0-255): the drawn lines are L 0-15, and the darkest painted cloth (Churchill's black suit)
is L 33-44, so a black coat is a region, not ink. Background = the non-ink regions touching the frame, plus any
enclosed region whose colour matches the background's smooth gradient there (the gaps between a stick arm and
the body).
"""
import os
import sys

import cv2
import numpy as np

INK_L = 26


def load(path):
    im = cv2.imread(path)
    lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
    return im, lab


def bg_model(lab, mask):
    """Quadratic fit of the background's Lab over (x, y) from the pixels in mask."""
    H, W = mask.shape
    yy, xx = np.nonzero(mask)
    sel = np.random.default_rng(0).choice(len(yy), min(len(yy), 40000), replace=False)
    yy, xx = yy[sel], xx[sel]

    def basis(x, y):
        x, y = x / W, y / H
        return np.stack([np.ones_like(x), x, y, x * x, x * y, y * y], -1)
    coef = np.linalg.lstsq(basis(xx.astype(float), yy.astype(float)), lab[yy, xx], rcond=None)[0]
    gy, gx = np.indices((H, W))
    return basis(gx.astype(float), gy.astype(float)) @ coef


def regions(im, lab):
    H, W = lab.shape[:2]
    L = lab[..., 0]
    ink = (L < INK_L).astype(np.uint8)
    # painted near-black cloth (a chest in deep shade, a black coat) is wide; the drawn lines are at most ~18 px
    wide = cv2.morphologyEx(ink, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25)))
    n, lb, st, _ = cv2.connectedComponentsWithStats(wide)
    wide = np.isin(lb, [i for i in range(1, n) if st[i, 4] >= 600]).astype(np.uint8)
    # background: pixels close to the backdrop's smooth gradient that connect to the frame. A region's outline
    # can be drawn as an orange rim stroke instead of black ink, so "connected to the frame" alone leaks.
    H, W = L.shape
    yy, xx = np.indices((H, W))
    edge = ((yy < 50) | (yy > H - 51) | (xx < 50) | (xx > W - 51)) & (ink == 0)
    model = bg_model(lab, edge)
    for _ in range(2):
        diff = np.linalg.norm(lab - model, axis=-1)
        cand = ((diff < 14.0) & (ink == 0)).astype(np.uint8)
        cand = cv2.morphologyEx(cand, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        nb, lb = cv2.connectedComponents(cand, connectivity=4)
        bd = np.unique(np.r_[lb[0], lb[-1], lb[:, 0], lb[:, -1]])
        bg = np.isin(lb, bd[bd > 0])
        model = bg_model(lab, bg)
    diff = np.linalg.norm(lab - model, axis=-1)
    reg = ((ink == 0) & ~bg).astype(np.uint8)
    n, lbl, st, cen = cv2.connectedComponentsWithStats(reg, connectivity=4)
    # the wide dark blobs become regions of their own (merging them with what they touch would join, say, a
    # pupil's eye white to the face through the pupil)
    nw, lw = cv2.connectedComponents(wide, connectivity=4)
    lbl = np.where(wide > 0, lw + n - 1, lbl)
    n = n + nw - 1
    st = np.zeros((n, 5), np.int64)
    ids, cnt = np.unique(lbl, return_counts=True)
    st[ids, 4] = cnt
    ink = ink & (1 - wide)
    # enclosed backdrop (between a stick arm and the body): a whole region of the backdrop's colour
    for i in range(1, n):
        m = lbl == i
        if 40 < st[i, 4] < 60000 and np.median(diff[m]) < 9.0:
            bg |= m
    lbl[bg] = 0
    lbl[ink > 0] = -1
    return lbl, ink.astype(bool), bg, model


def draw_map(im, lbl, path):
    v = (im * 0.55).astype(np.uint8)
    ids = np.unique(lbl)
    ids = ids[ids > 0]
    rng = np.random.default_rng(1)
    col = {i: rng.integers(60, 255, 3) for i in ids}
    over = v.copy()
    for i in ids:
        over[lbl == i] = col[i]
    v = cv2.addWeighted(v, 0.55, over, 0.45, 0)
    for i in ids:
        m = (lbl == i)
        a = int(m.sum())
        if a < 150:
            continue
        ys, xs = np.nonzero(m)
        # a point inside the region (the centroid can fall outside a curved one)
        d = cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 3)
        y, x = np.unravel_index(np.argmax(d), d.shape)
        s = str(i)
        cv2.putText(v, s, (int(x) - 6 * len(s), int(y) + 5), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 0), 3)
        cv2.putText(v, s, (int(x) - 6 * len(s), int(y) + 5), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (255, 255, 255), 1)
    cv2.imwrite(path, v)


def main():
    src, out = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    im, lab = load(src)
    lbl, ink, bg, model = regions(im, lab)
    np.savez_compressed(os.path.join(out, 'regions.npz'), lbl=lbl, ink=ink, bg=bg)
    draw_map(im, lbl, os.path.join(out, 'regions.png'))
    ids = np.unique(lbl)
    print('regions: %d, ink %.1f%%, background %.1f%%' % ((ids > 0).sum(), 100 * ink.mean(), 100 * bg.mean()))


if __name__ == '__main__':
    main()
