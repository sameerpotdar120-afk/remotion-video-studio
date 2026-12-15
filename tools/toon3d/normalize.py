"""Put separately generated turnaround views on one canvas: same size, scale and ground line.

usage: python3 -I normalize.py OUTDIR PREFIX front.jpg side.jpg back.jpg 34.jpg [--scale s] [--ground 7065]
       [--w 2880] [--h 7680]

The pipeline (views.py onwards) assumes the views are crops of one sheet: 2880x7680, the same scale and the same
ground line. Later characters came as separate GPT images (C14: 5120x7680 each, soles 7326-7467), so each is cut
from its background (views.cut), scaled by one shared factor (by default the largest that fits the widest view
into the canvas with a 60 px margin), placed with its soles on the ground row and centred on its own mask, and
filled with its background colour. Writes OUTDIR/PREFIX_<view>.jpg and OUTDIR/PREFIX_norm.json (scale, shifts),
so a point in a source image maps to the canvas as (x * s + dx, y * s + dy).
"""
import sys, os, json
import numpy as np, cv2

argv = sys.argv[1:]


def opt(n, d):
    return argv[argv.index(n) + 1] if n in argv else d


OUT, PRE = argv[0], argv[1]
SRC = argv[2:6]
W, H = int(opt('--w', 2880)), int(opt('--h', 7680))
GROUND = int(opt('--ground', 7065))
sys.argv = [sys.argv[0]]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from views import cut  # noqa: E402  (views.py runs main() only as a script)

os.makedirs(OUT, exist_ok=True)
cuts = [cut(p) for p in SRC]
ext = []
for im, m, bg in cuts:
    ys, xs = np.nonzero(m)
    ext.append((xs.min(), xs.max(), ys.min(), ys.max()))
widest = max(x1 - x0 for x0, x1, _, _ in ext)
tallest = max(y1 - y0 for _, _, y0, y1 in ext)
s = float(opt('--scale', min((W - 120) / widest, (GROUND - 60) / tallest, 1.0)))
info = dict(scale=s, ground=GROUND, views={})
for nm, p, (im, m, bg), (x0, x1, y0, y1) in zip(('front', 'side', 'back', '34'), SRC, cuts, ext):
    sm = cv2.resize(im, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    dx = int(round(W / 2 - (x0 + x1) / 2 * s))
    dy = int(round(GROUND - y1 * s))
    M = np.float32([[1, 0, dx], [0, 1, dy]])
    can = cv2.warpAffine(sm, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT,
                         borderValue=[float(v) for v in bg])
    cv2.imwrite(os.path.join(OUT, '%s_%s.jpg' % (PRE, nm)), can[:, :, ::-1].astype(np.uint8),
                [cv2.IMWRITE_JPEG_QUALITY, 95])
    info['views'][nm] = dict(src=os.path.basename(p), dx=dx, dy=dy)
    print(nm, 'scale %.4f dx %d dy %d' % (s, dx, dy))
json.dump(info, open(os.path.join(OUT, PRE + '_norm.json'), 'w'), indent=1)
