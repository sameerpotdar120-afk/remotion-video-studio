# directional skin detail: energy of d/dy vs d/dx of a 1-5 px band-pass in a box. usage: skin_orient.py x0,y0,x1,y1 img[@ox,oy] ...
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, sobel
V = ''   # images are given as full paths
box = tuple(int(v) for v in sys.argv[1].split(','))
for f in sys.argv[2:]:
    nm, _, off = f.partition('@')
    a = np.asarray(Image.open(V + nm).convert('L'), float)
    ox, oy = (int(v) for v in off.split(',')) if off else (0, 0)
    b = gf(a, 1.0) - gf(a, 5.0)
    x0, y0, x1, y1 = box[0] - ox, box[1] - oy, box[2] - ox, box[3] - oy
    gy, gx = sobel(b, 0)[y0:y1, x0:x1], sobel(b, 1)[y0:y1, x0:x1]
    ey, ex = (gy ** 2).mean(), (gx ** 2).mean()
    dark = (b[y0:y1, x0:x1] < -2.5).mean()
    print('%-18s horiz-lines energy %.1f  vert %.1f  ratio %.2f  bandpass std %.2f  dark<-2.5 %.3f' % (f, ey, ex, ey / ex, b[y0:y1, x0:x1].std(), dark))
