"""Kryoanlage 07: Druckschleuse, Aggregat, Terminal, Schränke. Maße in Spielvoxeln, vorn ist -z.
Aufruf: blender -b --factory-startup --python-exit-code 1 -P blender/anlage.py -- titanrahmen|titantuer|titanrad|aggregat|schwungrad|terminal|schaltschrank|spind|kiste|tank|wartungstor
Schreibt blender/<typ>.blend und js/<typ>-mesh.js. Gezeichnet in bvBild (js/blackveil-prologue.js)."""
import sys,math
from pathlib import Path
R0=Path(__file__).resolve().parent
exec(compile((R0/'basis.py').read_text(encoding='utf8'),'basis.py','exec'))
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
TYP=sys.argv[sys.argv.index('--')+1]
orig=[(0,0,0)];g=bpy.data.objects.new('Teil',None);bpy.context.collection.objects.link(g);g['joint']=0;groups=[g]
bpy.context.scene['typ']=TYP
exec(compile((root/'teile.py').read_text(encoding='utf8'),'teile.py','exec'))
gr=mat('Stahl.gehaeuse','56636b');hell=mat('Stahl.hell','8b979d');dk=mat('Stahl.dunkel','1d2428');bl=mat('Lack.blau','2d4a58');gb=mat('Lack.gelb','d7a11c');rt=mat('Lack.rot','a5231a')
ws=mat('Lack.weiss','c9d2d2');gn=mat('Lack.gruen','34534a');tin=mat('Lack.schrift','14181a');ku=mat('Messing.kupfer','b0703a');lc=mat('Glut.eis','7fe2ff');la=mat('Glut.gelb','ffb52e');oel=mat('Lack.oel','2a2622')
def dz(m,cx,cy,prof,n=56,rund=True):
    # Drehkörper um die z-Achse, prof: geschlossene Folge (z, Radius)
    v=[];f=[];k=len(prof)
    for i in range(n):
        a=2*pi*i/n
        for z,r in prof:v.append((cx+r*cos(a),cy+r*sin(a),z))
    for i in range(n):
        for j in range(k):
            p,q=i*k,((i+1)%n)*k;l=(j+1)%k;f.append((p+j,q+j,q+l,p+l))
    ob=add(0,m,v,f,rund);bm=bmesh.new();bm.from_mesh(ob.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0004);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(ob.data);bm.free();kanten(ob);return ob
def bogen(m,r0,r1,z0,z1,a0,a1,n=8):
    # Ringstück, Winkel in Grad
    S=[]
    for i in range(n+1):
        a=(a0+(a1-a0)*i/n)*pi/180;c,s=cos(a),sin(a);S.append([(r0*c,r0*s,z0),(r1*c,r1*s,z0),(r1*c,r1*s,z1),(r0*c,r0*s,z1)])
    return huelle(0,m,S,False)
def radial(m,r0,r1,b0,b1,z0,z1,a):
    c,s=cos(a),sin(a);P=lambda r,t,z:(r*c-t*s,r*s+t*c,z)
    return huelle(0,m,[[P(r0,-b0,z),P(r1,-b1,z),P(r1,b1,z),P(r0,b0,z)] for z in(z0,z1)],False)
if TYP=='titanrahmen':
    # Mitte der runden Öffnung, z 0 ist die Wand zum Saal, z 3 die Wand zum Maschinenraum
    dz(gr,0,0,[(-.75,4.55),(-.75,5.45),(-.4,6.1),(.04,6.1),(.04,5.2),(2.96,5.2),(2.96,6.1),(3.3,6.0),(3.6,5.4),(3.6,4.55)],72)
    for z in(.5,1.5,2.5):dz(dk,0,0,[(z-.12,4.5),(z-.12,4.6),(z+.12,4.6),(z+.12,4.5)],72)
    for s,z0,z1 in((-1,-.8,-.72),(1,3.58,3.66)):
        for k in range(24):
            if k%2==0:bogen(gb,4.6,4.95,z0,z1,k*15,k*15+15,3)
            else:bogen(tin,4.6,4.95,z0,z1,k*15,k*15+15,3)
    for k in range(20):
        a=2*pi*(k+.5)/20
        for z0,z1 in((-.75,-.98),(3.5,3.72)):stab(0,hell,(5.2*cos(a),5.2*sin(a),z0),(5.2*cos(a),5.2*sin(a),z1),.15,.13,6)
    # Acht Verriegelungsblöcke rundum
    for k in range(8):
        a=2*pi*(k+.5)/8
        radial(dk,5.25,6.35,.62,.5,-1.05,-.3,a);radial(gb,5.45,6.0,.12,.12,-1.1,-1.0,a)
        c,s=cos(a),sin(a);stab(0,hell,(4.7*c,4.7*s,-.86),(5.5*c,5.5*s,-.86),.17,.17,10)
    # Laufsteg im Durchgang
    quader(0,dk,-3.0,3.0,-4.75,-4.5,-1.4,4.0,.03)
    for i in range(14):quader(0,hell,-2.8,2.8,-4.5,-4.44,-1.25+i*.38,-1.13+i*.38,0)
    for s in(-1,1):quader(0,gb,s*2.95-.08,s*2.95+.08,-4.5,-4.4,-1.4,4.0,0)
    # Warnleuchten und Hydraulik links und rechts
    for z,q in((-.9,-1),(3.7,1)):
        for s in(-1,1):stab(0,la,(s*1.5,5.55,z),(s*1.5,5.55,z+q*.25),.3,.22,12)
    schrift(0,ws,'TITAN-07',(0,5.5,-.79),.55,'v',.03)
if TYP=='titantuer':
    dz(gr,0,0,[(1.05,.001),(1.05,4.35),(-.72,4.48),(-.82,5.1),(-1.35,5.0),(-1.5,4.6),(-1.38,4.2),(-1.38,.001)],72)
    dz(dk,0,0,[(-1.36,3.05),(-1.62,3.05),(-1.62,3.4),(-1.36,3.4)],64)
    for k in range(12):
        a=2*pi*k/12;radial(hell,1.2,4.15,.36,.24,-1.72,-1.3,a);radial(dk,3.55,4.75,.2,.2,-1.9,-1.4,a)
        c,s=cos(a),sin(a);stab(0,chrom,(3.4*c,3.4*s,-1.78),(4.9*c,4.9*s,-1.78),.1,.1,8)
    for k in range(12):bogen(gb,4.62,4.9,-1.47,-1.38,k*30+4,k*30+17,3)
    # Rückseite
    dz(dk,0,0,[(1.03,2.6),(1.27,2.6),(1.27,3.0),(1.03,3.0)],56);dz(hell,0,0,[(1.03,.001),(1.4,.001),(1.4,1.0),(1.03,1.1)],32)
    for k in range(6):radial(hell,1.0,4.0,.3,.2,1.0,1.23,2*pi*k/6)
    schrift(0,ws,'07',(0,-3.75,-1.4),.9,'v',.03)
if TYP=='titanrad':
    dz(dk,0,0,[(-1.35,.001),(-1.35,1.35),(-1.9,1.2),(-2.1,.8),(-2.6,.55),(-2.6,.001)],36)
    reif(0,rt,(0,0,-2.45),2.05,2.05,.17,'z',40,8);dz(gb,0,0,[(-2.6,.001),(-2.6,.32),(-2.72,.28),(-2.72,.001)],20)
    for k in range(5):
        a=2*pi*k/5;stab(0,hell,(.4*cos(a),.4*sin(a),-2.35),(2.0*cos(a),2.0*sin(a),-2.45),.14,.11,8)
if TYP=='aggregat':
    # Notstromaggregat: Zwölfzylinder links, Generator rechts. 20 lang, 7 tief
    for s in(-1,1):quader(0,dk,-10,9.6,.35,1.0,s*2.3-.35,s*2.3+.35,.08)
    for x in(-9,-3,3,9):
        quader(0,dk,x-.4,x+.4,.4,.95,-2.4,2.4,.04)
        for s in(-1,1):stab(0,rub,(x,0,s*2.3),(x,.4,s*2.3),.45,.38,12)
    V=[(-1.6,1.0),(-2.0,1.5),(-2.0,3.0),(-3.0,4.75),(-1.75,5.55),(-.55,4.1),(.55,4.1),(1.75,5.55),(3.0,4.75),(2.0,3.0),(2.0,1.5),(1.6,1.0)]
    kanten(huelle(0,gn,[[(x,y,z) for z,y in V] for x in(-7.6,1.6)]))
    for i in range(6):
        x=-6.85+i*1.5
        for s in(-1,1):
            stab(0,hell,(x,5.0,s*2.3),(x,5.75,s*2.75),.62,.6,14);stab(0,rt,(x,5.72,s*2.73),(x,6.0,s*2.9),.52,.42,14)
            rohr(0,ku,[(x,5.3,s*1.75),(x,6.0,s*1.35),(x,6.35,s*.75)],.2,8)
            rohr(0,chrom,[(x+.45,5.4,s*2.95),(x+.6,4.4,s*3.1),(x+.3,3.0,s*2.35)],.06,6)
        for s in(-1,1):quader(0,dk,x-.5,x+.5,1.9,2.8,s*2.0-.08,s*2.0+.08,.04);[stab(0,hell,(x+q*.38,2.35,s*2.05),(x+q*.38,2.35,s*2.16),.08,.08,6) for q in(-1,1)]
    for s in(-1,1):rohr(0,ros:=mat('Rost.abgas','6d4a37'),[(1.0,6.4,s*.7),(-6.9,6.4,s*.7),(-8.0,6.9,s*.45),(-8.3,8.0,0)],.36,12)
    stab(0,mat('Rost.topf','584338'),(-8.3,7.8,0),(-8.3,10.1,0),1.05,1.05,22);stab(0,ros,(-8.3,10.1,0),(-8.3,11.3,0),.5,.5,16)
    for y in(8.1,9.8):reif(0,dk,(-8.3,y,0),1.07,1.07,.08,'y',24,6)
    # Luftfilter und Lader oben
    stab(0,bl,(-3.4,6.9,0),(-.4,6.9,0),.78,.78,24);
    for x in(-3.2,-1.9,-.6):reif(0,hell,(x,6.9,0),.8,.8,.05,'x',24,6)
    stab(0,hell,(.3,6.9,0),(.95,6.9,0),.95,.7,22)
    # Kühler mit Rahmen am linken Ende
    quader(0,dk,-10.1,-9.5,.9,7.0,-2.9,2.9,.08);quader(0,gr,-10.25,-9.35,6.7,7.2,-3.0,3.0,.08);quader(0,gr,-10.25,-9.35,.8,1.2,-3.0,3.0,.08)
    for i in range(22):quader(0,hell,-10.2,-9.42,1.3+i*.245,1.36+i*.245,-2.75,2.75,0)
    for s in(-1,1):rohr(0,rub,[(-9.5,6.0 if s>0 else 1.8,s*1.5),(-8.6,6.0 if s>0 else 1.8,s*1.5),(-7.6,4.0 if s>0 else 2.2,s*1.2)],.3,10)
    # Generator
    drehteil(0,bl,0,3.3,0,1,[(3.3,.01),(3.3,2.1),(3.6,2.45),(7.6,2.45),(8.1,2.2),(8.5,1.5),(8.9,1.3),(8.9,.01)],40)
    for i in range(15):drehteil(0,gr,0,3.3,0,1,[(3.9+i*.24,2.4),(3.9+i*.24,2.58),(4.0+i*.24,2.58),(4.0+i*.24,2.4)],32)
    for s in(-1,1):quader(0,dk,4.0,7.4,.9,1.9,s*1.7-.3,s*1.7+.3,.06)
    quader(0,gr,4.6,7.0,5.5,6.9,-1.1,1.1,.12);quader(0,gb,4.9,6.7,5.8,6.6,-1.16,-1.08,0);schrift(0,tin,'400 V',(5.8,6.2,-1.17),.5,'v',.02)
    for i in range(3):rohr(0,[rub,rt,rub][i],[(5.2+i*.6,6.0,1.1),(5.2+i*.6,6.0,2.6),(5.2+i*.6,3.0,3.1),(5.2+i*.6,.1,3.1)],.17,8)
    # Schutzkorb über dem Schwungrad
    for x in(1.75,3.15):reif(0,gb,(x,3.3,0),3.15,3.15,.09,'x',40,6)
    for k in range(18):a=2*pi*k/18;stab(0,gb,(1.75,3.3+3.15*cos(a),3.15*sin(a)),(3.15,3.3+3.15*cos(a),3.15*sin(a)),.05,.05,6)
    # Kraftstoffleitung, Anzeigen, Schild
    rohr(0,gb,[(-7.0,1.6,-2.7),(1.2,1.6,-2.7),(1.6,1.6,-3.2),(1.6,.1,-3.2)],.13,8)
    quader(0,dk,-1.2,1.4,2.95,4.0,-2.75,-2.3,.06)
    for i in range(3):
        x=-.75+i*.85;dz(chrom,x,3.48,[(-2.75,.001),(-2.75,.36),(-2.9,.36),(-2.9,.3),(-2.84,.3),(-2.84,.001)],20);dz(ws,x,3.48,[(-2.83,.001),(-2.83,.29),(-2.86,.29),(-2.86,.001)],18);radial_=stab(0,rt,(x,3.48,-2.89),(x+.15,3.68,-2.89),.03,.015,5)
    schrift(0,ws,'ASCENSION  N-07',(-3.6,3.5,-2.16),.62,'v',.02)
    for x,z,w in((-5,-3.4,1.4),(-1.5,3.5,1.0),(3,-3.3,.9)):stab(0,oel,(x,.0,z),(x,.03,z),w,w*.9,18)
if TYP=='schwungrad':
    # Achse x, Mitte im Ursprung
    drehteil(0,dk,0,0,0,1,[(-.45,2.35),(-.45,2.85),(.45,2.85),(.45,2.35)],44);drehteil(0,hell,0,0,0,1,[(-.6,.01),(-.6,.75),(.6,.75),(.6,.01)],24)
    for k in range(6):a=2*pi*k/6;stab(0,rt if k==0 else hell,(0,.6*cos(a),.6*sin(a)),(0,2.45*cos(a),2.45*sin(a)),.3,.22,10)
if TYP=='terminal':
    # Arbeitsplatz, 8 breit. Bildfläche 5.6 x 3.4 um y 6.9, z -1.02, wird im Spiel beschrieben
    huelle(0,gr,[[(x,0,0),(x,0,-2.2),(x,.4,-2.35),(x,2.6,-2.0),(x,3.0,-3.1),(x,3.25,-3.15),(x,3.9,-1.3),(x,3.9,0)] for x in(-3.4,3.4)],False)
    for s in(-1,1):
        huelle(0,dk,[[(x,0,.05),(x,0,-2.5),(x,.5,-2.6),(x,2.6,-2.3),(x,3.05,-3.35),(x,3.4,-3.35),(x,4.2,-1.2),(x,4.2,.05)] for x in(s*3.4,s*3.75)],False);quader(0,lc,s*3.77-.02,s*3.77+.02,.6,2.4,-2.2,-2.1,0)
    quader(0,lc,-3.1,3.1,.18,.26,-2.36,-2.28,0)
    # Tastatur auf der Schräge
    q=lambda x,t,h:(x,3.27+(3.9-3.25)*t+h*.94,-3.15+1.85*t-h*.33)
    def pl(m,x0,x1,t0,t1,h0,h1):huelle(0,m,[[q(x,t0,h0),q(x,t1,h0),q(x,t1,h1),q(x,t0,h1)] for x in(x0,x1)],False)
    pl(dk,-2.0,2.0,.1,.72,0,.06)
    for r in range(4):
        for k in range(13):
            x=-1.86+k*.287;pl(ws if (k*7+r*3)%11 else gb,x,x+.23,.14+r*.14,.25+r*.14,.05,.13)
    pl(dk,2.25,3.15,.12,.7,0,.08);[pl([rt,gb,lc][i],2.36+i*.27,2.55+i*.27,.3,.5,.07,.16) for i in range(3)]
    pl(dk,-3.15,-2.25,.12,.7,0,.08);dz(hell,-2.7,3.75,[(-2.6,.001),(-2.6,.2),(-2.45,.2),(-2.45,.001)],16)
    # Hauptschirm mit tiefer Blende
    for y0,y1,x0,x1 in((8.65,9.15,-3.25,3.25),(4.7,5.15,-3.25,3.25),(5.1,8.7,-3.25,-2.8),(5.1,8.7,2.8,3.25)):quader(0,gr,x0,x1,y0,y1,-1.35,-.2,.12)
    quader(0,black,-2.85,2.85,5.1,8.7,-1.0,-.3,0);huelle(0,dk,[[(x,9.1,-.3),(x,9.3,-.3),(x,9.05,-2.0),(x,8.92,-2.0)] for x in(-3.2,3.2)],False)
    quader(0,dk,-1.0,1.0,3.8,4.8,-.9,-.2,.08);schrift(0,ws,'ASCENSION',(0,4.92,-1.36),.26,'v',.015)
    quader(0,lc,2.4,2.9,4.87,4.96,-1.38,-1.34,0)
    # Schaltkästen und Kabel
    for s in(-1,1):
        quader(0,dk,s*3.75-.4,s*3.75+.4,5.2,8.8,-.7,-.05,.06)
        for i in range(6):quader(0,[lc,la,lc,hell,lc,hell][i],s*3.75-.2,s*3.75+.2,5.5+i*.5,5.6+i*.5,-.74,-.68,0)
        rohr(0,rub,[(s*3.7,8.8,-.4),(s*3.7,9.6,-.4),(s*2.6,10.0,-.3),(s*2.2,10.8,-.2)],.13,8);rohr(0,ku,[(s*3.4,5.2,-.3),(s*3.2,4.4,-.4),(s*1.5,4.1,-.3)],.07,6)
if TYP=='schaltschrank':
    # 10 breit, 8.4 hoch, Vorderseite z -1.6. Drei Felder für Sicherung, Kraftstoff, Start
    quader(0,gr,-5,5,.3,8.4,-1.5,0,.1);quader(0,dk,-5.1,5.1,0,.35,-1.6,0,.04);quader(0,dk,-5.1,5.1,8.35,8.6,-1.75,0,.04)
    for i in(-1,0,1):
        x=i*3.25;quader(0,dk,x-1.5,x+1.5,.7,8.0,-1.58,-1.45,.04);quader(0,hell,x-1.42,x+1.42,.8,3.0,-1.62,-1.5,.03);quader(0,gr,x-1.42,x+1.42,3.2,6.3,-1.6,-1.5,.03)
        for k in range(6):quader(0,dk,x-1.0,x+1.0,1.1+k*.28,1.2+k*.28,-1.65,-1.58,0)
        for s in(-1,1):
            for y in(.95,2.85):stab(0,chrom,(x+s*1.28,y,-1.6),(x+s*1.28,y,-1.66),.06,.05,6)
        quader(0,gb,x-1.42,x+1.42,6.4,6.52,-1.62,-1.5,0)
    for i in range(5):rohr(0,[rub,ku,rub,rt,rub][i],[(-3.6+i*1.8,8.5,-.7),(-3.6+i*1.8,10.4,-.7),(-3.4+i*1.8,11.2,-.3)],.15,8)
if TYP=='spind':
    quader(0,bl,-2,2,.3,8.2,-1.9,0,.08);quader(0,dk,-1.9,1.9,0,.35,-1.8,0,.03)
    for s in(-1,1):
        quader(0,gr,s*.98-.92,s*.98+.92,.5,8.0,-2.0,-1.85,.05)
        for i in range(5):quader(0,dk,s*.98-.5,s*.98+.5,6.7+i*.2,6.78+i*.2,-2.03,-1.98,0)
        stab(0,chrom,(s*.25,3.8,-2.1),(s*.25,4.8,-2.1),.07,.07,8)
    quader(0,gb,-1.7,-.3,5.4,6.1,-2.03,-1.98,0);schrift(0,tin,'07',(-1.0,5.75,-2.04),.5,'v',.01)
if TYP=='tank':
    # Liegender Kraftstofftank, 8 lang, Achse x
    drehteil(0,ws,0,3.0,0,1,[(-4.0,.01),(-3.9,1.0),(-3.4,1.9),(-2.8,2.2),(2.8,2.2),(3.4,1.9),(3.9,1.0),(4.0,.01)],40)
    for x in(-2.4,0,2.4):reif(0,dk,(x,3.0,0),2.23,2.23,.09,'x',40,6)
    for x in(-2.4,2.4):quader(0,dk,x-.35,x+.35,0,1.6,-1.7,1.7,.06)
    quader(0,gb,-1.9,1.9,2.55,3.45,-2.27,-2.1,0);schrift(0,tin,'DIESEL',(0,3.0,-2.28),.7,'v',.01)
    stab(0,hell,(1.2,5.1,0),(1.2,5.7,0),.5,.5,16);stab(0,dk,(1.2,5.7,0),(1.2,5.85,0),.62,.62,16)
    rohr(0,gb,[(3.9,2.4,0),(4.5,2.4,0),(4.5,.9,0),(4.5,.15,0)],.13,8);reif(0,rt,(4.5,1.5,-.4),.42,.42,.07,'z',18,6);stab(0,hell,(4.5,1.5,0),(4.5,1.5,-.42),.08,.08,8)
if TYP=='wartungstor':
    # Hubtür zum Generatorraum, 6 breit, 9 hoch, Mitte x 0, vorn z -.45
    quader(0,gr,-2.98,2.98,0,8.98,-.3,.35,.05)
    for y0,y1 in((.35,2.6),(2.9,5.5),(5.8,8.6)):quader(0,hell,-2.6,2.6,y0,y1,-.42,-.25,.08)
    for i in range(12):
        x=-2.9+i*.5;huelle(0,gb if i%2==0 else tin,[[(x,2.62,z),(x+.5,2.62,z),(x+.5,2.88,z),(x,2.88,z)] for z in(-.36,-.28)],False)
    for i in range(12):
        x=-2.9+i*.5;huelle(0,gb if i%2 else tin,[[(x,5.52,z),(x+.5,5.52,z),(x+.5,5.78,z),(x,5.78,z)] for z in(-.36,-.28)],False)
    schrift(0,tin,'N-07',(0,7.2,-.43),1.3,'v',.015);schrift(0,tin,'NUR WARTUNG',(0,4.2,-.43),.62,'v',.015)
    for s in(-1,1):
        for y in(.7,2.2,3.3,5.1,6.2,8.2):stab(0,chrom,(s*2.35,y,-.42),(s*2.35,y,-.48),.09,.07,8)
        quader(0,dk,s*1.6-.45,s*1.6+.45,1.2,1.5,-.62,-.4,.05)
if TYP=='kiste':
    # Zwei gestapelte Transportkisten auf 5 x 5 Grundfläche
    def kiste(y,w,h,t,m,dx=0,dz_=0):
        quader(0,m,dx-w,dx+w,y+.15,y+h-.1,dz_-t,dz_+t,.12);quader(0,dk,dx-w-.05,dx+w+.05,y+h*.68,y+h*.74,dz_-t-.05,dz_+t+.05,0)
        for s in(-1,1):
            for q in(-1,1):quader(0,dk,dx+s*w-.22,dx+s*w+.08*s+.14,y,y+h,dz_+q*t-.22,dz_+q*t+.22,.04)
            quader(0,hell,dx+s*w*.5-.2,dx+s*w*.5+.2,y+h*.58,y+h*.82,dz_-t-.16,dz_-t-.02,.03)
            rohr(0,rub,[(dx+s*(w+.05),y+h*.45,dz_-.6),(dx+s*(w+.28),y+h*.4,dz_-.5),(dx+s*(w+.28),y+h*.4,dz_+.5),(dx+s*(w+.05),y+h*.45,dz_+.6)],.08,6)
        for k in(-.35,.35):quader(0,dk,dx+w*k*1.9-.09,dx+w*k*1.9+.09,y+.1,y+h*.66,dz_-t-.08,dz_-t+.02,0)
    kiste(0,2.55,4.05,2.55,bl);kiste(4.05,1.75,2.1,1.3,gn,-.3,.5)
    quader(0,ws,-.95,.95,1.0,2.1,-2.62,-2.54,0);schrift(0,tin,'CRYO-07',(0,1.72,-2.63),.36,'v',.01);quader(0,rt,-.95,.95,1.05,1.2,-2.63,-2.55,0)
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(root/(TYP+'.blend')))
exec(compile((root/'export.py').read_text(encoding='utf8'),'export.py','exec'))
