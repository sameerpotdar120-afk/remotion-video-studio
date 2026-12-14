"""3-second speech clip: right hand raised and waving to the crowd, left fist pumping on the stressed words,
talking mouth and moustache, nods and turns, brows, a glance and a blink, hair lagging the head. Loops.

blender -b out/saddam/rigged.blend -P tools/saddam3d/anim_speech.py -- <out_dir> [--res 1280x720] [--frames 1-90]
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
T = 3.0                       # loop length, seconds
TAU = 2 * math.pi


def per(t, cycles, phase=0.0):
    """Sine that completes a whole number of cycles over the loop."""
    return math.sin(TAU * cycles * t / T + phase)


def bump(t, c, rise=0.06, fall=0.30):
    """Quick attack, slower decay around time c (wrapped for the loop)."""
    d = (t - c + T / 2) % T - T / 2
    if d < -rise:
        return 0.0
    if d < 0:
        return 0.5 - 0.5 * math.cos(math.pi * (d + rise) / rise)
    return math.exp(-d / fall) * (1 + 0.25 * math.sin(d * 28) * math.exp(-d / 0.12))


def smooth01(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


PUMPS = (0.55, 1.42, 2.30)            # stressed words: fist pump, brows up, head drop
PAUSE = (1.30, 1.52)


def talk_env(t):
    a = smooth01((t - 0.05) / 0.12) * (1 - smooth01((t - PAUSE[0]) / 0.08))
    b = smooth01((t - PAUSE[1]) / 0.08) * (1 - smooth01((t - 2.78) / 0.12))
    return max(a, b)


def jaw_deg(t):
    syl = 0.5 + 0.5 * math.sin(TAU * 13 * t / T - math.pi / 2)        # 13 syllables over the loop
    var = 0.75 + 0.25 * math.sin(TAU * 5 * t / T + 1.3)
    return 12.0 * talk_env(t) * (syl ** 1.4) * var


def head_angles(t):
    nod = 2.5 * per(t, 6, 0.4) * talk_env(t) + sum(7.0 * bump(t, c + 0.03, 0.08, 0.22) for c in PUMPS)
    turn = -3.0 + 6.0 * per(t, 1, -0.3)
    tilt = 2.5 * per(t, 2, 0.8)
    return nod, turn, tilt


def pose_frame(t):
    pose.reset()
    pumps = sum(bump(t, c) for c in PUMPS)
    # body: lean in, sway, twist toward the crowd; a breath
    pose.rot_multi('chest', [((1, 0, 0), 3.0 + 2.0 * pumps + 0.8 * per(t, 2)), ((0, 1, 0), 2.0 * per(t, 2, 1.0)),
                             ((0, 0, 1), -4.0 + 5.0 * per(t, 1, 0.2))])
    nod, turn, tilt = head_angles(t)
    pose.rot_multi('neck', [((1, 0, 0), 0.4 * nod), ((0, 0, 1), 0.4 * turn)])
    pose.rot_multi('head', [((1, 0, 0), nod), ((0, 0, 1), turn), ((0, 1, 0), tilt)])
    # hair lags the head (spring on the head's angular speed)
    dt = 0.07
    n2, u2, l2 = head_angles((t - dt) % T)
    pose.rot_multi('hair', [((1, 0, 0), -0.55 * (nod - n2)), ((0, 0, 1), -0.45 * (turn - u2)),
                            ((0, 1, 0), -0.5 * (tilt - l2))])
    # mouth and moustache
    jd = jaw_deg(t)
    pose.rot_world('jaw', (1, 0, 0), jd)
    pose.rot_world('must', (1, 0, 0), -0.32 * jd + 1.2 * per(t, 13, 0.4) * talk_env(t))
    mouth = bpy.data.objects['mouth']
    mouth.scale = (1.0, 1.0, max(0.0, jd / 12.0 * 1.45))
    mouth.keyframe_insert('scale', frame=FR_CUR[0])
    # brows: angry by default, up on the stressed words
    for s in ('R', 'L'):
        up = 0.0045 * pumps - 0.0015
        pose.move_world('brow.' + s, (0, 0, up))
        pose.rot_world('brow.' + s, (0, 1, 0), (-1 if s == 'R' else 1) * (5.0 - 6.0 * min(1.0, pumps)))
    # eyes: on the crowd (screen right), a glance to the camera, one blink
    # (the rest pose already looks screen right like the drawing; the glance brings them toward the lens)
    look = -0.009 * smooth01(min(t - 0.85, 1.25 - t) / 0.06) if 0.85 < t < 1.25 else 0.0
    for s in ('R', 'L'):
        move_pupil(s, look + 0.0007 * per(t, 4, 0.5), 0.0008 * per(t, 3))
    bl = 0.0
    for c in (1.95,):
        d = abs(t - c)
        bl = max(bl, 1 - smooth01(d / 0.07))
    for s in ('R', 'L'):
        if bl > 0:
            pose.scale_world_z('eye.' + s, 1 - 0.9 * bl)
    # his right arm: raised high, forearm sweeping side to side, the open hand flapping a beat behind
    wave = per(t, 5)
    wave_lag = per(t, 5, -0.9)
    pose.aim2('shoulder.R', (-0.86, 0.0, 0.50 + 0.03 * wave), (0, -1, 0))
    pose.aim2('upperarm.R', (-0.80 - 0.04 * wave, -0.22, 0.58), (0, -1, 0))
    a = math.radians(-30 + 14 * wave)
    fd = Vector((-0.10 + math.sin(a), -0.22, math.cos(a)))
    pose.aim2('forearm.R', fd, (0, -1, -0.15))
    b = math.radians(14 * wave_lag)
    hd = Matrix.Rotation(b, 3, (0, 1, 0)) @ fd.normalized()
    pose.aim2('hand.R', hd, (0.05, -1, 0.05))
    # his left arm: fist pumping in front of the chest on the stressed words
    lift = min(1.0, pumps)
    pose.aim2('upperarm.L', (0.40, -0.40 - 0.10 * lift, -0.82 + 0.25 * lift), (0, -1, 0))
    el = math.radians(38 + 42 * lift + 4 * per(t, 13))
    pose.aim2('forearm.L', (0.18, -math.cos(el), math.sin(el)), (0, -0.5, -0.9))
    # the fist's drawn front (thumb crease) stays toward the camera
    pose.aim2('hand.L', (0.10, -math.cos(el + 0.3), math.sin(el + 0.3)), (0.0, -0.95, -0.30))


FR_CUR = [0]
EYES = {}


def eye_setup():
    """At rest: a BVH of each eye white and its pupil's centre and radius, in armature space."""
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
    """Slide a pupil over its eye white (head space) instead of through it: it rides the surface, and the
    leading edge is checked too so the pupil never sinks under the white at the corners."""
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


def setup_camera(scene):
    cam = bpy.data.cameras.new('SHOT')
    cam.lens = 45
    cam.sensor_width = 36
    ob = bpy.data.objects.new('SHOT', cam)
    scene.collection.objects.link(ob)
    scene.camera = ob
    return ob


def place_camera(ob, t, frame):
    # slow drift that loops: a touch of push and arc
    dist = 3.55 + 0.06 * math.cos(TAU * t / T)
    ang = math.radians(-6 + 3 * math.sin(TAU * t / T))
    tgt = Vector((-0.02, 0.0, 1.30))
    ob.location = (math.sin(ang) * dist, -math.cos(ang) * dist, 1.02)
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
    pose.hand('R', 'open', frame=1)
    pose.hand('L', 'fist', frame=1)
    for f in range(1, 91):
        t = (f - 1) / FPS
        FR_CUR[0] = f
        pose_frame(t)
        pose.key_all(f)
        place_camera(cam, t, f)
        sc.frame_set(f)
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
