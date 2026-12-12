"""Fit the key light's angles (rig.sun_travel_cut: inc, tilt) from cast shadows, outside Blender, in seconds.

  python3 key_fit.py ringb INCS TILTS
      Ring B (rigid, outline measured) cast along each key: its shadow's top edge and its x extent at rows 1790-1810.
      Compare with the reference's blob (read it off a 2x crop). Env HB: ring B heights (m), TW: its twists. Validate first: at the render's own key the
      numbers must match that render (Dec 12: model 1704 / 537-619 against the render's 1705 / 539-619).
  python3 key_fit.py loops IMAGE INCS TILTS [--thread=dump.npz]
      The thread (dump it once: DEBUG_THREAD=dump.npz blender ... scene_v2.py, it stops after the dump; the thread
      ignores the light) cast onto the skin, against IMAGE's shadow mask in ROI (env, default the loops right of the cut).
      Prints IoU and a symmetric chamfer distance. Env SAVE=out.png writes the mask and an overlay per key
      (blue = image, green = model). Validate on a render (it must recover that render's key), and read the
      overlays: the reference's loops are not ours, so a low score at the right key is normal there; the direction
      of each loop's shadow streak is the reliable cue.
INCS / TILTS are comma lists in degrees. Run from tools/3d."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from leg import Leg
import suture, rig

leg, cam = rig.setup(Leg, suture.plan)


def key_dir(inc, tilt):
    k = np.asarray(rig.sun_travel_cut(cam, inc, tilt), float)
    return k / np.linalg.norm(k)


def ringb(incs, tilts):
    import scissors as SC
    for hb, tw in [(float(a), float(b)) for a in os.environ.get('HB', str(rig.SC_HEIGHTS['ringB'])).split(',')
                   for b in os.environ.get('TW', str(rig.SC_TWIST_B)).split(',')]:
      pose = rig.ScissorPose(cam, leg, heights={'ringB': hb}, twist_b=tw)
      plates, rings, caps, dims = SC.build(pose.s)
      W = pose.to_world(np.asarray(rings['B']).reshape(-1, 3), 'B')
      for inc in incs:
        for tl in tilts:
            S = rig.cast_to_skin(leg, W, key_dir(inc, tl)); J = cam.project(S[np.isfinite(S[:, 0])])
            band = J[(J[:, 1] > 1790) & (J[:, 1] < 1810)]
            xl, xr = (np.percentile(band[:, 0], 1), np.percentile(band[:, 0], 99)) if len(band) else (np.nan,) * 2
            print('ringB %.4f twist %.1e inc %5.1f tilt %+5.1f  top %6.1f  x %6.1f..%6.1f'
                  % (hb, tw, inc, tl, np.percentile(J[:, 1], 1), xl, xr), flush=True)


def loops(image, incs, tilts, thread):
    import cv2
    from scipy import ndimage as nd
    T = np.load(thread)
    T = T['path'] if hasattr(T, 'files') else T
    x0, y0, x1, y1 = (int(v) for v in os.environ.get('ROI', '560,420,800,1300').split(','))
    frac = float(os.environ.get('FRAC', 0.82))
    im = cv2.imread(image).astype(float); c = im[y0:y1, x0:x1]; L = c.mean(2)
    skin = (L <= 175) & ~(c[..., 2] > c[..., 1] * 1.9) & (L > 20)        # not thread, not the cut's red
    lit = nd.percentile_filter(np.where(skin, L, 0.0), 85, size=41)
    ref = nd.binary_opening(skin & (cv2.blur(L, (5, 5)) < frac * lit), iterations=1)
    dr = nd.distance_transform_edt(~ref)
    save = os.environ.get('SAVE')
    if save:
        cv2.imwrite(save, (ref * 255).astype(np.uint8))
    res = []
    for inc in incs:
        for tl in tilts:
            S = rig.cast_to_skin(leg, T, key_dir(inc, tl)); ok = np.isfinite(S[:, 0])
            J = cam.project(S[ok]); J0 = cam.project(T[ok])
            J = np.round(J[np.hypot(*(J - J0).T) > 3]).astype(int)         # only thread lifted off the skin shows
            m = np.zeros(L.shape, np.uint8)
            g = (J[:, 0] >= x0) & (J[:, 0] < x1) & (J[:, 1] >= y0) & (J[:, 1] < y1)
            m[J[g, 1] - y0, J[g, 0] - x0] = 1
            m = cv2.dilate(m, np.ones((7, 7), np.uint8)).astype(bool) & skin
            r = ref & skin
            iou = (m & r).sum() / max((m | r).sum(), 1)
            ch = 0.5 * (dr[m].mean() + nd.distance_transform_edt(~m)[r].mean()) if m.any() and r.any() else 99
            res.append((ch, inc, tl, iou))
            print('inc %5.1f tilt %+5.1f  IoU %.3f  chamfer %.2f px' % (inc, tl, iou, ch), flush=True)
            if save:
                vis = np.dstack([r * 255, m * 255, np.zeros(L.shape)]).astype(np.uint8)
                cv2.imwrite(save.replace('.png', '_%g_%g.png' % (inc, tl)), vis)
    print('best (chamfer, inc, tilt, IoU)', min(res))


if __name__ == '__main__':
    fl = lambda s: [float(v) for v in s.split(',')]
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    opts = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--'))
    if args[0] == 'ringb':
        ringb(fl(args[1]), fl(args[2]))
    elif args[0] == 'loops':
        loops(args[1], fl(args[2]), fl(args[3]), opts.get('thread', 'thread.npz'))
    else:
        sys.exit(__doc__)
