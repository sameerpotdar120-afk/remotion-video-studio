"""Erase a hero frame's occluder corrections from the tone maps (skin_ery.png, skin_ery_fine.png) for another frame.

Fitted on the hero frame (ref56, scissors in), the tone maps brighten the skin under the scissors' shadows; with the
scissors gone (7.0 s) that shows as pink, shadow-shaped stains the capped, blurred tone rounds can't erase. Where ours
is clearly pinker/lighter than the reference (blurred 4 px), the texels are marked in UV and refilled by normalized
convolution from the unmarked texels around them. Writes both maps in place: run it on a NEW cache copy.
usage (from tools/3d, CAM_SIM/CAM_DAZ as for the render): SKIN_MAPS=<cache> python3 match/unstain.py ref.png ours.jpg [box x0,y0,x1,y1]"""
import os, sys, json
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys_argv = sys.argv[:]; sys.argv = sys.argv[:1] + ['a', 'b']
import fit_skin_tone as F
sys.argv = sys_argv
CACHE = os.environ['SKIN_MAPS']
R = cv2.cvtColor(cv2.imread(sys.argv[1]), cv2.COLOR_BGR2LAB).astype(float)
O = cv2.cvtColor(cv2.resize(cv2.imread(sys.argv[2]), (R.shape[1], R.shape[0])), cv2.COLOR_BGR2LAB).astype(float)
Rb, Ob = (cv2.GaussianBlur(x, (0, 0), 4) for x in (R, O))
dL, da = Ob[..., 0] - Rb[..., 0], Ob[..., 1] - Rb[..., 1]                # OpenCV Lab: L 0-255, a offset 128
# both signs: the corrections brightened the shadow cores AND darkened their rims (f070e kept a dark outline)
m = (np.abs(da) > float(os.environ.get('UNSTAIN_DA', 6))) | (np.abs(dL) > float(os.environ.get('UNSTAIN_DL', 14)))
if len(sys.argv) > 3:
    x0, y0, x1, y1 = (int(v) for v in sys.argv[3].split(','))
    box = np.zeros_like(m); box[y0:y1, x0:x1] = True; m &= box
m = ndi.binary_opening(m, iterations=2); m = ndi.binary_dilation(m, iterations=6)
print('stain px', int(m.sum()))
leg, cam = F.rig.setup(F.Leg, F.suture.plan)
meta = json.load(open(os.path.join(CACHE, 'skin_meta.json')))
ys, xs = np.nonzero(m[::2, ::2]); ys *= 2; xs *= 2
for name, nu, nv in (('skin_ery.png', 96, 128), ('skin_ery_fine.png', 384, 512)):
    F.NU, F.NV = nu, nv
    _, cnt, _ = F.splat(leg, cam, meta, xs, ys, np.ones((len(xs), 1)))
    bad = ndi.binary_dilation(cnt > 0, iterations=1)
    p = os.path.join(CACHE, name)
    M = np.asarray(Image.open(p).convert('RGB')).astype(float)[::-1]
    w = (~bad).astype(float); s = 3.0 if nu > 100 else 1.5
    fill = np.stack([ndi.gaussian_filter(M[..., c] * w, s * 4) for c in range(3)], -1) / np.maximum(ndi.gaussian_filter(w, s * 4), 1e-6)[..., None]
    M2 = np.where(bad[..., None], fill, M)
    Image.fromarray(np.clip(M2[::-1] + 0.5, 0, 255).astype(np.uint8)).save(p)
    print(name, 'texels refilled', int(bad.sum()))
