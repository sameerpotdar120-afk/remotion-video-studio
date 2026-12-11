"""Test scene: a calf with a stitched wound, built entirely from code (no outside textures or models).

Run: blender -b --factory-startup -P scene.py -- <out.png> <res_percent> <samples> [save.blend]
Units are metres. The leg stands on Z, its front faces -Y, the camera looks along +Y.
"""
import bpy, bmesh, math, sys, time
import numpy as np
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index('--') + 1:]
OUT, RES, SAMPLES = argv[0], int(argv[1]), int(argv[2])
BLEND = argv[3] if len(argv) > 3 else None

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
scn = bpy.context.scene

# ---------------------------------------------------------------- leg shape
def radii(z):
    """Half-width (x) and half-depth (y) of the calf at height z: ankle 0, calf bulge ~0.32, knee 0.56."""
    z = np.asarray(z, float)
    bulge = np.exp(-((z - 0.32) / 0.13) ** 2)
    rx = 0.034 + 0.024 * bulge + 0.012 * np.clip((z - 0.40) / 0.16, 0, 1)
    ry = 0.032 + 0.022 * bulge + 0.010 * np.clip((z - 0.40) / 0.16, 0, 1)
    return rx, ry

TH0 = -math.pi / 2 + 0.02            # wound centreline angle (front of the leg)
Z0, Z1 = 0.232, 0.342                # wound top/bottom (11 cm long)

def wound_centre(z):
    return TH0 + 0.035 * np.sin((z - Z0) * 55.0) + 0.02 * np.sin((z - Z0) * 140.0)

def wound_halfwidth(z, W):
    t = np.clip((z - Z0) / (Z1 - Z0), 0, 1)
    return W * np.sin(math.pi * t) ** 0.55

def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)

def surface(theta, z, h=0.0):
    """Point on the undeformed leg surface at (theta, z), pushed out by h along the normal."""
    rx, ry = radii(z)
    c, s = np.cos(theta), np.sin(theta)
    p = np.stack([rx * c, ry * s, z * np.ones_like(theta)], -1)
    n = np.stack([c / rx, s / ry, np.zeros_like(theta)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    return p + n * np.asarray(h)[..., None], n

# wound state for this frame (~5.6 s in the reference: pulled tight, still a red gap)
W, DEPTH, LIP = 0.0010, 0.0026, 0.00012

def build_leg():
    NS = 640
    s = np.linspace(-1, 1, NS, endpoint=False)
    theta = TH0 + math.pi * (0.2 * s + 0.8 * s ** 3)
    z = np.concatenate([np.linspace(0.0, 0.20, 140, endpoint=False),
                        np.linspace(0.20, 0.375, 700, endpoint=False),
                        np.linspace(0.375, 0.56, 140)])
    NZ = len(z)
    TH, ZZ = np.meshgrid(theta, z)                      # (NZ, NS)
    rx, ry = radii(ZZ)
    rmean = 0.5 * (rx + ry)
    d = (TH - wound_centre(ZZ)) * rmean                 # arc distance from the wound line
    w = wound_halfwidth(ZZ, W)
    inside_z = (ZZ > Z0) & (ZZ < Z1)
    q = np.where(inside_z, np.abs(d) / np.maximum(w, 1e-6), 99.0)
    off = -DEPTH * smoothstep(1.25, 0.55, q) + LIP * np.exp(-((q - 1.45) / 0.45) ** 2) * (q < 20)
    mask = smoothstep(1.2, 0.8, q)
    P, _ = surface(TH, ZZ, off)
    verts = P.reshape(-1, 3)

    # quads, wrapping around the ring
    i = np.arange(NZ - 1)[:, None]
    j = np.arange(NS)[None, :]
    a = i * NS + j
    b = i * NS + (j + 1) % NS
    c = (i + 1) * NS + (j + 1) % NS
    dd = (i + 1) * NS + j
    quads = np.stack([a, b, c, dd], -1).reshape(-1, 4)
    F = len(quads)

    me = bpy.data.meshes.new('Leg')
    me.vertices.add(len(verts))
    me.vertices.foreach_set('co', verts.astype(np.float32).ravel())
    me.loops.add(F * 4)
    me.loops.foreach_set('vertex_index', quads.astype(np.int32).ravel())
    me.polygons.add(F)
    me.polygons.foreach_set('loop_start', (np.arange(F) * 4).astype(np.int32))
    me.update(calc_edges=True)
    me.polygons.foreach_set('use_smooth', np.ones(F, bool))

    att = me.attributes.new('wound', 'FLOAT', 'POINT')
    att.data.foreach_set('value', mask.ravel().astype(np.float32))

    # UVs (u around, v up) so the look can be baked to textures later
    U = (np.arange(NS + 1) / NS)
    V = z / 0.56
    uv_ring = np.stack(np.meshgrid(U, V), -1)            # (NZ, NS+1, 2)
    jj = np.arange(NS)[None, :]
    corners = [(i, jj), (i, jj + 1), (i + 1, jj + 1), (i + 1, jj)]
    uvs = np.stack([uv_ring[ci, cj] for ci, cj in corners], 2).reshape(-1, 2)
    uvl = me.uv_layers.new(name='UVMap')
    uvl.data.foreach_set('uv', uvs.astype(np.float32).ravel())

    ob = bpy.data.objects.new('Leg', me)
    scn.collection.objects.link(ob)
    return ob

# ---------------------------------------------------------------- materials
def node_mat(name):
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    return m, m.node_tree.nodes, m.node_tree.links

def skin_material():
    m, N, L = node_mat('Skin')
    bsdf = N['Principled BSDF']
    out = N['Material Output']
    tc = N.new('ShaderNodeTexCoord')

    def noise(scale, detail=4.0, rough=0.55):
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale
        n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough
        L.new(tc.outputs['Object'], n.inputs['Vector']); return n

    def ramp(src, stops, out_name='Fac'):
        r = N.new('ShaderNodeValToRGB'); L.new(src.outputs[out_name], r.inputs['Fac'])
        cr = r.color_ramp
        for k, (pos, col) in enumerate(stops):
            e = cr.elements[k] if k < 2 else cr.elements.new(pos)
            e.position = pos; e.color = col
        return r

    def mix(a, b, fac, blend='MIX', facval=None):
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = blend
        if facval is not None:
            x.inputs['Factor'].default_value = facval
        else:
            L.new(fac, x.inputs['Factor'])
        L.new(a, x.inputs['A']); L.new(b, x.inputs['B']); return x

    # colour: large blotches (redder / paler patches), then mid mottling, then follicle dots
    big = ramp(noise(9.0, 3.0), [(0.3, (0.30, 0.085, 0.035, 1)), (0.7, (0.42, 0.17, 0.075, 1))])
    mid = ramp(noise(70.0, 6.0, 0.65), [(0.25, (0.62, 0.52, 0.48, 1)), (0.75, (1.15, 1.12, 1.05, 1))])
    col = mix(big.outputs['Color'], mid.outputs['Color'], None, 'MULTIPLY', 1.0)

    spots = ramp(noise(380.0, 3.0, 0.5), [(0.55, (1, 1, 1, 1)), (0.72, (1.0, 0.62, 0.48, 1))])
    col = mix(col.outputs['Result'], spots.outputs['Color'], None, 'MULTIPLY', 1.0)
    # pores: Voronoi cells ~1.1 mm, a soft dark dot at each centre
    vp = N.new('ShaderNodeTexVoronoi'); vp.inputs['Scale'].default_value = 900.0
    L.new(tc.outputs['Object'], vp.inputs['Vector'])
    pore = ramp(vp, [(0.0, (0, 0, 0, 1)), (0.22, (1, 1, 1, 1))], 'Distance')
    # darken pore centres a little
    pd = N.new('ShaderNodeMix'); pd.data_type = 'RGBA'; pd.blend_type = 'MULTIPLY'
    pd.inputs['Factor'].default_value = 1.0
    L.new(col.outputs['Result'], pd.inputs['A']); pd.inputs['B'].default_value = (0.62, 0.48, 0.42, 1)
    porecol = N.new('ShaderNodeMix'); porecol.data_type = 'RGBA'
    L.new(pore.outputs['Color'], porecol.inputs['Factor'])
    L.new(pd.outputs['Result'], porecol.inputs['A']); L.new(col.outputs['Result'], porecol.inputs['B'])

    # hair follicles / stubble: sparse dark brown dots (~3 mm grid, ~40% of cells)
    vh = N.new('ShaderNodeTexVoronoi'); vh.inputs['Scale'].default_value = 330.0
    L.new(tc.outputs['Object'], vh.inputs['Vector'])
    dot = ramp(vh, [(0.04, (1, 1, 1, 1)), (0.10, (0, 0, 0, 1))], 'Distance')
    keep = ramp(vh, [(0.55, (0, 0, 0, 1)), (0.56, (1, 1, 1, 1))], 'Color')
    dk = N.new('ShaderNodeMath'); dk.operation = 'MULTIPLY'
    L.new(dot.outputs['Color'], dk.inputs[0]); L.new(keep.outputs['Color'], dk.inputs[1])
    stub = N.new('ShaderNodeMix'); stub.data_type = 'RGBA'
    L.new(dk.outputs['Value'], stub.inputs['Factor'])
    L.new(porecol.outputs['Result'], stub.inputs['A'])
    stub.inputs['B'].default_value = (0.06, 0.035, 0.025, 1)

    # wound interior: wet dark red, mixed in by the per-vertex 'wound' attribute
    attr = N.new('ShaderNodeAttribute'); attr.attribute_name = 'wound'
    wn = ramp(noise(400.0, 6.0, 0.7), [(0.3, (0.09, 0.006, 0.006, 1)), (0.75, (0.26, 0.025, 0.02, 1))])
    final = N.new('ShaderNodeMix'); final.data_type = 'RGBA'
    L.new(attr.outputs['Fac'], final.inputs['Factor'])
    L.new(stub.outputs['Result'], final.inputs['A']); L.new(wn.outputs['Color'], final.inputs['B'])
    L.new(final.outputs['Result'], bsdf.inputs['Base Color'])

    # roughness: skin 0.5, wound 0.22 (wet)
    rg = N.new('ShaderNodeMapRange'); L.new(attr.outputs['Fac'], rg.inputs['Value'])
    rg.inputs['To Min'].default_value = 0.52; rg.inputs['To Max'].default_value = 0.22
    L.new(rg.outputs['Result'], bsdf.inputs['Roughness'])

    # subsurface: skin scatters red furthest; less inside the wound
    ss = N.new('ShaderNodeMapRange'); L.new(attr.outputs['Fac'], ss.inputs['Value'])
    ss.inputs['To Min'].default_value = 1.0; ss.inputs['To Max'].default_value = 0.3
    L.new(ss.outputs['Result'], bsdf.inputs['Subsurface Weight'])
    bsdf.inputs['Subsurface Radius'].default_value = (1.0, 0.35, 0.18)
    bsdf.inputs['Subsurface Scale'].default_value = 0.0035
    try:
        bsdf.subsurface_method = 'RANDOM_WALK_SKIN'
    except Exception:
        pass
    bsdf.inputs['Specular IOR Level'].default_value = 0.45
    bsdf.inputs['Sheen Weight'].default_value = 0.08
    bsdf.inputs['Sheen Roughness'].default_value = 0.35
    bsdf.inputs['Sheen Tint'].default_value = (1.0, 0.85, 0.75, 1)

    # bump: pores (in), fine grain, mid lumps
    b1 = N.new('ShaderNodeBump'); b1.inputs['Strength'].default_value = 0.6; b1.inputs['Distance'].default_value = 0.00015
    L.new(pore.outputs['Color'], b1.inputs['Height'])
    fine = noise(2600.0, 3.0, 0.6)
    b2 = N.new('ShaderNodeBump'); b2.inputs['Strength'].default_value = 0.22; b2.inputs['Distance'].default_value = 0.00005
    L.new(fine.outputs['Fac'], b2.inputs['Height']); L.new(b1.outputs['Normal'], b2.inputs['Normal'])
    lump = noise(160.0, 4.0, 0.55)
    b3 = N.new('ShaderNodeBump'); b3.inputs['Strength'].default_value = 0.6; b3.inputs['Distance'].default_value = 0.0004
    L.new(lump.outputs['Fac'], b3.inputs['Height']); L.new(b2.outputs['Normal'], b3.inputs['Normal'])
    L.new(b3.outputs['Normal'], bsdf.inputs['Normal'])
    return m

def simple_mat(name, color, rough, metal=0.0, sss=0.0):
    m, N, L = node_mat(name)
    b = N['Principled BSDF']
    b.inputs['Base Color'].default_value = color
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss
        b.inputs['Subsurface Scale'].default_value = 0.0005
    return m

# ---------------------------------------------------------------- thread
def catmull(points, per=10):
    P = np.asarray(points, float)
    P = np.vstack([P[0], P, P[-1]])
    out = []
    for k in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[k - 1], P[k], P[k + 1], P[k + 2]
        for t in np.linspace(0, 1, per, endpoint=False):
            t2, t3 = t * t, t * t * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    out.append(P[-2])
    return np.array(out)

def thread_points(n_stitch=12):
    pts = []
    zs = np.linspace(Z0 + 0.006, Z1 - 0.004, n_stitch)[::-1]      # top to bottom
    def at(dz_arc, z, h):
        z = np.float64(z)
        rx, ry = radii(z); r = 0.5 * (rx + ry)
        th = wound_centre(z) + dz_arc / r
        p, _ = surface(np.array(th), np.array(z), np.array(h))
        return p
    for k, z in enumerate(zs):
        w = float(wound_halfwidth(np.float64(z), W)) + 0.0019
        # emerge on the left lip, arc over the wound, dive into the right lip a little lower
        pts += [at(-w, z - 0.0030, -0.0006), at(-w, z - 0.0029, 0.0003), at(-0.6 * w, z - 0.0016, 0.0022),
                at(0.0, z - 0.0002, 0.0030), at(0.6 * w, z + 0.0008, 0.0024),
                at(w, z + 0.0010, 0.0008), at(1.05 * w, z + 0.0008, -0.0006)]
        if k < n_stitch - 1:
            zn = zs[k + 1]
            # under the skin back to the left side: crosses the gap as a short dash inside the wound
            pts += [at(0.4 * w, 0.5 * (z + zn) + 0.0005, -0.0012), at(-0.4 * w, 0.5 * (z + zn) - 0.0005, -0.0012)]
    # tail: leaves the last stitch towards the right edge of frame
    end = pts[-1]
    pts += [end + np.array([0.006, -0.004, -0.001]), end + np.array([0.06, -0.012, 0.004]), end + np.array([0.25, -0.03, 0.02])]
    return catmull(pts, 8)

def build_thread(mat):
    P = thread_points()
    cu = bpy.data.curves.new('Thread', 'CURVE'); cu.dimensions = '3D'
    cu.bevel_depth = 0.00036; cu.bevel_resolution = 4; cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); sp.points.add(len(P) - 1)
    sp.points.foreach_set('co', np.hstack([P, np.ones((len(P), 1))]).astype(np.float32).ravel())
    ob = bpy.data.objects.new('Thread', cu); scn.collection.objects.link(ob)
    ob.data.materials.append(mat)
    return ob

# ---------------------------------------------------------------- leg hair
def build_hair(n=6500, seed=3):
    rng = np.random.default_rng(seed)
    th = TH0 + rng.uniform(-1.35, 1.35, n)
    z = rng.uniform(0.12, 0.47, n)
    rx, ry = radii(z); r = 0.5 * (rx + ry)
    dist = (th - wound_centre(z)) * r
    keep = ~((z > Z0 - 0.004) & (z < Z1 + 0.004) & (np.abs(dist) < 0.006))
    th, z = th[keep], z[keep]; n = len(th)
    root, nrm = surface(th, z, -0.0002)
    # tangent pointing down the leg with a random sideways lean
    tan_th = np.stack([-np.sin(th), np.cos(th), np.zeros(n)], -1)
    lean = rng.normal(0.0, 0.45, n)[:, None] + 0.35
    down = np.array([0, 0, -1.0])
    dirv = down * np.cos(lean) + tan_th * np.sin(lean)
    L = rng.uniform(0.0016, 0.0036, n)[:, None]
    rise = np.radians(rng.uniform(8, 20, n))[:, None]
    pts = []
    for k, f in enumerate([0.0, 0.33, 0.66, 1.0]):
        lift = np.sin(rise) * L * f * (1.0 - 0.45 * f)          # rises, then lies back down
        pts.append(root + dirv * (np.cos(rise) * L * f) + nrm * (lift + 0.0002 * (k > 0)))
    P = np.stack(pts, 1).reshape(-1, 3)
    hc = bpy.data.hair_curves.new('LegHair'); hc.add_curves([4] * n)
    hc.position_data.foreach_set('vector', P.astype(np.float32).ravel())
    rad = hc.attributes.new('radius', 'FLOAT', 'POINT')
    rad.data.foreach_set('value', np.tile([0.000065, 0.000055, 0.000045, 0.00002], n).astype(np.float32))
    ob = bpy.data.objects.new('LegHair', hc); scn.collection.objects.link(ob)
    m, N, Lk = node_mat('Hair')
    out = N['Material Output']
    for nd in list(N):
        if nd.type == 'BSDF_PRINCIPLED':
            N.remove(nd)
    hb = N.new('ShaderNodeBsdfHairPrincipled')
    try:
        hb.parametrization = 'MELANIN'
    except Exception:
        pass
    hb.inputs['Melanin'].default_value = 0.8; hb.inputs['Roughness'].default_value = 0.35
    Lk.new(hb.outputs[0], out.inputs['Surface'])
    hc.materials.append(m)
    return ob

# ---------------------------------------------------------------- scissors
def poly_mesh(name, outline, thick):
    bm = bmesh.new()
    vs = [bm.verts.new((x, y, 0)) for x, y in outline]
    f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]:
        v.co.z += thick
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); scn.collection.objects.link(ob)
    bv = ob.modifiers.new('bevel', 'BEVEL'); bv.width = thick * 0.35; bv.segments = 3
    return ob

def build_scissors(steel, gold):
    root = bpy.data.objects.new('Scissors', None); scn.collection.objects.link(root)
    blade = [(-0.010, 0.0065), (0.0, 0.0085), (0.030, 0.0068), (0.062, 0.0026), (0.074, 0.0003),
             (0.072, -0.0008), (0.040, -0.0016), (0.0, -0.0028), (-0.010, -0.0024)]
    for side, ang, zoff in ((1, 9, 0.0), (-1, -9, 0.0016)):
        half = bpy.data.objects.new(f'Half{side}', None); scn.collection.objects.link(half)
        half.parent = root; half.rotation_euler = (0, 0, math.radians(ang)); half.location.z = zoff
        outline = [(x, side * y) for x, y in blade]
        if side < 0:
            outline = outline[::-1]
        b = poly_mesh(f'Blade{side}', outline, 0.0014); b.parent = half; b.data.materials.append(steel)
        # shank and finger ring
        cu = bpy.data.curves.new(f'Shank{side}', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.0030; cu.bevel_resolution = 4
        sp = cu.splines.new('BEZIER'); sp.bezier_points.add(1)
        for bp, co in zip(sp.bezier_points, [(-0.006, 0.0, 0.0007), (-0.036, side * 0.020, 0.0007)]):
            bp.co = co; bp.handle_left_type = bp.handle_right_type = 'AUTO'
        sh = bpy.data.objects.new(f'Shank{side}', cu); scn.collection.objects.link(sh); sh.parent = half
        sh.data.materials.append(steel)
        bpy.ops.mesh.primitive_torus_add(major_radius=0.0115, minor_radius=0.0034, major_segments=64, minor_segments=16,
                                         location=(-0.047, side * 0.028, 0.0007))
        ring = bpy.context.active_object; ring.parent = half; ring.scale = (1.25, 0.95, 1.0)
        ring.rotation_euler = (0, 0, math.radians(side * 28)); ring.data.materials.append(steel)
        for p in ring.data.polygons:
            p.use_smooth = True
    bpy.ops.mesh.primitive_cylinder_add(radius=0.0021, depth=0.0042, vertices=48, location=(0, 0, 0.0008))
    sc = bpy.context.active_object; sc.parent = root; sc.data.materials.append(gold)
    return root

# ---------------------------------------------------------------- world, lights, camera
def world():
    w = bpy.data.worlds.new('World'); scn.world = w
    try:
        w.use_nodes = True
    except Exception:
        pass
    N, L = w.node_tree.nodes, w.node_tree.links
    bg = N['Background']; out = N['World Output']
    tc = N.new('ShaderNodeTexCoord')
    sep = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Window'], sep.inputs['Vector'])
    # diagonal: top-left -> bottom-right
    m = N.new('ShaderNodeMath'); m.operation = 'SUBTRACT'
    L.new(sep.outputs['X'], m.inputs[0]); L.new(sep.outputs['Y'], m.inputs[1])
    mr = N.new('ShaderNodeMapRange'); L.new(m.outputs['Value'], mr.inputs['Value'])
    mr.inputs['From Min'].default_value = -1.0; mr.inputs['From Max'].default_value = 1.0
    r = N.new('ShaderNodeValToRGB'); L.new(mr.outputs['Result'], r.inputs['Fac'])
    r.color_ramp.elements[0].color = (0.254, 0.558, 0.880, 1)   # sRGB 138,197,241
    r.color_ramp.elements[1].color = (0.356, 0.716, 1.000, 1)   # sRGB 162,219,255
    cam_bg = N.new('ShaderNodeBackground'); L.new(r.outputs['Color'], cam_bg.inputs['Color'])
    cam_bg.inputs['Strength'].default_value = 1.0
    bg.inputs['Color'].default_value = (0.6, 0.62, 0.68, 1); bg.inputs['Strength'].default_value = 0.22
    lp = N.new('ShaderNodeLightPath'); mx = N.new('ShaderNodeMixShader')
    L.new(lp.outputs['Is Camera Ray'], mx.inputs['Fac'])
    L.new(bg.outputs['Background'], mx.inputs[1]); L.new(cam_bg.outputs['Background'], mx.inputs[2])
    L.new(mx.outputs['Shader'], out.inputs['Surface'])

def lights():
    sun = bpy.data.lights.new('Key', 'SUN'); sun.energy = 5.5; sun.angle = math.radians(2.5)
    sun.color = (1.0, 0.95, 0.88)
    so = bpy.data.objects.new('Key', sun); scn.collection.objects.link(so)
    so.rotation_euler = Vector((0.62, 0.55, -0.56)).to_track_quat('-Z', 'Y').to_euler()
    fill = bpy.data.lights.new('Fill', 'AREA'); fill.energy = 1.5; fill.size = 0.6; fill.color = (0.85, 0.9, 1.0)
    fo = bpy.data.objects.new('Fill', fill); scn.collection.objects.link(fo)
    fo.location = (0.45, -0.35, 0.35)
    fo.rotation_euler = (Vector((0, -0.05, 0.29)) - fo.location).to_track_quat('-Z', 'Y').to_euler()

def camera(target, offset, lens=50, fstop=6.0, roll=-4.0):
    cd = bpy.data.cameras.new('Cam'); cd.lens = lens; cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 36
    cd.clip_start = 0.005
    co = bpy.data.objects.new('Cam', cd); scn.collection.objects.link(co)
    co.location = Vector(target) + Vector(offset)
    q = (Vector(target) - co.location).to_track_quat('-Z', 'Y')
    co.rotation_euler = (q @ Matrix.Rotation(math.radians(roll), 4, 'Z').to_quaternion()).to_euler()
    cd.dof.use_dof = True; cd.dof.focus_distance = (Vector(target) - co.location).length; cd.dof.aperture_fstop = fstop
    scn.camera = co
    return co

# ---------------------------------------------------------------- build
t0 = time.time()
leg = build_leg(); leg.data.materials.append(skin_material())
build_hair()
thread_mat = simple_mat('Thread', (0.86, 0.86, 0.84, 1), 0.65, sss=0.3)
build_thread(thread_mat)
steel = simple_mat('Steel', (0.62, 0.66, 0.74, 1), 0.2, metal=1.0)
gold = simple_mat('Gold', (0.95, 0.70, 0.30, 1), 0.25, metal=1.0)
sc = build_scissors(steel, gold)
zc = Z0 - 0.002
p, n = surface(np.array(TH0 + 0.13), np.array(Z0 - 0.006), np.array(0.006))
sc.location = Vector(p.tolist())
sc.rotation_euler = (math.radians(90), math.radians(-34), 0)
sc.scale = (0.62, 0.62, 0.62)
world(); lights()
target = (0.002, -0.053, 0.284)
camera(target, (0.0, -0.215, 0.022), fstop=4.0)
print('BUILD_SECONDS', round(time.time() - t0, 1))

r = scn.render
r.engine = 'CYCLES'; scn.cycles.device = 'CPU'
scn.cycles.samples = SAMPLES; scn.cycles.use_adaptive_sampling = True; scn.cycles.adaptive_threshold = 0.02
scn.cycles.use_denoising = True
r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, RES
try:
    scn.view_settings.view_transform = 'Standard'
    scn.view_settings.look = 'None'
    scn.view_settings.exposure = -0.2
except Exception as e:
    print('LOOK', e)
r.film_transparent = True
r.image_settings.color_mode = 'RGBA'
r.filepath = OUT
if BLEND:
    bpy.ops.wm.save_as_mainfile(filepath=BLEND)
t0 = time.time(); bpy.ops.render.render(write_still=True)
print('RENDER_SECONDS', round(time.time() - t0, 1))
