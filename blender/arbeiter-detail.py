"""Verfeinert den generischen Bewohnermesh für Ilse, ohne ihre Gelenke zu verändern.

Aufruf:
  blender -b blender/arbeiter.blend --python-exit-code 1 -P blender/arbeiter-detail.py
"""
import bpy
from pathlib import Path

root = Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(root / 'arbeiter.blend'))

for obj in bpy.context.scene.objects:
    if obj.type != 'MESH':
        continue
    normal = obj.modifiers.new('Gewichtete Kanten', 'WEIGHTED_NORMAL')
    normal.keep_sharp = True
    normal.weight = 32
    if obj.name.startswith(('Jackenstoff', 'Keder', 'Wolle', 'Frisur')):
        bevel = obj.modifiers.new('Kantenfase', 'BEVEL')
        bevel.width = 0.012
        bevel.segments = 2
        bevel.limit_method = 'ANGLE'
        bevel.angle_limit = 0.65
        bevel.affect = 'EDGES'

bpy.ops.wm.save_as_mainfile(filepath=str(root / 'arbeiter.blend'))
print('Bewohnermodell verfeinert')
