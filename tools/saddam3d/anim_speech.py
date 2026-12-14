"""3-second rally-speech shot, animated pose to pose (loops at 30 fps, 90 frames).

Acting: he shouts three stressed words to the crowd on screen right. Each stress has an anticipation (the fist
pulls back, the body coils, the chin lifts), a fast hit (fist punches up, head snaps down, brows up, mouth
wide), an overshoot and a settle. His right hand waves the whole time: the forearm swings from the elbow, the
wrist drags behind it and the fingers drag behind the wrist. Between the phrases he takes a breath, glances at
the camera with his eyes first and his head after, blinks on the turn, and his fist relaxes and clenches again.
Hair and moustache are springs on the head's motion. Lip sync: a mouth shape per syllable.

blender -b out/saddam/rigged.blend -P tools/saddam3d/anim_speech.py -- <out_dir> [--res 1280x720]
        [--frames 1-90] [--stills 1,20,56]
Renders RGBA PNGs (transparent background); tools/saddam3d/encode.sh makes the mp4 and the alpha mov.
"""
import math
import os
import sys

import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pose  # noqa: E402

argv = sys.argv[sys.argv.index('--') + 1:]
OUT = os.path.abspath(argv[0])
RES = argv[argv.index('--res') + 1] if '--res' in argv else '1280x720'
FR = argv[argv.index('--frames') + 1] if '--frames' in argv else '1-90'
F0, F1 = (int(v) for v in FR.split('-'))
FPS = 30
N = 90                                   # loop length in frames; frame f (1-based) is time x = f - 1


# ------------------------------------------------------------------ periodic keyframe tracks
class Track:
    """Keys (frame, value[, 'flat']) over a loop of N frames, cubic Hermite through them. Tangents are
    Catmull-Rom (auto) unless the key is 'flat' (ease in and out: holds, extremes)."""

    def __init__(self, keys):
        ks = sorted(((k[0] % N, k[1], len(k) > 2 and k[2] == 'flat') for k in keys))
        self.f = [k[0] for k in ks]
        self.v = [k[1] for k in ks]
        self.flat = [k[2] for k in ks]
        n = len(ks)
        self.m = []
        for i in range(n):
            if self.flat[i] or n < 3:
                self.m.append(0.0)
                continue
            fp, vp = self.f[i - 1], self.v[i - 1]
            fn, vn = self.f[(i + 1) % n], self.v[(i + 1) % n]
            dfp = (self.f[i] - fp) % N or N
            dfn = (fn - self.f[i]) % N or N
            self.m.append((vn - vp) / (dfp + dfn))

    def __call__(self, x):
        x %= N
        n = len(self.f)
        i = max(j for j in range(n) if self.f[j] <= x) if x >= self.f[0] else n - 1
        j = (i + 1) % n
        span = (self.f[j] - self.f[i]) % N or N
        t = ((x - self.f[i]) % N) / span
        h00, h10 = 2 * t ** 3 - 3 * t ** 2 + 1, t ** 3 - 2 * t ** 2 + t
        h01, h11 = -2 * t ** 3 + 3 * t ** 2, t ** 3 - t ** 2
        return h00 * self.v[i] + h10 * span * self.m[i] + h01 * self.v[j] + h11 * span * self.m[j]


def spring(src, freq, damp, gain=1.0):
    """Periodic damped spring following src(x) (frames): returns a function giving (spring - src) * gain,
    i.e. the lag/overshoot to add as secondary motion. Simulated over 4 loops so the loop is seamless."""
    w = 2 * math.pi * freq / FPS
    sub = 4
    x, v = src(0), 0.0
    out = [0.0] * N
    for loop in range(4):
        for f in range(N):
            for k in range(sub):
                tgt = src(f + k / sub)
                a = -w * w * (x - tgt) - 2 * damp * w * v
                v += a / sub
                x += v / sub
            if loop == 3:
                out[f] = (x - src(f + 1)) * gain
    return lambda xf: out[(int(round(xf)) - 1) % N]


# ------------------------------------------------------------------ the performance
HITS = (20, 56, 74)                      # stressed words (frames)

# lip sync: (frame, open, wide, round); 0 open = lips together
VIS = [(0, 0, 0, 0), (3, 0, 0, 0), (6, 0.8, 0, 0), (9, 0.45, 1, 0), (12, 0.6, 0, 0.9), (15, 0.08, 0, 0),
       (17, 0.35, 0, 0), (20, 1.0, 0.2, 0), (24, 0.5, 0.9, 0), (27, 0.28, 0, 0), (30, 0.68, 0, 0.9),
       (33, 0.42, 0.8, 0), (36, 0.0, 0, 0), (44, 0.0, 0, 0), (46, 0.75, 0, 0), (49, 0.35, 0, 1),
       (52, 0.5, 1, 0), (54, 0.22, 0, 0), (56, 1.0, 0.25, 0), (60, 0.62, 0, 0.9), (63, 0.45, 1, 0),
       (66, 0.0, 0, 0), (69, 0.6, 0.3, 0), (72, 0.3, 0, 0), (74, 1.0, 0.2, 0), (78, 0.88, 0.3, 0),
       (82, 0.5, 0, 0.8), (85, 0.0, 0, 0)]
MOUTH_OPEN = Track([(f, o) for f, o, w, r in VIS])
MOUTH_WIDE = Track([(f, w) for f, o, w, r in VIS])
MOUTH_ROUND = Track([(f, r) for f, o, w, r in VIS])


def hit_curve(antic=-0.35, overshoot=0.18):
    """A stress envelope over the three hits: 0 rest, antic below 0 before, 1 at the hit, overshoot, settle."""
    keys = []
    for h in HITS:
        keys += [(h - 9, 0.0, 'flat'), (h - 4, antic, 'flat'), (h, 1.0, 'flat'), (h + 3, 1.0 - overshoot),
                 (h + 6, 0.62), (h + 11, 0.12)]
    # the last two hits are close: drop the rest keys that would fall inside the previous settle
    keys = [k for k in keys if not (k[1] == 0.0 and any(0 < k[0] - h < 12 for h in HITS))]
    return Track(keys)


STRESS = hit_curve()


def STRESS_LATE(x):                      # the body follows the fist by 2 frames
    return STRESS(x - 2)


def STRESS_HEAD(x):
    return STRESS(x - 1)


# head: toward the crowd (screen right, +), to the camera on the pause (the eyes get there first), back again
HEAD_TURN = Track([(0, 7, 'flat'), (14, 9), (30, 5), (38, 6, 'flat'), (43, -1, 'flat'), (49, 1), (58, 8),
                   (70, 10), (80, 6, 'flat')])
HEAD_TILT = Track([(0, 1.5), (22, -2.0), (40, 2.5, 'flat'), (60, -1.5), (78, 1.0)])
EYE_LOOK = Track([(0, 0, 'flat'), (38, 0, 'flat'), (40, -1, 'flat'), (50, -1, 'flat'), (52, 0, 'flat')])
BLINK = Track([(0, 0, 'flat'), (39, 0, 'flat'), (41, 1, 'flat'), (42, 1, 'flat'), (45, 0, 'flat'),
               (84, 0, 'flat'), (86, 0.9, 'flat'), (88, 0, 'flat')])
BREATH = Track([(0, 0.2), (36, 0, 'flat'), (42, 1, 'flat'), (52, 0.4), (80, 0.1)])
FIST_RELAX = Track([(0, 0, 'flat'), (34, 0, 'flat'), (40, 1, 'flat'), (45, 1, 'flat'), (50, 0, 'flat')])
# the wave: forearm angle from the elbow (deg), 4 swings over the loop, smaller on the hits
WAVE_AMP = Track([(0, 1.0), (20, 0.75), (34, 1.0), (56, 0.7), (66, 1.0), (74, 0.7), (84, 1.0)])


def wave_angle(x):
    return 15.0 * WAVE_AMP(x) * math.sin(2 * math.pi * 4 * x / N)


WAVE_LAG = spring(wave_angle, freq=2.6, damp=0.35, gain=1.0)            # the wrist drags behind
FINGER_LAG = spring(lambda x: wave_angle(x) + WAVE_LAG(x), freq=3.4, damp=0.4, gain=0.8)


def head_angles(x):
    s = STRESS_HEAD(x)
    nod = 7.0 * s + 1.8 * math.sin(2 * math.pi * 6 * x / N) * MOUTH_OPEN(x) - 2.0 * BREATH(x)
    return nod, HEAD_TURN(x), HEAD_TILT(x)


HAIR = [spring(lambda x, i=i: head_angles(x)[i], freq=2.0, damp=0.30, gain=0.85) for i in range(3)]
MUST = spring(lambda x: head_angles(x)[0] + 6 * MOUTH_OPEN(x), freq=3.2, damp=0.35, gain=0.7)


def pose_frame(x):
    pose.reset()
    s, sb = STRESS(x), STRESS_LATE(x)
    br = BREATH(x)
    # hips: slow weight shift; chest: coil on the anticipation, lean into the hit, breathe on the pause
    ph = 2 * math.pi * x / N
    pose.rot_multi('hips', [((0, 1, 0), 1.2 * math.sin(ph + 0.6)), ((0, 0, 1), 1.5 * math.sin(ph))])
    pose.rot_multi('chest', [((1, 0, 0), 2.0 + 5.0 * sb - 1.5 * br), ((0, 1, 0), -1.5 * sb),
                             ((0, 0, 1), 3.0 + 3.0 * sb)])
    nod, turn, tilt = head_angles(x)
    pose.rot_multi('neck', [((1, 0, 0), 0.35 * nod), ((0, 0, 1), 0.35 * turn)])
    pose.rot_multi('head', [((1, 0, 0), 0.65 * nod), ((0, 0, 1), 0.65 * turn), ((0, 1, 0), tilt)])
    pose.rot_multi('hair', [((1, 0, 0), HAIR[0](x)), ((0, 0, 1), HAIR[1](x)), ((0, 1, 0), HAIR[2](x))])
    # mouth, then the moustache riding the upper lip on a spring
    k = max(0.0, MOUTH_OPEN(x))
    pose.mouth(k, MOUTH_WIDE(x), MOUTH_ROUND(x))
    pose.rot_world('must', (1, 0, 0), -2.2 * k + MUST(x))
    # brows: angry; they jump up just before each hit and lift with the breath
    pre = max(0.0, STRESS(x + 2))
    for side, sg in (('R', -1), ('L', 1)):
        up = 0.004 * pre + 0.002 * br - 0.0015 - 0.0018 * max(0.0, -s)
        pose.move_world('brow.' + side, (0, 0, up))
        pose.rot_world('brow.' + side, (0, 1, 0), sg * (6.0 - 7.0 * pre))
    # eyes: on the crowd; a saccade to the lens on the pause (before the head gets there); blinks
    look = EYE_LOOK(x)
    for side in ('R', 'L'):
        move_pupil(side, 0.009 * look + 0.0005 * math.sin(2 * math.pi * 7 * x / N), 0.0006 * s)
    bl = max(0.0, min(1.0, BLINK(x)))
    if bl > 0.01:
        for side in ('R', 'L'):
            pose.scale_world_z('eye.' + side, 1 - 0.92 * bl)
    # his right arm: raised, waving from the elbow; the wrist and the fingers drag
    wa = wave_angle(x)
    pose.aim2('shoulder.R', (-0.88, 0.0, 0.46 + 0.04 * math.sin(2 * math.pi * 4 * x / N - 0.5)), (0, -1, 0))
    pose.aim2('upperarm.R', (-0.80, -0.24, 0.56 + 0.02 * s), (0, -1, 0))
    a = math.radians(-28 + wa)
    fd = Vector((math.sin(a), -0.20, math.cos(a))).normalized()
    pose.aim2('forearm.R', fd, (0, -1, -0.1))
    b = math.radians(WAVE_LAG(x) - 4)
    hd = Matrix.Rotation(b, 3, (0, 1, 0)) @ fd
    pose.aim2('hand.R', hd, Vector((0.15, -1, 0.1)).normalized(), rest_normal=pose._hand_axes('R')[2])
    fl = FINGER_LAG(x)
    pose.fingers('R', 'open', lag=(0.15 * abs(fl), 0.25 * abs(fl), 0.2 * abs(fl)), sway=fl)
    # his left arm: the fist, pulled back on the anticipation, punched up on the hit, settling between
    lift = max(0.0, s)
    back = max(0.0, -s) / 0.35
    pose.aim2('shoulder.L', (0.97, 0.0, -0.12 + 0.30 * lift - 0.06 * back), (0, -1, 0))
    pose.aim2('upperarm.L', (0.46 + 0.30 * lift, -0.34 - 0.10 * lift + 0.15 * back,
                             -0.84 + 0.40 * lift - 0.05 * back), (0, -1, 0))
    el = math.radians(52 + 46 * lift - 16 * back + 3 * math.sin(2 * math.pi * 9 * x / N))
    # out to his side as it rises, so the punch goes up beside the head, never across the face
    fdl = Vector((0.16 + 0.30 * lift, -math.cos(el), math.sin(el))).normalized()
    pose.aim2('forearm.L', fdl, (0, -0.5, -0.9))
    cock = math.radians(14 * back - 10 * lift)          # wrist cocked back in the wind-up, snapped on the hit
    hdl = Vector((0.08, -math.cos(el + cock), math.sin(el + cock))).normalized()
    pose.aim2('hand.L', hdl, Vector((-0.55, -0.83, 0.0)).normalized(), rest_normal=pose._hand_axes('L')[2])
    pose.fingers('L', pose.mix_hand('fist', 'relaxed', 0.75 * FIST_RELAX(x)))


# ------------------------------------------------------------------ pupils that ride the eye white
EYES = {}


def eye_setup():
    pose.reset()
    dg = bpy.context.evaluated_depsgraph_get()
    for ob in bpy.data.objects:
        if ob.type != 'MESH' or ob.parent_type != 'BONE':
            continue
        for s in ('R', 'L'):
            if ob.parent_bone == 'eye.' + s and ob.name.startswith('eye_'):
                me = ob.evaluated_get(dg).to_mesh()
                mw = ob.matrix_world
                EYES.setdefault(s, {})['bvh'] = BVHTree.FromPolygons(
                    [mw @ v.co for v in me.vertices], [tuple(p.vertices) for p in me.polygons])
            if ob.parent_bone == 'pupil.' + s and ob.name.startswith('pupil_'):
                cs = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
                lo = Vector([min(c[i] for c in cs) for i in range(3)])
                hi = Vector([max(c[i] for c in cs) for i in range(3)])
                EYES.setdefault(s, {}).update(c=(lo + hi) / 2, r=(hi.x - lo.x) / 2)


def _surf_y(s, x, z):
    e = EYES[s]
    hit = e['bvh'].ray_cast(Vector((x, e['c'].y - 0.2, z)), Vector((0, 1, 0)))
    return hit[0].y if hit[0] is not None else None


def move_pupil(s, dx, dz):
    """Slide a pupil over its eye white (head space) instead of through it; the leading edge is checked too
    so it never sinks under the white at the corners."""
    e = EYES[s]
    c, r = e['c'], e['r']
    dy = 0.0
    for off in (0.0, math.copysign(r * 0.8, dx) if dx else 0.0):
        y0, y1 = _surf_y(s, c.x + off, c.z), _surf_y(s, c.x + off + dx, c.z + dz)
        if y0 is not None and y1 is not None:
            dy = min(dy, y1 - y0)
    arm = pose.arm()
    eb = arm.pose.bones['eye.' + s]
    rot = (eb.matrix @ arm.data.bones['eye.' + s].matrix_local.inverted()).to_3x3()
    pose.move_world('pupil.' + s, rot @ Vector((dx, dy - 0.0002, dz)))


# ------------------------------------------------------------------ camera: a low medium shot; he sits left of
# centre with room on the right for the crowd he is talking to
def setup_camera(scene):
    cam = bpy.data.cameras.new('SHOT')
    cam.lens = 50
    cam.sensor_width = 36
    ob = bpy.data.objects.new('SHOT', cam)
    scene.collection.objects.link(ob)
    scene.camera = ob
    return ob


def place_camera(ob, x, frame):
    ph = 2 * math.pi * x / N
    dist = 3.75 - 0.05 * (0.5 - 0.5 * math.cos(ph))
    ang = math.radians(-8 + 2.0 * math.sin(ph))
    tgt = Vector((0.08, 0.0, 1.44 + 0.01 * math.sin(ph)))
    ob.location = (math.sin(ang) * dist + 0.08, -math.cos(ang) * dist, 1.12)
    ob.rotation_euler = (tgt - Vector(ob.location)).to_track_quat('-Z', 'Y').to_euler()
    ob.keyframe_insert('location', frame=frame)
    ob.keyframe_insert('rotation_euler', frame=frame)


def main():
    sc = bpy.context.scene
    w, h = (int(v) for v in RES.split('x'))
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.resolution_percentage = 100
    sc.render.use_border = False
    sc.render.fps = FPS
    sc.frame_start, sc.frame_end = F0, F1
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.cycles.samples = 24
    cam = setup_camera(sc)
    eye_setup()
    for f in range(1, N + 1):
        x = f - 1
        pose_frame(x)
        pose.key_all(f)
        pose.key_mouth(f)
        place_camera(cam, x, f)
    os.makedirs(OUT, exist_ok=True)
    sc.render.filepath = os.path.join(OUT, 'f_')
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'speech.blend'))
    if '--stills' in argv:
        for f in (int(v) for v in argv[argv.index('--stills') + 1].split(',')):
            sc.frame_set(f)
            sc.render.filepath = os.path.join(OUT, 'still_%03d.png' % f)
            bpy.ops.render.render(write_still=True)
        return
    bpy.ops.render.render(animation=True)


main()
