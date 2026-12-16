"""Turnaround check: render the built character from several yaw angles (rotating the whole figure about its
vertical axis), to see that it is a real 3D figure and how it holds up off the drawing's view.

blender -b char.blend -P tools/hitler3d/turn.py -- out_prefix [angles=-60,-30,0,30,60,90,180] [scale=0.5]
"""
import math
import os
import sys

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hlib  # noqa: E402

argv = sys.argv[sys.argv.index('--') + 1:]
out = argv[0]
angles = [float(a) for a in (argv[1] if len(argv) > 1 else '-60,-30,0,30,60,90,180').split(',')]
scale = float(argv[2]) if len(argv) > 2 else 0.5
piv = Vector((hlib.X(520), 0.0, 0.0))
root = bpy.data.objects.new('TURN_ROOT', None)
bpy.context.scene.collection.objects.link(root)
root.location = piv
for o in bpy.data.objects:
    if o.parent is None and o.type in ('MESH',) and o.name != 'TURN_ROOT':
        mw = o.matrix_world.copy()
        o.parent = root
        o.matrix_parent_inverse = root.matrix_world.inverted()
for a in angles:
    root.rotation_euler = (0, 0, math.radians(a))
    bpy.context.view_layer.update()
    hlib.render(os.path.abspath('%s_%+04d.png' % (out, int(a))), scale=scale)
