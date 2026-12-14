"""Row-by-row silhouette extents of the reference vs a 2x front render (head crop py 20-380 or full)."""
import sys
import numpy as np
from PIL import Image
ref, ren, y0 = sys.argv[1], sys.argv[2], int(sys.argv[3])
rows = [int(v) for v in sys.argv[4].split(',')]
a = np.asarray(Image.open(ref).convert('RGB')).astype(float)
b = np.asarray(Image.open(ren).convert('RGB')).astype(float)
def ext(img, y, scale):
    row = img[y]
    bg = (img[y, 2:8].mean(0) + img[y, -8:-2].mean(0)) / 2
    m = np.abs(row - bg).sum(1) > 40
    xs = np.where(m)[0]
    return (xs.min() / scale, xs.max() / scale) if len(xs) else (None, None)
for py in rows:
    r = ext(a, py, 1)
    q = ext(b, (py - y0) * 2, 2)
    f = lambda v: '  -  ' if v is None else '%5.1f' % v
    d = '' if None in r + q else ' dL %+5.1f dR %+5.1f' % (q[0] - r[0], q[1] - r[1])
    print(py, 'ref', f(r[0]), f(r[1]), ' ren', f(q[0]), f(q[1]), d)
