"""Blender 4.5: Riedel Werkschutz. In Spielkoordinaten modelliert, Y hoch, -Z Blick."""
import bpy, math, struct, base64, json
from pathlib import Path
from math import sin,cos,pi
from mathutils import Vector
root=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
mats={}
def mat(name,code):
    m=bpy.data.materials.new(name)
    m.diffuse_color=tuple((int(code[i:i+2],16)/255)**2.2 for i in [0,2,4])+(1,)
    mats[name]=m
    return m
coat=mat('Feldgrau','545949');fold=mat('Naht','363d35');pants=mat('Schiefer','41454a')
rub=mat('Gummi','232327');hide=mat('Sattelleder','53392b');brass=mat('Messing','bd9254')
strap=mat('Gurt','363026');canvas=mat('Segeltuch','70694e');steel=mat('Stahl','454e52')
orange=mat('Signal','d47828');ivory=mat('Reflex','d7c791');lens=mat('Rauchglas','24343b')
skin=mat('Haut','b67d60');shade=mat('Schatten','875740');black=mat('Fuge','131616')
# Separate Gelenkgruppen, im Editor in neutraler Haltung.
orig=[(0,3.78,0),(0,6.91,-.26)]
for s in [-1,1]:
    orig.extend([(s*1.1,6.4,-.14),(s*1.16,4.96,-.14),(s*.4,3.68,0),(s*.42,1.96,0),(s*.46,.34,0)])
groups=[]
def xyz(p):return (p[0],-p[2],p[1])
for i,o in enumerate(orig):
    obj=bpy.data.objects.new(['Jacke','Kopf'][i] if i<2 else ['Oberarm','Unterarm','Oberschenkel','Wade','Stiefel'][(i-2)%5]+('.L' if i<7 else '.R'),None)
    bpy.context.collection.objects.link(obj);obj.location=xyz(o);obj.empty_display_size=.12;obj['joint']=i;groups.append(obj)
def add(b,m,vs,fs,smooth=True):
    mesh=bpy.data.meshes.new(m.name);mesh.from_pydata([xyz(v) for v in vs],[],fs);mesh.update()
    ob=bpy.data.objects.new(m.name,mesh);bpy.context.collection.objects.link(ob);ob.parent=groups[b];mesh.materials.append(m)
    for f in mesh.polygons:f.use_smooth=smooth
    return ob
def rings(b,m,rows,n=16,x=0,z=0):
    v=[];f=[]
    for j,(y,w,d,*off) in enumerate(rows):
        for i in range(n):
            a=2*pi*i/n
            v.append((x+w*cos(a),y,z+d*sin(a)+(off[0] if off else 0)))
            if j:
                k=(j-1)*n+i;l=(j-1)*n+(i+1)%n
                f.append((k,k+n,l+n,l))
    f.extend([tuple(range(n)),tuple(reversed(range(len(v)-n,len(v))))])
    ob=add(b,m,v,f);ob.data.polygons[-1].use_smooth=False;ob.data.polygons[-2].use_smooth=False
def glied(b,m,rows,n=22):
    # Ärmel und Hosenbeine: gewölbte Enden statt offener Schnitte, Zwischenringe für weiches Beugen im Spiel
    rows=sorted(rows)
    y,w,d=rows[0];unten=[(y-.115,w*.09,d*.09),(y-.092,w*.5,d*.5),(y-.05,w*.83,d*.83)]
    y,w,d=rows[-1];oben=[(y+.05,w*.83,d*.83),(y+.092,w*.5,d*.5),(y+.115,w*.09,d*.09)]
    rows=unten+rows+oben;fein=[]
    for i in range(len(rows)-1):
        p=[rows[max(0,min(len(rows)-1,i+k))] for k in (-1,0,1,2)];N=max(1,round((p[2][0]-p[1][0])/.09))
        for j in range(N):
            t=j/N;y=p[1][0]+(p[2][0]-p[1][0])*t
            f=lambda q:.5*(2*p[1][q]+(p[2][q]-p[0][q])*t+(2*p[0][q]-5*p[1][q]+4*p[2][q]-p[3][q])*t*t+(3*p[1][q]-p[0][q]-3*p[2][q]+p[3][q])*t**3)
            lo=[min(p[1][q],p[2][q]) for q in (1,2)];hi=[max(p[1][q],p[2][q])*1.04 for q in (1,2)]
            fein.append((y,min(hi[0],max(lo[0],f(1))),min(hi[1],max(lo[1],f(2)))))
    rings(b,m,fein+[rows[-1]],n)
def box(b,m,x,y,z,w,h,d,r=.025,tilt=0):
    v=[]
    for k in [-1,1]:
        for a,c in [(-1,-1),(1,-1),(1,1),(-1,1)]:
            v.append((x+a*w/2*cos(tilt)-c*h/2*sin(tilt),y+a*w/2*sin(tilt)+c*h/2*cos(tilt),z+k*d/2))
    ob=add(b,m,v,[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)],False)
    if r:
        mod=ob.modifiers.new('Fase','BEVEL');mod.width=min(r,w*.4,h*.4,d*.4);mod.segments=2
import bmesh
def huelle(b,m,schnitte,smooth=True):
    # Hülle aus beliebigen geschlossenen Querschnitten, Normalen werden nach außen gerechnet
    n=len(schnitte[0]);v=[p for s in schnitte for p in s];f=[]
    for j in range(1,len(schnitte)):
        for i in range(n):
            k=(j-1)*n;l=(i+1)%n;f.append((k+i,k+i+n,k+l+n,k+l))
    f+=[tuple(range(n)),tuple(range(len(v)-n,len(v)))]
    ob=add(b,m,v,f,smooth);bm=bmesh.new();bm.from_mesh(ob.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(ob.data);bm.free()
    if smooth:ob.data.polygons[-1].use_smooth=False;ob.data.polygons[-2].use_smooth=False
    return ob
def stiefel(b,leder,sohle,riemen=None,k=1):
    # Schaft, Spann und Kappe aus Querschnitten entlang des Fußes, darunter Sohle mit Absatz
    def rund(z,w,u,o,n=16):
        r=[]
        for i in range(n):
            c,s=cos(2*pi*i/n),sin(2*pi*i/n);e=lambda x:(1 if x>0 else -1)*abs(x)**.72
            r.append((w*e(c)*k,(u+o)/2+(o-u)/2*e(s),z))
        return r
    huelle(b,leder,[rund(z,w,-.24,o) for z,w,o in [(.32,.12,-.04),(.29,.19,.17),(.21,.235,.3),(.06,.25,.33),(-.09,.25,.29),(-.23,.247,.17),(-.38,.262,.075),(-.53,.268,.03),(-.65,.235,-.02),(-.72,.165,-.075),(-.75,.08,-.13)]])
    huelle(b,sohle,[rund(z,w,u,-.215) for z,w,u in [(.345,.13,-.33),(.31,.215,-.338),(.1,.255,-.338),(.07,.24,-.30),(-.12,.245,-.30),(-.17,.262,-.338),(-.5,.285,-.338),(-.66,.25,-.335),(-.75,.165,-.32),(-.78,.08,-.29)]])
    if riemen:
        for j in range(4):box(b,riemen,0,.29-j*.075,-.13-j*.085,.27,.028,.045,.01)
def stab(b,m,p,q,r,r2=None,n=12):
    # Zylinder oder Kegel zwischen zwei Punkten
    p=Vector(p);q=Vector(q);d=(q-p).normalized();u=d.cross(Vector((0,0,1)) if abs(d.z)<.9 else Vector((1,0,0))).normalized();w=d.cross(u);r2=r if r2 is None else r2
    return huelle(b,m,[[tuple(c+(u*cos(2*pi*i/n)+w*sin(2*pi*i/n))*s) for i in range(n)] for c,s in [(p,r),(q,r2)]])
def reif(b,m,c,R1,R2,r,achse='y',n=28,k=8,von=0,bis=1):
    # Ring oder Bogen (Seilrolle, Bügel, Kragen)
    v=[];f=[];zu=bis-von>=.999;N=n if zu else n+1
    for i in range(N):
        a=2*pi*(von+(bis-von)*i/n)
        for j in range(k):
            t=2*pi*j/k;R=1+r*cos(t)/max(R1,R2);x,y=R1*R*cos(a),R2*R*sin(a);h=r*sin(t)
            v.append({'y':(c[0]+x,c[1]+h,c[2]+y),'x':(c[0]+h,c[1]+x,c[2]+y),'z':(c[0]+x,c[1]+y,c[2]+h)}[achse])
    for i in range(N if zu else N-1):
        for j in range(k):
            p,q=(i%N)*k,((i+1)%N)*k;l=(j+1)%k;f.append((p+j,q+j,q+l,p+l))
    if not zu:f+=[tuple(range(k)),tuple(range(len(v)-k,len(v)))]
    ob=add(b,m,v,f);bm=bmesh.new();bm.from_mesh(ob.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(ob.data);bm.free();return ob
def mantel(b,m,rows,a0,a1,dick=.05,n=30):
    # Offener Stoffmantel über einen Winkelbereich; 0.75 ist vorn. Dicke kommt vom Solidify-Modifier
    v=[];f=[]
    for j,(y,w,d,*o) in enumerate(rows):
        for i in range(n+1):
            a=2*pi*(a0+(a1-a0)*i/n);v.append((w*cos(a),y,d*sin(a)+(o[0] if o else 0)))
            if i and j:
                k=(j-1)*(n+1)+i;l=j*(n+1)+i;f.append((k-1,l-1,l,k))
    ob=add(b,m,v,f);md=ob.modifiers.new('Dicke','SOLIDIFY');md.thickness=dick;md.offset=0;return ob
