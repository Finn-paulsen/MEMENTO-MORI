import bpy,struct,base64,json
from pathlib import Path
from mathutils import Vector
root=Path(__file__).resolve().parent
groups=sorted([o for o in bpy.context.scene.objects if 'joint' in o],key=lambda o:o['joint'])
assert [o['joint'] for o in groups]==list(range(len(groups)))
role=bpy.context.scene.get('typ','riedel')
tags={'Stahl':1,'Messing':1,'Rauchglas':2,'Teint':3,'Blick':4,'Iris':5,'Braue':6,'Lippe':7,'Jackenstoff':8,'Frisur':9,'Ohr':10,'Mund':11,'Lid':12,'Glut':13,'Platte1':14,'Platte2':15,'Platte3':16,'Lack':17,
 # Fahrzeuge, gezeichnet von spiel/auto.js
 'Wagenlack':19,'Autolack':20,'Autoglas':21,'Scheinwerfer':22,'Bremslicht':23,'Blinker':24,'Rueckfahrlicht':25,'Tacho':26,'Reifen':27,'Ladeholz':28,'Chrom':29,'Kunststoff':30,'Polster':31,
 # Flugzeug und Flughafen, gezeichnet von spiel/haut.js
 'Flughaut':32,'Fluglack':33,'Flugkabine':34,'Teppich':35,'Leuchte':36,'Bildschirm':37,'Triebwerk':38,'Flugglas':39}
# Zusatz nach dem Punkt trennt Farben derselben Klasse, zum Beispiel Lack.gelb
# Indexed 20-byte vertices: float position, signed normal, joint, RGB, surface.
def game(v):return (v.x,v.z,-v.y)
data=bytearray();indices=[];seen={}
dg=bpy.context.evaluated_depsgraph_get()
for i,g in enumerate(groups):
    for ob in g.children:
        if ob.type!="MESH": continue
        ev=ob.evaluated_get(dg);mesh=ev.to_mesh();mesh.calc_loop_triangles()
        transform=ob.matrix_local
        normal=transform.to_3x3().inverted().transposed()
        m=ob.data.materials[0]
        rgb=[round(v*255) for v in m.diffuse_color[:3]]
        surf=tags.get(m.name.split('.')[0],0)
        for tri in mesh.loop_triangles:
            for k in tri.loops:
                v=mesh.vertices[mesh.loops[k].vertex_index]
                norm=game((normal @ mesh.corner_normals[k].vector).normalized())
                key=struct.pack('<3f3b5B',*game(transform @ v.co),*[round(n*127) for n in norm],i,*rgb,surf)
                if key not in seen:seen[key]=len(seen);data.extend(key)
                indices.append(seen[key])
        ev.to_mesh_clear()
if len(seen)>=65536 or bpy.context.scene.get('zaehlen'):
    n={}
    for g in groups:
        for ob in g.children:
            k=(g.name,ob.data.materials[0].name);n[k]=n.get(k,0)+len(ob.evaluated_get(dg).to_mesh().loop_triangles or ob.evaluated_get(dg).to_mesh().loops)
    for k,v in sorted(n.items(),key=lambda a:-a[1])[:25]:print(k,v)
print('Punkte',len(seen))
assert len(seen)<65536
data.extend(struct.pack('<%dH'%len(indices),*indices))
import sys;sys.path.insert(0,str(root))
from packen import schreibe
schreibe(root.parent/'inhalt/js'/(role+'-mesh.js'),role.upper(),bytes(data),len(seen),len(indices))

print('Mesh:',len(seen),'vertices',len(indices)//3,'triangles')
