"""Count small bright bumps (3-25 px blobs 10% over a 15 px median) in a box. usage: bumps.py x0,y0,x1,y1 img1 [img2...] (crop jpgs placed at box)"""
import sys, numpy as np, cv2
from scipy import ndimage as nd
x0, y0, x1, y1 = map(int, sys.argv[1].split(','))
def count(a):
    L = a.mean(2); med = cv2.medianBlur(L.astype(np.uint8), 15).astype(float)
    m = (L > med * 1.10) & (a[..., 0] - a[..., 2] > 30) & (L > 60)
    lab, n = nd.label(m); s = nd.sum(m, lab, range(1, n + 1))
    return int(((s >= 3) & (s <= 25)).sum())
ref = cv2.imread(__import__('os').environ.get('REF', 'ref56.png'))[..., ::-1].astype(float)[y0:y1, x0:x1]
print('ref', count(ref))
for f in sys.argv[2:]:
    a = cv2.imread(f)[..., ::-1].astype(float)
    if a.shape[0] == 1920: a = a[y0:y1, x0:x1]
    print(f, count(a[:y1 - y0, :x1 - x0]))
