"""Erzeugt die Gegner aller Orte außer dem Sägewerk, dazu Gewehr und Schild als Einzelteile.
Aufruf: blender -b --factory-startup -P blender/gegner.py            alle
        blender -b --factory-startup -P blender/gegner.py -- krahl   nur eine Figur"""
import sys
from pathlib import Path
NUR_TEILE=True
exec(compile((Path(__file__).resolve().parent/'bewohner.py').read_text(encoding='utf8'),'bewohner.py','exec'))
S2=[(-1,2),(1,7)]
def koerper(oben,hose,schuh,hand,manschette=None,dick=1,stulpe=None,torso=None):
    """Rumpf, Arme, Beine, Hände, Stiefel. dick verbreitert alles."""
    d=dick;R=lambda r:[(y,w*d,t*d) for y,w,t in r]
    rings(0,hose,R([(-.33,.61,.41),(-.19,.816,.485),(.45,.789,.493)]),22)
    rings(0,oben,R(torso or [(.24,.864,.533),(.41,.892,.578),(.65,.8,.531),(.89,.82,.57),(1.13,.79,.538),(1.44,.83,.56),(1.87,.9,.59),(2.21,.98,.611),(2.54,1.022,.567),(2.7,1.07,.53),(2.8,.98,.5),(2.93,.74,.43),(3.055,.365,.303)]),28)
    rings(0,face,[(2.88,.337,.31),(3.14,.287,.27),(3.55,.29,.287)])
    for s,i in S2:
        glied(i,oben,R([(-1.64,.18,.19),(-1.476,.26,.24),(-1.301,.246,.253),(-1.164,.286,.28),(-1.04,.263,.261),(-.59,.316,.311),(-.2,.342,.349),(-.02,.318,.325),(.1,.245,.255)]),18)
        glied(i+1,oben,R([(-1.293,.189,.189),(-1.181,.244,.24),(-1.086,.221,.23),(-.71,.265,.255),(-.549,.285,.28),(-.416,.26,.259),(-.215,.286,.287),(.106,.212,.211)]),18)
        if stulpe:rings(i+1,stulpe,R([(-1.36,.205,.21),(-1.3,.235,.24),(-.95,.29,.295),(-.93,.27,.275)]),18)
        else:rings(i+1,manschette or oben,R([(-1.334,.193,.197),(-1.241,.224,.227),(-1.173,.217,.221)]),16)
        oval(hand,0,-1.436,0,.132*d,.224,.18*d,12,i+1)
        for k in range(4):oval(hand,-s*.026,-1.625+.03*abs(1-k),-.124+.079*k,.074,.158-.012*abs(1-k),.049,8,i+1)
        oval(hand,-s*.109,-1.466,-.145,.077,.131,.071,10,i+1)
        glied(i+2,hose,R([(-1.931,.23,.222),(-1.715,.307,.324),(-1.513,.286,.31),(-1.404,.338,.336),(-1.323,.309,.327),(-.701,.375,.385),(-.224,.416,.423),(.13,.351,.38)]),18)
        glied(i+3,hose,R([(-1.39,.209,.242),(-1.16,.286,.281),(-1.038,.261,.264),(-.924,.288,.304),(-.714,.309,.344),(-.417,.31,.327),(-.229,.279,.296),(.133,.234,.222)]),18)
        rings(i+3,schuh,R([(-1.672,.243,.254),(-1.36,.262,.268),(-1.147,.279,.296),(-1.1,.262,.28)]),16)
        stiefel(i+4,schuh,rub,strap,d)
PROFIL=[(.24,.864,.533),(.65,.8,.531),(1.13,.79,.538),(1.44,.83,.56),(1.87,.9,.59),(2.21,.98,.611),(2.54,1.022,.567),(2.7,1.07,.53),(2.8,.98,.5),(2.93,.74,.43),(3.055,.365,.303)]
def brust(x,y,k=1):
    # Tiefe der Kleidung an dieser Stelle des Oberkörpers
    for a,b in zip(PROFIL,PROFIL[1:]):
        if y<=b[0]:
            t=max(0,(y-a[0])/(b[0]-a[0]));w,d=[(a[i]+(b[i]-a[i])*t)*k for i in (1,2)];return d*sqrt(max(0,1-(x/w)**2))
    return 0
def traeger(m,s,x,vorn,hinten,breit=.07,ab=.02,k=1):
    # Flacher Gurt, der auf der Kleidung von vorn über die Schulter nach hinten läuft
    oben=2.99 if x<.55 else 2.93;P=[]
    for j in range(15):y=vorn+(oben-vorn)*j/14;P.append((x,y,-brust(x,y,k)-ab))
    P.append((x,oben+.045+ab,0))
    for j in range(15):y=oben-(oben-hinten)*j/14;P.append((x-(.22*(j/14)),y,brust(x-.22*j/14,y,k)+ab))
    S=[]
    for j,q in enumerate(P):
        d=(Vector(P[min(j+1,len(P)-1)])-Vector(P[max(j-1,0)])).normalized();n=Vector((1,0,0)).cross(d).normalized()*.03
        S.append([(s*(q[0]+a*breit),q[1]+c*n.y,q[2]+c*n.z) for a,c in [(-1,-1),(1,-1),(1,1),(-1,1)]])
    huelle(0,m,S,False)
def schrift(b,m,text,mitte,hoehe,tiefe,vorn=True):
    # Text als Fläche; tiefe(x,y) liefert die Lage in Z
    c=bpy.data.curves.new('t','FONT');c.body=text;c.size=hoehe;c.align_x='CENTER';c.align_y='CENTER';c.extrude=.012;c.resolution_u=2
    o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);bpy.context.view_layer.update()
    me=o.to_mesh();v=[];f=[tuple(q.vertices) for q in me.polygons];z=-1 if vorn else 1
    for q in me.vertices:x,y=mitte[0]+z*q.co.x,mitte[1]+q.co.y;v.append((x,y,tiefe(x,y)+z*q.co.z))
    o.to_mesh_clear();bpy.data.objects.remove(o)
    ob=add(b,m,v,f,False);bm=bmesh.new();bm.from_mesh(ob.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0005);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(ob.data);bm.free()
def guertel(m,y=.57,schnalle=None):
    rings(0,m,[(y-.11,.893,.583),(y-.08,.905,.595),(y+.08,.875,.578),(y+.11,.86,.565)],28)
    if schnalle:box(0,schnalle,0,y,-.6,.26,.17,.05)
def knoepfe(m,x,y0,y1,n,z=-.6,r=.038):
    for j in range(n):oval(m,x,y0+(y1-y0)*j/max(1,n-1),z,r,r,.022,8,0)
def tasche(m,klappe,knopf,s,y,w=.5,h=.44,z=-.55):
    box(0,m,s*.49,y,z,w,h,.13,.04);box(0,klappe,s*.49,y+h*.36,z-.065,w+.03,.12,.04)
    if knopf:oval(knopf,s*.49,y+h*.33,z-.094,.03,.03,.015,8,0)
def bart_kurz(m,s=1):
    for q in [-1,1]:line(m,[(0,.413,-.505),(q*.07,.415,-.493),(q*.14,.39,-.465),(q*.19,.34,-.43)],.036*s)
def helm(m,rand,streif=None):
    rings(1,m,[(.99,.525,.625),(1.1,.53,.635),(1.28,.49,.585),(1.44,.38,.45),(1.55,.22,.26),(1.59,.06,.07)],28)
    rings(1,rand,[(.965,.55,.66),(.975,.61,.755,-.03),(1.005,.61,.755,-.03),(1.03,.54,.65)],28)
    for x in [-.15,0,.15]:line(m,[(x,1.1,-.6),(x,1.36,-.47),(x,1.55-abs(x)*.3,-.13),(x,1.55-abs(x)*.3,.2),(x,1.32,.56),(x,1.1,.66)],.036)
    if streif:rings(1,streif,[(1.08,.536,.641),(1.15,.532,.633)],28)
def brille(rahmen,glas,y=.75,auf=False):
    rings(1,rahmen,[(y-.06,.475,.545),(y+.06,.475,.545)],28)
    for s in [-1,1]:
        z=-.515 if not auf else -.565
        stab(1,rahmen,(s*.19,y,z+.09),(s*.2,y,z-.05),.165,.15,18);stab(1,glas,(s*.2,y,z-.045),(s*.2,y,z-.068),.125,.115,18)
def atemmaske(m,filter):
    oval(m,0,.36,-.43,.25,.21,.19,18);rings(1,m,[(.33,.435,.5,.02),(.39,.44,.505,.02)],24)
    for s in [-1,1]:stab(1,filter,(s*.15,.32,-.5),(s*.25,.27,-.66),.115,.115,14);stab(1,black,(s*.25,.27,-.66),(s*.255,.268,-.672),.09,.09,14)
def schirmmuetze(m,band,schirm,abzeichen,hoch=1.42,breit=.6):
    rings(1,band,[(.97,.468,.557),(1.0,.478,.568),(1.13,.482,.572),(1.15,.47,.56)],28)
    rings(1,m,[(1.13,.475,.565),(1.24,breit*.93,breit*1.08),(1.31,breit,breit*1.13),(hoch-.02,breit*.9,breit*1.02,.02),(hoch,.3,.34,.03)],30)
    huelle(1,schirm,[[(.43*q*cos(a),1.0-.12*t+h,-.36-.3*t*1.0-.12*sin(a)*0-.17*sin(a)*(1-t*.2)) for a,h in [(pi*i/12,.0) for i in range(13)]+[(pi*i/12,-.035) for i in range(12,-1,-1)]] for t,q in [(0,1),(.5,.97),(1,.82)]])
    if abzeichen:oval(abzeichen,0,1.2,-.6,.085,.1,.045,12);stab(1,abzeichen,(-.2,1.17,-.57),(.2,1.17,-.57),.018)
def flicken(m,s,i,y=-.45):box(i,m,s*.325,y,0,.06,.3,.27,.02)
def armbinde(m,i,y=-.7):rings(i,m,[(y-.1,.325,.325),(y-.09,.335,.335),(y+.09,.345,.345),(y+.1,.335,.335)],18)
def gurtzeug(m,schnalle):
    for s in [-1,1]:
        traeger(m,s,.52,.7,.8,.06,.03,1.03)
        box(0,schnalle,s*.6,1.72,-.7,.17,.14,.04)
    stab(0,m,(-.6,1.9,-.67),(.6,1.9,-.67),.045);box(0,schnalle,0,1.9,-.72,.16,.18,.05)
def funkgeraet(x=-.62,y=2.25):
    box(0,black,x,y,-.66,.24,.42,.16,.04);stab(0,black,(x-.07,y+.2,-.66),(x-.07,y+.72,-.64),.022)
def L(n,c):return mat('Lack.'+n,c)
def M(n,c):return mat(n,c)

def steinbruch():
    k=M('Ocker','8a6a3e');h=M('Grob','4e4a44');g=L('grau','b9b2a2')
    koerper(k,h,M('Staubleder','6a4d34'),hide,fold)
    # Lederschürze, Schulterschutz, Spitzhacke auf dem Rücken
    mantel(0,hide,[(-.95,.7,.66),(-.3,.85,.63),(.5,.9,.615),(1.4,.86,.6),(2.2,.8,.66),(2.55,.55,.62)],.58,.92,.05,14)
    for s,i in S2:
        traeger(hide,s,.5,2.42,1.9)
        rings(i,hide,[(-.42,.36,.37),(-.4,.385,.395),(-.05,.375,.385),(.13,.24,.25)],18)
        box(i+3,hide,0,-.06,-.27,.42,.5,.15,.05)
    guertel(strap,.5,brass);stab(0,L('stiel','7a5530'),(-.72,.7,.78),(.62,2.9,.78),.05)
    line(steel,[(.12,3.3,.8),(.42,3.02,.8),(.68,2.86,.8),(.98,2.42,.8),(1.1,2.1,.8)],.085,0)
    helm(g,g);stab(1,black,(0,1.18,-.6),(0,1.19,-.72),.12);stab(1,M('Glut.lampe','ffe9b0'),(0,1.19,-.715),(0,1.19,-.735),.095)
    brille(rub,lens);atemmaske(M('Maske','3b3d3c'),L('filter','a8582e'))
def turm():
    # Wetterposten am Funkturm: Parka mit Fellkragen, Wollmütze, Tornisterfunk
    p=M('Parka','46564f');h=M('Winterhose','3a4048');f=M('Fell','a3927a')
    koerper(p,h,M('Winterstiefel','3c3029'),M('Fausthandschuh','5d3a2a'),f,1.07)
    mantel(0,p,[(-1.0,.98,.75),(-.6,.96,.7),(.1,.94,.65),(.6,.93,.63)],.77,1.73,.07)
    rings(0,f,[(-1.02,.99,.76),(-.93,1.02,.79)],26) if 0 else None
    reif(0,f,(0,2.98,-.03),.56,.52,.19,'y',26,9);reif(0,f,(0,3.13,.12),.52,.46,.16,'y',26,9)
    for s in [-1,1]:tasche(p,fold,brass,s,2.05,.52,.5,-.6);box(0,p,s*.55,.95,-.64,.56,.5,.12,.05);box(0,fold,s*.55,1.16,-.7,.6,.12,.04)
    box(0,black,0,1.7,-.655,.05,2.2,.04);guertel(strap,.42,steel)
    box(0,canvas,0,1.85,.86,1.25,1.7,.56,.1);box(0,fold,0,2.5,.86,1.3,.36,.6,.08);box(0,steel,.32,1.7,1.16,.4,.5,.06)
    for j in range(3):stab(0,brass,(.2+.12*j,1.8,1.18),(.2+.12*j,1.8,1.23),.035)
    stab(0,black,(-.45,2.6,.9),(-.5,5.2,.95),.028,.01);oval(orange,-.5,5.2,.95,.05,.07,.05,8,0)
    w=M('Strick','7b3325');rings(1,w,[(.86,.475,.565),(.9,.515,.605),(1.06,.52,.61),(1.1,.485,.575),(1.3,.44,.51),(1.47,.28,.32),(1.54,.08,.1)],28);oval(f,0,1.62,.03,.13,.13,.13,12)
    for j in range(22):a=2*pi*j/22;line(w,[(.525*cos(a),.88,.62*sin(a)),(.53*cos(a),1.0,.625*sin(a)),(.51*cos(a),1.08,.6*sin(a))],.024)
    schal=M('Schal','c2a24b');rings(1,schal,[(-.12,.44,.44),(.06,.47,.5),(.2,.44,.5,-.05),(.3,.40,.46,-.07)],22)
def stadt():
    # Thorns Hauswache: dunkler Mantel, Schutzweste, rote Armbinde, Schirmmütze
    a=M('Anthrazit','33363c');r=M('Thornrot','8d2420');hs=M('Hoseschwarz','26282d')
    koerper(a,hs,M('Lackleder','1d1a1a'),M('Handschuh','1f1e20'),r)
    mantel(0,a,[(-1.05,.96,.72),(-.5,.94,.66),(.2,.91,.6),(.55,.9,.59)],.8,1.7,.055)
    v=M('Weste','23262b')
    rings(0,v,[(.86,.86,.6),(.9,.9,.64),(1.5,.93,.655),(2.2,1.02,.675),(2.45,.95,.63),(2.5,.86,.57)],28)
    for s in [-1,1]:
        box(0,v,s*.55,2.68,0,.3,.3,1.1,.07);box(0,a,s*.27,2.86,-.46,.27,.42,.12,.04,-s*.44)
        for j in [0,1]:box(0,black,s*(.2+.34*j),1.18,-.7+.05*j,.29,.5,.16,.04);box(0,brass,s*(.2+.34*j),1.3,-.785+.05*j,.06,.06,.02)
        armbinde(r,2 if s<0 else 7)
    box(0,r,.42,2.12,-.7,.4,.14,.03);box(0,ivory,.42,2.12,-.717,.28,.05,.02)
    guertel(M('Koppel','1b1818'),.55,brass);funkgeraet()
    schrift(0,ivory,'THORN',(0,2.05),.42,lambda x,y:.665*sqrt(max(0,1-(x/1.0)**2))+.02,False)
    schirmmuetze(a,r,M('Lack.schirm','151517'),brass,1.44,.62)
def werk():
    # Schichtleiter im Kraftwerk: Isolierjacke, Gummischürze, Helm mit Sichtschild
    b=M('Isolierblau','35576e');y=M('Schutzgelb','c39a2c');o=M('Gummiorange','b9562a')
    koerper(b,y,M('Gummistiefel','2b2d30'),o,None,1,o)
    for q in [.92,2.2]:rings(0,ivory,[(q,.9 if q<1 else 1.0,.62 if q<1 else .645),(q+.13,.9 if q<1 else 1.02,.62 if q<1 else .642)],28)
    for s,i in S2:
        traeger(y,s,.45,.62,.75,.07,.055)
        rings(i,ivory,[(-.86,.318,.316),(-.72,.33,.327)],18);rings(i+3,ivory,[(-.86,.315,.33),(-.72,.33,.355)],18)
    guertel(hide,.52,steel);box(0,hide,.82,.25,-.1,.2,.5,.42,.05);stab(0,steel,(.84,.1,-.12),(.84,.75,-.12),.05);box(0,L('mess','c6b445'),-.8,.25,-.25,.22,.42,.32,.04);box(0,M('Glut.anzeige','9affb0'),-.92,.32,-.25,.02,.14,.2,0)
    w=L('weiss','d9d6c8');helm(w,w,L('blau','2f5f95'))
    for s in [-1,1]:stab(1,L('gehoer','c04a28'),(s*.45,.66,.02),(s*.61,.66,.02),.2,.17,18)
    mantel(1,lens,[(.42,.5,.62,-.06),(.7,.54,.68,-.06),(.98,.56,.7,-.04)],.58,.92,.02,18)
def flug():
    # Flieger: Lederjacke mit Lammfell, Haube, Brille, Fallschirmgurt
    l=M('Fliegerleder','5f3a26');h=M('Fliegerblau','36405a');f=M('Lammfell','c9b592')
    koerper(l,h,M('Fliegerstiefel','2f2420'),M('Stulpleder','44291c'),f,1.03)
    rings(0,f,[(.2,.9,.58),(.24,.95,.63),(.42,.95,.63),(.46,.89,.58)],28)
    reif(0,f,(0,3.0,.02),.55,.48,.17,'y',26,9)
    for s in [-1,1]:box(0,f,s*.24,2.72,-.52,.26,.5,.13,.05,-s*.42)
    box(0,brass,0,1.6,-.62,.045,1.9,.03,0);gurtzeug(canvas,steel)
    box(0,canvas,0,1.6,.8,1.15,1.35,.42,.14);box(0,strap,0,1.6,1.02,1.18,.12,.03);box(0,strap,0,1.6,1.02,.12,1.38,.03)
    for s in [-1,1]:rings(4 if s<0 else 9,canvas,[(-.52,.4,.41),(-.38,.415,.42)],18);box(4 if s<0 else 9,canvas,s*.33,-.9,-.08,.14,.55,.42,.05)
    c=M('Haube','4a2d1e');rings(1,c,[(.2,.36,.4,.1),(.34,.43,.44,.12),(.62,.475,.42,.16),(.92,.482,.5,.11),(1.08,.475,.57,.04),(1.28,.4,.47,.05),(1.43,.24,.28,.06),(1.48,.05,.06,.06)],30)
    for s in [-1,1]:stab(1,rub,(s*.44,.62,.05),(s*.56,.62,.05),.17,.14,18);line(strap,[(s*.42,.45,-.06),(s*.33,.2,-.24),(s*.1,.07,-.36)],.035)
    brille(brass,lens,1.14,True)
    line(M('Seidenschal','d8d0bb'),[(-.3,3.12,-.3),(0,2.95,-.52),(.25,2.72,-.62),(.3,2.3,-.7),(.27,1.95,-.72)],.12,0)
def bahn():
    # Bahnwache: zweireihiger Uniformrock, Käppi, Umhängetasche, Laterne
    o=M('Bahnocker','7b5a22');h=M('Bahnhose','352e2a');r=M('Paspel','7e2a1c')
    koerper(o,h,M('Bahnstiefel','2a201b'),M('Fingerleder','43301f'),r)
    mantel(0,o,[(-.85,.95,.72),(-.4,.93,.65),(.3,.91,.6),(.5,.9,.59)],.775,1.725,.055)
    for s in [-1,1]:
        knoepfe(brass,s*.26,.95,2.45,6,-.605);box(0,r,s*.75,2.77,-.02,.42,.06,.62,.03);box(0,brass,s*.75,2.81,-.02,.3,.03,.12,.01)
        box(0,o,s*.25,2.78,-.48,.27,.44,.13,.04,-s*.44)
    line(strap,[(.72,2.72,-.36),(.35,2.1,-.64),(-.2,1.3,-.66),(-.78,.55,-.45)],.06,0)
    box(0,hide,-.93,.2,-.05,.26,.62,.72,.06);box(0,strap,-1.03,.36,-.05,.1,.36,.76,.03);guertel(strap,.57,brass)
    # Laterne am Gürtel
    g=L('laterne','3b4a3a');stab(0,g,(.98,-.18,-.1),(.98,-.08,-.1),.17,.17,16);stab(0,M('Glut.laterne','ffb850'),(.98,-.08,-.1),(.98,.2,-.1),.125,.125,16);stab(0,g,(.98,.2,-.1),(.98,.36,-.1),.18,.07,16);reif(0,steel,(.98,.42,-.1),.12,.12,.02,'z',16,6)
    for a in range(4):t=a*pi/2+.78;stab(0,g,(.98+.14*cos(t),-.1,-.1+.14*sin(t)),(.98+.14*cos(t),.22,-.1+.14*sin(t)),.016,None,6)
    rings(1,o,[(.98,.468,.557),(1.02,.48,.57),(1.3,.46,.54,.02),(1.5,.42,.48,.05),(1.53,.36,.42,.05)],28);rings(1,r,[(1.02,.487,.577),(1.12,.482,.57)],28)
    box(1,M('Lack.schirm2','1a1512'),0,1.0,-.63,.62,.035,.28,.015);oval(brass,0,1.28,-.53,.1,.1,.04,14);bart_kurz(hair,1.25)
def stahl():
    # Gießer: Hitzemantel aus Aluminiumgewebe, Lederschürze, Gesichtsschild
    al=mat('Stahl.gewebe','8f9290');h=M('Rostbraun','5a3526');s0=M('Brandleder','4b3122')
    koerper(M('Asche','6a6a6c'),h,M('Giesserstiefel','2c2521'),s0,None,1.05,al)
    mantel(0,al,[(-1.05,.86,.76),(-.4,.92,.68),(.5,.95,.65),(1.4,.93,.64),(2.2,1.0,.68),(2.6,.8,.62)],.56,.94,.05,18)
    for s,i in S2:
        traeger(s0,s,.5,2.45,1.7,.07,.03,1.05)
        rings(i,al,[(-.62,.36,.37),(-.58,.39,.4),(-.1,.39,.4),(.12,.27,.28)],18);rings(i+3,al,[(-1.5,.33,.36),(-1.3,.33,.35),(-.6,.36,.39),(-.2,.33,.35),(-.17,.3,.32)],18)
    guertel(s0,.5,steel);box(0,s0,.86,.2,-.05,.2,.5,.4,.05);stab(0,steel,(.9,.0,-.1),(.95,.95,-.1),.045);stab(0,steel,(.95,.95,-.28),(.95,.95,.12),.09)
    for x,y in [(-.4,.2),(.2,1.1),(-.1,1.7),(.45,-.3)]:oval(black,x,y,-.69,.07,.09,.02,9,0)
    g=L('gelb','c09a28');helm(g,g)
    mantel(1,mat('Rauchglas.visier','4a3420'),[(.2,.42,.58,-.1),(.5,.5,.66,-.09),(.8,.54,.7,-.07),(1.0,.55,.71,-.05)],.57,.93,.025,18)
    for s in [-1,1]:stab(1,steel,(s*.52,1.02,-.12),(s*.6,1.02,-.12),.08)
    rings(1,s0,[(-.1,.42,.42),(.06,.44,.47),(.22,.42,.5,-.04)],20)
def hafen():
    # Hafenwache: Troyer, Ölhose mit Latz, Schwimmweste, Südwester, Tauwerk
    t=M('Troyer','2c5257');g=M('Oelzeug','b8892c');o=M('Korkweste','b5532b')
    koerper(t,g,M('Seestiefel','23302f'),hide,t)
    mantel(0,g,[(.35,.9,.6),(1.1,.84,.6),(1.75,.8,.62)],.56,.94,.05,14)
    for s,i in S2:
        traeger(g,s,.4,1.7,.9,.08)
        for j in range(3):box(0,o,s*.66,1.15+j*.46,-.55,.5,.4,.24,.07);box(0,o,s*.55,1.15+j*.46,.62,.75,.4,.2,.07)
        box(0,o,s*.62,2.62,0,.4,.2,1.15,.07)
    for y in [1.38,1.84]:rings(0,ivory,[(y-.045,.93,.68),(y+.045,.95,.685)],26)
    rings(0,t,[(2.86,.45,.41),(3.0,.46,.43),(3.2,.41,.39),(3.24,.36,.34)],22)
    for j in range(4):
        reif(0,M('Tau','a8916a'),(0,1.65,.04+.0*j),1.12+.02*(j%2),1.5-.07*j,.05,'z',30,6) if 0 else None
    tau=M('Hanf','a8916a')
    for j in range(4):reif(0,tau,(-.95-.03*j,.12,.02),.36-.03*(j%2),.33-.03*(j%2),.05,'x',22,6)
    stab(0,steel,(.95,.6,-.15),(.95,-.15,-.15),.04);line(steel,[(.95,-.15,-.15),(.95,-.36,-.22),(.95,-.4,-.4),(.95,-.24,-.5),(.95,-.12,-.46)],.05,0);guertel(strap,.5,brass)
    rings(1,g,[(.93,.5,.6,.03),(.9,.66,.84,.1),(.87,.72,.95,.16),(.9,.72,.95,.16),(.97,.56,.68,.06),(1.15,.5,.6,.04),(1.35,.4,.47,.04),(1.48,.22,.26,.04),(1.52,.05,.06,.04)],32)
    line(hair,[(.4,.7,-.1),(.37,.45,-.2),(.29,.27,-.32),(.15,.15,-.42),(0,.12,-.46)],.08);line(hair,[(-.4,.7,-.1),(-.37,.45,-.2),(-.29,.27,-.32),(-.15,.15,-.42),(0,.12,-.46)],.08);bart_kurz(hair)
def krahl():
    # Thorn: weißes Hemd, dunkle Weste, rote Krawatte, Mantel mit Pelzkragen über den Schultern
    h=M('Hemd','c9c4b6');d=M('Nadelstreif','2b2c33');r=M('Krawatte','96221f');c=M('Mantelstoff','3a3230');p=M('Pelz','5e4d3e')
    koerper(h,d,M('Budapester','2a1712'),M('Glace','2a2626'),brass)
    rings(0,d,[(.12,.86,.54),(.18,.9,.585),(.45,.905,.592),(.7,.84,.56),(1.13,.83,.565),(1.87,.93,.615),(2.3,.98,.63),(2.36,.95,.61)],28)
    for s in [-1,1]:box(0,h,s*.17,2.62,-.5,.3,.62,.13,.03,-s*.35);box(0,h,s*.19,3.05,-.36,.27,.17,.1,.03,-s*.35)
    for x in range(-3,4):box(0,M('Streif','4b4c55'),x*.2,1.3,-.612+.012*x*x,.014,1.7,.02,0)
    box(0,r,0,2.85,-.52,.19,.18,.12,.04);huelle(0,r,[[(x*w,y,z) for x,z in [(-1,-.6),(1,-.6),(1,-.68),(-1,-.68)]] for y,w in [(2.8,.07),(1.75,.15),(1.5,.02)]],False)
    knoepfe(brass,.24,.8,1.5,4,-.62);line(brass,[(.24,1.27,-.64),(.42,1.14,-.65),(.6,1.24,-.6)],.022,0)
    # Mantel offen getragen
    mantel(0,c,[(-1.3,1.12,.86,.04),(-.6,1.06,.78,.03),(.4,1.0,.7,.02),(1.4,1.03,.7,.02),(2.2,1.12,.72,.02),(2.62,1.14,.66,0),(2.86,.92,.56,0),(3.0,.62,.46,.02)],.86,1.64,.07)
    for s,i in S2:
        line(p,[(s*.52,1.35,-.62),(s*.55,1.95,-.68),(s*.55,2.5,-.66),(s*.52,2.86,-.42),(s*.42,3.05,.05),(s*.2,3.08,.42),(0,3.08,.5)],.2,0)
        glied(i,c,[(-1.5,.29,.28),(-1.1,.32,.32),(-.5,.36,.36),(-.1,.39,.39),(.12,.3,.3)],18);glied(i+1,c,[(-1.0,.29,.29),(-.5,.31,.31),(.05,.27,.27)],18);rings(i+1,p,[(-1.12,.27,.27),(-1.1,.32,.32),(-.92,.33,.33),(-.9,.28,.28)],18)
    bart_kurz(hair,1.15)
    for s in [-1,1]:line(hair,[(s*.4,.86,-.12),(s*.41,.7,-.13),(s*.4,.55,-.13)],.05)
def koenigin():
    # Stahlkönigin: genietete Rüstung. Platte1 bis Platte3 fallen im Spiel mit den Treffern ab
    st=mat('Stahl.dunkel','4a4e52');P1=mat('Platte1','8c9196');P2=mat('Platte2','8e2a20');P3=mat('Platte3','666c71');N1=mat('Platte1.niete','bd9254');N2=mat('Platte2.niete','bd9254');gl=M('Glut.kern','6fe0ff');u=M('Unterzeug','3a2422')
    koerper(u,u,st,st,st,1.08)
    rings(0,st,[(-.35,.9,.66),(.1,1.0,.74),(.6,.92,.68),(1.1,.95,.7),(1.9,1.15,.84),(2.5,1.2,.8),(2.85,.95,.66),(3.0,.6,.5)],30)
    rings(0,P2,[(1.15,.98,.76),(1.2,1.03,.82),(1.9,1.2,.93),(2.45,1.18,.88),(2.6,1.0,.76)],30)
    for s in [-1,1]:
        for j in range(4):oval(N2,s*(.35+.2*j),2.42-.03*j*j,-.86+.075*j*j,.045,.045,.03,8,0);oval(N2,s*(.3+.2*j),1.28,-.83+.05*j*j,.045,.045,.03,8,0)
    stab(0,brass,(0,1.9,-.88),(0,1.9,-1.0),.31,.27,22);stab(0,gl,(0,1.9,-1.0),(0,1.9,-1.03),.2,.18,20);reif(0,steel,(0,1.9,-1.0),.25,.25,.035,'z',24,6)
    for s in [-1,1]:
        stab(0,st,(s*.4,1.2,.75),(s*.4,2.7,.85),.2,.2,14);stab(0,black,(s*.4,2.7,.85),(s*.42,3.3,.95),.12,.16,14);stab(0,M('Glut.auspuff','ff7a30'),(s*.42,3.29,.95),(s*.42,3.31,.95),.11,.11,14)
    for s,i in S2:
        for k in range(3):oval(P1,s*(.04+.05*k),.1-.27*k,0,.5-.045*k,.27,.54-.05*k,20,i)
        for a in range(5):t=a*pi/2.5+.3;oval(N1,.42*cos(t)+s*.04,.08,.45*sin(t),.045,.045,.045,7,i)
        rings(i,P3,[(-1.5,.3,.31),(-1.45,.36,.37),(-.8,.38,.39),(-.75,.33,.34)],18);rings(i+1,P3,[(-1.25,.28,.29),(-1.2,.34,.35),(-.3,.4,.41),(-.22,.33,.34)],18)
        for k in range(3):box(i+1,P3,s*.0,-.45-.27*k,-.36+.03*k,.2,.12,.12,.03)
        rings(i+2,st,[(-1.5,.38,.4),(-1.45,.42,.45),(-.4,.49,.51),(-.3,.43,.45)],20);oval(st,0,.02,-.12,.4,.33,.36,16,i+3);oval(brass,0,.02,-.46,.09,.09,.05,12,i+3)
        rings(i+3,st,[(-1.6,.36,.4),(-1.5,.4,.45),(-.5,.42,.46),(-.3,.36,.4)],20);box(i+4,st,0,.02,-.45,.6,.3,.6,.1)
    reif(0,st,(0,3.02,0),.56,.5,.12,'y',26,8)
    # Krone aus Messing, Haube, Kinnplatte
    rings(1,st,[(.1,.36,.4,.1),(.45,.47,.42,.16),(.95,.5,.5,.12),(1.15,.49,.58,.03),(1.35,.4,.47,.05),(1.48,.2,.24,.06)],28)
    rings(1,brass,[(1.05,.51,.6),(1.08,.55,.64),(1.24,.55,.64),(1.27,.52,.61)],30)
    for j in range(9):a=2*pi*j/9-pi/2;x,z=.55*cos(a),.64*sin(a);hh=.42 if j%2==0 else .27;stab(1,brass,(x,1.2,z),(x*1.08,1.24+hh,z*1.08),.075,.012,8);oval(M('Glut.stein','ff5030') if j==0 else brass,x*1.08,1.27+hh,z*1.08,.05,.05,.05,8)
def fahrplan():
    # Bahnhofsvorstand: langer blauer Rock, rote Mütze, Trichterlautsprecher vor dem Mund
    b=M('Marineblau','232c48');r=M('Signalrot','a3261d');h=M('Rothose','6b231e')
    koerper(b,h,M('Lackschuh','191516'),M('Weisshandschuh','cfcabb'),brass)
    mantel(0,b,[(-1.35,1.02,.8),(-.7,.98,.7),(.2,.92,.6),(.5,.9,.59)],.775,1.725,.055)
    for s,i in S2:
        knoepfe(brass,s*.27,.9,2.5,7,-.608,.043);oval(brass,s*.98,2.78,0,.3,.09,.36,18,0)
        for j in range(9):a=2*pi*j/9;stab(0,brass,(s*1.0+.27*cos(a),2.77,.33*sin(a)),(s*1.0+.31*cos(a),2.55,.37*sin(a)),.03,.02,6)
        box(0,b,s*.25,2.78,-.48,.27,.44,.13,.04,-s*.44)
        for j in range(3):rings(i+1,brass,[(-1.1+.12*j,.262,.266),(-1.05+.12*j,.266,.268)],18)
    line(r,[(.8,2.7,-.36),(.4,2.0,-.66),(-.2,1.2,-.68),(-.8,.5,-.5)],.13,0);guertel(strap,.56,brass)
    line(brass,[(.3,1.6,-.65),(.45,1.35,-.67),(.62,1.42,-.63)],.022,0);stab(0,brass,(.62,1.3,-.62),(.62,1.3,-.7),.13,.13,18);stab(0,ivory,(.62,1.3,-.7),(.62,1.3,-.712),.105,.105,18)
    schirmmuetze(r,b,M('Lack.schirm3','141416'),brass,1.5,.63)
    # Lautsprecher: Trichter mit Bügel um den Kopf
    stab(1,steel,(0,.36,-.44),(0,.36,-.62),.14,.12,18);stab(1,L('trichter','a9a596'),(0,.36,-.6),(0,.33,-1.12),.1,.36,26);stab(1,black,(0,.33,-1.115),(0,.33,-1.125),.31,.31,26);oval(steel,0,.34,-1.1,.09,.09,.1,12);reif(1,steel,(0,.33,-1.12),.36,.36,.025,'z',28,6)
    rings(1,strap,[(.34,.44,.5,.02),(.4,.445,.51,.02)],24)
def stimme():
    # Die Stimme: Bühnenjacke, goldene Hose, große Kopfhörer, Mikrofonbügel
    m=M('Magenta','85204f');g=M('Goldstoff','b8944a');s1=M('Seide','d9cdb0')
    koerper(m,g,M('Schlangenleder','4a3a22'),face,g)
    mantel(0,m,[(-.55,.98,.7),(-.1,.94,.64),(.4,.91,.6)],.79,1.71,.055)
    huelle(0,s1,[[(x*w,y,z) for x,z in [(-1,-.5),(1,-.5),(1,-.625),(-1,-.625)]] for y,w in [(2.95,.3),(2.3,.24),(1.45,.03)]],False)
    for s in [-1,1]:
        huelle(0,g,[[(s*x,y,z) for x,z in [(a,-.52),(c,-.5),(c,-.655),(a,-.675)]] for y,a,c in [(2.98,.24,.44),(2.55,.24,.68),(2.35,.2,.62),(1.4,.02,.1)]],False)
        for j in range(5):oval(g,s*.82,2.2-.3*j,-.5,.035,.035,.03,8,0)
        reif(0,g,(s*.95,2.79,0),.3,.38,.05,'y',20,7)
    line(M('Tuch','c9a23c'),[(-.3,3.1,-.2),(-.1,2.98,-.42),(.1,2.98,-.42),(.3,3.1,-.2)],.12,0);guertel(black,.52,brass)
    box(0,black,.85,.2,0,.24,.62,.5,.05);box(0,M('Glut.sender','ff4a3a'),.98,.36,-.12,.02,.08,.08,0);stab(0,black,(.85,.5,.15),(.85,1.3,.2),.02)
    line(black,[(.8,.5,.2),(.95,1.4,.55),(.75,2.4,.6),(.5,3.0,.42),(.49,3.5,.1)],.03,0)
    for s in [-1,1]:
        stab(1,black,(s*.43,.64,.02),(s*.62,.64,.02),.29,.25,22);reif(1,g,(s*.6,.64,.02),.22,.22,.03,'x',22,6);reif(1,black,(s*.44,.64,.02),.26,.26,.06,'x',22,7)
    reif(1,black,(0,.72,.02),.55,.88,.05,'z',26,7,0,.5);reif(1,g,(0,.76,.02),.55,.88,.03,'z',26,6,.1,.4)
    line(black,[(-.55,.55,-.05),(-.52,.36,-.32),(-.36,.24,-.56),(-.16,.22,-.66)],.025);oval(black,-.13,.22,-.66,.075,.065,.07,12)
def ramm():
    # Rammbock: Sprengschutz, Vollhelm mit Sehschlitz, Ramme mit Stahlkopf vor dem Bauch
    p=M('Panzerbraun','56392c');st=mat('Stahl.platte','6d7276');g=L('ramgelb','c29a26');r=None
    koerper(M('Futter','3b3431'),M('Panzerhose','3a3d3f'),M('Schwerleder','2a2320'),M('Panzerhandschuh','2b2724'),None,1.18)
    rings(0,p,[(.05,1.05,.8),(.12,1.12,.88),(1.0,1.12,.9),(1.9,1.25,.98),(2.55,1.28,.9),(2.95,1.0,.74),(3.2,.72,.66),(3.24,.62,.56)],30)
    for y in [.55,1.05]:rings(0,strap,[(y-.07,1.15,.915),(y+.07,1.155,.92)],30)
    box(0,st,0,2.45,-.93,1.35,.7,.14,.06)
    for s in [-1,1]:
        for y in [2.2,2.7]:oval(brass,s*.56,y,-1.01,.05,.05,.03,8,0)
    for s,i in S2:
        for k in range(3):oval(g if k==0 else p,s*(.06+.04*k),.06-.3*k,0,.52-.05*k,.29,.56-.05*k,20,i)
        rings(i+1,p,[(-1.2,.3,.31),(-1.15,.37,.38),(-.3,.42,.43),(-.2,.34,.35)],18)
        box(i+2,p,0,-.8,-.4,.62,1.0,.2,.08);oval(st,0,.0,-.18,.37,.32,.3,16,i+3);box(i+3,p,0,-.75,-.33,.54,.85,.2,.08)
    rings(1,st,[(-.1,.55,.6),(.1,.6,.68),(.55,.64,.74),(1.0,.62,.72),(1.3,.5,.58),(1.5,.28,.33),(1.55,.06,.07)],30)
    box(1,black,0,.76,-.7,.86,.18,.12,.03);box(1,M('Glut.sehschlitz','ff5a1e'),0,.76,-.765,.7,.055,.02,0)
    for x in [-.24,-.12,0,.12,.24]:box(1,black,x,.3,-.7,.05,.24,.1,.01)
    rings(1,g,[(1.06,.62,.72),(1.16,.59,.685)],30)
def ramme():
    # Eigenes Teil, Nullpunkt wie die Hüfte
    st=mat('Stahl.platte','6d7276');g=L('ramgelb','c29a26');r=L('ramrot','a22d20')
    # Ramme auf Bauchhöhe, darüber zwei kurze Läufe
    z0=-.8;stab(0,steel,(0,1.45,z0),(0,1.45,-3.3),.38,.38,22);stab(0,r,(0,1.45,-3.25),(0,1.45,-3.95),.56,.56,26);stab(0,st,(0,1.45,-3.93),(0,1.45,-4.15),.5,.34,26)
    for z in [-1.3,-2.1,-2.9]:reif(0,st,(0,1.45,z),.4,.4,.06,'z',24,7)
    for z in [-3.42,-3.72]:reif(0,g,(0,1.45,z),.565,.565,.035,'z',26,6)
    for s in [-1,1]:stab(0,black,(s*.16,1.95,-.9),(s*.16,1.95,-2.5),.08,.07,12);reif(0,strap,(s*.42,1.5,-1.7),.15,.26,.05,'x',18,7)
def schild():
    # Schildträger: Körperschutz, Helm mit Klappvisier. Der Schild selbst ist ein eigenes Teil
    d=M('Nachtblau','2b3340');v=M('Schutzweste','1f2329');st=mat('Stahl.schiene','5b6166')
    koerper(d,M('Einsatzhose','2a2d33'),M('Einsatzstiefel','201c1b'),M('Einsatzhandschuh','191a1c'),v,1.05)
    rings(0,v,[(.7,.9,.62),(.75,.95,.67),(1.6,.98,.69),(2.3,1.08,.71),(2.6,1.0,.62),(2.66,.9,.55)],28)
    schrift(0,L('schrift','c9a52f'),'WACHE',(0,2.25),.36,lambda x,y:-.71*sqrt(max(0,1-(x/1.07)**2))-.02);schrift(0,L('schrift2','c9a52f'),'WACHE',(0,2.1),.44,lambda x,y:.70*sqrt(max(0,1-(x/1.06)**2))+.02,False);guertel(black,.52,steel);funkgeraet(-.6,1.75)
    for j in range(3):box(0,black,.15+.3*j,1.2,-.73+.05*j,.24,.44,.15,.04)
    stab(0,black,(-.98,-.5,.1),(-.96,.75,.05),.055)
    for s,i in S2:
        oval(v,s*.05,.02,0,.43,.32,.46,18,i);rings(i+1,v,[(-1.15,.27,.28),(-1.1,.32,.33),(-.3,.36,.37),(-.2,.3,.31)],18)
        oval(st,0,.0,-.17,.3,.27,.23,16,i+3);box(i+3,v,0,-.72,-.3,.42,.85,.14,.06)
    h=L('einsatzhelm','2e3947');rings(1,h,[(.5,.52,.4,.18),(.75,.56,.5,.14),(.98,.565,.64,.02),(1.2,.52,.61,.02),(1.4,.38,.45,.03),(1.54,.18,.21,.04),(1.57,.05,.06,.04)],30)
    rings(1,ivory,[(1.08,.557,.644,.02),(1.13,.545,.63,.02)],30);mantel(1,lens,[(.2,.44,.62,-.08),(.5,.52,.69,-.07),(.8,.565,.725,-.05),(1.04,.575,.72,-.02)],.56,.94,.025,20)
    for s in [-1,1]:stab(1,black,(s*.54,1.0,-.1),(s*.62,1.0,-.1),.09)
    rings(1,v,[(-.1,.42,.42),(.06,.44,.46),(.2,.42,.48,-.03)],20)
def loesch():
    # Werkfeuerwehr: Einsatzjacke mit Reflexstreifen, Atemschutz, Flasche, Nackenleder
    r=M('Feuerrot','7c2a1c');b=M('Brandhose','4c4030');y=L('feuergelb','cda32c');n=M('Reflexgelb','d3cf5a')
    koerper(r,b,M('Feuerstiefel','1f1d1c'),M('Feuerhandschuh','8a7550'),None,1.05)
    mantel(0,r,[(-.75,.99,.74),(-.3,.96,.68),(.3,.94,.62),(.55,.92,.61)],.765,1.735,.06)
    for y0 in [.0,.98,2.12]:
        w,d=[(.99,.69),(.9,.64),(1.05,.67)][[.0,.98,2.12].index(y0)];rings(0,n,[(y0-.1,w,d),(y0+.1,w,d)],28);rings(0,ivory,[(y0-.045,w+.008,d+.008),(y0+.045,w+.008,d+.008)],28)
    for s,i in S2:
        for q,k,w in [(i,-.75,.345),(i+1,-.75,.3),(i+3,-.8,.345)]:rings(q,n,[(k-.09,w,w*1.03),(k+.09,w,w*1.03)],18);rings(q,ivory,[(k-.04,w+.008,w*1.03+.008),(k+.04,w+.008,w*1.03+.008)],18)
        traeger(black,s,.48,.8,1.2,.06,.045,1.05)
    stab(0,y,(0,.75,.92),(0,2.45,.92),.33,.33,22);oval(y,0,2.45,.92,.33,.27,.33,22,0);oval(y,0,.75,.92,.33,.2,.33,22,0);stab(0,brass,(0,2.65,.92),(0,2.92,.92),.08);stab(0,steel,(-.16,2.85,.92),(.16,2.85,.92),.045)
    for q in [1.1,2.1]:reif(0,black,(0,q,.92),.345,.345,.035,'y',24,6)
    line(black,[(0,2.88,.9),(.5,3.0,.6),(.62,2.95,0),(.45,2.95,-.45),(.15,3.3,-.62)],.055,0);guertel(black,.5,steel)
    stab(0,L('axt','7a5530'),(.98,-.45,.1),(.98,.7,.1),.045);box(0,r2:=L('axtblatt','a5281e'),.98,.72,-.08,.07,.28,.42,.02)
    atemmaske(rub,L('feuerfilter','8f9499'));mantel(1,lens,[(.52,.43,.57,-.02),(.75,.46,.6,-.01),(.95,.46,.6,0)],.59,.91,.03,16)
    helm(y,y,ivory);line(y,[(0,1.05,-.72),(0,1.5,-.5),(0,1.74,0),(0,1.55,.45),(0,1.1,.72)],.07);box(1,r2,0,1.22,-.665,.26,.27,.05,.02)
    mantel(1,M('Nackenleder','3b2b22'),[(.15,.55,.6,.1),(.6,.56,.62,.06),(1.0,.54,.64,0)],.95,1.55,.05,18)
def mech():
    # Mechaniker: Latzhose, hochgekrempelte Ärmel, Schutzbrille auf der Stirn, Werkzeug
    b=M('Blaumann','2f4f74');h=M('Ringelhemd','8a8577');o=L('orange','c26a25')
    koerper(h,b,M('Werkstiefel','4a3423'),hide,h)
    mantel(0,b,[(.3,.91,.605),(1.0,.85,.61),(1.6,.82,.635),(2.1,.72,.66),(2.2,.66,.65)],.57,.93,.05,16)
    rings(0,b,[(.2,.9,.58),(.7,.86,.565),(1.0,.84,.585),(1.03,.82,.56)],28)
    for s,i in S2:
        traeger(b,s,.42,2.1,.8,.08);oval(brass,s*.42,2.12,-.7,.07,.07,.03,12,0)
        oval(o,0,-.0,-.2,.29,.27,.2,14,i+3)
        rings(i+1,h,[(-.62,.3,.3),(-.58,.33,.33),(-.42,.335,.335),(-.38,.3,.3)],18);rings(i+1,face,[(-1.3,.17,.18),(-.6,.292,.292)],16) if 0 else None
    box(0,b,0,1.65,-.7,.62,.5,.07,.03);stab(0,o,(-.16,1.7,-.75),(-.16,2.02,-.75),.03);stab(0,steel,(.0,1.7,-.75),(.0,2.06,-.75),.028);box(0,fold,.5,-.05,-.55,.3,.42,.05,.03,.2)
    guertel(hide,.55,brass)
    for s in [-1,1]:box(0,hide,s*.86,.3,-.12,.24,.5,.5,.06)
    # Großer Schraubenschlüssel
    stab(0,steel,(.98,-.75,.05),(.94,.95,.0),.07);box(0,steel,.94,1.12,-.02,.12,.16,.34,.03);box(0,steel,.94,1.28,-.17,.12,.24,.1,.02);box(0,steel,.94,1.28,.13,.12,.24,.1,.02);stab(0,o,(-.94,.2,-.2),(-.94,.8,-.2),.05);stab(0,steel,(-.94,.8,-.2),(-.94,1.15,-.2),.025)
    rings(1,o,[(.98,.468,.557),(1.02,.482,.572),(1.2,.485,.575),(1.38,.42,.49),(1.52,.24,.28),(1.55,.06,.07)],28);box(1,o,0,1.0,-.66,.66,.04,.32,.018)
    brille(rub,lens,1.2,True);bart_kurz(hair,1.2)
def erster():
    # Der Mann aus Kapsel 7: langer, vereister Mantel, Kapuze, verbundene Hände, kein Abzeichen
    a=M('Altmantel','2a2b2d');b=M('Binde','a79f8c');e=L('reif','b9d4dc')
    koerper(M('Unterzeug','4b4a45'),M('Altehose','2c2a28'),M('Altstiefel','241f1c'),b,b)
    mantel(0,a,[(-1.75,1.08,.86,.05),(-1.0,1.0,.78,.04),(-.2,.95,.68,.02),(.6,.92,.63),(1.4,.91,.62),(2.2,1.04,.66),(2.62,1.05,.6),(2.9,.86,.52)],.72,1.55,.07)
    for s,i in S2:
        glied(i,a,[(-1.6,.27,.27),(-1.0,.31,.31),(-.4,.36,.36),(-.05,.38,.39),(.12,.29,.29)],18);glied(i+1,a,[(-1.05,.30,.30),(-.5,.31,.31),(.06,.27,.27)],18)
        rings(i+1,b,[(-1.34,.2,.2),(-1.3,.225,.23),(-1.1,.24,.245),(-1.04,.22,.22)],16)
        for j in range(4):box(i,e,s*.05*j,.02+.0*j,-.28+.12*j,.16,.05,.08,.02)
    # Kapuze, vorn offen
    rings(1,a,[(-.18,.62,.6,.06),(.1,.6,.62,.08),(.5,.585,.64,.09),(.95,.58,.66,.08),(1.25,.53,.6,.07),(1.5,.38,.44,.05),(1.62,.12,.14,.05)],28)
    huelle(1,M('Schatten','0d0d0f'),[[(.40*q*cos(2*pi*i/20),.68+.52*q*sin(2*pi*i/20),-.66-.02*q) for i in range(20)] for q in(1,.02)],False)
    for s in(-1,1):oval(M('Leuchte.blick','cfefff'),s*.15,.78,-.685,.035,.022,.02,8,1)
    for y in(.4,1.0,1.6):line(e,[(-.55,y,-.66),(-.3,y+.08,-.68),(-.1,y,-.68)],.02,0)
    guertel(M('Strickgurt','6d5c3e'),.6)
def nacht():
    # Nachtschicht: matte schwarze Rüstung, geschlossener Helm mit Sehschlitz, Verzerrer an der Kehle, Sprengkragen
    a=M('Nachtstoff','15171a');b=L('Nachtplatte','1d2125');r=M('Leuchte.schlitz','ff3a22');k=L('Kragen','6e7276')
    koerper(a,a,M('Nachtstiefel','101113'),M('Nachthand','141517'),b,1.05)
    rings(0,b,[(.95,.9,.63),(1.0,.94,.67),(1.6,.97,.68),(2.25,1.05,.7),(2.55,.98,.64),(2.62,.86,.56)],28)
    for j in range(3):box(0,b,0,.35+.24*j,-.62-.015*j,1.0,.2,.13,.05)
    for s,i in S2:
        rings(i,b,[(-.5,.37,.38),(-.46,.42,.43),(-.1,.45,.46),(.12,.34,.35),(.18,.2,.2)],18);rings(i+1,b,[(-1.1,.27,.28),(-1.05,.31,.32),(-.55,.34,.34),(-.5,.29,.29)],18)
        box(i+2,b,0,-.75,-.4,.44,.85,.12,.06);box(i+3,b,0,-.02,-.36,.38,.4,.16,.07);box(i+3,b,0,-.62,-.36,.34,.7,.11,.05)
        box(0,black,s*.42,1.25,-.74,.34,.46,.18,.05)
        for q in(0,1):stab(1,b,(s*.3,.36,-.42),(s*.38,.3,-.62),.11,.12,14)
    rings(1,b,[(.02,.44,.5,.0),(.2,.5,.58),(.55,.52,.62),(.95,.53,.63),(1.25,.49,.58),(1.45,.36,.43),(1.56,.1,.12)],28)
    box(1,black,0,.78,-.6,.78,.2,.09,.04);box(1,r,0,.78,-.655,.62,.045,.02,.01);box(1,b,0,1.32,.05,.14,.34,1.0,.06)
    # Verzerrer mit Lamelle und Lampe, Kragen mit Schloss
    rings(1,k,[(-.32,.50,.5),(-.3,.55,.55),(-.12,.55,.55),(-.1,.5,.5)],26);box(1,brass,0,-.21,-.57,.2,.16,.07,.02);oval(r,.2,-.2,-.555,.035,.035,.02,8,1)
    box(1,black,0,.24,-.63,.36,.22,.12,.04)
    for j in range(4):box(1,k,0,.17+.05*j,-.695,.28,.018,.02,0)
    guertel(M('Nachtgurt','0d0e0f'),.62,k);funkgeraet(-.66,2.2);box(0,black,0,1.9,.8,1.0,1.1,.3,.08)
def gewehr():
    # Gleiche Maße wie das bisherige Gewehr: Mündung bei -Z, damit die Hände passen
    h=mat('Lack.holz','5c3118');s=mat('Stahl.lauf','33383d');d=mat('Lack.griff','222326')
    def quer(z,w,u,o,n=12):return [(w*(1 if cos(a)>0 else -1)*abs(cos(a))**.6,(u+o)/2+(o-u)/2*(1 if sin(a)>0 else -1)*abs(sin(a))**.6,z) for a in [2*pi*i/n for i in range(n)]]
    huelle(0,s,[quer(z,w,u,o) for z,w,u,o in [(.76,.07,-.08,.14),(.72,.12,-.17,.2),(-.55,.12,-.19,.22),(-.78,.105,-.15,.18),(-.82,.06,-.08,.12)]])
    huelle(0,h,[quer(z,w,u,o) for z,w,u,o in [(-.5,.1,-.2,.02),(-.56,.135,-.23,.09),(-1.0,.14,-.2,.1),(-1.45,.12,-.14,.09),(-1.5,.08,-.08,.06)]])
    huelle(0,h,[quer(z,w,u,o) for z,w,u,o in [(.62,.07,-.14,.08),(.7,.095,-.17,.12),(1.0,.1,-.24,.1),(1.35,.115,-.38,.1),(1.7,.12,-.46,.09),(1.74,.1,-.42,.05)]]);box(0,d,0,-.185,1.76,.2,.5,.05,.02)
    stab(0,s,(0,.06,-.7),(0,.06,-2.5),.068,.055,14);stab(0,s,(0,.17,-.7),(0,.17,-1.6),.045,.045,10);stab(0,d,(0,.06,-2.38),(0,.06,-2.72),.09,.09,14);stab(0,black,(0,.06,-2.72),(0,.06,-2.725),.05,.05,10)
    for j in range(6):box(0,black,.138,.0,-.7-.12*j,.02,.11,.05,0);box(0,black,-.138,.0,-.7-.12*j,.02,.11,.05,0)
    # Gekrümmtes Magazin, Griff, Abzugsbügel, Visier, Spannhebel
    huelle(0,s,[[(x*.075,y0+dy*.0,z0+z) for x,z in [(-1,-.16),(1,-.16),(1,.16),(-1,.16)]] for y0,z0 in [(-.12,-.2),(-.35,-.23),(-.58,-.3),(-.8,-.41)] for dy in [0]],False)
    huelle(0,d,[[(x*.085,y,z0+z) for x,z in [(-1,-.11),(1,-.11),(1,.12),(-1,.12)]] for y,z0 in [(-.12,.46),(-.4,.53),(-.62,.6)]],False);reif(0,s,(0,-.2,.24),.12,.17,.018,'x',14,5,.25,.75) if 0 else reif(0,s,(0,-.2,.25),.13,.17,.02,'x',18,6)
    box(0,s,0,.27,-.68,.09,.14,.14,.02);box(0,s,0,.24,-2.25,.05,.26,.06,.01);box(0,s,0,.17,-2.25,.13,.05,.1,.01);box(0,d,0,.25,.15,.14,.05,.8,.01)
    stab(0,s,(.1,.08,-.1),(.24,.08,-.1),.03);oval(d,.25,.08,-.1,.045,.045,.045,8,0);box(0,black,.122,.05,.1,.01,.12,.42,0)
    line(canvas,[(-.1,-.1,-1.3),(-.13,-.5,-.6),(-.13,-.62,.3),(-.12,-.45,1.1),(-.1,-.25,1.5)],.03,0)
def tafel():
    # Einsatzschild, Nullpunkt in der Mitte der Rückseite
    st=mat('Stahl.schild','6a7177');d=L('schildblau','2b3746');g=L('schildgelb','c9a32c')
    def lage(x,y):return -.16*(1-(x/1.7)**2)
    def platte(m,x0,x1,y0,y1,t,v):
        N=14;v1=[];f=[]
        for j in range(5):
            for i in range(N+1):
                x=x0+(x1-x0)*i/N;y=y0+(y1-y0)*j/4;v1.append((x,y,lage(x,y)-v))
                if i and j:k=(j-1)*(N+1)+i;l=j*(N+1)+i;f.append((k-1,l-1,l,k))
        ob=add(0,m,v1,f);md=ob.modifiers.new('Dicke','SOLIDIFY');md.thickness=t;md.offset=0
    platte(d,-1.66,1.66,-3.15,3.15,.1,0)
    for a in [(-1.7,1.7,-3.2,-3.0),(-1.7,1.7,3.0,3.2),(-1.7,-1.52,-3.1,3.1),(1.52,1.7,-3.1,3.1)]:platte(st,*a,.16,.02)
    platte(lens,-.95,.95,2.2,2.85,.05,.08)
    for a in [(-1.05,1.05,2.83,2.95),(-1.05,1.05,2.1,2.22),(-1.05,-.93,2.15,2.9),(.93,1.05,2.15,2.9)]:platte(st,*a,.08,.09)
    for y in [-1.95,-1.55]:platte(g,-1.5,1.5,y,y+.2,.03,.075)
    schrift(0,ivory,'THORN',(0,.35),.95,lambda x,y:lage(x,y)-.075)
    for s in [-1,1]:
        for y in [-2.7,-1,.7,2.6]:oval(steel,s*1.6,y,lage(1.6,y)-.12,.055,.055,.03,8,0)
    stab(0,black,(-.35,.1,.25),(.35,.1,.25),.06);stab(0,black,(-.35,.1,-.1),(-.35,.1,.25),.05);stab(0,black,(.35,.1,-.1),(.35,.1,.25),.05)
ROLLEN={'steinbruch':(steinbruch,dict()),'turm':(turm,dict(bart=True)),'stadt':(stadt,dict()),'werk':(werk,dict()),'flug':(flug,dict()),'bahn':(bahn,dict(old=True)),'stahl':(stahl,dict()),'hafen':(hafen,dict(old=True)),
 'krahl':(krahl,dict(old=True,frisur=True)),'koenigin':(koenigin,dict(woman=True)),'fahrplan':(fahrplan,dict(old=True)),'stimme':(stimme,dict(frisur=True)),'ramm':(ramm,None),'schild':(schild,dict()),'loesch':(loesch,dict()),'mech':(mech,dict()),'erster':(erster,dict(old=True)),'nacht':(nacht,dict())}
def baue(n):
    anfang(n)
    if n in('gewehr','tafel','ramme'):globals()[n]();sichern(n);return
    f,k=ROLLEN[n];k=dict(k or {});fr=k.pop('frisur',False)
    kopf(n,fein=56,reihen=50,frisur=fr,**k);f();sichern(n)
wahl=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [*ROLLEN,'gewehr','tafel','ramme']
for n in wahl:baue(n)
