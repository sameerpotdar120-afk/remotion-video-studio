"""Mean CIEDE2000 over 60 px cells, any reference frame. usage: gridf.py ref.png img1 [img2...]  (sky = blue cells of the ref)"""
import sys, numpy as np
from PIL import Image
from skimage.color import rgb2lab, deltaE_ciede2000
def cells(f):
    a = np.asarray(Image.open(f).convert('RGB').resize((1080, 1920)), float) / 255
    return rgb2lab(a.reshape(32, 60, 18, 60, 3).mean((1, 3))), a
R, ra = cells(sys.argv[1])
sky = ((ra[..., 2] - ra[..., 0] > 0.27) & (ra[..., 2] > 0.78)).reshape(32, 60, 18, 60).mean((1, 3)) > 0.5
for f in sys.argv[2:]:
    C, _ = cells(f)
    D = deltaE_ciede2000(R.reshape(-1, 3), C.reshape(-1, 3)).reshape(32, 18)
    print('%-12s all %.3f  sky(%d) %.2f  rest %.3f' % (f.split('/')[-1], D.mean(), sky.sum(), D[sky].mean() if sky.any() else 0, D[~sky].mean()))
