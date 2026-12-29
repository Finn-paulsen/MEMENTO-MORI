"""SABLE: der tote Wachmann in der Kapsel, die auf keinem Plan steht. Nimmt Werkschutz.blend, setzt ihn hin und färbt die Uniform um.
Aufruf: blender -b --factory-startup --python-exit-code 1 -P blender/sable.py
Schreibt blender/sable.blend und inhalt/js/sable-mesh.js. Maße wie blender/kapsel.blend, vorn ist -z."""
import bpy
from math import radians as g
from pathlib import Path
from mathutils import Matrix as M
root=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(root/'Werkschutz.blend'))
C=M(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)));Ci=C.inverted()
T=lambda x,y,z:M.Translation((x,y,z))
def D(x=0,y=0,z=0):return M.Rotation(g(z),4,'Z')@M.Rotation(g(y),4,'Y')@M.Rotation(g(x),4,'X')
G=sorted([o for o in bpy.context.scene.objects if 'joint' in o],key=lambda o:o['joint'])
O=[Ci@o.location for o in G];K={}
def setz(i,vater,d):
    # Lage des Gelenks über das Elternteil weiterreichen
    K[i]=T(*O[i])@d if vater is None else K[vater]@T(*(O[i]-O[vater]))@d
# Rücken an der Wand der Kapsel, Kinn auf der Brust, eine Hand im Schoß
K[0]=T(.1,1.55,.35)@D(x=9,z=4)
setz(1,0,D(x=-34,y=14,z=9))
setz(2,0,D(x=16,z=-7));setz(3,2,D(x=52,z=10));setz(7,0,D(x=4,z=9));setz(8,7,D(x=22,z=6))
setz(4,0,D(x=112,z=-8));setz(5,4,D(x=-96));setz(6,5,D(x=-6))
setz(9,0,D(x=74,z=11));setz(10,9,D(x=-38,z=2));setz(11,10,D(x=22,y=-18))
teile=[(o.children[:],K[o['joint']]) for o in G]
wurzel=bpy.data.objects.new('Teil',None);bpy.context.collection.objects.link(wurzel);wurzel['joint']=0
for kinder,k in teile:
    for o in kinder:l=C@k@Ci@o.matrix_local.copy();o.parent=wurzel;o.matrix_parent_inverse=M();o.matrix_basis=l
for o in G:bpy.data.objects.remove(o)
# Alte Sicherheitsuniform statt Feldgrau
for n,f in {'Feldgrau':'26303a','Naht':'171d24','Schiefer':'1f252c','Segeltuch':'3a4048','Signal':'c9d2d2','Sattelleder':'2a2320','Haut':'8f8d8a'}.items():
    for m in bpy.data.materials:
        if m.name.split('.')[0]==n:m.diffuse_color=tuple((int(f[i:i+2],16)/255)**2.2 for i in(0,2,4))+(1,)
bpy.context.scene['typ']='sable'
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(root/'sable.blend'))
exec(compile((root/'export.py').read_text(encoding='utf8'),'export.py','exec'))
