"""WW2 Short, scene 1 ("What if Germany won World War II?"): composite the GPT plates, the three.js flag
and the camera move into 1080x1920 frames at 60 fps.

usage: python3 -I compose.py WORKDIR FLAGDIR OUT.mp4 [--frames 162] [--stills 0,80,161]
WORKDIR holds w_full.png / w_bg.png (the GPT plates at 2160x3840) and sil.npy (the dictator's matte).

Measured on the reference's first shot (0-2.7 s): one linear 2D zoom of the whole frame, 9.12 % per second,
anchored near the top of the frame (no easing, no rotation); its flag waves with a 0.52 s cycle; its clouds
drift; the soldier is still. We do the same, with the clouds drifting right (with the wind) and the sky a
touch slower than the land (a little depth).
"""
import sys, subprocess
import numpy as np, cv2

argv = sys.argv[1:]
WD, FD, OUT = argv[:3]
def opt(n, d): return argv[argv.index(n) + 1] if n in argv else d
NF = int(opt('--frames', 162)); FPS = 60
STILLS = [int(s) for s in opt('--stills', '').split(',') if s]

full = cv2.imread(f'{WD}/w_full.png').astype(np.float32)
bg = cv2.imread(f'{WD}/w_bg.png').astype(np.float32)
sil = np.load(f'{WD}/sil.npy').astype(np.float32)
sil = cv2.GaussianBlur(sil, (0, 0), 1.0)
H, W = bg.shape[:2]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

def sstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)

# land and everything on it come from the full plate; the sky behind comes from the empty plate (moving)
A = np.maximum(sil, sstep(1780, 1860, yy))[..., None]
# clouds drift with the wind, fading out toward the hills and around the sun (which stays put behind his head)
SUN = (935, 496)
V = 30.0 * (1 - sstep(1350, 1800, yy)) * (1.15 - 0.3 * yy / 1800)          # work px per second
rs = np.hypot(xx - SUN[0], yy - SUN[1])
WGT = V * sstep(280, 680, rs)

ZOOM, ZOOM_SKY = 0.0912, 0.080            # per second; the sky a little slower than the land
AX, AY = 1150.0, 40.0                     # zoom anchor in work px (top, between his head and the flag)
INK = np.array([16, 22, 35], np.float32)  # the art's dark brown outline (BGR)

# grass blades in front of the pole's foot
bx0, bx1, by0, by1 = 1490, 1610, 2030, 2115
lab = cv2.cvtColor(full[by0:by1, bx0:bx1].astype(np.uint8), cv2.COLOR_BGR2LAB).astype(np.float32)
OCC = (((lab[..., 1] < 132) | (lab[..., 0] < 85)) & (yy[by0:by1, bx0:bx1] >= 2045)).astype(np.float32)
OCC = cv2.GaussianBlur(OCC, (0, 0), 0.8)[..., None]

def inked(rgba, hw=4.0):
    """Lay a dark outline of half-width hw px across the silhouette, like the GPT art's ink."""
    col = rgba[..., :3].astype(np.float32); a = rgba[..., 3].astype(np.float32) / 255
    m = (a >= 0.5).astype(np.uint8)
    din = cv2.distanceTransform(m, cv2.DIST_L2, 5); dout = cv2.distanceTransform(1 - m, cv2.DIST_L2, 5)
    d = np.where(m > 0, din, -dout)
    ink = np.clip(hw + 0.5 - np.abs(d), 0, 1)
    col = col * (1 - ink[..., None]) + INK * ink[..., None]
    return col, np.maximum(a, ink)

# the plates' paper grain (fixed to the plate like everything in the GPT image), laid over the 3D flag and pole
_l = cv2.cvtColor(full.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
GRAIN = np.clip((_l - cv2.GaussianBlur(_l, (0, 0), 1.6)) / 255.0, -0.12, 0.12)

def place(base, col, a, x0, y0, grain=0.9):
    h, w = a.shape
    col = col * (1 + grain * GRAIN[y0:y0 + h, x0:x0 + w, None])
    sub = base[y0:y0 + h, x0:x0 + w]
    sub[:] = sub * (1 - a[..., None]) + col * a[..., None]

def frame(i):
    t = i / FPS
    s, ss = 1 + ZOOM * t, 1 + ZOOM_SKY * t
    r = ss / s
    mx = AX + (xx - AX) / r - WGT * t
    my = AY + (yy - AY) / r
    sky = cv2.remap(bg, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    img = full * A + sky * (1 - A)
    # pole, the grass over its foot, then the flag (crop origin 1350, 350 as in flag.html)
    pole = cv2.imread(f'{FD}/pole_{i:04d}.png', cv2.IMREAD_UNCHANGED)
    flag = cv2.imread(f'{FD}/flag_{i:04d}.png', cv2.IMREAD_UNCHANGED)
    c, a = inked(pole, 3.5); place(img, c, a, 1350, 350)
    sub = img[by0:by1, bx0:bx1]; sub[:] = sub * (1 - OCC) + full[by0:by1, bx0:bx1] * OCC
    c, a = inked(flag, 4.0); place(img, c, a, 1350, 350)
    img = img * (1 - sil[..., None]) + full * sil[..., None]
    # camera: zoom s about the anchor, rendered at work res then halved (area filter, no shimmer)
    M = np.float32([[s, 0, AX - AX * s], [0, s, AY - AY * s]])
    cam = cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    out = cv2.resize(cam, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    return np.clip(out, 0, 255).astype(np.uint8)

if STILLS:
    for i in STILLS:
        cv2.imwrite(OUT.replace('.mp4', f'_{i:04d}.png'), frame(i))
    sys.exit()

ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W // 2}x{H // 2}',
                       '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '14',
                       '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
for i in range(NF):
    ff.stdin.write(frame(i).tobytes())
    if i % 20 == 0: print('frame', i, flush=True)
ff.stdin.close(); ff.wait()
print('done', OUT)
