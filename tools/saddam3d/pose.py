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


def _hand_axes(side):
    import json
    fr = json.loads(bpy.data.objects['hand_' + side]['frame'])
    D, F, N = (Vector(fr[k]) for k in ('D', 'F', 'N'))
    return D, F, N


def _local_rot(pb, axis_world, deg):
    ax = pb.bone.matrix_local.to_3x3().inverted() @ Vector(axis_world)
    return Quaternion(ax.normalized(), math.radians(deg))


# finger poses: curls added to the rest curl (MCP, PIP, DIP per finger, index..pinky), spread per finger,
# thumb (opposition at the root, flex at the two outer joints)
HANDS = {
    'rest': dict(curl=[(0, 0, 0)] * 4, spread=(0, 0, 0, 0), thumb=(0, 0, 0)),
    'relaxed': dict(curl=[(8, 14, 8), (12, 18, 10), (16, 22, 12), (20, 26, 14)], spread=(0, 0, 0, 0),
                    thumb=(8, 10, 8)),
    'fist': dict(curl=[(74, 86, 44), (78, 88, 44), (80, 90, 44), (82, 92, 42)], spread=(-4, -1, 2, 6),
                 thumb=(46, 30, 34)),
    'open': dict(curl=[(-14, -14, -8), (-14, -16, -8), (-16, -18, -10), (-18, -20, -10)], spread=(15, 2, -10, -21),
                 thumb=(-14, -6, -4)),
    'flat': dict(curl=[(-12, -16, -10), (-14, -18, -10), (-16, -20, -12), (-18, -22, -12)], spread=(2, 0, -2, -4),
                 thumb=(4, -6, -6)),
}


def mix_hand(a, b, t):
    A, B = (HANDS[a] if isinstance(a, str) else a), (HANDS[b] if isinstance(b, str) else b)
    lerp = (lambda x, y: x + (y - x) * t)
    return dict(curl=[tuple(lerp(x, y) for x, y in zip(ca, cb)) for ca, cb in zip(A['curl'], B['curl'])],
                spread=tuple(lerp(x, y) for x, y in zip(A['spread'], B['spread'])),
                thumb=tuple(lerp(x, y) for x, y in zip(A['thumb'], B['thumb'])))


def fingers(side, hp, lag=None, sway=0.0):
    """Pose the fingers from a hand pose dict (or a name in HANDS). lag: optional extra curl per joint level
    (mcp, pip, dip) for drag/overlap, added to every finger. sway: extra sideways bend (deg, + toward the
    thumb) at the knuckles, for fingers dragging behind a sideways swing."""
    hp = HANDS[hp] if isinstance(hp, str) else hp
    D, F, N = _hand_axes(side)
    curl_ax = D.cross(N)
    spread_ax = D.cross(F)
    pbs = arm().pose.bones
    for i in range(4):
        for j, seg in enumerate('abc'):
            pb = pbs['f%d%s.%s' % (i, seg, side)]
            c = hp['curl'][i][j] + (lag[j] if lag else 0.0)
            q = _local_rot(pb, curl_ax, c)
            if j == 0:
                q = _local_rot(pb, spread_ax, hp['spread'][i] + sway) @ q
            pb.rotation_quaternion = q
    opp, f1, f2 = hp['thumb']
    for j, deg in enumerate((opp, f1, f2)):
        pb = pbs['t%d.%s' % (j, side)]
        u = (pb.bone.tail_local - pb.bone.head_local).normalized()
        if j == 0:
            ax = F.cross(N)
        else:
            w = (N - 0.7 * F).normalized()
            ax = u.cross(w)
        pb.rotation_quaternion = _local_rot(pb, ax, deg)
    update()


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


def _ss(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


def mouth(k, wide=0.0, rnd=0.0, jaw_max=14.0):
    """Open the mouth: k 0..1 drops the jaw (the mouth mesh opens with the skin); wide (E) and round (O)
    reshape it. The 'closed' key folds the opening into a line at the lower lip while the jaw is shut."""
    rot_world('jaw', (1, 0, 0), jaw_max * k)
    kb = bpy.data.objects['mouth'].data.shape_keys.key_blocks
    kb['closed'].value = 1.0 - _ss(k / 0.22)
    kb['wide'].value = max(0.0, min(1.0, wide))
    kb['round'].value = max(0.0, min(1.0, rnd))


def key_mouth(frame):
    kb = bpy.data.objects['mouth'].data.shape_keys.key_blocks
    for n in ('closed', 'wide', 'round'):
        kb[n].keyframe_insert('value', frame=frame)
