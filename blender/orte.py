"""Gläserne Wüste (gw_) und Helios (hl_). Maße in Spielvoxeln, y 0 ist der Boden, vorn ist -z.
Aufruf: blender -b --factory-startup --python-exit-code 1 -P blender/orte.py -- alle | gw_rumpf hl_ring ...
Werkzeuge und Farben kommen aus neon.py. Aufgestellt wird alles in js/orte-neu.js."""
import sys
from pathlib import Path
from math import sin,cos,pi,sqrt
_n=(Path(__file__).resolve().parent/'neon.py').read_text(encoding='utf8')
exec(compile(_n[:_n.index("arg=sys.argv[")],str(Path(__file__).resolve()),'exec'))
B.clear()
def bau(f):B[f.__name__]=f;return f
FARBEN.update({'alu':('Lack.alu','a3abad'),'innen':('Stoff.kabine','8b8b80'),'kohle':('Holz.kohle','1a1512'),'gl1':('Rauchglas.wueste','4a7f86'),'gl2':('Rauchglas.tief','23474f'),'bern':('Rauchglas.bernstein','8a5a26'),
 'sitzb':('Stoff.sitz','27405c'),'beton':('Beton','77756f'),'beton2':('Beton.dunkel','4d4c49'),'kera':('Lack.keramik','7a4a33'),'warn':('Lack.warn','c58a16')})
def txt(m,text,mitte,hoehe,a=0,tiefe=.03):
    # Schrift auf einer Fläche, a ist die Drehung um die Senkrechte, 0 ist von -z aus lesbar
    c=bpy.data.curves.new('t','FONT');c.body=text;c.font=bpy.data.fonts.load(SCHRIFT,check_existing=True);c.size=hoehe;c.align_x='CENTER';c.align_y='CENTER';c.extrude=tiefe;c.resolution_u=1
    o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);bpy.context.view_layer.update();me=o.to_mesh()
    P=[(-p.co.x,p.co.y,-p.co.z) for p in me.vertices];F=[tuple(p.vertices) for p in me.polygons];o.to_mesh_clear();bpy.data.objects.remove(o)
    ob=add(0,m,[(mitte[0]+x*cos(a)+z*sin(a),mitte[1]+y,mitte[2]-x*sin(a)+z*cos(a)) for x,y,z in P],F,False)
    bm=bmesh.new();bm.from_mesh(ob.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0005);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(ob.data);bm.free()
def bogen(m,f,z0,z1,a0,a1,dick=.28,n=22):
    # Blechbahn zwischen z0 und z1. f(z,t,d) liefert den Punkt auf dem Querschnitt, t von 0 links unten bis 1 rechts unten
    T=[a0+(a1-a0)*i/n for i in range(n+1)]
    return huelle(0,m,[[(*f(z,t,0),z) for t in T]+[(*f(z,t,dick),z) for t in reversed(T)] for z in(z0,z1)])
def torus(m,R,rr,rz,y,n=72,k=12,a0=0,a1=2*pi,z=0):
    zu=abs(a1-a0-2*pi)<.01;S=[]
    for i in range(n+1):
        a=a0+(a1-a0)*i/n;S.append([((R+rr*cos(2*pi*j/k))*cos(a),y+(R+rr*cos(2*pi*j/k))*sin(a),z+rz*sin(2*pi*j/k)) for j in range(k)])
    return huelle(0,m,S,not zu) if zu else huelle(0,m,S)
def u_form(r,yc):
    # Rumpfquerschnitt: unten gerade, oben halbrund
    def f(z,t,d):
        q=r-d
        if t<.18:return(-q,yc*t/.18)
        if t>.82:return(q,yc*(1-t)/.18)
        a=pi-(t-.18)/.64*pi;return(q*cos(a),yc+q*sin(a))
    return f
# ================================================================ Gläserne Wüste
def sessel(x,z,m,y=0,a=0):
    C,S_=cos(a),sin(a);w=lambda px,py,pz:(x+px*C+pz*S_,y+py,z-px*S_+pz*C)
    def kl(m,x0,x1,y0,y1,z0,z1,n=.0):
        huelle(0,m,[[w(px,py,pz+n*(py-y0)) for px,pz in((x0,z0),(x1,z0),(x1,z1),(x0,z1))] for py in(y0,y1)],False)
    kl(m,-.95,.95,1.5,2.1,-1.0,.9);kl(m,-.95,.95,2.0,5.0,.55,1.05,.12);kl(papier,-.7,.7,4.2,5.05,.72,.86,.12)
    for s in(-1,1):
        kl(gr,s*1.08-.12,s*1.08+.12,2.6,2.85,-.8,.9);kl(gr,s*.7-.08,s*.7+.08,0,1.5,-.5,-.3);kl(gr,s*.7-.08,s*.7+.08,0,1.5,.4,.6)
@bau
def gw_rumpf():
    random.seed(12);f=u_form(7.2,4);wege=[]
    for i in range(17):
        z=-17+2*i;rand=abs(i-8)/8;a1=(.97 if i<9 else .62)-random.random()*(.1+.28*rand);a0=0 if i<15 else .06
        if i in(3,4):a1=.5
        bogen(alu,f,z+.03,z+1.97,a0,a1);wege.append((z,a1))
        if i>1 and i<14 and a1<.8:bogen(alu,f,z+.03,z+1.97,.84+random.random()*.05,1)
        P=[(*f(z,t/30,.35),z) for t in range(31)];rohr(0,dk,P[:max(8,int(30*min(1,a1+.25)))],.16,5)
        if i in(2,5,8,11):rohr(0,dk,P,.18,5)
        for s,ok in((-1,1),(1,a1>.85)):
            if not ok or i%2:continue
            quader(0,schw,s*6.75-.2,s*6.75+.2,5.0,6.7,z+.4,z+1.6,.15);quader(0,glasd,s*7.12-.07,s*7.12+.07,5.15,6.55,z+.55,z+1.45,.1)
        quader(0,wein,-7.27,-7.2,2.6,3.5,z+.03,z+1.97,0)
        if a1>.9:quader(0,wein,7.2,7.27,2.6,3.5,z+.03,z+1.97,0)
    txt(schw,'TH 207',(-7.3,4.35,2),1.5,pi/2)
    # Seitenverkleidung verdeckt die tragenden Voxel, Kabinenboden
    for s in(-1,1):quader(0,innen,s*5.35-.08,s*5.35+.08,0,4.3,-15,14,0);quader(0,gr,min(s*5.3,s*7.1),max(s*5.3,s*7.1),4.25,4.45,-15,14,0)
    quader(0,dk,-5.3,5.3,-.02,.07,-16,15,0);quader(0,wein,-1.2,1.2,.05,.1,-16,13,0)
    for s in(-1,1):stab(0,warm,(s*1.35,.12,-15),(s*1.35,.12,0),.05,None,4)
    for i in range(5):
        for x in(-4.1,-2.2,2.2,4.1):
            if (i,x) in((1,2.2),(3,-4.1),(4,4.1)):continue
            sessel(x,-13.5+i*3.4,sitzb,.05,random.uniform(-.12,.12))
    # Gepäckfächer und Sauerstoffmasken
    for i in range(4):
        if i!=1:quader(0,papier,-6.2,-3.8,8.0,9.3,-15+i*4,-11.4+i*4,.15)
    for x,z in((-3,-13),(-2.2,-9.8),(1.8,-12.8),(-3.4,-6.2),(-2.0,-3.2)):
        y=f(z,.5,0)[1]-1.2;rohr(0,gum,[(x,y,z),(x+.1,y-1.5,z+.1),(x,y-3.0,z)],.035,4);dreh(warn,x,z,[(y-3.7,.32),(y-3.3,.3),(y-3.0,.08)],10)
    # Kabelenden an den Bruchkanten
    for z in(-17,17):
        for q,x in enumerate((-6.6,-6.1,-5.6,5.6,6.1,6.6)):w=.9 if x>0 else -.9;rohr(0,gum if q%2 else ku,[(x,3.2+q%3*.4,z*.95),(x,2.6,z*1.02),(x+w*.3,.9,z*1.05),(x+w,.1,z*1.09),(x+w*2.2,.08,z*1.12)],.09,5)
@bau
def gw_cockpit():
    # Bug, Nase nach -z, hinten offen
    R=[(0,6.6,4.2),(-2,6.6,4.2),(-4,6.5,4.1),(-6,6.1,3.9),(-8,5.3,3.6),(-10,4.1,3.2),(-12,2.5,2.7),(-13.4,.5,2.3)]
    def pt(i,t,d):
        z,r,yc=R[i];r=max(.1,r-d);x,y=u_form(r,yc)(z,t,0);return(x,y,z)
    for i in range(7):
        for a,b in(((0,.30),(.30,.70),(.70,1)) if i in(3,4) else ((0,.93 if i else .55),)):
            glasig=i in(3,4) and a==.30;n=14
            T=[a+(b-a)*k/n for k in range(n+1)]
            huelle(0,glasd if glasig else alu,[[pt(j,t,.06 if glasig else 0) for t in T]+[pt(j,t,.3) for t in reversed(T)] for j in(i,i+1)])
        if i in(3,4,5):
            for t in(.30,.40,.5,.60,.70):stab(0,dk,pt(i,t,-.05),pt(i+1,t,-.05) if i<5 else pt(i,t,-.05),.14,None,5) if i<5 else None
    for i in(3,5):rohr(0,dk,[pt(i,.30+.4*k/12,-.04) for k in range(13)],.13,5)
    for i in range(3):quader(0,wein,-6.72,-6.6,2.5,3.4,-2*i-1.95,-2*i-.05,0)
    quader(0,dk,-5,5,0,.08,-8,0,0)
    # Pult mit Restlicht
    quader(0,schw,-4.2,4.2,1.8,3.7,-7.4,-6.2,.2)
    for k,(x,m) in enumerate(((-3.2,cy),(-1.7,rot),(0,warm),(1.7,schw),(3.2,cy))):quader(0,m,x-.6,x+.6,2.4,3.3,-6.2,-6.13,.04)
    for x in(-2.4,2.4):sessel(x,-4.2,schw,.05);stab(0,gr,(x,1.9,-6.2),(x,3.0,-5.6),.08,None,6);reif(0,schw,(x,3.1,-5.55),.45,.3,.07,'z',14,5)
    quader(0,dk,-1,1,.05,1.6,-6,-3,.1)
    for k in range(4):stab(0,hell,(-.6+k*.4,1.6,-4.6),(-.6+k*.4,2.1,-4.8),.05,.07,5)
    for q in range(5):x=-5+q*2.3;rohr(0,gum,[(x,5-q%2,-.3),(x+.2,3,.4),(x+.6,.8,1.0),(x+.9,.1,2)],.08,5)
@bau
def gw_fluegel():
    # Abgerissene Tragfläche, Wurzel bei x 0, Spitze bei x 30, liegt am Boden und steigt zur Spitze
    S=[]
    for i in range(11):
        t=i/10;x=30*t;c=9.5-5.8*t;d=1.5-1.0*t;y=1.1+3.6*t*t;zv=-4+4.4*t
        S.append([(x,y+d*q,zv+c*p) for p,q in((0,0),(.06,.32),(.25,.55),(.55,.45),(1,.03),(1,-.03),(.55,-.25),(.25,-.38),(.06,-.24))])
    huelle(0,alu,S)
    for i in(2,5,8):P=S[i];rohr(0,dk,[(p[0],p[1]+.03,p[2]) for p in P[1:5]],.05,4)
    for a,b in((1,4),(5,8)):
        P,Q=S[a],S[b];huelle(0,gr,[[(s[4][0],s[4][1]+.12,s[4][2]-1.5),(s[4][0],s[4][1]+.05,s[4][2]+.2),(s[4][0],s[4][1]-.1,s[4][2]+.2)] for s in(P,Q)],False)
    P,Q=S[9],S[10];huelle(0,wein,[[(p[0],p[1]+.04,p[2]) for p in s[1:5]]+[(p[0],p[1]-.02,p[2]) for p in reversed(s[1:5])] for s in(P,Q)],False)
    dreh(gruen,30.1,1.2,[(4.5,.1),(4.7,.28),(5.0,.2)],10)
    for q in range(6):z=-3.6+q*1.5;rohr(0,ku if q%2 else gum,[(.4,1.2,z),(-.6,1.5+.2*(q%3),z+.1),(-1.6,.7,z),(-2.1-.3*q%2,.1,z+.3)],.1,5)
    for z in(-2,1.5):stab(0,dk,(1.5,.9,z),(-1.6,1.2,z-.3),.28,.12,6)
@bau
def gw_triebwerk():
    # Achse z, Einlauf vorn
    P=[(-4.2,2.7),(-4.4,3.1),(-3.9,3.4),(-1,3.5),(2.4,3.0),(4.0,2.3)]
    huelle(0,alu,[[(r*cos(2*pi*k/28),3.1+r*sin(2*pi*k/28),z) for k in range(28)] for z,r in P]+[[(r*cos(2*pi*k/28),3.1+r*sin(2*pi*k/28),z) for k in range(28)] for z,r in((3.9,2.0),(-1,2.7),(-3.4,2.6),(-4.2,2.7))],False)
    huelle(0,wein,[[(3.45*cos(2*pi*k/28),3.1+3.45*sin(2*pi*k/28),z) for k in range(28)] for z in(-3.4,-2.8)],False)
    for k in range(18):
        a=2*pi*k/18
        if k in(4,5,11):continue
        huelle(0,dk,[[(r*cos(a+q),3.1+r*sin(a+q),z) for q,z in((-.06,-3.2),(.06,-2.7),(.10,-2.7),(-.02,-3.2))] for r in(.6,2.6)],False)
    huelle(0,hell,[[(r*cos(2*pi*k/16),3.1+r*sin(2*pi*k/16),z) for k in range(16)] for z,r in((-4.1,.05),(-3.6,.45),(-2.6,.75))])
    huelle(0,rot,[[(1.7*cos(2*pi*k/16),3.1+1.7*sin(2*pi*k/16),z) for k in range(16)] for z in(3.2,3.3)])
    for q in range(4):rohr(0,gum,[(-1+q*.7,6.4,-.5),(-1.6+q*.8,7.6,0),(-2.4+q*1.2,7.0,.8)],.12,5)
@bau
def gw_leitwerk():
    # Seitenleitwerk, 24 hoch, leicht geneigt: Landmarke
    S=[]
    for i in range(9):
        t=i/8;y=1+23*t;c=10-5*t;z0=-5+7.5*t;d=.75-.4*t;n=.10*y
        S.append([(n+d*q,y,z0+c*p) for p,q in((0,0),(.15,.8),(.5,1),(1,.08),(1,-.08),(.5,-1),(.15,-.8))])
    huelle(0,wein,S)
    for i in(3,6):huelle(0,papier,[[(p[0]*1.0+(.04 if j<4 else -.04),p[1]+k*1.2,p[2]) for j,p in enumerate(S[i])] for k in(0,1)])
    for s in(-1,1):
        a=pi/2 if s<0 else -pi/2;txt(papier,'07',(1.35+s*.9,13.6,1.4),4.2,a,.12)
    # Rumpfende und Höhenflosse
    huelle(0,alu,[[(r*cos(2*pi*k/20),2.6+r*sin(2*pi*k/20)*.9,z) for k in range(20)] for z,r in((-9,4.2),(-5,3.9),(0,3.0),(5,1.8),(8,.6))])
    huelle(0,schw,[[(r*cos(2*pi*k/20),2.6+r*sin(2*pi*k/20)*.9,z) for k in range(20)] for z,r in((-9.05,4.0),(-9.0,4.0))])
    huelle(0,alu,[[(x,3+x*.12,z0),(x,3.4+x*.12,z0+1.2),(x,3+x*.12,z1),(x,2.8+x*.12,z0+1.2)] for x,z0,z1 in((1,-1,5),(10,2.6,6))],False)
    dreh(rot,2.4,3.0,[(24,.2),(24.3,.4),(24.8,.35),(25,.1)],10)
@bau
def gw_sitz():
    # Der siebte Sitz: allein, aufrecht, angeschnallt
    sessel(0,0,pol,0);huelle(0,hell,[[(-.95,2.2,-.3),(-.95,2.2,0),(.95,2.2,0),(.95,2.2,-.3)],[(-.9,2.34,-.3),(-.9,2.34,0),(.9,2.34,0),(.9,2.34,-.3)]],False);quader(0,gold,-.22,.22,2.3,2.42,-.36,.06,.03)
    txt(gold,'7',(0,4.6,.98),.7);quader(0,papier,-.4,.35,2.36,2.4,-.95,-.45,0)
    reif(0,gl2,(0,.03,0),2.6,2.6,.1,'y',28,5)
@bau
def gw_koffer():
    random.seed(5)
    for x,z,w,h,m,l in((-2.2,.3,1.9,1.3,pol,0),(1.4,-1.1,1.6,2.3,pet,1),(2.6,1.6,2.1,.8,oliv,0)):
        quader(0,m,x-w/2,x+w/2,0,h,z-.55,z+.55,.12);quader(0,gold,x-w/2-.02,x+w/2+.02,h*.45,h*.52,z-.57,z+.57,0);rohr(0,schw,[(x-.3,h,z),(x-.25,h+.25,z),(x+.25,h+.25,z),(x+.3,h,z)],.06,5)
    # Ein offener Koffer mit Kinderkleidung, ein Schuh
    quader(0,wein,-1,1.2,0,.55,2.2,3.7,.06);huelle(0,wein,[[(-1,.5,3.7),(1.2,.5,3.7),(1.2,.6,3.85),(-1,.6,3.85)],[(-1,2.0,4.3),(1.2,2.0,4.3),(1.2,1.95,4.45),(-1,1.95,4.45)]],False)
    kissen(stoffg,-.8,.3,.5,.85,2.4,3.4,.12);kissen(stoffb,.1,1.0,.5,.8,2.5,3.5,.12);quader(0,wein,-2.6,-1.9,0,.3,2.4,2.7,.1);quader(0,wein,-2.6,-2.35,.2,.55,2.4,2.7,.08)
    for x,z in((-3.4,-1.6),(-.6,-2.6),(3.6,-.4)):quader(0,papier,x-.35,x+.35,.02,.05,z-.5,z+.5,0)
def kristall(seed,L):
    random.seed(seed)
    for x,z,h,r,nx,nz,m in L:
        n=6;S=[]
        for y,k in((-.6,1.05),(h*.72,.86),(h,.04)):S.append([(x+nx*y/h+r*k*cos(2*pi*i/n+x),y,z+nz*y/h+r*k*sin(2*pi*i/n+x)*.8) for i in range(n)])
        ob=huelle(0,m,S,False)
    for i in range(12):
        a=random.random()*6.28;d=2.5+random.random()*3;h=.4+random.random()*1.3;stab(0,random.choice((gl1,gl2,bern)),(d*cos(a),-.1,d*sin(a)),(d*cos(a)*1.12,h,d*sin(a)*1.12),.28,.02,5)
@bau
def gw_kristall1():
    kristall(3,[(0,0,15,1.7,1.4,.6,gl1),(1.9,.9,9.5,1.2,2.6,1.0,gl2),(-1.8,.6,7.5,1.1,-2.4,.8,bern),(.4,-1.8,6,1.0,.6,-2.2,gl1),(-1.0,-1.6,3.6,.7,-1.4,-1.2,gl2)]);dreh(warm,0,-.2,[(.02,1.0),(.3,.9),(.35,.1)],8)
@bau
def gw_kristall2():
    kristall(8,[(0,0,8.5,1.5,-1.8,.2,gl2),(1.6,-.6,6.2,1.1,2.2,-.8,gl1),(-1.4,1.0,4.4,.9,-1.2,1.6,gl1),(.4,1.5,3.0,.8,.6,1.4,bern)]);dreh(cy,.2,0,[(.02,.8),(.25,.7),(.3,.1)],8)
def ast(p,d,l,r,t,glas):
    q=[p[i]+d[i]*l for i in range(3)];stab(0,kohle,p,q,r,r*.66,6)
    if glas and t<3 and random.random()<.75:
        u=random.random()*.8+.1;s=[p[i]+(q[i]-p[i])*u for i in range(3)];h=.5+random.random()*1.4;stab(0,random.choice((gl1,gl1,bern)),(s[0],s[1]-r*.4,s[2]),(s[0],s[1]-h-r,s[2]),.17,.01,5)
    if t==0:return
    for k in range(2 if t<3 else 3):
        a=random.random()*6.28;w=.55+random.random()*.45;e=[d[0]*.7+cos(a)*w,d[1]*.75+.18,d[2]*.7+sin(a)*w];n=sqrt(sum(v*v for v in e));ast(q,[v/n for v in e],l*(.62+random.random()*.16),r*.6,t-1,glas)
def baum(seed,h):
    random.seed(seed);ast((0,-.8,0),(.09,.99,.05),h,.85,4,True)
    for k in range(5):a=k*1.26;stab(0,kohle,(0,.7,0),(1.9*cos(a),-.3,1.9*sin(a)),.5,.12,6)
    dreh(gl2,0,0,[(-.1,1.15),(1.2,.98),(1.9,.9),(2.0,.5)],7)
@bau
def gw_baum1():baum(2,9)
@bau
def gw_baum2():baum(17,6.5)
@bau
def gw_bake():
    for k in range(3):a=k*2.094+.5;stab(0,gr,(0,5,0),(1.9*cos(a),0,1.9*sin(a)),.14,.12,6)
    zyl(gr,0,0,4.6,12.4,.18,None,8);quader(0,warn,-.5,.5,6,7.4,-.45,.45,.06);quader(0,schw,-.35,.35,6.3,6.9,-.5,-.44,0)
    for y in(12.4,14.6):dreh(dk,0,0,[(y,.95),(y+.2,.95)],12)
    dreh(rot,0,0,[(12.6,.78),(14.6,.78)],12)
    for k in range(6):a=k*pi/3;stab(0,dk,(.9*cos(a),12.5,.9*sin(a)),(.9*cos(a),14.7,.9*sin(a)),.05,None,4)
    stab(0,gr,(0,14.8,0),(0,18,0),.05,.02,5);rohr(0,gum,[(.2,6.2,0),(1,3,.4),(1.2,.3,.8),(2.6,.05,1.4)],.07,5)
# ================================================================ Helios
@bau
def hl_ring():
    # Mitte bei y 21, Halbmesser 15
    torus(gr,15,2.9,3.5,21,84,14)
    for i in range(24):
        a=2*pi*(i+.5)/24;w=.075
        torus(ku,15,3.12,3.72,21,4,14,a-w,a+w)
        if i%2==0:torus(dk,15,3.35,3.95,21,2,14,a+.115,a+.145)
    for z in(-3.62,3.62):
        for i in range(12):a=2*pi*i/12;torus(warm,15,.22,.12,21,8,6,a-.17,a+.17,z)
    torus(dk,11.95,.22,1.2,21,72,8)
    for i in range(36):a=2*pi*i/36;x,y=11.7*cos(a),21+11.7*sin(a);stab(0,cy if i%3==0 else hell,(x,y,-1.0),(x,y,1.0),.12,None,5)
    # Kühlleitungen außen, Laufsteg oben
    for z in(-1.6,1.6):torus(ku if z>0 else ws,18.6,.3,.3,21,64,8,-.35,pi+.35,z)
    for i in range(10):a=-.3+i*(pi+.6)/9;stab(0,dk,(17.6*cos(a),21+17.6*sin(a),0),(18.6*cos(a),21+18.6*sin(a),0),.2,None,5);stab(0,dk,(18.6*cos(a),21+18.6*sin(a),-1.8),(18.6*cos(a),21+18.6*sin(a),1.8),.14,None,5)
    txt(papier,'HELIOS',(0,39.0,-4.0),2.3,0,.12)
    quader(0,schw,-6,6,37.6,40.4,-3.9,-3.6,.1);stab(0,dk,(-5,38,-3.7),(-5,35,-2),.15,None,5);stab(0,dk,(5,38,-3.7),(5,35,-2),.15,None,5)
@bau
def hl_ringblau():
    # Magnetfeld an: gleiche Maschine, blaues Licht
    global warm;w=warm;warm=cy;hl_ring();warm=w
@bau
def hl_ringaus():
    # Kern gelöst: alle Lampen tot
    global warm,cy;w,c=warm,cy;warm=cy=dk;hl_ring();warm,cy=w,c
@bau
def hl_pfeiler():
    # 5.4 breit, 25 hoch, umschließt den tragenden Kern
    huelle(0,gr,[[(sx*w,y,sz*3.35) for sx,sz in((-1,-1),(1,-1),(1,1),(-1,1))] for y,w in((0,3.4),(2.0,3.3),(4,2.7),(22,2.5),(25,2.0))],False)
    quader(0,dk,-3.8,3.8,0,1.1,-3.45,3.7,.1)
    for y in(5,9,13,17,21):quader(0,dk,-2.85,2.85,y,y+.5,-3.45,3.5,.05)
    for s in(-1,1):
        for y in(6,10,14,18):quader(0,hell,s*2.72-.06,s*2.72+.06,y,y+2.2,-2.4,2.4,.03)
        quader(0,warn,s*1.75-.25,s*1.75+.25,1.2,4.6,-3.42,-3.32,0)
    # Schellen um die blaue Röhre, die vor dem Pfeiler steht
    for y in(1.6,3.8,6.2,8.6,11,13.4,16,18.4,20.8):
        for s in(-1,1):quader(0,dk,s*.72-.14,s*.72+.14,y,y+.7,-4.75,-3.3,0)
        quader(0,dk,-.86,.86,y,y+.7,-4.85,-4.6,.03)
    for x in(-1.2,0,1.2):
        for j in range(5):zyl(kera,x,0,25+j*.55,25.35+j*.55,.55-.05*j,.4-.04*j,12)
        zyl(ku,x,0,25,28.4,.12,None,6)
    for s in(-1,1):rohr(0,gum,[(s*1.2,28.3,0),(s*2.8,29,.6),(s*4.4,22,1.6),(s*4.8,8,2.4),(s*5.6,.8,3.4),(s*8.5,.35,5)],.28,7)
@bau
def hl_kern():
    # Schwebt in der Ringmitte, Mitte bei y 0
    r=2.0;huelle(0,gelb,[[(r*sin(pi*j/10)*cos(2*pi*k/18),r*cos(pi*j/10),r*sin(pi*j/10)*sin(2*pi*k/18)) for k in range(18)] for j in[.12]+list(range(1,10))+[9.88]])
    for ax in 'xyz':reif(0,dk,(0,0,0),2.9,2.9,.2,ax,32,6)
    for k in range(6):
        a=k*pi/3;stab(0,hell,(2.9*cos(a),2.9*sin(a),0),(9.2*cos(a),9.2*sin(a),0),.16,.09,6);quader(0,cy,9.0*cos(a)-.3,9.0*cos(a)+.3,9.0*sin(a)-.3,9.0*sin(a)+.3,-.3,.3,.08)
@bau
def hl_kuehlturm():
    # Hyperbelschale, 48 hoch
    def r(y):return 9.2*sqrt(1+((y-36)/27)**2)
    Y=[5+43*i/14 for i in range(15)];n=44
    huelle(0,beton,[[(r(y)*cos(2*pi*k/n),y,r(y)*sin(2*pi*k/n)) for k in range(n)] for y in Y]+[[((r(y)-.6)*cos(2*pi*k/n),y,(r(y)-.6)*sin(2*pi*k/n)) for k in range(n)] for y in reversed(Y)],False)
    for y in(5,26,47.4):huelle(0,beton2,[[((r(y)+d)*cos(2*pi*k/n),yy,(r(y)+d)*sin(2*pi*k/n)) for k in range(n)] for yy,d in((y,.05),(y,.4),(y+.7,.4),(y+.7,.05))],False)
    for y,m in((40,wein),(43,papier)):huelle(0,m,[[((r(yy)+.06)*cos(2*pi*k/n),yy,(r(yy)+.06)*sin(2*pi*k/n)) for k in range(n)] for yy in(y,y+3)],False)
    for k in range(22):
        a=2*pi*k/22;b=a+pi/22;c=a-pi/22;R0=r(0)-.4;R1=r(5)-.2
        for q in(b,c):stab(0,beton2,(R0*cos(a),0,R0*sin(a)),(R1*cos(q),5.2,R1*sin(q)),.32,None,6)
    # Leiter und Warnlampen
    for s in(-.35,.35):rohr(0,dk,[(r(y)*1.015*sin(s/r(y)),y,-r(y)-.35) for y in Y],.07,4)
    for i in range(36):y=6+i*1.15;stab(0,dk,(-.35,y,-r(y)-.35),(.35,y,-r(y)-.35),.05,None,4)
    for k in range(4):a=k*pi/2+.4;dreh(rot,r(48)*cos(a),r(48)*sin(a),[(48,.25),(48.3,.42),(48.8,.3)],8)
@bau
def hl_rohre():
    # Rohrbrücke, 16 lang in x, aneinander setzbar
    for x in(-6,6):
        for z in(-2.2,2.2):stab(0,dk,(x,0,z),(x,9,z*.85),.26,None,6)
        for y in(5.2,8.2):quader(0,dk,x-.2,x+.2,y,y+.4,-2.8,2.8,0)
        stab(0,dk,(x,.4,-2.2),(x,5,2.0),.1,None,5)
    for z,y,r,m in((-1.6,6.4,.75,gr),(.1,6.2,.55,ku),(1.6,6.4,.75,ws),(-1.1,9.4,.85,warn),(1.1,9.2,.6,gr)):
        stab(0,m,(-8,y,z),(8,y,z),r,None,14)
        for x in(-7.8,-2.2,3.6):stab(0,dk,(x-.16,y,z),(x+.16,y,z),r*1.28,None,14)
    reif(0,wein,(1,8,-1.6),.75,.75,.1,'y',18,6);stab(0,dk,(1,6.8,-1.6),(1,8.1,-1.6),.1,None,6)
    dreh(warm,-3.4,-2.6,[(4.7,.15),(4.9,.35),(5.3,.2)],8)
@bau
def hl_bogen():
    # Endstück: die Rohre knicken nach unten in den Boden
    for z,y,r,m in((-1.6,6.4,.75,gr),(.1,6.2,.55,ku),(1.6,6.4,.75,ws),(-1.1,9.4,.85,warn),(1.1,9.2,.6,gr)):
        e=1.2 if y<7 else 3.6
        rohr(0,m,[(-4,y,z),(e-1.4,y,z),(e-.4,y-.4,z),(e,y-1.4,z),(e,-.3,z)],r,14);dreh(dk,e,z,[(0,r*1.5),(.4,r*1.5)],14)
@bau
def hl_trafo():
    quader(0,dk,-3.2,3.2,0,.6,-2.2,2.2,.05);quader(0,oliv,-2.6,2.6,.6,5.2,-1.5,1.5,.12)
    for s in(-1,1):
        for i in range(9):quader(0,oliv,-2.4+i*.55,-2.2+i*.55,1.0,4.8,min(s*1.5,s*2.2),max(s*1.5,s*2.2),0)
    for x in(-1.7,0,1.7):
        for j in range(4):zyl(kera,x,0,5.2+j*.5,5.5+j*.5,.5-.05*j,.36-.04*j,12)
        zyl(ku,x,0,5.2,7.7,.1,None,6);rohr(0,gum,[(x,7.6,0),(x*1.2,8.2,.8),(x*1.3,5.4,2.6),(x*1.4,.3,3.4)],.14,6)
    quader(0,warn,-.7,.7,2.4,3.6,-2.3,-2.2,.02);txt(schw,'HV',(0,3.0,-2.31),.8)
    dreh(rot,2.2,-1.0,[(5.2,.12),(5.5,.24),(5.8,.1)],8);zyl(gr,-2.0,.9,5.2,6.4,.55,None,14)
arg=sys.argv[sys.argv.index('--')+1:];blend='blend' in arg;arg=[a for a in arg if a!='blend']
for TYP in(list(B) if arg==['alle'] else arg):
    neu(TYP);B[TYP]();bpy.context.view_layer.update();print('==',TYP)
    if blend:bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=str(R0/(TYP+'.blend')),compress=True)
    root=R0;exec(EXPORT,globals())
