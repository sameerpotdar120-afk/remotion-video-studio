"""Dark speck stats per box: count per 10^4 px, cover, length, share elongated (> 2:1) and their angle histogram.

Run: python3 tools/3d/specks.py <img> [<img> ...]   (boxes in reference px, edit BOXES)"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
def stats(path, box, thr=0.10):
    a = np.asarray(Image.open(path).convert('L').crop(box), float)
    bg = nd.gaussian_filter(a, 6)
    d = (bg - a) / bg                     # relative darkness
    m = d > thr
    lab, n = nd.label(m)
    out = []
    for i, sl in enumerate(nd.find_objects(lab), 1):
        ys, xs = np.nonzero(lab[sl] == i)
        if len(ys) < 3: continue
        c = np.cov(np.c_[xs, ys].T) if len(ys) > 2 else np.eye(2)
        w, v = np.linalg.eigh(c)
        L = 4 * np.sqrt(max(w[1], 1e-6)); Wd = 4 * np.sqrt(max(w[0], 1e-6))
        ang = np.degrees(np.arctan2(v[1, 1], v[0, 1])) % 180
        out.append((len(ys), L, Wd, ang, d[sl][lab[sl] == i].mean()))
    o = np.array(out).reshape(-1, 5)
    if not len(o):
        print(f'{path.split("/")[-1]:12s} n/1e4px   0.0 cover {m.mean()*100:4.1f}%'); return
    area = (box[2]-box[0])*(box[3]-box[1])/1e4
    el = o[o[:,1] > 2*o[:,2]] if len(o) else o
    print(f'{path.split("/")[-1]:12s} n/1e4px {len(o)/area:5.1f} cover {m.mean()*100:4.1f}%  len p50 {np.median(o[:,1]):4.1f} p90 {np.percentile(o[:,1],90):4.1f}'
          f'  elong {len(el)/max(len(o),1)*100:3.0f}%  ang(elong) hist0-180/30: {np.histogram(el[:,3], 6, (0,180))[0]}  depth {o[:,4].mean():.3f}')
BOXES = [(640,1000,900,1200),(560,500,860,700),(80,700,340,900),(100,1000,350,1200)]
for box in BOXES:
    print(box)
    for p in sys.argv[1:]: stats(p, box)
