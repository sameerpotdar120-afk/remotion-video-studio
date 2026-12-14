"""Rig the built character: armature, mesh weights, bone parenting, face controls.

blender -b out/saddam/s1.blend -P tools/saddam3d/rig.py -- out/saddam/rigged.blend

Sides: 'R' is his right (the viewer's left, x < 178 px), 'L' his left.
Bones: root, hips, chest, neck, head, jaw, must, hair, brow.R/L, eye.R/L, pupil.R/L,
shoulder/upperarm/forearm/hand .R/.L, fingers f0a..f3c (index..pinky, 3 segments) and thumb t0..t2 .R/.L
Face controls on the armature object (custom props, animatable): jaw_open, mouth_open, blink_R/L.
"""
import json
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hand  # noqa: E402
import lib  # noqa: E402
from lib import P, S, X, Z  # noqa: E402

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else 'rigged.blend'
O = bpy.data.objects


def side_of(ob):
    xs = [v.co.x for v in ob.data.vertices]
    return 'R' if (min(xs) + max(xs)) / 2 < X(178) else 'L'


# ------------------------------------------------------------------ armature
BONES = {  # name: (head px+depth, tail px+depth, parent)
    'root': ((178, 973, 0.0), (178, 900, 0.0), None),
    'hips': ((178, 672, 0.0), (178, 600, 0.0), 'root'),
    'chest': ((178, 600, 0.0), (178, 410, 0.0), 'hips'),
    'neck': ((178, 410, 0.0), (178, 352, 0.0), 'chest'),
    'head': ((178, 352, 0.0), (178, 150, 0.0), 'neck'),
    'jaw': ((178, 262, 0.0), (178, 300, -0.17), 'head'),
    'must': ((183, 262, -0.17), (183, 290, -0.20), 'head'),
    'hair': ((178, 160, 0.0), (178, 60, 0.0), 'head'),
    'brow.R': ((140, 184, -0.15), (140, 168, -0.17), 'head'),
    'brow.L': ((222, 182, -0.15), (222, 166, -0.17), 'head'),
    'eye.R': ((145, 209, -0.10), (145, 209, -0.20), 'head'),
    'eye.L': ((220, 208, -0.10), (220, 208, -0.20), 'head'),
    'pupil.R': ((162, 204, -0.12), (162, 204, -0.20), 'eye.R'),
    'pupil.L': ((233, 203, -0.12), (233, 203, -0.20), 'eye.L'),
}
for s, sx in (('R', 1), ('L', -1)):
    def m(px):
        return px if s == 'R' else 2 * 178 - px
    BONES['shoulder.' + s] = ((m(160), 405, 0.0), (m(103), 412, 0.0), 'chest')
    BONES['upperarm.' + s] = ((m(103), 412, 0.0), (m(80), 528, 0.0), 'shoulder.' + s)
    BONES['forearm.' + s] = ((m(80), 528, 0.0), (m(53), 628, 0.0), 'upperarm.' + s)
    BONES['hand.' + s] = ((m(53), 628, 0.0), (m(62), 700, 0.0), 'forearm.' + s)


def finger_bones():
    """Finger and thumb bones from the joints stored on each hand mesh (world space): f0a..f3c, t0..t2 .R/.L."""
    out = {}
    for s in ('R', 'L'):
        ob = O['hand_' + s]
        J = json.loads(ob['joints'])
        fr = json.loads(ob['frame'])
        for k, v in J.items():
            if k[0] == 'f':
                par = 'hand.' + s if k[2] == 'a' else k[:2] + 'ab'[('bc'.index(k[2]))] + '.' + s
            else:
                par = 'hand.' + s if k == 't0' else 't%d.%s' % (int(k[1]) - 1, s)
            out[k + '.' + s] = (Vector(v[0]), Vector(v[1]), par, Vector(fr['N']))
    return out


def build_armature():
    fingers = finger_bones()
    arm_d = bpy.data.armatures.new('RIG')
    arm = bpy.data.objects.new('RIG', arm_d)
    lib.link(arm, 'RIG')
    bpy.context.view_layer.objects.active = arm
    arm.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm_d.edit_bones
    for name, (h, t, par) in BONES.items():
        b = eb.new(name)
        b.head = P(h[0], h[1], h[2])
        b.tail = P(t[0], t[1], t[2])
        b.roll = 0.0
        if par:
            b.parent = eb[par]
            if (b.head - eb[par].tail).length < 1e-4:
                b.use_connect = True
    for name, (h, t, par, nrm) in fingers.items():
        b = eb.new(name)
        b.head, b.tail = h, t
        b.align_roll(nrm)
        b.parent = eb[par]
        b.use_connect = (b.head - eb[par].tail).length < 1e-5
    bpy.ops.object.mode_set(mode='OBJECT')
    for pb in arm.pose.bones:
        pb.rotation_mode = 'QUATERNION'
    # face controls as custom properties
    for k in ('jaw_open', 'mouth_open', 'blink_R', 'blink_L'):
        arm[k] = 0.0
    return arm


def parent_to_bone(ob, arm, bone):
    mw = ob.matrix_world.copy()
    ob.parent = arm
    ob.parent_type = 'BONE'
    ob.parent_bone = bone
    bpy.context.view_layer.update()
    ob.matrix_world = mw


def add_deform(ob, arm, groups):
    """groups: {bone: weights array}. Adds vertex groups and an armature modifier to the object and its outline."""
    for bone, w in groups.items():
        vg = ob.vertex_groups.get(bone) or ob.vertex_groups.new(name=bone)
        for i, wi in enumerate(w):
            if wi > 1e-4:
                vg.add([i], float(wi), 'REPLACE')
    for o in (ob, O.get(ob.name + '_ol')):
        if o is None:
            continue
        m = o.modifiers.new('rig', 'ARMATURE')
        m.object = arm
        m.use_vertex_groups = True
        # move to the top of the stack
        o.modifiers.move(len(o.modifiers) - 1, 0)


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def verts_world(ob):
    n = len(ob.data.vertices)
    co = np.empty(n * 3)
    ob.data.vertices.foreach_get('co', co)
    co = co.reshape(-1, 3)
    mw = np.array(ob.matrix_world)
    return co @ mw[:3, :3].T + mw[:3, 3]


def chain_weights(co, pts):
    """Weights for a tube along a polyline of joints pts[0..n] -> one weight array per segment, blended near
    the inner joints."""
    pts = [np.array(p) for p in pts]
    nseg = len(pts) - 1
    tglob = np.zeros(len(co))
    for i in range(nseg):
        a, b = pts[i], pts[i + 1]
        ab = b - a
        t = np.clip(((co - a) @ ab) / (ab @ ab), 0, 1)
        d = np.linalg.norm(co - (a + np.outer(t, ab)), axis=1)
        if i == 0:
            best = d.copy()
            tglob = t + i
        else:
            m = d < best
            best[m] = d[m]
            tglob[m] = t[m] + i
    ws = []
    for i in range(nseg):
        c = i + 0.5
        w = np.clip(1 - np.abs(tglob - c) / 0.5, 0, 1)
        # soften the blend at the joints
        if i > 0:
            w = np.where(tglob < i + 0.15, smoothstep(i - 0.15, i + 0.15, tglob), w)
        if i < nseg - 1:
            w = np.where(tglob > i + 0.85, 1 - smoothstep(i + 0.85, i + 1.15, tglob), w)
        ws.append(w)
    tot = np.sum(ws, axis=0) + 1e-9
    return [w / tot for w in ws]


MOUTH_C = 183.0           # mouth centre (px), under the middle of the moustache


def jaw_split(co):
    px = co[:, 0] / S + lib.CX
    py = lib.GROUND - co[:, 2] / S
    sd = smoothstep(20, 46, np.abs(px - MOUTH_C))
    wj = smoothstep(288.5 - 5 * sd, 296.0 + 9 * sd, py) * smoothstep(0.08, -0.02, co[:, 1])
    return {'head': 1 - wj, 'jaw': wj}


def build_mouth(surf, nc=28, nr=9):
    """The talking mouth: a lens between the moustache's lower edge (hidden under it) and the lower lip, with
    upper teeth and a tongue in its shader. Shape keys: closed (a line at the lip), wide (E), round (O)."""
    def shape(kind):
        pts = []
        for j in range(nr):
            v = j / (nr - 1)
            for i in range(nc):
                u = -1 + 2 * i / (nc - 1)
                e = max(0.0, 1 - u * u)
                hw, top, bot = 22.0, 295 - 8.5 * e ** 0.6, 295 + 1.3 * e
                if kind == 'wide':
                    hw, top, bot = 25.5, 295.5 - 8.0 * e ** 0.55, 295.5 + 1.0 * e
                elif kind == 'round':
                    hw, top, bot = 14.5, 294 - 8.5 * e ** 0.45, 294 + 5.0 * e ** 0.5
                if kind == 'closed':
                    y = bot
                else:
                    y = top + (bot - top) * v
                x = MOUTH_C + hw * u
                loc, nor = surf.front(X(x), Z(y))
                if loc is None:
                    loc, nor = Vector((X(x), -0.2, Z(y))), Vector((0, -1, 0))
                pts.append(loc + nor * 0.0006)
        return pts
    base = shape('open')
    faces = []
    for j in range(nr - 1):
        for i in range(nc - 1):
            a = j * nc + i
            faces.append((a, a + 1, a + 1 + nc, a + nc))
    mo = lib.mesh_obj('mouth', base, faces)
    lib._fix_normals(mo)
    uvl = mo.data.uv_layers.new(name='UV')
    for poly in mo.data.polygons:
        for li in poly.loop_indices:
            vi = mo.data.loops[li].vertex_index
            uvl.data[li].uv = ((vi % nc) / (nc - 1), (vi // nc) / (nr - 1))
    mo.shape_key_add(name='Basis')
    for kind in ('closed', 'wide', 'round'):
        k = mo.shape_key_add(name=kind)
        for i, p in enumerate(shape(kind)):
            k.data[i].co = p
    lib.set_mat(mo, mouth_mat())
    mo.data.shape_keys.key_blocks['closed'].value = 1.0
    return mo


def mouth_mat():
    m = bpy.data.materials.new('mouth')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    em = nt.nodes.new('ShaderNodeEmission')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sp = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['UV'], sp.inputs[0])

    def mr(src, a, b, invert=False):
        n = nt.nodes.new('ShaderNodeMapRange')
        n.interpolation_type = 'SMOOTHSTEP'
        n.inputs['From Min'].default_value, n.inputs['From Max'].default_value = a, b
        n.inputs['To Min'].default_value, n.inputs['To Max'].default_value = (1.0, 0.0) if invert else (0.0, 1.0)
        nt.links.new(src, n.inputs['Value'])
        return n.outputs['Result']

    def math(op, a, b):
        n = nt.nodes.new('ShaderNodeMath')
        n.operation = op
        for i, x in enumerate((a, b)):
            if isinstance(x, float):
                n.inputs[i].default_value = x
            else:
                nt.links.new(x, n.inputs[i])
        return n.outputs[0]

    # |u| from the centre line
    au = math('ABSOLUTE', math('SUBTRACT', math('MULTIPLY', sp.outputs['X'], 2.0), 1.0), 0.0)
    v = sp.outputs['Y']
    teeth = math('MULTIPLY', mr(v, 0.22, 0.29, invert=True), mr(au, 0.70, 0.84, invert=True))
    tongue = math('MULTIPLY', mr(v, 0.62, 0.80), mr(au, 0.55, 0.85, invert=True))
    shade = mr(v, 0.0, 1.0)            # darker towards the back of the throat (centre-bottom is lit by tongue)

    def mix(fac, a, b):
        n = nt.nodes.new('ShaderNodeMix')
        n.data_type = 'RGBA'
        nt.links.new(fac, n.inputs['Factor'])
        for sock, c in ((n.inputs[6], a), (n.inputs[7], b)):
            if isinstance(c, tuple):
                sock.default_value = lib.srgb(c)
            else:
                nt.links.new(c, sock)
        return n.outputs[2]

    col = mix(shade, (64, 22, 20), (40, 12, 12))
    col = mix(tongue, col, (168, 78, 72))
    col = mix(teeth, col, (236, 230, 216))
    nt.links.new(col, em.inputs['Color'])
    nt.links.new(em.outputs[0], out.inputs['Surface'])
    return m


def main():
    arm = build_armature()
    head = O['head']
    surf = lib.Surface([head])
    mo = build_mouth(surf)
    # head: the chin, lower lip and jaw line ride the jaw; the seam is tight across the mouth and soft on the
    # cheeks, and the mouth mesh uses the very same weights so it stays glued to the skin
    co = verts_world(head)
    add_deform(head, arm, jaw_split(co))
    add_deform(mo, arm, jaw_split(verts_world(mo)))
    # rigid children of the head
    for name in ('hair', 'eye_L', 'eye_R', 'pupil_L', 'pupil_R', 'glint_L', 'glint_R', 'lidU_L', 'lidU_R', 'lidD_L',
                 'lidD_R', 'bag_L', 'bag_R', 'crease_0', 'crease_1', 'crease_2', 'crease_3', 'crease_4', 'crease_5',
                 'crease_6', 'crease_7'):
        ob = O[name]
        bone = 'head'
        if name == 'hair':
            bone = 'hair'
        elif name.split('_')[0] in ('pupil', 'glint'):
            bone = 'pupil.' + side_of(ob)
        elif name.split('_')[0] in ('eye', 'lidU', 'lidD'):
            bone = 'eye.' + side_of(ob)
        parent_to_bone(ob, arm, bone)
    for name in ('lip', 'crease_8', 'crease_9'):
        parent_to_bone(O[name], arm, 'jaw')
    parent_to_bone(O['moustache'], arm, 'must')
    for name in ('brow_0', 'brow_1'):
        parent_to_bone(O[name], arm, 'brow.' + side_of(O[name]))
    parent_to_bone(O['neck'], arm, 'neck')
    # body: the tunic and everything on it ride the chest
    for ob in list(O):
        n = ob.name
        if n.endswith('_ol') or ob.type != 'MESH' or ob.parent is not None:
            continue
        if n in ('torso', 'collar_stand', 'collar_L', 'collar_R', 'collar_ink_L', 'collar_ink_R', 'placket',
                 'hem') or n.startswith(('btn_', 'pflap', 'pseam', 'pbtn')):
            parent_to_bone(ob, arm, 'chest')
    # sleeves deform along shoulder / upper arm / forearm; cuffs and hands are rigid
    for s in ('R', 'L'):
        slv = O['sleeve_' + s]
        co = verts_world(slv)
        b = arm.data.bones
        pts = [b['shoulder.' + s].head_local, b['upperarm.' + s].head_local, b['forearm.' + s].head_local,
               b['forearm.' + s].tail_local]
        ws = chain_weights(co, [np.array(p) for p in pts])
        add_deform(slv, arm, {'shoulder.' + s: ws[0], 'upperarm.' + s: ws[1], 'forearm.' + s: ws[2]})
        parent_to_bone(O['cuff_' + s], arm, 'forearm.' + s)
        hob = O['hand_' + s]
        add_deform(hob, arm, hand.skin_weights(verts_world(hob), hob, 'hand.' + s))
    # legs, shoes and contact shadows stay with the root
    for ob in list(O):
        if (ob.type == 'MESH' and ob.parent is None and not ob.name.endswith('_ol')
                and not any(m.type == 'ARMATURE' for m in ob.modifiers)):
            parent_to_bone(ob, arm, 'root')
    # head mesh itself: armature deform only (no object parent)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(OUT))
    print('RIGGED', len(arm.data.bones), 'bones')


main()
