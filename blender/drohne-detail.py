"""Verfeinert die Kanten der Wachdrohne und speichert blender/drohne.blend neu.

Aufruf:
  blender -b blender/drohne.blend --python-exit-code 1 -P blender/drohne-detail.py
"""
import bpy
from pathlib import Path

root = Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(root / 'drohne.blend'))

joint = next(o for o in bpy.context.scene.objects if o.get('joint') == 0)
for obj in list(joint.children):
    if obj.type != 'MESH':
        continue
    bevel = obj.modifiers.new('Kantenfase', 'BEVEL')
    bevel.width = 0.035
    bevel.segments = 2
    bevel.limit_method = 'ANGLE'
    bevel.angle_limit = 0.5
    bevel.affect = 'EDGES'
    normal = obj.modifiers.new('Gewichtete Kanten', 'WEIGHTED_NORMAL')
    normal.keep_sharp = True
    normal.weight = 30

bpy.ops.wm.save_as_mainfile(filepath=str(root / 'drohne.blend'))
print('Drohnenmodell verfeinert')
