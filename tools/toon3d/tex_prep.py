"""Clean the part mesh, unwrap it and bake each texel's 3D position and normal (for projecting the art onto it).

blender -b --factory-startup -P tex_prep.py -- body.ply OUTDIR [--res 4096] [--faces 250000] [--remesh 6]

World units stay the views' pixels (scaled 1/1000 inside Blender: 1 m = 1000 px). Writes OUTDIR/body.blend (object
"body", UV map "UVMap") and OUTDIR/texel_pos.npy, texel_nrm.npy (res x res x 3, image row 0 = top, NaN = no texel).
"""
import sys, os
import bpy, bmesh
import numpy as np

argv = sys.argv[sys.argv.index('--') + 1:]
src, out = argv[0], argv[1]


def opt(n, d):
    return argv[argv.index(n) + 1] if n in argv else d


RES = int(opt('--res', 4096))
FACES = int(opt('--faces', 250000))
REMESH = float(opt('--remesh', 0))
os.makedirs(out, exist_ok=True)

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
bpy.ops.wm.ply_import(filepath=src)
ob = bpy.context.selected_objects[0]
print('imported', len(ob.data.polygons), tuple(ob.dimensions))
ob.name = 'body'
ob.scale = (0.001,) * 3
bpy.context.view_layer.objects.active = ob
bpy.ops.object.transform_apply(scale=True)

# even triangles (marching cubes slivers project badly), then a light smooth and a decimate
if REMESH > 0:     # Blender's voxel remesh came out ~4x coarser than asked here (40k faces at 6 px): off by default
    rm = ob.modifiers.new('rm', 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = REMESH / 1000; rm.use_smooth_shade = True
    bpy.ops.object.modifier_apply(modifier='rm')
print('after remesh', len(ob.data.polygons), tuple(ob.dimensions))
sm = ob.modifiers.new('sm', 'CORRECTIVE_SMOOTH'); sm.iterations = 6; sm.use_only_smooth = True
bpy.ops.object.modifier_apply(modifier='sm')
n = len(ob.data.polygons)
if n > FACES:
    dc = ob.modifiers.new('dc', 'DECIMATE'); dc.ratio = FACES / n
    bpy.ops.object.modifier_apply(modifier='dc')
bpy.ops.object.shade_smooth()
print('faces', len(ob.data.polygons))

bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
# angle limit 0.7 rad: at 1.15 islands curled over themselves and 6413 faces shared texels with faces elsewhere (the
# chin's underside painted ink specks onto the cheek); 0.7 leaves none. Checked below.
bpy.ops.uv.smart_project(angle_limit=0.7, island_margin=0.003, area_weight=1.0, scale_to_bounds=True)
bpy.context.scene.tool_settings.use_uv_select_sync = True
bpy.ops.mesh.select_all(action='DESELECT')
bpy.ops.uv.select_overlap()
bpy.ops.object.mode_set(mode='OBJECT')
print('uv overlap faces', sum(p.select for p in ob.data.polygons))

# bake position and normal through an emission shader
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = 1
sc.render.bake.margin = 0
mat = bpy.data.materials.new('bake'); mat.use_nodes = True
nt = mat.node_tree; nt.nodes.clear()
geo = nt.nodes.new('ShaderNodeNewGeometry')
em = nt.nodes.new('ShaderNodeEmission')
outn = nt.nodes.new('ShaderNodeOutputMaterial')
nt.links.new(em.outputs[0], outn.inputs[0])
tex = nt.nodes.new('ShaderNodeTexImage')
ob.data.materials.clear(); ob.data.materials.append(mat)


def bake(sock, name):
    img = bpy.data.images.new(name, RES, RES, alpha=True, float_buffer=True)
    img.colorspace_settings.name = 'Non-Color'
    img.generated_color = (0, 0, 0, 0)
    tex.image = img
    nt.nodes.active = tex
    for l in list(nt.links):
        if l.to_node == em:
            nt.links.remove(l)
    nt.links.new(geo.outputs[sock], em.inputs[0])
    bpy.ops.object.bake(type='EMIT')
    a = np.empty(RES * RES * 4, np.float32)
    img.pixels.foreach_get(a)
    a = a.reshape(RES, RES, 4)[::-1]
    rgb = a[:, :, :3].copy()
    rgb[a[:, :, 3] < 0.5] = np.nan
    return rgb


# alpha marks texels inside UV islands: bake once more with a white emission is not needed, bake writes alpha 1
pos = bake('Position', 'pos') * 1000.0       # back to view px
nrm = bake('Normal', 'nrm')
np.save(os.path.join(out, 'texel_pos.npy'), pos.astype(np.float32))
np.save(os.path.join(out, 'texel_nrm.npy'), nrm.astype(np.float32))
ob.data.materials.clear()
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(os.path.join(out, 'body.blend')))
print('texels', int((~np.isnan(pos[:, :, 0])).sum()))
