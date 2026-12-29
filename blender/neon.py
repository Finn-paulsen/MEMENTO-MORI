"""Neonhafen: Einrichtung, Fassadenteile und Leuchtschriften. Maße in Spielvoxeln (25 cm), y 0 ist der Boden, vorn ist -z.
Aufruf: blender -b --factory-startup --python-exit-code 1 -P blender/neon.py -- alle | nh_tresen nh_regal ...
Schreibt inhalt/js/<typ>-mesh.js, mit dem Zusatz 'blend' auch blender/<typ>.blend. Aufgestellt wird alles in spiel/neonhafen.js."""
import sys,random
from pathlib import Path
R0=Path(__file__).resolve().parent
BASIS=compile((R0/'basis.py').read_text(encoding='utf8'),'basis.py','exec')
_t=(R0/'teile.py').read_text(encoding='utf8');SCHRIFT='C:/Windows/Fonts/arialbd.ttf'
if Path(SCHRIFT).exists():_t=_t.replace("c.body=text;","c.body=text;c.font=bpy.data.fonts.load(SCHRIFT,check_existing=True);")
TEILE=compile(_t,'teile.py','exec');EXPORT=compile((R0/'export.py').read_text(encoding='utf8'),'export.py','exec')
FARBEN={
 'dk':('Stahl.dunkel','191d22'),'gr':('Stahl.grau','4c555c'),'hell':('Stahl.hell','8b979d'),'ku':('Messing.kupfer','a4683a'),'gold':('Messing.gold','c29342'),
 'schw':('Lack.schwarz','0e1014'),'ws':('Lack.weiss','c8cfd0'),'pet':('Lack.petrol','1b4a52'),'wein':('Lack.wein','5a1626'),'nacht':('Lack.nacht','1b2138'),'oliv':('Lack.oliv','474d33'),
 'nuss':('Lack.nuss','4a2817'),'nuss2':('Lack.nuss2','6b3d22'),'pol':('Leder.wein','6d1b2c'),'pol2':('Leder.gruen','234539'),'stoff':('Stoff.grau','7d7a76'),'stoffb':('Stoff.blau','47617f'),'stoffg':('Stoff.gelb','c79a45'),
 'papier':('Papier','d8cfb6'),'gum':('Gummi.neu','17181a'),'glasd':('Rauchglas.dunkel','1a2a30'),'glasg':('Rauchglas.gruen','2f5a45'),'glasb':('Rauchglas.braun','5a3416'),'glasw':('Rauchglas.hell','7d979c'),
 'pink':('Glut.pink','ff2f8e'),'cy':('Glut.cyan','28e4ff'),'warm':('Glut.warm','ffb060'),'rot':('Glut.rot','ff3426'),'gruen':('Glut.gruen','4dffa0'),'gelb':('Glut.gelb','ffcf3a'),'lila':('Glut.lila','a457ff'),
 'warms':('Glut.fenster','9c5a26'),'kalts':('Glut.fensterkalt','2b6676'),'rosas':('Glut.fensterrosa','7d2850')}
def neu(typ):
    global orig,groups
    exec(BASIS,globals())
    for o in list(bpy.data.objects):bpy.data.objects.remove(o)
    orig=[(0,0,0)];g=bpy.data.objects.new('Teil',None);bpy.context.collection.objects.link(g);g['joint']=0;groups=[g];bpy.context.scene['typ']=typ
    exec(TEILE,globals())
    for k,(n,c) in FARBEN.items():globals()[k]=mat(n,c)
def zyl(m,x,z,y0,y1,r,r2=None,n=20):return stab(0,m,(x,y0,z),(x,y1,z),r,r2,n)
def dreh(m,x,z,prof,n=20):
    # Drehkörper um die Senkrechte, prof: (y, Radius) von unten nach oben
    ob=huelle(0,m,[[(x+max(r,.004)*cos(2*pi*i/n),y,z+max(r,.004)*sin(2*pi*i/n)) for i in range(n)] for y,r in prof]);kanten(ob);return ob
def roehre(m,text,mitte,hoehe,r=.07,dicke=0,n=2,achse='v'):
    # Leuchtröhre entlang der Buchstabenkontur
    c=bpy.data.curves.new('t','FONT');c.body=text;c.font=bpy.data.fonts.load(SCHRIFT,check_existing=True);c.size=hoehe;c.align_x='CENTER';c.align_y='CENTER';c.fill_mode='NONE';c.bevel_depth=r;c.bevel_resolution=1;c.resolution_u=n
    o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);bpy.context.view_layer.update();me=o.to_mesh()
    P=[p.co.copy() for p in me.vertices];F=[tuple(p.vertices) for p in me.polygons];o.to_mesh_clear();bpy.data.objects.remove(o)
    q=1 if achse=='h' else -1
    ob=add(0,m,[(mitte[0]+q*p.x,mitte[1]+p.y,mitte[2]+q*p.z) for p in P],F,True)
    bm=bmesh.new();bm.from_mesh(ob.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.001);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(ob.data);bm.free();return ob
def flasche(x,y,z,m,h=1.2,r=.17,etikett=None):
    dreh(m,x,z,[(y,r*.9),(y+.04,r),(y+h*.55,r),(y+h*.7,r*.42),(y+h*.95,r*.36),(y+h,r*.42)],9)
    if etikett:dreh(etikett,x,z,[(y+h*.15,r*1.04),(y+h*.42,r*1.04)],9)
def glas_(x,y,z,m,h=.5):dreh(m,x,z,[(y,.1),(y+.05,.13),(y+h,.18)],9)
def kissen(m,x0,x1,y0,y1,z0,z1,r=.18):
    box(0,m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,r)
def schild(text,farbe,rand,unten=None):
    # Senkrechtes Schild quer zur Hauswand: Wand bei x 0, Ausleger nach +x, von beiden Seiten lesbar
    n=len(text);H=n*2.15+.9;x0,x1=.7,3.3
    quader(0,schw,x0,x1,0,H,-.32,.32,.1)
    for s in(-1,1):
        for a,b in(((x0+.12,.12),(x1-.12,.12)),((x1-.12,.12),(x1-.12,H-.12)),((x1-.12,H-.12),(x0+.12,H-.12)),((x0+.12,H-.12),(x0+.12,.12))):stab(0,rand,(a[0],a[1],s*.4),(b[0],b[1],s*.4),.055,None,6)
        for i,ch in enumerate(text):roehre(farbe,ch,((x0+x1)/2,H-1.5-i*2.15,s*.42),1.95,.085,achse='h' if s>0 else 'v')
    for y in(.8,H-.8):quader(0,dk,-.05,x0+.05,y-.12,y+.12,-.12,.12,0);quader(0,gr,-.05,.1,y-.4,y+.4,-.35,.35,0)
    rohr(0,gum,[(0,H-.3,.2),(.4,H+.4,.2),(1.2,H+.25,.1),(1.5,H,.0)],.06,6)
B={}
def bau(f):B['nh_'+f.__name__]=f;return f
# ---------------------------------------------------------------- Fassade
@bau
def bar():schild('BAR',pink,cy)
@bau
def klinik():schild('KLINIK',gruen,ws)
@bau
def z404():schild('404',cy,pink)
@bau
def pfand():schild('PFAND',gelb,rot)
@bau
def zero():
    # Hauptschild über der Bartür: ZERO mit durchgestrichener Null
    quader(0,schw,-4.6,4.6,0,3.3,-.25,0,.08);roehre(pink,'ZERO',(0,1.72,-.36),2.9,.1,n=3);stab(0,cy,(2.0,.55,-.42),(3.75,2.9,-.42),.07,None,7)
    for y in(.2,3.1):stab(0,cy,(-4.4,y,-.33),(4.4,y,-.33),.06,None,6)
@bau
def klima():
    quader(0,ws,-1.5,1.5,.5,2.5,-1.3,0,.08);dz=[]
    for r in(.25,.5,.75):reif(0,dk,(-.45,1.5,-1.34),r,r,.04,'z',18,5)
    for k in range(4):a=k*pi/4;stab(0,dk,(-.45-.8*cos(a),1.5-.8*sin(a),-1.36),(-.45+.8*cos(a),1.5+.8*sin(a),-1.36),.03,None,5)
    for i in range(6):quader(0,gr,.65,1.35,.8+i*.27,.9+i*.27,-1.36,-1.28,0)
    for x in(-1.1,1.1):quader(0,dk,x-.08,x+.08,.3,.5,-1.2,0,0);stab(0,dk,(x,.35,-1.1),(x,-.4,0),.06,None,5)
    rohr(0,gum,[(1.3,.7,-.6),(1.7,.5,-.5),(1.75,-1.5,-.2),(1.75,-3.5,-.15)],.09,6)
def fenster(licht,vor,bew):
    # 4 breit, 5 hoch, liegt auf der Wand bei z 0
    quader(0,licht,-1.7,1.7,.3,4.7,-.06,.0,0);random.seed(7+bew)
    for x0,x1,y0,y1 in((-2,2,0,.3),(-2,2,4.7,5),(-2,-1.7,0,5),(1.7,2,0,5),(-.09,.09,.3,4.7)):quader(0,dk,x0,x1,y0,y1,-.35,0,.03)
    quader(0,gr,-2.2,2.2,-.2,.05,-.75,0,.03)
    if vor=='jal':
        for i in range(12):quader(0,papier,-1.65,1.65,4.55-i*.19,4.63-i*.19,-.16,-.08,0)
    if vor=='vorhang':
        for s in(-1,1):huelle(0,pol if bew%2 else stoffb,[[(s*(1.7-(.95+.12*sin(y))*k/14),y,-.12-.07*sin(k*2.1)) for k in range(15)]+[(s*(1.7-(.95+.12*sin(y))*k/14),y,-.07) for k in reversed(range(15))] for y in(.32,1.6,3,4.68)])
    if bew==1:
        for x in(-1.4,-.6,.5,1.3):
            dreh(ku,x,-.55,[(0,.2),(.4,.28)],8)
            for k in range(6):a=k*1.05;stab(0,oliv,(x,.35,-.55),(x+.4*cos(a),.9+.2*(k%2),-.55+.25*sin(a)),.05,.01,4)
    if bew==2:
        # Silhouette einer Person am Fenster
        dreh(schw,.7,-.02,[(.3,.55),(1.9,.6),(2.3,.5),(2.45,.2),(2.6,.2),(2.75,.33),(3.1,.36),(3.4,.18)],12)
@bau
def fenster1():fenster(warms,'vorhang',1)
@bau
def fenster2():fenster(kalts,'jal',0)
@bau
def fenster3():fenster(rosas,'vorhang',2)
@bau
def balkon():
    quader(0,dk,-3.2,3.2,0,.25,-2.4,0,.03)
    for y in(1.4,2.7,3.6):
        stab(0,gr,(-3.1,y,-2.3),(3.1,y,-2.3),.07,None,6)
        for s in(-1,1):stab(0,gr,(s*3.1,y,-2.3),(s*3.1,y,0),.07,None,6)
    for i in range(13):stab(0,gr,(-3.1+i*.516,.2,-2.3),(-3.1+i*.516,3.6,-2.3),.035,None,4)
    # Wäsche
    for x,w,h,m in((-2.1,1.3,2.0,stoffb),(-.4,1.5,1.5,papier),(1.4,1.2,2.2,pol)):huelle(0,m,[[(x+w*(k/8-.5),3.55-h*t,-2.42-.08*sin(k*1.9)*t-.02*d) for k in range(9)]+[(x+w*(k/8-.5),3.55-h*t,-2.36-.08*sin(k*1.9)*t) for k in reversed(range(9))] for t,d in((0,0),(.5,1),(1,1))])
    quader(0,ku,2.0,2.9,.25,.9,-1.2,-.4,.05)
@bau
def rohre():
    # Steigleitungen, 11 hoch: lässt sich stapeln
    for x,r,m in((-.9,.28,gr),(-.2,.2,ku),(.35,.14,dk),(.8,.2,gr)):
        zyl(m,x,-r-.1,0,11,r,None,10)
        for y in(1.5,7.2):zyl(dk,x,-r-.1,y,y+.3,r*1.25,None,10)
    for y in(3,9):quader(0,dk,-1.3,1.1,y,y+.18,-.75,0,0)
    reif(0,rot if False else pol,(-.2,5,-.62),.36,.36,.06,'z',14,5);stab(0,dk,(-.2,5,-.3),(-.2,5,-.65),.07,None,6)
@bau
def markise():
    # 8 breit, Wand bei z 0
    n=10
    for i in range(n):
        x0=-4+i*.8;m=pol if i%2 else papier
        huelle(0,m,[[(x0+k*.8,2.0,0),(x0+k*.8,1.0,-2.6),(x0+k*.8,.45,-2.7),(x0+k*.8,.45,-2.62),(x0+k*.8,.92,-2.5),(x0+k*.8,1.9,0)] for k in(0,1)],False)
    for s in(-1,1):stab(0,dk,(s*3.9,.2,0),(s*3.9,1.0,-2.5),.07,None,5)
    stab(0,warm,(-3.7,1.25,-1.3),(3.7,1.25,-1.3),.07,None,6)
@bau
def kabel():
    # Über die Gasse gespannt: x -6 bis 6, Durchhang, Lampions und Glühbirnen
    random.seed(4)
    for z,d,r in((-.5,1.6,.06),(0,2.1,.08),(.45,1.3,.05),(.7,2.5,.045)):rohr(0,gum,[(-6+k,-d*(1-((k-6)/6)**2),z) for k in range(13)],r,5)
    for x in(-3.6,-1.3,1.1,3.4):
        y=-2.1*(1-(x/6)**2);stab(0,gum,(x,y,0),(x,y-.35,0),.03,None,4)
        m=warm if x in(-3.6,1.1) else rot
        dreh(m,x,0,[(y-1.55,.25),(y-1.4,.5),(y-1.0,.62),(y-.6,.5),(y-.42,.25)],12);dreh(schw,x,0,[(y-.44,.27),(y-.33,.27)],10);dreh(schw,x,0,[(y-1.66,.27),(y-1.53,.27)],10)
@bau
def automat():
    quader(0,pet,-1.8,1.8,.2,7.6,-1.5,1.4,.12);quader(0,dk,-1.7,1.7,0,.25,-1.4,1.3,0);quader(0,schw,-1.55,.65,2.3,7.0,-1.56,-1.48,.03)
    for j in range(4):
        quader(0,gr,-1.5,.6,2.5+j*1.1,2.56+j*1.1,-1.66,-1.5,0)
        for i in range(6):dreh([wein,gold,ws,pol2,ku,hell][(i+j*2)%6],-1.3+i*.35,-1.62,[(2.56+j*1.1,.12),(2.6+j*1.1,.14),(3.2+j*1.1,.14),(3.25+j*1.1,.11)],8)
    for a,b in(((-1.62,2.2),(-1.62,7.1)),((.72,2.2),(.72,7.1)),((-1.62,7.1),(.72,7.1))):stab(0,cy,(a[0],a[1],-1.6),(b[0],b[1],-1.6),.07,None,6)
    quader(0,schw,.9,1.6,4.6,5.6,-1.58,-1.48,.02);quader(0,gruen,1.0,1.5,5.2,5.5,-1.62,-1.56,0)
    for i in range(6):quader(0,hell,1.0+(i%2)*.28,1.2+(i%2)*.28,4.7+(i//2)*.14,4.8+(i//2)*.14,-1.62,-1.56,0)
    quader(0,schw,-1.2,.4,.8,1.7,-1.56,-1.48,.03);schrift(0,pink,'ERINNERUNG',(-.45,7.32,-1.53),.42,'v',.02)
@bau
def stand():
    # Nudelstand: 7 breit, Kunde steht vorn bei -z
    quader(0,nuss,-3.4,3.4,0,3.6,-1.2,-.9,.05);quader(0,nuss2,-3.7,3.7,3.6,3.9,-1.7,.9,.06);quader(0,nuss,-3.4,-3.1,0,3.6,-.9,.8,0);quader(0,nuss,3.1,3.4,0,3.6,-.9,.8,0)
    for i in range(7):quader(0,nuss2,-3.2+i*.95,-2.9+i*.95,.2,3.4,-1.28,-1.18,0)
    for x in(-3.5,3.5):
        for z in(-1.5,.7):zyl(dk,x,z,3.8,8.4,.1,None,6)
    huelle(0,pol,[[(x,8.3,-2.6),(x,9.3,-.3),(x,8.3,1.6),(x,8.15,1.6),(x,9.12,-.3),(x,8.15,-2.6)] for x in(-4.1,4.1)],False)
    for i in range(9):huelle(0,papier if i%2 else pol,[[(-4.0+i*.89+k*.87,8.2,-2.6),(-4.0+i*.89+k*.87,7.3+.1*sin(i),-2.66),(-4.0+i*.89+k*.87,7.3+.1*sin(i),-2.62),(-4.0+i*.89+k*.87,8.2,-2.55)] for k in(0,1)],False)
    for x in(-1.8,.2):dreh(gr,x,-.2,[(3.9,.75),(4.9,.8),(5.0,.86),(5.0,.7),(4.7,.68)],18);dreh(nuss2,x,-.2,[(4.7,.7),(4.75,.05)],16)
    for x,z in((1.7,-1.1),(2.5,-.9),(2.0,.1),(-3,-1.2)):dreh(ws,x,z,[(3.9,.2),(4.0,.25),(4.25,.45),(4.25,.38),(4.05,.05)],12);stab(0,wein,(x-.2,4.2,z),(x+.55,4.55,z-.1),.03,None,4)
    for x in(-2.4,0,2.4):
        stab(0,gum,(x,8.6,-1.2),(x,7.4,-1.2),.03,None,4);dreh(warm,x,-1.2,[(6.4,.2),(6.6,.42),(7.0,.5),(7.3,.3)],12);dreh(schw,x,-1.2,[(7.28,.32),(7.42,.2)],10)
    roehre(gelb,'NUDELN',(0,9.35,-2.5),1.7,.075);quader(0,schw,-3.3,3.3,8.5,10.2,-2.4,-2.25,.05)
    for x in(-2.4,0,2.4):hocker_(x,-3.3,2.5)
def hocker_(x,z,h=3.0,m=None):
    dreh(dk,x,z,[(0,.62),(.12,.6),(.2,.15)],16);zyl(hell,x,z,.1,h-.3,.1,None,8);reif(0,hell,(x,h*.38,z),.42,.42,.05,'y',16,5);dreh(m or pol,x,z,[(h-.35,.5),(h-.3,.62),(h-.05,.64),(h+.05,.5),(h+.07,.02)],18)
@bau
def muell():
    random.seed(9)
    for x,z,r in((-1.3,0,1.0),(.2,.4,1.15),(-.4,-.8,.85),(1.5,-.2,.8)):
        N=14;huelle(0,schw,[[(x+r*k*(1+.12*sin(i*2.3+j))*cos(2*pi*i/N),y*r,z+r*k*(1+.12*cos(i*3.1+j))*sin(2*pi*i/N)) for i in range(N)] for j,(y,k) in enumerate(((0,.7),(.25,1),(.8,.95),(1.2,.6),(1.4,.2),(1.6,.28),(1.65,.05)))])
    quader(0,nuss2,1.8,3.2,0,1.1,-.9,.5,.03);quader(0,papier,1.9,3.1,1.1,1.16,-.8,.4,0);quader(0,nuss2,2.0,3.0,1.16,2.0,-.6,.3,.03)
    flasche(-2.3,0,-.9,glasg);stab(0,glasb,(-.2,.15,-1.7),(.7,.15,-1.5),.16,.08,8)
# ---------------------------------------------------------------- Bar
@bau
def tresen():
    # 10 breit, 1.9 tief. Gast steht vorn bei -z
    quader(0,nuss,-5,5,.35,4.0,-.75,.75,.05);quader(0,schw,-4.9,4.9,0,.35,-.55,.7,0);quader(0,nuss2,-5.2,5.2,4.0,4.3,-1.15,.95,.08);quader(0,gold,-5.2,5.2,4.08,4.2,-1.2,-1.14,0)
    for i in range(6):
        x=-4.17+i*1.667;quader(0,wein,x-.68,x+.68,.8,3.6,-.86,-.74,.08)
        for a in range(3):
            for b in range(2):stab(0,gold,(x-.35+b*.7,1.3+a*.9,-.84),(x-.35+b*.7,1.3+a*.9,-.92),.07,.03,6)
    stab(0,pink,(-5.0,.42,-.85),(5.0,.42,-.85),.08,None,6);stab(0,pink,(-5.1,3.9,-1.0),(5.1,3.9,-1.0),.07,None,6)
    rohr(0,gold,[(-5,.9,-1.35),(5,.9,-1.35)],.09,8)
    for x in(-4.6,-1.6,1.6,4.6):stab(0,gold,(x,.9,-1.35),(x,.9,-.75),.06,None,6)
    # Zapfanlage, Gläser, Aschenbecher
    zyl(gold,-3.2,.2,4.3,5.6,.17,None,12);quader(0,gold,-4.0,-2.4,5.5,5.8,-.02,.42,.08)
    for x in(-3.8,-3.2,-2.6):stab(0,gold,(x,5.6,.0),(x,5.45,-.3),.06,None,6);zyl(schw,x,.15,5.8,6.4,.08,.11,8)
    for x,z in((-1.1,-.4),(-.7,-.1),(1.0,-.55),(4.3,-.3),(4.6,.1)):glas_(x,4.3,z,glasw)
    dreh(glasd,.1,-.2,[(4.3,.3),(4.45,.36),(4.45,.28),(4.34,.05)],12);flasche(4.0,4.3,.3,glasb,1.3,.17,papier)
@bau
def tablet():
    # Auftrag 207, liegt schräg auf dem Tresen
    quader(0,dk,-.55,.55,0,.1,-.3,.35,.03);quader(0,gr,-.12,.12,.05,.5,.02,.14,.02);quader(0,schw,-1.05,1.05,.2,1.6,-.12,.02,.05);stab(0,cy,(-.95,.24,-.13),(.95,.24,-.13),.03,None,5)
@bau
def regal():
    # Rückwand der Bar, 12 breit, 7.6 hoch, Wand bei z 0
    random.seed(3);quader(0,nuss,-6,6,.0,7.8,-.14,0,.02);quader(0,nuss,-6,6,0,3.2,-.95,0,.04);quader(0,nuss2,-6.1,6.1,3.2,3.4,-1.05,0,.03)
    for x in(-6,-2,2,6):quader(0,nuss2,x-.12,x+.12,3.4,7.8,-.8,0,.02)
    quader(0,glasw,-1.8,1.8,3.6,7.5,-.2,-.13,.02)
    for y in(4.7,6.1):
        for a,b in((-5.88,-2.12),(2.12,5.88)):quader(0,nuss2,a,b,y,y+.1,-.75,0,0)
    F=[glasg,glasb,glasw,glasd,ku,wein]
    for y in(3.4,4.8,6.2):
        for a in(-5.6,2.4):
            stab(0,warm if y>4 else lila,(a-.2,y+.06,-.1),(a+3.4,y+.06,-.1),.05,None,5)
            for i in range(8):flasche(a+i*.45,y,-.42+.08*(i%2),F[random.randrange(6)],.85+random.random()*.35,.13+.04*random.random(),papier if random.random()<.5 else None)
    # Mitte: gerahmtes Bild einer fehlenden Null
    reif(0,pink,(0,5.6,-.34),1.0,1.35,.09,'z',36,7);stab(0,cy,(-1.0,4.3,-.42),(1.0,6.9,-.42),.07,None,6)
    for i in range(5):glas_(-1.4+i*.7,3.4,-.6,glasw,.55)
@bau
def hocker():hocker_(0,0,3.1)
@bau
def nische():
    # Sitzecke an der Wand (z 0), Tisch davor, 7 breit
    quader(0,schw,-3.5,3.5,0,.5,-2.2,-.1,.02);kissen(pol,-3.5,3.5,.5,1.95,-2.35,-.2,.25)
    for i in range(7):kissen(pol,-3.45+i*.99,-2.5+i*.99,1.9,4.9,-.95,-.05,.22)
    quader(0,nuss2,-3.6,3.6,4.9,5.15,-1.0,0,.05);stab(0,pink,(-3.4,5.25,-.5),(3.4,5.25,-.5),.06,None,6)
    dreh(dk,0,-3.9,[(0,1.0),(.15,.95),(.25,.2)],18);zyl(hell,0,-3.9,.2,2.9,.15,None,8);dreh(nuss2,0,-3.9,[(2.85,1.45),(2.95,1.6),(3.1,1.6),(3.12,1.5)],28)
    dreh(gold,.1,-3.7,[(3.1,.25),(3.2,.22),(3.25,.08),(3.9,.07)],10);dreh(warm,.1,-3.7,[(3.8,.45),(4.3,.3)],14)
    glas_(-.7,3.1,-4.2,glasw);glas_(.8,3.1,-4.5,glasw);quader(0,papier,-.3,.5,3.12,3.15,-4.9,-4.4,0)
# ---------------------------------------------------------------- Wohnung 404
@bau
def spiegel():
    # Rahmen um die Bildfläche 2.95 x 6.1, Mitte bei y 4.4; Wand bei z 0
    for x0,x1,y0,y1 in((-2.0,-1.45,.9,7.9),(1.45,2.0,.9,7.9),(-2.0,2.0,7.4,8.0),(-2.0,2.0,.8,1.4)):quader(0,nuss2,x0,x1,y0,y1,-.5,0,.12)
    for x0,x1,y0,y1 in((-1.52,-1.42,1.3,7.5),(1.42,1.52,1.3,7.5),(-1.5,1.5,7.36,7.46),(-1.5,1.5,1.34,1.44)):quader(0,gold,x0,x1,y0,y1,-.56,-.4,0)
    for sx in(-1,1):
        for y in(.95,7.85):dreh_=reif(0,gold,(sx*1.75,y,-.45),.32,.32,.1,'z',14,6)
    reif(0,gold,(0,8.1,-.35),.55,.4,.1,'z',20,6,.0,.5)
@bau
def bett():
    # Kinderbett 4.2 breit, 7.6 lang, Kopfende bei z 0
    for z in(-7.4,0):
        for s in(-1,1):zyl(ws,s*2.0,z,0,3.6 if z else 4.6,.17,None,8);dreh(ws,s*2.0,z,[(3.6 if z else 4.6,.22),(3.8 if z else 4.8,.26),(4.0 if z else 5.0,.05)],8)
        for i in range(5):stab(0,ws,(-1.4+i*.7,.9,z),(-1.4+i*.7,3.2 if z else 4.2,z),.07,None,6)
        for y in(.9,3.2 if z else 4.2):stab(0,ws,(-2,y,z),(2,y,z),.1,None,6)
    quader(0,ws,-2,2,1.0,1.3,-7.3,-.1,0);kissen(papier,-1.85,1.85,1.3,2.1,-7.2,-.2,.2)
    # Zurückgeschlagene Decke
    huelle(0,stoffg,[[(x,2.34+.1*sin(z*1.7+x)+(.35 if abs(z+3.2)<.5 else 0),z) for x in(-2.05,-1.2,0,1.2,2.05)]+[(2.12,1.3,z),(-2.12,1.3,z)] for z in(-7.35,-6,-4.8,-3.6,-3.0,-2.7)])
    kissen(stoffb,-1.3,1.3,2.05,2.6,-1.6,-.35,.22)
    # Ein Stofftier ohne Kopf neben dem Kissen
    dreh(ku,-1.1,-2.4,[(2.15,.2),(2.3,.38),(2.7,.36),(2.9,.16)],10)
    for s in(-1,1):stab(0,ku,(-1.1+s*.25,2.7,-2.4),(-1.1+s*.55,2.35,-2.6),.12,.1,6)
@bau
def esstisch():
    # Drei Gedecke, ein leerer Kinderstuhl
    quader(0,nuss2,-2.9,2.9,2.85,3.1,-1.8,1.8,.08);
    for sx in(-1,1):
        for sz in(-1,1):quader(0,nuss,sx*2.6-.14,sx*2.6+.14,0,2.85,sz*1.5-.14,sz*1.5+.14,.02)
    for x,z in((-1.5,-1.0),(1.4,-1.0),(0,1.0)):
        dreh(ws,x,z,[(3.1,.35),(3.14,.6),(3.2,.68),(3.17,.5)],20);stab(0,hell,(x-.85,3.13,z-.3),(x-.85,3.13,z+.35),.035,None,4);stab(0,hell,(x+.85,3.13,z-.3),(x+.85,3.13,z+.35),.035,None,4);glas_(x+.75,3.1,z+(.55 if z<0 else -.55),glasw,.45)
    dreh(ku,.1,-.1,[(3.1,.3),(3.4,.42),(3.8,.3),(4.0,.36)],12)
    for k in range(5):stab(0,oliv,(.1,3.9,-.1),(.1+.5*cos(k*1.26),4.6+.2*(k%2),-.1+.5*sin(k*1.26)),.04,.01,4)
    def stuhl(x,z,d,h=1,m=nuss):
        for sx in(-1,1):
            for sz in(-1,1):stab(0,m,(x+sx*.65*h,0,z+sz*.65*h),(x+sx*.6*h,1.9*(1 if h>.9 else 1.35),z+sz*.6*h),.08,None,5)
        s=1.9*(1 if h>.9 else 1.35);quader(0,m,x-.8*h,x+.8*h,s,s+.18,z-.8*h,z+.8*h,.04)
        for sx in(-1,1):stab(0,m,(x+sx*.7*h,s,z+d*.72*h),(x+sx*.7*h,s+2.4*h,z+d*.95*h),.08,None,5)
        for q in(1.2,2.2):stab(0,m,(x-.7*h,s+q*h,z+d*.85*h),(x+.7*h,s+q*h,z+d*.85*h),.1,None,5)
    stuhl(-1.5,-2.7,-1);stuhl(1.4,-2.9,-1);stuhl(0,2.6,1,.75,stoffg)
@bau
def bilder():
    # Fünf Rahmen, aus jedem ist eine Person herausgeschnitten; Wand bei z 0
    for x,y,w,h in((-3,3.8,1.9,2.4),(-.7,4.4,1.5,1.9),(1.3,3.7,1.6,2.1),(3.2,4.5,1.5,1.5),(-.7,2.6,1.5,1.2)):
        quader(0,nuss2,x-w/2,x+w/2,y-h/2,y+h/2,-.14,0,.04);quader(0,papier,x-w/2+.16,x+w/2-.16,y-h/2+.16,y+h/2-.16,-.17,-.12,0)
        s=min(w,h)*.32
        for u,k in((-.5,1),(.55,.62)):
            m=stoffb if k==1 else schw;X_=x+u*s
            huelle(0,m,[[(X_+a*s*.55*k,y-h/2+.2+b*s*1.5*k,z) for a,b in((-1,0),(1,0),(.8,.7),(0,.95),(-.8,.7))] for z in(-.19,-.165)],False)
            huelle(0,papier if k<1 else ku,[[(X_+.34*s*k*cos(2*pi*i/12),y-h/2+.2+1.75*s*k+.36*s*k*sin(2*pi*i/12),z) for i in range(12)] for z in(-.195,-.165)],False)
@bau
def lampe():
    # Hängelampe, Decke bei y 0
    stab(0,gum,(0,0,0),(0,-2.2,0),.035,None,5);dreh(pet,0,0,[(-3.1,1.1),(-3.0,1.1),(-2.4,.4),(-2.2,.14)],24);dreh(warm,0,0,[(-3.3,.05),(-3.2,.3),(-2.9,.34),(-2.7,.15)],12)
# ---------------------------------------------------------------- Klinik
@bau
def liege():
    # Behandlungsstuhl mit Kopfring, Füße nach -z
    dreh(dk,0,-.4,[(0,1.4),(.2,1.3),(.35,.4)],20);zyl(gr,0,-.4,.3,1.7,.35,None,14)
    huelle(0,ws,[[(x*1.15,y-.22,z) for x in(-1,1)]+[(x*1.25,y+.1,z) for x in(1,-1)] for z,y in((-4.6,1.3),(-2.6,2.0),(-.2,2.05),(.4,2.4),(2.6,4.4),(3.0,4.7))],False)
    for (a,b),n in((((-4.5,1.45),(-2.7,2.12)),2),(((-2.5,2.2),(-.2,2.25)),2),(((.35,2.55),(2.5,4.5)),3)):
        for i in range(n):
            t0,t1=i/n+.02,(i+1)/n-.02;P=lambda t:(a[1]+(b[1]-a[1])*t,a[0]+(b[0]-a[0])*t) if False else (a[1]+(b[1]-a[1])*t,a[0]+(b[0]-a[0])*t)
            y0,z0=P(t0);y1,z1=P(t1);huelle(0,pol2,[[(-1.05,y0+.0,z0),(1.05,y0,z0),(.95,y0+.28,z0+.03),(-.95,y0+.28,z0+.03)],[(-1.05,y1,z1),(1.05,y1,z1),(.95,y1+.28,z1-.03),(-.95,y1+.28,z1-.03)]],False)
    for s in(-1,1):quader(0,ws,s*1.55-.22,s*1.55+.22,3.0,3.2,-1.9,.6,.06);stab(0,gr,(s*1.4,2.1,-.4),(s*1.55,3.0,-.4),.1,None,6);reif(0,gold,(s*1.55,3.35,-1.3),.3,.25,.06,'z',14,5,0,.5)
    # Ring mit Nadeln am Arm
    reif(0,hell,(0,5.3,2.2),1.15,1.15,.14,'z',36,8);reif(0,gruen,(0,5.3,2.03),1.0,1.0,.05,'z',32,5)
    for k in range(9):a=pi*2*k/9;stab(0,hell,(1.1*cos(a),5.3+1.1*sin(a),2.2),(.62*cos(a),5.3+.62*sin(a),2.1),.06,.01,5)
    rohr(0,gr,[(0,6.5,2.3),(0,7.4,2.9),(0,7.6,3.8),(0,5,4.3),(0,.2,4.3)],.17,10);dreh(dk,0,4.3,[(0,.8),(.2,.75),(.3,.2)],16)
    for x in(-.3,.3):rohr(0,gum,[(x,6.4,2.4),(x*2.4,6.9,3.3),(x*3,4,3.9),(x*2,1,4.1)],.07,6)
@bau
def pult():
    # Kontoterminal der Klinik, Wand bei z 0, Bedienfläche bei y 4.4
    quader(0,ws,-2.6,2.6,0,3.5,-1.35,0,.12);quader(0,dk,-2.5,2.5,0,.3,-1.25,0,0);huelle(0,schw,[[(x,3.5,-1.45),(x,3.7,-1.45),(x,4.9,-.55),(x,4.9,-.2),(x,3.5,-.2)] for x in(-2.5,2.5)],False)
    quader(0,ws,-3.2,3.2,5.2,8.2,-.28,0,.08);quader(0,schw,-3.0,3.0,5.4,8.0,-.33,-.25,.02)
    for x in(-2.55,2.55):stab(0,gruen,(x,.5,-1.4),(x,3.3,-1.4),.06,None,6)
    for i in range(3):quader(0,gr,-1.9+i*1.35,-.9+i*1.35,.8,1.5,-1.42,-1.33,.02)
@bau
def schrank():
    # Medizinschrank mit nummerierten Ampullen, Wand bei z 0
    quader(0,ws,-2.2,2.2,0,8,-1.1,0,.08);quader(0,schw,-1.95,1.95,3.0,7.7,-1.16,-1.05,0)
    for j in range(4):
        quader(0,hell,-1.95,1.95,3.1+j*1.15,3.18+j*1.15,-1.5,-1.1,0);stab(0,cy if j%2 else gruen,(-1.9,3.95+j*1.15,-1.2),(1.9,3.95+j*1.15,-1.2),.04,None,5)
        for i in range(9):zyl([glasw,glasg,wein,glasb][(i*3+j)%4],-1.7+i*.42,-1.32,3.18+j*1.15,3.75+j*1.15,.13,None,8)
    for s in(-1,1):quader(0,gr,s*1.05-.9,s*1.05+.9,.4,2.7,-1.17,-1.08,.03);stab(0,hell,(s*.3,1.2,-1.25),(s*.3,1.9,-1.25),.05,None,5)
# ---------------------------------------------------------------- Pfandhaus der Erben
@bau
def theke():
    # Schalter mit Gitter, 10 breit, Kunde vorn bei -z
    quader(0,nuss,-5,5,0,3.6,-.7,.7,.05);quader(0,gold,-5.1,5.1,3.6,3.78,-.95,.85,.03)
    for i in range(5):quader(0,nuss2,-4.7+i*1.95,-3.1+i*1.95,.5,3.1,-.8,-.68,.06)
    for i in range(26):
        x=-4.9+i*.392
        if abs(x)<1.1:
            stab(0,gold,(x,5.4,0),(x,8.6,0),.05,None,5);continue
        stab(0,gold,(x,3.7,0),(x,8.6,0),.05,None,5)
    for y in(5.4,7.0,8.6):stab(0,gold,(-5,y,0),(5,y,0),.08,None,6)
    quader(0,gold,-1.25,1.25,3.76,3.82,-.6,.4,0);roehre(gelb,'?',(0,6.25,-.12),1.3,.06)
    # Waage: Herz gegen Münzen
    zyl(gold,3.0,-.3,3.78,5.4,.08,None,8);stab(0,gold,(2.0,5.5,-.3),(4.0,5.2,-.3),.06,None,6)
    for x,y in((2.0,5.5),(4.0,5.2)):
        for k in(-1,1):stab(0,gold,(x,y,-.3),(x+k*.35,y-.9,-.3),.02,None,4)
        dreh(gold,x,-.3,[(y-1.05,.1),(y-.95,.4),(y-.9,.42)],14)
    dreh(gelb,3.98,-.3,[(4.32,.25),(4.45,.25)],10);dreh(wein,2.0,-.3,[(4.6,.1),(4.8,.24),(4.95,.05)],10)
@bau
def glaeser():
    # Regal voller Gläser. In jedem glimmt ein verpfändeter Name; Wand bei z 0
    random.seed(21);quader(0,nuss,-6,6,0,8.6,-.15,0,.02)
    for x in(-6,-3,0,3,6):quader(0,nuss2,x-.12,x+.12,0,8.6,-1.1,0,.02)
    for j in range(5):
        y=.6+j*1.62;quader(0,nuss2,-6,6,y-.12,y,-1.1,0,.02)
        for i in range(15):
            x=-5.55+i*.79
            if min(abs(x-q) for q in(-6,-3,0,3,6))<.3 or random.random()<.14:continue
            g=[lila,cy,warm,glasd][random.randrange(4)];dreh(glasw,x,-.6,[(y,.24),(y+.05,.28),(y+.18,.28)],10);dreh(g,x,-.6,[(y+.2,.12),(y+.45,.19),(y+.75,.06)],8)
            for a in range(4):b=a*pi/2+.4;stab(0,glasw,(x+.27*cos(b),y+.1,-.6+.27*sin(b)),(x+.27*cos(b),y+.95,-.6+.27*sin(b)),.02,None,3)
            dreh(gold,x,-.6,[(y+.95,.28),(y+1.08,.28),(y+1.12,.1)],10);quader(0,papier,x-.18,x+.18,y+.2,y+.42,-.92,-.89,0)
@bau
def konsole():
    # Kleines Bedienpult für alle anderen Orte: ersetzt die grellen Blöcke. Bedienfläche bei y 4.4, z 1.1 vor dem Sockel
    quader(0,dk,-1.3,1.3,0,.3,-.9,.9,.05);quader(0,gr,-.95,.95,.3,3.0,-.55,.7,.1);huelle(0,gr,[[(x,2.9,-.7),(x,3.4,-1.0),(x,5.5,-.75),(x,5.8,-.3),(x,5.2,.6),(x,2.9,.7)] for x in(-1.35,1.35)],False)
    huelle(0,schw,[[(x,3.55,-1.04),(x,5.35,-.82),(x,5.35,-.76),(x,3.55,-.98)] for x in(-1.2,1.2)],False)
    for s in(-1,1):stab(0,warm,(s*1.27,3.5,-1.02),(s*1.27,5.4,-.8),.05,None,5)
    for i in range(4):quader(0,dk,-.6,.6,.8+i*.4,.95+i*.4,-.6,-.53,0)
    for s in(-1,1):rohr(0,gum,[(s*.6,.5,.7),(s*.8,.2,1.1),(s*1.1,.08,1.8)],.1,6)
arg=sys.argv[sys.argv.index('--')+1:];blend='blend' in arg;arg=[a for a in arg if a!='blend']
for TYP in(list(B) if arg==['alle'] else arg):
    neu(TYP);B[TYP]();bpy.context.view_layer.update();print('==',TYP)
    if blend:bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=str(R0/(TYP+'.blend')),compress=True)
    root=R0;exec(EXPORT,globals())
