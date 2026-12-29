"""WRAITHs Aufzeichnung von 2079: Einzelbilder einer Überwachungskamera. Nimmt arbeiter.blend, färbt um und stellt ihn vor die Kamera.
Aufruf: blender -b --factory-startup --python-exit-code 1 -P blender/aufnahme.py
Schreibt inhalt/js/bv-aufnahme.js mit BV_FILMBILD (Name -> JPEG). Namen: Haltung + 0 (normales Licht) oder 1 (Warnlicht)"""
import bpy,base64,json,tempfile
from math import radians as g
from pathlib import Path
from mathutils import Matrix as M,Vector as V
root=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(root/'arbeiter.blend'))
s=bpy.context.scene;G={o['joint']:o for o in s.objects if 'joint' in o};O={k:o.location.copy() for k,o in G.items()}
D=lambda x=0,y=0,z=0:M.Rotation(g(z),4,'Z')@M.Rotation(g(y),4,'Y')@M.Rotation(g(x),4,'X')
farbe={'Jackenstoff':'1b2126','Gurt':'0e1114','Sattelleder':'15181b','Schiefer':'14181c','Teint':'a88470','Lid':'94705c','Ohr':'a87f68','Frisur':'1a1512','Messing':'5a6066','Keder':'0e1114','Naht':'0e1114'}
for m in bpy.data.materials:
    m.use_nodes=True;n=m.node_tree.nodes;n.clear();f=farbe.get(m.name.split('.')[0]);c=tuple((int(f[i:i+2],16)/255)**2.2 for i in(0,2,4))+(1,) if f else tuple(m.diffuse_color)
    b=n.new('ShaderNodeBsdfPrincipled');b.inputs['Base Color'].default_value=c;b.inputs['Roughness'].default_value=.62;m.node_tree.links.new(b.outputs[0],n.new('ShaderNodeOutputMaterial').inputs[0])
def stoff(name,c,glut=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=c+(1,);b.inputs['Roughness'].default_value=.7
    if glut:b.inputs['Emission Color'].default_value=c+(1,);b.inputs['Emission Strength'].default_value=glut
    return m
def kasten(x0,x1,y0,y1,z0,z1,m,eltern=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));o=bpy.context.object;o.scale=(x1-x0,y1-y0,z1-z0);o.data.materials.append(m)
    if eltern:bpy.context.view_layer.update();w=o.matrix_world.copy();o.parent=eltern;o.matrix_world=w
    return o
blut=stoff('Blut',(.035,.002,.002));beton=stoff('Beton',(.13,.14,.14));stahl=stoff('Stahl',(.05,.06,.07));hell=stoff('Schirm',(.35,.8,.85),2.2)
# Platzwunde an der Schläfe und Blut am Oberarm
def fleck(ziel,ort,r,eltern):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=14,ring_count=8,radius=1,location=ort);o=bpy.context.object;o.scale=r;o.data.materials.append(blut);bpy.context.view_layer.update();w=o.matrix_world.copy();o.parent=eltern;o.matrix_world=w
kopf=G[1]
def treffer(x,z):
    # Oberfläche des Kopfes an (x, z), von vorn gesehen
    best=None;bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();h=s.ray_cast(dg,V((x,6,z)),V((0,-1,0)));return h[1] if h[0] else None
for x,z,r in((.27,8.42,(.11,.03,.07)),(.3,8.28,(.035,.025,.15)),(.36,8.06,(.028,.025,.15)),(.38,7.8,(.024,.025,.16)),(.34,7.52,(.022,.025,.13))):
    p=treffer(x,z)
    if p:fleck(None,p,r,kopf)
p=treffer(1.25,5.9)
if p:fleck(None,p,(.13,.05,.26),G[7])
# Kahl geschoren, wie vor dem Einfrieren
for o in list(kopf.children):
    if o.data and o.data.materials and o.data.materials[0].name.startswith('Frisur'):bpy.data.objects.remove(o)
# Raum: Wand mit Rohren, Tür links hinter ihm, Terminal vorn unten
kasten(-14,14,-9.4,-9,-2,16,beton);kasten(-14,14,-9,14,-.3,0,stahl)
for x in(-6,-5.2,6.4):kasten(x,x+.45,-9,-8.5,0,16,stahl)
kasten(3.2,7.2,-9,-8.7,0,9.5,stahl);kasten(-3.4,3.4,2.4,4.6,0,3.5,stahl);kasten(-2.4,2.4,3.0,3.1,3.5,3.9,hell)
def licht(art,ort,e,c,gr=1,ziel=(0,0,6.6)):
    d=bpy.data.lights.new('l',art);d.energy=e;d.color=c;o=bpy.data.objects.new('l',d);s.collection.objects.link(o);o.location=ort;o.rotation_euler=(V(ziel)-V(ort)).to_track_quat('-Z','Y').to_euler()
    if art=='AREA':d.size=gr
    return d
licht('AREA',(-4,5,12),620,(.75,.9,1),2);licht('AREA',(0,3.2,3.6),160,(.4,.85,.95),1.6);rueck=licht('AREA',(5,-6,11),420,(.6,.75,1),2);rot=licht('AREA',(6,2,10),0,(1,.05,.02),1.5)
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.02,.03,.04,1)
k=bpy.data.objects.new('kam',bpy.data.cameras.new('kam'));s.collection.objects.link(k);s.camera=k;k.location=(-1.3,8.6,8.7);k.data.lens=50;k.rotation_euler=(V((.1,0,6.75))-k.location).to_track_quat('-Z','Y').to_euler()
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=36;s.cycles.use_denoising=True;s.render.threads_mode='FIXED';s.render.threads=6
s.render.resolution_x=512;s.render.resolution_y=288;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=74;s.view_settings.view_transform='Standard'
mund=[o for o in kopf.children if o.data and o.data.materials and o.data.materials[0].name.split('.')[0] in('Lippe','Mund')]
mb={o:o.matrix_local.copy() for o in mund};mz=sum((sum((o.matrix_local@v.co).z for v in o.data.vertices)/len(o.data.vertices) for o in mund),0)/max(1,len(mund))
def stell(hx,hz,hy=0,offen=0,rx=0,rz=0):
    # Rumpf leicht gebeugt und auf eine Seite gestützt, Kopf dreht sich eigenständig
    R=M.Translation(O[0])@D(x=-6+rx,z=rz,y=2)@M.Translation(-O[0])
    for j,o in G.items():
        l={1:D(x=hx,z=hz,y=hy),2:D(x=34,y=-8),3:D(x=62,z=18),7:D(x=26,y=12),8:D(x=78,z=-52)}.get(j,M())
        if j in(3,8):e=2 if j==3 else 7;W=R@M.Translation(O[e])@({2:D(x=34,y=-8),7:D(x=26,y=12)}[e])@M.Translation(O[j]-O[e])@l
        else:W=R@M.Translation(O[j])@l
        o.matrix_world=W if j in(0,1,2,3,7,8) else M.Translation(O[j])
    for o in mund:o.matrix_local=M.Translation((0,0,mz))@M.Diagonal((1,1,1+offen,1))@M.Translation((0,0,-mz))@mb[o]
H={'unten':(-24,10),'hoch1':(-13,9),'hoch2':(-2,8),'kam':(8,8),'kam_a':(8,8,0,1.3),'kam_b':(7,9,1,.6),'tuer1':(5,-14),'tuer2':(3,-38,0,0,0,-6),'tuer3':(3,-58,0,0,0,-10),'leid':(1,8,4),'leid_a':(1,8,4,.8)}
aus={}
with tempfile.TemporaryDirectory() as t:
    for n,a in H.items():
        stell(*a)
        for r in(0,1):
            rot.energy=900*r;s.render.filepath=t+'/b.jpg';bpy.ops.render.render(write_still=True);aus[n+str(r)]=base64.b64encode(Path(s.render.filepath).read_bytes()).decode()
(root.parent/'inhalt/js/bv-aufnahme.js').write_text('// Erzeugt von blender/aufnahme.py\nconst BV_FILMBILD='+json.dumps(aus)+';\n',encoding='utf8')
print('FERTIG',len(aus),sum(map(len,aus.values())))
