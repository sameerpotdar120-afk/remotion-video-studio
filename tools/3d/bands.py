"""Texture by band, direction and sign in one box, reference first.

    python3 tools/3d/bands.py ref.png x0,y0,x1,y1 ours.jpg [more.jpg ...]

Per scale s (0.7, 1.4, 2.8, 5.6 px: DoG s - 2s on Lab L): E = band std, r = d/dy^2 : d/dx^2 energy (above 1 = the
texture runs sideways), sk = skew (negative = dark specks or valleys, positive = pale blobs), b/L = how much yellower a
lighter patch is. Frames are resized to 1080x1920 first (crop renders: paste them into a full frame).
"""
import sys
import numpy as np
import cv2
from scipy import ndimage as ndi

ref = sys.argv[1]
x0, y0, x1, y1 = (int(v) for v in sys.argv[2].split(','))
P = 24
for f in [ref] + sys.argv[3:]:
    a = cv2.resize(cv2.imread(f), (1080, 1920), interpolation=cv2.INTER_AREA)
    A = cv2.cvtColor(a.astype(np.float32) / 255, cv2.COLOR_BGR2Lab)[y0 - P:y1 + P, x0 - P:x1 + P]
    out = []
    for s in (0.7, 1.4, 2.8, 5.6):
        full = [ndi.gaussian_filter(A[..., c], s) - ndi.gaussian_filter(A[..., c], 2 * s) for c in range(3)]
        d = [x[P:-P, P:-P] for x in full]
        L = d[0]
        gx = ndi.gaussian_filter1d(full[0], s, axis=1, order=1)[P:-P, P:-P]
        gy = ndi.gaussian_filter1d(full[0], s, axis=0, order=1)[P:-P, P:-P]
        sk = ((L - L.mean()) ** 3).mean() / L.std() ** 3
        out.append('s%.1f E%.2f r%.2f sk%+.2f b/L%+.2f' % (s, L.std(), (gy ** 2).mean() / (gx ** 2).mean(), sk,
                                                       (d[2] * L).mean() / (L * L).mean()))
    print('%-12s' % f.split('/')[-1][-12:], ' | '.join(out))
