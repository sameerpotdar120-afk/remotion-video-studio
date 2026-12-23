"""Trace a reference frame's strand network as centre lines with a radius, for STRANDS in scene_v2.py (Dec 18).
The 20-24 s tissue network is raised rounded tubes lying over the closed seam. Raised from a height map (LEG_VEIN) at
2-3 mm the leg mesh turned them into stepped blocks, and at 0.7 mm they sat down in our trench as flat paint. This
keeps their shape as curves instead: mask -> skeleton -> polylines in reference pixels, radius from the distance
transform. The scene casts each point along its own camera ray onto the skin and lays a bevelled curve there.
usage: python3 match/strandtrace.py ref.png out.npz [orange|mask:<png>]
  VEINMAP_ORANGE='rmin,gmax,bmax,rgmin' as in veinmap.py; STRAND_MINLEN (px, default 12) drops shorter spurs.
The trace is fitted from the reference: it stays with the private maps, never in the repo."""
import os, sys
import numpy as np, cv2
from scipy import ndimage as ndi
from skimage.morphology import skeletonize

ref, out = sys.argv[1], sys.argv[2]
mode = sys.argv[3] if len(sys.argv) > 3 else 'orange'
a = cv2.imread(ref)
b, g, r = (a[..., i].astype(int) for i in range(3))
if mode == 'orange':
    _ro = [float(v) for v in os.environ.get('VEINMAP_ORANGE', '200,130,80,110').split(',')]
    m = (r > _ro[0]) & (g < _ro[1]) & (b < _ro[2]) & (r - g > _ro[3])
elif mode.startswith('mask:'):
    m = cv2.imread(mode[5:], cv2.IMREAD_GRAYSCALE) > 127
else:
    sys.exit('mode: orange | mask:<png>')
m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3)))
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5)))
# drop specks
n, lb, st, _ = cv2.connectedComponentsWithStats(m)
m = np.isin(lb, [i for i in range(1, n) if st[i, 4] >= 60])
dist = ndi.distance_transform_edt(m)
sk = skeletonize(m)
H, W = sk.shape
NB = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]
ys, xs = np.nonzero(sk)
on = set(zip(ys.tolist(), xs.tolist()))
def nbrs(p):
    return [(p[0] + dy, p[1] + dx) for dy, dx in NB if (p[0] + dy, p[1] + dx) in on]
deg = {p: len(nbrs(p)) for p in on}
nodes = {p for p, k in deg.items() if k != 2}
seen = set()
lines = []
def walk(p0, p1):
    path = [p0, p1]
    prev, cur = p0, p1
    while cur not in nodes:
        nx = [q for q in nbrs(cur) if q != prev and q not in path[-3:]]
        if not nx:
            break
        prev, cur = cur, nx[0]
        path.append(cur)
    return path
for p in nodes:
    for q in nbrs(p):
        e = (p, q)
        if e in seen:
            continue
        path = walk(p, q)
        for i in range(len(path) - 1):
            seen.add((path[i], path[i + 1])); seen.add((path[i + 1], path[i]))
        lines.append(path)
# loops with no node
rest = on - {p for l in lines for p in l}
while rest:
    p = rest.pop(); nb = nbrs(p)
    if not nb:
        continue
    path = walk(p, nb[0]); lines.append(path); rest -= set(path)
minlen = float(os.environ.get('STRAND_MINLEN', 12))
pts, offs = [], [0]
for l in lines:
    P = np.array([(x, y, dist[y, x]) for y, x in l], float)
    L = np.hypot(*np.diff(P[:, :2], axis=0).T).sum()
    end_spur = deg[l[0]] == 1 or deg[l[-1]] == 1
    if L < minlen and end_spur:
        continue
    # light smoothing of the centre line and radius (skeleton pixels zig-zag)
    if len(P) > 5:
        for c in range(3):
            P[2:-2, c] = np.convolve(P[:, c], np.ones(5) / 5, 'same')[2:-2]
    pts.append(P); offs.append(offs[-1] + len(P))
pts = np.vstack(pts) if pts else np.zeros((0, 3))
np.savez_compressed(out, pts=pts.astype(np.float32), offs=np.array(offs, np.int64), shape=np.array([H, W]))
print('mask px', int(m.sum()), '| skeleton px', len(on), '| lines', len(offs) - 1, '| points', len(pts),
      '| radius px median %.1f max %.1f' % (np.median(pts[:, 2]) if len(pts) else 0, pts[:, 2].max() if len(pts) else 0))
