import bpy, sys, time
argv = sys.argv[sys.argv.index('--') + 1:]
s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 16
leg = bpy.data.objects['Leg']; N = leg.active_material.node_tree.nodes
for o in s.objects: o.select_set(False)
leg.select_set(True); bpy.context.view_layer.objects.active = leg
img = bpy.data.images.new('leg_ao', 2048, 2048); img.colorspace_settings.name = 'Non-Color'
tn = N.new('ShaderNodeTexImage'); tn.image = img; N.active = tn
s.world.light_settings.distance = 0.01
t = time.time(); bpy.ops.object.bake(type='AO', margin=8); print('BAKE AO', round(time.time() - t, 1))
img.filepath_raw = argv[0]; img.file_format = 'PNG'; img.save()
