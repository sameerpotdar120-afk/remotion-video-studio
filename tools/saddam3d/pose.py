"""Pose helpers for the rig (armature at identity, so armature space = world space)."""
import math

import bpy
from mathutils import Matrix, Quaternion, Vector


def arm():
    return bpy.data.objects['RIG']


def _base(pb):
    """Armature-space matrix the bone would have with an identity pose basis (given its parent's pose)."""
    if pb.parent:
        return pb.parent.matrix @ pb.parent.bone.matrix_local.inverted() @ pb.bone.matrix_local
    return pb.bone.matrix_local.copy()


def update():
    bpy.context.view_layer.update()


def reset():
    for pb in arm().pose.bones:
        pb.rotation_quaternion = Quaternion()
        pb.location = (0, 0, 0)
        pb.scale = (1, 1, 1)
    update()


def rot_world(name, axis, deg, extra=None):
    """Rotate a bone about a world axis through its head, on top of its parent's pose."""
    pb = arm().pose.bones[name]
    b = _base(pb)
    R = Matrix.Rotation(math.radians(deg), 4, Vector(axis))
    if extra is not None:
        R = R @ extra
    t = Matrix.Translation(b.translation)
    pb.matrix = t @ R @ b.to_3x3().to_4x4()
    update()


def rot_multi(name, rots):
    """rots: list of (axis, deg) applied in order (world axes)."""
    R = Matrix.Identity(4)
    for ax, d in rots:
        R = Matrix.Rotation(math.radians(d), 4, Vector(ax)) @ R
    pb = arm().pose.bones[name]
    b = _base(pb)
    pb.matrix = Matrix.Translation(b.translation) @ R @ b.to_3x3().to_4x4()
    update()


def aim(name, direction, twist_deg=0.0):
    """Point the bone (its Y axis) along a world direction, keeping the rest twist."""
    pb = arm().pose.bones[name]
    b = _base(pb)
    rest_y = b.to_3x3() @ Vector((0, 1, 0))
    q = rest_y.rotation_difference(Vector(direction).normalized())
    R = q.to_matrix().to_4x4()
    if twist_deg:
        R = Matrix.Rotation(math.radians(twist_deg), 4, Vector(direction).normalized()) @ R
    pb.matrix = Matrix.Translation(b.translation) @ R @ b.to_3x3().to_4x4()
    update()


def move_world(name, offset):
    pb = arm().pose.bones[name]
    b = _base(pb)
    m = b.copy()
    m.translation = b.translation + Vector(offset)
    cur = pb.matrix.to_3x3().to_4x4()
    pb.matrix = Matrix.Translation(m.translation) @ cur
    update()


def scale_world_z(name, s):
    """Squash a bone's children vertically (world Z) about its head: used for blinks and the mouth."""
    pb = arm().pose.bones[name]
    b = pb.matrix.copy()
    S = Matrix.Diagonal((1, 1, s, 1))
    t = Matrix.Translation(b.translation)
    pb.matrix = t @ S @ t.inverted() @ b
    update()


def key_all(frame):
    for pb in arm().pose.bones:
        pb.keyframe_insert('rotation_quaternion', frame=frame)
        pb.keyframe_insert('location', frame=frame)
        pb.keyframe_insert('scale', frame=frame)


def hand(side, mode, frame=None):
    """Swap between the fist and the open hand."""
    O = bpy.data.objects
    for n, show in (('fist_' + side, mode == 'fist'), ('open_' + side, mode == 'open')):
        objs = [O[n], O.get(n + '_ol')] + [c for c in O[n].children if not c.name.endswith('_ol')]
        for o in objs:
            if o is None:
                continue
            o.hide_render = not show
            o.hide_viewport = not show
            if frame is not None:
                o.keyframe_insert('hide_render', frame=frame)


def _frame(d, n):
    y = Vector(d).normalized()
    z = Vector(n) - y * Vector(n).dot(y)
    z.normalize()
    x = y.cross(z)
    return Matrix((x, y, z)).transposed()   # columns x, y, z


def aim2(name, direction, normal, rest_normal=(0, -1, 0)):
    """Point the bone along `direction` and turn it so the side that faced `rest_normal` at rest now faces
    `normal` (full control of the twist). Absolute: ignores the parent's rotation."""
    pb = arm().pose.bones[name]
    rest = pb.bone.matrix_local
    rd = rest.to_3x3() @ Vector((0, 1, 0))
    R = _frame(direction, normal) @ _frame(rd, rest_normal).transposed()
    head = _base(pb).translation
    pb.matrix = Matrix.Translation(head) @ R.to_4x4() @ rest.to_3x3().to_4x4()
    update()
