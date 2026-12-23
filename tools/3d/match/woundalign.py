"""Wound-aligned profile error: per row, centre on each image's own wound (darkest smoothed point in a window) and
compare Lab profiles across +-HW px. Usage: woundalign.py <t> <ref_x0,ref_x1> <crop_x0,crop_y0> <ours_x0,ours_x1> names"""
import sys, numpy as np
from PIL import Image
from skimage.color import rgb2lab
HW = 45
t = sys.argv[1]; rx0, rx1 = map(int, sys.argv[2].split(',')); cx0, cy0 = map(int, sys.argv[3].split(','))
ox0, ox1 = map(int, sys.argv[4].split(','))
R = rgb2lab(np.asarray(Image.open(f'/home/user/ref56work/refvid/ref_{t}.png').convert('RGB')) / 255.)
def prof(lab, y, x0, x1):
    L = lab[y, x0:x1, 0]; k = np.convolve(L, np.ones(9) / 9, 'same'); c = x0 + int(np.argmin(k[5:-5])) + 5
    if c - HW < 0 or c + HW >= lab.shape[1]: return None
    return lab[y, c - HW:c + HW + 1]
def run(rrows, orows, O, name):
    d = []
    for yr, yo in zip(rrows, orows):
        a = prof(R, yr, rx0, rx1); b = prof(O, yo, ox0 - cx0, ox1 - cx0)
        if a is None or b is None: continue
        d.append(np.sqrt(((a - b) ** 2).sum(-1)).mean())
    print(f'{name:10s} aligned dE {np.mean(d):.3f}  core {np.mean([0]):.0f} rows {len(d)}')
# rows: the wound's length in each image, sampled evenly (the reference's ends and ours differ)
rt, rb = map(int, sys.argv[5].split(',')); ot, ob = map(int, sys.argv[6].split(','))
n = 40
rrows = np.linspace(rt, rb, n).astype(int); orows = np.linspace(ot, ob, n).astype(int)
for nm in sys.argv[7:]:
    O = rgb2lab(np.asarray(Image.open(f'/home/user/ref56work/b3d/crop/{nm}_p.png').convert('RGB')) / 255.)
    run(rrows, [y - cy0 for y in orows], O, nm)
