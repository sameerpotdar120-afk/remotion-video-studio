"""Turnaround of the built character: renders views around Z (orthographic) into one strip.
blender -b out/saddam/s1.blend -P tools/saddam3d/turn.py -- out.png [z_min_py z_max_py] [angles]"""
import math, sys, os
import bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
argv = sys.argv[sys.argv.index('--') + 1:]
out = argv[0]
y0, y1 = (float(argv[1]), float(argv[2])) if len(argv) > 2 else (20.0, 380.0)
angles = [float(a) for a in argv[3].split(',')] if len(argv) > 3 else [0, 35, 90, 180, 270]
sc = bpy.context.scene
cam = bpy.data.cameras.new('turn'); cam.type = 'ORTHO'
h = (y1 - y0) * lib.S
cam.ortho_scale = h
co = bpy.data.objects.new('turn', cam); sc.collection.objects.link(co); sc.camera = co
px = int(h / lib.S * 2)
sc.render.resolution_x = px; sc.render.resolution_y = px; sc.render.use_border = False
zc = lib.Z((y0 + y1) / 2)
tmp = []
for i, a in enumerate(angles):
    r = math.radians(a)
    co.location = (math.sin(r) * 5, -math.cos(r) * 5, zc)
    co.rotation_euler = (math.radians(90), 0, r)
    p = out + '_%d.png' % i
    sc.render.filepath = p
    bpy.ops.render.render(write_still=True)
    tmp.append(p)
