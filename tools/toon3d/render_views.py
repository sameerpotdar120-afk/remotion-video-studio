"""Render the painted mesh from exactly the drawings' cameras (orthographic, same pixel mapping) for comparison.

blender -b --factory-startup -P render_views.py -- MESHDIR CHAR.json OUT.png [--scale 4] [--views front,side,back,34]
       [--extra 70,20,...] (extra azimuths, carve.py convention)  [--blend MESHDIR/char.blend] [--band 0.08]

Opens MESHDIR/body.blend, puts MESHDIR/albedo.png on it as a flat (emission) texture, and renders each view at
1/scale of the drawing's size with the offsets project.py found (MESHDIR/project.json). Writes one PNG per view
(OUT_<view>.png, RGBA) and OUT.png, a strip of drawing | render pairs.
"""
import sys, os, json, math
import bpy
import numpy as np
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
MD, CHP, OUT = argv[0], argv[1], argv[2]


def opt(n, d):
    return argv[argv.index(n) + 1] if n in argv else d


SCALE = int(opt('--scale', 4))
VIEWS = opt('--views', 'front,side,back,34').split(',')
EXTRA = [e for e in opt('--extra', '').split(',') if e]
CH = json.load(open(CHP))
PJ = json.load(open(os.path.join(MD, 'project.json')))
C = PJ['offsets']
G = CH['ground']
W, H = 2880, 7680
BLEND = opt('--blend', '')
bpy.ops.wm.open_mainfile(filepath=os.path.abspath(BLEND or os.path.join(MD, 'body.blend')))
sc = bpy.context.scene
ob = bpy.data.objects['body']

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vdmat  # noqa: E402
vdmat.BAND = float(opt('--band', vdmat.BAND))
view_material = vdmat.view_material
if BLEND:
    pass
elif '--flat' in argv:
    mat = bpy.data.materials.new('albedo'); mat.use_nodes = True
    nt = mat.node_tree; nt.nodes.clear()
    tx = nt.nodes.new('ShaderNodeTexImage')
    tx.image = bpy.data.images.load(os.path.abspath(os.path.join(MD, 'albedo.png')))
    em = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(tx.outputs[0], em.inputs[0]); nt.links.new(em.outputs[0], o.inputs[0])
else:
    mat = view_material(MD)
if not BLEND:
    ob.data.materials.clear(); ob.data.materials.append(mat)

for o_ in bpy.data.objects:                           # --hide a,b: debug, leave out objects whose name has a or b
    if any(h and h in o_.name for h in opt('--hide', '').split(',')):
        o_.hide_render = True
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 4
sc.cycles.use_denoising = False
sc.cycles.transparent_max_bounces = 64; sc.cycles.max_bounces = 64
sc.view_settings.view_transform = 'Standard'
sc.render.film_transparent = True
sc.render.resolution_x = W // SCALE; sc.render.resolution_y = H // SCALE
sc.render.filter_size = 0.8
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = H / 1000.0
cam.clip_start = 0.01; cam.clip_end = 100
co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co

DEF = {'front': (90.0, C.get('front')), 'side': (0.0, C.get('side')), 'back': (-90.0, C.get('back')),
       '34': (45.0, C.get('34')), '34m': (135.0, C.get('34m')), 'sideM': (180.0, C.get('sideM'))}
shots = [(v,) + DEF[v] for v in VIEWS if DEF[v][1] is not None]
for e in EXTRA:
    shots.append(('az%s' % e, float(e), W / 2))
paths = []
for name, t, c in shots:
    a = math.radians(t)
    d = Vector((math.cos(a), -math.sin(a), 0))       # toward the camera
    r = Vector((math.sin(a), math.cos(a), 0))        # image right
    centre = r * ((W / 2 - c) / 1000.0) + Vector((0, 0, (G - H / 2) / 1000.0))
    co.location = centre + d * 20
    co.rotation_euler = (math.radians(90), 0, math.atan2(d.y, d.x) + math.radians(90))
    p = OUT[:-4] + '_%s.png' % name
    sc.render.filepath = p
    bpy.ops.render.render(write_still=True)
    paths.append((name, p))
print('rendered', [p for _, p in paths])
