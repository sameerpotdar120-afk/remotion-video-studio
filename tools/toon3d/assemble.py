"""Assemble a toon character: the painted body (view-dependent drawing textures), an ink outline, cartoon hands and
the props cut from the drawings. Saves MESHDIR/char.blend.

blender -b --factory-startup -P assemble.py -- MESHDIR CHAR.json VIEWDIR [--outline 14] [--band 0.08]

CHAR.json "hands": {"color": [r,g,b], "R": {"wrist": [x,y,z], "tip": [x,y,z], "elbow": [x,y,z] (optional bare
                    forearm), "arm_r": [r_elbow, r_wrist]}, "L": {...}, "fingers": 3, ...}
CHAR.json "props": {"rifle": {"kind": "side_cutout", "poly": [[X,Y],...] (side view px),
                              "thick_at": [[z, th], ...] (thickness along z, from the front view),
                              "x_at": [[z0, x0], [z1, x1], ...] (world x along z, from the front view),
                              "hide_at": ["back"] (drawn angles that paint the prop on the body instead)}}
World px are scaled 1/1000 in Blender (1 m = 1000 view px).
"""
import sys, os, json, math
import bpy
import numpy as np
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'saddam3d'))
import lib  # noqa: E402  (metaballs, outline material)
sys.path.insert(0, HERE)
import vdmat as RV  # noqa: E402  (view_material)

argv = sys.argv[sys.argv.index('--') + 1:]
MD, CHP, VD = argv[0], argv[1], argv[2]


def opt(n, d):
    return argv[argv.index(n) + 1] if n in argv else d


CH = json.load(open(CHP))
OUTLINE = float(opt('--outline', 14))
info = json.load(open(os.path.join(VD, 'views.json')))
G = CH['ground']
K = 0.001

bpy.ops.wm.open_mainfile(filepath=os.path.abspath(os.path.join(MD, 'body.blend')))
body = bpy.data.objects['body']
RV.BAND = float(opt('--band', 0.08))
if RV.NSM > 0:
    RV.add_smooth_normals(body)
mat = RV.view_material(MD)
body.data.materials.clear(); body.data.materials.append(mat)
ol_body = lib.add_outline(body, OUTLINE)
for slot in ol_body.material_slots:
    slot.material = RV.outline_material(MD)


def flat_mat(name, rgb):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = lib.srgb(tuple(rgb))
    o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0], o.inputs[0])
    return m


# ------------------------------------------------------------------ groups (parts.py "group": their own mesh)
def two_tone(name, top, under):
    """Flat toon colour by which way the surface faces: a helmet's khaki top and its dark underside, the same from
    every angle (a thin brim painted from the drawings came out doubled and hair-coloured between drawn angles)."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new
    geo = N('ShaderNodeNewGeometry'); sep = N('ShaderNodeSeparateXYZ'); L(geo.outputs['Normal'], sep.inputs[0])
    mr = N('ShaderNodeMapRange'); mr.clamp = True; L(sep.outputs[2], mr.inputs['Value'])
    mr.inputs['From Min'].default_value = -0.12; mr.inputs['From Max'].default_value = 0.0
    mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; L(mr.outputs['Result'], mx.inputs['Factor'])
    mx.inputs['A'].default_value = lib.srgb(tuple(under)); mx.inputs['B'].default_value = lib.srgb(tuple(top))
    em = N('ShaderNodeEmission'); L(mx.outputs['Result'], em.inputs[0])
    o = N('ShaderNodeOutputMaterial'); L(em.outputs[0], o.inputs[0])
    return m


def painted(name, gob, gs):
    """The group's vertex colours (parts.py "paint") as flat emission, plus the drawings' painted gloss streak and
    rivets. The gloss sits where the drawings put it in every view (upper left of the dome, front, back and side
    alike), so it follows the camera: a band of camera-space normals (z 0.53-0.67, angle 97-152 deg)."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new
    at = N('ShaderNodeAttribute'); at.attribute_type = 'GEOMETRY'; at.attribute_name = gob.data.color_attributes[0].name
    out = at.outputs['Color']

    def mix(fac, a, b_rgb):
        mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; L(fac, mx.inputs['Factor']); L(a, mx.inputs['A'])
        mx.inputs['B'].default_value = lib.srgb(tuple(b_rgb)); return mx.outputs['Result']

    def mrange(v, a, b):
        r = N('ShaderNodeMapRange'); r.clamp = True; L(v, r.inputs['Value'])
        r.inputs['From Min'].default_value = a; r.inputs['From Max'].default_value = b; return r.outputs['Result']

    def mul(a, b):
        mm = N('ShaderNodeMath'); mm.operation = 'MULTIPLY'
        for i, x in enumerate((a, b)):
            if isinstance(x, (int, float)):
                mm.inputs[i].default_value = x
            else:
                L(x, mm.inputs[i])
        return mm.outputs[0]

    gl = gs.get('gloss')
    if gl:
        geo = N('ShaderNodeNewGeometry')
        vt = N('ShaderNodeVectorTransform'); vt.vector_type = 'NORMAL'; vt.convert_from = 'WORLD'; vt.convert_to = 'CAMERA'
        L(geo.outputs['Normal'], vt.inputs[0])
        sp = N('ShaderNodeSeparateXYZ'); L(vt.outputs[0], sp.inputs[0])
        # Cycles' camera space looks down +z: a normal facing the camera has z < 0
        z0, z1 = gl['nz']; e = gl.get('soft', 0.04)
        band = mul(mrange(sp.outputs[2], -z0 + e, -z0 - e), mrange(sp.outputs[2], -z1 - e, -z1 + e))
        # angle of the normal's screen direction, as a dot with the streak's middle direction
        cx = N('ShaderNodeCombineXYZ'); L(sp.outputs[0], cx.inputs[0]); L(sp.outputs[1], cx.inputs[1])
        nm = N('ShaderNodeVectorMath'); nm.operation = 'NORMALIZE'; L(cx.outputs[0], nm.inputs[0])
        dt = N('ShaderNodeVectorMath'); dt.operation = 'DOT_PRODUCT'; L(nm.outputs[0], dt.inputs[0])
        a0 = math.radians(gl['angle']); dt.inputs[1].default_value = (math.cos(a0), math.sin(a0), 0)
        half = math.radians(gl['half'])
        sec = mrange(dt.outputs['Value'], math.cos(half), math.cos(half * 0.45))
        out = mix(mul(mul(band, sec), gl.get('alpha', 0.9)), out, gl['rgb'])
    rv = gs.get('rivets')
    if rv:
        from mathutils.bvhtree import BVHTree
        bvh = BVHTree.FromObject(gob, bpy.context.evaluated_depsgraph_get())
        tc = N('ShaderNodeTexCoord')
        r_in, r_out = rv['r']
        for c in rv['at']:
            # cast outward from the helmet's vertical axis at the rivet's height: a solid shell's inner cut surface
            # can be nearer than its wall (C02's flared Stahlhelm put both rivets on the underside)
            o = Vector((0.0, c[1], c[2])) * K
            co, *_ = bvh.ray_cast(o, (Vector(c) * K - o).normalized())
            if co is None:
                co, *_ = bvh.find_nearest(Vector(c) * K)
            d = N('ShaderNodeVectorMath'); d.operation = 'DISTANCE'; L(tc.outputs['Object'], d.inputs[0]); d.inputs[1].default_value = co
            ring = mul(mrange(d.outputs['Value'], (r_in - 5) * K, r_in * K), mrange(d.outputs['Value'], (r_out + 5) * K, r_out * K))
            out = mix(ring, out, rv['rgb'])
    em = N('ShaderNodeEmission'); L(out, em.inputs[0])
    o = N('ShaderNodeOutputMaterial'); L(em.outputs[0], o.inputs[0])
    return m


for grp, gs in CH.get('groups', {}).items():
    gp = os.path.abspath(os.path.join(MD, grp + '.ply'))
    if not os.path.exists(gp):
        continue
    bpy.ops.wm.ply_import(filepath=gp)
    gob = bpy.context.selected_objects[0]; gob.name = grp
    gob.scale = (K, K, K)
    bpy.ops.object.select_all(action='DESELECT'); gob.select_set(True); bpy.context.view_layer.objects.active = gob
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.shade_smooth()
    gob.data.materials.clear()
    if gob.data.color_attributes:
        gob.data.materials.append(painted(grp + '_mat', gob, gs))
    else:
        gob.data.materials.append(two_tone(grp + '_mat', gs['top'], gs.get('under', gs['top'])))
    lib.add_outline(gob, OUTLINE * gs.get('outline', 1.0))


# ------------------------------------------------------------------ hands
def cap(a, b, r, stiff=2.2):
    ax = b - a
    return dict(type='CAPSULE', co=(a + b) / 2, radius=r / 0.575, size=(ax.length / 2, 0, 0),
                rot=Vector((1, 0, 0)).rotation_difference(ax.normalized()), stiffness=stiff)


def build_hand(side, spec, hs):
    """Cartoon hand (thumb + n fingers) from wrist to fingertip, the back of the hand facing out-front so both the
    front and the side camera see its broad face, as the drawings show it."""
    W = Vector(spec['wrist']) * K; T = Vector(spec['tip']) * K
    D = (T - W).normalized(); L = (T - W).length
    out = -1.0 if side == 'R' else 1.0               # his right hand is at -x
    back = Vector((out * 0.7, -0.7, 0))                # back of the hand faces outward and forward
    N = (back - D * back.dot(D)).normalized()          # back-of-hand normal
    F = D.cross(N)
    if F.y > 0:                                         # thumb side toward the front
        F = -F
    palm_l = hs.get('palm_len', 0.42) * L
    palm_w = hs.get('palm_w', 0.5) * L
    palm_t = hs.get('palm_t', 0.17) * L
    el = [lib.ell(W + D * (palm_l * 0.55), palm_w / 2, palm_t / 2, palm_l * 0.55,
                  rot=Matrix((F, N, D)).transposed().to_quaternion())]
    el.append(cap(W - D * (0.12 * L), W + D * (0.15 * L), hs.get('wrist_r', 0.12) * L))
    parts = [lib.metaball_mesh('hand_palm_' + side, el, resolution=0.012)]
    nf = hs.get('fingers', 3)
    fr = hs.get('finger_r', 0.065) * L
    for i in range(nf):
        f = (i - (nf - 1) / 2) / max(nf - 1, 1) * (palm_w * 0.62)
        spread = math.radians((i - (nf - 1) / 2) * hs.get('spread', 7))
        d = (D * math.cos(spread) + F * math.sin(spread)).normalized()
        a = W + D * (palm_l * 0.92) + F * f
        # the capsule's round end reaches a radius past its axis: end the axis that far short of the drawn tip
        ln = (L - palm_l * 0.92 - fr * hs.get('tip_in', 0.0)) * (1.0 - 0.1 * abs(i - (nf - 1) / 2))
        b = a + d * ln
        parts.append(lib.metaball_mesh('hand_f%d_%s' % (i, side), [cap(a, b, fr)], resolution=0.010))
    a = W + D * (palm_l * 0.45) + F * (palm_w * 0.42)
    td = (D * 0.55 + F * 0.8 - N * 0.15).normalized()
    parts.append(lib.metaball_mesh('hand_th_' + side, [cap(a, a + td * (hs.get('thumb_len', 0.42) * L),
                                                           hs.get('thumb_r', fr / L * 1.1) * L)], resolution=0.010))
    if 'elbow' in spec:
        # a bare forearm (C14, C11): the side and 3/4 drawings swing the arms fore and aft where the front spreads
        # them, so no drawing can paint it; it is skin, built flat with the hand, tapered elbow to wrist
        E = Vector(spec['elbow']) * K
        re_, rw = (r * K for r in spec.get('arm_r', (70, 60)))
        segs = [cap(E + (W - E) * (i / 3), E + (W - E) * ((i + 1) / 3), re_ + (rw - re_) * (i + 0.5) / 3) for i in range(3)]
        parts.append(lib.metaball_mesh('hand_arm_' + side, segs, resolution=0.012))
    ob = lib.join(parts, 'hand_' + side)
    lib.set_smooth(ob)
    lib.set_mat(ob, flat_mat('skin_flat', hs.get('color', (239, 195, 158))))
    lib.add_outline(ob, OUTLINE * hs.get('outline', 0.8))
    ob['wrist'] = list(W); ob['tip'] = list(T)
    return ob


hs = CH.get('hands', {})
for side in ('R', 'L'):
    if side in hs:
        build_hand(side, hs[side], hs)


# ------------------------------------------------------------------ props cut out of the drawings
PJ = json.load(open(os.path.join(MD, 'project.json'))) if os.path.exists(os.path.join(MD, 'project.json')) else {}
OFF = dict(front=CH['cx_front'], side=CH['cx_side'])
OFF.update({k: v for k, v in PJ.get('offsets', {}).items() if k in ('back', '34')})
ALL_KEYS = [k for k, _ in RV.KEYS]


def view_dr(v):
    """(direction toward the camera d, image right r) of a drawn view, as in project.py."""
    t = math.radians(dict(RV.KEYS)[v])
    return Vector((math.cos(t), -math.sin(t), 0)), Vector((math.sin(t), math.cos(t), 0))


def cut(v, spec, poly):
    import subprocess, tempfile
    tmp = tempfile.mkdtemp()
    json.dump(dict(spec, poly=poly), open(os.path.join(tmp, 'spec.json'), 'w'))
    subprocess.run(['python3', '-I', os.path.join(HERE, 'prop_cut.py'), info[v]['path'], os.path.join(VD, v + '_mask.png'),
                    os.path.join(tmp, 'spec.json'), os.path.join(tmp, 'cut.json')], check=True)
    return np.array(json.load(open(os.path.join(tmp, 'cut.json')))['contour'], float)


def inset_contour(c, inset):
    tng = np.roll(c, -1, 0) - np.roll(c, 1, 0)
    nrm = np.stack([tng[:, 1], -tng[:, 0]], 1); nrm /= np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-9

    def inside(pts):
        x, y = pts[:, 0:1], pts[:, 1:2]
        x0, y0 = c[None, :, 0], c[None, :, 1]; x1, y1 = np.roll(c, -1, 0)[None, :, 0], np.roll(c, -1, 0)[None, :, 1]
        cr = ((y0 > y) != (y1 > y)) & (x < (x1 - x0) * (y - y0) / (y1 - y0 + 1e-12) + x0)
        return cr.sum(1) % 2 == 1
    if inside(c + nrm * inset).mean() < 0.5:
        nrm = -nrm
    return c + nrm * inset


def row_mid(c, Y):
    """Middle of a contour's extent on image row Y (NaN where the row misses it)."""
    x0, y0 = c[:, 0], c[:, 1]; x1, y1 = np.roll(c, -1, 0)[:, 0], np.roll(c, -1, 0)[:, 1]
    hit = (y0 > Y) != (y1 > Y)
    if not hit.any():
        return np.nan
    xs = x0[hit] + (x1[hit] - x0[hit]) * (Y - y0[hit]) / (y1[hit] - y0[hit])
    return (xs.min() + xs.max()) / 2


def card(name, v, c, place, img_path, inset=40):
    """Extrude a drawing's contour toward its camera. place(u, Y, side) -> world px of contour point (u, Y) on the
    near (+0.5) or far (-0.5) face. Broad faces show the drawing; the rim takes the colour just inside the ink."""
    n = len(c)
    verts = [tuple(np.array(place(X, Y, sd)) * K) for sd in (-0.5, 0.5) for X, Y in c]
    faces = [list(range(n))[::-1], list(range(n, 2 * n))] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    if me.polygons[1].normal.dot(Vector(view_dr(v)[0])) < 0:     # the near face must face its camera
        me.flip_normals()
    ob = bpy.data.objects.new('prop_' + name, me); lib.link(ob)
    c_in = inset_contour(c, inset)
    uv = me.uv_layers.new(name='UVMap')
    bimg = bpy.data.images.load(img_path)
    Wd, Hd = bimg.size
    for pi, poly in enumerate(me.polygons):
        src = c if pi < 2 else c_in
        for li in poly.loop_indices:
            X, Y = src[me.loops[li].vertex_index % n]
            uv.data[li].uv = (X / Wd, 1 - Y / Hd)
    m_ = bpy.data.materials.new('mat_' + name); m_.use_nodes = True
    nt = m_.node_tree; nt.nodes.clear()
    tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = bimg; tx.interpolation = 'Linear'
    em = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(tx.outputs[0], em.inputs[0]); nt.links.new(em.outputs[0], o.inputs[0])
    lib.set_mat(ob, m_)
    lib.set_smooth(ob, False)
    return ob, m_


def finish(ob, m_, name, show, outline=0.35):
    # no bevel: bevelling the broad faces' perimeter ate ~30 px of the drawn outline (a metal band's lip became a
    # notch). The drawing's own ink is already on the card's edge; the hull is thin, for the rim at other angles.
    ol = lib.add_outline(ob, OUTLINE * outline)
    hide = [k for k in ALL_KEYS if k not in show]
    if hide:
        RV.hide_at(m_, hide)
        om = lib.outline_mat().copy(); om.name = 'OUTLINE_' + name
        RV.hide_at(om, hide)
        for slot in ol.material_slots:
            slot.material = om


def view_cutout(name, spec):
    """A prop the drawings disagree about (GPT draws a slung rifle's broad side from every angle): one card per
    drawing, each cut from its own drawing and shown only around its own angle, like the body's textures.
    The side card is placed in depth by x_at (from the front drawing); the other cards sit at the depth of the side
    card's centreline, so the body hides them where the drawing does (behind the shoulder)."""
    cards = spec['cards']
    side_c = cut('side', spec, cards['side']['poly'])
    xa = np.array(spec['x_at'], float)
    ta = np.array(spec.get('thick_at', [[0, 70]]), float)
    cxs = CH['cx_side']

    def anchor(z):            # side card centreline in world px
        Y = G - z
        mid = row_mid(side_c, Y)
        if np.isnan(mid):
            ys = side_c[:, 1]; mid = row_mid(side_c, np.clip(Y, ys.min() + 1, ys.max() - 1))
        return Vector((np.interp(z, xa[:, 0], xa[:, 1]), mid - cxs, z))

    def place_side(X, Y, sd):
        z = G - Y
        return (np.interp(z, xa[:, 0], xa[:, 1]) + sd * np.interp(z, ta[:, 0], ta[:, 1]), X - cxs, z)
    ob, m_ = card(name + '_side', 'side', side_c, place_side, info['side']['path'], spec.get('rim_inset', 40))
    finish(ob, m_, name + '_side', cards['side'].get('show', ['side', 'sideM', '34m']))
    for v, cs in cards.items():
        if v == 'side':
            continue
        c = cut(v, spec, cs['poly'])
        d, r = view_dr(v)
        th = cs.get('thick', 100)

        dp = cs.get('depth_point')         # a point the card's plane goes through (world x, y)

        def place(X, Y, sd, d=d, r=r, v=v, th=th, dp=dp):
            z = G - Y
            # the card's depth: through depth_point (the body's middle where the prop meets it, so a few degrees off
            # its angle it stays on the shoulder instead of drifting with the side card's far-back depth), else the
            # side card's centreline
            s_ = (Vector((dp[0], dp[1], 0)).dot(d) if dp else anchor(z).dot(d)) + sd * th
            p = r * (X - OFF[v]) + d * s_
            return (p.x, p.y, z)
        ob, m_ = card(name + '_' + v, v, c, place, info[v]['path'], spec.get('rim_inset', 40))
        finish(ob, m_, name + '_' + v, cs.get('show', [v]))


for nm, spec in CH.get('props', {}).items():
    if spec['kind'] == 'view_cutout':
        view_cutout(nm, spec)

sc = bpy.context.scene
sc.cycles.transparent_max_bounces = 64; sc.cycles.max_bounces = 64
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(os.path.join(MD, 'char.blend')))
print('saved', os.path.join(MD, 'char.blend'))
