"""Statue vor der Zentrale, Funkmast und Schüssel auf Thorns Turm, Lautsprechermast. Maße in Spielvoxeln, y 0 ist der Boden, vorn ist -z.
Aufruf: blender -b --factory-startup --python-exit-code 1 -P blender/denkmal.py -- statue|funkmast|schuessel|sprecher [bild]
Schreibt inhalt/js/<typ>-mesh.js mit Modell und unsichtbarem Voxelgerüst. Die Statue nimmt die Figur aus blender/krahl.blend."""
import sys
from pathlib import Path
R0=Path(__file__).resolve().parent
QUELLE=(R0/'geraete.py').read_text(encoding='utf8');i=QUELLE.index("if TYP=='fsitz':");ENDE=QUELLE.index('bpy.context.view_layer.update();bpy.context.preferences')
exec(compile(QUELLE[:i],'geraete.py','exec'))
from mathutils import Matrix
from mathutils.bvhtree import BVHTree
bronze=mat('Fluglack.bronze','6b5130');dunkelb=mat('Fluglack.bronze2','4c3a22');gruen=mat('Fluglack.patina','4f7363');granit=mat('Fluglack.granit','59585a');granit2=mat('Fluglack.granit2','424144')
def gitterstab(a,b,r=.11,m=None,n=5):stab(0,m or weissl,a,b,r,r,n)
def schuessel(cx,cy,cz,r,s,m,tief=.34):
    # Parabolspiegel, offen nach s*z
    ringe=[(k/7*r,tief*r*(k/7)**2) for k in range(1,8)]
    def reihe(R,h,d):return [(cx+R*cos(2*pi*i/28),cy+R*sin(2*pi*i/28),cz+s*(h+d)) for i in range(28)]
    P=[reihe(R,h,-.14) for R,h in ringe]+[reihe(R,h,.06) for R,h in reversed(ringe)];huelle(0,m,P)
    for i in range(3):a=2*pi*i/3+.5;gitterstab((cx+r*.86*cos(a),cy+r*.86*sin(a),cz+s*tief*r*.74),(cx,cy,cz+s*r*.92),.07,dunl)
    stab(0,rotl,(cx,cy,cz+s*r*.8),(cx,cy,cz+s*r*1.0),.32,.2,10);stab(0,graul,(cx,cy,cz-s*1.2),(cx,cy,cz+s*.1),.55,.7,12)
def oval(m,x,y,z,a,b,c,n=10,_=0):huelle(0,m,[[(x+a*sin(pi*k/6)*cos(2*pi*i/n),y-b*cos(pi*k/6),z+c*sin(pi*k/6)*sin(2*pi*i/n)) for i in range(n)] for k in range(7)])
if TYP=='statue':
    S=3.7;SOCKEL=9;CX,CZ=9.5,15.0;W_,D_,H_=19,24,46
    with bpy.data.libraries.load(str(R0/'krahl.blend')) as (a,b):b.objects=a.objects
    L=[o for o in b.objects if o];root0={o.name:o for o in L if o.type!='MESH'}
    for o in L:bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
    G2=lambda v:Vector((v.x,v.z,-v.y));tm={o['joint']:G2(o.matrix_world.translation) for o in L if 'joint' in o}
    drehe=lambda p,o,rx,rz:Matrix.Rotation(rz,3,'Z')@(Matrix.Rotation(rx,3,'X')@(p-o))+o
    teile=[]
    for o in L:
        if o.type!='MESH' or not o.parent:continue
        J=o.parent['joint'];ev=o.evaluated_get(dg);me=ev.to_mesh();me.calc_loop_triangles();P=[]
        for v in me.vertices:
            p=G2(o.matrix_world@v.co)
            # Arm auf der Blickseite zeigt nach vorn oben, der andere greift an den Mantel
            if J==8:p=drehe(p,tm[8],.18,0)
            if J in(7,8):p=drehe(p,tm[7],1.95,-.1)
            if J==3:p=drehe(p,tm[3],.95,.35)
            if J in(2,3):p=drehe(p,tm[2],-.12,.06)
            if J in(5,6):p=p+Vector((0,0,-.35))
            if J==1:p=drehe(p,tm[1],.10,0)
            P.append((CX+p.x*S,SOCKEL+p.y*S,CZ+p.z*S))
        F=[tuple(t.vertices) for t in me.loop_triangles];n=o.data.materials[0].name.split('.')[0];ev.to_mesh_clear();teile.append((n,P,F))
    for o in L:bpy.data.objects.remove(o)
    lo=min(p[1] for _,P,_ in teile for p in P)
    allv=[];allf=[]
    for n,P,F in teile:
        P=[(x,y-lo+SOCKEL,z) for x,y,z in P];k=len(allv);allv+=P;allf+=[tuple(i+k for i in f) for f in F]
        m=dunkelb if n in('Mantelstoff','Nadelstreif','Budapester','Frisur','Braue','Iris') else gruen if n in('Pelz','Krawatte') else bronze
        ob=add(0,m,P,F);md=ob.modifiers.new('Weniger','DECIMATE');md.ratio=.42 if len(F)>300 else 1
    # Sockel mit Stufen, Schriftplatte vorn und hinten
    for x,y0,y1,m in((9.4,0,1,granit2),(7.6,1,2.1,granit),(6.2,2.1,7.9,granit2),(6.9,7.9,9.05,granit)):quader(0,m,CX-x,CX+x,y0,y1,CZ-x+.6,CZ+x-.6,.12)
    for s,ac in((-1,'v'),(1,'h')):
        z=CZ+s*5.62;quader(0,dunkelb,CX-5.3,CX+5.3,2.9,7.2,min(z,z+s*.12),max(z,z+s*.12),.05);schrift(0,mat('Messing.s%d'%s,'c9a45c'),'THORN',(CX,5.75,z+s*.14),2.3,ac,.06);schrift(0,mat('Messing.t%d'%s,'c9a45c'),'DURCH IHN HABT IHR LICHT',(CX,3.75,z+s*.14),.72,ac,.04)
    V=Vox(W_,H_,D_);bv=BVHTree.FromPolygons([Vector(p) for p in allv],allf);a=np.zeros((H_,D_,W_),bool)
    for y in range(SOCKEL,H_):
        for z in range(D_):
            for x in range(W_):
                if bv.find_nearest(Vector((x+.5,y+.5,z+.5)),.62)[0] is not None:a[y,z,x]=True
    # Was von außen nicht erreichbar ist, gehört zum Inneren
    r=np.pad(~a,1,constant_values=True);offen=np.zeros_like(r);offen[0]=True
    while True:
        n=offen.copy()
        for ax in range(3):
            for d in(1,-1):n|=np.roll(offen,d,ax)
        n&=r;n[0]=True
        if (n==offen).all():break
        offen=n
    a=~offen[1:-1,1:-1,1:-1];a[:SOCKEL]=False;V.wo(a,FAHRW)
    for x,y0,y1 in((9,0,1),(7,1,2),(6,2,8),(7,8,9)):V.box(int(CX-x),int(CX+x+1) if x<9 else 19,y0,y1,int(CZ-x+1),int(CZ+x),FAHRW)
    # Die Schuhsohlen stehen fest auf dem Sockel
    f=a[SOCKEL]|a[SOCKEL+1];V.g[SOCKEL][f]=FAHRW
if TYP=='funkmast':
    V=Vox(19,62,19);C=9.5;h=2.5
    ro=lambda y:rotl if int(y//7.5)%2==0 else weissl
    for sx in(-1,1):
        for sz in(-1,1):
            for k in range(6):stab(0,ro(k*7.5+.1),(C+sx*h,k*7.5,C+sz*h),(C+sx*h,k*7.5+7.5,C+sz*h),.24,.24,8)
            quader(0,granit,C+sx*h-.9,C+sx*h+.9,0,.7,C+sz*h-.9,C+sz*h+.9,.1)
    y=0
    while y<45:
        m=ro(y+1)
        for s in(-1,1):
            u=h if int(y/5)%2 else -h
            gitterstab((C-u,y,C+s*h),(C+u,y+5,C+s*h),.11,m);gitterstab((C+s*h,y,C+u),(C+s*h,y+5,C-u),.11,m)
            gitterstab((C-h,y+5,C+s*h),(C+h,y+5,C+s*h),.13,m);gitterstab((C+s*h,y+5,C-h),(C+s*h,y+5,C+h),.13,m)
        y+=5
    for y in lin(.8,44.6,38):gitterstab((C-.45,y,C+h),(C+.45,y,C+h),.05,graul,4)
    for s in(-1,1):gitterstab((C+s*.45,0,C+h),(C+s*.45,45,C+h),.06,graul,4)
    # Bühnen mit Geländer
    for y,r in((15,5.2),(30,4.6),(45,3.6)):
        quader(0,dunl,C-r,C+r,y,y+.3,C-r,C+r,.04)
        for s in(-1,1):
            for q in(1.2,2.2):gitterstab((C-r,y+q,C+s*r),(C+r,y+q,C+s*r),.06,gelbl);gitterstab((C+s*r,y+q,C-r),(C+s*r,y+q,C+r),.06,gelbl)
            for t in(-1,-.33,.33,1):gitterstab((C+t*r,y,C+s*r),(C+t*r,y+2.2,C+s*r),.06,gelbl);gitterstab((C+s*r,y,C+t*r),(C+s*r,y+2.2,C+t*r),.06,gelbl)
    schuessel(C,21.5,C-4.6,4.1,-1,weissl);schuessel(C,36.2,C+4.4,3.3,1,weissl)
    stab(0,graul,(C,21.5,C-3.6),(C,21.5,C-2),.5,.5,10);stab(0,graul,(C,36.2,C+3.4),(C,36.2,C+2),.5,.5,10)
    # Trommeln und Stabantennen
    for x,y,z in((-4.4,34,-1.4),(-4.4,18.6,1.6),(4.4,20,0),(4.4,39.5,-1)):
        s=1 if x>0 else -1;stab(0,weissl,(C+x,y,C+z),(C+x+s*1.1,y,C+z),1.15,1.15,18);stab(0,rotl,(C+x+s*1.1,y,C+z),(C+x+s*1.2,y,C+z),1.0,1.0,18);stab(0,graul,(C+s*h,y,C+z),(C+x,y,C+z),.2,.2,6)
    for sx in(-1,1):
        for sz in(-1,1):stab(0,weissl,(C+sx*3.4,45.3,C+sz*3.4),(C+sx*3.4,51.5,C+sz*3.4),.14,.09,6)
    stab(0,weissl,(C,45.3,C),(C,53,C),.42,.34,10);stab(0,rotl,(C,53,C),(C,61,C),.3,.12,8)
    for y in(48,50,52):
        for a,b in((1.6,0),(0,1.6)):gitterstab((C-a,y,C-b),(C+a,y,C+b),.09,graul)
    oval(rotr,C,61.3,C,.4,.4,.4,10,0)
    for sx in(-1,1):
        for y in(15,30,45):oval(rotr,C+sx*(5.0 if y==15 else 4.4 if y==30 else 3.4),y+2.6,C+sx*(5.0 if y==15 else 4.4 if y==30 else 3.4),.28,.32,.28,8,0)
    for a in(7,11):
        for b in(7,11):V.box(a,a+1,0,45,b,b+1,FAHRW)
    for y in range(0,45,5):
        V.box(7,12,y,y+1,7,8,FAHRW);V.box(7,12,y,y+1,11,12,FAHRW);V.box(7,8,y,y+1,7,12,FAHRW);V.box(11,12,y,y+1,7,12,FAHRW)
    V.box(5,14,15,16,5,14,FAHRW);V.box(5,14,30,31,5,14,FAHRW);V.box(6,13,45,46,6,13,FAHRW);V.box(9,10,46,61,9,10,FAHRW)
    for cy,z0,r in((21.5,4,4.1),(36.2,14,3.3)):
        q=np.sqrt((V.x-C)**2+(V.y-cy)**2);V.wo((q<r)&(V.z>z0)&(V.z<z0+1),FAHRW);k=int(cy);V.box(9,10,k,k+1,min(z0,9),max(z0,9)+1,FAHRW)
if TYP=='schuessel':
    V=Vox(14,15,12);C=7
    quader(0,granit,C-2.6,C+2.6,0,.8,4.4,9.6,.12);stab(0,graul,(C,.8,7),(C,6.6,7),.75,.55,14)
    for s in(-1,1):gitterstab((C+s*2,.8,8.8),(C,5.4,7.2),.2,graul,6)
    quader(0,dunl,C-1.3,C+1.3,6,8.6,6.1,7.9,.15);schuessel(C,8,5.2,6.4,-1,weissl,.30)
    for i in range(8):a=2*pi*i/8;gitterstab((C+1.0*cos(a),8+1.0*sin(a),6.2),(C+5.4*cos(a),8+5.4*sin(a),4.1),.1,graul)
    q=np.sqrt((V.x-C)**2+(V.y-8)**2);V.wo((q<6.3)&(q>=4)&(V.z>3)&(V.z<4),FAHRW);V.wo((q<4.6)&(V.z>4)&(V.z<5),FAHRW);V.wo((q<4.6)&(q>3.2)&(V.z>3)&(V.z<5),FAHRW)
    V.box(6,8,0,9,6,8,FAHRW);V.box(6,8,7,9,5,6,FAHRW);V.box(4,10,0,1,4,10,FAHRW)
if TYP=='sprecher':
    V=Vox(9,22,9);C=4.5
    holzm=mat('Ladeholz.mast','5d4a34');stab(0,holzm,(C,0,C),(C,20.5,C),.42,.32,10);quader(0,graul,C-.7,C+.7,3.2,5.6,C-1.0,C-.35,.08);quader(0,rotl,C-.5,C+.5,4.7,5.2,C-1.06,C-.98,0)
    rohr(0,dunl,[(C+.2,5.6,C-.6),(C+.4,9,C-.42),(C+.35,18,C-.4)],.07,5);quader(0,dunl,C-2.4,C+2.4,17.4,17.8,C-.2,C+.2,.04)
    for s in(-1,1):
        for y,k in((18.6,1.0),(15.6,.85)):
            P=[(.2,.3),(.9,.34),(1.6,.55),(2.4,1.0),(3.0,1.55),(3.2,1.75)];N=20
            huelle(0,graul,[[(C+r*k*cos(2*pi*i/N),y+r*k*sin(2*pi*i/N),C+s*(.3+q*k)) for i in range(N)] for q,r in P]+[[(C+r*k*.9*cos(2*pi*i/N),y+r*k*.9*sin(2*pi*i/N),C+s*(.36+q*k)) for i in range(N)] for q,r in reversed(P)]);stab(0,rotl,(C,y,C+s*.4),(C,y,C+s*2.2*k),.3,.22,8)
    quader(0,gelbl,C-1.0,C+1.0,8,9.6,C-.52,C-.46,.02);schrift(0,dunl,'ZUHÖREN',(C,8.8,C-.54),.42,'v',.01)
    V.box(4,5,0,21,4,5,FAHRW);V.box(3,6,18,20,1,8,FAHRW);V.box(3,6,15,17,2,7,FAHRW)
if TYP in('rechner','kern'):
    schwarz=mat('Fluglack.schrank','23272b');front=mat('Fluglack.blende','3a4147');elfen=mat('Fluglack.elfen','b7ad8d');spule=mat('Fluglack.spule','c8c2b0');band=mat('Fluglack.band','3b2418');gruenl=mat('Leuchte.gruen','4bff8a');gelbleu=mat('Leuchte.gelb','ffb52e');rotr2=mat('Leuchte.rot','ff2a18')
    def spulen(cx,cy,z,r):
        stab(0,band,(cx,cy,z),(cx,cy,z-.16),r*.82,r*.82,26);stab(0,spule,(cx,cy,z-.17),(cx,cy,z-.24),r*.3,r*.3,14)
        for i in range(3):
            a=2*pi*i/3+cx;stab(0,spule,(cx,cy,z-.2),(cx+r*.92*cos(a),cy+r*.92*sin(a),z-.2),.13*r,.2*r,6)
        reif2=[[(cx+q*cos(2*pi*i/26),cy+q*sin(2*pi*i/26),zz) for i in range(26)] for q,zz in((r*.88,z-.14),(r,z-.14),(r,z-.24),(r*.88,z-.24),(r*.88,z-.14))];huelle(0,spule,reif2,False)
if TYP=='rechner':
    V=Vox(6,10,4);C=3
    quader(0,schwarz,.15,5.85,0,9.8,.55,3.9,.12);quader(0,elfen,.35,5.65,.35,9.55,.42,.6,.08)
    quader(0,front,.65,5.35,5.3,9.2,.32,.46,.05);spulen(1.75,7.6,.32,1.0);spulen(4.25,7.6,.32,1.0);quader(0,dunl,2.4,3.6,5.5,6.3,.2,.34,.04)
    quader(0,front,.65,5.35,2.6,5.0,.32,.46,.05)
    for j in range(5):
        for i in range(9):
            q=(i*7+j*5)%11;stab(0,gruenl if q<4 else gelbleu if q<6 else rotr2 if q==7 else dunl,(1.0+i*.5,2.95+j*.42,.32),(1.0+i*.5,2.95+j*.42,.24),.1,.1,8)
    for y in lin(.7,2.2,7):quader(0,dunl,.8,5.2,y,y+.1,.34,.44,.02)
    for x in(1.2,2.4,3.6,4.8):rohr(0,rotl if x<3 else dunl,[(x,9.7,2.4),(x,10.4,2.4),(x+.2,10.6,3.2),(x+.2,10.2,3.9)],.12,6)
    V.box(0,6,0,10,1,4,FAHRW)
if TYP=='kern':
    V=Vox(17,14,9);C=8.5
    # Pult mit Bandmaschinen, darüber der Trichter, in der Mitte ein Glaszylinder mit Kaltsalz
    quader(0,granit2,.6,16.4,0,1.2,1.4,8.6,.15)
    for s in(-1,1):
        x=C+s*5.4;quader(0,schwarz,x-2.4,x+2.4,1.2,12.4,3.4,8.2,.2);quader(0,elfen,x-2.1,x+2.1,1.6,12.0,3.25,3.45,.1)
        spulen(x,9.6,3.24,1.75);spulen(x,5.6,3.24,1.75)
        for i in range(7):stab(0,(gruenl,gelbleu,gruenl,rotr2)[i%4],(x-1.5+i*.5,2.6,3.25),(x-1.5+i*.5,2.6,3.14),.13,.13,8)
        rohr(0,rotl,[(x,12.4,6),(x,13.4,6),(C+s*1.6,13.5,6),(C+s*1.0,12.3,6)],.24,8)
    glas=mat('Leuchte.eis','8fe0ff');stab(0,dunl,(C,1.2,5.8),(C,2.6,5.8),2.3,2.1,24);stab(0,glas,(C,2.6,5.8),(C,9.0,5.8),1.75,1.75,28);stab(0,dunl,(C,9.0,5.8),(C,10.2,5.8),2.0,2.2,24)
    for i in range(6):a=2*pi*i/6;stab(0,graul,(C+1.95*cos(a),2.5,5.8+1.95*sin(a)),(C+1.95*cos(a),9.1,5.8+1.95*sin(a)),.13,.13,6)
    P=[(0,.35),(.8,.4),(1.6,.7),(2.3,1.25),(2.8,1.9),(3.0,2.2)];N=28
    huelle(0,dunl,[[(C+r*cos(2*pi*i/N),11.6+r*.8*sin(2*pi*i/N),4.6-q) for i in range(N)] for q,r in P]+[[(C+r*.92*cos(2*pi*i/N),11.6+r*.74*sin(2*pi*i/N),4.66-q) for i in range(N)] for q,r in reversed(P)])
    quader(0,dunl,C-.9,C+.9,10.2,13,4.4,7,.15)
    quader(0,elfen,C-2.3,C+2.3,1.2,3.4,1.6,3.2,.12);schrift(0,dunl,'THORN SENIOR',(C,2.5,1.56),.5,'v',.02)
    V.box(1,16,0,1,2,8,FAHRW);V.box(1,6,1,12,4,8,FAHRW);V.box(11,16,1,12,4,8,FAHRW);V.box(7,10,1,13,5,7,FAHRW);V.box(6,11,1,3,2,5,FAHRW);V.box(6,11,12,13,5,7,FAHRW)
if TYP=='salzfass':
    V=Vox(4,6,4);C=2;blau=mat('Fluglack.fass','3f6f80');kalt=mat('Leuchte.salz','a5e8ff')
    N=26;P=[(0,1.6),(.12,1.72),(1.6,1.72),(1.75,1.84),(1.95,1.84),(2.1,1.72),(3.7,1.72),(3.85,1.84),(4.05,1.84),(4.2,1.72),(5.6,1.72),(5.72,1.6)]
    huelle(0,blau,[[(C+r*cos(2*pi*i/N),y,C+r*sin(2*pi*i/N)) for i in range(N)] for y,r in P]);stab(0,graul,(C+.7,5.6,C),(C+.7,5.95,C),.32,.3,12)
    quader(0,weissl,C-1.0,C+1.0,2.3,3.5,C-1.82,C-1.7,.03);schrift(0,rotl,'KALTSALZ',(C,3.1,C-1.85),.36,'v',.01);schrift(0,dunl,'NICHT WECKEN',(C,2.65,C-1.85),.2,'v',.01)
    for i in range(5):a=-.8+i*.4;oval(kalt,C+1.75*sin(a),5.3-.35*(i%2),C-1.72*cos(a),.09,.35,.09,8)
    V.box(0,4,0,6,1,3,FAHRW);V.box(1,3,0,6,0,4,FAHRW)
if TYP=='drohne':
    V=Vox(12,5,12);C=6;d=mat('Fluglack.drohne','25282c');auge=mat('Leuchte.auge','ff3420')
    oval(d,C,2.4,C,2.0,.95,2.7,18);quader(0,dunl,C-1.1,C+1.1,2.9,3.4,C-1.6,C+1.8,.2);stab(0,graul,(C,1.7,C-2.0),(C,1.7,C-2.75),.62,.5,14);stab(0,auge,(C,1.7,C-2.74),(C,1.7,C-2.86),.36,.36,14)
    for sx in(-1,1):
        for sz in(-1,1):
            x,z=C+sx*3.7,C+sz*3.7;stab(0,d,(C+sx*1.2,2.6,C+sz*1.3),(x,2.9,z),.3,.22,8);stab(0,graul,(x,2.3,z),(x,3.3,z),.42,.36,12)
            huelle(0,d,[[(x+q*cos(2*pi*i/22),y,z+q*sin(2*pi*i/22)) for i in range(22)] for q,y in((1.9,3.0),(2.05,3.0),(2.05,3.5),(1.9,3.5),(1.9,3.0))],False)
        stab(0,dunl,(C+sx*1.2,1.7,C-1),(C+sx*1.5,.3,C-1.6),.1,.1,6);stab(0,dunl,(C+sx*1.2,1.7,C+1),(C+sx*1.5,.3,C+1.6),.1,.1,6);stab(0,dunl,(C+sx*1.5,.3,C-2.2),(C+sx*1.5,.3,C+2.2),.12,.12,6)
    stab(0,dunl,(C,1.3,C-.2),(C,1.0,C-2.6),.18,.14,8);schrift(0,rotl,'N',(C,3.46,C+.2),1.2,'o',.02) if 0 else None
    V.box(4,8,1,4,3,9,FAHRW);V.box(1,11,2,3,2,3,FAHRW);V.box(1,11,2,3,9,10,FAHRW);V.box(5,7,2,3,2,10,FAHRW)
exec(compile(QUELLE[ENDE:],'geraete.py','exec'))
