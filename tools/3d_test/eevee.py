import bpy, sys, time
argv = sys.argv[sys.argv.index('--') + 1:]
s = bpy.context.scene
s.render.engine = 'BLENDER_EEVEE'
e = s.eevee
for k, v in (('taa_render_samples', int(argv[1])), ('use_shadows', True), ('use_raytracing', True)):
    try: setattr(e, k, v)
    except Exception as ex: print('skip', k, ex)
s.render.filepath = argv[0]
t = time.time(); bpy.ops.render.render(write_still=True); print('RENDER_SECONDS', round(time.time() - t, 1))
