"""Verfeinert Thorns vorhandenes Charaktermodell mit Fasen und gewichteten Normalen.

Aufruf:
  blender -b blender/krahl.blend --python-exit-code 1 -P blender/krahl-detail.py
"""
import bpy
from pathlib import Path

root = Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(root / 'krahl.blend'))

hard_prefixes = ('Budapester', 'Gummi', 'Messing', 'Krawatte', 'Mantelstoff', 'Nadelstreif')
for obj in bpy.context.scene.objects:
    if obj.type != 'MESH':
        continue
    if obj.name.startswith(hard_prefixes):
        bevel = obj.modifiers.new('Kantenfase', 'BEVEL')
        bevel.width = 0.018
        bevel.segments = 2
        bevel.limit_method = 'ANGLE'
        bevel.angle_limit = 0.55
        bevel.affect = 'EDGES'
    normal = obj.modifiers.new('Gewichtete Kanten', 'WEIGHTED_NORMAL')
    normal.keep_sharp = True
    normal.weight = 35

bpy.ops.wm.save_as_mainfile(filepath=str(root / 'krahl.blend'))
print('Thorn-Modell verfeinert')
