"""Cut each turnaround view out of its flat background and measure it.

usage: python3 -I views.py OUTDIR front.jpg side.jpg back.jpg 34.jpg [--flood[=GAP]] [--bg=view:x,y;...] [--keepfull]
--flood: background is only the paper reachable from the frame edge without crossing ink (for characters whose
colours match the paper: C12c's grey beard sits 4 units from it, and the plain colour cut left it out). =GAP seals outline breaks up to GAP px first (default 5: none).
Writes OUTDIR/<view>_mask.png (character alpha) and OUTDIR/views.json (bbox, ground, centre line per view).
The GPT views are crops of one sheet: same scale and ground line, but neighbours' hands poke in at the edges and a
thin ground line runs under the feet, so we keep the component(s) that touch the central column and drop the line.
"""
import sys, json, os
import numpy as np, cv2

def bg_colour(im):
    b = np.concatenate([im[:40].reshape(-1, 3), im[-40:].reshape(-1, 3), im[:, :40].reshape(-1, 3), im[:, -40:].reshape(-1, 3)])
    return np.median(b, 0)

def cut(path, name=''):
    im = cv2.imread(path)[:, :, ::-1].astype(np.float32)
    h, w = im.shape[:2]
    SEEDED = np.zeros((h, w), np.uint8)   # named pockets stay background (the small-hole fill below refilled them)
    bg = bg_colour(im)
    d = np.linalg.norm(im - bg, axis=2)
    raw = (d > 22).astype(np.uint8)
    if FLOOD:
        ink = cv2.dilate((im.mean(2) < 90).astype(np.uint8), np.ones((5, 5), np.uint8))
        paper = ((d <= 22) & (ink == 0)).astype(np.uint8)
        # the outline has small breaks (C12c's back hair: the flood ran in through one and took the whole hair), so
        # find the outside with the ink thickened to seal breaks up to ~FLOOD_GAP px, then let it grow back over the
        # paper it lost next to the outline (geodesic: it can creep only that far through a sealed break)
        g = FLOOD_GAP
        seal = cv2.dilate(ink, np.ones((g, g), np.uint8)) if g > 5 else ink
        paper2 = ((d <= 22) & (seal == 0)).astype(np.uint8)
        n0, lab0, _, _ = cv2.connectedComponentsWithStats(paper2, 4)
        edge0 = np.unique(np.concatenate([lab0[0], lab0[-1], lab0[:, 0], lab0[:, -1]]))
        edge0 = edge0[edge0 > 0]
        out = np.isin(lab0, edge0).astype(np.uint8)
        for _ in range(g // 2 + 1):
            out = cv2.dilate(out, np.ones((3, 3), np.uint8)) & paper
        # the dilated ink sits 2 px into the paper all round the outline: the mask closes over it below
        raw = (1 - out).astype(np.uint8)
        # paper pockets the outline closes off (between the legs over the ground line, between an arm and the body)
        # can't be told from the beard's paper-grey cells by colour (both 2-5 units off the paper), so they are named:
        # --bg=view:x,y;view:x,y marks the paper region under each point as background
        seeds = [tuple(map(int, s.split(':')[1].split(','))) for s in BG_SEEDS if s.split(':')[0] == name]
        # (labelled with the sealed outline, then grown back like the outside: with the thin outline a pocket can
        # reach the hair through the same break)
        for x, y in seeds:
            if not lab0[y, x]:
                # a narrow pocket (C17's gap between chair leg and trouser) may be sealed at the seed: take the nearest
                # sealed-paper pixel within 60 px
                win = lab0[max(0, y - 60):y + 61, max(0, x - 60):x + 61]
                yy, xx = np.nonzero(win)
                if len(yy):
                    j = np.argmin((yy - min(60, y)) ** 2 + (xx - min(60, x)) ** 2)
                    x, y = int(xx[j] + max(0, x - 60)), int(yy[j] + max(0, y - 60))
            if lab0[y, x]:
                pk = (lab0 == lab0[y, x]).astype(np.uint8)
                for _ in range(g // 2 + 1):
                    pk = cv2.dilate(pk, np.ones((3, 3), np.uint8)) & paper
                raw[pk > 0] = 0
                SEEDED[pk > 0] = 1
            else:
                print(name, 'bg seed', (x, y), 'is not on paper')
    # a ground line drawn across the whole sheet: rows that are mostly ink (C03's is ~40 px thick, more than the
    # vertical opening below removes)
    full = raw.mean(1) > 0.7
    full[: int(h * 0.8)] = False      # only near the bottom: wide arms reach 70% too
    if KEEPFULL:                      # --keepfull: a seated character's chair rail spans 77% of the row (C17)
        full[:] = False
    raw[full] = 0
    m = cv2.morphologyEx(raw, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    # the ground line is a thin horizontal run under the feet: a vertical opening removes it (and other thin ink,
    # which is put back below from the raw mask next to the body)
    op = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_RECT, (1, 31)))
    # the character is the largest component; neighbours' hands poking in at the crop edges are separate ones
    n, lab, st, _ = cv2.connectedComponentsWithStats(op, 8)
    big = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    body = (lab == big).astype(np.uint8)
    # put back thin ink (outlines, rifle sling) touching the body, but not the ground line (rows below the feet)
    feet = np.nonzero(body.any(1))[0].max()
    back = cv2.dilate(body, np.ones((31, 31), np.uint8)) & m
    back[feet + 1:] = 0
    n2, lab2, st2, _ = cv2.connectedComponentsWithStats(np.maximum(body, back), 8)
    big2 = lab2[np.nonzero(body)[0][0], np.nonzero(body)[1][0]]
    m = (lab2 == big2).astype(np.uint8)
    # fill enclosed background smaller than 0.4% of the frame (gaps inside the outline); bigger enclosed gaps
    # (between arm and torso) and anything open to the frame edge stay background
    inv = (1 - m).astype(np.uint8)
    n3, lab3, st3, _ = cv2.connectedComponentsWithStats(inv, 4)
    edge = set(np.unique(np.concatenate([lab3[0], lab3[-1], lab3[:, 0], lab3[:, -1]])))
    for i in range(1, n3):
        if i not in edge and st3[i, cv2.CC_STAT_AREA] < 0.004 * h * w:
            m[lab3 == i] = 1
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    m[SEEDED > 0] = 0
    return im, m, bg

FLOOD = any(a.startswith('--flood') for a in sys.argv)
KEEPFULL = '--keepfull' in sys.argv
BG_SEEDS = [p for a in sys.argv if a.startswith('--bg=') for p in a[5:].split(';') if p]
FLOOD_GAP = int(next((a.split('=')[1] for a in sys.argv if a.startswith('--flood=')), '5'))


def main():
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    names = ['front', 'side', 'back', '34']
    info = {}
    for nm, p in zip(names, [a for a in sys.argv[2:] if not a.startswith('--')]):
        im, m, bg = cut(p, nm)
        ys, xs = np.nonzero(m)
        info[nm] = dict(path=os.path.abspath(p), w=int(m.shape[1]), h=int(m.shape[0]), top=int(ys.min()), bottom=int(ys.max()),
                        left=int(xs.min()), right=int(xs.max()), bg=[float(v) for v in bg],
                        clip_l=bool(m[:, 0].any()), clip_r=bool(m[:, -1].any()))
        cv2.imwrite(os.path.join(out, nm + '_mask.png'), m * 255)
        print(nm, info[nm]['top'], info[nm]['bottom'], info[nm]['left'], info[nm]['right'], 'h', info[nm]['bottom'] - info[nm]['top'], 'clip', info[nm]['clip_l'], info[nm]['clip_r'])
    json.dump(info, open(os.path.join(out, 'views.json'), 'w'), indent=1)

if __name__ == "__main__":
    main()
