"""Fit post.py's GRADE: per-channel linear-light gain/offset from matched regions of a render and the reference.

Run: python3 tools/3d/fit_grade.py <render.png> <reference.png>   (both 1080x1920 or the render at any scale)
"""
import sys
import numpy as np
from PIL import Image

# skin regions (x0, x1, y0, y1) away from the cut, the thread and the scissors: lit, mid and shadowed skin
REGIONS = [(150, 350, 900, 1100), (160, 330, 600, 800), (380, 480, 950, 1100), (640, 760, 950, 1050),
           (820, 900, 950, 1050), (880, 960, 1150, 1300), (250, 400, 1250, 1400)]


def fit(render, reference):
    b = np.asarray(Image.open(render).convert('RGB').resize((1080, 1920), Image.LANCZOS)).astype(float) / 255
    r = np.asarray(Image.open(reference).convert('RGB')).astype(float) / 255
    X = np.array([b[y0:y1, x0:x1].reshape(-1, 3).mean(0) for x0, x1, y0, y1 in REGIONS]) ** 2.2
    Y = np.array([r[y0:y1, x0:x1].reshape(-1, 3).mean(0) for x0, x1, y0, y1 in REGIONS]) ** 2.2
    out = {}
    for c, k in enumerate('rgb'):
        g, o = np.polyfit(X[:, c], Y[:, c], 1)
        out[k] = (round(float(g), 4), round(float(o), 4))
    pred = np.stack([X[:, c] * out[k][0] + out[k][1] for c, k in enumerate('rgb')], -1).clip(0, None) ** (1 / 2.2)
    err = np.abs(pred - Y ** (1 / 2.2)).mean() * 255
    return out, err


if __name__ == '__main__':
    g, e = fit(sys.argv[1], sys.argv[2])
    print('GRADE =', g, ' mean abs error', round(e, 1), 'levels')
