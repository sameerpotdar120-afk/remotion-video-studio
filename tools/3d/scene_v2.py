"""Stitches test frame v2: anatomy + thread physics + layered skin + steel scissors, rendered in Cycles.

Run: blender -b --factory-startup -P tools/3d/scene_v2.py -- <out.png> <res%> <samples> [save.blend]
Matches the reference moment ~5.6 s (thread pulled tight, scissors about to snip the tail).
"""
import sys, os, math, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import bpy
from mathutils import Vector, Matrix, Quaternion

from leg import Leg
import suture

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['/tmp/v2.png', '25', '16']
OUT, RES, SAMPLES = argv[0], int(argv[1]), int(argv[2])
BLEND = argv[3] if len(argv) > 3 else None
W_PX, H_PX = 1080, 1920
LENS, SENSOR = 100.0, 36.0
F_PX = H_PX * LENS / SENSOR

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
scn = bpy.context.scene
T0 = time.time()

# =========================================================== geometry + camera, fitted to the reference frame (rig.py)
import rig
leg, cam = rig.setup(Leg, suture.plan)
# the gap's opening, after the camera and the cut line are solved (Dec 12). fit_centre back-projects the reference's
# gap pixels onto the wound's floor, 3 mm down, and seen at this angle the opening then rendered ~9 px left of the
# reference's on both edges, every row (the loops, anchored to the line, were right). GAP_DX moves the opening only
GAP_DX = float(os.environ.get('GAP_DX', 0.0008))   # 0.8 mm: edges within ~1 px (crop, rows 480-960)
if GAP_DX:
    leg.gap_dx = GAP_DX; leg.build()
    print('GAP_DX', GAP_DX)
C, f, r, u = cam.C, cam.f, cam.r, cam.u
Wc = cam.Wc
print('LEG fitted', round(time.time() - T0, 1), 's')


def mesh_from_grid(name, P, wrap_k=False, attrs=None, smooth=True):
    """Quad mesh from a (rows, cols, 3) grid; wrap_k closes the columns into a ring."""
    rows, cols = P.shape[:2]
    i = np.arange(rows - 1)[:, None]
    j = np.arange(cols if wrap_k else cols - 1)[None, :]
    a = i * cols + j; b = i * cols + (j + 1) % cols; c = (i + 1) * cols + (j + 1) % cols; d = (i + 1) * cols + j
    quads = np.stack([a, b, c, d], -1).reshape(-1, 4)
    me = bpy.data.meshes.new(name)
    me.vertices.add(rows * cols)
    me.vertices.foreach_set('co', P.reshape(-1, 3).astype(np.float32).ravel())
    me.loops.add(len(quads) * 4)
    me.loops.foreach_set('vertex_index', quads.astype(np.int32).ravel())
    me.polygons.add(len(quads))
    me.polygons.foreach_set('loop_start', (np.arange(len(quads)) * 4).astype(np.int32))
    me.update(calc_edges=True)
    me.polygons.foreach_set('use_smooth', np.full(len(quads), smooth))
    for k, v in (attrs or {}).items():
        at = me.attributes.new(k, 'FLOAT', 'POINT')
        at.data.foreach_set('value', np.asarray(v, np.float32).ravel())
    ob = bpy.data.objects.new(name, me)
    scn.collection.objects.link(ob)
    return ob



# =========================================================== camera (solved in rig.setup)
project = cam.project
# (Dec 14) everything placed from the hero frame's pixels, and the lights, go through the hero camera so they stay
# fixed in the world when CAM_SIM moves the render camera (same object without CAM_SIM)
cam_h = getattr(leg, 'cam_hero', cam)
print('CAM dist', round(cam.dist, 4), 'top', project(leg.surface_at(0.0, leg.Z1 - 0.001)).round(1),
      'bot', project(leg.surface_at(0.0, leg.Z0 + 0.001)).round(1))

cd = bpy.data.cameras.new('Cam'); cd.lens = LENS; cd.sensor_fit = 'VERTICAL'; cd.sensor_height = SENSOR
cd.clip_start = 0.002
cam_ob = bpy.data.objects.new('Cam', cd); scn.collection.objects.link(cam_ob)
cam_ob.matrix_world = Matrix(((r[0], u[0], -f[0], C[0]), (r[1], u[1], -f[1], C[1]), (r[2], u[2], -f[2], C[2]), (0, 0, 0, 1)))
cd.dof.use_dof = os.environ.get('DOF', '0') != '0'      # default all sharp: post.py blurs by row, side and depth (DOF=1: lens)
# focus: FOCUS_T along the cut (0 bottom, 1 top; 0.5 = the solve's centre). The reference is sharpest at rows
# ~800-1300 and its fine texture falls ~5x by the top of the frame: shallow focus, set low on the cut
FOCUS_T = float(os.environ.get('FOCUS_T', 0.36))
Wf = leg.surface_at(0.0, leg.Z0 + FOCUS_T * (leg.Z1 - leg.Z0))
cd.dof.focus_distance = float((Wf - C) @ f)
cd.dof.aperture_fstop = float(os.environ.get('FSTOP', 6.0))   # p23: f/5 matched the falloff, ring A too soft
cd.dof.aperture_blades = 0
scn.camera = cam_ob


ray_point = cam_h.ray_point


# =========================================================== scissors: built from swept sections, posed from the reference
# =========================================================== materials
def new_mat(name):
    m = bpy.data.materials.new(name)
    return m, m.node_tree.nodes, m.node_tree.links


class NB:
    """Tiny node-building helper."""
    def __init__(self, nodes, links):
        self.N, self.L = nodes, links
        self.tc = nodes.new('ShaderNodeTexCoord')

    def noise(self, scale, detail=4.0, rough=0.55, dist=0.0, stretch=None):
        n = self.N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale
        n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough
        n.inputs['Distortion'].default_value = dist
        self.L.new(self._vec(stretch), n.inputs['Vector']); return n

    def voronoi(self, scale, feature='F1', rand=1.0, stretch=None):
        v = self.N.new('ShaderNodeTexVoronoi'); v.feature = feature
        v.inputs['Scale'].default_value = scale; v.inputs['Randomness'].default_value = rand
        self.L.new(self._vec(stretch), v.inputs['Vector']); return v

    def _vec(self, stretch):
        if stretch is None:
            return self.tc.outputs['Object']
        mp = self.N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch
        self.L.new(self.tc.outputs['Object'], mp.inputs['Vector']); return mp.outputs['Vector']

    def ramp(self, sock, stops):
        r = self.N.new('ShaderNodeValToRGB'); self.L.new(sock, r.inputs['Fac'])
        cr = r.color_ramp
        while len(cr.elements) < len(stops):
            cr.elements.new(0.5)
        for e, (pos, col) in zip(cr.elements, stops):
            e.position = pos; e.color = col if len(col) == 4 else (*col, 1.0)
        return r.outputs['Color']

    def mix(self, a, b, fac, blend='MIX'):
        x = self.N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = blend
        self._in(x.inputs['Factor'], fac); self._in(x.inputs['A'], a); self._in(x.inputs['B'], b)
        return x.outputs['Result']

    def math(self, op, a, b=0.0):
        m = self.N.new('ShaderNodeMath'); m.operation = op
        self._in(m.inputs[0], a); self._in(m.inputs[1], b); return m.outputs['Value']

    def maprange(self, v, a, b, c, d):
        m = self.N.new('ShaderNodeMapRange'); self._in(m.inputs['Value'], v)
        m.inputs['From Min'].default_value = a; m.inputs['From Max'].default_value = b
        m.inputs['To Min'].default_value = c; m.inputs['To Max'].default_value = d
        return m.outputs['Result']

    def attr(self, name):
        a = self.N.new('ShaderNodeAttribute'); a.attribute_name = name; return a.outputs['Fac']

    def bump(self, height, strength, distance, normal=None):
        b = self.N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = strength
        b.inputs['Distance'].default_value = distance
        self._in(b.inputs['Height'], height)
        if normal is not None:
            self.L.new(normal, b.inputs['Normal'])
        return b.outputs['Normal']

    def _in(self, sock, v):
        if hasattr(v, 'is_linked') or hasattr(v, 'links'):
            self.L.new(v, sock)
        elif isinstance(v, (tuple, list)):
            sock.default_value = v if len(v) == 4 or len(sock.default_value) == len(v) else (*v, 1.0)
        else:
            sock.default_value = v


SKIN_DIR = os.path.abspath(os.environ.get('SKIN_MAPS', os.path.join(os.path.dirname(os.path.abspath(__file__)),
                                                                   '..', '..', 'out', '3d_cache')))
SKIN_META = json.load(open(os.path.join(SKIN_DIR, 'skin_meta.json')))   # run tools/3d/skin_maps.py first


def skin_map(N, L, name, interp='Linear'):
    """Image node for one of skin_maps' textures on the leg's 'SkinUV' (values are data, not colour)."""
    im = bpy.data.images.load(os.path.join(SKIN_DIR, name)); im.colorspace_settings.name = 'Non-Color'
    t = N.new('ShaderNodeTexImage'); t.image = im; t.interpolation = interp; t.extension = 'EXTEND'
    uv = N.new('ShaderNodeUVMap'); uv.uv_map = 'SkinUV'; L.new(uv.outputs['UV'], t.inputs['Vector'])
    return t


def skin_material():
    m, N, L = new_mat('Skin')
    b = N['Principled BSDF']; nb = NB(N, L)
    alb_t = skin_map(N, L, 'skin_albedo.png')
    hgt_t = skin_map(N, L, 'skin_height.png', 'Cubic')
    rgh_t = skin_map(N, L, 'skin_rough.png')
    pig_t = skin_map(N, L, 'skin_pig.png')
    base = (0.50, 0.205, 0.088, 1)
    # broad blood/pigment patches (2-6 cm), paler patches, mid mottling (2-8 mm), freckles, follicles
    hemo = nb.ramp(nb.noise(16, 3, 0.5, 0.3).outputs['Fac'], [(0.40, (1.02, 1.01, 1.01)), (0.68, (1.0, 0.88, 0.85))])
    pale = nb.ramp(nb.noise(6.5, 2, 0.5).outputs['Fac'], [(0.45, (0, 0, 0)), (0.70, (1, 1, 1))])
    col = nb.mix(base, hemo, 1.0, 'MULTIPLY')
    col = nb.mix(col, (0.56, 0.31, 0.19, 1), nb.math('MULTIPLY', pale, 0.40))
    # mottling, follicle specks and stubble, freckles, furrow cavities, dry scale: skin_maps (physical scale)
    albv = N.new('ShaderNodeVectorMath'); albv.operation = 'SCALE'; L.new(alb_t.outputs['Color'], albv.inputs[0])
    albv.inputs['Scale'].default_value = SKIN_META['ALB_SCALE']
    # speck density fitted to the reference (fit_skin_tone.py, skin_speck.png, byte / 128): where the reference's skin
    # is clean the fine albedo detail and the pigment specks thin out, where it is stubbly they stay (pigment up to 1.9x)
    speck = 1.0
    if os.environ.get('SKIN_SPECK', '1') != '0' and os.path.exists(os.path.join(SKIN_DIR, 'skin_speck.png')):
        spk_t = skin_map(N, L, 'skin_speck.png', 'Linear')
        speck = nb.math('MULTIPLY', spk_t.outputs['Color'], 255.0 / 128.0)
        print('SKIN_SPECK on')
    # edge fade (Dec 12): toward the silhouette the texture foreshortens and the dark specks and albedo detail bunch into
    # a dark line 10-15 px inside the leg's edge (p45: 10-15 levels below the reference, whose edge is clean); fade
    # both with the view cosine n.v from EDGE_C1 (full) down to EDGE_MIN at EDGE_C0. EDGE_MIN=1 turns it off
    edge_min = float(os.environ.get('EDGE_MIN', 0.25))
    if edge_min < 1.0:
        geo = N.new('ShaderNodeNewGeometry'); dv = N.new('ShaderNodeVectorMath'); dv.operation = 'DOT_PRODUCT'
        L.new(geo.outputs['Normal'], dv.inputs[0]); L.new(geo.outputs['Incoming'], dv.inputs[1])
        efade = nb.maprange(dv.outputs['Value'], float(os.environ.get('EDGE_C0', 0.12)),
                            float(os.environ.get('EDGE_C1', 0.35)), edge_min, 1.0)
        speck = nb.math('MULTIPLY', speck, efade)
        print('EDGE_FADE on', edge_min)
    else:
        efade = None
    # (the speck map thins ONLY the pigment layer below: applied to the albedo detail too it also flattened the
    # mottling and flakes, which the reference's 'clean' left side has plenty of)
    alb_k = speck if os.environ.get('SPECK_ALB', '0') == '1' else 1.0
    # texture amplitude fitted to the reference (fit_skin_tone.py --only=detail, skin_detail.png, byte / 128): the
    # reference is nearly smooth at the far left and right and has strong flakes left of the cut; it scales the
    # albedo detail (about its mean, 0.778 x ALB_SCALE) and the relief below
    det = None
    if os.environ.get('SKIN_DETAIL', '1') != '0' and os.path.exists(os.path.join(SKIN_DIR, 'skin_detail.png')):
        det_t = skin_map(N, L, 'skin_detail.png', 'Linear')
        det = nb.math('MULTIPLY', det_t.outputs['Color'], 255.0 / 128.0 * float(os.environ.get('SKIN_DETAIL_K', 1.0)))
        if efade is not None:
            det = nb.math('MULTIPLY', det, efade)
        # (Dec 12) DET_NEAR: beside the cut the reference's albedo is smooth tan (its texture there is raised bumps, the
        # iso layer), so the albedo detail fades by DET_NEAR x the cut falloff ('redness' ^ ISO_NEAR)
        dnear = float(os.environ.get('DET_NEAR', 0.8 if os.path.exists(os.path.join(SKIN_DIR, 'skin_isoh.png')) else 0.0))
        if dnear > 0:
            fall = nb.math('POWER', nb.math('MAXIMUM', nb.attr('redness'), 0.0), float(os.environ.get('ISO_NEAR', 0.2)))
            det = nb.math('MULTIPLY', det, nb.math('SUBTRACT', 1.0, nb.math('MULTIPLY', fall, dnear)))
        am = 0.778 * SKIN_META['ALB_SCALE']
        albd = nb.mix((am, am, am, 1.0), albv.outputs['Vector'], det)
        albd.node.clamp_factor = False; albd.node.clamp_result = False        # det runs to 1.9: extrapolate
        print('SKIN_DETAIL on')
    else:
        albd = albv.outputs['Vector']
    col = nb.mix(col, nb.mix((1.0, 1.0, 1.0, 1.0), albd, alb_k), 1.0, 'MULTIPLY')
    # big dry flakes (skin_maps' skin_flake.png) placed by a zone fitted to the reference (fit_skin_tone.py
    # --only=flake, skin_flakez.png, byte / 128): pale raised plates where its skin is dry, none where it is smooth
    flk = None
    if os.environ.get('SKIN_FLAKE', '1') != '0' and all(os.path.exists(os.path.join(SKIN_DIR, f))
                                                        for f in ('skin_flake.png', 'skin_flakez.png')):
        fl_t = skin_map(N, L, 'skin_flake.png', 'Cubic'); fz_t = skin_map(N, L, 'skin_flakez.png', 'Linear')
        flk = nb.math('MULTIPLY', nb.math('MULTIPLY', fl_t.outputs['Color'], fz_t.outputs['Color']),
                      255.0 / 128.0 * float(os.environ.get('FLAKE_K', 1.0)))
        _dn = float(os.environ.get('DET_NEAR', 0.8 if os.path.exists(os.path.join(SKIN_DIR, 'skin_isoh.png')) else 0.0))
        if _dn > 0:    # the big flakes fade beside the cut too (see DET_NEAR)
            fall = nb.math('POWER', nb.math('MAXIMUM', nb.attr('redness'), 0.0), float(os.environ.get('ISO_NEAR', 0.2)))
            flk = nb.math('MULTIPLY', flk, nb.math('SUBTRACT', 1.0, nb.math('MULTIPLY', fall, _dn)))
        fa = float(os.environ.get('FLAKE_ALB', 0.35))
        ftg, ftb = (float(v) for v in os.environ.get('FLAKE_TINT', '1.8,2.5').split(','))   # whitish: g, b gain more (1.05,1.10 kept them orange)
        col = nb.mix(col, (1.0 + fa, 1.0 + ftg * fa, 1.0 + ftb * fa, 1.0), flk, 'MULTIPLY')
        print('SKIN_FLAKE on')
    # isotropic albedo mottle (Dec 13, tools/3d/crumb.py, skin_crumb.png): the reference's far left is round crumbly
    # pale-pink blotches where ours were the sideways streaks. Placed by skin_crumbz.png (byte / 128) or a uniform
    # CRUMB_Z for crop tests
    crz = None
    if os.environ.get('SKIN_CRUMB', '1') != '0' and os.path.exists(os.path.join(SKIN_DIR, 'skin_crumb.png')):
        if os.environ.get('CRUMB_Z'):
            crz = float(os.environ['CRUMB_Z'])
        elif os.path.exists(os.path.join(SKIN_DIR, 'skin_crumbz.png')):
            crz = nb.math('MULTIPLY', skin_map(N, L, 'skin_crumbz.png', 'Linear').outputs['Color'], 255.0 / 128.0)
    if crz is not None:
        cr_t = skin_map(N, L, 'skin_crumb.png', 'Cubic')
        ck = float(os.environ.get('CRUMB_K', 0.06))           # albedo change per sigma at zone 1
        ctg, ctb = (float(v) for v in os.environ.get('CRUMB_TINT', '1.15,1.2').split(','))   # paler = whiter (ref a/L, b/L < 0)
        crv = nb.math('MULTIPLY', nb.math('MULTIPLY', nb.math('SUBTRACT', cr_t.outputs['Color'], 0.5), 8.0 * ck), crz)
        cr_rgb = N.new('ShaderNodeCombineColor')
        for i_, g_ in enumerate((1.0, ctg, ctb)):
            L.new(nb.math('ADD', 1.0, nb.math('MULTIPLY', crv, g_)), cr_rgb.inputs[i_])
        col = nb.mix(col, cr_rgb.outputs['Color'], 1.0, 'MULTIPLY')
        print('SKIN_CRUMB on')
    # broad skin tone fitted to the reference frame (tools/3d/fit_skin_tone.py): blood under the skin, sallow and pale
    # patches at a few mm and up, stored as a multiplier (byte / 128); skipped if not fitted or SKIN_ERY=0
    # SKIN_ERY_ZMAX='z0,z1' (Dec 19): fade both tone maps out (to x1) from leg z0 to z1. They were fitted at 22-28 s with
    # the hem at z ~0.416, where the reference shows shorts: a raised hem (30 s) bared a yellow and red band there
    _ery_fac = 1.0
    if os.environ.get('SKIN_ERY_ZMAX'):
        _ez0, _ez1 = (float(v) for v in os.environ['SKIN_ERY_ZMAX'].split(','))
        _esep = N.new('ShaderNodeSeparateXYZ'); L.new(nb.tc.outputs['Object'], _esep.inputs['Vector'])
        _ery_fac = nb.maprange(_esep.outputs['Z'], _ez0, _ez1, 1.0, 0.0)
    # SKIN_ERY_ZMIN='z0,z1' (Dec 20): the same fade at the bottom, x1 below z0 up to full at z1. The 7 s fit's maps end
    # at z ~0.214 (map rows 0.91), which showed as an orange band across the lower leg in the wider 0.5-2.5 s frames
    if os.environ.get('SKIN_ERY_ZMIN'):
        _ez0, _ez1 = (float(v) for v in os.environ['SKIN_ERY_ZMIN'].split(','))
        _esep2 = N.new('ShaderNodeSeparateXYZ'); L.new(nb.tc.outputs['Object'], _esep2.inputs['Vector'])
        _lo = nb.maprange(_esep2.outputs['Z'], _ez0, _ez1, 0.0, 1.0)
        _ery_fac = _lo if isinstance(_ery_fac, float) else nb.math('MULTIPLY', _ery_fac, _lo)
    if os.environ.get('SKIN_ERY', '1') != '0' and os.path.exists(os.path.join(SKIN_DIR, 'skin_ery.png')):
        ery_t = skin_map(N, L, 'skin_ery.png')
        eryv = N.new('ShaderNodeVectorMath'); eryv.operation = 'SCALE'; L.new(ery_t.outputs['Color'], eryv.inputs[0])
        eryv.inputs['Scale'].default_value = 255.0 / 128.0
        col = nb.mix(col, eryv.outputs['Vector'], _ery_fac, 'MULTIPLY')
        print('SKIN_ERY on')
    # finer residual tone (fit_skin_tone.py with TONE_FINE=1): the sharp pale-to-tan edge left of the cut
    if os.environ.get('SKIN_ERY_FINE', '1') != '0' and os.path.exists(os.path.join(SKIN_DIR, 'skin_ery_fine.png')):
        eryf_t = skin_map(N, L, 'skin_ery_fine.png')
        eryf = N.new('ShaderNodeVectorMath'); eryf.operation = 'SCALE'; L.new(eryf_t.outputs['Color'], eryf.inputs[0])
        eryf.inputs['Scale'].default_value = 255.0 / 128.0
        col = nb.mix(col, eryf.outputs['Vector'], _ery_fac, 'MULTIPLY')
        print('SKIN_ERY_FINE on')
    # wound rim inflammation
    red = nb.attr('redness')
    col = nb.mix(col, nb.mix(col, (1.0, 0.70, 0.66, 1), 1.0, 'MULTIPLY'), nb.math('MULTIPLY', red, 0.25))
    # (Dec 15) inflammation on the healing swell (leg 'swell' mask, LEG_SWELL): INFLAM = 'k' 0..1 blends the swollen lips
    # to the reference's red (median sRGB ~(200,102,97) at 11-14 s) with a thin yellow-orange halo at their outer foot
    _inf = float(os.environ.get('INFLAM', 0.0))
    _infc = None                     # inflamed core weight (0..1), used again below for pigment, relief and gloss
    if _inf > 0:
        swm = nb.attr('swell')
        _ic = tuple(float(v) for v in os.environ.get('INFLAM_COL', '0.61,0.10,0.076').split(','))
        _hc = tuple(float(v) for v in os.environ.get('INFLAM_HALO', '0.80,0.42,0.12').split(','))
        core = nb.maprange(swm, *(float(v) for v in os.environ.get('INFLAM_CORE', '0.15,0.45').split(',')), 0.0, 1.0)
        _h0, _h1, _h2 = (float(v) for v in os.environ.get('INFLAM_HB', '0.03,0.10,0.22').split(','))
        halo = nb.math('SUBTRACT', nb.maprange(swm, _h0, _h1, 0.0, 1.0), nb.maprange(swm, _h1, _h2, 0.0, 1.0))
        col = nb.mix(col, _hc + (1,), nb.math('MULTIPLY', halo, _inf * float(os.environ.get('INFLAM_HALO_K', 0.6))))
        col = nb.mix(col, _ic + (1,), nb.math('MULTIPLY', core, _inf))
        _infc = nb.math('MULTIPLY', core, _inf)
    # the cut: pale cut epidermis -> dermis -> dark wet blood at the bottom
    wd = nb.attr('wdepth'); wc = nb.attr('wcut')
    # the rim's top keeps skin (SSS, colour): the reference's right lip reads (225,167,147) right up to the gap, so the
    # wound treatment only starts once the wall has dropped a little
    # WOUND_WC = 'd0,d1' (Dec 21): the wall depth over which the wound colour fades in. At 0.5 s the reference's lit
    # right wall is saturated orange-red right up to the skin (wound-aligned profile +20 px: L 47 a 32 b 32) where the
    # default kept skin there and read as a pale rim (L 57 a 23 b 23)
    _wwc = [float(v) for v in os.environ.get('WOUND_WC', '0.02,0.10').split(',')]
    wc = nb.math('MULTIPLY', wc, nb.maprange(wd, _wwc[0], _wwc[1], 0.0, 1.0))
    tissue_n = nb.noise(900, 6, 0.7, 0.4).outputs['Fac']
    # (reference: the sloped right wall reads as pale cut skin for most of its height, the floor dark maroon)
    # (reference, row 990: the lip keeps the skin's colour, the wall turns dark within a few px and the gap's core is
    # near-black maroon, graded ~(30-49, 0, 0); no pale band, no lit floor)
    # (reference, c-crops: the lit top of the right wall is the bright rim, pale pink ~(225,167,147) graded, b/r 0.65
    # against the skin's 0.5, then within ~2 px it is near-black maroon: cut dermis on top, blood below)
    # WOUND_DEEP (Dec 13) = the two deep stops 'r,g,b;r,g,b'. In the gap the reference reads median L 11.9, a* 17.1 (dark
    # but red-brown, clotted); ours 7.8 / 14.9 with the old stops (0.13,0.018,0.012;0.05,0.002,0.002, clot ramp
    # 0.38,0.50,0.62,1.45 at scale 260); crops: wall stop 0.20,0.03,0.032 gave 11.8 / 18.2 but redder walls (60 px cells
    # a* +2..+6, p89); 0.15,0.024,0.024 gives 11.4 / 17.7 with cells 0.4 dE from the old colour's
    _wd1, _wd2 = (tuple(float(v) for v in t.split(',')) for t in
                  os.environ.get('WOUND_DEEP', '0.15,0.024,0.024;0.085,0.005,0.008').split(';'))
    # WOUND_STOPS (Dec 13) = depth fractions where the pale cut tissue ends and the dark begins. Median profiles across
    # the cut (y 900-1200): the reference steps from ~15 in the gap to its rim's ~169 within 2-4 px; ours ramped
    # 24 -> 78 -> 126 -> 161 over 8-12 px, the key lighting the pale upper wall (0.45 / 0.52 before)
    _ws0, _ws1 = (float(v) for v in os.environ.get('WOUND_STOPS', '0.15,0.22').split(','))
    # WOUND_TOP = 't0,t1,k' (Dec 13): above cutz t0..t1 the depth that picks the colour is scaled by 1 - k, so the top of
    # the cut keeps the old pale upper wall (the reference's right wall shows lit beige there, dark lower down)
    _wt = [float(v) for v in os.environ.get('WOUND_TOP', '0.45,0.6,-3').split(',')]
    wd_c = wd if _wt[2] == 0 else nb.math('MULTIPLY', wd, nb.math('SUBTRACT', 1.0, nb.math('MULTIPLY', nb.maprange(nb.attr('cutz'), _wt[0], _wt[1], 0.0, 1.0), _wt[2])))
    # WOUND_PALE = 'r,g,b;r,g,b' (Dec 21): the two upper-wall stops (cut epidermis, dermis). The 0.5 s reference's upper
    # wall is orange-red, not pale pink (see WOUND_WC)
    _wp0, _wp1 = (tuple(float(v) for v in s.split(',')) for s in
                  os.environ.get('WOUND_PALE', '0.60,0.38,0.31;0.54,0.31,0.25').split(';'))
    wcol = nb.ramp(wd_c, [(0.0, _wp0), (_ws0, _wp1), (_ws1, _wd1), (1.0, _wd2)])
    wcol = nb.mix(wcol, nb.ramp(tissue_n, [(0.3, (0.75, 0.70, 0.70)), (0.7, (1.15, 1.1, 1.1))]), 1.0, 'MULTIPLY')
    # blood pools and clots: the reference's gap is blotchy (patches from ~(60,27,26) to (30,0,0)), never an even tube
    clot_n = nb.noise(float(os.environ.get('CLOT_SCALE', 160)), 3, 0.6, 0.6).outputs['Fac']
    # CLOT_RAMP (Dec 13) = lo position, lo gain, hi position, hi gain (the tints keep their ratios): the reference's gap
    # interior is blotchier than ours, L p10/50/90 2.9/12.4/35 against our 5.0/9.8/35
    c0, g0, c1, g1 = (float(v) for v in os.environ.get('CLOT_RAMP', '0.36,0.25,0.64,1.8').split(','))
    wcol = nb.mix(wcol, nb.ramp(clot_n, [(c0, (g0, g0 * 0.84, g0 * 0.9)), (c1, (g1, g1 * 0.93, g1))]),
                  nb.maprange(wd, _ws0, _ws1 + 0.08, 0.0, 1.0), 'MULTIPLY')   # (was 0.45-0.6)
    # WOUND_TOP_DARK (Dec 13): above WOUND_TOP's t0..t1 the wound albedo is scaled by this. At the top of the cut the
    # right wall faces the key and rendered (116,55,55) where the reference stays (58,10,0)..(72,27,31) right up to its rim
    _wtd = float(os.environ.get('WOUND_TOP_DARK', 6.0))
    if _wtd != 1.0:
        wcol = nb.mix(wcol, (_wtd, _wtd, _wtd, 1.0), nb.maprange(nb.attr('cutz'), _wt[0], _wt[1], 0.0, 1.0), 'MULTIPLY')
    # RWALL_TOP = 't0,t1,gain' (Dec 13): the right wall's wound albedo scaled by gain above cutz t0..t1. That wall faces
    # the key: with the floor's colour it rendered a (60-116, red) strip between the gap and the rim, where the
    # reference's dark band is one even maroon right up to its rim. '' = off
    _rwt = os.environ.get('RWALL_TOP', '0.45,0.6,0.15')
    if _rwt:
        q0, q1, qg = (float(v) for v in _rwt.split(','))
        qf = nb.math('MULTIPLY', nb.attr('rwall'), nb.maprange(nb.attr('cutz'), q0, q1, 0.0, 1.0))
        wcol = nb.mix(wcol, (qg, qg, qg, 1.0), qf, 'MULTIPLY')
    col = nb.mix(col, wcol, wc)
    # RIM_PALE = 't0,t1,amount,r,g,b' (Dec 13): the right rim's albedo pulled toward a pale pink above cutz t0..t1 (the
    # cut dermis edge: the reference's rim reads (230,176,156) beside skin (177,123,89)). '' = off
    _rp = os.environ.get('RIM_PALE', '0.55,0.7,1.0,0.80,0.52,0.42')
    if _rp:
        p0, p1, pam, pr, pg, pb = (float(v) for v in _rp.split(','))
        col = nb.mix(col, (pr, pg, pb, 1.0), nb.math('MULTIPLY', nb.math('MULTIPLY', nb.attr('rim'),
                     nb.maprange(nb.attr('cutz'), p0, p1, 0.0, 1.0)), pam))
    # (Dec 15) WALL_FAT = 'k' 0..1: the right wall of the gap turns to yellow fat (FILL_COL), as the reference's at 15 s
    # on: up close its gap is black on the left and a yellow strip on the right, the wall seen side-on once the camera
    # has swung round (not a layer filling the gap, which LEG_FILL models and which read as an olive strip with no
    # black). WALL_FAT_Z = 'cutz:k,...' along the cut. Uses leg's 'rwall' mask (LEG_RWALL_IN adds floor before it)
    _wf = float(os.environ.get('WALL_FAT', 0.0))
    if _wf > 0:
        _fc0 = tuple(float(v) for v in os.environ.get('FILL_COL', '0.72,0.40,0.045').split(','))
        wfz = nb.attr('rwall')
        _wfz = os.environ.get('WALL_FAT_Z', '')
        if _wfz:
            kn = sorted((float(a), float(b)) for a, b in (q.split(':') for q in _wfz.split(',')))
            zr = nb.ramp(nb.attr('cutz'), [(a, (b, b, b)) for a, b in kn])
            wfz = nb.math('MULTIPLY', wfz, zr)
        col = nb.mix(col, _fc0 + (1,), nb.math('MULTIPLY', wfz, _wf))
    # (Dec 15) FILL_COL: the healing fill's top face in the gap (leg 'fill' mask, LEG_FILL): the reference's yellow
    # layer at 16-18 s reads median sRGB (240,188,68), p10 (204,156,37), p90 (251,200,104); a soft noise keeps it
    # from reading as flat paint. Only when LEG_FILL is set (the mask is 0 otherwise)
    _fill = None
    if os.environ.get('LEG_FILL', ''):
        _fill = nb.attr('fill')
        if os.environ.get('LEG_FILL_WALLS', ''):   # the whole gap's faces take the fill's colour (leg 'gapin')
            _fill = nb.math('MAXIMUM', _fill, nb.attr('gapin'))
        _fc = tuple(float(v) for v in os.environ.get('FILL_COL', '0.72,0.40,0.045').split(','))
        _fcv = _fc + (1,)
        # (Dec 16) FILL_COL2 + FILL_COL_Z='z0,z1': the fill's colour along the cut (leg 'cutz', 0 bottom, 1 top): FILL_COL2
        # at cutz <= z0, FILL_COL at >= z1. At 19.5 s the reference's fill is pink above row ~950 (240,155,150) and
        # stays orange below row ~1100 (215,120,105)
        if os.environ.get('FILL_COL2'):
            # 'z0,z1[,z2,z3]': with four values FILL_COL holds only between z1 and z2, FILL_COL2 again above z3 (19.5 s:
            # the reference's fill is orange again above row ~400)
            _zz = [float(v) for v in os.environ.get('FILL_COL_Z', '0.50,0.56').split(',')]
            _w = nb.maprange(nb.attr('cutz'), _zz[0], _zz[1], 0.0, 1.0)
            if len(_zz) >= 4:
                _w = nb.math('MINIMUM', _w, nb.maprange(nb.attr('cutz'), _zz[2], _zz[3], 1.0, 0.0))
            _fcv = nb.mix(tuple(float(v) for v in os.environ['FILL_COL2'].split(',')) + (1,), _fcv, _w)
        fcol = nb.mix(_fcv, nb.ramp(nb.noise(float(os.environ.get('FILL_NS', 400)), 4, 0.6, 0.5).outputs['Fac'],
                      [(0.3, (0.85, 0.85, 0.8)), (0.7, (1.1, 1.08, 1.1))]), 1.0, 'MULTIPLY')
        col = nb.mix(col, fcol, _fill)
    # (Dec 16) VEIN_COL: the tissue network traced from the reference (leg 'vein' mask, LEG_VEIN): 20-22 s bright
    # orange strands (~(255,70,20)), 23-24 s dark red-brown (~(120,40,35)). VEIN_EMIT adds a little emission of the
    # same colour (the reference's orange holds its saturation even in the lobes' shadow); VEIN_ROUGH (below) gloss
    _vein = None
    if os.environ.get('LEG_VEIN', ''):
        _vein = nb.attr('vein')
        _vc = tuple(float(v) for v in os.environ.get('VEIN_COL', '0.95,0.08,0.012').split(','))
        col = nb.mix(col, _vc + (1,), _vein)
    L.new(col, b.inputs['Base Color'])
    if _vein is not None and float(os.environ.get('VEIN_EMIT', 0.0)) > 0:
        L.new(nb.mix((0, 0, 0, 1), _vc + (1,), _vein), b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value = float(os.environ.get('VEIN_EMIT'))
    # (Dec 16) FILL_EMIT: a little emission of FILL_COL on the fill. The reference's yellow stays bright deep in the
    # gap, where the lobes shade it (19 s: ref median (227,147,73), ours (186,115,49) with base colour alone)
    elif _fill is not None and float(os.environ.get('FILL_EMIT', 0.0)) > 0:
        L.new(nb.mix((0, 0, 0, 1), _fcv, _fill), b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value = float(os.environ.get('FILL_EMIT'))
    # surface response
    sk_r = nb.math('MULTIPLY', rgh_t.outputs['Color'], float(os.environ.get('SKIN_ROUGH', 1.0)))
    if _vein is not None:   # the strands are wet: VEIN_ROUGH
        sk_r = nb.mix(sk_r, (float(os.environ.get('VEIN_ROUGH', 0.25)),) * 3 + (1,), _vein)
    if _fill is not None:   # the fill is moist: satin (FILL_ROUGH)
        sk_r = nb.mix(sk_r, (float(os.environ.get('FILL_ROUGH', 0.35)),) * 3 + (1,), _fill)
    if _infc is not None:   # swollen skin is taut and glossy (INFLAM_GLOSS: roughness cut on the core)
        sk_r = nb.math('MULTIPLY', sk_r, nb.math('SUBTRACT', 1.0, nb.math('MULTIPLY', _infc, float(os.environ.get('INFLAM_GLOSS', 0.5)))))
    _wcr = wc if _fill is None else nb.math('MULTIPLY', wc, nb.math('SUBTRACT', 1.0, _fill))   # (the fill keeps FILL_ROUGH)
    L.new(nb.math('ADD', nb.math('MULTIPLY', sk_r, nb.math('SUBTRACT', 1.0, _wcr)), nb.math('MULTIPLY', _wcr, 0.50)), b.inputs['Roughness'])
    # coat = the thin sebum film: a second, broader specular lobe that follows the skin relief (its normal is linked
    # below; left on the smooth geometric normal it reads as a glass varnish over the texture)
    coat_w = nb.maprange(wc, 0, 1, float(os.environ.get('SKIN_COAT', 0.08)), 0.02)
    coat_r = nb.maprange(wc, 0, 1, float(os.environ.get('SKIN_COAT_R', 0.42)), 0.30)
    # RIM_WET = 't0,t1,weight,rough' (Dec 13): a wet film on the right rim above cutz t0..t1. Across the top of the
    # cut the reference steps from its dark gap straight onto a whitish rim, (230,176,156) against skin (177,123,89):
    # a specular lobe, not a paler skin; our rim peaked at lit skin's (206,145,114). '' = off
    _rw = os.environ.get('RIM_WET', '')
    if _rw:
        r0, r1, rwt, rrg = (float(v) for v in _rw.split(','))
        rim = nb.math('MULTIPLY', nb.attr('rim'), nb.maprange(nb.attr('cutz'), r0, r1, 0.0, 1.0))
        coat_w = nb.math('ADD', coat_w, nb.math('MULTIPLY', rim, rwt))
        coat_r = nb.math('ADD', coat_r, nb.math('MULTIPLY', rim, nb.math('SUBTRACT', rrg, coat_r)))
    # (Dec 17) VEIN_SPEC=k: the traced strands keep k of the skin's specular and coat. At 21-21.5 s the matte strands
    # still rendered (255,88,76) where the reference is (250,58,2): the white specular + coat on top, which the post's
    # red lift then turned pink
    _vsp = os.environ.get('VEIN_SPEC', '') if _vein is not None else ''
    _vkeep = nb.math('SUBTRACT', 1.0, nb.math('MULTIPLY', _vein, 1.0 - float(_vsp))) if _vsp else None
    if _vkeep is not None:
        coat_w = nb.math('MULTIPLY', coat_w, _vkeep)
    L.new(coat_w, b.inputs['Coat Weight'])
    L.new(coat_r, b.inputs['Coat Roughness'])
    _sssw = nb.maprange(wc, 0, 1, float(os.environ.get('SSS_W', 1.0)), 0.15)
    # (Dec 16) VEIN_SSS: subsurface weight on the traced feature (0..1 of the skin's). The 19 s clots, ~1.5 mm blobs,
    # took the lit lobe's light through their skin-sized scattering radius and read tan, not dark red
    if _vein is not None and os.environ.get('VEIN_SSS', ''):
        _sssw = nb.math('MULTIPLY', _sssw, nb.math('SUBTRACT', 1.0, nb.math('MULTIPLY', _vein, 1.0 - float(os.environ['VEIN_SSS']))))
    L.new(_sssw, b.inputs['Subsurface Weight'])
    b.inputs['Subsurface Radius'].default_value = (3.67, 1.37, 0.68)
    # real skin's mean free path (mm) blurs sub-mm shadows and relief at this macro scale; the reference keeps them crisp
    b.inputs['Subsurface Scale'].default_value = float(os.environ.get('SSS_SCALE', 0.0002))
    b.subsurface_method = 'RANDOM_WALK_SKIN'
    b.inputs['Subsurface IOR'].default_value = 1.4
    # deep in the cut the reference is pure maroon (g, b ~2): no white sheen down the floor
    # (WOUND_TOP_SPEC=1: the specular follows the top's rescaled depth, so a darkened top wall loses its grey sheen too)
    _spl = nb.maprange(wd_c if os.environ.get('WOUND_TOP_SPEC', '1') == '1' else wd, 0.4, 0.8,
                       float(os.environ.get('SKIN_SPEC', 0.2)), float(os.environ.get('WOUND_SPEC', 0.05)))
    if _vkeep is not None:
        _spl = nb.math('MULTIPLY', _spl, _vkeep)
    L.new(_spl, b.inputs['Specular IOR Level'])
    b.inputs['Sheen Weight'].default_value = float(os.environ.get('SKIN_SHEEN', 0.0))
    # relief: skin lines (cell edges), pores, fine grain, soft lumps, the odd raised bump, wet tissue inside the cut
    # relief at physical scale from skin_maps (skin lines, follicle pits and papules, orange peel, undulation), in
    # metres: height value x H_RANGE (centred), faded out inside the cut; plus sub-texel grain for the specular
    skin_h = nb.math('MULTIPLY', nb.math('SUBTRACT', hgt_t.outputs['Color'], 0.5), nb.math('SUBTRACT', 1.0, wc))
    if _infc is not None:   # stretched over the swell: pores and lines flatten (INFLAM_SMOOTH)
        skin_h = nb.math('MULTIPLY', skin_h, nb.math('SUBTRACT', 1.0, nb.math('MULTIPLY', _infc, float(os.environ.get('INFLAM_SMOOTH', 0.8)))))
    if det is not None:
        skin_h = nb.math('MULTIPLY', skin_h, det)
    if flk is not None:     # raised plates (metres / H_RANGE): a raking light gives pale tops and darker lower rims
        skin_h = nb.math('ADD', skin_h, nb.math('MULTIPLY', flk, float(os.environ.get('FLAKE_H', 0.000014)) / SKIN_META['H_RANGE']))
    # isotropic bumps (Dec 12, tools/3d/iso_relief.py, skin_isoh.png): beside the cut and at the far left the reference's
    # fine texture has no direction (raised bumps under the key), where every skin_maps layer runs round the leg. Placed
    # by its own zone (skin_isoz.png, byte / 128, fit_skin_tone.py --only=orient) or a uniform ISO_Z for tests
    if os.environ.get('SKIN_ISO', '1') != '0' and os.path.exists(os.path.join(SKIN_DIR, 'skin_isoh.png')):
        iso_z = None
        if os.environ.get('ISO_Z'):
            iso_z = float(os.environ['ISO_Z'])
        elif os.path.exists(os.path.join(SKIN_DIR, 'skin_isoz.png')):
            iso_z = nb.math('MULTIPLY', skin_map(N, L, 'skin_isoz.png', 'Linear').outputs['Color'], 255.0 / 128.0)
        else:     # (p71: 1.5 x ISO_K 8, beside the cut on the left, the best so far)
            iso_z = 1.5
        # (p67: fitted over the whole frame it put a field of brown goosebumps on the left, where the reference's isotropic
        # texture is soft mottling; its bumps are a strip beside the cut. ISO_NEAR: the zone times the 4 mm 'redness'
        # falloff from the cut edge, to this power; 0 = off)
        inear = float(os.environ.get('ISO_NEAR', 0.2))
        if iso_z is not None and inear > 0:
            iso_z = nb.math('MULTIPLY', iso_z, nb.math('POWER', nb.math('MAXIMUM', nb.attr('redness'), 0.0), inear))
        # ISO_SIDE (Dec 12, p69): L = left of the cut only. The reference's bumps are on the left lip's side; to the right
        # its texture runs round the leg (1 px band 1.5-2.2; bumps on both sides made ours 1.0-1.3)
        if iso_z is not None and os.environ.get('ISO_SIDE', 'L') in ('L', 'R'):
            sgn = -1.0 if os.environ.get('ISO_SIDE', 'L') == 'L' else 1.0
            iso_z = nb.math('MULTIPLY', iso_z, nb.maprange(nb.math('MULTIPLY', nb.attr('cutd'), sgn), -0.02, 0.02, 0.0, 1.0))
        if iso_z is not None:
            isoh_t = skin_map(N, L, 'skin_isoh.png', 'Cubic')
            iso_h = nb.math('MULTIPLY', nb.math('SUBTRACT', isoh_t.outputs['Color'], 0.5), nb.math('SUBTRACT', 1.0, wc))
            iso_h = nb.math('MULTIPLY', iso_h, nb.math('MULTIPLY', iso_z, float(os.environ.get('ISO_K', 8.0))))
            skin_h = nb.math('ADD', skin_h, iso_h)
            print('SKIN_ISO on')
    # sparse papules (Dec 14, tools/3d/papules.py, skin_paph.png): the reference's low-left skin has 3-4x our count of
    # small bright bumps. Placed by skin_papz.png (byte / 128, fit_skin_tone.py --only=papule) or a uniform PAP2_Z;
    # PAP2_K scales the height. Off when the map is missing or PAP2_K = 0
    if float(os.environ.get('PAP2_K', 1.0)) > 0 and os.path.exists(os.path.join(SKIN_DIR, 'skin_paph.png')):
        if os.environ.get('PAP2_Z'):
            pz = float(os.environ['PAP2_Z'])
        elif os.path.exists(os.path.join(SKIN_DIR, 'skin_papz.png')):
            pz = nb.math('MULTIPLY', skin_map(N, L, 'skin_papz.png', 'Linear').outputs['Color'], 255.0 / 128.0)
        else:
            pz = None
        if pz is not None:
            pap_t = skin_map(N, L, 'skin_paph.png', 'Cubic')
            pap_h = nb.math('MULTIPLY', nb.math('SUBTRACT', pap_t.outputs['Color'], 0.5), nb.math('SUBTRACT', 1.0, wc))
            pap_h = nb.math('MULTIPLY', pap_h, nb.math('MULTIPLY', pz, float(os.environ.get('PAP2_K', 1.0))))
            skin_h = nb.math('ADD', skin_h, pap_h)
            # PAP2_W (Dec 14): pale tint on the bump tops. At 2-3x zoom the reference's bumps are 2-4 px near-white
            # pinpoints (dry papule caps); height alone (PAP2_Z 1, K 3) gave no pinpoints, only +5 blob count
            pw = float(os.environ.get('PAP2_W', 0.0))
            if pw > 0:
                top = nb.maprange(pap_t.outputs['Color'], 0.5 + float(os.environ.get('PAP2_T0', 0.15)), 1.0, 0.0, 1.0)
                tf = nb.math('MINIMUM', nb.math('MULTIPLY', top, nb.math('MULTIPLY', pz, pw)), 1.0)
                pale = tuple(float(v) for v in os.environ.get('PAP2_COL', '0.80,0.66,0.58').split(',')) + (1.0,)
                # mean-neutral (p112: the tint alone paled the whole leg by L +0.17, b -0.33 and cost 0.06 on the grid):
                # subtract the zone's mean tint (PAP2_M = mean of the top ramp over the map, papules.py prints it) and
                # let the factor go negative, so skin between the bumps moves away from the pale colour by as much
                pm = float(os.environ.get('PAP2_M', 0.0))
                if pm > 0:
                    tf = nb.math('SUBTRACT', tf, nb.math('MULTIPLY', pz, pw * pm))
                col = nb.mix(col, pale, tf)
                col.node.clamp_factor = False
                L.new(col, b.inputs['Base Color'])
                print('SKIN_PAP2 tint', pw)
            print('SKIN_PAP2 on')
    # relief (Dec 12): 1.3 -> 0.6. Under the key from the left, relief shades along x, so it is what put ~45 % too much
    # vertical-edge energy in our skin (1.5-6 px band: reference d/dy : d/dx 2.6 everywhere, ours 1.5-1.8); 0.6 matches
    # the reference's vertical energy on both sides of the cut (crops: 20.5 vs 18.6 right, 79.5 vs 77 left)
    nrm = nb.bump(skin_h, float(os.environ.get('SKIN_RELIEF', 0.6)), SKIN_META['H_RANGE'])
    grain = nb.noise(4200, 2, 0.5).outputs['Fac']
    nrm = nb.bump(grain, 0.02, 0.00002, nrm)
    nrm = nb.bump(nb.math('MULTIPLY', tissue_n, wc), 0.5, 0.00015, nrm)
    # LOBE_CRACK = 'depth,scale,width,lump,lscale[,dark]' (Dec 16): by 19 s the reference's swollen lobes are matte and
    # cracked like dry bark (short dark fissures across the leg, lumpy between); ours were smooth glossy pink with 2-5x
    # less 1.5 px detail, and the skin maps carry no such relief there. Voronoi edge fissures (depth m, cells per m,
    # width in cell units, cells squashed along the leg) plus noise lumps (lump m at lscale), on the inflamed core only;
    # dark = albedo multiplier at the fissure floor. '' = off
    _lc = os.environ.get('LOBE_CRACK', '')
    # VEIN_SMOOTH=1 (Dec 17): the 20-22 s orange strands are smooth and glossy; the lobe cracks, lumps and skin
    # relief ran through them as speckle. Mask those by (1 - vein)
    _vsm = _vein is not None and os.environ.get('VEIN_SMOOTH', '') == '1'
    if _vsm and _infc is not None:
        _infc = nb.math('MULTIPLY', _infc, nb.math('SUBTRACT', 1.0, _vein))
    if _lc and _infc is not None:
        _p = [float(v) for v in _lc.split(',')]
        cdep, csc, cwid, lmp, lsc = _p[:5]
        _zs = float(os.environ.get('LOBE_CRACK_Z', 3.0))
        if os.environ.get('LOBE_CRACK_MODE', 'dash') == 'cell':     # closed voronoi net (read as crocodile tiles)
            vo = nb.voronoi(csc, 'DISTANCE_TO_EDGE', 1.0, stretch=(1.0, 1.0, _zs))
            fis = nb.maprange(vo.outputs['Distance'], 0.0, cwid, 1.0, 0.0)          # 1 on the fissure, 0 off it
        else:   # dash: iso-lines of a noise squashed along the leg (so they run across it), broken into short dashes
            n1 = nb.noise(csc, 2, 0.5, 0.0, stretch=(1.0, 1.0, _zs)).outputs['Fac']
            fis = nb.maprange(nb.math('ABSOLUTE', nb.math('SUBTRACT', n1, 0.5)), 0.0, cwid, 1.0, 0.0)
            keep = float(os.environ.get('LOBE_CRACK_KEEP', 0.5))      # noise threshold: higher = fewer, shorter dashes
            brk = nb.maprange(nb.noise(csc * 0.8, 2, 0.5, 0.0, stretch=(1.0, 1.0, 1.5)).outputs['Fac'], keep, keep + 0.06, 0.0, 1.0)
            fis = nb.math('MULTIPLY', fis, brk)
        fis = nb.math('MULTIPLY', fis, _infc)
        nrm = nb.bump(fis, 1.0, -cdep, nrm)
        lump = nb.math('MULTIPLY', nb.noise(lsc, float(os.environ.get('LOBE_LUMP_DETAIL', 4)), 0.6, 0.3).outputs['Fac'], _infc)
        nrm = nb.bump(lump, 1.0, lmp, nrm)
        _l2 = os.environ.get('LOBE_LUMP2', '')     # 'amp,scale,detail': a second, finer lump layer
        if _l2:
            a2, s2, d2 = (float(v) for v in _l2.split(','))
            nrm = nb.bump(nb.math('MULTIPLY', nb.noise(s2, d2, 0.5, 0.3).outputs['Fac'], _infc), 1.0, a2, nrm)
        if len(_p) > 5:
            col = nb.mix(col, (_p[5],) * 3 + (1,), fis, 'MULTIPLY')
            L.new(col, b.inputs['Base Color'])
        print('LOBE_CRACK on', _p)
    L.new(nrm, b.inputs['Normal']); L.new(nrm, b.inputs['Coat Normal'])
    # epidermal pigment (follicle dots, brown spots): a non-scattering brown layer mixed over the skin by skin_pig, so
    # the dermis' subsurface light can't wash it out (melanin sits above it in real skin)
    sp = N.new('ShaderNodeBsdfPrincipled')
    L.new(nb.mix(col, (0.40, 0.27, 0.21, 1), 1.0, 'MULTIPLY'), sp.inputs['Base Color'])
    L.new(sk_r, sp.inputs['Roughness']); L.new(nrm, sp.inputs['Normal']); L.new(nrm, sp.inputs['Coat Normal'])
    sp.inputs['Specular IOR Level'].default_value = float(os.environ.get('SKIN_SPEC', 0.2))
    sp.inputs['Coat Weight'].default_value = float(os.environ.get('SKIN_COAT', 0.08))
    sp.inputs['Coat Roughness'].default_value = float(os.environ.get('SKIN_COAT_R', 0.42))
    mx = N.new('ShaderNodeMixShader')
    pig_in = nb.math('MULTIPLY', pig_t.outputs['Color'], speck)
    if os.path.exists(os.path.join(SKIN_DIR, 'skin_crease.png')) and os.environ.get('SKIN_CREASE', '1') != '0':
        # crease net (Dec 12): its own map, added outside the speck density (the reference's net is even), faded at
        # the silhouette like the specks
        crs_t = skin_map(N, L, 'skin_crease.png')
        crs = crs_t.outputs['Color'] if efade is None else nb.math('MULTIPLY', crs_t.outputs['Color'], efade)
        cdp = float(os.environ.get('SKIN_CREASE_DET', 2.0))
        if cdp and det is not None:
            # p55: the net put lines on the reference's smooth pale strip (band-pass std 2.28 vs 1.08); the fitted
            # texture amplitude (det, already edge-faded, capped at 1 so textured zones keep full strength) keeps it
            # where the reference has texture (crops: pale strip 1.43 at power 2, uncapped det^2 overshot the dry band)
            crs = nb.math('MULTIPLY', crs, nb.math('POWER', nb.math('MINIMUM', nb.math('MAXIMUM', det, 0.0), 1.0), cdp))
        pig_in = nb.math('ADD', pig_in, nb.math('MULTIPLY', crs, float(os.environ.get('SKIN_CREASE_K', 0.85))))
    # PIG_LEFT (Dec 13): pigment factor left of the cut, specks and crease net together. SKIN_PIG 3.2 matched the dark
    # specks right of the cut (skew at 0.7 px -1.06 against -1.37) but put dark dashes all over the dry band, where the
    # reference has pale plates and almost no dark specks (skew +0.10, ours -0.51). (Applied before the crease net was
    # added it did nothing: the dashes there are the net.) Ramped over +-1 cm across the cut ('cutd' < 0 = left)
    _pl = float(os.environ.get('PIG_LEFT', 0.5))     # (crop cdl4: dry band skew at 0.7 px +0.06, energy 0.64 against 0.63)
    if _pl != 1.0:
        pig_in = nb.math('MULTIPLY', pig_in, nb.maprange(nb.attr('cutd'), -0.5, 0.5, _pl, 1.0))   # cutd = d / 2 cm: +-1 cm
    if _infc is not None:   # the red swell hides the follicle dots and brown spots
        pig_in = nb.math('MULTIPLY', pig_in, nb.math('SUBTRACT', 1.0, _infc))
    if _vsm:
        pig_in = nb.math('MULTIPLY', pig_in, nb.math('SUBTRACT', 1.0, _vein))
    L.new(nb.math('MULTIPLY', nb.math('MULTIPLY', pig_in, float(os.environ.get('SKIN_PIG', 2.2))),
                  nb.math('SUBTRACT', 1.0, wc)), mx.inputs['Fac'])
    L.new(b.outputs['BSDF'], mx.inputs[1]); L.new(sp.outputs['BSDF'], mx.inputs[2])
    L.new(mx.outputs['Shader'], N['Material Output'].inputs['Surface'])
    if os.environ.get('DEBUG_ATTR'):    # debug: show a mesh attribute as emission (value 1 = white)
        em = N.new('ShaderNodeEmission'); L.new(nb.attr(os.environ['DEBUG_ATTR']), em.inputs['Color'])
        L.new(em.outputs[0], N['Material Output'].inputs['Surface'])
    return m


def principled(name, color, rough, metal=0.0, **kw):
    m, N, L = new_mat(name)
    b = N['Principled BSDF']
    b.inputs['Base Color'].default_value = color; b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    for k, v in kw.items():
        b.inputs[k].default_value = v
    return m


def hair_material():
    m, N, L = new_mat('Hair')
    out = N['Material Output']
    N.remove(N['Principled BSDF'])
    h = N.new('ShaderNodeBsdfHairPrincipled')
    h.parametrization = 'MELANIN'
    h.inputs['Melanin'].default_value = 0.88
    h.inputs['Roughness'].default_value = 0.32
    h.inputs['Radial Roughness'].default_value = 0.4
    L.new(h.outputs[0], out.inputs['Surface'])
    return m


mats = dict(
    skin=skin_material(),
    # (reference: the thread shades like an opaque white cylinder, bright top and a grey underside; subsurface 0.3
    # flattened ours to an even white)
    # thread colour pre-compensates the skin-fitted grade (r gain 1.11 / power 0.71 warms everything): the reference's
    # thread reads neutral (210,206,212), ours read pink (215,194,194) and ~8 % dim from (0.88,0.90,0.93)
    thread=principled('Nylon', tuple(float(v) for v in os.environ.get('THREAD_COL', '0.72,1.0,1.0').split(',')) + (1,), 0.32, **{'Subsurface Weight': float(os.environ.get('THREAD_SSS', 0.05)), 'Subsurface Scale': 0.0004,
                                                                 'Coat Weight': 0.25, 'Coat Roughness': 0.2,
                                                                 # fibre sheen: p25 read median 202 against 221
                                                                 'Sheen Weight': float(os.environ.get('THREAD_SHEEN', 0.6)),
                                                                 'Sheen Roughness': 0.4}),
    steel=principled('Steel', tuple(float(v) for v in os.environ.get('STEEL_COL', '0.45,0.75,1.0').split(',')) + (1,),
                     float(os.environ.get('STEEL_R', 0.28)), 1.0),   # graded: (104,115,153) vs ref (105,121,152)
    # screw head (Dec 12): the reference's is a saturated yellow gold, (147,126,84) at its centre against our (128,110,86)
    gold=principled('Brass', tuple(float(v) for v in os.environ.get('GOLD_COL', '1.0,0.74,0.34').split(',')) + (1,),
                    float(os.environ.get('GOLD_R', 0.24)), 1.0),
    brass_dark=principled('BrassDark', (0.55, 0.36, 0.12, 1), 0.45, 1.0),
    hair=hair_material(),
)
if os.environ.get('SKIN_PLAIN') == '1':     # diagnostic (Dec 13): plain grey diffuse skin, no maps, no SSS, no coat
    mats['skin'] = principled('PlainSkin', (0.5, 0.5, 0.5, 1), 0.6, 0.0)
    print('SKIN_PLAIN')
# nylon lets light through: the reference's loop shadows bottom out at 0.77 of the lit skin, ours (opaque) at 0.59.
# On shadow rays only, the thread turns partly transparent (camera and glossy rays still see the opaque white tube)
THREAD_SHADOW_T = float(os.environ.get('THREAD_SHADOW_T', 0.3))
if THREAD_SHADOW_T > 0:
    _tN = mats['thread'].node_tree.nodes; _tL = mats['thread'].node_tree.links
    _out = _tN['Material Output']; _bs = _tN['Principled BSDF']
    _lp = _tN.new('ShaderNodeLightPath'); _tr = _tN.new('ShaderNodeBsdfTransparent'); _mx = _tN.new('ShaderNodeMixShader')
    _mth = _tN.new('ShaderNodeMath'); _mth.operation = 'MULTIPLY'; _mth.inputs[1].default_value = THREAD_SHADOW_T
    _tL.new(_lp.outputs['Is Shadow Ray'], _mth.inputs[0]); _tL.new(_mth.outputs[0], _mx.inputs['Fac'])
    _tL.new(_bs.outputs['BSDF'], _mx.inputs[1]); _tL.new(_tr.outputs['BSDF'], _mx.inputs[2])
    _tL.new(_mx.outputs['Shader'], _out.inputs['Surface'])
# rounded edges catch the softbox band as thin bright lines (the reference's steel edges): a shading bevel, since the
# plate mesh's own edge rounding is coarser than the highlight
_st = mats['steel'].node_tree
_bv = _st.nodes.new('ShaderNodeBevel'); _bv.samples = 8
_bv.inputs['Radius'].default_value = float(os.environ.get('STEEL_BEVEL', 0.0012))
_st.links.new(_bv.outputs['Normal'], _st.nodes['Principled BSDF'].inputs['Normal'])

# =========================================================== scissors: built from the reference's pixel measurements
import scissors as SC


pose = rig.ScissorPose(cam_h, leg)                      # measured pixels, tilted off the skin by the shadow fit
s_px = pose.s
plates, rings, caps_local, dims = SC.build(s_px)
sc_root = bpy.data.objects.new('Scissors', None); scn.collection.objects.link(sc_root)


def to_pose(ob, half=None):
    """Bake an object's local scissor-space vertices into world space through the fitted pose."""
    me = ob.data
    V = np.array([ob.matrix_basis @ v.co for v in me.vertices])
    W = pose.to_world(V, half)
    me.vertices.foreach_set('co', W.astype(np.float32).ravel())
    ob.matrix_basis = Matrix.Identity(4)
    me.update()
    ob.parent = sc_root


def plate_mesh(name, outline, z0, thick):
    """One flat steel plate: the measured outline extruded to the plate thickness, edges rounded."""
    import bmesh
    bm = bmesh.new()
    vs = [bm.verts.new((float(x), float(y), z0 - thick / 2)) for x, y in outline]
    face = bm.faces.new(vs)
    ext = bmesh.ops.extrude_face_region(bm, geom=[face])
    for v in [g for g in ext['geom'] if isinstance(g, bmesh.types.BMVert)]:
        v.co.z += thick
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); scn.collection.objects.link(ob)
    bv = ob.modifiers.new('bevel', 'BEVEL'); bv.width = thick * 0.42; bv.segments = 5
    bv.limit_method = 'ANGLE'; bv.harden_normals = False
    ob.modifiers.new('smooth', 'TRIANGULATE')
    return ob


def fuse_half(key, pl, rg, voxel=0.00010):
    """Plate + ring as ONE forged piece: a voxel union (so the shank flows into the ring without the ledge two
    overlapping meshes leave), lightly smoothed. Voxel 0.1 mm keeps the 1.6 mm plate's edges and the blade line."""
    import bmesh
    dg = bpy.context.evaluated_depsgraph_get()
    bm = bmesh.new()
    for ob in (pl, rg):
        ev = ob.evaluated_get(dg); me = ev.to_mesh(); bm.from_mesh(me); ev.to_mesh_clear()
    me = bpy.data.meshes.new(key + '_half'); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(key + '_half', me); scn.collection.objects.link(ob)
    for o in (pl, rg):
        bpy.data.objects.remove(o, do_unlink=True)
    rm = ob.modifiers.new('fuse', 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = voxel; rm.adaptivity = 0.0
    rm.use_smooth_shade = True
    sm = ob.modifiers.new('soften', 'CORRECTIVE_SMOOTH'); sm.iterations = 4; sm.factor = 0.5
    sm.smooth_type = 'SIMPLE'; sm.use_only_smooth = True if hasattr(sm, 'use_only_smooth') else False
    return ob


for key, spec in SC.HALVES.items():
    z0 = spec['layer'] * SC.LAYER_Z
    pl = plate_mesh(key + '_plate', plates[key], z0, SC.THICK)
    rg = mesh_from_grid(key + '_ring', rings[key], wrap_k=True)
    if os.environ.get('SC_UNION', '1') == '1':
        pl = fuse_half(key, pl, rg)
    else:
        rg.data.materials.append(mats['steel']); to_pose(rg, key)
    pl.data.materials.append(mats['steel']); to_pose(pl, key)
# ring A as a round wire for the camera only (Dec 12): its broader highlights read like the reference's, but a round
# wire's taller shadow darkened the skin below the pivot (L 37 vs 43). The fused half keeps the flat ring, which casts
# the shadow as before; this thicker shell hides it and casts none. SC_VIS_ROUND_A=0 turns it off
for key in ('A',):
    vr = float(os.environ.get('SC_VIS_ROUND_' + key, 2.0))
    if vr > 0:
        vis = mesh_from_grid(key + '_ring_vis', SC.ring(dict(SC.HALVES[key], key=key, round=vr), s_px), wrap_k=True)
        vis.data.materials.append(mats['steel']); to_pose(vis, key)
        vis.visible_shadow = False
        for poly in vis.data.polygons:
            poly.use_smooth = True
        print('RING_VIS', key, vr)
zf = SC.LAYER_Z + SC.THICK / 2
bpy.ops.mesh.primitive_cylinder_add(radius=dims['screw_r'], depth=0.0005, vertices=96, location=(0, 0, zf + 0.00025))
screw = bpy.context.active_object
bvs = screw.modifiers.new('bevel', 'BEVEL'); bvs.width = 0.00022; bvs.segments = 5
screw.data.materials.append(mats['gold'])
for poly in screw.data.polygons:
    poly.use_smooth = True
to_pose(screw)
SLOT_W = float(os.environ.get('SLOT_W', 0.16)); SLOT_ANG = float(os.environ.get('SLOT_ANG', 20.0))
for ang in (0.0, 90.0):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, zf + 0.00052))
    slot = bpy.context.active_object; slot.scale = (dims['screw_r'] * 1.3, dims['screw_r'] * SLOT_W, 0.00008)
    slot.rotation_euler = (0, 0, math.radians(ang + SLOT_ANG))
    slot.data.materials.append(mats['brass_dark'])
    to_pose(slot)
# the recess round the head (Dec 12): the reference has a dark ring just outside it, (101,108,125) at 17-20 px from
# the centre where our plate reads (116,127,141). A thin dark annulus on the plate, SCREW_RIM x the head's radius wide
SCREW_RIM = float(os.environ.get('SCREW_RIM', 0.0))
if SCREW_RIM > 0:
    bpy.ops.mesh.primitive_circle_add(vertices=96, radius=dims['screw_r'] * (1 + SCREW_RIM), fill_type='NGON',
                                      location=(0, 0, zf + 0.00002))
    rim = bpy.context.active_object
    rim.data.materials.append(principled('ScrewRecess', (0.02, 0.025, 0.035, 1), 0.6, 0.0))
    to_pose(rim)
    print('SCREW_RIM', SCREW_RIM)
halves = ['A'] * 4 + ['B'] * 4
capsules = [(pose.to_world(a, h), pose.to_world(b, h), rr) for (a, b, rr), h in zip(caps_local, halves)]
print('SCISSORS pivot depth', round(pose.depth_pivot, 4), 'm/px', round(s_px * 1000, 4), 'mm')
for ob in [o for o in sc_root.children if o.type == 'MESH']:
    V = np.array([v.co for v in ob.data.vertices])
    Pp = project(V[::7])
    print('PROJ', ob.name, 'x', Pp[:, 0].min().round(), Pp[:, 0].max().round(), 'y', Pp[:, 1].min().round(),
          Pp[:, 1].max().round(), 'clear mm', round(float(leg.sdf(V).min()) * 1000, 2))

# =========================================================== where the tail leaves the skin: hidden under the front blade
pE = cam_h.skin_point(leg, 690, 1468)[0]
zE, dE = rig.to_cut_coords(leg, pE)
leg.holes[-1] = (float(zE), float(dE))
M = leg.build()
leg_ob = mesh_from_grid('Leg', M['P'], wrap_k=True, attrs=M['masks'])
leg_ob.data.materials.append(mats['skin'])

# =========================================================== shorts: the hem crosses the frame's top-right corner
# (reference 5.6 s: a dark, out-of-focus fabric edge over the leg's top right, light grey where it is lit; 2.5 s shows
# they are light grey shorts whose hem sits just above the knee and drops at the back)
if os.environ.get('SHORTS', '1') == '1':
    # hem fitted to the reference's dark edge (860,0) -> lowest ~(980,160) -> (1080,60), scoring only the part of
    # the hem that faces the camera (a fit over the whole ring matched through points hidden behind the leg): 7.1 px
    # (Dec 12: the hem's front-left (dth -60..-50 deg from the cut line) sat at the frame's top-left corner and blacked
    # it out, where the reference is lit skin (row 30: 14 vs 135). Raising the whole hem fixed that but lifted the
    # visible V at the top right too (dth 30 and 50 rose 60-80 px, the V went blunt). So only the front-left rises:
    # SH_LIFT, smoothly from dth SH_LIFT_D1 (none) to SH_LIFT_D0 (all), radians)
    SH_LIFT = float(os.environ.get('SH_LIFT', 0.0166))
    # ...and the lift still left the far hem (dth 80-120) hanging below the V as a dark mass where the reference has
    # sky, and the V's point at y 159 against 208. So the hem is now knots (deg from the cut line: z, m), each solved
    # from two renders at different hem heights (p47, p48) for the reference's V: left edge through (870, 0), point
    # ~(955, 208), right edge through ~(1015, 110) and (1056, 55); the far hem high enough to clear the opening.
    # SH_KNOTS='' falls back to the dip + lift above
    # (Dec 13) refit after LEG_SIL_TOP pulled the leg's top-right outline in: the reference's shorts end in ONE straight
    # diagonal from the leg's edge (940,191) up to (1060,54); ours hung a V with its point at (1027,178) (cell 21 dE).
    # Near hem dth 40-80 raised 8 mm (x 1030-1060), far hem dth 90-120 lowered 3.5 mm (it is the edge seen through the
    # opening beside the leg: x 940-1000), crop htrI: 191/186/176/165/150/92/41 against 191/180/170/155/135/94/54
    # (Dec 15) the back-left hem (dth -150..-100), never on screen in the hero frame, dropped into the top-left corner
    # at 9.0 s as a black patch where the reference shows sky beside the thigh: raised 5 cm (sky dE 4.7 -> 2.5)
    _kn = os.environ.get('SH_KNOTS', '-180:0.42,-150:0.47,-100:0.47,-60:0.4185,20:0.4165,30:0.3972,40:0.386,50:0.4005,60:0.4111,70:0.4204,80:0.428,'
                                     '90:0.418,100:0.4165,120:0.4165,180:0.42')
    SH_KNOTS = np.array([[float(v) for v in k.split(':')] for k in _kn.split(',')]) if _kn else None
    SH_LIFT_D1, SH_LIFT_D0 = float(os.environ.get('SH_LIFT_D1', 0.35)), float(os.environ.get('SH_LIFT_D0', -0.70))
    SH_Z = float(os.environ.get('SH_Z', 0.4034))        # hem height away from the dip
    SH_DROP = float(os.environ.get('SH_DROP', 0.0203))  # how far it dips
    SH_BACK = float(os.environ.get('SH_BACK', 0.680))   # where it is lowest, radians from the cut line (+ = right)
    SH_W = float(os.environ.get('SH_W', 0.215))         # width of the dip (radians)
    # flare: gap between skin and cloth at the hem (m). Dec 12: 0.021 opens the hem enough to show its black lining
    # beside the thigh's edge at the top right, as the reference does (crop cells 8.6 -> 7.7; 0.006 hid it: 15.1)
    SH_F = float(os.environ.get('SH_F', 0.021))
    SH_F_BACK = float(os.environ.get('SH_F_BACK', 1.0))
    tc = float(leg.centre(0.44))
    ths = np.linspace(-np.pi, np.pi, 361)[:-1] + tc
    ss = np.linspace(0.0, 1.0, 40)
    rng_sh = np.random.default_rng(3)
    ph = rng_sh.uniform(0, 2 * np.pi, 4)
    G = np.zeros((len(ss), len(ths), 3))
    for i, sv in enumerate(ss):
        dth = np.angle(np.exp(1j * (ths - tc)))
        zh = SH_Z - SH_DROP * np.exp(-((dth - SH_BACK) / SH_W) ** 2)
        tl = np.clip((SH_LIFT_D1 - dth) / (SH_LIFT_D1 - SH_LIFT_D0), 0, 1)
        zh = zh + SH_LIFT * tl * tl * (3 - 2 * tl)
        if SH_KNOTS is not None:
            zh = np.interp(np.degrees(dth), SH_KNOTS[:, 0], SH_KNOTS[:, 1])
        # SH_TILT='dth0_deg,amp' (Dec 19, 28 s wide shot): a tilted hem plane, zh += amp * cos(dth - dth0); the
        # reference's hem runs straight down to the right (~110 px across the leg) where the hero-frame knots give a V
        if os.environ.get('SH_TILT'):
            _t0, _ta = (float(v) for v in os.environ['SH_TILT'].split(','))
            zh = zh + _ta * np.cos(dth - np.radians(_t0))
        z = zh + sv * (0.60 - zh)
        # loose cotton: flares at the hem, soft vertical folds that fade upward
        folds = (np.sin(ths * 5 + ph[0] + 30 * z) * 0.5 + np.sin(ths * 9 + ph[1] - 18 * z) * 0.3) * (1 - sv) ** 1.2
        # SH_F_BACK (Dec 13): the flare scaled toward the back right (dth 60 -> 90 deg). The far hem's edge is what
        # bounds the dark V on the right; it sat ~40 px right of the reference's at y 80-120
        fb = 1.0 - (1.0 - SH_F_BACK) * np.clip((np.degrees(dth) - 60.0) / 30.0, 0.0, 1.0)
        # SH_F_DIR='dth0_deg,k' (Dec 19, 28 s): one-sided flare, x max(0, 1 + k cos(dth - dth0)). A round flare of
        # 0.07 matched the reference's cloth beside the leg on the right but skirted out over the sky on the left
        if os.environ.get('SH_F_DIR'):
            _f0, _fk = (float(v) for v in os.environ['SH_F_DIR'].split(','))
            fb = fb * np.maximum(0.0, 1.0 + _fk * np.cos(dth - np.radians(_f0)))
        # SH_F_POW (Dec 19): how fast the flare fades up the leg; 0 keeps it the whole way (a straight wide tube, as
        # the 28 s reference's shorts are; the 1.6 cone read as a skirt there)
        gap = 0.005 + (SH_F - 0.005) * fb * (1 - sv) ** float(os.environ.get('SH_F_POW', 1.6)) + 0.0012 * folds   # 3 mm folds scalloped the hem
        ax, ay = leg.axis(z)
        R = leg.radius(ths, z) + gap
        G[i] = np.stack([ax + R * np.cos(ths), ay + R * np.sin(ths), z], -1)
    sh_ob = mesh_from_grid('Shorts', G, wrap_k=True)
    so = sh_ob.modifiers.new('cloth', 'SOLIDIFY'); so.thickness = 0.0025; so.offset = 1.0
    sv_ = sh_ob.modifiers.new('soft', 'SUBSURF'); sv_.levels = 1; sv_.render_levels = 2
    # (the visible part of our own hem is its shaded underside: reference (31-44, 28-43, 36-52))
    # reference: near-black (20-28, 15-25, 20-32) all over; sheen 0.6 under the grazing key lit it pale grey (64)
    # Dec 12: under the (56, +17) key (it now comes down the leg onto the hem) sheen 0.12 read ~45 where the reference
    # is 0-20: sheen 0.03, cloth 0.03
    cm = principled('Cotton', tuple(float(v) for v in os.environ.get('SH_COL', '0.03,0.03,0.04').split(',')) + (1,),
                    0.9, 0.0, **{'Sheen Weight': float(os.environ.get('SH_SHEEN', 0.03)), 'Sheen Roughness': 0.5})
    # SH_TEX='crease_scale,crease_mm,weave_scale,crease_dark' (Dec 19, 28 s): the plain cotton read as a smooth soft
    # shell where the reference's shorts show creases running up from the hem and a fine weave. Creases: noise stretched
    # along the leg (z squeezed 0.3x) as bump and as darkening; weave: fine noise bump
    _shx = os.environ.get('SH_TEX', '')
    if _shx:
        _cs, _cmm, _ws, _cd = (float(v) for v in _shx.split(','))
        cm, shN, shL = new_mat('CottonTex'); shb = NB(shN, shL); shp = shN['Principled BSDF']
        _col = tuple(float(v) for v in os.environ.get('SH_COL', '0.03,0.03,0.04').split(','))
        _cr = shb.noise(_cs, 4, 0.55, 0.4, stretch=(1.0, 1.0, 0.3))
        _shc = shb.mix(_col + (1,), shb.ramp(_cr.outputs['Fac'], [(0.35, (1 - _cd,) * 3), (0.65, (1.0, 1.0, 1.0))]),
                       1.0, 'MULTIPLY')
        # SH_SHADE='dx,dy,dz,k' (Dec 19, 30 s): darken the cloth facing world direction d by up to k (albedo x 1-k at
        # full facing). The reference's shorts fall from near white on the lit side to (68,68,84) on the side facing
        # screen right; ours stayed within (188..126) under the same lights
        if os.environ.get('SH_SHADE'):
            _sd = [float(v) for v in os.environ['SH_SHADE'].split(',')]
            _geo = shN.new('ShaderNodeNewGeometry')
            _dp = shN.new('ShaderNodeVectorMath'); _dp.operation = 'DOT_PRODUCT'
            shL.new(_geo.outputs['Normal'], _dp.inputs[0]); _dp.inputs[1].default_value = _sd[:3]
            _sf = shb.maprange(_dp.outputs['Value'], 0.0, 1.0, 1.0, 1.0 - _sd[3])
            _sfc = shN.new('ShaderNodeCombineColor')
            for _i in range(3):
                shL.new(_sf, _sfc.inputs[_i])
            _shc = shb.mix(_shc, _sfc.outputs['Color'], 1.0, 'MULTIPLY')
        shL.new(_shc, shp.inputs['Base Color'])
        shp.inputs['Roughness'].default_value = 0.9
        shp.inputs['Sheen Weight'].default_value = float(os.environ.get('SH_SHEEN', 0.03))
        _n1 = shb.bump(_cr.outputs['Fac'], 1.0, _cmm * 1e-3)
        shL.new(shb.bump(shb.noise(_ws, 2, 0.5, 0.2).outputs['Fac'], 0.4, 0.0002, normal=_n1), shp.inputs['Normal'])
        print('SH_TEX', _shx)
    sh_ob.data.materials.append(cm)
    Pp = project(G[0][::10])
    # the other leg, far behind and out of focus (reference: grey shorts from (1000,100) to (1080,480) at the right
    # edge, a pink knee patch below them at ~(1070,390), sky everywhere else); a thigh in shorts, then the knee
    # turning off to the right
    if os.environ.get('OTHER_LEG', '1') == '1':
        OL_D = float(os.environ.get('OL_D', 0.95))
        s_ol = OL_D / rig.F_PX
        # OL_RSH / OL_RK (Dec 22): the far shorts' and knee's tube radii (m). At 0.5 s the reference shows sky at the right
        # edge (x 1020-1080, y 0-600) where our 0.085 shorts and 0.055 knee ran off the frame
        R_sh, R_k = float(os.environ.get('OL_RSH', 0.085)), float(os.environ.get('OL_RK', 0.055))
        def edge_x(y):
            # Dec 12: slope 0.10 and shift 37 put the sky strip's right edge within 1-4 px of the reference's at
            # y 180-330 (slope 80/380, shift 75 left it 15-42 px short: the strip too narrow)
            return 1000.0 + (y - 100.0) * float(os.environ.get('OL_SLOPE', 0.10)) - float(os.environ.get('OL_SHIFT', 37))
        def tube(name, ys, rads, xshift, mat):
            rings = []
            for y, rr in zip(ys, rads):
                ctr = ray_point(edge_x(y) + rr / s_ol + xshift(y), y, OL_D + rr)
                tt = np.linspace(0, 2 * np.pi, 72, endpoint=False)
                rings.append(ctr + rr * (np.cos(tt)[:, None] * cam_h.r + np.sin(tt)[:, None] * cam_h.f))
            ob = mesh_from_grid(name, np.array(rings), wrap_k=True)
            ob.data.materials.append(mat)
            return ob
        # OL_SH_END / OL_K_Y0 / OL_K_SLOPE / OL_K_DX (Dec 13): the reference's far shorts end at y ~300 and its knee shows
        # below them from ~310 to 440 with a left edge running (1020,330) -> (1080,440); ours kept the shorts to 400,
        # whose open end read as a dark band at 390-420 (cells (5,17) 12.6, (6,17) 9.8)
        ys = np.linspace(-900, float(os.environ.get('OL_SH_END', 310)), 30)
        # OL_COL (Dec 13): the reference's panel reads (123,116,129), L 50 b* -6; (0.36,0.35,0.42) rendered (156,141,145)
        cm_far = principled('CottonFar', tuple(float(v) for v in os.environ.get('OL_COL', '0.216,0.214,0.285').split(',')) + (1,),
                            0.85, 0.0, **{'Sheen Weight': float(os.environ.get('OL_SHEEN', 0.6)), 'Sheen Roughness': 0.5})
        # OL_RSH_TAPER (Dec 22): how much wider the far shorts grow toward the top (0.08 = 8% per 1300 hero px). At 0.5 s
        # the reference's sky strip narrows upward (right edge x ~1010 at y 500, ~1062 at y 100); RSH .05 alone opened it wide at the top
        tube('OtherShorts', ys, np.full(len(ys), R_sh) * (1 + float(os.environ.get('OL_RSH_TAPER', 0.08)) * (ys - 400) / -1300),
             lambda y: 0.0 * y, cm_far)
        ky0, kslope, kdx = (float(os.environ.get(k, d)) for k, d in (('OL_K_Y0', 370), ('OL_K_SLOPE', 0.25), ('OL_K_DX', -127)))
        yk = np.linspace(float(os.environ.get('OL_K_TOP', 300)), 1500, 30)
        # the knee and shin go off to the right (the far leg steps back): shift grows below the hem
        # (Dec 22) the knee is placed from the default shorts radius 0.085, so OL_RSH narrows only the shorts' right edge;
        # with R_sh here u302 (RSH .06) slid the whole far shin ~140 px left (cells +20-29)
        # OL_K_BULGE='amp,yc,sigma' (Dec 22, hero px): push the knee left by amp*exp(-((y-yc)/sigma)^2). At 1.5 s the
        # reference's far knee edge curves (764 at frame y 600, 838 at 700, then ~45 px per 100) where a straight tube can't
        _kb = [float(v) for v in os.environ.get('OL_K_BULGE', '0,0,1').split(',')]
        kn = tube('OtherKnee', yk, np.full(len(yk), R_k), lambda y: kslope * np.maximum(y - ky0, 0) + (0.085 - R_k) / s_ol + kdx
                  - _kb[0] * np.exp(-((y - _kb[1]) / _kb[2]) ** 2),
                  mats['skin'] if os.environ.get('OL_K_COL', '0.30,0.12,0.10') == '' else
                  principled('KneeFar', tuple(float(v) for v in os.environ.get('OL_K_COL', '0.30,0.12,0.10').split(',')) + (1,), 0.6, 0.0))
        _kv = np.array([v.co[:] for v in kn.data.vertices]); _kq = project(_kv)
        for _y in (300, 350, 400, 450):
            _s = np.abs(_kq[:, 1] - _y) < 6
            if _s.any():
                print('OTHER KNEE row', _y, 'x %.0f-%.0f' % (_kq[_s, 0].min(), _kq[_s, 0].max()))
        # OL_SHOE='fx,fy,rx,ry[,dz,r,g,b,tilt_deg,emit]' (Dec 20): the far foot's white sneaker, which the reference shows at
        # the bottom right of the wide frames (0.5 s: ~(640-1080, 1660-1920)). An ellipsoid facing the camera,
        # centred on frame pixel (fx,fy) with half sizes rx,ry in frame px, at depth OL_D+dz (m); its depth axis is
        # as deep as rx. The hero pixel for (fx,fy) is found by projecting and correcting (no affine assumed).
        if os.environ.get('OL_SHOE'):
            _ov = [float(_vv) for _vv in os.environ['OL_SHOE'].split(',')]
            _fx, _fy, _rx, _ry = _ov[:4]
            _dz = _ov[4] if len(_ov) > 4 else 0.0
            _scol = tuple(_ov[5:8]) if len(_ov) >= 8 else (0.8, 0.8, 0.8)
            _tilt = math.radians(_ov[8]) if len(_ov) > 8 else 0.0
            _dep = OL_D + _dz
            _hx, _hy = _fx, _fy
            for _ in range(8):
                _q = project(np.array([ray_point(_hx, _hy, _dep)]))[0]
                # one hero px moves the frame point by ~s; estimate s from a 10 px step
                _q2 = project(np.array([ray_point(_hx + 10, _hy, _dep)]))[0]
                _sc = max(abs(_q2[0] - _q[0]) / 10.0, 1e-3)
                _hx += (_fx - _q[0]) / _sc; _hy += (_fy - _q[1]) / _sc
            _ctr = ray_point(_hx, _hy, _dep)
            _qa = project(np.array([ray_point(_hx + 10, _hy, _dep)]))[0]
            _mpp = np.linalg.norm(ray_point(_hx + 10, _hy, _dep) - _ctr) / max(np.hypot(*(_qa - _q)), 1e-6)   # m per frame px
            bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1.0)
            _sho = bpy.context.active_object; _sho.name = 'OtherShoe'
            _axr, _axu, _axf = np.array(cam_h.r), np.cross(np.array(cam_h.f), np.array(cam_h.r)), np.array(cam_h.f)
            _cs, _sn = math.cos(_tilt), math.sin(_tilt)
            _axr, _axu = _cs * _axr + _sn * _axu, -_sn * _axr + _cs * _axu
            _M = np.column_stack([_axr * _rx * _mpp, _axu * _ry * _mpp, _axf * _rx * _mpp])
            for _vv in _sho.data.vertices:
                _vv.co = Vector(_M @ np.array(_vv.co[:]) + _ctr)
            for _pp in _sho.data.polygons:
                _pp.use_smooth = True
            _sem = _ov[9] if len(_ov) > 9 else 0.0   # 10th value: emission strength in the shoe's own colour (lifts the shade side)
            _sho.data.materials.append(principled('ShoeFar', _scol + (1,), 0.55, 0.0,
                                                  **({'Emission Color': _scol + (1,), 'Emission Strength': _sem} if _sem > 0 else {})))
            print('OTHER SHOE frame', project(np.array([_ctr]))[0].round(1).tolist(), 'hero', round(_hx, 1), round(_hy, 1),
                  'mm/px %.3f' % (_mpp * 1e3))
    print('SHORTS hem proj x', Pp[:, 0].round().astype(int).tolist()[:36], 'y', Pp[:, 1].round().astype(int).tolist()[:36])
    if os.environ.get('SH_PRINT'):   # every 10 deg of the hem ring with its angle from the cut line, on-screen ones only
        _d = np.degrees(np.angle(np.exp(1j * (ths[::10] - tc))))
        print('SHORTS hem dth:x,y', ' '.join('%+.0f:%.0f,%.0f' % (d, q[0], q[1]) for d, q in zip(_d, Pp)
                                              if -200 < q[0] < 1280 and -200 < q[1] < 400))


# (Dec 19) SOCK='z_top,thick_mm,r,g,b': an ankle sock from below the frame up to z_top (m) on the leg, offset
# thick_mm off the skin, with a ribbed cuff (28-30 s: light blue cotton, its cuff ~6.5 cm above the ankle)
_sock = os.environ.get('SOCK', '')
if _sock:
    _sv = [float(v) for v in _sock.split(',')]
    s_top, s_th = _sv[0], _sv[1] * 1e-3
    s_col = tuple(_sv[2:5]) if len(_sv) >= 5 else (0.35, 0.45, 0.85)
    _sbn = [float(v) for v in os.environ['SOCK_BUNCH'].split(',')] if os.environ.get('SOCK_BUNCH') else None
    zz = np.linspace(-0.03, s_top, 90); tt = np.linspace(-np.pi, np.pi, 145)[:-1]
    G = np.zeros((len(zz), len(tt), 3))
    for i, z in enumerate(zz):
        zc = max(z, 0.005)
        ax, ay = leg.axis(zc)
        r = np.array([leg.radius(t, zc) for t in tt]) + s_th * (1.0 + 0.3 * np.clip((z - (s_top - 0.012)) / 0.012, 0, 1))
        if _sbn:   # SOCK_BUNCH='amp_mm,folds,zlo,zhi': a slouched sock, bulging in wavy horizontal rolls between zlo, zhi
            u = (z - _sbn[2]) / (_sbn[3] - _sbn[2])
            e = np.clip(u / 0.15, 0, 1) * np.clip((1 - u) / 0.15, 0, 1) if 0 < u < 1 else 0.0
            r = r + _sbn[0] * 1e-3 * e * (0.55 + 0.45 * np.sin(2 * np.pi * _sbn[1] * u + 1.3 * np.sin(2 * tt) + 0.7 * np.cos(3 * tt + 1)))
        G[i, :, 0] = ax + r * np.cos(tt); G[i, :, 1] = ay + r * np.sin(tt); G[i, :, 2] = z
    sk_ob = mesh_from_grid('Sock', G, wrap_k=True)
    sk_m, skN, skL = new_mat('Sock'); sknb = NB(skN, skL); skb = skN['Principled BSDF']
    # knit: fine noise in the colour, ribs (vertical stripes) on the cuff via a wave bump
    skL.new(sknb.mix(s_col + (1,), sknb.ramp(sknb.noise(2500, 3, 0.6, 0.2).outputs['Fac'],
                     [(0.3, (0.8, 0.8, 0.85)), (0.7, (1.1, 1.1, 1.08))]), 1.0, 'MULTIPLY'), skb.inputs['Base Color'])
    skb.inputs['Roughness'].default_value = 0.9
    skb.inputs['Sheen Weight'].default_value = float(os.environ.get('SOCK_SHEEN', 0.4))
    skL.new(sknb.bump(sknb.noise(3000, 2, 0.5, 0.3).outputs['Fac'], 0.6, 0.0003), skb.inputs['Normal'])
    sk_ob.data.materials.append(sk_m)
    print('SOCK top z %.3f' % s_top)

# (Dec 19) SHOE='dir_deg,len,heel_back,sole_z': a white lace-up sneaker round the foot (30 s: the shot pulls back to the
# ground). dir_deg: the toe's heading in the XY plane from +X (+X is screen right from behind the calf, so ~150 points
# it left and away); len (m); heel_back: the heel's back this far behind the leg axis, against the toe; sole_z: the
# sole's underside. A lofted superellipse body (rounded heel and toe), a darker band for the sole, laces across the
# instep. SHOE_COL / SHOE_SOLE_COL / SHOE_ROUGH
_shoe = os.environ.get('SHOE', '')
if _shoe:
    _sh = [float(v) for v in _shoe.split(',')]
    s_dir, s_len, s_back, s_z0 = np.radians(_sh[0]), _sh[1], _sh[2], _sh[3]
    fdir = np.array([np.cos(s_dir), np.sin(s_dir), 0.0]); rdir = np.array([fdir[1], -fdir[0], 0.0])
    ax0, ay0 = leg.axis(0.0)
    heel = np.array([float(ax0), float(ay0), s_z0]) - s_back * fdir
    ss = np.linspace(0.0, 1.0, 120); aa = np.linspace(-np.pi, np.pi, 97)[:-1]
    # half-width, height of the upper's top above the sole, per station heel -> toe
    wk = np.interp(ss, [0, 0.1, 0.35, 0.7, 0.9, 1.0], [0.036, 0.042, 0.043, 0.050, 0.040, 0.020])
    hk = np.interp(ss, [0, 0.12, 0.3, 0.5, 0.75, 0.9, 1.0], [0.100, 0.105, 0.090, 0.075, 0.050, 0.040, 0.030])
    # SHOE_FORM='hscale,top_exp,side_exp,wscale' (Dec 19): hscale scales the heights; top_exp < 0.7 squares the top's
    # shoulders (vertical walls, flatter top: a leather upper instead of a dome); side_exp the plan's squareness
    _sf = [float(v) for v in os.environ.get('SHOE_FORM', '1,0.7,0.5,1').split(',')]
    hk = hk * _sf[0]; wk = wk * _sf[3]
    env = np.sqrt(np.clip(ss / 0.06, 0, 1)) * np.sqrt(np.clip((1 - ss) / 0.07, 0, 1))
    G = np.zeros((len(ss), len(aa), 3))
    for i, s in enumerate(ss):
        w = wk[i] * (0.3 + 0.7 * env[i]); h = hk[i] * (0.25 + 0.75 * env[i])
        ca, sa = np.cos(aa), np.sin(aa)
        x = w * np.sign(ca) * np.abs(ca) ** _sf[2]
        zt = np.where(sa >= 0, h * np.abs(sa) ** _sf[1], 0.012 * env[i] * -np.abs(sa) ** 3)   # domed top, flat sole
        c = heel + (0.008 + s * s_len) * fdir
        G[i] = c[None, :] + x[:, None] * rdir[None, :] + zt[:, None] * np.array([0, 0, 1.0])[None, :]
    shoe_ob = mesh_from_grid('Shoe', G, wrap_k=True)
    shm, shN2, shL2 = new_mat('Shoe'); snb = NB(shN2, shL2); sbs = shN2['Principled BSDF']
    _scol = tuple(float(v) for v in os.environ.get('SHOE_COL', '0.80,0.80,0.78').split(','))
    _ssol = tuple(float(v) for v in os.environ.get('SHOE_SOLE_COL', '0.70,0.70,0.66').split(','))
    # sole band by object z: below s_z0 + 0.022 the sole colour, a thin grey line at its top
    sep = shN2.new('ShaderNodeSeparateXYZ'); shL2.new(snb.tc.outputs['Object'], sep.inputs['Vector'])
    zz = snb.maprange(sep.outputs['Z'], s_z0 + 0.018, s_z0 + 0.026, 0.0, 1.0)
    col = snb.mix(_ssol + (1,), _scol + (1,), zz)
    col = snb.mix(col, snb.ramp(snb.noise(400, 3, 0.6, 0.1).outputs['Fac'], [(0.3, (0.93,) * 3), (0.7, (1.0,) * 3)]),
                  1.0, 'MULTIPLY')
    shL2.new(col, sbs.inputs['Base Color'])
    sbs.inputs['Roughness'].default_value = float(os.environ.get('SHOE_ROUGH', 0.45))
    # SHOE_EMIT=k (Dec 19): the reference's white leather is near clipped in full sun, brighter than a 1.0 albedo
    # gets under our light and grade; a small self-glow in the shoe colour makes up the difference
    if os.environ.get('SHOE_EMIT'):
        sbs.inputs['Emission Color'].default_value = _scol + (1,)
        sbs.inputs['Emission Strength'].default_value = float(os.environ['SHOE_EMIT'])
    shL2.new(snb.bump(snb.noise(900, 3, 0.6, 0.2).outputs['Fac'], 0.3, 0.0003), sbs.inputs['Normal'])
    shoe_ob.data.materials.append(shm)
    # SHOE_SOLE='h,flare' (Dec 19): a separate sole slab under the upper, its footprint flared out by `flare` and h (m)
    # tall with rounded vertical edges; the reference's cupsole reads as an off-white band standing proud of the upper
    _ssl = os.environ.get('SHOE_SOLE', '')
    if _ssl:
        _sh_h, _sh_fl = (float(v) for v in _ssl.split(','))
        Gs = np.zeros((len(ss), len(aa), 3))
        for i, s in enumerate(ss):
            w = wk[i] * (0.3 + 0.7 * env[i]) * (1 + _sh_fl)
            ca, sa = np.cos(aa), np.sin(aa)
            x = w * np.sign(ca) * np.abs(ca) ** 0.25
            zt = s_z0 - 0.003 + (_sh_h + 0.003) * (0.5 + 0.5 * np.sign(sa) * np.abs(sa) ** 0.25)
            c = heel + (0.008 + s * s_len) * fdir - 0.004 * fdir * (1 - s)
            Gs[i] = c[None, :] + x[:, None] * rdir[None, :] + zt[:, None] * np.array([0, 0, 1.0])[None, :]
        sole_ob = mesh_from_grid('Sole', Gs, wrap_k=True)
        sole_ob.data.materials.append(principled('SoleMat', _ssol + (1,), 0.7))
    # laces: thin tubes across the instep, on the top surface
    lm_ = principled('Lace', _scol + (1,), 0.6)
    for k, s in enumerate(np.linspace(0.36, 0.62, 5)):
        i = int(s * (len(ss) - 1))
        top = G[i][np.argmax(G[i][:, 2])]
        pts = [top + t * wk[i] * 0.55 * rdir + np.array([0, 0, 0.004 - 0.003 * t * t]) for t in np.linspace(-1, 1, 12)]
        tt = np.linspace(0, 2 * np.pi, 9)[:-1]
        rings = []
        for p in pts:
            rings.append(p[None, :] + 0.0018 * (np.cos(tt)[:, None] * fdir[None, :] + np.sin(tt)[:, None] * np.array([0, 0, 1.0])))
        ob = mesh_from_grid('Lace%d' % k, np.array(rings), wrap_k=True); ob.data.materials.append(lm_)
    print('SHOE heel %s toe dir %.0f deg' % (np.round(heel, 3).tolist(), np.degrees(s_dir)))


def skin_uv(P):
    """skin_maps' UV: arc length around the leg from TH0 (m, at the local radius) and height, normalised."""
    ax, ay = leg.axis(P[:, 2])
    th = np.arctan2(P[:, 1] - ay, P[:, 0] - ax)
    th = SKIN_META['TH0'] + np.mod(th - SKIN_META['TH0'], 2 * np.pi)
    u = (th - SKIN_META['TH0']) * leg.radius(th, P[:, 2]) / SKIN_META['U_SPAN']
    v = (P[:, 2] - SKIN_META['V0']) / SKIN_META['V_SPAN']
    return np.c_[u, v]


me = leg_ob.data
uvl = me.uv_layers.new(name='SkinUV')
lv = np.zeros(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', lv)
uvl.data.foreach_set('uv', skin_uv(M['P'].reshape(-1, 3))[lv].astype(np.float32).ravel())

# =========================================================== thread physics
# the taut tail presses on the FRONT blade's cutting edge where it appears from behind it (730, 1457 px), just
# behind that blade's back face, then runs across the open jaws to the needle off-frame right
dJ = pose.plane_depth(732, 1457) + 0.0006
J = ray_point(732, 1457, dJ)
tail_target = ray_point(1420, 1466, dJ + 0.002)
Ts = time.time()
# thread radius: the reference's strokes are ~6 px wide where ours were 11 at 0.52 mm
THREAD_R = float(os.environ.get('THREAD_R', 0.0003))    # p18: 0.29 mm read 6.0 px; Dec 11 FWHM at matched brightness: ref 6.0 px (lower loops), 0.27 reads 6.75;
# Dec 13, desaturation FWHM (thread_width.py --total, which takes in the grey underside): mid loops ref 7.85 px, 0.27 mm 7.17, 0.30 mm 7.82
# SUT_LEAN 0..1 (Dec 22): tip each loop's plane toward the camera. 2.5 s: SUT_TIGHT .4 flattened the loops like the
# reference's but cut their shadows (cells right of the gap +0.2-0.7), so the reference's loops stand up, leaning at us
_lean = float(os.environ.get('SUT_LEAN', 0.0))
sim = suture.simulate(leg, tail_target, tail_via=[J], capsules=capsules, loop_model='elastica', slack=1.5, thread_r=THREAD_R,
                      exit_deg=20.0, entry_deg=40.0, lean=_lean,
                      lean_to=-np.asarray(cam.f, float) if _lean else None)
print('SIM', round(time.time() - Ts, 1), 's  stretch %', np.round(sim['stretch'] * 100, 2))
thread_path = suture.path(sim, leg, THREAD_R + 0.00015)
# (Dec 14) SCISSORS=0: the frames after the snip (6.2 s on): the scissors are gone and the tail is cut. The thread is
# kept to where it last leaves the skin plus TAIL_MM of free end; the loops keep the taut shape of the snip moment
SCISSORS = os.environ.get('SCISSORS', '1') != '0'
if not SCISSORS:
    # orient: the path may start at the tail (it does here); flip it so the tail is at the end
    if np.linalg.norm(thread_path[0] - np.asarray(tail_target)) < np.linalg.norm(thread_path[-1] - np.asarray(tail_target)):
        thread_path = thread_path[::-1].copy()
    _sd = leg.sdf(thread_path)
    # the tail's far end is aimed into the leg's depth, so 'last point inside' is not the exit: start from the point
    # nearest the last hole (pE) and take the first point after it that is out of the skin
    _iE = int(np.argmin(np.linalg.norm(thread_path - np.asarray(pE), axis=1)))
    _out = np.nonzero(_sd[_iE:] > 0)[0]
    _last_in = _iE + (int(_out[0]) if len(_out) else 0)
    _seg = np.r_[0.0, np.cumsum(np.linalg.norm(np.diff(thread_path[_last_in:], axis=0), axis=1))]
    _tmm = float(os.environ.get('TAIL_MM', 0.0))
    # TAIL_MM 0 (default): end a few points back, inside the skin, so the tube's end cap doesn't show as a white dot
    _keep = (_last_in + int(np.searchsorted(_seg, _tmm * 1e-3)) + 1) if _tmm > 0 else max(1, _last_in - 4)
    print('SCISSORS off: thread', len(thread_path), '->', _keep, 'pts')
    thread_path = thread_path[:_keep]
# SUT_KEEP=N (Dec 19, 0.5-3.5 s): the stitching in progress. Only the top N stitches are in. suture.path runs tail ->
# bottom stitch -> ... -> top stitch -> stub, each loop A_i -> B_i with the dash B_i -> A_(i-1) under the gap; once
# SCISSORS=0 has turned the tail to the end it reads stub, B1 -> A1, A1 ~> B2, B2 -> A2, ... The holes are walked in
# that order (each searched only after the last: k89a, SUT_KEEP 1, a global nearest-point search for B1 landed on the
# stub and cut the loop away) and the path is cut just under the skin past A_N
if os.environ.get('SUT_KEEP'):
    _nk = int(os.environ['SUT_KEEP'])
    if _nk < leg.n_st:
        if np.linalg.norm(thread_path[0] - np.asarray(tail_target)) < np.linalg.norm(thread_path[-1] - np.asarray(tail_target)):
            thread_path = thread_path[::-1].copy()
        _iB = 0
        _win = max(40, 2 * len(thread_path) // max(1, leg.n_st))
        for _i in range(_nk):
            for _h in (2 * _i + 1, 2 * _i):          # B_i then A_i
                _zh, _dh = leg.holes[_h]
                _ph = leg.frame_at(_dh, _zh)[0]
                _seg = thread_path[_iB:_iB + _win]
                _iB = _iB + int(np.argmin(np.linalg.norm(_seg - _ph, axis=1)))
        _sdk = leg.sdf(thread_path)
        _in = np.nonzero(_sdk[_iB:] < -THREAD_R)[0]
        _cut = _iB + (int(_in[0]) if len(_in) else 0) + 2
        print('SUT_KEEP', _nk, ': thread', len(thread_path), '->', _cut, 'pts')
        thread_path = thread_path[:_cut]
# THREAD_LEAD='cx,cy,ex,ey,dz[,n]' (Dec 19, 0.5-2.5 s): the free thread out of frame left. The reference's rises
# into the top stitch's LEFT end (A1), so it is its own curve from A1 (just under the skin) through the control pixel
# (cx, cy) to the end pixel (ex, ey) (hero pixels), both at A1's view depth + dz; points inside the leg are walked
# toward the camera so it lies over the skin (k80a: it vanished into the leg)
lead_path = None
if os.environ.get('THREAD_LEAD'):
    _lv = [float(v) for v in os.environ['THREAD_LEAD'].split(',')]
    _zA1, _dA1 = leg.holes[0]
    _pA1, _nA1 = leg.frame_at(_dA1, _zA1)[:2]
    _p0 = _pA1 - _nA1 * THREAD_R * 1.1
    _d0 = float(cam_h.depth(_p0)) + _lv[4]
    _pc = ray_point(_lv[0], _lv[1], _d0); _pe = ray_point(_lv[2], _lv[3], _d0)
    _t = np.linspace(0.0, 1.0, int(_lv[5]) if len(_lv) > 5 else 160)[:, None]
    lead_path = (1 - _t) ** 2 * _p0 + 2 * (1 - _t) * _t * _pc + _t ** 2 * _pe
    for _ in range(400):
        _m = leg.sdf(lead_path) < 1.5 * THREAD_R
        _m[:3] = False
        if not _m.any():
            break
        lead_path[_m] -= cam_h.f * 0.0002
    print('THREAD_LEAD', len(lead_path), 'pts')

def add_curve(name, P, radius, mat):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'
    cu.bevel_depth = radius; cu.bevel_resolution = 6; cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); sp.points.add(len(P) - 1)
    sp.points.foreach_set('co', np.hstack([P, np.ones((len(P), 1))]).astype(np.float32).ravel())
    ob = bpy.data.objects.new(name, cu); scn.collection.objects.link(ob); ob.data.materials.append(mat)
    return ob


# taper where the thread goes through the skin: every loop's end comes in foreshortened (2.6-5 px per mm against
# ~10.7 side-on), so the half of the tube still above the surface showed as a round cap (a 'ball' on the loop's end at
# 6x). The reference's ends taper to points, as the skin closes over a thread entering at a slant: the radius runs
# from full at +0.5 r above the skin down to THREAD_TAPER_MIN at -r
TAPER = float(os.environ.get('THREAD_TAPER', 1.0))
thr_sdf = leg.sdf(thread_path)
fr_all = np.ones(len(thread_path))
if TAPER > 0:
    rmin = float(os.environ.get('THREAD_TAPER_MIN', 0.3))
    fr_all = 1.0 - TAPER * (1.0 - (rmin + (1.0 - rmin) * np.clip((thr_sdf / THREAD_R + 1.0) / 1.5, 0.0, 1.0)))
    print('THREAD_TAPER', TAPER, 'tapered pts', int((fr_all < 0.99).sum()))
# (Dec 12) the reference's top three loops read ~1 px wider than its lower ones at every threshold (140: 8-9 px against
# 6-7; the bright core 7-8 against 4.5-5.7), ours a flat 6-7: THREAD_R_TOP scales the radius up the cut, from 1 at
# THREAD_R_TOP_Z (m, z up the leg) to the full factor 2 cm above it
RTOP = float(os.environ.get('THREAD_R_TOP', 1.25))   # (1.35 on 0.27 mm; 1.25 on 0.30 keeps the top loops' radius)
if RTOP != 1.0:
    z_lo = float(os.environ.get('THREAD_R_TOP_Z', 0.300))
    fr_all = fr_all * (1.0 + (RTOP - 1.0) * np.clip((thread_path[:, 2] - z_lo) / 0.02, 0.0, 1.0))
    print('THREAD_R_TOP', RTOP, z_lo)
# the crossings inside the gap go to their own object, so the thread kick (a camera-side light: shadows can't stop it)
# does not light them: the reference's are grey-lavender, dim, deep between the walls; ours read pure white. A run is
# thread in the gap's air below the uncut skin level, extended both ways until the tube is fully inside a wall, where
# the two objects meet unseen
GAP_SPLIT = os.environ.get('THREAD_GAP_SPLIT', '1') != '0'
segs_main, segs_gap = [(0, len(thread_path))], []
if GAP_SPLIT:
    zt = thread_path[:, 2]; axx, axy = leg.axis(zt)
    vx, vy = thread_path[:, 0] - axx, thread_path[:, 1] - axy
    below = leg.radius(np.arctan2(vy, vx), zt) - np.hypot(vx, vy)          # depth under the uncut level
    # (0.8 mm: a loop passes a little below the uncut level as it crosses the gap, and at 0.3 mm a whole loop went grey)
    ingap = (thr_sdf > 0) & (below > float(os.environ.get('THREAD_GAP_BELOW', 0.0008)))
    runs = []
    k = 0
    while k < len(ingap):
        if ingap[k]:
            a = k
            while k < len(ingap) and ingap[k]:
                k += 1
            b = k
            while a > 0 and thr_sdf[a] > -1.05 * THREAD_R:
                a -= 1
            while b < len(ingap) - 1 and thr_sdf[b] > -1.05 * THREAD_R:
                b += 1
            if runs and a <= runs[-1][1]:
                runs[-1] = (runs[-1][0], b)
            else:
                runs.append((a, b))
            k = max(k, b)
        k += 1
    segs_gap = [(a, b + 1) for a, b in runs]
    segs_main, prev = [], 0
    for a, b in runs:
        if a + 1 > prev + 1:
            segs_main.append((prev, a + 1))
        prev = b
    segs_main.append((prev, len(thread_path)))
    print('THREAD_GAP_SPLIT runs', len(runs))


def add_curve_segs(name, P, segs, radius, mat, fr):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'
    cu.bevel_depth = radius; cu.bevel_resolution = 6; cu.use_fill_caps = True
    for a, b in segs:
        if b - a < 2:
            continue
        sp = cu.splines.new('POLY'); sp.points.add(b - a - 1)
        sp.points.foreach_set('co', np.hstack([P[a:b], np.ones((b - a, 1))]).astype(np.float32).ravel())
        sp.points.foreach_set('radius', fr[a:b].astype(np.float32))
    ob = bpy.data.objects.new(name, cu); scn.collection.objects.link(ob); ob.data.materials.append(mat)
    return ob


thr_ob = add_curve_segs('Thread', thread_path, segs_main, THREAD_R, mats['thread'], fr_all)
if lead_path is not None:
    add_curve('ThreadLead', lead_path, THREAD_R, mats['thread'])
# THREAD_GAP_R (Dec 13): radius factor of the crossings in the gap. At 2x the reference's bars are ~5 px tall and shorter
# than the gap; ours 7-8 px with rounded ends (1.0 = the thread's own radius, as before; 0.7 read ~5 px, crop cgp1)
thr_gap_ob = add_curve_segs('ThreadGap', thread_path, segs_gap, THREAD_R, mats['thread'],
                            fr_all * float(os.environ.get('THREAD_GAP_R', 0.7))) if segs_gap else None
# (Dec 19) NO_THREAD=1: the stitches are out (26 s on: the healed scar, then the walking legs)
if os.environ.get('NO_THREAD', '') == '1':
    for _o in (thr_ob, thr_gap_ob):
        if _o is not None:
            _o.hide_render = True; _o.hide_viewport = True
# braid: the reference's thread shows fine diagonal ridges where it is sharp (bottom loops); a helical bump from the
# curve's own UV (U along the length, V round the bevel)
BRAID = float(os.environ.get('THREAD_BRAID', 0.0))
if BRAID > 0:
    # (Blender 5 curves: the evaluated mesh's 'UVMap' runs U 0..1 by POINT INDEX, V round the bevel; the path is
    # resampled evenly, so index x median step = length)
    segs = np.linalg.norm(np.diff(thread_path, axis=0), axis=1)
    Lthr = float(len(segs) * np.median(segs))
    pitch = float(os.environ.get('THREAD_PITCH', 0.00045))
    tn = mats['thread'].node_tree.nodes; tl = mats['thread'].node_tree.links
    tco = tn.new('ShaderNodeUVMap'); tco.uv_map = 'UVMap'
    sep = tn.new('ShaderNodeSeparateXYZ'); tl.new(tco.outputs['UV'], sep.inputs[0])
    m1 = tn.new('ShaderNodeMath'); m1.operation = 'MULTIPLY'; m1.inputs[1].default_value = 2 * math.pi * Lthr / pitch
    tl.new(sep.outputs['X'], m1.inputs[0])
    m2 = tn.new('ShaderNodeMath'); m2.operation = 'MULTIPLY_ADD'; m2.inputs[1].default_value = 2 * math.pi * 3.0
    tl.new(sep.outputs['Y'], m2.inputs[0]); tl.new(m1.outputs[0], m2.inputs[2])
    m3 = tn.new('ShaderNodeMath'); m3.operation = 'SINE'; tl.new(m2.outputs[0], m3.inputs[0])
    bmp = tn.new('ShaderNodeBump'); bmp.inputs['Strength'].default_value = BRAID; bmp.inputs['Distance'].default_value = 0.00004
    tl.new(m3.outputs[0], bmp.inputs['Height'])
    tl.new(bmp.outputs['Normal'], tn['Principled BSDF'].inputs['Normal'])
    print('BRAID', BRAID, 'length m', round(Lthr, 3), 'ridges', int(Lthr / pitch))
if os.environ.get('DEBUG_THREAD'):
    np.savez(os.environ['DEBUG_THREAD'], path=thread_path, sdf=leg.sdf(thread_path), proj=project(thread_path),
             A=sim['A'], B=sim['B'])
    print('DEBUG_THREAD saved'); sys.exit(0)

# =========================================================== hair
# hairs grow from skin_maps' follicles (2 % of those with a shaft: the reference leg is nearly bare, its stubble
# reads as dark specks, which the albedo map carries)
F = np.load(os.path.join(SKIN_DIR, 'follicles.npz'))
sel = F['hair'] & (np.random.default_rng(5).random(len(F['u'])) < float(os.environ.get('HAIR_FRAC', 0.02)))
fz = F['v'][sel]; fth = np.full(sel.sum(), -1.9)
for _ in range(4):                                   # invert u = (th - TH0) R(th, z)
    fth = SKIN_META['TH0'] + F['u'][sel] / leg.radius(fth, fz)
HP, HR = leg.hair(roots=(fth, fz, F['lean'][sel]))
hc = bpy.data.hair_curves.new('LegHair'); hc.add_curves([HP.shape[1]] * len(HP))
hc.position_data.foreach_set('vector', HP.reshape(-1, 3).astype(np.float32).ravel())
ra = hc.attributes.new('radius', 'FLOAT', 'POINT')
ra.data.foreach_set('value', np.tile(HR, len(HP)).astype(np.float32))
hob = bpy.data.objects.new('LegHair', hc); scn.collection.objects.link(hob); hc.materials.append(mats['hair'])
print('HAIRS', len(HP))

# =========================================================== light: low sun from the left, blue sky, warm ground bounce
w = bpy.data.worlds.new('Sky'); scn.world = w
N, Lk = w.node_tree.nodes, w.node_tree.links
tc = N.new('ShaderNodeTexCoord'); sep = N.new('ShaderNodeSeparateXYZ'); Lk.new(tc.outputs['Generated'], sep.inputs['Vector'])
rmp = N.new('ShaderNodeValToRGB'); Lk.new(sep.outputs['Z'], rmp.inputs['Fac'])
mr = N.new('ShaderNodeMapRange'); Lk.new(sep.outputs['Z'], mr.inputs['Value'])
mr.inputs['From Min'].default_value = -1; mr.inputs['From Max'].default_value = 1
Lk.new(mr.outputs['Result'], rmp.inputs['Fac'])
cr = rmp.color_ramp
cr.elements[0].position = 0.0; cr.elements[0].color = (0.16, 0.12, 0.09, 1)     # ground below
cr.elements[1].position = 1.0; cr.elements[1].color = (0.20, 0.42, 0.90, 1)     # zenith
e = cr.elements.new(0.47); e.color = (0.20, 0.17, 0.14, 1)
e = cr.elements.new(0.53); e.color = (0.55, 0.74, 0.98, 1)                      # bright horizon sky
bg = N['Background']; Lk.new(rmp.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = float(os.environ.get('WORLD_E', 0.22))
studio = N.new('ShaderNodeBackground')
srmp = N.new('ShaderNodeValToRGB'); Lk.new(mr.outputs['Result'], srmp.inputs['Fac'])
# studio seen only by glossy rays (the steel): dark floor, a bright softbox band at the horizon, blue sky above
sc = srmp.color_ramp
sc.elements[0].color = (0.05, 0.06, 0.10, 1); sc.elements[1].color = (0.40, 0.55, 0.92, 1)
for pos, c in ((0.36, (0.16, 0.21, 0.38)), (0.47, (0.30, 0.38, 0.62)), (0.50, (1.30, 1.40, 1.60)), (0.55, (1.10, 1.20, 1.40)),
               (0.58, (0.22, 0.30, 0.55))):
    e = sc.elements.new(pos); e.color = (*c, 1)
Lk.new(srmp.outputs['Color'], studio.inputs['Color']); studio.inputs['Strength'].default_value = 1.0
lpath = N.new('ShaderNodeLightPath'); mixw = N.new('ShaderNodeMixShader')
Lk.new(lpath.outputs['Is Glossy Ray'], mixw.inputs['Fac'])
Lk.new(bg.outputs['Background'], mixw.inputs[1]); Lk.new(studio.outputs['Background'], mixw.inputs[2])
Lk.new(mixw.outputs['Shader'], N['World Output'].inputs['Surface'])

# key: hard sun, grazing from the left (rig.SUN_*); fill: broad soft light from the front-right (rig.FILL_*)
def add_sun(name, travel, energy, angle_deg, color):
    ld = bpy.data.lights.new(name, 'SUN'); ld.energy = energy; ld.angle = math.radians(angle_deg); ld.color = color
    ob = bpy.data.objects.new(name, ld); scn.collection.objects.link(ob)
    ob.rotation_euler = Vector(np.asarray(travel, float).tolist()).to_track_quat('-Z', 'Y').to_euler()
    return ob


KEY_E, FILL_E = float(os.environ.get('KEY_E', 9.5)), float(os.environ.get('FILL_E', 0.45))
# disc size: the reference's shadow edges blur ~4-6 px where a 1-degree sun gave ~2-3 px
key_ob = None
_lamp = rig.key_lamp(leg, cam_h)
if _lamp is not None:
    # a point lamp (rig.KEY_LAMP): power 4 pi E d^2 matches the sun's irradiance E at the cut (checked in Cycles: equal
    # to 0.1%), and a radius d tan(KEY_ANGLE / 2) keeps the shadow edges' blur
    _pc = leg.point(leg.centre(0.305), 0.305); _d = float(np.linalg.norm(_lamp - _pc))
    _ld = bpy.data.lights.new('Key', 'POINT'); _ld.energy = KEY_E * 4 * math.pi * _d ** 2
    _ld.shadow_soft_size = _d * math.tan(math.radians(float(os.environ.get('KEY_ANGLE', 2.5))) / 2); _ld.color = (1.0, 0.94, 0.86)
    key_ob = bpy.data.objects.new('Key', _ld); scn.collection.objects.link(key_ob); key_ob.location = Vector(_lamp.tolist())
    print('KEY_LAMP', np.round(_lamp, 3).tolist(), 'd %.3f m  P %.1f W  r %.4f m' % (_d, _ld.energy, _ld.shadow_soft_size))
else:
    key_ob = add_sun('Key', rig.sun_travel_cut(cam_h), KEY_E, float(os.environ.get('KEY_ANGLE', 2.5)), (1.0, 0.94, 0.86))
# the key's direction where the kicks act: at the cut (thread) and at the scissors (steel), from the lamp if there is one
KT_CUT = rig.key_travel_at(leg, cam_h, leg.point(leg.centre(0.305), 0.305))
KT_STEEL = rig.key_travel_at(leg, cam_h, leg.point(leg.centre(0.218), 0.218))
# the crossings in the gap stay out of the key (THREAD_GAP_NOKEY=1): the reference's are an even grey-lavender, all in
# the walls' shadow, where the key slips over our left lip onto their right half (deeper, the walls hide them from the
# camera first: at 0.85 of the depth they broke into pills). Light linking with an exclude-only collection: the key
# still lights everything else
# (Dec 12: off by default. With the lower crossings near the top of the gap (suture.py SUT_DASH_LOCAL, 0.4 deep) the
# reference's are clipped white bars wall to wall, which only the key gives; the upper ones stay deep and hidden)
if thr_gap_ob is not None and os.environ.get('THREAD_GAP_NOKEY', '0') != '0':
    kx = bpy.data.collections.new('KeyExclude'); kx.objects.link(thr_gap_ob)
    key_ob.light_linking.receiver_collection = kx
    for co in kx.collection_objects:
        co.light_linking.link_state = 'EXCLUDE'
    print('THREAD_GAP_NOKEY')
# with a key lamp, the far leg and its shorts (~0.8 m from the lamp, the cut 0.42 m) got a quarter of the light and read
# dark grey where the reference's are lit like the rest (p79: the cell at the right edge went 8 -> 22 dE): there the
# key stays a sun (its old direction), light-linked to them alone, and the lamp leaves them out
_far = [o for o in (bpy.data.objects.get('OtherShorts'), bpy.data.objects.get('OtherKnee')) if o is not None]
if _lamp is not None and _far:
    kx2 = key_ob.light_linking.receiver_collection or bpy.data.collections.new('KeyExclude')
    for o in _far:
        kx2.objects.link(o)
    key_ob.light_linking.receiver_collection = kx2
    for co in kx2.collection_objects:
        co.light_linking.link_state = 'EXCLUDE'
    kfar = add_sun('KeyFar', rig.sun_travel_cut(cam_h), KEY_E, float(os.environ.get('KEY_ANGLE', 2.5)), (1.0, 0.94, 0.86))
    kfc = bpy.data.collections.new('KeyFarOnly')
    for o in _far:
        kfc.objects.link(o)
    kfar.light_linking.receiver_collection = kfc
    print('KEY_FAR sun for', [o.name for o in _far])
# steel kick: the reference's rings carry broad white highlights on the faces turned to the key (ring A at 9 and 4
# o'clock), where the 2.5-degree key alone gives a pin-point glint; a broad sun from the key's side, light-linked to the
# steel only, so the skin's shadows keep the small key's edge
# (Dec 12: with ring A round, a 60-degree kick at E 30-80 stretches its pin-point glints into the reference's streaks
# at 9-10 and 3-5 o'clock (15 degrees at E 3 did nothing), but the halves are fused, so it also lit shank A flat
# (L 63 vs 53). Now linked to ring A's visual shell only (STEEL_KICK_ONLY): streaks kept, shank untouched, block grid
# 2.24 with or without it)
KICK_E = float(os.environ.get('STEEL_KICK_E', 50.0))
if KICK_E > 0:
    kdir = os.environ.get('STEEL_KICK_DIR', 'key')
    ktravel = KT_STEEL if kdir == 'key' else (
        -np.asarray(rig.STRIP_DIR, float) if kdir == 'strip' else np.array([float(v) for v in kdir.split(',')]))
    kick = add_sun('SteelKick', ktravel, KICK_E, float(os.environ.get('STEEL_KICK_ANGLE', 60.0)), (1.0, 0.97, 0.94))
    kc = bpy.data.collections.new('SteelOnly')
    konly = os.environ.get('STEEL_KICK_ONLY', '_ring_vis')   # a name filter; '' = every steel object
    for o in scn.objects:
        if o.type == 'MESH' and any(sl.material == mats['steel'] for sl in o.material_slots) and konly in o.name:
            kc.objects.link(o)
    kick.light_linking.receiver_collection = kc
    kick.data.use_shadow = False
    print('STEEL_KICK', KICK_E, 'objects', len(kc.objects))
# thread kick: the reference's nylon reads cool white and clipped (median BGR 255,242,239) where ours, lit by the warm
# key with albedo already at 1, reads 203,208,223. A broad cool sun from beside the camera, light-linked to the thread
# only and casting no shadow, lifts it without touching the skin or the loops' shadows
TKICK_E = float(os.environ.get('THREAD_KICK_E', 14.0))
if TKICK_E > 0:
    # (Dec 12: from the key's side, not the camera: a camera-side kick lit the whole visible tube, clipped 7 px wide;
    # the reference's loops clip 3-5 px on the lit edge and fall to ~60 % on the underside, which this gives)
    tdir = os.environ.get('THREAD_KICK_DIR', 'key')
    ttravel = (np.array(f, float) if tdir == 'cam' else np.asarray(KT_CUT, float) if tdir == 'key'
               else np.array([float(v) for v in tdir.split(',')]))
    tkick = add_sun('ThreadKick', ttravel, TKICK_E, float(os.environ.get('THREAD_KICK_ANGLE', 30.0)),
                    tuple(float(v) for v in os.environ.get('THREAD_KICK_COL', '0.7,0.9,1.0').split(',')))
    tc = bpy.data.collections.new('ThreadOnly'); tc.objects.link(thr_ob)
    tkick.light_linking.receiver_collection = tc
    # shadows on (THREAD_KICK_SHADOW=1, with THREAD_KICK_DIR=key): the gap's walls then shade the crossings deep in
    # the gap as the key does (the reference's are grey; a shadowless kick lit them as bright as the loops)
    tkick.data.use_shadow = os.environ.get('THREAD_KICK_SHADOW', '1') != '0'
    print('THREAD_KICK', TKICK_E, tdir, 'shadow', tkick.data.use_shadow)
# thread fill (Dec 12): the reference's loops read as whole tubes, a white top over a light grey-blue underside, so the
# top loops measure 8-9 px at L 140; ours showed only the lit top, the underside sank into the skin and the loops read
# thin (6-7 px). A broad shadowless cool sun, light-linked to the thread only, lifts the underside without touching
# the skin or the loops' shadows. THREAD_FILL_DIR: 'cam' (from the camera), 'anti' (opposite the key) or 'x,y,z'
TFILL_E = float(os.environ.get('THREAD_FILL_E', 0.0))
if TFILL_E > 0:
    fdir = os.environ.get('THREAD_FILL_DIR', 'cam')
    ktr = np.asarray(KT_CUT, float)
    ftravel = (np.array(f, float) if fdir == 'cam' else -ktr if fdir == 'anti'
               else np.array([float(v) for v in fdir.split(',')]))
    tfill = add_sun('ThreadFill', ftravel, TFILL_E, float(os.environ.get('THREAD_FILL_ANGLE', 90.0)),
                    tuple(float(v) for v in os.environ.get('THREAD_FILL_COL', '0.75,0.85,1.0').split(',')))
    tfc = bpy.data.collections.new('ThreadFillOnly'); tfc.objects.link(thr_ob)
    tfill.light_linking.receiver_collection = tfc
    tfill.data.use_shadow = False
    print('THREAD_FILL', TFILL_E, fdir)
# flag: a card in the key's path, invisible to the camera, that shades the top right of the leg where the reference
# is 0.58-0.83 as bright as ours (the shorts' side cuts the key there; our shorts can't, the key rises toward the
# right). Built from an image-space polygon: each vertex goes to the skin along its pixel ray, then FLAG_D back toward
# the key, so the shadow lands on that polygon and its edge softens by FLAG_D x tan(KEY_ANGLE)
FLAG = os.environ.get('FLAG', '520,-120;1150,-120;1150,430;780,430')
if FLAG:
    # FLAG_CAM (Dec 14): 'render' places the card from the render camera's pixels (default 'hero': world-fixed). The
    # 40 % dark block at 7.0 s was not the card's place but its offset toward the key: key_travel_at took the lamp from
    # the render camera, so the card was pushed toward a lamp that wasn't there. All key directions use cam_h now
    cam_f = cam if os.environ.get('FLAG_CAM', 'hero') == 'render' else cam_h
    fpx0 = np.array([[float(v) for v in q.split(',')] for q in FLAG.split(';')])
    # Dec 14: FLAG_FEATHER (px on the skin) / FLAG_LAYERS: the flag is built as nested layers, each inset by
    # FEATHER/LAYERS px, so its shadow edge stays soft (the reference's is ~60 px) even when the key lamp is made small
    # for crisp scissor shadows (KEY_ANGLE). Total density in the middle is FLAG_DENSITY. 0 = one sharp-edged card
    _ff = float(os.environ.get('FLAG_FEATHER', 0)); _fn = max(int(os.environ.get('FLAG_LAYERS', 6)), 1) if _ff > 0 else 1
    _dens = float(os.environ.get('FLAG_DENSITY', 0.85))
    _dl = 1.0 - (1.0 - _dens) ** (1.0 / _fn)                 # per-layer density so the stack totals FLAG_DENSITY

    def _inset(P, dpx):
        # inward offset of a convex polygon (image px): move each edge along its inner normal, intersect neighbours
        n = len(P); c = P.mean(0); lines = []
        for i in range(n):
            a_, b_ = P[i], P[(i + 1) % n]; t = (b_ - a_) / np.linalg.norm(b_ - a_); nn = np.array([-t[1], t[0]])
            if (c - a_) @ nn < 0:
                nn = -nn
            lines.append((a_ + nn * dpx, t))
        out = []
        for i in range(n):
            (p1, t1), (p2, t2) = lines[i - 1], lines[i]
            A = np.array([t1, -t2]).T
            k = np.linalg.solve(A, p2 - p1)
            out.append(p1 + t1 * k[0])
        return np.array(out)

    fmat, fN, fL = new_mat('FlagMat')
    tr = fN.new('ShaderNodeBsdfTransparent'); df_ = fN.new('ShaderNodeBsdfDiffuse'); mxf = fN.new('ShaderNodeMixShader')
    df_.inputs['Color'].default_value = (0.02, 0.02, 0.02, 1)
    mxf.inputs['Fac'].default_value = _dl                   # share of the key each layer stops
    fL.new(tr.outputs['BSDF'], mxf.inputs[1]); fL.new(df_.outputs['BSDF'], mxf.inputs[2])
    fL.new(mxf.outputs['Shader'], fN['Material Output'].inputs['Surface'])
    for _li in range(_fn):
        fpx = _inset(fpx0, (_li + 0.5) * _ff / _fn - _ff / 2) if _fn > 1 else fpx0
        fd = cam_f.skin_depth(leg, np.clip(fpx[:, 0], 0, 1079), np.clip(fpx[:, 1], 0, 1919), d0=0.40)
        fd = np.where(np.isfinite(fd) & (fd < 0.6), fd, 0.52)
        _fs = cam_f.ray_point(fpx[:, 0], fpx[:, 1], fd)
        ktr = rig.key_travel_at(leg, cam_h, _fs)                 # (per vertex: a key lamp's rays fan out)
        fw = _fs - ktr * (float(os.environ.get('FLAG_D', 0.15)) + 0.002 * _li)
        fme = bpy.data.meshes.new('Flag%d' % _li); fme.from_pydata([tuple(v) for v in fw], [], [list(range(len(fw)))])
        flag = bpy.data.objects.new('Flag%d' % _li, fme); scn.collection.objects.link(flag)
        flag.data.materials.append(fmat)
        flag.visible_camera = False; flag.visible_glossy = False; flag.visible_transmission = False
    print('FLAG', fpx0.tolist(), 'layers', _fn, 'per-layer density %.3f' % _dl, 'depths', np.round(fd, 3).tolist())
# (Dec 16) the fill LIGHT's colour is FILL_LIGHT_COL. It used to read FILL_COL, the same name as the healing fill's
# material colour, so every frame from 15 s that set FILL_COL also tinted this light orange. To reproduce those
# renders exactly, pass FILL_LIGHT_COL=<their FILL_COL>
FILL_LIGHT_COL = tuple(float(v) for v in os.environ.get('FILL_LIGHT_COL', '0.78,0.90,1.20').split(','))
add_sun('Fill', rig.sun_travel(cam_h, rig.FILL_AZ, rig.FILL_EL), FILL_E, 35.0, FILL_LIGHT_COL)

# (Dec 16) SCABS: raised scab shards (19.5 s on: red crusts that stand off the lobes and the fill and cast shadows; a
# colour/height map read as flat patches). 'bx,by,tx,ty,wid,lift[,curl];...' in reference pixels: base and tip are
# placed on the skin along their pixel rays (render camera, real displaced mesh), wid is the widest width (px), lift
# the tip's rise off the skin (px at the skin's scale), curl bends the blade sideways (fraction of its width).
# SCAB_COL linear base colour, SCAB_ROUGH, SCAB_FAT, SCAB_SEED
_scabs = os.environ.get('SCABS', '')
if _scabs:
    _dg = bpy.context.evaluated_depsgraph_get(); bpy.context.view_layer.update()
    _mw = leg_ob.matrix_world; _mwi = _mw.inverted(); _nm = _mw.to_3x3().inverted().transposed()
    def _hit(px, py):
        o = Vector(np.asarray(cam.C, float).tolist())
        d = Vector((cam.ray_point(px, py, 1.0) - cam.C).tolist()).normalized()
        ok, loc, nrm, _ = leg_ob.ray_cast(_mwi @ o, (_mwi.to_3x3() @ d).normalized())
        if not ok:
            return None, None
        n = (_nm @ nrm).normalized()
        if n.dot(d) > 0:
            n = -n
        return np.array(_mw @ loc), np.array(n)
    smat, sN, sL = new_mat('Scab'); snb = NB(sN, sL); sb = sN['Principled BSDF']
    _scol = tuple(float(v) for v in os.environ.get('SCAB_COL', '0.45,0.05,0.025').split(','))
    sL.new(snb.mix(_scol + (1,), snb.ramp(snb.noise(900, 4, 0.6, 0.4).outputs['Fac'],
                   [(0.3, (0.6, 0.55, 0.55)), (0.75, (1.25, 1.2, 1.2))]), 1.0, 'MULTIPLY'), sb.inputs['Base Color'])
    sb.inputs['Roughness'].default_value = float(os.environ.get('SCAB_ROUGH', 0.3))
    sb.inputs['Subsurface Weight'].default_value = 0.4
    sb.inputs['Subsurface Radius'].default_value = (1.0, 0.2, 0.1); sb.inputs['Subsurface Scale'].default_value = 0.0004
    L_ = snb.bump(snb.noise(1500, 4, 0.6, 0.3).outputs['Fac'], 1.0, 0.00012)
    sL.new(L_, sb.inputs['Normal'])
    rng = np.random.default_rng(int(os.environ.get('SCAB_SEED', 7)))
    NS, NU = 24, 14
    for si, spec in enumerate(_scabs.split(';')):
        v = [float(x) for x in spec.split(',')]
        bx, by, tx, ty, wid, lift = v[:6]; curl = v[6] if len(v) > 6 else 0.0
        # the spine drapes over the skin: each station is placed on the skin along its own pixel ray (a straight spine
        # from base to tip buried itself in a swollen lobe it crossed)
        hits = [_hit(bx + (tx - bx) * i / (NS - 1), by + (ty - by) * i / (NS - 1)) for i in range(NS)]
        if any(h[0] is None for h in hits):
            print('SCAB miss', spec); continue
        P_ = np.array([h[0] for h in hits]); N_ = np.array([h[1] for h in hits])
        N_ = np.array([np.mean(N_[max(0, i - 2):i + 3], 0) for i in range(NS)]); N_ /= np.linalg.norm(N_, axis=1)[:, None]
        pb = P_[0]; seg = np.linalg.norm(np.diff(P_, axis=0), axis=1); Lm = seg.sum()
        mpp = Lm / max(np.hypot(tx - bx, ty - by), 1.0)
        Wm = wid * mpp; Hm = lift * mpp
        _fat = float(os.environ.get('SCAB_FAT', 0.5))     # thickness / width (the reference's are plump)
        vs, fs = [], []
        for i in range(NS):
            s = i / (NS - 1)
            n = N_[i]; t = P_[min(i + 1, NS - 1)] - P_[max(i - 1, 0)]; t -= n * (t @ n); t /= np.linalg.norm(t)
            bvec = np.cross(n, t)
            hw = 0.5 * Wm * ((s + 0.05) ** 0.5) * ((1.0 - s) ** 0.8) / 0.6 + 1e-6
            ht = _fat * hw
            sp = P_[i] + bvec * (curl * Wm * s * s) + n * (Hm * s ** 1.5 + ht * 0.6 - 0.3 * Hm * (1 - s))
            for j in range(NU):
                th = 2 * math.pi * j / NU
                jit = 1.0 + rng.normal(0, 0.08)
                vs.append(tuple(sp + bvec * (math.cos(th) * hw * jit) + n * (math.sin(th) * ht * jit)))
        for i in range(NS - 1):
            for j in range(NU):
                a = i * NU + j; b2 = i * NU + (j + 1) % NU
                fs.append((a, b2, b2 + NU, a + NU))
        vs.append(tuple(pb + N_[0] * (-0.3 * Hm))); fs += [(len(vs) - 1, (j + 1) % NU, j) for j in range(NU)]
        vs.append(tuple(P_[-1] + t * (0.03 * Lm) + bvec * (curl * Wm) + N_[-1] * Hm))
        fs += [(len(vs) - 1, (NS - 1) * NU + j, (NS - 1) * NU + (j + 1) % NU) for j in range(NU)]
        sme = bpy.data.meshes.new('Scab%d' % si); sme.from_pydata(vs, [], fs)
        sob = bpy.data.objects.new('Scab%d' % si, sme); scn.collection.objects.link(sob)
        for pg in sme.polygons:
            pg.use_smooth = True
        sob.modifiers.new('sub', 'SUBSURF').levels = 1
        sme.materials.append(smat)
        print('SCAB', si, 'len %.2f mm wid %.2f mm lift %.2f mm' % (Lm * 1e3, Wm * 1e3, Hm * 1e3))

# (Dec 18) STRANDS='strands.npz[,sink[,rscale]]': the 20-24 s tissue network as real tubes (match/strandtrace.py:
# centre lines in reference pixels with a radius each). Each point goes along its own camera ray onto the skin (as the
# scabs do) and a bevelled curve runs through them, its centre lifted by (1 - sink) of the radius off the surface.
# Raised as a height map (LEG_VEIN) at 2-3 mm the leg mesh stepped them into blocks (23 s, k8). STRAND_COL (linear),
# STRAND_ROUGH, STRAND_EMIT, STRAND_SSS (subsurface weight; the skin's made the dark 23 s strands tan, k7)
_strands = os.environ.get('STRANDS', '')
if _strands:
    _sp = _strands.split(',')
    _sz = np.load(_sp[0]); _SP, _SO = _sz['pts'], _sz['offs']
    _sink = float(_sp[1]) if len(_sp) > 1 else 0.4
    _rsc = float(_sp[2]) if len(_sp) > 2 else 1.0
    bpy.context.view_layer.update()
    _mw3 = leg_ob.matrix_world; _mwi3 = _mw3.inverted(); _nm3 = _mw3.to_3x3().inverted().transposed()
    _C3 = Vector(np.asarray(cam.C, float).tolist())
    def _hit3(px, py):
        d = Vector((cam.ray_point(px, py, 1.0) - cam.C).tolist()).normalized()
        ok, loc, nrm, _ = leg_ob.ray_cast(_mwi3 @ _C3, (_mwi3.to_3x3() @ d).normalized())
        if not ok:
            return None
        n = (_nm3 @ nrm).normalized()
        if n.dot(d) > 0:
            n = -n
        return np.array(_mw3 @ loc), np.array(n)
    tmat, tN, tL = new_mat('Strand'); tnb = NB(tN, tL); tb = tN['Principled BSDF']
    _tcol = tuple(float(v) for v in os.environ.get('STRAND_COL', '0.95,0.08,0.012').split(','))
    tL.new(tnb.mix(_tcol + (1,), tnb.ramp(tnb.noise(700, 3, 0.5, 0.3).outputs['Fac'],
                   [(0.3, (0.85, 0.85, 0.85)), (0.7, (1.1, 1.1, 1.1))]), 1.0, 'MULTIPLY'), tb.inputs['Base Color'])
    tb.inputs['Roughness'].default_value = float(os.environ.get('STRAND_ROUGH', 0.35))
    tb.inputs['Subsurface Weight'].default_value = float(os.environ.get('STRAND_SSS', 0.0))
    tb.inputs['Subsurface Radius'].default_value = (1.0, 0.2, 0.1); tb.inputs['Subsurface Scale'].default_value = 0.0003
    if float(os.environ.get('STRAND_EMIT', 0.0)) > 0:
        tb.inputs['Emission Color'].default_value = _tcol + (1,)
        tb.inputs['Emission Strength'].default_value = float(os.environ['STRAND_EMIT'])
    tL.new(tnb.bump(tnb.noise(1200, 3, 0.55, 0.2).outputs['Fac'], 0.4, 0.00005), tb.inputs['Normal'])
    tcu = bpy.data.curves.new('Strands', 'CURVE'); tcu.dimensions = '3D'
    tcu.bevel_depth = 0.001; tcu.bevel_resolution = 4; tcu.use_fill_caps = True
    _nl = _nmiss = 0
    for li in range(len(_SO) - 1):
        Q = _SP[_SO[li]:_SO[li + 1]]
        if len(Q) < 3:
            continue
        Q = Q[::2] if len(Q) > 8 else Q
        H_ = [_hit3(float(x), float(y)) for x, y, _ in Q]
        keep = [i for i, h in enumerate(H_) if h is not None]
        _nmiss += len(Q) - len(keep)
        if len(keep) < 2:
            continue
        Q = Q[keep]; P_ = np.array([H_[i][0] for i in keep]); N_ = np.array([H_[i][1] for i in keep])
        dpx = np.hypot(*np.diff(Q[:, :2], axis=0).T); dm = np.linalg.norm(np.diff(P_, axis=0), axis=1)
        ok_ = dpx > 0.5
        mpp = float(np.median(dm[ok_] / dpx[ok_])) if ok_.any() else 0.0
        if not (0 < mpp < 0.0005):
            continue
        # STRAND_RSMOOTH (points, default 1 = off): a running median of the radius along each line; at rscale 1.5
        # the skeleton's point-to-point radius swings read as a string of beads (22.5 s, k10)
        _rk = int(os.environ.get('STRAND_RSMOOTH', 1))
        _rr = np.maximum(Q[:, 2], 1.0)
        if _rk > 1 and len(_rr) > 2:
            _rr = np.array([np.median(_rr[max(0, i - _rk // 2):i + _rk // 2 + 1]) for i in range(len(_rr))])
        R_ = _rr * mpp * _rsc
        C_ = P_ + N_ * (R_ * (1.0 - _sink))[:, None]
        sp = tcu.splines.new('POLY'); sp.points.add(len(C_) - 1)
        sp.points.foreach_set('co', np.hstack([C_, np.ones((len(C_), 1))]).astype(np.float32).ravel())
        sp.points.foreach_set('radius', (R_ / 0.001).astype(np.float32))
        _nl += 1
    tob = bpy.data.objects.new('Strands', tcu); scn.collection.objects.link(tob); tcu.materials.append(tmat)
    print('STRANDS lines %d (missed points %d)' % (_nl, _nmiss))

# (Dec 19) FARLEG='dx,dy,dz,rx,ry,rz[,mirror]': the other leg as a linked copy of ours (leg, hair, sock, shoe, laces),
# mirrored in X (left leg) unless mirror=0, rotated (deg, XYZ) about the knee (axis at z 0.55) for the stride, then
# moved by (dx,dy,dz) m. Replaces the 2D far-leg tubes (set OTHER_LEG=0) once the shot shows the whole far shin (30 s)
_fl = os.environ.get('FARLEG', '')
if _fl:
    from mathutils import Matrix, Euler, Vector
    _fv = [float(v) for v in _fl.split(',')]
    _mir = (len(_fv) < 7) or _fv[6] != 0
    kx, ky = leg.axis(0.55); piv = Vector((float(kx), float(ky), 0.55))
    # spin about the leg's own axis first (rz), then the stride tilt (rx, ry) about the knee
    Mf = (Matrix.Translation(piv + Vector(_fv[0:3])) @ Euler([np.radians(_fv[3]), np.radians(_fv[4]), 0.0], 'XYZ').to_matrix().to_4x4()
          @ Euler([0.0, 0.0, np.radians(_fv[5])], 'XYZ').to_matrix().to_4x4()
          @ (Matrix.Scale(-1, 4, Vector((1, 0, 0))) if _mir else Matrix.Identity(4)) @ Matrix.Translation(-piv))
    _keep = ('Leg', 'LegHair', 'Sock', 'Shoe') + (('Shorts',) if os.environ.get('FARLEG_SHORTS', '1') == '1' else ())
    _src = [o for o in list(scn.objects) if o.type in ('MESH', 'CURVE', 'CURVES') and
            (o.name in _keep or o.name.startswith('Lace') or o.name == 'Sole')]
    # FARSHORTS='dx,dy,dz,rx,ry,rz' (Dec 19): the far shorts' own placement (same form as FARLEG). The shorts hang
    # from the hip, so they keep the leg's position but not the stride tilt (30 s: tilted with the shin, they hung at
    # the knee where the reference's far shorts drop straight from the frame's top to y ~680)
    Ms = Mf
    if os.environ.get('FARSHORTS'):
        _sv2 = [float(v) for v in os.environ['FARSHORTS'].split(',')]
        Ms = (Matrix.Translation(piv + Vector(_sv2[0:3])) @ Euler([np.radians(_sv2[3]), np.radians(_sv2[4]), 0.0], 'XYZ').to_matrix().to_4x4()
              @ Euler([0.0, 0.0, np.radians(_sv2[5])], 'XYZ').to_matrix().to_4x4() @ Matrix.Translation(-piv))
    # FARSHOE='rx,ry,rz' (Dec 19): flex the far foot at the ankle (in the near leg's frame, before Mf): the stride tilt
    # also pitches the copied shoe, where the reference's far sneaker lies near level, toe forward
    Mfoot = Mf
    if os.environ.get('FARSHOE'):
        # optional 4th-6th values: a shift (m) of the far foot in the near leg's frame, after the flex
        _fv2 = [float(v) for v in os.environ['FARSHOE'].split(',')]
        _fr = [np.radians(v) for v in _fv2[:3]]; _fd = Vector(_fv2[3:6]) if len(_fv2) >= 6 else Vector((0, 0, 0))
        _a0x, _a0y = leg.axis(0.0); _ank = Vector((float(_a0x), float(_a0y), 0.0))
        Mfoot = Mf @ Matrix.Translation(_ank + _fd) @ Euler(_fr, 'XYZ').to_matrix().to_4x4() @ Matrix.Translation(-_ank)
    # FARSHOE_PRE='rz_deg' (Dec 22): turn the copied shoe about the ankle's vertical before the flex. The far shoe
    # shares the near shoe's mesh, so a new near SHOE heading also turned the far one; this turns it back
    if os.environ.get('FARSHOE_PRE'):
        _a0x, _a0y = leg.axis(0.0); _ank = Vector((float(_a0x), float(_a0y), 0.0))
        Mfoot = Mfoot @ Matrix.Translation(_ank) @ Euler([0.0, 0.0, np.radians(float(os.environ['FARSHOE_PRE']))], 'XYZ').to_matrix().to_4x4() @ Matrix.Translation(-_ank)
    # FARLEG_BEND='z0,kx,ky' (Dec 19): bend the far leg's own copy above z0 (in the near leg's frame, before Mf), like
    # LEG_BEND: the 30 s reference's far knee is bent (thigh near upright under the shorts, shin swinging out), where
    # a straight copy fitted to the shin line puts the thigh on the shin's slant
    _fb = [float(v) for v in os.environ['FARLEG_BEND'].split(',')] if os.environ.get('FARLEG_BEND') else None

    def _fbend(co):
        u = max(co[2] - _fb[0], 0.0)
        d = u * u / 0.08 if u < 0.04 else u - 0.02
        return (co[0] + _fb[1] * d, co[1] + _fb[2] * d, co[2])
    for o in _src:
        _isfoot = o.name in ('Shoe', 'Sole') or o.name.startswith('Lace')
        c = o.copy(); c.name = 'Far' + o.name
        if _fb and o.name in ('Leg', 'LegHair'):
            c.data = o.data.copy(); _mw = o.matrix_world; _mwi = _mw.inverted()
            if o.type == 'MESH':
                for v in c.data.vertices:
                    v.co = _mwi @ Vector(_fbend(_mw @ v.co))
            else:
                _pa = c.data.attributes['position']
                for pt in _pa.data:
                    pt.vector = _mwi @ Vector(_fbend(_mw @ pt.vector))
        c.matrix_world = (Ms if o.name == 'Shorts' else Mfoot if _isfoot else Mf) @ o.matrix_world
        scn.collection.objects.link(c)
    print('FARLEG', [o.name for o in _src])
    # FARLEG_FILL='strength,az_deg,el_deg' (Dec 19): a sun that lights only the far leg's skin and hair (Cycles light
    # linking). The rig's lights are aimed for our own leg; the copied far leg, turned ~50 deg, rendered ~(100,74,60)
    # where the reference's far calf reads ~(170,120,95). az from +X toward +Y, el above the horizon
    if os.environ.get('FARLEG_FILL'):
        _ff = [float(v) for v in os.environ['FARLEG_FILL'].split(',')]
        rc = bpy.data.collections.new('FarLegRecv')
        for _o in scn.objects:
            if _o.name in ('FarLeg', 'FarLegHair'):
                rc.objects.link(_o)
        ld = bpy.data.lights.new('FarFill', 'SUN'); ld.energy = _ff[0]; ld.angle = np.radians(20)
        lo = bpy.data.objects.new('FarFill', ld); scn.collection.objects.link(lo)
        _az, _el = np.radians(_ff[1]), np.radians(_ff[2])
        _dir = Vector((np.cos(_el) * np.cos(_az), np.cos(_el) * np.sin(_az), np.sin(_el)))   # toward the light
        lo.rotation_euler = _dir.to_track_quat('Z', 'Y').to_euler()
        lo.light_linking.receiver_collection = rc
        print('FARLEG_FILL', _ff, [o.name for o in rc.objects])
    _ax, _ay = leg.axis(0.0)
    _pts = {'knee': piv, 'ankle': Vector((float(_ax), float(_ay), 0.0))}
    if _shoe:
        _pts['heel'] = Vector(heel.tolist()); _pts['toe'] = Vector((heel + s_len * fdir).tolist())
    _pp = project(np.array([list(Mf @ v) for v in _pts.values()]))
    print('FARLEG px', ' '.join('%s:%.0f,%.0f' % (k, p[0], p[1]) for k, p in zip(_pts, _pp)))
    _pp = project(np.array([list(v) for v in _pts.values()]))
    print('CAMDUMP', ' '.join('%.6f' % v for v in list(cam.C) + list(cam.f) + list(cam.r) + list(cam.u) + [rig.F_PX]))
    print('NEAR px', ' '.join('%s:%.0f,%.0f' % (k, p[0], p[1]) for k, p in zip(_pts, _pp)))

# PROBE_ATTR='name;x,y;x,y...' (diagnostic): print a leg mesh attribute where the render camera's pixel rays meet the
# skin (nearest vertex), e.g. which 'cutz' a reference row sits at. Use with NORENDER=1
if os.environ.get('PROBE_ATTR'):
    # several attributes in one run: 'fill,gapin,vein;x,y;...' (a missing attribute prints 'none')
    _pa = os.environ['PROBE_ATTR'].split(';'); _ans = _pa[0].split(',')
    _valsd = {}
    for _an in _ans:
        if _an in leg_ob.data.attributes:
            _v = np.zeros(len(leg_ob.data.vertices)); leg_ob.data.attributes[_an].data.foreach_get('value', _v); _valsd[_an] = _v
    _mwi2 = leg_ob.matrix_world.inverted()
    for q in _pa[1:]:
        px, py = (float(v) for v in q.split(','))
        o = Vector(np.asarray(cam.C, float).tolist()); d = Vector((cam.ray_point(px, py, 1.0) - cam.C).tolist()).normalized()
        ok, loc, _, fi = leg_ob.ray_cast(_mwi2 @ o, (_mwi2.to_3x3() @ d).normalized())
        if ok:
            vi = min(leg_ob.data.polygons[fi].vertices, key=lambda k: (leg_ob.data.vertices[k].co - loc).length)
            print('PROBE', px, py, 'loc_mm=%.2f,%.2f,%.2f' % tuple(v * 1e3 for v in loc), ' '.join('%s=%s' % (a, round(float(_valsd[a][vi]), 4) if a in _valsd else 'none') for a in _ans))
        else:
            print('PROBE', px, py, 'miss')

# strip softbox seen only in reflections: the reference's bright band down the lit side (x ~230) is a mirror image of a
# tall light (its skin there reflects the view ray toward rig.STRIP_DIR), not diffuse key light; diffuse key + ambient
# alone explains the rest of the profile
STRIP_E = float(os.environ.get('STRIP_E', 120.0))
if STRIP_E > 0:
    sd = np.asarray(rig.STRIP_DIR, float); sd /= np.linalg.norm(sd)
    la = bpy.data.lights.new('Strip', 'AREA'); la.shape = 'RECTANGLE'
    la.size, la.size_y = rig.STRIP_W, rig.STRIP_L; la.energy = STRIP_E; la.color = (1.0, 0.97, 0.93)
    so = bpy.data.objects.new('Strip', la); scn.collection.objects.link(so)
    c0 = np.array([0.0, 0.0, 0.30]); so.location = Vector((c0 + rig.STRIP_DIST * sd).tolist())
    so.rotation_euler = Vector((-sd).tolist()).to_track_quat('-Z', 'Z').to_euler()   # long side along the leg
    so.visible_diffuse = False; so.visible_transmission = False; so.visible_volume_scatter = False
    so.visible_glossy = True; so.visible_camera = False

# STEEL_NOBOUNCE=1 (diagnostic, Dec 13): the steel stops reflecting light onto other surfaces (still seen and casting)
if os.environ.get('STEEL_NOBOUNCE') == '1':
    for o in scn.objects:
        if o.type == 'MESH' and any(sl.material in (mats['steel'], mats['gold'], mats['brass_dark']) for sl in o.material_slots):
            o.visible_diffuse = False; o.visible_glossy = False; o.visible_transmission = False
    print('STEEL_NOBOUNCE')
# =========================================================== render
rd = scn.render
rd.engine = 'CYCLES'; scn.cycles.device = 'CPU'
scn.cycles.samples = SAMPLES; scn.cycles.use_adaptive_sampling = True; scn.cycles.adaptive_threshold = 0.012
scn.cycles.use_denoising = os.environ.get('DENOISE', '1') != '0'
# pixel filter: Cycles' default 1.5 px Blackman-Harris plus the denoiser left edges ~30% softer than the reference's
scn.cycles.filter_width = float(os.environ.get('FILTER_W', 1.5))
scn.cycles.max_bounces = 10; scn.cycles.caustics_reflective = False; scn.cycles.caustics_refractive = False
rd.resolution_x, rd.resolution_y, rd.resolution_percentage = W_PX, H_PX, RES
if os.environ.get('BORDER'):                       # x0,y0,x1,y1 in reference pixels (1080x1920, y down): crop render
    x0, y0, x1, y1 = (float(v) for v in os.environ['BORDER'].split(','))
    rd.use_border = True; rd.use_crop_to_border = True
    rd.border_min_x, rd.border_max_x = x0 / W_PX, x1 / W_PX
    rd.border_min_y, rd.border_max_y = 1 - y1 / H_PX, 1 - y0 / H_PX
rd.film_transparent = True
rd.image_settings.color_mode = 'RGBA'
scn.view_settings.view_transform = 'Standard'; scn.view_settings.exposure = float(os.environ.get('EXPOSURE', -1.6))
rd.filepath = OUT
if os.environ.get('DEBUG_REFL'):
    # direction probe: the steel becomes a perfect mirror of a world whose colour IS the direction (rgb = d/2 + 0.5,
    # linear, no lights, no grade), so a pixel on the steel reads the world direction reflected there: put a light
    # (or a softbox) in that direction to put a highlight on that spot
    for o in [o for o in scn.objects if o.type == 'LIGHT']:
        bpy.data.objects.remove(o)
    wn = scn.world.node_tree.nodes; wl = scn.world.node_tree.links
    for n in list(wn):
        if n.type != 'OUTPUT_WORLD':
            wn.remove(n)
    tc = wn.new('ShaderNodeTexCoord'); vm = wn.new('ShaderNodeVectorMath'); vm.operation = 'MULTIPLY_ADD'
    vm.inputs[1].default_value = (0.5, 0.5, 0.5); vm.inputs[2].default_value = (0.5, 0.5, 0.5)
    em = wn.new('ShaderNodeBackground')
    wl.new(tc.outputs['Generated'], vm.inputs[0]); wl.new(vm.outputs['Vector'], em.inputs['Color'])
    lp = wn.new('ShaderNodeLightPath'); mxw = wn.new('ShaderNodeMixShader'); blk = wn.new('ShaderNodeBackground')
    blk.inputs['Color'].default_value = (0, 0, 0, 1)                 # only mirror rays see the direction colours
    wl.new(lp.outputs['Is Glossy Ray'], mxw.inputs['Fac']); wl.new(blk.outputs['Background'], mxw.inputs[1])
    wl.new(em.outputs['Background'], mxw.inputs[2])
    wl.new(mxw.outputs['Shader'], [n for n in wn if n.type == 'OUTPUT_WORLD'][0].inputs['Surface'])
    st = mats['steel'].node_tree.nodes['Principled BSDF']
    st.inputs['Base Color'].default_value = (1, 1, 1, 1); st.inputs['Roughness'].default_value = 0.0
    scn.view_settings.view_transform = 'Raw'; scn.view_settings.exposure = 0.0; rd.film_transparent = False
    rd.image_settings.color_depth = '16'
    cd.dof.use_dof = False; scn.cycles.use_denoising = False
if os.environ.get('STEEL_MASK') or os.environ.get('THREAD_MASK'):
    # (THREAD_MASK=1: the same pass for the thread instead, alpha = thread coverage, for post's thread-sharp blur)
    # steel layer pass for post's near-object defocus (the reference's scissors, nearer the camera than the skin, are
    # out of focus: ring A's edges smear 5-8 px, ring B's more): steel and brass emit their camera depth (m, linear,
    # 16-bit), everything else is a holdout, so alpha = steel coverage (occluded by the thread where it passes in front)
    hold = bpy.data.materials.new('MaskHold'); hold.use_nodes = True
    hn = hold.node_tree.nodes; [hn.remove(n) for n in list(hn) if n.type != 'OUTPUT_MATERIAL']
    hh = hn.new('ShaderNodeHoldout'); hold.node_tree.links.new(hh.outputs[0], hn['Material Output'].inputs['Surface'])
    dep = bpy.data.materials.new('MaskDepth'); dep.use_nodes = True
    dn = dep.node_tree.nodes; [dn.remove(n) for n in list(dn) if n.type != 'OUTPUT_MATERIAL']
    cdn = dn.new('ShaderNodeCameraData'); emn = dn.new('ShaderNodeEmission')
    dep.node_tree.links.new(cdn.outputs['View Z Depth'], emn.inputs['Color'])
    dep.node_tree.links.new(emn.outputs[0], dn['Material Output'].inputs['Surface'])
    # STEEL_MASK_GOLD=0 keeps the screw off the defocused steel layer (the reference's screw is crisp)
    steel_mats = {mats['steel'].name} | ({mats['gold'].name} if os.environ.get('STEEL_MASK_GOLD', '1') == '1' else set())
    if os.environ.get('THREAD_MASK'):
        steel_mats = {mats['thread'].name}
    nsteel = 0
    for o in scn.objects:
        if o.type in ('MESH', 'CURVE', 'CURVES') and o.data is not None and hasattr(o.data, 'materials'):
            is_steel = any(m is not None and m.name in steel_mats for m in o.data.materials)
            o.data.materials.clear(); o.data.materials.append(dep if is_steel else hold)
            nsteel += is_steel
    for o in [o for o in scn.objects if o.type == 'LIGHT']:
        bpy.data.objects.remove(o)
    scn.world = bpy.data.worlds.new('MaskWorld')
    scn.view_settings.view_transform = 'Raw'; scn.view_settings.exposure = 0.0
    rd.image_settings.color_depth = '16'; rd.film_transparent = True
    scn.cycles.samples = int(os.environ.get('STEEL_MASK_SPP', 16)); scn.cycles.use_denoising = False
    scn.cycles.max_bounces = 0
    print('STEEL_MASK objects', nsteel)
print('BUILD', round(time.time() - T0, 1))
bpy.context.view_layer.update()
for o in scn.objects:
    if o.type == 'LIGHT':
        print('LIGHT', o.name, 'rot', tuple(round(x, 3) for x in o.rotation_euler), 'dir', np.round(np.array(o.matrix_world.to_3x3() @ Vector((0, 0, -1))), 3), 'E', o.data.energy)
print('KEY travel', np.round(KT_CUT, 3), 'at steel', np.round(KT_STEEL, 3), 'wound normal', np.round(leg.frame_at(0.0, 0.3)[1], 3))
if not SCISSORS:
    for o in sc_root.children_recursive:
        o.hide_render = True; o.hide_viewport = True
    print('SCISSORS hidden', len(sc_root.children_recursive))
if os.environ.get('NORENDER'):
    raise SystemExit
if BLEND:
    bpy.ops.wm.save_as_mainfile(filepath=BLEND)
t = time.time(); bpy.ops.render.render(write_still=True); print('RENDER_SECONDS', round(time.time() - t, 1))
