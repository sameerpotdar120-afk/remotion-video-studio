"""Render a mesh (or a .blend's visible objects) from several directions for a quick shape check (Workbench).

blender -b --factory-startup -P look.py -- IN.ply|IN.blend OUT.png [--angles 90,45,0,-45,-90,180] [--res 600]
       [--textured 1]
Angles are the azimuth t of the camera in degrees, measured like carve.py's 3/4 view: t = 90 front, 0 his left side,
45 the sheet's 3/4, -90 back... (camera along (cos t, -sin t)). Orthographic, framed on the whole body.
"""
import sys, math, os
import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
src, out = argv[0], argv[1]


def opt(n, d):
    return argv[argv.index(n) + 1] if n in argv else d


angles = [float(a) for a in opt('--angles', '90,45,0,-45,135,180').split(',')]
RES = int(opt('--res', 600))
TEX = opt('--textured', '0') == '1'

if src.endswith('.blend'):
    bpy.ops.wm.open_mainfile(filepath=src)
    obs = [o for o in bpy.context.scene.objects if o.type == 'MESH' and not o.hide_render]
else:
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    bpy.ops.wm.ply_import(filepath=src)
    obs = [bpy.context.selected_objects[0]]
    for o in obs:
        for p in o.data.polygons:
            p.use_smooth = True

sc = bpy.context.scene
lo = Vector((1e9,) * 3); hi = Vector((-1e9,) * 3)
for o in obs:
    for c in o.bound_box:
        w = o.matrix_world @ Vector(c)
        lo = Vector(map(min, lo, w)); hi = Vector(map(max, hi, w))
ctr = (lo + hi) / 2
H = (hi.z - lo.z) * 1.04

sc.render.engine = 'BLENDER_WORKBENCH'
sh = sc.display.shading
sh.light = 'STUDIO'
sh.color_type = 'TEXTURE' if TEX else 'SINGLE'
if TEX:
    sh.light = 'FLAT'
sh.single_color = (0.8, 0.78, 0.75)
sh.show_cavity = not TEX
sh.cavity_type = 'BOTH'
sc.render.resolution_x = int(RES * 0.5)
sc.render.resolution_y = RES
sc.render.film_transparent = False
sc.world = sc.world or bpy.data.worlds.new('w')
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = H
cam.clip_start = H * 0.01; cam.clip_end = H * 10
co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
tiles = []
for i, t in enumerate(angles):
    a = math.radians(t)
    d = Vector((math.cos(a), -math.sin(a), 0))
    co.location = ctr + d * (H * 3)
    co.rotation_euler = (math.radians(90), 0, math.atan2(d.y, d.x) + math.radians(90))
    p = out[:-4] + '_%d.png' % i
    sc.render.filepath = p
    bpy.ops.render.render(write_still=True)
    tiles.append(p)
# montage
import numpy as np
imgs = []
for p in tiles:
    im = bpy.data.images.load(p)
    a = np.array(im.pixels[:]).reshape(im.size[1], im.size[0], 4)[::-1]
    imgs.append(a)
    os.remove(p)
m = np.concatenate(imgs, 1)
img = bpy.data.images.new('m', m.shape[1], m.shape[0], alpha=True)
img.pixels[:] = m[::-1].ravel()
img.filepath_raw = out; img.file_format = 'PNG'; img.save()
print('wrote', out)
