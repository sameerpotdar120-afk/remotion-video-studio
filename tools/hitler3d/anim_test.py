"""5-second motion test of the rigged character (30 fps, 150 frames), to show he is a real 3D puppet: the body
turns a third of the way round and back, he turns his head to the lens, his brows go up then down into a frown,
the moustache twitches, his right arm comes out from behind his back and wags a finger (index up, the other
fingers in a fist), then goes back behind his back and he rocks on his heels.

blender -b rigged.blend -P tools/hitler3d/anim_test.py -- <out_dir> [--scale 0.5] [--frames 1-150] [--stills 1,60]
Renders RGBA PNGs (transparent film) with the drawing's orthographic camera.
"""
import math
import os
import sys

import bpy
from mathutils import Quaternion, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hlib  # noqa: E402

argv = sys.argv[sys.argv.index('--') + 1:]
OUT = os.path.abspath(argv[0])
SCALE = float(argv[argv.index('--scale') + 1]) if '--scale' in argv else 0.5
FR = argv[argv.index('--frames') + 1] if '--frames' in argv else '1-150'
STILLS = [int(v) for v in argv[argv.index('--stills') + 1].split(',')] if '--stills' in argv else None
F0, F1 = (int(v) for v in FR.split('-'))
XYAW = float(argv[argv.index('--yaw') + 1]) if '--yaw' in argv else 0.0     # debug: extra body turn
arm = bpy.data.objects['RIG']
PB = arm.pose.bones
sc = bpy.context.scene
sc.render.fps = 30
sc.frame_start, sc.frame_end = 1, 150


def rest_frame(pb):
    """The bone's orientation in armature space with its parents posed and its own rotation left out."""
    b = pb.bone
    if pb.parent is None:
        return b.matrix_local.to_quaternion()
    return (pb.parent.matrix @ pb.parent.bone.matrix_local.inverted() @ b.matrix_local).to_quaternion()


def world_rot(pb, axis, deg):
    """Set the bone's own rotation to a rotation of `deg` about a world axis (pivot: its head)."""
    m = rest_frame(pb)
    qw = Quaternion(Vector(axis).normalized(), math.radians(deg))
    pb.rotation_quaternion = m.inverted() @ qw @ m


def aim(pb, d, twist=0.0):
    """Point the bone along world direction d (x right, y away from the camera, z up), then twist it."""
    m = rest_frame(pb)
    cur = m @ Vector((0, 1, 0))
    qw = cur.rotation_difference(Vector(d).normalized())
    q = m.inverted() @ qw @ m
    if twist:
        q = q @ Quaternion((0, 1, 0), math.radians(twist))
    pb.rotation_quaternion = q


def aim_frame(pb, d, zdir):
    """Point the bone along world d with its local Z (for a hand: the palm normal) as close to zdir as it goes."""
    from mathutils import Matrix
    y = Vector(d).normalized()
    z = Vector(zdir)
    z = (z - y * z.dot(y)).normalized()
    x = y.cross(z)
    R = Matrix((x, y, z)).transposed().to_quaternion()
    pb.rotation_quaternion = rest_frame(pb).inverted() @ R


def local_rot(pb, axis, deg):
    pb.rotation_quaternion = Quaternion(Vector(axis), math.radians(deg))


def upd():
    bpy.context.view_layer.update()


def reset():
    for pb in PB:
        pb.rotation_quaternion = (1, 0, 0, 0)
        pb.location = (0, 0, 0)
    upd()


FIST = {'a': 62, 'b': 78, 'c': 55}
# finger curls the hand was built with (hand.FINGERS rest + build_hands' R grip), to straighten the index
BUILT = {'R': {'a': 12 + 30, 'b': 16 + 44, 'c': 10 + 34}}


def pose(f):
    """The pose at key frame f, as absolute bone rotations (reset first)."""
    reset()
    P = POSES[f]
    if True:
        q = Quaternion((0, 0, 1), math.radians(P.get('yaw', 0) + XYAW)) @ Quaternion((1, 0, 0), math.radians(P.get('rock', 0)))
        m = rest_frame(PB['root'])
        PB['root'].rotation_quaternion = m.inverted() @ q @ m
        upd()
    if 'breath' in P:
        world_rot(PB['chest'], (1, 0, 0), P['breath'])
        upd()
    if 'head' in P:
        yaw, nod, tilt = P['head']
        q = Quaternion((0, 0, 1), math.radians(yaw)) @ Quaternion((1, 0, 0), math.radians(nod)) @ \
            Quaternion((0, -1, 0), math.radians(tilt))
        m = rest_frame(PB['head'])
        PB['head'].rotation_quaternion = m.inverted() @ q @ m
        upd()
    if 'brow' in P:
        up, frown = P['brow']
        for s, sgn in (('R', 1), ('L', -1)):
            PB['brow.' + s].location = (0, up, 0)
            local_rot(PB['brow.' + s], (0, 0, 1), sgn * frown)
    if 'must' in P:
        local_rot(PB['must'], (1, 0, 0), P['must'])
    if 'arm' in P:
        ua, fa, hd, wag = P['arm']
        aim(PB['upperarm.R'], ua)
        upd()
        aim(PB['forearm.R'], fa)
        upd()
        aim_frame(PB['hand.R'], hd, P.get('palm', (0.3, -1.0, 0.0)))
        upd()
        PB['hand.R'].rotation_quaternion = PB['hand.R'].rotation_quaternion @ Quaternion((0, 0, 1), math.radians(wag))
        point = P.get('point', 0.0)
        # fingers hinge about the hand's own X axis (local X flips on a finger segment curled past 90 degrees)
        upd()
        hx = PB['hand.R'].matrix.to_3x3().col[0]
        for i in range(4):
            for seg in 'abc':
                b = PB['f%d%s.R' % (i, seg)]
                ang = -BUILT['R'][seg] * point if i == 0 else FIST[seg] * point
                world_rot(b, hx, ang)
                upd()
    upd()


def key_all(f):
    for pb in PB:
        pb.keyframe_insert('rotation_quaternion', frame=f)
        pb.keyframe_insert('location', frame=f)


# arm directions (world): rest is the hands behind his back; the wag pose has the elbow by his side and the
# forearm up in front of his chest, the index finger at his chin
REST = None
UA_OUT = (-1.0, -0.2, -0.62)
FA_UP = (-0.12, -0.3, 1.0)
HD_UP = (0.1, -0.2, 1.0)
POSES = {
    1: dict(yaw=0, head=(0, 0, 0), brow=(0, 0), breath=0),
    10: dict(yaw=-2, head=(0, 0, 0), brow=(0, 0), breath=1.2),
    22: dict(yaw=-4, head=(-14, 4, -3), brow=(0.014, -4), breath=0.4),
    30: dict(yaw=-5, head=(-14, 5, -3), brow=(0.014, -4), breath=0),
    36: dict(yaw=-6, head=(-14, 6, -2), brow=(-0.004, 10), must=0),
    38: dict(yaw=-6, head=(-14, 6, -2), brow=(-0.004, 10), must=14),
    40: dict(yaw=-6, head=(-14, 6, -2), brow=(-0.004, 10), must=-6),
    42: dict(yaw=-6, head=(-14, 6, -2), brow=(-0.004, 10), must=14),
    45: dict(yaw=-7, head=(-14, 6, -2), brow=(-0.004, 10), must=0),
    50: dict(yaw=-8, head=(-12, 8, -2), brow=(-0.004, 12), arm=((-0.8, 0.6, -0.6), (0.4, 0.8, -0.2), (0.3, 0.5, -1), 0),
             point=0.3),
    58: dict(yaw=-9, head=(-10, 4, 2), brow=(0.006, 8), arm=(UA_OUT, FA_UP, HD_UP, 0), point=1.0),
    64: dict(yaw=-10, head=(-8, 3, 6), brow=(0.006, 8), arm=(UA_OUT, FA_UP, HD_UP, 22), point=1.0),
    70: dict(yaw=-11, head=(-14, 3, -6), brow=(0.006, 8), arm=(UA_OUT, FA_UP, HD_UP, -22), point=1.0),
    76: dict(yaw=-12, head=(-8, 3, 6), brow=(0.006, 8), arm=(UA_OUT, FA_UP, HD_UP, 22), point=1.0),
    82: dict(yaw=-12, head=(-14, 3, -6), brow=(0.006, 8), arm=(UA_OUT, FA_UP, HD_UP, -22), point=1.0),
    88: dict(yaw=-12, head=(-8, 3, 6), brow=(0.006, 8), arm=(UA_OUT, FA_UP, HD_UP, 22), point=1.0),
    94: dict(yaw=-11, head=(-10, 4, 0), brow=(0.006, 8), arm=(UA_OUT, FA_UP, HD_UP, 0), point=1.0),
    104: dict(yaw=-10, head=(-12, 2, 0), brow=(0.0, 4), arm=((-0.8, 0.6, -0.6), (0.4, 0.8, -0.2), (0.3, 0.5, -1), 0),
              point=0.3),
    112: dict(yaw=-8, head=(-14, 0, 0), brow=(0, 0), breath=0.6),
    120: dict(yaw=-6, head=(-10, -2, 0), brow=(0, 0), rock=-4),
    128: dict(yaw=-4, head=(-6, -3, 0), brow=(0, 0), rock=3),
    136: dict(yaw=0, head=(-2, 0, 0), brow=(0, 0), rock=0, breath=1.0),
    150: dict(yaw=0, head=(0, 0, 0), brow=(0, 0), breath=0),
}


def main():
    for f in sorted(POSES):
        pose(f)
        key_all(f)
    reset()
    os.makedirs(OUT, exist_ok=True)
    frames = STILLS or range(F0, F1 + 1)
    for f in frames:
        sc.frame_set(f)
        hlib.render(os.path.join(OUT, 'f%04d.png' % f), scale=SCALE)


main()
