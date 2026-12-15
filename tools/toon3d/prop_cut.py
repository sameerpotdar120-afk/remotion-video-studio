"""Cut a prop's outline out of a drawing (Blender's Python has no OpenCV, so assemble.py calls this).

usage: python3 -I prop_cut.py IMAGE MASK SPEC.json OUT.json
SPEC: {"poly": [[X,Y],...], "colors": "wood_metal" | null}. OUT: {"contour": [[X,Y],...]} in image px.
"""
import sys, json
import numpy as np, cv2



def cut_mask(im, m, poly, colors=None, close=21):
    """The prop's pixels: inside the character mask and the polygon (and, for wood_metal, brown or dark)."""
    pm = np.zeros(m.shape, np.uint8)
    cv2.fillPoly(pm, [np.array(poly, np.int32)], 1)
    cut = m & (pm > 0)
    if colors == 'wood_metal':
        # the polygon also takes in bits of the hand and jacket: keep brown wood and dark metal/ink only
        f = im[:, :, ::-1].astype(int)
        lum = f.mean(2)
        brown = (f[:, :, 0] - f[:, :, 2] > 35) & (lum < 150)
        cut &= brown | (lum < 70)
    elif colors == 'wood_metal_khaki':
        # a rifle on a khaki uniform (C03): the sleeve passes the brown test too (143,103,54), but wood is redder
        # (G/R 0.60 against the khaki's 0.72); the metal is grey (133,120,111); a pale belt crossing the stock
        # (214,182,133) stays on the card, as drawn; skin (R 245+) does not
        f = im[:, :, ::-1].astype(float)
        R, G_, B = f[:, :, 0], f[:, :, 1], f[:, :, 2]
        lum = f.mean(2); gr = G_ / (R + 1)
        wood = (gr < 0.66) & (R - B > 35) & (lum < 150)
        grey = (f.max(2) - f.min(2) < 35) & (lum < 170)
        belt = (lum > 150) & (gr > 0.75) & (R - B > 50) & (R < 235)
        cut &= wood | grey | belt | (lum < 70)
    elif colors == 'skin':
        # a drawn hand (built in 3D): its skin only; the ink round it is taken by the caller's dilation
        f = im[:, :, ::-1].astype(int)
        cut &= (f[:, :, 0] > 200) & (f[:, :, 1] > 150) & (f[:, :, 0] - f[:, :, 2] > 40)
    cut = cv2.morphologyEx(cut.astype(np.uint8), cv2.MORPH_OPEN, np.ones((15, 15), np.uint8))
    n_, lab, st, _ = cv2.connectedComponentsWithStats(cut, 8)
    cut = (lab == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    # close: a pale highlight on a metal band fails the colour test and left a notch in the outline
    cut = cv2.morphologyEx(cut, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (close, close)))
    cut &= (pm > 0).astype(np.uint8)
    ff = cut.copy()
    cv2.floodFill(ff, np.zeros((cut.shape[0] + 2, cut.shape[1] + 2), np.uint8), (0, 0), 1)
    cut[ff == 0] = 1
    return cut > 0


if __name__ == '__main__':
    img, mask, spec_p, out = sys.argv[1:5]
    spec = json.load(open(spec_p))
    im = cv2.imread(img)
    m = cv2.imread(mask, 0) > 127
    cut = cut_mask(im, m, spec['poly'], spec.get('colors')).astype(np.uint8)
    cs, _ = cv2.findContours(cut, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    c = max(cs, key=cv2.contourArea)
    c = cv2.approxPolyDP(c, 3.0, True)[:, 0, :]
    json.dump(dict(contour=c.tolist(), area=int(cut.sum())), open(out, 'w'))
    print('contour', len(c), 'area', int(cut.sum()))
