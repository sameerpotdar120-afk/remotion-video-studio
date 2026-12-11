"""Bake the leg's procedural skin to 4K textures, swap in a plain textured material, export GLB + hair JSON."""
import bpy, sys, time, json
import numpy as np
argv = sys.argv[sys.argv.index('--') + 1:]
OUTDIR, RES = argv[0], int(argv[1])
s = bpy.context.scene
s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 1
leg = bpy.data.objects['Leg']; mat = leg.active_material
N, L = mat.node_tree.nodes, mat.node_tree.links
for o in s.objects: o.select_set(False)
leg.select_set(True); bpy.context.view_layer.objects.active = leg

def bake(kind, name, colorspace, **kw):
    img = bpy.data.images.new(name, RES, RES, alpha=False, float_buffer=False)
    img.colorspace_settings.name = colorspace
    tn = N.new('ShaderNodeTexImage'); tn.image = img
    for n in N: n.select = False
    tn.select = True; N.active = tn
    t = time.time(); bpy.ops.object.bake(type=kind, margin=8, **kw); print('BAKE', kind, round(time.time() - t, 1))
    img.filepath_raw = f'{OUTDIR}/{name}.png'; img.file_format = 'PNG'; img.save()
    N.remove(tn)
    return img

alb = bake('DIFFUSE', 'leg_albedo', 'sRGB', pass_filter={'COLOR'})
nrm = bake('NORMAL', 'leg_normal', 'Non-Color', normal_space='TANGENT')
rgh = bake('ROUGHNESS', 'leg_rough', 'Non-Color')

# replace the procedural material by a plain textured Principled (what glTF can carry)
m = bpy.data.materials.new('SkinBaked'); nt = m.node_tree; Nn, Ln = nt.nodes, nt.links
b = Nn['Principled BSDF']
def tex(img):
    t = Nn.new('ShaderNodeTexImage'); t.image = img; return t
Ln.new(tex(alb).outputs['Color'], b.inputs['Base Color'])
nm = Nn.new('ShaderNodeNormalMap'); Ln.new(tex(nrm).outputs['Color'], nm.inputs['Color']); Ln.new(nm.outputs['Normal'], b.inputs['Normal'])
Ln.new(tex(rgh).outputs['Color'], b.inputs['Roughness'])
leg.data.materials.clear(); leg.data.materials.append(m)

# hair as polylines for three.js
hair = bpy.data.objects['LegHair'].data
P = np.zeros(len(hair.points) * 3, np.float32); hair.position_data.foreach_get('vector', P)
json.dump({'n': len(hair.curves), 'per': 4, 'p': np.round(P, 6).tolist()}, open(f'{OUTDIR}/hair.json', 'w'))

# curves -> meshes so glTF keeps them; then export
for o in s.objects: o.select_set(False)
for o in s.objects:
    if o.type == 'CURVE':
        o.select_set(True); bpy.context.view_layer.objects.active = o
bpy.ops.object.convert(target='MESH')
for o in s.objects: o.select_set(o.type in ('MESH', 'EMPTY', 'CAMERA'))
bpy.ops.export_scene.gltf(filepath=f'{OUTDIR}/scene.glb', export_format='GLB', use_selection=True,
                          export_apply=True, export_cameras=True, export_yup=True, export_image_format='NONE')
cam = s.camera
json.dump({'lens': cam.data.lens, 'sensor_h': cam.data.sensor_height, 'focus': cam.data.dof.focus_distance,
           'fstop': cam.data.dof.aperture_fstop}, open(f'{OUTDIR}/cam.json', 'w'))
print('DONE')
