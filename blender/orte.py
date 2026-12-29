"""Gläserne Wüste (gw_), Helios (hl_) und Costa Ferrum (cf_). Maße in Spielvoxeln, y 0 ist der Boden, vorn ist -z.
Aufruf: blender -b --factory-startup --python-exit-code 1 -P blender/orte.py -- alle | gw_rumpf hl_ring ...
Werkzeuge und Farben kommen aus neon.py. Aufgestellt wird alles in spiel/orte-neu.js."""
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
# ================================================================ Costa Ferrum
FARBEN.update({'grau':('Lack.marine','56636b'),'grau2':('Lack.marinedunkel','333d44'),'rost':('Lack.rost','6e3a22'),'blech':('Stahl.blech','5e6264'),'deck':('Holz.deck','6a5138'),'orange':('Stoff.weste','c4571c'),'natr':('Glut.natrium','ffb45a')})
def leuchte(x,y,z,lang=2.4,ax='x'):
    a=lang/2;quader(0,dk,x-(a if ax=='x' else .3),x+(a if ax=='x' else .3),y,y+.35,z-(.3 if ax=='x' else a),z+(.3 if ax=='x' else a),.05)
    stab(0,natr,(x-a*.9,y-.08,z) if ax=='x' else (x,y-.08,z-a*.9),(x+a*.9,y-.08,z) if ax=='x' else (x,y-.08,z+a*.9),.14,None,6)
def fachwerk(m,a,b,h,n,r=.12):
    # Träger von a nach b, Höhe h nach unten
    P=[[a[i]+(b[i]-a[i])*k/n for i in range(3)] for k in range(n+1)]
    stab(0,m,a,b,r*1.4,None,5);stab(0,m,(a[0],a[1]-h,a[2]),(b[0],b[1]-h,b[2]),r*1.4,None,5)
    for k in range(n):
        p,q=P[k],P[k+1];stab(0,m,(p[0],p[1]-(h if k%2 else 0),p[2]),(q[0],q[1]-(0 if k%2 else h),q[2]),r,None,4)
@bau
def cf_halle():
    # Offene Kaihalle, 27 breit in x, 26 tief in z, Stützen umschließen die Voxel
    for x in(-11.5,10.5):
        for z in(-11,10):
            for s in(-1,1):quader(0,blech,x-1.25,x+1.25,0,11.6,z+s*1.12-.13,z+s*1.12+.13,0)
            quader(0,grau2,x-1.1,x+1.1,0,11.6,z-1.02,z+1.02,0);quader(0,dk,x-1.7,x+1.7,0,.5,z-1.7,z+1.7,.05)
            quader(0,warn,x-1.27,x+1.27,1.2,2.3,z-1.27,z+1.27,0)
            for sx in(-1,1):
                if abs(x+sx*4)<13:stab(0,blech,(x+sx,8.2,z),(x+sx*3.4,11.5,z),.2,None,6)
    for z in(-11,-3.7,3.3,10):fachwerk(blech,(-13,11.7,z),(13,11.7,z),1.5,14)
    for x in(-11.5,-.5,10.5):stab(0,blech,(x,11.75,-13),(x,11.75,13),.22,None,6)
    # Decke und Wellblech, die Voxelplatte steckt dazwischen
    quader(0,grau2,-13.6,13.6,11.85,11.98,-13.1,13.1,0)
    n=54
    for z0,z1,m in((-13.4,-6,rost),(-5.9,.6,blech),(.7,7,rost),(7.1,13.4,blech)):
        S=[]
        for z in(z0,z1):
            P=[(-13.8+27.6*i/n,13.15+1.3*(1-abs(i/n*2-1))+(.13 if i%2 else 0),z) for i in range(n+1)];S.append(P+[(p[0],p[1]-.12,z) for p in reversed(P)])
        huelle(0,m,S,False)
    for z in(-13.2,13.2):huelle(0,grau2,[[(-13.8,11.6,q),(13.8,11.6,q),(13.8,13.3,q),(0,14.6,q),(-13.8,13.3,q)] for q in(z-.12,z+.12)],False)
    for x in(-13.75,13.75):quader(0,grau2,x-.12,x+.12,11.6,13.3,-13.2,13.2,0)
    stab(0,rot,(-13,11.45,13.25),(13,11.45,13.25),.13,None,6)
    for x in(-6,5):
        for z in(-7,0,7):leuchte(x,10.0,z);stab(0,gum,(x,10.3,z),(x,11.8,z),.05,None,4)
    # Laufkatze mit Haken und Netz
    stab(0,warn,(-.5,11.2,-12),(-.5,11.2,12),.28,None,6);quader(0,warn,-1.2,.2,9.9,11,4.8,6.6,.08);stab(0,dk,(-.5,10,5.7),(-.5,7.2,5.7),.06,None,4);reif(0,dk,(-.5,6.8,5.7),.4,.45,.1,'z',14,6,-2.2,2.6)
    for q in range(3):rohr(0,gum,[(-11.5,10.4,-8+q*6),(-9.5,9.4,-7.5+q*6),(-6,10.2,-7+q*6)],.07,5)
@bau
def cf_funkwand():
    # Peilstation: 17.4 breit, vorn Geräte
    quader(0,grau2,-8.7,8.7,0,7.4,-1.0,1.2,.08);quader(0,dk,-8.8,8.8,7.3,7.7,-1.2,1.3,.05)
    for i in range(6):
        x=-7.2+i*2.88;quader(0,grau if i%2 else schw,x-1.3,x+1.3,.5,7,-1.22,-.95,.05)
        if i in(1,4):
            quader(0,schw,x-1.05,x+1.05,3.6,5.6,-1.34,-1.2,.05);reif(0,gruen,(x,4.6,-1.36),.75,.75,.035,'z',24,4);reif(0,gruen,(x,4.6,-1.36),.38,.38,.03,'z',18,4);stab(0,gruen,(x,4.6,-1.37),(x+.55,5.1,-1.37),.03,None,4)
        elif i in(0,3):
            for j in range(3):quader(0,papier,x-.95,x+.95,5.9-j*.9,6.5-j*.9,-1.3,-1.2,.02);stab(0,rot,(x-.6+j*.5,5.95-j*.9,-1.32),(x-.6+j*.5,6.45-j*.9,-1.32),.03,None,4)
        else:
            quader(0,papier,x-1.1,x+1.1,3.4,6.4,-1.26,-1.2,0);rohr(0,wein,[(x-.8,3.8,-1.28),(x-.2,4.6,-1.28),(x+.2,5.0,-1.28),(x+.8,6.1,-1.28)],.03,4)
            for a,b in((-.8,3.8),(.2,5.0),(.8,6.1)):quader(0,rot,x+a-.08,x+a+.08,b-.08,b+.08,-1.33,-1.25,0)
        for j in range(5):stab(0,hell,(x-.8+j*.4,2.4,-1.22),(x-.8+j*.4,2.4,-1.4),.11,None,8)
        for j in range(4):quader(0,(gruen,warm,rot,dk)[(i+j)%4],x-.85+j*.5,x-.65+j*.5,1.6,1.75,-1.27,-1.2,0)
    for x in(-4.3,1.4,4.4):rohr(0,gum,[(x,.9,-1.2),(x+.5,.2,-1.6),(x+1.4,.08,-1.9),(x+2.4,.08,-1.5)],.07,5)
@bau
def cf_mast():
    # Peilmast, Mitte ist der tragende Kern 2 x 2, 34 hoch
    zyl(grau2,0,0,0,25.4,1.5,1.45,16);quader(0,beton,-3.4,3.4,0,.7,-3.4,3.4,.1)
    def w(y):return 3.0-1.9*y/27
    E=[(-1,-1),(1,-1),(1,1),(-1,1)]
    for a,b in E:stab(0,wein,(a*3.0,.6,b*3.0),(a*w(27),27,b*w(27)),.2,None,6)
    Y=[.7,7,12,16.5,20.5,24,27]
    for y0,y1 in zip(Y,Y[1:]):
        m=wein if Y.index(y0)%2==0 else papier
        for k in range(4):
            a,b=E[k],E[(k+1)%4];p=(a[0]*w(y1),y1,a[1]*w(y1));q=(b[0]*w(y1),y1,b[1]*w(y1));stab(0,m,p,q,.13,None,5)
            if y0>1:stab(0,m,(a[0]*w(y0),y0,a[1]*w(y0)),q,.09,None,4);stab(0,m,(b[0]*w(y0),y0,b[1]*w(y0)),p,.09,None,4)
    for y in(14,18,22):
        for s in(-1,1):
            stab(0,hell,(s*1.2,y,0),(s*4.6,y,0),.1,None,5)
            for q in(2.6,3.6,4.6):stab(0,hell,(s*q,y-1.1,0),(s*q,y+1.1,0),.06,None,4)
    # Relaiskasten, das rote Licht ist der Voxel darin
    for s in(-1,1):quader(0,dk,s*1.2-.12,s*1.2+.12,2.6,6.4,.95,2.3,.02)
    quader(0,dk,-1.3,1.3,6.2,6.5,.95,2.4,.03);quader(0,dk,-1.3,1.3,2.5,2.9,.95,2.4,.03);rohr(0,gum,[(0,2.5,1.6),(.4,1.2,2.2),(1.2,.75,2.8),(3.6,.75,3.2)],.12,6)
    # Schüssel und Leiter
    huelle(0,papier,[[(-2.2-d*1.1,10+r*sin(2*pi*k/18),1.2+r*cos(2*pi*k/18)) for k in range(18)] for d,r in((0,.2),(.25,1.1),(.7,1.8),(.8,1.8),(.35,1.1),(.1,.2))])
    for s in(-.3,.3):stab(0,dk,(s,1,-1.75),(s,25,-1.7),.05,None,4)
    for i in range(24):stab(0,dk,(-.3,1.5+i,-1.75),(.3,1.5+i,-1.75),.04,None,4)
    quader(0,dk,-2,2,25.4,25.7,-2,2,.03);dreh(rot,1.5,1.5,[(27.1,.15),(27.4,.4),(27.9,.35),(28.1,.1)],10);stab(0,gr,(-1.5,27,1.5),(-1.5,34,1.5),.07,.02,5)
@bau
def cf_radar():
    # Dreht sich, Mitte ist die Achse
    zyl(dk,0,0,-1.2,.4,.4,None,12);stab(0,grau,(-6,1,0),(6,1,0),.2,None,6);stab(0,grau,(-5.6,2.4,.7),(5.6,2.4,.7),.12,None,5)
    huelle(0,papier,[[(x,.4+t*2.4,-.5+1.3*(t-.3)**2+.02*x*x) for t in(0,.25,.5,.75,1)]+[(x,.4+t*2.4,-.35+1.3*(t-.3)**2+.02*x*x) for t in(1,.75,.5,.25,0)] for x in(-6,-3,0,3,6)],False)
    for x in(-5,-2.5,2.5,5):stab(0,dk,(x,1,0),(x,2.6,.5),.08,None,4)
def rumpfschiff(L,B0,T,H_,m,mu,bug=.42):
    # Schiffsrumpf, Bug bei -z. y 0 ist die Wasserlinie
    def br(t):return B0/2*min(1,(max(0,t)/bug)**.62)*(1-.10*max(0,(t-.8)/.2)) if t<1 else B0/2*.9
    N=16;K=[(-T,.35),(-T*.4,.82),(0,.92),(.35,.93),(H_,1)]
    def ring(t):
        z=-L/2+L*t;b=max(.05,br(t));sh=.9*(1-t)**3*1.6
        return [(-b*k,y+(sh if y==H_ else 0),z+(1-t)**6*(H_-y)*.5) for y,k in reversed(K)]+[(b*k,y+(sh if y==H_ else 0),z+(1-t)**6*(H_-y)*.5) for y,k in K]
    R_=[ring(i/N) for i in range(N+1)]
    huelle(0,m,R_,False)
    huelle(0,mu,[[(x*1.012,y,z) for x,y,z in r if y<=.0] for r in R_],False)
    return br
@bau
def cf_faehre():
    # Die stumme Fähre. 36 lang, 10 breit, Deck bei 3
    br=rumpfschiff(36,10,2.6,2.9,schw,wein)
    N=14
    huelle(0,deck,[[(-br(i/N)*.97,y,-18+36*i/N) for y in(2.95,3.06)]+[(br(i/N)*.97,y,-18+36*i/N) for y in(3.06,2.95)] for i in range(1,N+1)],False)
    for s in(-1,1):
        P=[(s*br(i/20)*.98,5.0+1.2*(1-i/20)**3,-18+36*i/20) for i in range(1,21)]
        # Lücke für den Steg nur zum Kai hin
        for Q in((P[:12],P[15:]) if s>0 else (P,)):
            rohr(0,papier,Q,.12,6);rohr(0,papier,[(x,y-1,z) for x,y,z in Q],.07,5)
            for x,y,z in Q[::2]:stab(0,papier,(x,2.9,z),(x,y,z),.09,None,5)
    # Aufbau mit Brücke
    quader(0,papier,-3.4,3.4,3,9.2,-12.4,-3.2,.25);quader(0,wein,-3.45,3.45,3,4.1,-12.45,-3.15,.2);quader(0,schw,-3.5,3.5,6.6,8.4,-12.5,-5.2,.1)
    for x in(-2.4,-.8,.8,2.4):quader(0,glasd,x-.7,x+.7,6.75,8.25,-12.56,-12.48,.05)
    quader(0,papier,-3.8,3.8,9.2,9.6,-12.9,-2.8,.12);zyl(wein,0,-4.6,9.6,13,1.2,1.1,18);zyl(schw,0,-4.6,12.4,13.4,1.24,1.2,18)
    stab(0,gr,(0,9.6,-10),(0,17,-10),.12,.06,6);stab(0,gr,(-2,14,-10),(2,14,-10),.06,None,4);dreh(warm,0,-10,[(17,.1),(17.2,.3),(17.7,.1)],8)
    for s,m in((-1,rot),(1,gruen)):quader(0,m,s*3.75-.15,s*3.75+.15,8.4,8.9,-11.4,-10.6,.05)
    quader(0,dk,-.9,.9,3.05,6.6,-3.2,-3.12,.02);quader(0,warm,-.35,.35,5.2,6.1,-3.13,-3.06,.02)
    # Achterdeck: Dach, sieben Haken, sieben Westen, die letzte ist schwarz
    for x in(-3.6,3.6):
        for z in(2.4,14.4):stab(0,papier,(x,3,z),(x,9,z),.14,None,6)
    huelle(0,pet,[[(-4.2,9,z),(0,9.7,z),(4.2,9,z),(4.2,9.15,z),(0,9.85,z),(-4.2,9.15,z)] for z in(1.6,15.2)],False);leuchte(0,8.9,8.4,7,'z')
    stab(0,dk,(-3.6,7.8,2.4),(-3.6,7.8,14.4),.09,None,5)
    for i in range(7):
        z=3.2+i*1.75;m=orange if i<6 else schw;stab(0,dk,(-3.6,7.8,z),(-3.3,7.3,z),.05,None,4)
        kissen(m,-3.65,-3.05,5.1,7.3,z-.62,z+.62,.2);quader(0,papier if i<6 else rot,-3.03,-3.0,6.2,6.5,z-.5,z+.5,0)
    for z in(.6,12.4):quader(0,deck,.8,3.2,4.3,4.6,z-1.4,z+1.4,.08);quader(0,deck,3.0,3.25,4.6,6.2,z-1.4,z+1.4,.06);[stab(0,dk,(2,3,z+q),(2,4.3,z+q),.12,None,5) for q in(-1,1)]
    for a,z in((pi/2,-7.5),(-pi/2,-7.5)):txt(wein,'STILLE',(-3.47 if a>0 else 3.47,5.4,z),1.5,a)
    reif(0,orange,(3.5,5.4,-4.4),.8,.8,.2,'x',18,6)
    for s in(-1,1):rohr(0,gum,[(s*4.2,3.2,16),(s*5.6,2.6,16.6),(s*8,3.9,17.2)],.1,5)
@bau
def cf_patrouille():
    # Boot der Küstenwache, 26 lang, 7 breit
    br=rumpfschiff(26,7,1.8,2.4,grau,schw,.5);N=12
    huelle(0,grau2,[[(-br(i/N)*.97,y,-13+26*i/N) for y in(2.4,2.55)]+[(br(i/N)*.97,y,-13+26*i/N) for y in(2.55,2.4)] for i in range(1,N+1)],False)
    huelle(0,grau,[[(-2.4,2.5,z0),(2.4,2.5,z0),(2.0,y1,z1),(-2.0,y1,z1)] for z0,z1,y1 in((-4.2,-3.0,5.4),(4.4,4.2,5.4))],False)
    huelle(0,grau,[[(x*k,y,z) for x,z in((-2.0,za),(2.0,za),(2.0,zb),(-2.0,zb))] for y,k,za,zb in((5.3,1,-2.6,2.6),(7.6,.86,-1.7,2.4))],False)
    huelle(0,glasd,[[(x*k,y,z) for x,z in((-2.02,za),(2.02,za),(2.02,zb),(-2.02,zb))] for y,k,za,zb in((5.9,.985,-2.42,1.8),(7.1,.92,-1.95,1.7))],False)
    stab(0,grau2,(0,7.6,1),(0,11.4,1.4),.2,.1,6);stab(0,grau2,(-1.5,9.6,1.2),(1.5,9.6,1.2),.07,None,4);quader(0,papier,-1.3,1.3,10.0,10.4,.9,1.4,.05);dreh(cy,0,-.6,[(7.6,.35),(8.2,.3),(8.3,.1)],10)
    dreh(grau2,0,-7,[(2.5,1.3),(3.3,1.2),(3.9,.7),(4.1,.1)],14);stab(0,dk,(0,3.6,-7.6),(0,4.2,-11.2),.16,.12,8)
    for s in(-1,1):
        stab(0,grau2,(s*1.6,3.1,7),(s*1.6,3.1,11),.42,None,10);P=[(s*br(i/14)*.95,3.9,-13+26*i/14) for i in range(2,14)];rohr(0,hell,P,.05,4);[stab(0,hell,(x,2.5,z),(x,y,z),.05,None,4) for x,y,z in P[::2]]
        txt(papier,'KW 07',(s*3.33,1.35,3.2),1.4,pi/2 if s<0 else -pi/2)
@bau
def cf_geschuetz():
    # Küstengeschütz, Rohr nach -z
    dreh(beton,0,0,[(0,3.7),(.8,3.7),(.9,3.3),(1.0,.1)],24);dreh(grau2,0,0,[(1,3.0),(1.5,3.0),(1.6,2.7)],24)
    huelle(0,grau,[[(-2.5*k,y,zb),(-2.5*k,y,za*.5),(-1.4*k,y,za),(1.4*k,y,za),(2.5*k,y,za*.5),(2.5*k,y,zb)] for y,k,za,zb in((1.6,1,-3.2,2.7),(4.4,.86,-2.2,2.5),(4.9,.6,-1.4,2.0))],False)
    stab(0,grau2,(0,3.3,-2.4),(0,3.9,-5.4),.62,.5,14);stab(0,grau,(0,3.9,-5.4),(0,5.5,-13.4),.36,.28,14);stab(0,grau2,(0,5.4,-12.9),(0,5.66,-14.2),.46,.46,12)
    quader(0,schw,-.8,.8,3.6,4.0,-2.75,-2.4,.03);quader(0,dk,-1,1,1.9,4,2.55,2.75,.05);txt(papier,'FERRUM IV',(-2.32,3.1,.6),.62,pi/2)
    for i in range(3):stab(0,ku,(2.9+i*.2,1.35+i*.55,1-.2*i),(2.9+i*.2,1.35+i*.55,3.2-.2*i),.26,None,10)
def container(m,name):
    quader(0,m,-5.9,5.9,.25,4.85,-2.42,2.42,0)
    for i in range(20):
        x=-5.5+i*.58
        for s in(-1,1):quader(0,m,x-.14,x+.14,.5,4.6,s*2.5-.09,s*2.5+.09,0)
    for x in(-5.95,5.95):
        for s in(-1,1):quader(0,m,x-.18,x+.18,0,5.05,s*2.45-.18,s*2.45+.18,0)
        for y in(.18,4.88):quader(0,m,x-.15,x+.15,y-.18,y+.18,-2.45,2.45,0)
    for s in(-1,1):
        for y in(.18,4.88):quader(0,m,-5.95,5.95,y-.16,y+.16,s*2.48-.14,s*2.48+.14,0)
        quader(0,papier,-2.6,2.6,2.0,3.5,s*2.63-.02,s*2.63+.02,0);txt(schw,name,(0,2.75,s*2.66),.95,0 if s<0 else pi)
    for z in(-1.6,-.6,.6,1.6):stab(0,hell,(6.0,.5,z),(6.0,4.6,z),.07,None,5)
@bau
def cf_container1():container(rost,'KAI 9')
@bau
def cf_container2():container(pet,'NR. 714')
@bau
def cf_kante():
    # Kaikante mit Reling und Reifen, 11.75 lang, außen ist -z. Der Bordstein umschließt die Voxelreihe
    quader(0,beton2,-5.87,5.87,-.02,1.08,-.55,.55,.06)
    for x in(-5.2,-1.7,1.7,5.2):stab(0,warn if x in(-5.2,5.2) else gr,(x,1,0),(x,3.4,0),.13,None,6)
    for y in(2.1,3.2):rohr(0,papier,[(-5.8+i*.725,y-.12*(1-((i%5)/2.0-1)**2 if i%5<5 else 0),0) for i in range(17)],.06,5)
    for x in(-3.6,.2,4):reif(0,gum,(x,-1.6,-.95),1.05,1.05,.36,'z',18,8);stab(0,gum,(x,-.6,-.9),(x,.4,-.6),.06,None,4)
@bau
def cf_laterne():
    zyl(grau2,0,0,0,9.5,.22,.15,8);quader(0,beton,-.7,.7,0,.6,-.7,.7,.06);rohr(0,grau2,[(0,9.3,0),(0,10.2,-.4),(0,10.4,-1.6),(0,10.2,-2.4)],.13,6)
    dreh(dk,0,-2.4,[(10.4,.15),(10.0,.75),(9.8,.8)],14);dreh(natr,0,-2.4,[(9.85,.6),(9.55,.5),(9.4,.15)],12);quader(0,papier,-.5,.5,4.4,5.7,-.3,-.24,.02)
@bau
def cf_pumpe():
    # Dieselpumpe und Fässer
    quader(0,wein,-1.1,1.1,0,5,-.8,.8,.18);quader(0,papier,-.85,.85,3.1,4.6,-.86,-.78,.05);txt(schw,'DIESEL',(0,4.2,-.89),.42);txt(schw,'KEIN WORT',(0,3.5,-.89),.27);dreh(papier,0,0,[(5,.25),(5.3,.8),(6.3,.8),(6.6,.25)],16)
    rohr(0,gum,[(1.1,3.4,0),(1.9,3.0,-.2),(1.8,1.0,-.4),(1.3,1.4,-.5),(1.15,2.6,-.4)],.1,6)
    for x,z,m in((-3.2,.2,rost),(-4.9,.5,pet),(-4.0,-1.3,rost)):
        dreh(m,x,z,[(0,.8),(.9,.8),(.95,.87),(1.05,.8),(1.8,.8),(1.85,.87),(1.95,.8),(2.8,.8),(2.82,.1)],16)
    stab(0,oliv,(-6.6,.8,-1.2),(-6.6,.8,1.5),.8,None,16)
@bau
def cf_wache():
    # Wachhäuschen, vorn offen, 9 breit, 7 tief. Spind links, Telefon rechts
    quader(0,beton2,-4.7,4.7,-.1,.12,-3.7,3.7,0)
    for x in(-4.5,4.5):quader(0,grau2,x-.62,x+.62,0,9,-3.4,3.6,.05);quader(0,warn,x-.64,x+.64,1.2,1.9,-3.45,3.6,0)
    quader(0,grau2,-4.6,4.6,0,9,2.4,3.65,.05);quader(0,grau,-5.4,5.4,9,9.5,-4.6,4,.08);quader(0,dk,-5.45,5.45,9.4,9.65,-4.65,4.05,.05)
    leuchte(0,8.6,-1,3);txt(papier,'KÜSTENWACHE',(0,9.25,-4.68),.62)
    quader(0,oliv,-3.7,-1.5,.15,7,1.1,2.4,.05);stab(0,dk,(-2.6,.4,1.08),(-2.6,6.8,1.08),.04,None,4)
    for y in(5.6,5.9,6.2):quader(0,dk,-3.4,-2.9,y,y+.12,1.06,1.1,0)
    quader(0,papier,-2.3,-1.7,4.9,5.7,1.05,1.1,0);quader(0,nuss,.6,3.7,2.9,3.2,.6,2.4,.05)
    for x in(.8,3.5):quader(0,nuss,x-.1,x+.1,0,2.9,.8,2.2,0)
    quader(0,papier,1.0,3.3,5.8,7.3,2.3,2.4,0);rohr(0,wein,[(1.2,6.1,2.28),(1.9,6.8,2.28),(2.4,6.4,2.28),(3.1,7.0,2.28)],.04,4)
    sessel(-.2,-.2,pol,.1,2.6)
@bau
def cf_telefon():
    quader(0,schw,-.8,.8,0,.5,-.55,.55,.12);quader(0,schw,-.55,.55,.45,.9,-.1,.5,.1);dreh(papier,0,-.25,[(.5,.36),(.58,.36),(.6,.1)],14)
    stab(0,schw,(-.85,1.12,.2),(.85,1.12,.2),.16,None,8)
    for x in(-.85,.85):dreh(schw,x,.2,[(.85,.27),(1.15,.27),(1.25,.1)],10)
    rohr(0,gum,[(.8,.2,.3),(1.2,.1,.2),(1.4,.05,-.3),(1.7,.03,.4)],.05,5)
def fahne(m,text,mt):
    zyl(gr,0,0,0,13,.16,.1,8);quader(0,beton,-.8,.8,0,.6,-.8,.8,.06);dreh(gold,0,0,[(13,.1),(13.2,.24),(13.5,.1)],8)
    S=[]
    for i in range(13):
        x=.15+i*.5;w=.28*sin(i*.85)*min(1,i/4);S.append([(x,8.6-.04*i,w),(x,12.6-.04*i,w+.1*sin(i)),(x,12.6-.04*i,w+.1*sin(i)+.06),(x,8.6-.04*i,w+.06)])
    huelle(0,m,S);txt(mt,text,(3.1,10.4,-.42),2.3,0,.05);txt(mt,text,(3.1,10.4,.5),2.3,pi,.05)
@bau
def cf_fahne1():fahne(wein,'KW',papier)
@bau
def cf_fahne2():fahne(pet,'07',papier)
@bau
def cf_steg():
    # Anlegesteg, Land bei z 5, Wasser nach -z. Deck oben bei 1
    for i in range(13):z=4.6-i*1.05;quader(0,deck,-2.6,2.6,.86,1.04,z-.47,z+.47,.02)
    for x in(-2.3,2.3):
        quader(0,nuss,x-.15,x+.15,.4,.86,-8.4,5,0)
        for z in(-8,-3.5,1):zyl(nuss,x,z,-5,2.6 if z<0 else 1.2,.28,.24,8)
    rohr(0,papier,[(-2.3,2.3,-8),(-2.3,1.8,-5.7),(-2.3,2.3,-3.5)],.07,5);reif(0,orange,(2.3,2.1,-3.86),.6,.6,.16,'z',16,6)
    # Glocke am Galgen
    quader(0,nuss,1.55,2.45,1,7.4,2.55,3.45,.04);stab(0,nuss,(2,7.1,3),(-.2,7.1,3),.16,None,6)
    dreh(gold,0,3,[(5.4,.75),(5.6,.62),(6.2,.45),(6.6,.35),(6.8,.08)],16);stab(0,gum,(0,5.6,3),(0,4.4,3),.05,None,4);dreh(natr,2,3,[(7.4,.2),(7.7,.32),(8.1,.2)],8)
@bau
def kt_karte():
    # Alte Karte an der Wand, 3.4 breit, mit Falzen und Nadeln
    for i in range(4):
        x=-1.7+i*.85;d=.05 if i%2 else -.03
        huelle(0,papier,[[(x,y,d),(x+.85,y,-d),(x+.85,y,-d+.04),(x,y,d+.04)] for y in(-1.2,0,1.2)],False)
    rohr(0,gl2,[(-1.6,.9,-.09),(-.8,.3,-.09),(-.2,-.1,-.09),(.5,-.2,-.09),(1.5,-.9,-.09)],.05,5)
    for x,y in((-1.0,-.5),(.3,.6),(1.1,.1)):reif(0,wein,(x,y,-.09),.2,.2,.025,'z',14,4)
    rohr(0,wein,[(-1.0,-.5,-.09),(-.3,.2,-.09),(.3,.6,-.09),(1.1,.1,-.09)],.018,4)
    for x in(-1.55,1.55):dreh(gold,x,0,[(1.02,.08),(1.12,.08)],8)
@bau
def cf_boje():
    dreh(wein,0,0,[(-1.5,.6),(-.6,1.6),(.6,1.6),(.9,1.2),(1,.2)],16)
    for k in range(4):a=k*pi/2;stab(0,wein,(1.0*cos(a),.9,1.0*sin(a)),(.3*cos(a),4.6,.3*sin(a)),.1,None,5)
    dreh(dk,0,0,[(4.5,.5),(4.7,.5)],10);dreh(rot,0,0,[(4.7,.35),(5.3,.35),(5.5,.1)],10)
@bau
def cf_poller():
    dreh(dk,0,0,[(0,1.0),(.2,1.0),(.3,.55),(1.4,.5),(1.6,.85),(2.0,.85),(2.15,.3)],14);rohr(0,papier,[(.6*cos(q*.7),.6+q*.05,.6*sin(q*.7)) for q in range(19)],.11,5)
arg=sys.argv[sys.argv.index('--')+1:];blend='blend' in arg;arg=[a for a in arg if a!='blend']
for TYP in(list(B) if arg==['alle'] else arg):
    neu(TYP);B[TYP]();bpy.context.view_layer.update();print('==',TYP)
    if blend:bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=str(R0/(TYP+'.blend')),compress=True)
    root=R0;exec(EXPORT,globals())
