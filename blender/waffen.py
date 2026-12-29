"""Alle 20 Waffen, Handschuhe und Ärmel. Maße in Waffenmaß (1 = 1,1 cm): Lauf zeigt nach -z, y oben, x rechts.
Aufruf: blender -b --factory-startup --python-exit-code 1 -P blender/waffen.py -- 1|2|3|4
1 = Hammer, Gewehr, Granatwerfer, Pistole, Schrotflinte und Hände, 2 = Waffen 5 bis 11, 3 = Waffen 12 bis 19,
4 = die Pistole in der ausgearbeiteten Fassung (ersetzt im Spiel die aus 1).
Schreibt inhalt/js/waffen<n>-mesh.js: Modell, Teileliste [Waffe, Name, Drehpunkt] und Schatten in den Fugen je Punkt."""
import sys,json,struct,random,zlib,base64
from pathlib import Path
from math import sqrt
R0=Path(__file__).resolve().parent
exec(compile((R0/'basis.py').read_text(encoding='utf8'),'basis.py','exec'))
from mathutils.bvhtree import BVHTree
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
DATEI=int(sys.argv[sys.argv.index('--')+1]);groups=[];TEILE=[]
TAG={'Bruen':40,'Blank':41,'Nuss':42,'Farbe':43,'Griff':44,'Leder':45,'Stoff':46,'Licht':47,'Messing':48,'Rost':49,'Scheibe':50,'Beton':51,'Loch':52,'Rippe':53}
bruen=mat('Bruen','30353b');bruen2=mat('Bruen.hell','4b525a');blank=mat('Blank','aeb4b8');blank2=mat('Blank.matt','7d8488')
nuss=mat('Nuss','6a3f25');nuss2=mat('Nuss.dunkel','4b2a1a');griff=mat('Griff','1d1e20');griff2=mat('Griff.grau','37393c');rippe=mat('Rippe','26282b')
leder=mat('Leder','5b3f2b');leder2=mat('Leder.dunkel','33241a');stoff=mat('Stoff','2c3a52');stoff2=mat('Stoff.dunkel','212c3f');messing=mat('Messing','c08f45');kupfer=mat('Messing.kupfer','b0643c')
rost=mat('Rost','6e4631');loch=mat('Loch','060607');oliv=mat('Farbe.oliv','525c36');gelb=mat('Farbe.gelb','c9951f');rot=mat('Farbe.rot','96201a');orange=mat('Farbe.orange','c45f1c');weiss=mat('Farbe.weiss','c9ccc9');blau=mat('Farbe.blau','2b5583');eis=mat('Farbe.eis','a9c9d4');grau=mat('Farbe.grau','5b6166');schwarz=mat('Farbe.schwarz','1b1c20')
beton=mat('Beton','8b8983');glas=mat('Scheibe','20343c');lrot=mat('Licht.rot','ff3a22');lblau=mat('Licht.blau','55baff');lgruen=mat('Licht.gruen','5cf07a');lgelb=mat('Licht.gelb','ffb43c');lschirm=mat('Licht.schirm','0f3a1c')
def teil(w,name='',dreh=(0,0,0)):
    g=bpy.data.objects.new('%s.%s'%(w,name or 'fest'),None);bpy.context.collection.objects.link(g);g['joint']=len(groups);groups.append(g);TEILE.append([w,name,list(dreh)]);return len(groups)-1
T=0
def ganz(m,v,f,r=.18,seg=2,winkel=32):
    """Netz anlegen, Flächen nach außen, Kanten mit weicher Fase"""
    ob=add(T,m,v,f);bm=bmesh.new();bm.from_mesh(ob.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0004);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    for e in bm.edges:e.smooth=not(len(e.link_faces)==2 and e.calc_face_angle(0)>winkel*pi/180)
    bm.to_mesh(ob.data);bm.free()
    if r:
        b=ob.modifiers.new('Fase','BEVEL');b.width=r;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=winkel*pi/180;b.harden_normals=True;b.use_clamp_overlap=True
        for p in ob.data.polygons:p.use_smooth=True
        for e in ob.data.edges:e.use_edge_sharp=False
    return ob
def K(m,x0,y0,z0,x1,y1,z1,r=.22,seg=2):
    """Kasten von Ecke zu Ecke"""
    v=[(x,y,z) for z in (z0,z1) for x,y in ((x0,y0),(x1,y0),(x1,y1),(x0,y1))]
    return ganz(m,v,[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)],min(r,.45*min(abs(x1-x0),abs(y1-y0),abs(z1-z0))),seg)
def D(m,cx,cy,prof,n=26,r=.12,seg=2):
    """Drehteil um die z-Achse, prof: (z, Radius) von vorn nach hinten, offenes Ende wird geschlossen"""
    v=[];f=[];k=len(prof)
    for z,q in prof:v+=[(cx+q*cos(2*pi*i/n),cy+q*sin(2*pi*i/n),z) for i in range(n)]
    for j in range(1,k):
        for i in range(n):l=(i+1)%n;f.append(((j-1)*n+i,j*n+i,j*n+l,(j-1)*n+l))
    f+=[tuple(range(n)),tuple(range((k-1)*n,k*n))]
    return ganz(m,v,f,r,seg)
def lauf(m,cx,cy,r,z0,z1,ri=None,n=26,kante=.12,mehr=()):
    """Rohr mit echter Bohrung vorn bei z0"""
    ri=ri or r*.62;D(m,cx,cy,[(z0+min(7,(z1-z0)*.4),ri),(z0,ri),(z0,r),*mehr,(z1,r)],n,kante);D(loch,cx,cy,[(z0+min(6,(z1-z0)*.3),ri*.99),(z0+min(6.4,(z1-z0)*.35),ri*.99)],n,0)
def F(m,poly,x0,x1,r=.25,seg=2):
    """Seitenansicht (z, y) zwischen x0 und x1 aufgezogen"""
    n=len(poly);v=[(x,y,z) for x in (x0,x1) for z,y in poly]
    return ganz(m,v,[tuple(range(n)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],r,seg)
def H(m,S,n=24,r=0):
    """Körper aus Querschnitten: (z, x, y, halbe Breite, halbe Höhe, Eckigkeit 1 rund bis .3 kantig)"""
    e=lambda q,p:(1 if q>0 else -1)*abs(q)**p;L=[]
    for i in range(len(S)-1):
        p=[S[max(0,min(len(S)-1,i+k))] for k in (-1,0,1,2)];N=max(1,int(abs(p[2][0]-p[1][0])/1.3))
        for j in range(N):
            t=j/N;q=[.5*(2*p[1][a]+(p[2][a]-p[0][a])*t+(2*p[0][a]-5*p[1][a]+4*p[2][a]-p[3][a])*t*t+(3*p[1][a]-p[0][a]-3*p[2][a]+p[3][a])*t**3) for a in range(6)];q[0]=p[1][0]+(p[2][0]-p[1][0])*t;q[3]=max(.05,q[3]);q[4]=max(.05,q[4]);L.append(q)
    L.append(S[-1]);v=[];f=[]
    for z,x,y,w,h,c in L:v+=[(x+w*e(cos(2*pi*i/n),c),y+h*e(sin(2*pi*i/n),c),z) for i in range(n)]
    for j in range(1,len(L)):
        for i in range(n):l=(i+1)%n;f.append(((j-1)*n+i,j*n+i,j*n+l,(j-1)*n+l))
    f+=[tuple(range(n)),tuple(range(len(v)-n,len(v)))]
    return ganz(m,v,f,r or .2,2,50)
def Ro(m,P,r,n=9,glatt=3):
    """Rundes Rohr oder Schlauch durch Punkte"""
    Q=[]
    for i in range(len(P)-1):
        p=[Vector(P[max(0,min(len(P)-1,i+k))]) for k in (-1,0,1,2)]
        for j in range(glatt):
            t=j/glatt;Q.append(.5*(2*p[1]+(p[2]-p[0])*t+(2*p[0]-5*p[1]+4*p[2]-p[3])*t*t+(3*p[1]-p[0]-3*p[2]+p[3])*t**3))
    Q.append(Vector(P[-1]));v=[];f=[];u=None
    for i,p in enumerate(Q):
        d=(Q[min(i+1,len(Q)-1)]-Q[max(i-1,0)]).normalized()
        if u is None:u=d.cross(Vector((0,1,0)) if abs(d.y)<.9 else Vector((1,0,0))).normalized()
        u=(u-d*u.dot(d)).normalized();w=d.cross(u);v+=[tuple(p+(u*cos(2*pi*k/n)+w*sin(2*pi*k/n))*r) for k in range(n)]
    for j in range(1,len(Q)):
        for i in range(n):l=(i+1)%n;f.append(((j-1)*n+i,j*n+i,j*n+l,(j-1)*n+l))
    f+=[tuple(range(n)),tuple(range(len(v)-n,len(v)))]
    return ganz(m,v,f,0,1,60)
def Zy(m,p,q,r,n=16,k=.1):
    """Zylinder zwischen zwei Punkten"""
    p=Vector(p);q=Vector(q);d=(q-p).normalized();u=d.cross(Vector((0,0,1)) if abs(d.z)<.9 else Vector((1,0,0))).normalized();w=d.cross(u)
    v=[tuple(c+(u*cos(2*pi*i/n)+w*sin(2*pi*i/n))*r) for c in (p,q) for i in range(n)]
    return ganz(m,v,[tuple(range(n)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],k,1)
def schraube(x,y,z,s,r=.42,m=None):
    """Schlitzschraube auf der Seite s (-1 links, 1 rechts)"""
    Zy(m or blank2,(x-.1*s,y,z),(x+.16*s,y,z),r,12,.06);K(loch,x+.12*s-.05,y-.06,z-r*.75,x+.12*s+.06,y+.06,z+r*.75,0)
def buegel(z0,z1,y0,y1,w=.55):
    Ro(bruen,[(0,y1,z0),(0,y0+.9,z0+.1),(0,y0,z0+1.1),(0,y0,z1-1.2),(0,y0+.8,z1-.2),(0,y1,z1)],.3,8);F(blank2,[(z0+2.0,y1),(z0+2.8,y1),(z0+2.7,y1-1.3),(z0+1.9,y0+.7),(z0+1.5,y0+.8),(z0+2.0,y1-1.4)],-.25,.25,.1)
def kimme(z,y,w=1.3):
    K(bruen,-w,y,z-.6,w,y+.8,z+.6,.12);
    for s in (-1,1):K(bruen,s*w*.95-(.9 if s>0 else 0),y+.6,z-.5,s*w*.95+(.9 if s<0 else 0),y+1.9,z+.5,.12)
def pgriff(m,z,y0,y1,w=1.45,t=1.9,neig=.28,rippen=True):
    """Pistolengriff: oben bei y1, nach unten hinten geneigt"""
    P=[]
    for y in (y1,y1-1.6,y1-3.2,y1-4.8,y0):
        k=(y1-y);P.append((y,z+k*neig,t*(1 if k<1 else .93 if k<4 else 1.04)))
    F(m,[(c-h,y) for y,c,h in P]+[(c+h,y) for y,c,h in reversed(P)],-w,w,.62,3)
    if rippen:
        for s in (-1,1):F(rippe,[(c-h+.65,y-.1) for y,c,h in P[1:]]+[(c+h-.65,y-.1) for y,c,h in reversed(P[1:])],s*w-(.02 if s>0 else .12),s*w+(.12 if s>0 else .02),.08,1)
        schraube(w+.1,(y0+y1)/2,z+(y1-y0)/2*neig,1);schraube(-w-.1,(y0+y1)/2,z+(y1-y0)/2*neig,-1)
def rippenrohr(m,cx,cy,r,z0,z1,n,t=.45,b=.5):
    P=[(z0,r)]
    for i in range(n):
        a=z0+(z1-z0)*(i+.5)/n;w=(z1-z0)/n*b/2;P+=[(a-w,r),(a-w,r+t),(a+w,r+t),(a+w,r)]
    D(m,cx,cy,P+[(z1,r)],24,.07,1)
def uhr(x,y,z,r,m=weiss):
    D(messing,x,y,[(z-.6,r),(z+.45,r),(z+.45,r*.86),(z+.2,r*.86)],20,.08,1);D(m,x,y,[(z+.1,r*.84),(z+.26,r*.84)],20,0);K(rot,x-.05,y-.05,z+.25,x+r*.62,y+.08,z+.34,0)

# ------------------------------------------------------------------ Hände
def kapseln(L):
    """Handform: Kugeln entlang von Linien, zu einer Haut verschmolzen"""
    v=[];f=[]
    def kugel(p,r):
        o=len(v);n=10;m=7
        for j in range(1,m):
            for i in range(n):a=2*pi*i/n;b=pi*j/m;v.append((p[0]+r*sin(b)*cos(a),p[1]+r*cos(b),p[2]+r*sin(b)*sin(a)))
        v.append((p[0],p[1]+r,p[2]));v.append((p[0],p[1]-r,p[2]));t=len(v)-2
        for j in range(m-2):
            for i in range(n):l=(i+1)%n;f.append((o+j*n+i,o+j*n+l,o+(j+1)*n+l,o+(j+1)*n+i))
        for i in range(n):l=(i+1)%n;f.append((t,o+l,o+i));f.append((t+1,o+(m-2)*n+i,o+(m-2)*n+l))
    for P in L:
        for (a,ra),(b,rb) in zip(P,P[1:]):
            d=(Vector(b)-Vector(a)).length;N=max(1,int(d/.42))
            for i in range(N+1):t=i/N;kugel([a[k]+(b[k]-a[k])*t for k in range(3)],ra+(rb-ra)*t)
    return v,f
def handhaut(m,L,sp=.26,anteil=.42,s=1):
    v,f=kapseln(L)
    if s<0:v=[(-x,y,z) for x,y,z in v];f=[tuple(reversed(q)) for q in f]
    ob=add(T,m,v,f);r=ob.modifiers.new('Haut','REMESH');r.mode='VOXEL';r.voxel_size=sp;r.use_smooth_shade=True
    g=ob.modifiers.new('Glatt','SMOOTH');g.factor=.5;g.iterations=5;d=ob.modifiers.new('Weniger','DECIMATE');d.ratio=anteil;return ob
def faust(s,abzug):
    """Rechte Hand (s=1) um einen senkrechten Griff, Ursprung am oberen Griffende. s=-1 ist die linke"""
    q=lambda x,y,z:(x*s,y,z);FI=[]
    for i,(y,l) in enumerate([(-.9,1.0),(-2.75,1.06),(-4.55,1.0),(-6.2,.86)]):
        r=.98-.05*i;z=y*-.24
        if i==0 and abzug:FI.append([((3.0,y+.5,.9),1.08),((2.75,y+1.1,-2.4),.95),((1.7,y+1.0,-4.5),.86),((.5,y+.9,-5.2),.74)])
        else:FI.append([((3.0,y,z+1.0),1.1),((2.55,y-.05,z-2.2*l),r*1.02),((.3,y-.1,z-3.05*l),r*.95),((-1.9,y-.1,z-1.9*l),r*.88),((-2.35,y-.05,z-.6*l),r*.78)])
    dau=[((1.6,.1,3.6),1.45),((-1.0,.9,2.6),1.2),((-2.5,.75,.2),1.0),((-2.75,.3,-1.9),.84)]
    hand=[[((2.7,-.9,1.2),1.35),((2.4,-2.4,4.2),1.6),((2.0,-3.2,6.6),1.75)],[((2.85,-2.8,1.5),1.35),((2.5,-3.2,4.2),1.6),((2.0,-3.4,6.6),1.75)],[((2.85,-4.6,2.0),1.3),((2.45,-4.2,4.4),1.5),((2.0,-3.8,6.6),1.7)],[((2.7,-6.1,2.4),1.15),((2.3,-5.2,4.7),1.35),((2.0,-4.2,6.6),1.6)],[((1.6,.1,3.6),1.45),((2.0,-2.4,6.2),1.6)]]
    handhaut(leder,FI+[dau]+hand,s=s)
    # Knöchelschutz, Naht und Bund
    for i,y in enumerate((-.7,-2.7,-4.5,-6.1)):
        if i==0 and abzug:y=-.4
        handhaut(leder2,[[((3.55,y,1.5-y*.2),.8),((3.75,y,.1-y*.2),.72),((3.35,y,-1.0-y*.2),.6)]],.2,.5,s)
    handhaut(leder2,[[((2.0+1.55*cos(a),-3.5+1.95*sin(a),6.7),.42) for a in [2*pi*i/14 for i in range(15)]]],.2,.4,s)
    K(messing,*sorted((s*3.55,s*3.8)),-4.0,6.3,0,0,0,0) if False else None
def stuetz(s=1):
    """Linke Hand unter dem Vorderschaft, Ursprung an der Unterseite des Schafts in Handmitte"""
    FI=[]
    for i,(z,l) in enumerate([(-3.0,1),(-1.1,1.08),(.75,1.02),(2.45,.86)]):
        r=.98-.05*i;FI.append([((-1.0,-1.6,z*.9),1.15),((2.4,-1.35,z),r*1.04),((3.75*l**.3,.55*l,z+.05),r*.95),((3.35,2.3*l,z+.15),r*.85),((2.7,3.0*l,z+.2),r*.74)])
    dau=[((-2.0,-2.1,1.4),1.45),((-3.5,-.6,-.4),1.15),((-3.65,1.3,-1.6),.98),((-3.2,2.7,-2.2),.82)]
    hand=[[((1.0,-1.6,z),1.2),((-1.6,-2.4,z*.7+1.2),1.5),((-2.6,-3.4,5.4),1.65)] for z in (-2.8,-1,.8,2.4)]
    handhaut(leder,FI+[dau]+hand,s=s)
    for z in (-3,-1.1,.75,2.4):handhaut(leder2,[[((.7,-2.45,z),.75),((2.1,-2.25,z),.68),((3.15,-1.2,z),.6)]],.2,.5,s)
    handhaut(leder2,[[((-2.75+1.75*cos(a),-3.5+1.75*sin(a),5.6),.42) for a in [2*pi*i/14 for i in range(15)]]],.2,.4,s)
def aermel(uhrband):
    """Ärmel ab Handgelenk nach +z, mit Falten und Bündchen"""
    random.seed(4 if uhrband else 9);S=[];n=30;v=[];f=[];ph=[random.random()*6 for _ in range(6)];Z=[i*.8 for i in range(78)]
    for z in Z:
        w=2.75+z*.055+.5*(1-math.exp(-z/6))
        for i in range(n):
            a=2*pi*i/n;q=1+.055*sin(z*1.15+2*sin(a+ph[0])+ph[1])*math.exp(-abs(z-7)/9)+.035*sin(z*.62+3*a+ph[2])+.03*sin(z*2.1-2*a+ph[3])*math.exp(-abs(z-22)/7)
            v.append((w*q*cos(a),w*.95*q*sin(a),1.6+z))
    for j in range(1,len(Z)):
        for i in range(n):l=(i+1)%n;f.append(((j-1)*n+i,j*n+i,j*n+l,(j-1)*n+l))
    f+=[tuple(range(n)),tuple(range(len(v)-n,len(v)))];ganz(stoff,v,f,.25,2,60)
    D(stoff2,0,0,[(.9,2.2),(.9,2.72),(1.1,2.95),(3.6,3.12),(3.9,3.02),(3.9,2.5)],30,.12);D(leder2,0,0,[(-1.2,2.0),(-1.2,2.3),(1.2,2.42),(1.2,2.0)],26,.12)
    for a in (.7,2.2):x,y=3.1*cos(a),2.98*sin(a);Zy(messing,(x*.97,y*.97,2.5),(x*1.06,y*1.06,2.5),.36,14,.08)
    if uhrband:
        D(leder2,0,0,[(-.95,2.28),(-.95,2.52),(.55,2.56),(.55,2.3)],26,.08);v=Vector((-.45,.9,0)).normalized();p=v*2.45;q=v*3.2;Zy(blank,(p.x,p.y,-.2),(q.x,q.y,-.2),1.25,22,.14);u=Vector((0,0,-1));w=v.cross(u)
        P=lambda a,b,h:tuple(q+v*h+u*a+w*b+Vector((0,0,-.2)));scheibe=lambda m,r,h:ganz(m,[P(r*cos(2*pi*i/24),r*sin(2*pi*i/24),h+k) for k in (0,.05) for i in range(24)],[tuple(range(24)),tuple(range(24,48))]+[(i,(i+1)%24,(i+1)%24+24,i+24) for i in range(24)],0)
        scheibe(schwarz,1.02,0);balken=lambda m,a,b,c,e,h:ganz(m,[P(x,y,z) for z in (h,h+.03) for x,y in ((a,b),(c,b),(c,e),(a,e))],[(0,1,2,3),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)],0)
        for i in range(12):
            a=2*pi*i/12;balken(lgelb,.82*cos(a)-.05,.82*sin(a)-.05,.82*cos(a)+.05,.82*sin(a)+.05,.05)
        balken(weiss,-.05,-.05,.7,.05,.06);balken(weiss,-.05,-.5,.05,.05,.06)

# ------------------------------------------------------------------ Waffen
if DATEI==4:
    # 3 Pistole mit Dämpfer, die ausgearbeitete Fassung. Sie ersetzt die einfache aus Datei 1.
    # Bewegliche Teile: schlitten, lauf (mit Dämpfer), hahn, abz, fang, mag, patrone (oberste im Magazin)
    TAG.update(Stahl=54,Kunst=55)
    pst=mat('Stahl','2b2f35');pst2=mat('Stahl.hell','8d959b');pku=mat('Kunst','1b1d20');pku2=mat('Kunst.grau','2c2f33')
    def Q(m,poly,z0,z1,r=.2,seg=2):
        n=len(poly);v=[(x,y,z) for z in (z0,z1) for x,y in poly]
        return ganz(m,v,[tuple(range(n)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],r,seg)
    def schnitt(ob,kaesten):
        """Kästen (acht Ecken) aus dem Körper schneiden, vor der Fase"""
        v=[];f=[]
        for k in kaesten:
            o=len(v);v+=k;f+=[tuple(o+i for i in q) for q in ((3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7))]
        me=bpy.data.meshes.new('Schnitt');me.from_pydata([xyz(p) for p in v],[],f);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
        c=bpy.data.objects.new('Schnitt',me);bpy.context.collection.objects.link(c);c.hide_render=True;c.display_type='WIRE'
        me.materials.append(ob.data.materials[0]);b=ob.modifiers.new('Schnitt','BOOLEAN');b.operation='DIFFERENCE';b.solver='EXACT';b.object=c
        ob.modifiers.move(len(ob.modifiers)-1,sum(1 for q in ob.modifiers if q.type=='BOOLEAN')-1);return ob
    def ka(x0,y0,z0,x1,y1,z1,schraeg=0):
        return [(x,y,z+(schraeg if y==y1 else 0)) for z in (z0,z1) for x,y in ((x0,y0),(x1,y0),(x1,y1),(x0,y1))]
    def gravur(m,text,seite,x,y,z,h):
        c=bpy.data.curves.new('Gravur','FONT');c.body=text;c.size=h;c.align_x='CENTER';o=bpy.data.objects.new('Gravur',c);bpy.context.collection.objects.link(o);bpy.context.view_layer.update()
        me=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();me.calc_loop_triangles();P=[(x,y+p.co.y,z+p.co.x*(1 if seite<0 else -1)) for p in me.vertices];D3=[tuple(t.vertices) for t in me.loop_triangles];bpy.data.objects.remove(o)
        a,b,d=[Vector(P[i]) for i in D3[0]]
        if (b-a).cross(d-a).x*seite<0:D3=[tuple(reversed(t)) for t in D3]
        add(T,m,P,D3,False)
    # Rahmen mit Bügel, Biberschwanz und Schacht
    T=teil(3);F(pku,[(-13.6,.95),(5.3,.95),(6.3,.75),(7.1,.1),(6.9,-.35),(5.3,-1.0),(4.5,-2.1),(5.0,-4.4),(5.9,-7.2),(6.3,-9.2),(5.9,-9.7),(1.5,-9.7),(1.15,-9.1),(.35,-5.6),(-.15,-2.9),(-.7,-1.9),(-4.9,-1.55),(-13.0,-1.35),(-13.6,-.7)],-1.35,1.35,.42,3)
    Ro(pku,[(0,-1.6,-5.0),(0,-3.6,-5.15),(0,-4.75,-4.6),(0,-5.05,-3.4),(0,-4.95,-1.6),(0,-4.45,-.35),(0,-3.4,.25)],.42,10)
    for i in range(3):
        for s in ((-1,1) if i==0 else (1,)):K(loch,s*1.36-.05,-1.0,-12.4+i*2.0,s*1.36+.05,-.55,-11.3+i*2.0,0)
        K(loch,-1.0,-1.45,-12.3+i*2.0,1.0,-1.32,-11.4+i*2.0,0)
    for s in (-1,1):
        F(rippe,[(.75,-2.9),(4.0,-2.9),(4.55,-4.9),(5.45,-8.7),(2.0,-8.7),(1.05,-5.4)],s*1.33-.09,s*1.33+.09,.08,1)
        F(pku2,[(-6.9,.6),(-5.0,.6),(-4.7,.1),(-5.2,-.7),(-6.7,-.6)],s*1.37-.09,s*1.37+.09,.08,1)
        if s>0:Zy(pst2,(s*1.3,-.1,-8.6),(s*1.47,-.1,-8.6),.26,12,.05)
        Zy(pst2,(s*1.3,-1.3,-2.2),(s*1.46,-1.3,-2.2),.24,12,.05);Zy(pst2,(s*1.3,-.5,3.3),(s*1.46,-.5,3.3),.24,12,.05)
        F(pst,[(2.2,.55),(4.9,.7),(5.1,.3),(3.4,-.05),(2.3,.05)],s*1.42-.1,s*1.42+.1,.07,1)
    Zy(pst,(-1.3,-2.35,.55),(-1.62,-2.35,.55),.48,16,.08);K(pst,-1.2,.85,-13.0,1.2,1.12,5.0,.05)
    K(pst2,-1.41,-.75,-10.2,-1.36,-.2,-7.2+.2,.02,1);gravur(loch,'07-S 2079',-1,-1.425,-.62,-8.6,.42)
    # Verschluss: ausgehöhlt, mit offenem Auswurffenster und geschnittenen Griffrillen
    T=teil(3,'schlitten');ob=Q(pst,[(-1.5,1.12),(1.5,1.12),(1.5,3.85),(1.02,4.9),(-1.02,4.9),(-1.5,3.85)],-16.5,5.45,.16,2)
    schnitt(ob,[ka(-1.02,.5,-17.5,1.02,4.18,2.3)]);schnitt(ob,[ka(-.45,3.05,-7.95,2.4,6,-3.2)])
    R7=[]
    for k in range(7):R7+=[ka(s*1.39 if s>0 else -2.2,1.75,1.1+k*.6,2.2 if s>0 else -1.39,6,1.36+k*.6,.55) for s in (-1,1)]
    for k in range(5):R7+=[ka(s*1.39 if s>0 else -2.2,1.75,-15.6+k*.6,2.2 if s>0 else -1.39,6,-15.34+k*.6,.55) for s in (-1,1)]
    schnitt(ob,R7)
    K(pst2,1.36,3.0,-3.1,1.56,3.55,.2,.06,1);gravur(pst2,'MODELL 7',-1,-1.515,2.45,-7.3,.95);gravur(pst2,'9 MM',1,1.515,1.75,-5.6,.62)
    K(loch,-.62,2.95,5.38,.62,3.05,5.47,0);Zy(pst2,(0,3.95,5.4),(0,3.95,5.52),.42,18,.05);Zy(loch,(0,3.95,5.5),(0,3.95,5.54),.17,12,0)
    K(pst,-.75,4.75,2.7,.75,5.3,4.7,.12)
    for s in (-1,1):K(pst,s*.78-.36,5.1,2.8,s*.78+.36,6.5,4.6,.1);Zy(lgruen,(s*.78,5.85,4.58),(s*.78,5.85,4.66),.19,12,0)
    K(pst,-.3,4.75,-15.6,.3,6.4,-14.2,.1);Zy(lgruen,(0,5.95,-14.22),(0,5.95,-14.14),.17,12,0)
    # Lauf mit Kammer und Dämpfer
    T=teil(3,'lauf');D(pst2,0,3,[(-18,.92),(-7.9,.92)],20,.05);K(pst2,-.42,1.9,-8.0,.98,4.72,-3.3,.12);D(loch,.1,3.1,[(-3.35,.48),(-3.2,.48)],16,0)
    lauf(pst,0,3,2.12,-36,-17.4,.66,34,.22,[(-35.4,2.12),(-34.9,1.98),(-34.5,1.98),(-34.2,2.12),(-33.9,1.98),(-33.5,1.98),(-33.2,2.12),(-21.4,2.12),(-21.1,2.0),(-20.8,2.0),(-20.5,2.12)])
    for i in range(14):a=2*pi*i/14;c,q=cos(a),sin(a);Zy(pst,(2.06*c,3+2.06*q,-20.0),(2.06*c,3+2.06*q,-17.7),.2,8,.05)
    D(pst2,0,3,[(-17.5,1.35),(-16.7,1.35)],24,.08);gravur(pst2,'TITAN',-1,-2.13,2.72,-27,.8)
    # Hahn, Abzug, Verschlussfang
    T=teil(3,'hahn',(0,1.5,5.7));F(pst2,[(5.3,1.2),(6.1,1.2),(6.35,3.0),(7.0,4.1),(6.7,4.6),(5.9,4.45),(5.55,3.4)],-.38,.38,.1);K(pst,-.36,3.9,6.55,.36,4.05,6.95,.03,1)
    T=teil(3,'abz',(0,-1.3,-2.2));F(pst2,[(-2.7,-1.2),(-1.6,-1.2),(-1.75,-2.4),(-2.25,-3.4),(-2.95,-4.15),(-3.3,-4.0),(-2.85,-3.1),(-2.6,-2.2)],-.34,.34,.12)
    T=teil(3,'fang',(-1.4,.75,-4.2));F(pst,[(-4.7,1.15),(-3.6,1.15),(.6,1.0),(1.4,1.15),(1.4,.65),(.5,.55),(-3.8,.35),(-4.7,.45)],-1.62,-1.4,.07,1)
    # Magazin, reicht im Griff bis unter den Verschluss
    T=teil(3,'mag');F(pst,[(-.5,.5),(3.3,.5),(4.0,-4.0),(5.35,-9.6),(1.85,-9.6),(.6,-4.2)],-.86,.86,.14)
    for s in (-1,1):
        for i in range(4):Zy(messing,(s*.8,-2.6-i*1.7,2.75+i*.34),(s*.9,-2.6-i*1.7,2.75+i*.34),.2,10,0)
    F(pku,[(1.3,-9.55),(6.1,-9.55),(6.35,-10.4),(1.35,-10.4)],-1.3,1.3,.2)
    T=teil(3,'patrone');D(messing,0,1.0,[(-.1,.46),(3.0,.46),(3.05,.38),(3.2,.38),(3.25,.46),(3.4,.46)],16,.04,1);D(kupfer,0,1.0,[(-1.35,.08),(-1.2,.24),(-.8,.38),(-.05,.44)],16,0)
if DATEI==1:
    # 0 Vorschlaghammer, Stiel zeigt nach oben
    T=teil(0);v=[];f=[];n=18;Y=[(-26.6,1.25,1.45),(-26,1.5,1.75),(-24.5,1.5,1.8),(-22,1.2,1.5),(-10,1.12,1.4),(5,1.05,1.32),(18,1.12,1.45),(27,1.3,1.75),(30.5,1.35,1.85),(41.3,1.3,1.8)]
    for y,a,b in Y:v+=[(a*cos(2*pi*i/n),y,b*sin(2*pi*i/n)) for i in range(n)]
    for j in range(1,len(Y)):
        for i in range(n):l=(i+1)%n;f.append(((j-1)*n+i,(j-1)*n+l,j*n+l,j*n+i))
    ganz(nuss,v,f+[tuple(range(n)),tuple(range(len(v)-n,len(v)))],.2)
    for k in range(17):
        y=-23.5+k*1.32
        ganz(leder,[((1.33+.2*w)*cos(2*pi*i/16),y+h+.3*sin(2*pi*i/16),(1.62+.2*w)*sin(2*pi*i/16)) for w,h in ((0,-.62),(1,-.5),(1,.5),(0,.62)) for i in range(16)],[(j*16+i,j*16+(i+1)%16,(j+1)*16+(i+1)%16,(j+1)*16+i) for j in range(3) for i in range(16)]+[tuple(range(16)),tuple(range(48,64))],.08,1)
    for y in (22.5,27.6):Zy(messing,(0,y,0),(0,y+1,0),1.75,20,.15)
    # Kopf: achteckig geschmiedet, in der Mitte dicker, zwei blanke Bahnen
    def acht(z,w,h):c=.36*min(w,h);return [(x,35+y,z) for x,y in ((-w,-h+c),(-w+c,-h),(w-c,-h),(w,-h+c),(w,h-c),(w-c,h),(-w+c,h),(-w,h-c))]
    L=[(-12.2,3.9,3.9),(-8.6,4.0,4.0),(-7.4,3.35,3.35),(-4.2,3.3,3.4),(-3,3.9,4.4),(3,3.9,4.4),(4.2,3.3,3.4),(7.4,3.35,3.35),(8.6,4.0,4.0),(12.2,3.9,3.9)];v=[p for q in L for p in acht(*q)]
    ganz(bruen2,v,[(j*8+i,j*8+(i+1)%8,j*8+(i+1)%8+8,j*8+i+8) for j in range(9) for i in range(8)]+[tuple(range(8)),tuple(range(72,80))],.35,3,20)
    for s in (-1,1):
        z=[(12.0,3.95),(12.9,3.75),(13.3,3.2)];v=[p for q,w in z for p in acht(s*q,w,w)];ganz(blank,v,[(j*8+i,j*8+(i+1)%8,j*8+(i+1)%8+8,j*8+i+8) for j in range(2) for i in range(8)]+[tuple(range(8)),tuple(range(16,24))],.25,2,20)
    K(blank2,-.3,40.4,-1.5,.3,41.7,1.5,.1);Zy(blank2,(0,41.1,-.0),(0,41.6,0),.5)
    # 1 Vaters Gewehr
    T=teil(1);lauf(bruen,0,4,1.0,-58,-6,.55,24,.1,[(-54.6,1.0),(-54.4,1.32),(-52,1.32),(-51.8,1.02),(-30,1.12),(-12,1.42)])
    H(nuss,[(-33.5,0,1.4,1.2,1.2,.8),(-32.6,0,1.35,1.75,1.75,.75),(-27,0,1.15,2.1,2.15,.72),(-18,0,.9,2.3,2.45,.7),(-9,0,.6,2.35,2.6,.62),(-3,0,.4,2.3,2.6,.55),(3,0,.2,2.2,2.4,.6)],26)
    H(nuss2,[(-32,0,4.7,1.5,.9,.8),(-28,0,4.9,1.75,1.05,.8),(-14,0,5,1.9,1.1,.8),(-10,0,5,1.85,1.0,.8)],20)
    for z in (-31.2,-19.5):D(blank2,0,2.5,[(z-.7,2.5),(z-.7,2.95),(z+.7,2.95),(z+.7,2.5)],24,.12)
    for s in (-1,1):F(rippe,[(-28,.1),(-20.6,-.4),(-20.6,2.4),(-28,2.6)],s*2.12-.06,s*2.12+.06,.05,1)
    F(bruen,[(-9,1.6),(6.8,1.4),(7.4,3.2),(6.6,5.4),(4.2,6),(-8.6,6),(-9.6,4.6)],-2.05,2.05,.45,3);F(bruen2,[(-7,6),(3.4,6),(2.8,6.7),(-6.4,6.7)],-1.1,1.1,.15)
    K(loch,2.0,3.5,-5.2,2.12,5.1,2.2,0);H(nuss,[(2.2,0,.2,2.1,2.4,.62),(6,0,-.4,1.75,2.3,.72),(9,0,-1.2,1.6,2.2,.8),(13,0,-1.9,1.75,2.9,.78),(19,0,-2.9,1.95,4.1,.74),(25.6,0,-3.9,2.0,4.9,.7)],26)
    F(nuss,[(.6,-1),(4.6,-1),(6.6,-3.6),(7.2,-7.2),(6.6,-8),(4.0,-7.8),(3.2,-7),(2.4,-3.6)],-1.35,1.35,.75,3)
    for s in (-1,1):F(rippe,[(3.2,-2.4),(5.0,-2.6),(6.3,-7),(4.4,-7.1)],s*1.32-.06,s*1.32+.06,.05,1);schraube(2.05*s,2.4,4.6,s);schraube(2.05*s,2.6,-7.2,s,.36);Zy(messing,(s*1.92,-2.4,17.5),(s*2.08,-2.4,17.5),1.25,20,.06)
    H(griff,[(25.5,0,-3.9,2.0,4.9,.7),(26.9,0,-4.05,2.02,4.95,.7)],24)
    buegel(-1.8,2.7,-4.9,-1.0);kimme(-8,6);Ro(blank2,[(0,-7.6,21),(-.9,-8.7,21),(0,-9.6,21),(.9,-8.7,21),(0,-7.6,21)],.2);Ro(blank2,[(0,-1,-24),(-.9,-2,-24),(0,-2.8,-24),(.9,-2,-24),(0,-1,-24)],.2)
    K(bruen,-.75,4.9,-56.2,.75,5.7,-53,.15);D(bruen,0,7.2,[(-56,1.55),(-56,1.75),(-53.2,1.75),(-53.2,1.5)],22,.06,1) if False else None
    K(blank,-.16,5.6,-55,.16,7.9,-54.6,.05)
    for s in (-1,1):F(bruen,[(-56,5.6),(-53.4,5.6),(-53.9,8.1),(-55.4,8.1)],s*1.0-.16,s*1.0+.16,.08,1)
    T=teil(1,'schlitten');K(blank,1.7,3.6,-5,2.3,5,2,.15);Zy(blank,(2.1,4.3,.8),(4.2,3.9,1.0),.42);ganz(blank,*[(lambda a:(a[0],a[1]))(kapseln([[((4.5,3.85,1.0),.85),((4.55,3.85,1.0),.85)]]))][0],0)
    T=teil(1,'mag');F(bruen2,[(-8,-1.4),(-3.6,-1.6),(-3.2,-9),(-4,-10.4),(-8.6,-9.6),(-8.6,-5)],-1.25,1.25,.25);F(bruen,[(-8.8,-9.5),(-3.6,-10.3),(-3.5,-11),(-8.9,-10.2)],-1.45,1.45,.15)
    for k in range(3):K(bruen,-1.32,-4-k*1.9,-7.6,1.32,-3.6-k*1.9,-4.2,.08,1)
    # 2 Granatwerfer
    T=teil(2);lauf(oliv,0,3,3.55,-42.5,-12.5,2.75,32,.15,[(-40.6,3.55),(-40.4,3.95),(-38.4,3.95),(-38.2,3.55)]);rippenrohr(oliv,0,3,3.45,-36,-22,7,.35,.45);lauf(oliv,0,3,3.5,-3,3,1,32,.2);F(bruen,[(-14,-.4),(3,-.4),(3.4,-2.6),(-1,-3),(-12.5,-1.7)],-1.7,1.7,.3)
    K(bruen,-1.0,7.4,-14.5,1.0,8.5,3,.2);K(bruen,-1.2,-2.4,-37,1.2,-.6,-13,.3);pgriff(griff,1.2,-8.4,-2.2);buegel(-4.2,.2,-6.3,-2.6)
    H(griff,[(3,0,1.6,1.4,1.7,.7),(7,0,1,1.4,2.0,.7),(12,0,-.4,1.6,3.2,.65),(19,0,-1.4,1.9,4.6,.6),(20.6,0,-1.5,1.9,4.7,.6)],22);H(griff2,[(20.6,0,-1.5,1.95,4.75,.6),(21.9,0,-1.5,1.9,4.6,.6)],22)
    H(nuss,[(-33.5,0,-2.6,1.5,1.1,.7),(-32,0,-2.8,2.1,1.6,.6),(-24,0,-2.9,2.2,1.75,.6),(-16,0,-2.8,2.1,1.6,.6),(-14.6,0,-2.6,1.5,1.1,.7)],22)
    kimme(-1.4,8.4,1.4);K(bruen,-.4,6.4,-37.2,.4,9.4,-36.2,.15)
    for z in (-10.9,-4.1):D(bruen,0,2,[(z-.9,4.6),(z-.9,6.0),(z+.9,6.0),(z+.9,4.6)],32,.18)
    for s in (-1,1):schraube(s*1.7,-1.6,-2,s);schraube(s*1.7,-1.4,-11,s)
    T=teil(2,'trommel',(0,2,0));D(bruen2,0,2,[(-9.9,2),(-9.9,5.3),(-9.2,5.7),(-5.8,5.7),(-5.1,5.3),(-5.1,2)],36,.18)
    for k in range(6):a=k*pi/3+pi/6;x,y=3.75*cos(a),2+3.75*sin(a);D(loch,x,y,[(-9.97,1.45),(-9.8,1.45)],18,0);D(messing,x,y,[(-10.15,.2),(-9.85,1.3),(-9.7,1.3)],18,.05,1);b=a+pi/6;K(loch,5.62*cos(b)-.35,2+5.62*sin(b)-.35,-8.9,5.62*cos(b)+.35,2+5.62*sin(b)+.35,-6.2,.1,1)
    # 3 Pistole mit Dämpfer
    T=teil(3);F(griff,[(-13.6,.9),(5.2,.9),(5.4,-.6),(4.2,-1.4),(6.0,-8.9),(5.2,-9.7),(1.4,-9.7),(-.4,-2.0),(-4.8,-1.6),(-13.4,-.7)],-1.35,1.35,.42,3)
    for s in (-1,1):F(rippe,[(.9,-2.6),(3.7,-2.6),(5.2,-8.4),(2.4,-8.5)],s*1.33-.07,s*1.33+.07,.06,1);schraube(s*1.35,-.2,-10.5,s,.32);schraube(s*1.35,-.1,-1.5,s,.32)
    buegel(-4.9,-.6,-5.0,-1.4);K(bruen,1.2,-.3,-6.4,1.65,.5,-3.6,.1);K(bruen,-1.65,-.2,2,-1.2,.6,4.4,.1)
    lauf(bruen,0,3,2.35,-35,-17.2,.75,30,.2,[(-34.6,2.35),(-20,2.35),(-19.6,2.2)]);rippenrohr(bruen2,0,3,2.3,-20,-17.4,4,.22,.5);D(blank2,0,3,[(-17.4,1.1),(-15.6,1.1)],20,.05)
    T=teil(3,'schlitten');F(bruen,[(-16.4,1.1),(5.4,1.1),(5.4,4.2),(4.8,5.0),(-15.6,5.0),(-16.4,4.4)],-1.5,1.5,.38,3)
    for s in (-1,1):
        for k in range(6):K(loch,s*1.5-.05,1.7,1.0+k*.62,s*1.5+.05,4.4,1.26+k*.62,0)
    K(loch,.4,4.0,-7.6,1.56,5.06,-3.4,.0);K(blank,.35,3.9,-7.4,1.4,4.95,-3.6,.1);kimme(4.0,4.9,.85);K(blank,-.2,5,-15.2,.2,6.4,-14.4,.08);K(blank2,-.4,3.4,5.2,.4,5.4,6.3,.15)
    T=teil(3,'mag');F(bruen2,[(1.2,-8.2),(5.0,-8.2),(5.8,-10.4),(1.4,-10.4)],-1.1,1.1,.15);F(griff,[(.9,-10.2),(6.4,-10.2),(6.5,-11.2),(.9,-11.2)],-1.5,1.5,.25)
    # 4 Schrotflinte, doppelter Lauf
    T=teil(4)
    for x in (-1.32,1.32):lauf(bruen,x,2,1.42,-50.5,-7,1.02,26,.1,[(-14,1.42),(-9,1.62)])
    K(bruen,-.4,3.1,-49.8,.4,3.9,-8,.12);F(bruen2,[(-9,-1.4),(5.4,-1.6),(6.6,.6),(5.6,3.0),(3,4.1),(-8.6,4.1)],-2.75,2.75,.55,3)
    for s in (-1,1):F(messing,[(-6,-.5),(2.6,-.6),(3.4,.8),(1.8,2.4),(-6,2.4)],s*2.72-.08,s*2.72+.08,.08,1);schraube(s*2.82,1.0,-4.4,s,.4);schraube(s*2.82,.7,1.2,s,.4)
    F(blank,[(2.2,4),(5.6,3.2),(6.4,3.9),(3,4.9)],-.5,.5,.18);ganz(messing,*kapseln([[((0,4.3,-49.4),.42),((0,4.35,-49.4),.42)]]),0)
    H(nuss,[(5,0,.4,2.3,2.3,.66),(8,0,-.5,1.75,2.1,.76),(12,0,-1.7,1.7,2.4,.8),(18,0,-3,1.95,3.7,.76),(26.4,0,-4.4,2.05,4.9,.7)],26);H(griff,[(26.3,0,-4.4,2.05,4.9,.7),(27.7,0,-4.6,2.05,4.95,.7)],24)
    F(nuss,[(3.4,-1.4),(6.8,-1.6),(8.2,-4),(8.6,-7),(7.6,-7.8),(5.6,-7.4),(4.6,-4.4)],-1.3,1.3,.72,3);buegel(-3,2.9,-5.3,-1.5);F(blank2,[(1.1,-1.5),(1.8,-1.5),(1.7,-2.9),(.9,-4.2),(.5,-4.1),(1.0,-2.9)],-.25,.25,.1)
    for s in (-1,1):F(rippe,[(5.6,-2.6),(7.2,-3),(8,-6.6),(6.3,-6.8)],s*1.27-.06,s*1.27+.06,.05,1)
    D(bruen,0,-.7,[(-48,.3),(-48,.95),(-9,.95)],20,.1)
    T=teil(4,'pumpe');H(nuss,[(-35,0,-1,1.6,1.4,.8),(-34,0,-1.05,2.6,2.0,.7),(-25,0,-1.2,2.8,2.25,.68),(-17,0,-1.05,2.6,2.0,.7),(-16,0,-1,1.6,1.4,.8)],26)
    for k in range(7):D(nuss2,0,-1.15,[(-32.4+k*2.2,2.55),(-32.4+k*2.2,2.92),(-31.7+k*2.2,2.92),(-31.7+k*2.2,2.55)],26,.12,1)
    # Hände und Ärmel: w = -1
    T=teil(-1,'abzug');faust(1,True)
    T=teil(-1,'faust');faust(1,False)
    T=teil(-1,'faustL');faust(-1,False)
    T=teil(-1,'stuetz');stuetz()
    T=teil(-1,'stuetzR');stuetz(-1)
    T=teil(-1,'arm');aermel(False)
    T=teil(-1,'armL');aermel(True)
else:
    def manometerstand(x,y,z):Zy(messing,(x,y-1.6,z),(x,y,z),.3);uhr(x,y+.9,z,1.35)
    # 5 Benzinkanister, Griffe oben
    T=teil(5);F(rot,[(-4.4,-11.6),(4.4,-11.6),(4.9,-11),(4.9,5.6),(3.4,8.3),(-3.4,8.3),(-4.9,5.6),(-4.9,-11)],-9.4,9.4,.9,3)
    for s in (-1,1):
        for a,b in (((-6.6,-9),(6.6,4)),((-6.6,4),(6.6,-9))):Ro(rot,[(a[0],a[1],s*4.75),(0,-2.5,s*5.0),(b[0],b[1],s*4.75)],.62,8,4)
        Ro(rot,[(-7.4,-9.6,s*4.8),(7.4,-9.6,s*4.8),(7.4,4.6,s*4.8),(-7.4,4.6,s*4.8),(-7.4,-9.6,s*4.8)],.42,7,1)
    for z in (-2.9,0,2.9):Ro(bruen,[(-6.4,7.9,z),(-6.2,10.4,z),(-5.2,11,z),(5.2,11,z),(6.2,10.4,z),(6.4,7.9,z)],.62,10,3)
    K(rot,-9.4,-3.4,-.35,9.4,8.5,.35,.1) if False else None
    Zy(rot,(-8,6.6,0),(-10.4,10.4,0),1.55,20);Zy(blank2,(-10.2,10.1,0),(-11,11.4,0),1.95,20,.25);K(blank2,-11.8,10.4,-.4,-8.6,11.0,.4,.15);K(gelb,-3.6,-5.2,4.86,3.6,.4,5.06,.08);F(rot,[(5.0,-3.9),(5.1,-3.9)],0,1,0) if False else None
    # 6 Flammenwerfer
    T=teil(6);D(bruen,0,0,[(-46,1.2),(-46,1.7),(-20,1.7),(-19.6,2.5),(5,2.5),(6,1.8)],26,.15);rippenrohr(bruen,0,0,2.0,-44,-24,12,.7,.42);lauf(blank2,0,0,3.2,-55,-46,2.5,28,.18,[(-48.5,3.2),(-47,2.2)])
    for k in range(8):a=k*pi/4;Zy(loch,(3.12*cos(a),3.12*sin(a),-50.4),(3.24*cos(a),3.24*sin(a),-50.4),.55,12,0)
    Ro(kupfer,[(0,-2.6,-2),(0,-4.8,-6),(0,-5,-18),(0,-5,-38),(0,-4.4,-46),(0,-3.6,-52)],.5,10,4);F(bruen,[(-6,-3),(6,-3),(7,1),(5,3.4),(-5,3.4),(-7,1)],-2.7,2.7,.45);D(rot,0,-9,[(-15,.6),(-14.6,2),(-12.8,3.2),(-1,3.2),(.8,2.2),(1.4,.9)],28,.15);D(messing,0,-9,[(1.2,.8),(2.6,.8)],14,.1);Zy(bruen,(0,-6,-6),(0,-2,-6),.9)
    for z in (-11,-3):D(blank2,0,-9,[(z-.5,3.1),(z-.5,3.42),(z+.5,3.42),(z+.5,3.1)],28,.08,1)
    pgriff(griff,2.8,-8.6,-2.6);buegel(-2,1.6,-6.4,-2.9);Zy(griff,(0,1.8,-10),(0,5.4,-10),.8);H(nuss,[(-13.4,0,6.3,.8,.7,.8),(-12.8,0,6.3,1.2,1.1,.8),(-7.2,0,6.3,1.2,1.1,.8),(-6.6,0,6.3,.8,.7,.8)],18);manometerstand(-1.6,4.9,2)
    T=teil(6,'flamme');ganz(lblau,*kapseln([[((0,-3.6,-54),.55),((0,-3.4,-56.4),.12)]]),0)
    # 7 Haftladung
    T=teil(7);F(oliv,[(-6.6,-3.4),(6.6,-3.4),(6.6,1.6),(5.4,2.7),(-5.4,2.7),(-6.6,1.6)],-6.6,6.6,.5,3);K(griff,-5.4,2.6,-5.4,5.4,3.3,5.4,.2);K(gelb,-6.72,-2.4,-2.4,6.72,-1.0,-.6,.05);K(bruen,-2.6,3.2,-.6,2.6,4.6,3.2,.25);K(glas,-2,4.55,-.2,2,4.7,1.3,.03)
    for x in (-6,6):
        for z in (-6,6):Zy(blank2,(x,-4.4,z),(x,-3.2,z),1.05,16,.15)
    Ro(rot,[(-3.5,3.3,3),(-4.4,4.2,1.5),(-3,4.6,-1.5),(-1.4,3.6,-3.4)],.24,7,4);Ro(gelb,[(3.4,3.3,3),(4.6,4.2,1),(3,4.6,-2),(1.4,3.6,-3.4)],.24,7,4);Ro(blau,[(3.8,3.3,3.6),(5,4,1),(3.6,4.3,-2.6),(1.8,3.6,-3.6)],.2,7,4);Zy(blank,(0,4.6,2.3),(0,6.8,2.3),.22);ganz(rot,*kapseln([[((0,7,2.3),.6),((0,7.05,2.3),.6)]]),0)
    K(schwarz,-3.4,3.2,-4.6,3.4,4.0,-2.6,.2)
    T=teil(7,'blink');Zy(lrot,(1.6,4.6,2.4),(1.6,5.1,2.4),.42,14,.1)
    # 8 Schubhandschuh
    T=teil(8);H(grau,[(24,0,0,5.6,5.6,.72),(12,0,0,5.4,5.3,.66),(4,0,.2,5.0,4.6,.62),(-3,0,.3,4.9,3.5,.55),(-6,0,.2,4.5,3.0,.55)],28)
    for z in (22,14.5,6):D(messing,0,0,[(z-1.2,5.1),(z-1.2,6.25),(z-.6,6.5),(z+.6,6.5),(z+1.2,6.25),(z+1.2,5.1)],34,.12)
    for x,l,y in ((-3.6,1,.2),(-1.2,1.12,.4),(1.2,1.06,.4),(3.5,.9,.2)):
        for k,(a,b) in enumerate(((-6,-9.4*l),(-9.7*l,-12.6*l),(-12.9*l,-15.2*l))):H(grau if k<2 else bruen,[(b,x,y-.4-k*.35,.9,1.05,.7),(b+.3,x,y-.3-k*.35,1.1,1.25,.65),(a-.3,x,y-k*.25,1.12,1.3,.65),(a,x,y-k*.25,.9,1.05,.7)],16)
        for z in (-9.6*l,-12.8*l):Zy(blank,(x-1.15,y-.3,z),(x+1.15,y-.3,z),.5)
        Ro(kupfer,[(x*.9,3.1,1),(x,3.4,-4),(x,2.0,-9)],.24,7,4)
    H(grau,[(-9.5,-6.8,-1.6,.8,.9,.7),(-6,-6.7,-1.2,1.1,1.2,.7),(-1,-5.4,-.4,1.3,1.4,.7)],16);K(bruen,-3,4.2,-1,3,6.6,12.4,.4);K(lblau,-1.9,6.5,.5,1.9,6.75,10.9,.08)
    for k in range(5):K(bruen,-2.2,6.6,2+k*2,2.2,6.95,2.5+k*2,.06,1)
    for s in (-1,1):Ro(griff,[(s*4,4,20),(s*5.4,5.6,14),(s*3,6.2,9)],.5,9,4)
    T=teil(8,'blink');D(lblau,0,-.2,[(-6.9,.6),(-6.6,2.0),(-6,2.0)],24,.1)
    # 9 Teslaspule
    T=teil(9);H(nuss2,[(9,0,.4,1.5,1.6,.7),(8,0,.5,2.4,2.6,.6),(-8,0,.5,2.5,2.7,.6),(-10.4,0,.9,2.0,2.2,.7)],24);pgriff(nuss,1.6,-8.4,-1.8,rippen=True);buegel(-3.2,.6,-6,-2);D(schwarz,0,1,[(-42,.5),(-41,1.25),(-10,1.6)],22,.1);rippenrohr(kupfer,0,1,1.75,-26,-11,22,.42,.62)
    for z,r in ((-28,3.6),(-33,3.0),(-38,2.4)):reif(T,messing,(0,1,z),r,r,.42,'z',30,9);[Zy(messing,(1.2*cos(a),1+1.2*sin(a),z),(r*cos(a),1+r*sin(a),z),.2,8,0) for a in (pi/2,pi*7/6,pi*11/6)]
    for s in (-1,1):D(blank2,s*3.7,.4,[(-6.4,.3),(-6,1),(4,1),(4.4,.3)],18,.12);D(messing,s*3.7,.4,[(-7,.45),(-6.2,.45)],12,.08);Ro(kupfer,[(s*3.7,.4,-6.8),(s*3.2,2.6,-9),(s*1.6,2.6,-11)],.24,7,4)
    uhr(0,4.2,5,1.5)
    T=teil(9,'blink');ganz(lblau,*kapseln([[((0,1,-44.4),2.0),((0,1,-44.45),2.0)]]),0)
    # 10 Seilkanone
    T=teil(10);F(gelb,[(-24.6,-1.4),(-23.6,-2.5),(7,-2.5),(8.6,-1),(8.6,2.2),(7.4,3.5),(-22,3.5),(-24.6,2.4)],-3.3,3.3,.6,3);pgriff(griff,1.6,-8.6,-2.3);buegel(-3.4,.4,-6.2,-2.6);H(griff,[(8.4,0,-.6,1.6,1.8,.7),(12,0,-1.2,1.6,2.2,.7),(20.4,0,-1.8,2,4,.6),(21.6,0,-1.8,1.9,3.9,.6)],22)
    for s in (-1,1):K(bruen,s*3.3-.3,-1.2,-20,s*3.3+.3,2.0,-10,.15);[schraube(s*3.6,y,z,s) for y in (-.6,1.4) for z in (-19,-11)];K(schwarz,s*3.32-.08,-.9,3,s*3.32+.08,1.5,7.4,.05,1)
    Zy(bruen,(-4.2,5.4,0),(4.2,5.4,0),1.0) if False else None;kimme(6.4,3.4,1.3);lauf(bruen,0,1,2.4,-26.6,-24,1.6,24,.15);K(bruen,-1.2,-3.6,-22,1.2,-2.3,-12,.3)
    T=teil(10,'trommel',(0,-.6,0));D(bruen2,0,-.6,[(-4.4,1),(-4.4,5.6),(-3.6,5.6),(-3.4,4.2),(2.4,4.2),(2.6,5.6),(3.4,5.6),(3.4,1)],34,.14);rippenrohr(rost,0,-.6,4.2,-3.3,2.3,9,.34,.8)
    T=teil(10,'schlitten');D(blank2,0,1,[(-50,.1),(-46,1.0),(-45,.9),(-24,.9)],18,.08)
    for k in range(3):a=k*2*pi/3+pi/2;c,s=cos(a),sin(a);Ro(bruen2,[(c*.8,1+s*.8,-46),(c*2.6,1+s*2.6,-45.4),(c*4.4,1+s*4.4,-42.6),(c*4.9,1+s*4.9,-40)],.5,8,4)
    # 11 Schneidbrenner
    T=teil(11);D(messing,0,0,[(-26,.6),(-25.4,1.3),(-8,1.3),(-7.4,1.9),(7,1.9),(8.4,1.2)],22,.12);F(bruen,[(-3,-4.6),(3,-4.6),(4,-2),(3,2.6),(-3,2.6)],-1.5,1.5,.4);rippenrohr(messing,0,0,1.9,-5.5,6,10,.28,.5)
    Ro(rot,[(0,3,8),(0,3,-10),(0,2.6,-20),(0,.6,-26)],.62,10,4);Ro(blau,[(0,-3,8),(0,-3,-10),(0,-2.8,-20),(0,-.8,-26)],.62,10,4);Ro(griff,[(0,3,7),(1,2.6,14),(3,-1,22),(4,-8,30)],.95,10,5);Ro(griff,[(0,-3,7),(-.6,-3.4,14),(1,-6,22),(2,-12,30)],.95,10,5)
    Ro(messing,[(0,0,-25),(0,-.2,-29),(0,-1.6,-31.6),(0,-4.4,-32.6)],1.0,14,5);Zy(kupfer,(0,-3.6,-32.4),(0,-7,-33),1.3,18,.2)
    for s,m in ((-1,rot),(1,blau)):Zy(messing,(s*1.6,0,4),(s*3,0,4),.4);Zy(m,(s*2.8,0,4),(s*3.7,0,4),1.25,8,.15)
    T=teil(11,'flamme');ganz(lblau,*kapseln([[((0,-7.4,-33.1),.62),((0,-10,-33.6),.1)]]),0)
    # 12 Auflöser
    T=teil(12);F(weiss,[(-16.6,-2.6),(-14.6,-3.6),(9,-3.6),(20.4,-4.6),(21.4,-3.6),(21.4,2.6),(20,3.6),(10,3.8),(8,4.6),(-13.6,4.6),(-16.6,3)],-3.2,3.2,.9,4);pgriff(griff2,1.6,-9.4,-3);buegel(-3.6,.6,-7,-3.6)
    for s in (-1,1):K(schwarz,s*3.2-.16,-1.9,-14.6,s*3.2+.16,2.3,6.8,.1);K(lblau,s*3.3-.12,-.4,-13.8,s*3.3+.12,.8,6,.08);F(weiss,[(-40.6,-3.4),(-39,-3.8),(-16,-3.4),(-16,-1),(-39,-1.6)],s*2.6-.6,s*2.6+.6,.3,3);[schraube(s*3.2,-2.8,z,s,.34) for z in (-11,6,16)]
    F(weiss,[(-40.6,4.8),(-39,5.4),(-16,4.8),(-16,3.4),(-39,4.2)],-1.2,1.2,.3,3);kimme(5,4.5,1.2)
    for z in (-37,-30,-23):reif(T,bruen,(0,.4,z),3.3,3.3,.36,'z',6,8)
    T=teil(12,'trommel',(0,.2,0));D(lblau,0,.2,[(-38.6,.4),(-38,1.05),(-18,1.05),(-17,.4)],10,.12)
    for k in range(3):a=k*2*pi/3;Ro(blank,[(1.7*cos(a+z*.22),.2+1.7*sin(a+z*.22),-38+z*2) for z in range(11)],.2,7,2)
    # 13 Schwarzes Loch
    T=teil(13);F(schwarz,[(-10.8,-3.4),(-9.4,-4.7),(9,-4.7),(10.8,-3),(10.8,3.4),(9.2,4.8),(-9.4,4.8),(-10.8,3.4)],-4.7,4.7,.9,3);pgriff(griff,1.4,-10.6,-4);buegel(-3.6,.4,-8,-4.6)
    for k in range(4):
        a=k*pi/2+pi/4;c,s=cos(a),sin(a);Ro(bruen2,[(c*5.2,s*5.2,-9),(c*7.8,s*7.8,-14),(c*8.0,s*8.0,-20),(c*6.4,s*6.4,-26.6)],.95,12,5);ganz(lrot,*kapseln([[((c*6.3,s*6.3,-27),.7),((c*6.3,s*6.3,-27.05),.7)]]),0)
    for z,r in ((-13.6,7.6),(-22,7.9)):reif(T,messing,(0,0,z),r,r,.4,'z',40,9)
    for s in (-1,1):K(bruen,s*4.7-.15,-2.6,-8,s*4.7+.15,2.6,1,.1);D(blank2,s*2.4,5.4,[(-8,.4),(-7.6,1.1),(6,1.1),(6.4,.4)],16,.1);K(lrot,s*4.85-.1,-.5,3,s*4.85+.1,1.2,7,.06)
    T=teil(13,'trommel',(0,0,0));ganz(loch,*kapseln([[((0,0,-18),3.0),((0,0,-18.05),3.0)]]),0);reif(T,lrot,(0,0,-18),4.4,4.1,.22,'z',40,6);reif(T,lgelb,(0,0,-18),4.0,4.7,.12,'z',40,6)
    # 14 Luftschlag: Funkgerät
    T=teil(14);F(oliv,[(-2.6,-4.6),(2.8,-4.6),(3.6,-4),(3.6,6),(2.8,6.7),(-2.6,6.7)],-6.6,6.6,.6,3);K(schwarz,-5.4,-1.2,3.5,5.4,5.6,4.2,.25);K(lschirm,-4.4,-.6,4.15,4.4,4.9,4.3,.04)
    for r in (.9,1.7,2.5):Ro(lgruen,[(r*cos(2*pi*k/28),2.15+r*sin(2*pi*k/28),4.32) for k in range(29)],.045,5,1)
    K(lgruen,-4.1,2.11,4.3,4.1,2.19,4.34,0);K(lgruen,-.04,-.4,4.3,.04,4.7,4.34,0)
    for x,y in ((1.3,3.1),(-1.9,1.2),(.7,.9)):K(lgelb,x-.16,y-.16,4.3,x+.16,y+.16,4.38,0)
    Zy(rot,(-4,-2.7,3.4),(-4,-2.7,4.6),.95,16,.15);Zy(gelb,(4,-2.7,3.4),(4,-2.7,4.6),.95,16,.15);Zy(griff,(0,-2.8,3.4),(0,-2.8,4.8),1.25,10,.15);Zy(griff,(5.2,6.6,0),(5.2,9.4,0),.75);Zy(blank,(5.2,9.2,0),(5.2,20,0),.26);Zy(blank,(5.2,20,0),(5.2,28,0),.16);ganz(rot,*kapseln([[((5.2,28.2,0),.42),((5.2,28.25,0),.42)]]),0)
    Zy(griff,(-3.4,6.6,.4),(-3.4,8.2,.4),1.1,12,.15);Ro(griff,[(-6.5,4,0),(-8.6,2,1),(-8.4,-3,2),(-6.4,-4,1)],.42,8,5)
    for x in (-6.2,6.2):Zy(blank2,(x,-3.8,3.5),(x,-3.8,3.75),.35);Zy(blank2,(x,6,3.5),(x,6,3.75),.35)
    # 15 Betonkanone
    T=teil(15);lauf(orange,0,2,4.4,-37.4,4,3.6,34,.18,[(-34.6,4.4+.001),(-34.4,5.4),(-33,5.4),(-32.8,4.4)]) if False else None
    lauf(orange,0,2,4.5,-34.4,4.4,3.6,34,.18);lauf(bruen,0,2,5.4,-37.4,-33.8,3.62,34,.25);rippenrohr(bruen,0,2,4.4,-31,-28.4,3,.4,.5);F(beton,[(3.6,-8.4),(16,-8.4),(16.8,-7),(16.8,6.6),(15,9),(5,9),(3.6,7)],-6.6,6.6,.8,3);F(blank2,[(4.6,9),(15.4,9),(16.4,11),(3.8,11)],-5.6,5.6,.3);K(beton,-4.7,10.6,4.7,4.7,11.1,15.4,.1)
    for x,z,r in ((-2,8,1.7),(1.6,10.5,2.1),(-1,12.6,1.5),(2.6,7,1.2)):H(beton,[(z-r,x,11,.2,.1,1),(z-r*.5,x,11.1,r*.9,.45,1),(z+r*.5,x,11.1,r*.9,.45,1),(z+r,x,11,.2,.1,1)],14)
    F(orange,[(-10.6,-7.4),(4,-7.4),(4,-3),(-10.6,-3)],-4.4,4.4,.5);pgriff(griff,.6,-12.4,-7.2) if False else None;Ro(griff,[(3,6,-22),(6.6,2,-14),(6.6,-4,-2),(5,-5.4,4)],.85,11,5);manometerstand(-3.4,8.4,0)
    for z in (-9,2):
        for s in (-1,1):schraube(s*4.4,-5.2,z,s,.5)
    for y in (-6.4,5.2):Zy(bruen,(-6.9,y,13.6),(6.9,y,13.6),.5)
    pgriff(griff,1,-14,-7,1.45,1.9,.2)
    T=teil(15,'pumpe');H(bruen,[(-28.6,0,-3.6,1.6,.9,.6),(-28,0,-3.8,2.6,1.4,.5),(-14,0,-3.8,2.6,1.4,.5),(-13.4,0,-3.6,1.6,.9,.6)],20);[K(griff,-2.8,-5.0,-26.6+k*2.4,2.8,-2.8,-25.4+k*2.4,.3) for k in range(5)]
    # 16 Schrottkanone
    T=teil(16);D(rost,0,2,[(-20.6,6),(-20.6,6.6),(-2,6.6),(3,6.4),(6.6,4.4),(7.4,2)],34,.25);D(bruen,0,2,[(-24.6,6.4),(-24.6,8.8),(-23.4,8.8),(-20,6.9),(-20,6.0)],34,.2);D(loch,0,2,[(-24.2,6.38),(-20.4,6.0),(-20.3,3)],34,0)
    F(blank2,[(-14.6,7.6),(-1.4,7.6),(-.6,12.4),(-15.4,12.4)],-4.6,4.6,.35);F(loch,[(-14.6,12.3),(-1.4,12.3),(-1.4,12.5),(-14.6,12.5)],-3.9,3.9,0);[K(bruen,-4.8,y,-15.2,4.8,y+.8,-.8,.15) for y in (8.6,11.4)]
    random.seed(5)
    for k in range(16):
        x,z=random.uniform(-3,3),random.uniform(-13,-3);a,b=random.random()*3,random.uniform(-.5,.5);l=random.uniform(1.4,2.6);e=(cos(a)*l,sin(b)*1.6,sin(a)*l);Zy(random.choice((rost,rost,blank2,bruen2)),(x-e[0],12.8-e[1],z-e[2]),(x+e[0],12.9+e[1],z+e[2]),random.uniform(.35,.85),random.choice((4,6,10)),.08)
    for z in (-17,-9,-1):D(bruen,0,2,[(z-.7,6.5),(z-.7,7.05),(z+.7,7.05),(z+.7,6.5)],34,.12)
    for k in range(8):a=k*pi/4+.3;Zy(blank2,(8.0*cos(a),2+8.0*sin(a),-24.3),(8.0*cos(a),2+8.0*sin(a),-25.0),.5,6,.1)
    K(gelb,-6.9,1,-14,-6.5,4.2,-5,.1);pgriff(griff,3,-11,-3.6);buegel(-2,1.8,-8.6,-4.4);F(bruen,[(-6,-4.6),(6,-4.6),(6,-3.2),(-6,-3.2)],-1.8,1.8,.25);Ro(griff,[(5,6,4),(7.6,2,-2),(7.4,-3,-10),(4,-4.8,-16)],.9,11,5)
    T=teil(16,'trommel',(0,2,0));D(bruen2,0,2,[(-22.4,.3),(-22,1.4),(-20.6,1.4)],18,.15)
    for k in range(6):
        a=k*pi/3;c,s=cos(a),sin(a);c2,s2=cos(a+.35),sin(a+.35);ganz(blank2,[(c*1,2+s*1,-21.6),(c2*1,2+s2*1,-20.8),(c2*6,2+s2*6,-20.6),(c*6,2+s*6,-22)]+[(c*1,2+s*1,-21.3),(c2*1,2+s2*1,-20.5),(c2*6,2+s2*6,-20.3),(c*6,2+s*6,-21.7)],[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],.05,1)
    # 17 Mini-Atomwerfer
    T=teil(17);D(oliv,0,2,[(-38.6,2.4),(-38.6,3.6),(-37,3.6),(-36.6,3.2),(6,3.2),(12,3.5),(14.6,4.4),(14.6,3.4),(10,2.6)],30,.18);D(bruen,0,2,[(-6,3.1),(-6,3.6),(4,3.6),(4,3.1)],30,.12);D(loch,0,2,[(14.2,3.3),(12,2.6)],30,0);pgriff(griff,1.6,-9,-1.4);buegel(-3.4,.6,-6.4,-1.6);H(griff,[(8,0,-1.8,1.6,.8,.7),(9,0,-2,2.2,1.6,.6),(15,0,-2.2,2.4,2,.6),(16,0,-2,1.8,1.4,.7)],20)
    F(bruen,[(-14.6,5.2),(-9.4,5.2),(-10,9.6),(-14,9.6)],-.5,.5,.2);K(bruen,-1.6,7,-14,-.4,10.4,-10,.2);K(glas,-1.45,7.4,-10.05,-.55,10,-9.9,.03)
    for s in (-1,1):K(gelb,s*3.2-.12,.6,-8+.0,s*3.2+.12,3.8,-6.4,.05);F(gelb,[(-22,.7),(-16,.7),(-16,3.4),(-22,3.4)],s*3.2-.1,s*3.2+.1,.06,1);Zy(schwarz,(s*3.25,2.05,-19),(s*3.38,2.05,-19),.95,18,0);Zy(gelb,(s*3.36,2.05,-19),(s*3.44,2.05,-19),.3,12,0)
    H(nuss,[(-25,0,-1.8,1.4,1,.7),(-24,0,-2.2,2.1,1.5,.6),(-14,0,-2.2,2.1,1.5,.6),(-13,0,-1.8,1.4,1,.7)],20)
    T=teil(17,'kopf');D(gelb,0,2,[(-57,.3),(-56,1.6),(-53,3.8),(-49,5.3),(-45,5.5),(-42,4.8),(-39.4,3.0),(-38.4,2.4)],34,.12);D(schwarz,0,2,[(-48.6,5.3),(-48.6,5.62),(-46.4,5.68),(-46.4,5.3)],34,.06,1);D(rot,0,2,[(-57.4,.2),(-56.9,.9),(-55.7,1.9),(-55.6,1.4)],24,.08,1)
    for k in range(4):a=k*pi/2+pi/4;c,s=cos(a),sin(a);n=Vector((-s,c,0))*.18;P=[(c*3.6,2+s*3.6,-43),(c*6.8,2+s*6.8,-40),(c*6.8,2+s*6.8,-37.4),(c*2.4,2+s*2.4,-38.4)];ganz(gelb,[tuple(Vector(p)+n) for p in P]+[tuple(Vector(p)-n) for p in P],[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],.08,1)
    # 18 Kältestrahler
    T=teil(18);D(eis,0,0,[(-34,2.6),(-33,3.4),(4,3.5),(6,2.4)],30,.2);lauf(weiss,0,0,4.5,-40,-33.4,2.6,30,.3,[(-36,4.5),(-34,3.6)]);rippenrohr(weiss,0,0,3.4,-30,-12,8,.6,.4);pgriff(griff2,1.6,-8.8,-2.8);buegel(-3.4,.6,-6.8,-3.4);K(weiss,-3,3,-7,3,5.4,3,.5);K(lblau,-1.8,5.3,-5.8,1.8,5.55,1.6,.06)
    for s in (-1,1):D(blau,s*6.2,-2,[(-11,.5),(-10.4,2),(-9,3.1),(7,3.1),(8.4,2),(9,.6)],26,.15);D(messing,s*6.2,-2,[(-12.4,.6),(-10.6,.6)],14,.08);Ro(kupfer,[(s*6.2,-2,-12.2),(s*5.6,-1,-16),(s*3.4,0,-18)],.42,9,5);[D(blank2,s*6.2,-2,[(z-.5,3),(z-.5,3.34),(z+.5,3.34),(z+.5,3)],26,.07,1) for z in (-6,4)];K(blank2,s*3.0-.6,-2.2,-1,s*3.6+.4,-.8,1,.15)
    uhr(0,6.6,3.4,1.3)
    T=teil(18,'blink');D(lblau,0,0,[(-38.6,.5),(-38.2,2.5),(-37.6,2.5)],24,.08,1)
    # 19 Wasserwerfer
    T=teil(19);lauf(blank2,0,0,2.4,-44,6,1.7,28,.15);lauf(messing,0,0,3.5,-51,-43.4,2.2,30,.2,[(-48.6,3.5),(-47.6,2.9),(-45,2.9),(-44.4,3.3)]);D(rot,0,0,[(-30,2.3),(-30,2.9),(-6,2.9),(-6,2.3)],28,.12);rippenrohr(griff,0,0,2.9,-26.5,-13,9,.3,.6);D(messing,0,0,[(-27.4,2.8),(-27.4,3.6),(-24.6,3.6),(-24.6,2.8)],6,.2);D(griff,0,0,[(7,2.6),(7,3.6),(23,3.7),(23,2.6)],28,.2);rippenrohr(griff2,0,0,3.6,8,22,12,.3,.5)
    for z in (6.4,1):D(messing,0,0,[(z-1,2.3),(z-1,3.8),(z+1,3.8),(z+1,2.3)],8,.2)
    F(rot,[(-6,-1.6),(4,-1.6),(5,1),(4,3),(-6,3)],-3,3,.5);pgriff(griff,1.6,-8.8,-1.4);buegel(-3.4,.6,-6.4,-1.7);Ro(rot,[(-3.4,1,-2),(-3.6,4.6,-2.2),(-2.4,5.8,-2),(2.4,5.8,-2),(3.6,4.6,-2.2),(3.4,1,-2)],.6,10,4);uhr(0,4.5,3.4,1.4)
# ------------------------------------------------------------------ Ausgabe
def game(v):return (v.x,v.z,-v.y)
if DATEI>1:
    W=[i for i,t in enumerate(TEILE) if (t[0]==3 if DATEI==4 else (t[0]<12)==(DATEI==2))]
    for i,g in enumerate(groups):
        if i not in W:
            for o in list(g.children):bpy.data.objects.remove(o)
            bpy.data.objects.remove(g)
    groups=[groups[i] for i in W];TEILE=[TEILE[i] for i in W]
    for i,g in enumerate(groups):g['joint']=i
bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();data=bytearray();idx=[];seen={};PW=[];TRI={}
for i,g in enumerate(groups):
    w=TEILE[i][0];gr=w if w>=0 else 'h%d'%i
    for ob in g.children:
        ev=ob.evaluated_get(dg);me=ev.to_mesh();me.calc_loop_triangles();m=ob.data.materials[0];rgb=[round(q*255) for q in m.diffuse_color[:3]];s=TAG[m.name.split('.')[0]]
        for tri in me.loop_triangles:
            if tri.area<1e-6:continue
            t=[]
            for k in tri.loops:
                p=game(me.vertices[me.loops[k].vertex_index].co);n=game(me.corner_normals[k].vector.normalized());key=struct.pack('<3f3b5B',*[round(q,3) for q in p],*[round(q*127) for q in n],i,*rgb,s)
                if key not in seen:seen[key]=len(seen);data.extend(key);PW.append((p,n,gr))
                t.append(seen[key])
            idx+=t;TRI.setdefault(gr,[]).append(t)
        ev.to_mesh_clear()
print('Punkte',len(seen),'Dreiecke',len(idx)//3)
for g in {t[0] for t in TEILE}:print(g,sum(1 for t in seen if TEILE[t[15]][0]==g),end=' | ')
assert len(seen)<65536
# Schatten in den Fugen: wie viel Himmel sieht der Punkt innerhalb von sechs Einheiten
random.seed(1);ST=[]
for i in range(28):
    a=i*2.39996;z=1-(i+.5)/28;r=sqrt(1-z);ST.append((r*cos(a),r*sin(a),sqrt(z)))
AO=[1]*len(PW);BV={g:BVHTree.FromPolygons([p[0] for p in PW],t) for g,t in TRI.items()}
for i,(p,n,g) in enumerate(PW):
    n=Vector(n);u=n.cross(Vector((0,1,0)) if abs(n.y)<.9 else Vector((1,0,0))).normalized();w=n.cross(u);o=Vector(p)+n*.06;b=0
    for x,y,z in ST:
        h=BV[g].ray_cast(o,u*x+w*y+n*z,6)
        if h[0] is not None:b+=1-h[3]/6
    AO[i]=1-b/len(ST)
neu={}
for i in idx:
    if i not in neu:neu[i]=len(neu)
A=bytearray(len(neu))
for i,j in neu.items():A[j]=round(max(0,min(1,AO[i]))*255)
data.extend(struct.pack('<%dH'%len(idx),*idx))
sys.path.insert(0,str(root))
from packen import schreibe
ziel=root.parent/'inhalt/js'/('waffen%d-mesh.js'%DATEI);schreibe(ziel,'WAFFEN%d'%DATEI,bytes(data),len(seen),len(idx))
c=zlib.compressobj(9,zlib.DEFLATED,-15);z=c.compress(bytes(A))+c.flush()
with open(ziel,'a',encoding='utf8') as f:f.write('\nconst WAFFEN%d_TEILE=%s,WAFFEN%d_AO="%s";'%(DATEI,json.dumps(TEILE,separators=(',',':')),DATEI,base64.b64encode(z).decode()))
bpy.ops.wm.save_as_mainfile(filepath=str(root/('waffen%d.blend'%DATEI)))
print('\nfertig',ziel.stat().st_size//1024,'KB')
