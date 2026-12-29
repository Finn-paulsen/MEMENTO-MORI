"""Sitzreihe und Geräte für den Flughafen, Maße in Spielvoxeln, y 0 ist der Boden, vorn ist -z.
Aufruf: blender -b --factory-startup --python-exit-code 1 -P blender/geraete.py -- fsitz|treppe|tankwagen|schlepper|gepaeck|bank|roentgen [bild]
Schreibt inhalt/js/<typ>-mesh.js mit Modell und unsichtbarem Voxelgerüst (außer fsitz, der gehört zum Flugzeug)."""
import sys,runpy,json
from pathlib import Path
R0=Path(__file__).resolve().parent
exec(compile((R0/'basis.py').read_text(encoding='utf8'),'basis.py','exec'))
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
TYP=[a for a in sys.argv[sys.argv.index('--')+1:] if a!='bild'][0]
orig=[(0,0,0)];g=bpy.data.objects.new('Teil',None);bpy.context.collection.objects.link(g);g['joint']=0;groups=[g]
bpy.context.scene['typ']=TYP
exec(compile((root/'teile.py').read_text(encoding='utf8'),'teile.py','exec'))
exec(compile((root/'voxel.py').read_text(encoding='utf8'),'voxel.py','exec'))
weissl=mat('Fluglack.weiss','dddeda');gelbl=mat('Fluglack.gelb','d9a21a');rotl=mat('Fluglack.rot','a3201a');graul=mat('Fluglack.grau','8d9296');dunl=mat('Fluglack.dunkel','2b2f36');blaul=mat('Fluglack.blau','24456e')
lampe=mat('Leuchte','fff2dc');rundl=mat('Leuchte.gelb','ffa31c');rotr=mat('Leuchte.rot','ff2a1c');schirm=mat('Bildschirm','3fb4e8');schirm3=mat('Bildschirm.gelb','f0b23c');gitter=mat('Kunststoff.gitter','3a3d42');fgl=mat('Kunststoff.scheibe','1c262b')
V=None
def rad(x,z,r,b,s):
    drehteil(0,gummi,x,r,z,s,[(0,r*.55),(0,r*.93),(b*.18,r),(b*.82,r),(b,r*.93),(b,r*.55)],24);drehteil(0,chrom,x,r,z,s,[(b*.1,.05),(b*.1,r*.56),(b*.9,r*.56),(b*.75,r*.4),(b*.62,r*.14),(b*.8,.05)],18)
def zyl(m,c,r,z0,z1,n=32,kappe=.6):
    huelle(0,m,[[(c[0]+r*k*cos(2*pi*i/n),c[1]+r*k*sin(2*pi*i/n),z) for i in range(n)] for z,k in ((z0-kappe,.3),(z0-kappe*.7,.7),(z0,1),(z1,1),(z1+kappe*.7,.7),(z1+kappe,.3))])
if TYP=='fsitz':
    # Drei Plätze nebeneinander, x 0..6.8, Lehne hinten; y 0 ist der Kabinenboden
    stoff=mat('Polster.sitz','23344f');stoffh=mat('Polster.rand','7a1d1a');latz=mat('Polster.latz','cfcabb')
    for x in (1.1,5.7):quader(0,stahl,x-.1,x+.1,0,1.5,.3,2.3,0);quader(0,stahl,x-.18,x+.18,0,.12,0,2.9,0)
    for i in range(3):
        x=1.13+i*2.27;w=.98
        huelle(0,stoff,[[(x+a*w,1.55+h+.32*(1 if c>0 else 0)*(1-abs(a)*.12),z) for a,c in ((-1,-1),(1,-1),(1,.4),(.7,1),(-.7,1),(-1,.4))] for z,h in ((.1,-.02),(.35,.1),(1.4,.05),(2.35,-.05))],True)
        L=lambda y:2.25+(y-1.7)*.13
        huelle(0,stoff,[[(x+a*b,y,L(y)+c*d) for a,c in ((-1,-.35),(-.62,-1),(0,-.8),(.62,-1),(1,-.35),(1,1),(-1,1))] for y,b,d in ((1.7,.85,.2),(2.3,.98,.3),(3.6,.98,.27),(4.5,.9,.25),(5.35,.78,.24),(5.7,.6,.14))],True)
        quader(0,latz,x-.55,x+.55,4.75,5.68,L(5.2)-.32,L(5.2)-.2,.05)
        quader(0,kst2,x-.75,x+.75,2.75,4.0,L(3.4)+.3,L(3.4)+.4,.05);quader(0,stahl,x-.1,x+.1,4.0,4.16,L(4)+.32,L(4)+.42,0)
        quader(0,stoffh,x-.6,x+.6,2.05,2.12,.6,.8,0);quader(0,stahl,x-.14,x+.14,2.06,2.2,.62,.8,0)
    for i in range(4):x=-.02+i*2.27+(.02 if i==0 else 0);quader(0,kst,x-.12,x+.12,2.45,2.68,.35,2.3,.06);quader(0,kst,x-.08,x+.08,1.7,2.5,1.7,2.1,0)
if TYP=='treppe':
    V=Vox(31,24,8);n=18
    for k in range(n):
        x0=k*1.25;y=k+1;quader(0,stahl,x0,x0+1.4,y-.16,y,1.1,6.9,.03);quader(0,gelbl,x0-.02,x0+.1,y-.17,y+.02,1.1,6.9,0);quader(0,graul,x0+1.22,x0+1.3,y,y+.86,1.1,6.9,0)
    for z in (1,7):
        quer=[(0,.2),(22.6,18.1),(22.6,16.9),(1.0,-.0+.15)];huelle(0,gelbl,[[(x,y+.1,z+d) for x,y in quer] for d in (-.12,.12)],False)
        rohr(0,weissl,[(.3,.8,z),(.3,4.4,z),(22.5,22.0,z),(30.6,22.0,z)],.13,8)
        rohr(0,weissl,[(.3,2.7,z),(22.5,20.2,z),(30.6,20.2,z)],.08,6)
        for x in (4.2,8.4,12.6,16.8,21,25,30.4):y=min(18,x/1.25+.6);stab(0,weissl,(x,y,z),(x,y+4.0 if x>22 else x*.793+4.16,z),.09,.09,6)
    quader(0,stahl,22.5,30.8,17.75,18,1,7,.03);quader(0,gelbl,30.6,30.85,17.6,18.05,1,7,0);quader(0,gummi,30.8,31,17.0,18.2,.8,7.2,.1)
    for x in (23.3,29.6):
        for z in (1.2,6.8):stab(0,gelbl,(x,1.2,z),(x,17.8,z),.26,.22,8)
    for z in (1.2,6.8):stab(0,stahl,(23.3,2,z),(29.6,16.5,z),.12,.12,6);stab(0,stahl,(29.6,2,z),(23.3,16.5,z),.12,.12,6);stab(0,stahl,(12,9,z),(23.3,2,z),.14,.14,6)
    quader(0,graul,10.5,30.4,1.0,1.9,.9,7.1,.1)
    for x in (12.5,27.5):
        for z,s in ((.9,-1),(7.1,1)):
            huelle(0,gummi,[[(x+r*cos(2*pi*i/22),1.3+r*sin(2*pi*i/22),z+s*q) for i in range(22)] for q,r in ((-.35,.9),(-.3,1.25),(.3,1.25),(.35,.9))]);huelle(0,chrom,[[(x+r*cos(2*pi*i/14),1.3+r*sin(2*pi*i/14),z+s*q) for i in range(14)] for q,r in ((.3,.72),(.4,.6),(.42,.1))])
    schrift(0,rotl,'THORN AIR',(18.5,1.45,.84),.8,'v',.02);schrift(0,rotl,'THORN AIR',(18.5,1.45,7.16),.8,'h',.02)
    for k in range(23):y=min(18,int((k+.5)/1.25)+1);V.box(k,k+1,max(0,y-2),y,1,7,FAHRW);V.box(k,k+1,y,y+3,0,1,FAHRW);V.box(k,k+1,y,y+3,7,8,FAHRW)
    V.box(22,31,17,18,1,7,FAHRW);V.box(22,31,18,21,0,1,FAHRW);V.box(22,31,18,21,7,8,FAHRW);V.box(10,31,1,2,1,7,FAHRW)
    for a in (23,29):
        for b in (1,6):V.box(a,a+1,0,17,b,b+1,FAHRW)
    V.box(12,14,0,2,1,7,FAHRW)
if TYP=='tankwagen':
    V=Vox(12,15,42);C=6
    zyl(weissl,(C,7.6),4.5,13.5,39.5,36,.8);huelle(0,rotl,[[(C+4.54*cos(a),7.6+4.54*sin(a),z) for a in [2*pi*i/36 for i in range(36)]] for z in (25.4,27.6)])
    for z in (13.6,19.5,33.5,39.4):reif(0,stahl,(C,7.6,z),4.52,4.52,.13,'z',32,6)
    quader(0,dunl,C-2.2,C+2.2,1.9,3.1,3,40.5,.1);quader(0,graul,C-3,C+3,12.0,12.2,15,38,.05)
    for z in (18,26,34):huelle(0,stahl,[[(C+r*cos(2*pi*i/18),12.1+h,z+r*sin(2*pi*i/18)) for i in range(18)] for r,h in ((1.1,-.2),(1.1,.4),(.9,.6),(.1,.65))])
    for s in (-1,1):
        rohr(0,stahl,[(C+s*2.9,12.2,15),(C+s*2.9,13.6,15.4),(C+s*2.9,13.6,37.6),(C+s*2.9,12.2,38)],.1,6);quader(0,graul,C+s*4.4-.3,C+s*4.4+.3,3.2,3.5,14,39,.05)
        for z in (15.5,20):quader(0,rotl,C+s*4.1-.5,C+s*4.1+.5,1.6,3.2,z,z+3.6,.12)
        for z in (6.2,30.5,35.5):rad(C+s*3.3,z,2.05,1.5,s)
        rohr(0,gummi,[(C+s*4.9,2.4,25+q*.02+.9*cos(q*.7)) if False else (C+s*4.75,2.5+.8*sin(q*.7),26.2+.8*cos(q*.7)) for q in range(20)],.2,6)
    # Kabine
    huelle(0,rotl,[[(C+w*a,y,z) for a,(y,z) in zip((-1,-1,-1,-1,-1),())] or [(C+w,1.6,.6),(C+w,5.6,.3),(C+w*.94,10.2,2.2),(C+w*.94,10.6,3.2),(C+w*.94,10.6,10.6),(C+w,10.0,11.2),(C+w,1.8,11.2)] for w in (-4.6,-4.5,4.5,4.6)],False)
    huelle(0,fgl,[[(C+w,5.9,.36),(C+w*.96,9.7,1.94),(C+w*.96,9.72,2.1),(C+w,5.9,.6)] for w in (-4.0,4.0)],False)
    for s in (-1,1):huelle(0,fgl,[[(C+s*q,5.9,1.4),(C+s*q*.985,9.6,3.1),(C+s*q*.985,9.6,7.2),(C+s*q,5.9,7.2)] for q in (4.45,4.64)],False);quader(0,chrom,C+s*4.62-.05,C+s*4.62+.05,5.0,5.2,6.2,7.2,0);rohr(0,dunl,[(C+s*4.5,8.6,1.6),(C+s*5.4,8.8,1.2)],.09,6);quader(0,dunl,C+s*5.3-.3,C+s*5.3+.3,7.2,9.2,1.0,1.25,.06);quader(0,licht,C+s*3.4-.7,C+s*3.4+.7,2.5,3.5,.3,.44,.05)
    quader(0,dunl,C-4.6,C+4.6,1.2,2.2,.1,.8,.12);quader(0,dunl,C-2.2,C+2.2,2.8,4.6,.28,.46,.05);quader(0,rundl,C-2.2,C-.8,10.6,11.2,5,6,.1);quader(0,rundl,C+.8,C+2.2,10.6,11.2,5,6,.1)
    for s,a in ((-1,'v'),):pass
    def quer(s,text,y,h,z,m):
        c=bpy.data.curves.new('t','FONT');c.body=text;c.size=h;c.align_x='CENTER';c.align_y='CENTER';c.offset=.015*h;o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(o);bpy.data.objects.remove(o)
        bm=bmesh.new();bm.from_mesh(me);yy=-h*.6
        while yy<h*.6:bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,yy,0),plane_no=(0,1,0));yy+=.3
        bm.verts.index_update();vs=[(C+s*(sqrt(4.5**2-(y+p.co.y-7.6)**2)+.05),y+p.co.y,z-s*p.co.x) for p in bm.verts];f=[tuple(q.index for q in p.verts) for p in bm.faces];bm.free();n=(Vector(vs[f[0][1]])-Vector(vs[f[0][0]])).cross(Vector(vs[f[0][2]])-Vector(vs[f[0][0]]));add(0,m,vs,f if n.x*s>0 else [tuple(reversed(q)) for q in f],False)
    for s in (-1,1):quer(s,'KEROSIN',8.4,2.4,19.5 if s<0 else 33.5,rotl);quer(s,'FEUER VERBOTEN',5.9,1.0,33 if s<0 else 20,dunl)
    r=np.sqrt((V.x-C)**2+(V.y-7.6)**2);V.wo((r<4.4)&(V.z>13)&(V.z<40)&~((r<3.2)&(V.z>14.3)&(V.z<38.7)),FAHRW)
    V.box(4,8,1,3,3,40,FAHRW);V.box(2,10,2,10,1,11,FAHRW);V.box(3,9,6,9,3,10,0)
    for q in (5,29,34):V.box(1,4,0,4,q,q+3,FAHRW);V.box(8,11,0,4,q,q+3,FAHRW)
if TYP=='schlepper':
    V=Vox(10,8,17);C=5
    huelle(0,gelbl,[[(C+a*w,y,z) for a,y in ((-1,1.1),(1,1.1),(1,h),(.92,h+.25),(-.92,h+.25),(-1,h))] for z,w,h in ((.3,3.8,2.6),(.8,4.2,3.0),(6.5,4.2,3.1),(6.6,4.2,2.2),(11.2,4.2,2.2),(11.3,4.2,3.0),(16.2,4.2,3.0),(16.6,4.0,2.8))],False)
    for z in (1.0,1.6,2.2):quader(0,dunl,C-2.4,C+2.4,3.3,3.36,z,z+.3,0)
    for s in (-1,1):
        rad(C+s*3.2,3.4,1.5,1.3,s);rad(C+s*3.2,13.6,1.5,1.3,s);quader(0,licht,C+s*2.9-.5,C+s*2.9+.5,1.9,2.6,.14,.32,.05)
        for z in (6.8,11):stab(0,gitter,(C+s*3.8,2.4,z),(C+s*3.6,7.2,z+.1),.14,.12,8)
        quader(0,sitz_:=leder,C+s*1.7-1.1,C+s*1.7+1.1,2.4,3.1,8.6,10.7,.15);quader(0,sitz_,C+s*1.7-1.1,C+s*1.7+1.1,3.1,5.0,10.4,10.8,.12)
    huelle(0,weissl,[[(C+a*w,y,z) for a,y in ((-1,7.2),(1,7.2),(.9,7.5),(-.9,7.5))] for z,w in ((6.3,3.9),(11.5,3.9))],False);huelle(0,rundl,[[(C+r*cos(2*pi*i/14),7.5+h,9+r*sin(2*pi*i/14)) for i in range(14)] for r,h in ((.4,0),(.4,.45),(.1,.55))])
    reif(0,kst,(C-1.7,4.5,7.4),.62,.62,.07,'y',20,6);stab(0,kst,(C-1.7,3,6.9),(C-1.7,4.5,7.4),.09,.09,6);quader(0,stahl,C-.4,C+.4,1.3,1.8,16.5,17.0,.05);quader(0,dunl,C-4.2,C+4.2,1.0,1.6,-.0,.4,.08)
    V.box(1,9,1,3,0,17,FAHRW);V.box(1,9,0,1,2,5,FAHRW);V.box(1,9,0,1,12,15,FAHRW);V.box(2,8,3,5,10,11,FAHRW)
if TYP=='gepaeck':
    V=Vox(8,9,15);C=4
    quader(0,dunl,.5,7.5,1.5,2.0,1,14,.06);quader(0,blaul,.5,7.5,8.0,8.3,1,14,.08)
    for x in (.7,7.3):
        for z in (1.2,7.5,13.8):stab(0,gitter,(x,2,z),(x,8,z),.13,.13,6)
        rohr(0,gitter,[(x,4.2,1.2),(x,4.2,13.8)],.08,5)
    stab(0,stahl,(C,1.6,1),(C,1.2,-.0),.16,.13,6);reif(0,stahl,(C,1.2,.0),.3,.3,.08,'y',12,5)
    for s in (-1,1):
        for z in (3,12):rad(C+s*2.5,z,1.0,.8,s)
    import random;random.seed(5);F=[mat('Kunststoff.k%d'%i,c) for i,c in enumerate(('6b1c1a','24456e','2f4a32','8a5a24','44474c','b0843a'))]
    for z in (1.6,4.8,8.0,11.0):
        for x in (.9,4.1):
            y=2.0
            while y<6.2:
                h=random.uniform(1.3,2.0);w=random.uniform(2.4,3.0);d=random.uniform(2.2,2.9);m=random.choice(F);quader(0,m,x,x+w,y,y+h,z,z+d,.18);quader(0,stahl,x+w/2-.4,x+w/2+.4,y+h/2-.06,y+h/2+.06,z-.12,z+.02,0);y+=h+.02
    V.box(0,8,1,2,1,14,FAHRW);V.box(1,7,2,8,1,14,CRATE:=25);V.box(0,8,8,9,1,14,FAHRW)
    for q in (2,11):V.box(1,7,0,1,q,q+2,FAHRW)
if TYP=='bank':
    V=Vox(14,5,4);sb=mat('Polster.bank','2b2d31')
    quader(0,stahl,.3,13.7,1.35,1.6,1.4,1.75,.04)
    for x in (2,12):stab(0,stahl,(x,0,.5),(x,1.4,1.5),.13,.13,8);stab(0,stahl,(x,0,2.7),(x,1.4,1.6),.13,.13,8)
    for i in range(4):
        x=1.9+i*3.4;huelle(0,sb,[[(x+a*1.45,y+d*b,z+e*b) for a,b in ((-1,0),(1,0),(1,1),(-1,1))] for y,z,d,e in ((1.75,.1,.22,.05),(1.62,1.2,.22,.02),(1.62,2.2,.22,-.05),(1.9,2.7,.16,-.18),(3.0,3.0,.04,-.24),(4.4,3.35,.04,-.24))],True)
        for k in (-1,1):quader(0,stahl,x+k*1.6-.08,x+k*1.6+.08,2.6,2.75,.6,2.6,0);quader(0,stahl,x+k*1.6-.07,x+k*1.6+.07,1.6,2.6,1.5,1.7,0)
    V.box(0,14,0,2,1,3,FAHRW);V.box(0,14,2,4,3,4,FAHRW)
if TYP=='roentgen':
    # Band mit Röntgentunnel (x 0..7) und Torbogen daneben (x 9..16), Band läuft in z
    V=Vox(17,11,26)
    quader(0,graul,0,7,0,3.0,1,25,.12);quader(0,gummi,.8,6.2,3.0,3.12,.6,25.4,.05)
    for z in lin(1,25,16):quader(0,dunl,.8,6.2,3.12,3.14,z-.06,z+.06,0)
    huelle(0,weissl,[[(3.5+a*3.7,y,z) for a,y in ((-1,0),(-1,8.2),(-.8,8.8),(.8,8.8),(1,8.2),(1,0),(.74,0),(.74,6.6),(-.74,6.6),(-.74,0))] for z in (8,18)],False)
    for z in (8.05,17.95):
        for i in range(9):x=1.0+i*.62;quader(0,gummi,x-.28,x+.28,3.2,6.6,z-.04,z+.04,0)
    quader(0,dunl,5.2,7.5,6.0,9.6,18.6,19.4,.1);quader(0,schirm,5.4,7.3,7.4,9.3,19.4,19.44,0);quader(0,rundl,3,4,8.8,9.3,12.5,13.5,.1);quader(0,rotl,-.3,-.2,5.2,6.6,10,16,0)
    for i,x in enumerate((9.4,15.6)):quader(0,weissl,x-.55,x+.55,0,9.2,12,14,.12);quader(0,rotr if i else lampe,x-.2,x+.2,3,8,11.94,12.0,0)
    quader(0,weissl,8.9,16.1,9.0,10.2,12,14,.12);quader(0,rundl,12,13,9.4,9.8,11.9,12,0)
    quader(0,gitter,1.5,5.5,3.2,4.6,3,5.4,.15);quader(0,mat('Polster.k','6b3a1c'),1.8,5.0,3.2,4.9,20.5,23.0,.25)
    V.box(0,7,0,3,1,25,FAHRW);V.box(0,1,3,8,8,18,FAHRW);V.box(6,7,3,8,8,18,FAHRW);V.box(0,7,8,9,8,18,FAHRW);V.box(9,10,0,10,12,14,FAHRW);V.box(15,16,0,10,12,14,FAHRW);V.box(9,16,9,10,12,14,FAHRW)
bpy.context.view_layer.update();bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/(TYP+'.blend')),compress=True)
if 'bild' in sys.argv:
    import os
    sc=bpy.context.scene;sc.render.engine='BLENDER_WORKBENCH';sh=sc.display.shading;sh.light='STUDIO';sh.color_type='MATERIAL';sh.show_cavity=True;sc.render.resolution_x=700;sc.render.resolution_y=460;w=bpy.data.worlds.new('w');sc.world=w
    P=[o.matrix_world@Vector(c) for o in sc.objects if o.type=='MESH' for c in o.bound_box];lo=[min(p[k] for p in P) for k in range(3)];hi=[max(p[k] for p in P) for k in range(3)];m=Vector([(a+b)/2 for a,b in zip(lo,hi)]);R=(Vector(hi)-Vector(lo)).length
    cam=bpy.data.objects.new('k',bpy.data.cameras.new('k'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.lens=45;cam.data.clip_end=500
    cam.location=m+Vector((-.75,.95,.5)).normalized()*R*1.25;cam.rotation_euler=(m-cam.location).to_track_quat('-Z','Y').to_euler();sc.render.filepath=os.path.join(os.environ['TEMP'],'ge_'+TYP+'.png');bpy.ops.render.render(write_still=True)
runpy.run_path(str(root/'export.py'))
if V:V.schreibe(root.parent/'inhalt/js'/(TYP+'-mesh.js'),TYP.upper())
