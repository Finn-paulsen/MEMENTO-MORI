"""Kryoanlage 07: Druckschleuse, Aggregat, Terminal, Schränke. Maße in Spielvoxeln, vorn ist -z.
Aufruf: blender -b --factory-startup --python-exit-code 1 -P blender/anlage.py -- titanrahmen|titantuer|titanrad|aggregat|schwungrad|terminal|schaltschrank|spind|kiste|tank|wartungstor|wache|drehstuhl|waffengitter|aktenschrank|
   platte|luke|lukenklappe|funkenpfosten|kuehlventil|ventilrad|dienstpistole|taschenlampe|schutzhebel|
   steuerung|lasttafel|sicherkasten|patrone|pumpe|trennschalter|schott|sprechstelle|elauge|elhalter|
   druckstelle|druckstellek|kuehlrohre|lichtkasten|lichtkastenk|hydraulik|hydraulikk|elaugek
Schreibt blender/<typ>.blend und inhalt/js/<typ>-mesh.js. Gezeichnet in bvBild (spiel/blackveil-prologue.js)."""
import sys,math
from pathlib import Path
R0=Path(__file__).resolve().parent
exec(compile((R0/'basis.py').read_text(encoding='utf8'),'basis.py','exec'))
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
TYP=sys.argv[sys.argv.index('--')+1]
orig=[(0,0,0)];g=bpy.data.objects.new('Teil',None);bpy.context.collection.objects.link(g);g['joint']=0;groups=[g]
bpy.context.scene['typ']=TYP
# Technische Schrift statt der runenhaften Standardschrift, falls vorhanden
teile=(root/'teile.py').read_text(encoding='utf8');SCHRIFT='C:/Windows/Fonts/arialbd.ttf'
if Path(SCHRIFT).exists():teile=teile.replace("c.body=text;","c.body=text;c.font=bpy.data.fonts.load(SCHRIFT,check_existing=True);")
exec(compile(teile,'teile.py','exec'))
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
if TYP=='wache':
    # Überwachungsplatz, 13 breit. Sechs Bildflächen 3.5 x 2.0 bei x -4.1/0/4.1, y 5.75/8.25, z -1.32
    quader(0,dk,-6.6,6.6,3.0,9.75,-.45,0,.06)
    for x in(-6.3,-2.05,2.05,6.3):quader(0,gr,x-.14,x+.14,3.0,9.7,-.75,-.3,.03)
    for y in(4.35,7.0,9.6):quader(0,gr,-6.5,6.5,y-.1,y+.1,-.7,-.3,.03)
    for i,x in enumerate((-4.1,0,4.1)):
        for j,y in enumerate((5.75,8.25)):
            for a,b,c,d in((-1.98,1.98,1.0,1.18),(-1.98,1.98,-1.2,-1.0),(-1.98,-1.75,-1.05,1.05),(1.75,1.98,-1.05,1.05)):quader(0,kst2:=gr,x+a,x+b,y+c,y+d,-1.5,-.5,.05)
            quader(0,black,x-1.8,x+1.8,y-1.05,y+1.05,-1.3,-.5,0);quader(0,dk,x-1.3,x+1.3,y-.8,y+.8,-.7,-.3,.05)
            quader(0,lc if (i+j)%3 else la,x+1.5,x+1.7,y-1.14,y-1.07,-1.53,-1.49,0);schrift(0,ws,'0%d'%(j*3+i+1 if j else i+1),(x-1.6,y-1.11,-1.51),.16,'v',.006)
    # Tisch mit Bedienschräge
    huelle(0,gr,[[(x,.25,-1.9),(x,.25,-4.4),(x,2.7,-4.4),(x,2.95,-5.0),(x,3.12,-5.0),(x,3.65,-2.4),(x,3.65,-1.9)] for x in(-6.4,6.4)],False)
    quader(0,dk,-6.2,6.2,0,.28,-4.2,-1.9,.02)
    for x in(-6.45,6.45):huelle(0,dk,[[(q,0,-1.85),(q,0,-4.6),(q,2.7,-4.6),(q,2.9,-5.15),(q,3.25,-5.15),(q,3.85,-2.3),(q,3.85,-1.85)] for q in(x-.12,x+.12)],False)
    for k in(-4.2,0,4.2):
        quader(0,hell,k-1.8,k+1.8,.6,2.5,-4.46,-4.38,.03)
        for i in range(5):quader(0,dk,k-1.2,k+1.2,.9+i*.28,1.0+i*.28,-4.5,-4.44,0)
    T=lambda x,t,h:(x,3.12+.53*t+h*.98,-5.0+2.6*t-h*.2)
    def pl(m,x0,x1,t0,t1,h0,h1):huelle(0,m,[[T(x,t0,h0),T(x,t1,h0),T(x,t1,h1),T(x,t0,h1)] for x in(x0,x1)],False)
    pl(dk,-1.7,1.7,.12,.62,0,.05)
    for r in range(4):
        for k in range(12):x=-1.6+k*.268;pl(ws,x,x+.215,.15+r*.115,.24+r*.115,.04,.11)
    for s in(-1,1):
        pl(dk,s*3.9-1.5,s*3.9+1.5,.12,.85,0,.05)
        for r in range(3):
            for k in range(7):x=s*3.9-1.25+k*.38;pl([lc,hell,la,hell,hell,rt,hell][(k*2+r*3)%7],x,x+.24,.2+r*.22,.31+r*.22,.05,.11)
    p=T(2.15,.35,.05);stab(0,dk,p,(p[0],p[1]+.12,p[2]),.24,.2,14);stab(0,hell,(p[0],p[1]+.1,p[2]),(p[0]+.08,p[1]+.62,p[2]-.1),.05,.05,8);stab(0,rt,(p[0]+.08,p[1]+.6,p[2]-.1),(p[0]+.1,p[1]+.78,p[2]-.12),.1,.07,10)
    # Schwanenhalsmikrofon, Telefon, Becher
    rohr(0,dk,[(-2.15,3.4,-3.9),(-2.15,4.0,-3.9),(-2.1,4.35,-4.15),(-2.05,4.45,-4.5)],.04,8);stab(0,dk,(-2.05,4.45,-4.5),(-2.02,4.42,-4.8),.09,.07,10)
    quader(0,rt,5.55,6.15,3.4,3.75,-3.9,-2.9,.06);quader(0,rt,5.5,6.2,3.8,3.95,-3.95,-3.65,.05);quader(0,rt,5.5,6.2,3.8,3.95,-3.15,-2.85,.05);quader(0,rt,5.7,6.0,3.9,4.02,-3.9,-2.9,.04)
    stab(0,ws,(-5.7,3.5,-2.9),(-5.7,3.98,-2.9),.19,.22,16);stab(0,oel,(-5.7,3.97,-2.9),(-5.7,3.985,-2.9),.18,.18,14)
    for i in range(5):rohr(0,[rub,ku,rub,rt,rub][i],[(-5+i*2.4,9.6,-.35),(-5+i*2.4,10.3,-.3),(-4.7+i*2.4,11.0,-.2)],.1,6)
if TYP=='drehstuhl':
    le=mat('Stoff.sitz','23282b')
    for k in range(5):
        a=2*pi*k/5;stab(0,stahl,(0,.35,0),(1.15*cos(a),.22,1.15*sin(a)),.1,.07,8);stab(0,rub,(1.15*cos(a)-.08,.12,1.15*sin(a)),(1.15*cos(a)+.08,.12,1.15*sin(a)),.12,.12,10)
    stab(0,chrom,(0,.3,0),(0,1.85,0),.12,.09,12);quader(0,le,-1.0,1.0,1.85,2.2,-1.0,.95,.14);quader(0,dk,-.15,.15,1.8,3.0,.95,1.1,.03);quader(0,le,-.95,.95,2.7,4.7,.85,1.15,.14)
    for s in(-1,1):rohr(0,stahl,[(s*.95,1.95,.5),(s*1.2,2.0,.5),(s*1.2,2.95,.4),(s*1.2,2.95,-.5)],.07,8);quader(0,rub,s*1.2-.12,s*1.2+.12,2.95,3.08,-.6,.5,.04)
if TYP=='waffengitter':
    # Geräumter Waffenschrank, 7 breit, 8.6 hoch, 2.2 tief, rechte Gittertür steht offen
    quader(0,dk,-3.5,3.5,0,.3,-2.2,0,.03);quader(0,dk,-3.5,3.5,8.3,8.6,-2.2,0,.03);quader(0,gr,-3.5,3.5,.3,8.3,-.15,0,0)
    for x in(-3.4,0,3.4):quader(0,dk,x-.1,x+.1,.3,8.3,-2.15,-1.95,.02);quader(0,dk,x-.1,x+.1,.3,8.3,-.3,-.1,0)
    for s in(-1,1):quader(0,gr,s*3.42-.06,s*3.42+.06,.3,8.3,-2.1,0,0)
    # Leere Halterungen, dahinter sieht man an der Wand, was hier hing
    quader(0,holz,-3.2,3.2,1.0,1.3,-1.3,-.2,.03);quader(0,holz,-3.2,3.2,4.6,4.85,-1.0,-.2,.03)
    for i in range(8):
        x=-2.8+i*.8;quader(0,rub,x-.2,x-.1,1.3,1.6,-1.25,-.4,.02);quader(0,rub,x+.1,x+.2,1.3,1.6,-1.25,-.4,.02);quader(0,tin,x-.09,x+.09,1.4,6.0,-.17,-.14,0);stab(0,rub,(x-.2,4.95,-.95),(x+.2,4.95,-.95),.05,.05,6)
    quader(0,hell,-3.2,3.2,6.6,6.72,-1.9,-.15,.01)
    for x in(-2.6,-1.7):quader(0,gn,x-.4,x+.35,6.72,7.3,-1.4,-.6,.04)
    def gitter(x0,x1,z0,z1):
        P=lambda t,y:(x0+(x1-x0)*t,y,z0+(z1-z0)*t)
        for t in(0,1):stab(0,dk,P(t,.35),P(t,8.25),.09,.09,8)
        for y in(.35,4.3,8.25):stab(0,dk,P(0,y),P(1,y),.08,.08,8)
        for i in range(1,9):stab(0,stahl,P(i/9,.35),P(i/9,8.25),.035,.035,5)
    gitter(-3.35,-.1,-2.2,-2.2);gitter(3.35,4.55,-2.2,-5.1)
    quader(0,gb,-2.7,-.8,5.2,6.0,-2.3,-2.24,0);schrift(0,tin,'WAFFEN',(-1.75,5.6,-2.31),.46,'v',.008)
if TYP=='aktenschrank':
    quader(0,gr,-1.3,1.3,.15,5.4,-2.0,0,.05);quader(0,dk,-1.2,1.2,0,.2,-1.9,0,0)
    for i in range(4):
        y=.3+i*1.27;o=-1.25 if i==2 else 0;quader(0,hell,-1.2,1.2,y,y+1.17,-2.1+o,-1.98+o,.03);stab(0,chrom,(-.35,y+.7,-2.2+o),(.35,y+.7,-2.2+o),.05,.05,8);quader(0,ws,-.3,.3,y+.85,y+1.05,-2.13+o,-2.09+o,0)
        if o:
            for s in(-1,1):quader(0,gr,s*1.12-.04,s*1.12+.04,y+.1,y+.95,-2.0+o,-1.9,0)
            quader(0,gr,-1.1,1.1,y+.08,y+.14,-2.0+o,-1.9,0)
            for k in range(6):quader(0,[ivory,gb,ivory,ws,ivory,rt][k],-.95,.95,y+.15,y+1.0+.05*(k%3),-3.1+k*.17,-3.03+k*.17,0)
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
if TYP=='platte':
    # Lose Wandplatte vor der Wartungsnische, unten Mitte ist der Drehpunkt. 5.6 breit, 8 hoch, rechts unten aufgebogen
    P=[(-2.8,0),(-2.8,8),(2.8,8),(2.8,3.4),(1.5,2.9),(.9,1.7),(.3,1.2),(.1,0)]
    huelle(0,gr,[[(x,y,z) for x,y in P] for z in(-.22,0)],False)
    huelle(0,dk,[[(x*.9,.35+y*.88,z) for x,y in P[:4]+[(1.6,3.3),(.6,2.0),(0,1.5),(-.1,0)]] for z in(-.27,-.2)],False)
    # Der aufgebogene Zipfel
    huelle(0,hell,[[(2.8,3.4,-.2),(1.5,2.9,-.2),(.9,1.7,-.2),(1.0,1.6,-.05),(1.6,2.8,-.05),(2.8,3.3,-.05)],[(2.9,2.5,-1.1),(2.0,1.9,-1.35),(1.5,1.1,-1.2),(1.55,1.05,-1.1),(2.05,1.8,-1.25),(2.9,2.4,-1.0)]],False)
    for x,y in((-2.5,.4),(-2.5,4),(-2.5,7.6),(2.5,7.6),(2.5,4.3),(0,7.6)):stab(0,hell,(x,y,-.36),(x,y,-.2),.13,.13,6)
    for k in range(6):quader(0,[gb,tin][k%2],-2.2+k*.75,-1.45+k*.75,6.55,6.85,-.3,-.25,0)
    schrift(0,ws,'WARTUNG',(0,5.6,-.29),.72,'v',.012)
    for k in range(4):quader(0,tin,-1.6,1.4,4.0+k*.3,4.12+k*.3,-.29,-.25,0)
if TYP=='luke':
    # Rahmen der Deckenluke, 7 x 9, y 0 ist die Decke. Klappen kommen einzeln
    for s in(-1,1):
        quader(0,dk,s*3.5-.35,s*3.5+.35,-.35,.1,-4.85,4.85,.05);quader(0,dk,-3.85,3.85,-.35,.1,s*4.5-.35,s*4.5+.35,.05)
        for k in range(10):quader(0,[gb,tin][k%2],s*3.5-.25,s*3.5+.25,-.4,-.34,-4.5+k*.9,-3.6+k*.9,0)
        stab(0,la,(s*3.5,-.35,4.5),(s*3.5,-.75,4.5),.28,.2,12);stab(0,la,(-s*3.5,-.35,-4.5),(-s*3.5,-.75,-4.5),.28,.2,12)
        for z in(-2.6,2.6):rohr(0,stahl,[(s*3.3,2.2,z),(s*3.3,.2,z)],.14,8)
if TYP=='lukenklappe':
    # Halbe Klappe, Scharnier entlang z bei x 0, reicht bis x 3.3
    quader(0,gr,.02,3.28,-.2,.02,-4.1,4.1,.04)
    for z in(-3,-1,1,3):quader(0,dk,.15,3.1,-.34,-.18,z-.14,z+.14,.03)
    quader(0,dk,2.9,3.28,-.34,-.18,-4.1,4.1,.02);stab(0,stahl,(0,-.1,-4.1),(0,-.1,4.1),.16,.16,10)
    schrift(0,ws,'07-D',(1.6,-.05,-4.12),.18,'v',.01)
if TYP=='funkenpfosten':
    # Pfosten der Entladeschleuse, vorn (-z) zeigt zum Durchgang. 8 hoch
    quader(0,dk,-.9,.9,0,.5,-.9,.9,.06);quader(0,gr,-.55,.55,.5,8.2,-.2,.8,.06);quader(0,dk,-.7,.7,8.0,8.5,-.6,.9,.05)
    for i in range(7):
        y=1.2+i*1.02;dz_=.0
        for k in range(3):reif(0,ku,(0,y+k*.13,-.45),.36-.02*k,.36-.02*k,.06,'y',18,6)
        stab(0,ws,(0,y-.2,-.45),(0,y+.5,-.45),.2,.2,12);stab(0,hell,(0,y+.13,-.7),(0,y+.13,-1.05),.12,.05,8)
    rohr(0,gummi,[(.35,.5,.85),(.35,4,.95),(.2,7.9,.95)],.12,8);rohr(0,rt,[(-.35,.5,.85),(-.35,4.2,1.0),(-.2,7.9,.95)],.1,8)
    quader(0,gb,-.5,.5,3.9,4.7,.8,.88,0)
if TYP=='kuehlventil':
    # Kühlleitung an der Wand (z 0), das Handrad kommt einzeln. Höhe der Achse 4.8
    rohr(0,bl,[(-.0,10.5,-.75),(0,6.6,-.75),(0,5.6,-.75)],.42,14);rohr(0,bl,[(0,4.0,-.75),(0,1.2,-.75),(.35,.75,-.75),(4.0,.6,-.75)],.42,14)
    for y in(5.75,3.85,8.6,2.1):stab(0,dk,(0,y-.16,-.75),(0,y+.16,-.75),.64,.64,18)
    dz(gr,0,4.8,[(-1.35,.001),(-1.35,.5),(-1.15,.82),(-.35,.82),(-.2,.5),(-.2,.001)],28);stab(0,hell,(0,4.8,-1.3),(0,4.8,-1.95),.16,.16,10)
    for y in(8.6,2.1):quader(0,dk,-.7,.7,y-.12,y+.12,-.75,0,.03)
    quader(0,gb,-1.0,1.0,6.75,7.45,-1.24,-1.16,0);schrift(0,tin,'KÜHLUNG',(0,7.1,-1.25),.42,'v',.01)
if TYP=='ventilrad':
    reif(0,rt,(0,0,0),1.0,1.0,.13,'z',32,8);stab(0,dk,(0,0,-.14),(0,0,.16),.26,.26,14)
    for k in range(5):
        a=2*pi*k/5+.3;stab(0,rt,(.15*cos(a),.15*sin(a),0),(.95*cos(a),.95*sin(a),0),.09,.08,8)
if TYP=='dienstpistole':
    # Etwa 1.5 lang, Lauf nach -z, Mitte im Griffansatz
    quader(0,dk,-.075,.075,.08,.27,-.62,.36,.02);quader(0,gr,-.07,.07,-.04,.09,-.5,.32,.015)
    huelle(0,tin,[[(x,.06,.05),(x,.06,.34),(x,-.5,.47),(x,-.52,.2)] for x in(-.07,.07)],False)
    rohr(0,dk,[(0,-.02,-.16),(0,-.2,-.14),(0,-.21,.03),(0,-.05,.08)],.025,6)
    stab(0,tin,(0,.17,-.62),(0,.17,-1.35),.1,.1,14);stab(0,dk,(0,.17,-1.35),(0,.17,-1.38),.1,.07,14)
    quader(0,hell,-.02,.02,.27,.32,-.58,-.52,0);quader(0,hell,-.05,.05,.27,.32,.26,.32,0)
if TYP=='taschenlampe':
    # Liegt auf dem Boden, Licht nach -z
    stab(0,dk,(0,.17,-.35),(0,.17,.85),.15,.15,16);stab(0,tin,(0,.17,.05),(0,.17,.6),.165,.165,16);stab(0,dk,(0,.17,-.75),(0,.17,-.35),.27,.17,18)
    stab(0,mat('Glut.lampe','fff0cc'),(0,.17,-.77),(0,.17,-.74),.235,.235,18);quader(0,rt,-.05,.05,.31,.37,-.2,-.05,.01);stab(0,hell,(0,.17,.85),(0,.17,.92),.16,.12,14)
if TYP=='schutzhebel':
    # Tafel hinter dem Protokollhebel, Mitte ist der Hebel, Wand bei z 0
    quader(0,dk,-1.5,1.5,-1.9,2.1,-.18,0,.05);quader(0,rt,-1.35,1.35,1.35,1.95,-.22,-.16,.02);schrift(0,ws,'PROTOKOLL 07',(0,1.65,-.23),.36,'v',.01)
    for s in(-1,1):
        for k in range(6):quader(0,[gb,tin][k%2],s*1.25-.12,s*1.25+.12,-1.75+k*.5,-1.25+k*.5,-.21,-.16,0)
if TYP=='steuerung':
    # Steuerpult N-07 an der Wand (z 0). Bildfläche 5.6 x 3.2 um y 6.6, z -1.02, wird im Spiel beschrieben
    quader(0,gr,-3.3,3.3,4.6,8.7,-.9,0,.12)
    for a,b,c,d in((-3.3,3.3,8.25,8.7),(-3.3,3.3,4.55,5.0),(-3.3,-2.85,5.0,8.25),(2.85,3.3,5.0,8.25)):quader(0,dk,a,b,c,d,-1.15,-.85,.05)
    huelle(0,gr,[[(x,0,0),(x,0,-1.5),(x,2.9,-1.5),(x,3.5,-2.3),(x,3.75,-2.3),(x,4.6,-.9),(x,4.6,0)] for x in(-2.9,2.9)],False)
    q=lambda x,t,h:(x,3.75+.85*t+h*.85,-2.3+1.4*t-h*.52)
    def pl(m,x0,x1,t0,t1,h0,h1):huelle(0,m,[[q(x,t0,h0),q(x,t1,h0),q(x,t1,h1),q(x,t0,h1)] for x in(x0,x1)],False)
    pl(dk,-2.5,2.5,.12,.85,0,.05)
    for r in range(2):
        for k in range(8):pl([ws,ws,gb,ws,rt,ws,gn,ws][(k+r*3)%8],-2.2+k*.42,-1.92+k*.42,.2+r*.3,.4+r*.3,.05,.17)
    for k in range(3):x=1.5+k*.35;stab(0,[rt,gb,gn][k],q(x,.5,.04),q(x,.5,.24),.12,.1,12)
    for x in(-2.6,2.6):rohr(0,gummi,[(x,8.6,-.4),(x,10.5,-.4)],.16,8)
    quader(0,gb,-2.0,2.0,1.1,1.9,-1.55,-1.48,0);schrift(0,tin,'N-07 STEUERUNG',(0,1.5,-1.56),.36,'v',.01)
if TYP=='lasttafel':
    # Lastverteilung an der Wand (z 0), 5 breit. Drei Hebel bei x -1.55, 0, 1.55, Höhe 4.9
    quader(0,gr,-2.5,2.5,2.5,8.3,-.35,0,.1);quader(0,dk,-2.35,2.35,2.7,8.1,-.4,-.3,.04)
    for x in(-1.55,0,1.55):
        quader(0,gr,x-.68,x+.68,3.6,6.3,-.5,-.36,.05);quader(0,ws,x-.62,x+.62,6.42,6.95,-.48,-.38,.02)
        stab(0,dk,(x,3.2,-.36),(x,3.2,-.56),.2,.2,14)
        rohr(0,gummi,[(x,8.1,-.2),(x,10.5,-.2)],.13,8)
    quader(0,gb,-2.2,2.2,7.2,7.95,-.46,-.38,0);schrift(0,tin,'LASTVERTEILUNG',(0,7.57,-.47),.4,'v',.01)
    for s in(-1,1):
        for y in(2.75,8.05):stab(0,hell,(s*2.2,y,-.36),(s*2.2,y,-.46),.09,.09,6)
if TYP=='schott':
    # Notschott zum Sicherheitsraum, 6 breit, 9 hoch, Mitte x 0, vorn z -.45. Griffleiste unten zum Hochstemmen
    quader(0,dk,-2.98,2.98,0,8.98,-.3,.35,.05)
    for s in(-1,1):quader(0,gr,*sorted((s*.12,s*2.7)),.75,8.6,-.44,-.25,.1)
    for y in(2.1,4.4,6.7):quader(0,hell,-2.98,2.98,y-.22,y+.22,-.56,-.28,.06)
    for y in(2.1,4.4,6.7):
        for x in(-2.6,-1.3,0,1.3,2.6):stab(0,dk,(x,y,-.55),(x,y,-.64),.11,.1,6)
    for i in range(12):
        x=-2.98+i*.4967;huelle(0,gb if i%2==0 else tin,[[(x,.08,z),(x+.4967,.08,z),(x+.4967,.62,z),(x,.62,z)] for z in(-.42,-.28)],False)
    quader(0,rt,-1.7,1.7,.95,1.2,-.95,-.72,.06)
    for x in(-1.6,1.6):quader(0,rt,x-.1,x+.1,.95,1.2,-.8,-.3,.03)
    quader(0,rt,-1.7,1.7,5.0,6.05,-.5,-.4,.04);schrift(0,ws,'GESPERRT',(0,5.32,-.52),.62,'v',.015)
    schrift(0,tin,'S-07',(1.5,7.35,-.46),.8,'v',.015)
if TYP=='sprechstelle':
    # Sprechstelle, Mitte y 0 auf Höhe der Bedienung, Wand bei z 0. Auge bei y 1.35, Anzeige bei y 2.45, Handplatte bei y -.9
    quader(0,gr,-1.3,1.3,-2.2,3.1,-.32,0,.14);quader(0,dk,-1.12,1.12,-1.95,2.95,-.42,-.28,.08)
    dz(hell,0,1.35,[(-.62,.3),(-.62,.42),(-.5,.56),(-.38,.56),(-.38,.3)],40)
    quader(0,dk,-1.05,1.05,2.05,2.85,-.46,-.4,.03)
    for i in range(6):quader(0,tin,-.75,.75,.22+i*.1,.27+i*.1,-.45,-.4,0)
    for a,b,c,d in((-.82,.82,-.12,-.02),(-.82,.82,-1.78,-1.68),(-.82,-.7,-1.7,-.1),(.7,.82,-1.7,-.1)):quader(0,hell,a,b,c,d,-.56,-.4,.02)
    # Umriss einer Hand
    quader(0,tin,-.3,.3,-1.45,-.95,-.64,-.6,.1)
    for x,l in((-.24,.42),(-.08,.52),(.08,.5),(.24,.38)):quader(0,tin,x-.06,x+.06,-1.0,-.95+l,-.64,-.6,.03)
    huelle(0,tin,[[(.26,-1.3,z),(.32,-1.38,z),(.54,-1.05,z),(.46,-.99,z)] for z in(-.64,-.6)],False)
    rohr(0,gummi,[(-.9,3.0,-.15),(-.9,3.6,-.15),(-.9,5.6,-.12)],.09,8);rohr(0,gummi,[(-.6,3.0,-.15),(-.6,3.6,-.15),(-.6,5.6,-.12)],.07,8)
if TYP=='elauge':
    # Kugelauge, Mitte (0,0,0), Blick nach -z. Der Leuchtring kommt aus dem Spiel
    dz(gr,0,0,[(-.62,.42),(-.55,.55),(-.35,.7),(0,.78),(.35,.7),(.62,.47),(.75,.2),(.78,.001),(-.62,.001)],40)
    dz(dk,0,0,[(-.82,.3),(-.82,.36),(-.6,.5),(-.5,.5),(-.5,.3)],40)
    for s in(-1,1):stab(0,hell,(s*.74,0,0),(s*.9,0,0),.16,.13,14)
    for k in range(6):
        a=2*pi*k/6;stab(0,dk,(.6*cos(a),.6*sin(a),.38),(.66*cos(a),.66*sin(a),.44),.05,.05,6)
if TYP=='elhalter':
    # Deckenhalter, Ursprung an der Decke, Augenmitte bei y -1.75
    quader(0,dk,-.75,.75,-.16,0,-.75,.75,.05);stab(0,gr,(0,-.1,0),(0,-.75,0),.24,.2,16);quader(0,gr,-1.08,1.08,-.92,-.7,-.2,.2,.05)
    for s in(-1,1):quader(0,gr,*sorted((s*.92,s*1.08)),-1.95,-.72,-.2,.2,.04)
    for x in(-.55,.55):
        for z in(-.55,.55):stab(0,hell,(x,-.14,z),(x,-.24,z),.08,.07,6)
    rohr(0,gummi,[(.3,-.05,.3),(.5,-.5,.35),(.95,-.95,.25),(1.05,-1.5,.1)],.05,8)
if TYP in('druckstelle','druckstellek'):
    # Rohrschelle mit Prüfstutzen am Kühlrohr. Rohr läuft entlang x, Achse in (0,0,0), Rohrradius .34. Mit k: aufgeplatzt
    k=TYP[-1]=='k'
    def ring(m,x0,x1,r,f=.08):
        ob=dz(m,0,0,[(x0,.3),(x0,r-f),(x0+f,r),(x1-f,r),(x1,r-f),(x1,.3)],32);ob.rotation_euler=(0,0,pi/2);return ob
    for a in(-1,1):
        ring(dk,*sorted((a*.95,a*1.25)),.62)
        for i in range(8):
            q=2*pi*i/8+.2;stab(0,hell,(a*1.24,.5*cos(q),.5*sin(q)),(a*1.36,.5*cos(q),.5*sin(q)),.07,.06,6)
    if not k:
        ring(gb,-.92,.92,.5,.05)
        for x in(-.6,0,.6):ring(tin,x-.11,x+.11,.515,.01)
        stab(0,hell,(0,-.45,0),(0,-.8,0),.2,.2,12);stab(0,rt,(0,-.78,0),(0,-.98,0),.3,.26,14);ring(lc,-.93,-.86,.53,.01);ring(lc,.86,.93,.53,.01)
    else:
        ring(gb,-.92,-.55,.5,.05);ring(gb,.62,.92,.5,.05);ring(tin,-.56,-.48,.44,.02);ring(tin,.54,.63,.44,.02)
        # Aufgebogenes Blech, oben hält es noch
        huelle(0,dk,[[(x,.36,-.28),(x,.36,.28),(x,.43,.28),(x,.43,-.28)] for x in(-.5,.56)],False)
        for q,l,b,o in((-.5,.95,.24,.25),(.7,.75,.2,-.2),(2.3,1.05,.22,.1),(3.6,.8,.26,-.1)):
            c,e=cos(q),sin(q);P=lambda r,x:(x,-r*abs(c)*.9-.1,r*e);huelle(0,hell,[[P(.4,o-b),P(.4,o+b),P(.46,o+b),P(.46,o-b)],[P(l,o*2.4-b*.35),P(l,o*2.4+b*.35),P(l+.05,o*2.4+b*.35),P(l+.05,o*2.4-b*.35)]],False)
        for i in range(11):
            x=-.95+i*.19;h=.28+.3*abs(sin(i*2.3));stab(0,ws,(x,-.42,.12*sin(i*1.7)),(x,-.42-h,.12*sin(i*1.7)),.07,.012,6)
if TYP=='kuehlrohre':
    # Kühlverteiler an der Wand (z 0), 7.6 breit. Drei Stränge bei x -2.3, 0, 2.3, Handräder bei y 4.8, z -1.75. Uhr bei y 8
    quader(0,gr,-3.8,3.8,1.4,9.3,-.18,0,.06)
    for y in(1.6,9.1):
        for x in(-3.55,3.55):stab(0,hell,(x,y,-.16),(x,y,-.28),.12,.1,6)
    stab(0,bl,(-3.6,2.2,-.75),(3.6,2.2,-.75),.5,.5,20)
    for a in(-1,1):stab(0,dk,(a*3.45,2.2,-.75),(a*3.75,2.2,-.75),.68,.68,20)
    for x in(-2.3,0,2.3):
        rohr(0,bl,[(x,2.3,-.75),(x,3.4,-.75),(x,4.1,-.75)],.36,14)
        rohr(0,bl,[(x,5.5,-.75),(x,6.4,-.75),(x*1.0,6.9,-.75)] if x else [(0,5.5,-.75),(0,6.0,-.75),(0,6.5,-.75)],.36,14)
        for y in(3.0,4.0,5.6):stab(0,dk,(x,y-.13,-.75),(x,y+.13,-.75),.56,.56,18)
        dz(gr,x,4.8,[(-1.3,.001),(-1.3,.42),(-1.1,.7),(-.4,.7),(-.25,.42),(-.25,.001)],26);stab(0,hell,(x,4.8,-1.25),(x,4.8,-1.8),.14,.14,10)
        quader(0,ws,x-1.05,x+1.05,3.05,3.5,-1.34,-1.28,.02);stab(0,dk,(x,3.28,-1.3),(x,3.28,-1.0),.1,.1,8)
    for a in(-1,1):rohr(0,bl,[(a*2.3,6.7,-.75),(a*2.3,8.4,-.75),(a*2.3,10.6,-.75)],.36,14);stab(0,dk,(a*2.3,8.9,-.75),(a*2.3,9.2,-.75),.56,.56,18)
    rohr(0,bl,[(0,6.3,-.75),(0,6.7,-.7),(0,7.2,-.45)],.3,12)
    dz(hell,0,8.0,[(-.75,.98),(-.75,1.1),(-.5,1.2),(-.1,1.2),(-.1,.9),(-.6,.9)],40);dz(dk,0,8.0,[(-.58,.001),(-.58,.95),(-.3,.95),(-.3,.001)],32)
    for x,t in((-2.3,'WEST'),(0,'MITTE'),(2.3,'OST')):schrift(0,tin,t,(x,3.27,-1.35),.34,'v',.01)
    quader(0,gb,-1.75,1.75,9.45,10.05,-.2,-.1,0);schrift(0,tin,'KÜHLVERTEILER',(0,9.75,-.21),.4,'v',.01)
if TYP in('lichtkasten','lichtkastenk'):
    # Lichtverteiler an der Wand (z 0), 3 breit, y 3 bis 7.4. Mit k: Tür verbogen, Klemmen verbrannt
    k=TYP[-1]=='k'
    quader(0,gr,-1.5,1.5,3.0,7.4,-.55,0,.08);quader(0,tin if k else dk,-1.32,1.32,3.18,7.22,-.6,-.5,.02)
    for x in(-.9,-.3,.3,.9):rohr(0,gummi,[(x,7.3,-.28),(x,8.4,-.28),(x,10.6,-.28)],.1,8)
    if not k:
        quader(0,gr,-1.38,1.38,3.12,7.28,-.72,-.58,.06);quader(0,gb,-.95,.95,5.9,6.6,-.78,-.7,.02);schrift(0,tin,'LICHT',(0,6.25,-.79),.46,'v',.01)
        huelle(0,gb,[[(-.42,4.2,z),(.42,4.2,z),(0,5.0,z)] for z in(-.78,-.7)],False);huelle(0,tin,[[(.06,4.85,z),(-.14,4.52,z),(.0,4.52,z),(-.08,4.27,z),(.14,4.6,z),(.0,4.6,z)] for z in(-.8,-.76)],False)
        quader(0,dk,1.08,1.24,4.9,5.6,-.86,-.7,.03)
        for y in(3.6,6.8):stab(0,hell,(-1.42,y-.2,-.66),(-1.42,y+.2,-.66),.08,.08,8)
        quader(0,la,-.85,-.55,3.45,3.65,-.78,-.7,.01);quader(0,la,.55,.85,3.45,3.65,-.78,-.7,.01)
    else:
        # Tür hängt schief an der unteren Angel
        T=lambda u,v,w:(-1.42-u*.82-w*.2,3.2+v*.95-u*.42,-.62-u*1.35+w*.55)
        huelle(0,gr,[[T(0,0,w),T(1.7,0,w),T(1.6,3.9,w),T(0,3.9,w)] for w in(0,.18)],False)
        for x in(-.9,-.3,.3,.9):
            quader(0,dk,x-.2,x+.2,4.3,5.9,-.78,-.58,.03);quader(0,ku,x-.09,x+.09,5.9,6.2,-.72,-.6,.01)
        for x,a in((-.8,-.5),(-.25,.3),(.35,-.2),(.85,.5)):
            rohr(0,gummi,[(x,7.0,-.62),(x+a*.3,6.3,-1.0),(x+a,5.4,-1.25)],.07,7);stab(0,ku,(x+a,5.42,-1.25),(x+a*1.15,5.15,-1.3),.045,.02,6)
        for i in range(9):
            q=2*pi*i/9;stab(0,tin,(.1,5.0,-.61),(.1+1.15*cos(q),5.0+1.5*sin(q),-.6),.3,.03,6)
if TYP in('hydraulik','hydraulikk'):
    # Zylinder, der das Schott hebt. Wand bei z 0, y .6 bis 9.6. hydraulikk: Schlauch abgerissen
    k=TYP=='hydraulikk'
    for y in(1.0,6.4):quader(0,dk,-.75,.75,y-.3,y+.3,-.95,0,.06)
    stab(0,gr,(0,.7,-.62),(0,6.7,-.62),.5,.5,24);stab(0,gb,(0,3.0,-.62),(0,3.7,-.62),.53,.53,24);stab(0,hell,(0,6.7,-.62),(0,9.5,-.62),.2,.2,16);quader(0,dk,-.4,.4,9.3,9.8,-.95,0,.06)
    stab(0,dk,(0,.6,-.62),(0,.9,-.62),.6,.6,24);stab(0,dk,(0,6.55,-.62),(0,6.85,-.62),.6,.6,24)
    schrift(0,tin,'HYDRAULIK',(0,5.4,-1.14),.3,'v',.01)
    stab(0,ku,(0,2.0,-1.0),(0,2.0,-1.35),.16,.16,10);stab(0,ku,(.0,8.0,-.1),(.95,8.0,-.35),.12,.12,10)
    if not k:rohr(0,rt,[(0,2.0,-1.3),(.35,2.1,-1.75),(.95,3.2,-1.6),(1.05,5.0,-1.1),(.95,7.0,-.7),(.95,8.0,-.35)],.17,10)
    else:
        rohr(0,rt,[(0,2.0,-1.3),(.2,1.8,-1.65),(.5,1.2,-1.75),(.75,.35,-1.7)],.17,10);rohr(0,rt,[(.95,8.0,-.35),(1.0,7.0,-.7),(1.1,5.9,-1.0),(1.5,5.2,-1.2)],.17,10)
        quader(0,oel,-.9,1.7,.01,.05,-2.6,-.3,.01);quader(0,oel,-.2,.2,.05,1.9,-1.14,-1.1,.01)
if TYP=='elaugek':
    # Zerschossenes Kugelauge, dieselben Maße wie elauge
    dz(gr,0,0,[(-.5,.42),(-.45,.6),(-.35,.7),(0,.78),(.35,.7),(.62,.47),(.75,.2),(.78,.001),(-.2,.001)],40);dz(tin,0,0,[(-.46,.001),(-.46,.44),(-.2,.44),(-.2,.001)],32)
    for i in range(9):
        q=2*pi*i/9+.2*sin(i*3);r=.3+.16*abs(sin(i*2.1));huelle(0,dk if i%3 else lc,[[(.52*cos(q-.2),.52*sin(q-.2),z),(.52*cos(q+.2),.52*sin(q+.2),z),(r*cos(q),r*sin(q),z-.12)] for z in(-.55,-.5)],False)
    for a,b,c in((.2,-.5,-1.2),(-.25,-.7,-1.0),(.05,-.9,-.8)):rohr(0,gummi,[(a*.3,-.1,-.4),(a,b*.5,c),(a*1.3,b,c*.8)],.05,6);stab(0,ku,(a*1.3,b,c*.8),(a*1.4,b-.15,c*.78),.035,.01,6)
    for s in(-1,1):stab(0,hell,(s*.74,0,0),(s*.9,0,0),.16,.13,14)
if TYP=='sicherkasten':
    # Offener Sicherungskasten, Mitte ist die Patrone, Wand bei z 0
    quader(0,gr,-1.0,1.0,-1.3,1.3,-.12,0,.04)
    for a,b,c,d in((-1.0,1.0,1.15,1.3),(-1.0,1.0,-1.3,-1.15),(-1.0,-.86,-1.15,1.15),(.86,1.0,-1.15,1.15)):quader(0,gr,a,b,c,d,-.6,0,.03)
    huelle(0,gr,[[(.96,y,-.58),(1.02,y,-.5),(2.5,y,-1.5),(2.46,y,-1.6)] for y in(-1.3,1.3)],False)
    for y in(-.62,.62):quader(0,ws,-.42,.42,y-.16,y+.16,-.3,-.1,.03);quader(0,ku,-.26,.26,y-.09,y+.09,-.46,-.28,.02)
    rohr(0,rt,[(-.3,.7,-.2),(-.6,1.0,-.2),(-.5,1.3,-.3),(-.5,6,-.2)],.09,8);rohr(0,gummi,[(.3,.7,-.2),(.5,1.0,-.2),(.4,1.3,-.3),(.4,6,-.2)],.09,8)
if TYP=='patrone':
    stab(0,ws,(0,-.5,0),(0,.5,0),.24,.24,18);stab(0,ku,(0,-.78,0),(0,-.46,0),.27,.27,18);stab(0,ku,(0,.46,0),(0,.78,0),.27,.27,18);stab(0,rt,(0,-.12,0),(0,.12,0),.25,.25,18)
if TYP=='pumpe':
    # Kreiselpumpe auf Sockel, Ansaugkorb vorn unten. Manometer 1.9 x 1.9 um (0, 6.4, -1.42), Zifferblatt kommt aus dem Spiel
    quader(0,dk,-3.0,3.0,0,.6,-1.9,3.0,.08)
    dz(bl,0,2.6,[(-1.0,.001),(-1.0,1.55),(-.7,1.9),(.5,1.9),(.8,1.55),(.8,.001)],40)
    stab(0,dk,(0,2.6,.8),(0,2.6,1.2),.6,.6,16);stab(0,gn,(0,2.6,1.2),(0,2.6,3.2),1.35,1.35,24)
    for k in range(12):a=2*pi*k/12;stab(0,gn,(1.35*cos(a),2.6+1.35*sin(a),1.4),(1.35*cos(a),2.6+1.35*sin(a),3.0),.1,.1,6)
    for k in range(10):a=2*pi*k/10;stab(0,hell,(1.7*cos(a),2.6+1.7*sin(a),-.72),(1.7*cos(a),2.6+1.7*sin(a),-.95),.12,.12,6)
    # Ansaugstutzen mit Gitter
    dz(dk,0,2.6,[(-1.75,.62),(-1.75,.98),(-.95,.98),(-.95,.62)],28);stab(0,tin,(0,2.6,-1.02),(0,2.6,-1.08),.62,.62,20)
    for k in range(-2,3):quader(0,hell,k*.24-.035,k*.24+.035,2.05,3.15,-1.78,-1.7,0)
    # Druckleitung zur Decke
    rohr(0,bl,[(1.6,3.2,0),(2.2,3.6,0),(2.3,5,0),(2.3,10.5,0)],.42,14)
    for y in(5.0,8.0):stab(0,dk,(2.3,y-.16,0),(2.3,y+.16,0),.62,.62,18)
    rohr(0,ku,[(2.3,5.6,-.3),(1.2,5.2,-.8),(0,5.0,-1.0),(0,5.5,-1.1)],.1,8)
    quader(0,dk,-1.15,1.15,5.25,7.55,-1.36,-.95,.12);stab(0,dk,(0,4.3,-.6),(0,5.4,-1.1),.18,.18,8)
    for s in(-1,1):stab(0,gr,(s*2.2,.6,2.2),(s*.9,1.9,2.2),.2,.2,8)
    quader(0,gb,-2.4,-.9,.75,1.35,-1.96,-1.9,0);schrift(0,tin,'P-07',(-1.65,1.05,-1.97),.4,'v',.01)
if TYP=='trennschalter':
    # Hinter dem Hebel der Notbatterie, Mitte ist der Hebel, Wand bei z 0
    quader(0,gr,-1.5,1.5,-1.9,2.1,-.18,0,.05);quader(0,gb,-1.35,1.35,1.35,1.95,-.22,-.16,.02);schrift(0,tin,'NOTBATTERIE',(0,1.65,-.23),.34,'v',.01)
    huelle(0,gb,[[(-.35,-1.75,z),(.35,-1.75,z),(0,-1.15,z)] for z in(-.22,-.17)],False)
    for x in(-1.1,1.1):rohr(0,gummi,[(x,-1.8,-.1),(x,-3.5,-.15),(x,-6.8,-.2)],.13,8)
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(root/(TYP+'.blend')))
exec(compile((root/'export.py').read_text(encoding='utf8'),'export.py','exec'))
