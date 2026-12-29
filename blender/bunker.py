"""Zahlenfeld, Hackgerät und Rakete für Thorns Bunker, Maße in Spielvoxeln, vorn ist -z.
Aufruf: blender -b --factory-startup --python-exit-code 1 -P blender/bunker.py -- tastenfeld|hackgeraet|rakete|kapsel|kapseltuer|kapselkaputt|mine [bild]
Schreibt blender/<typ>.blend und inhalt/js/<typ>-mesh.js. Gezeichnet über riTeil in spiel/schloss.js."""
import sys
from pathlib import Path
R0=Path(__file__).resolve().parent
exec(compile((R0/'basis.py').read_text(encoding='utf8'),'basis.py','exec'))
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
TYP=[a for a in sys.argv[sys.argv.index('--')+1:] if a!='bild'][0]
orig=[(0,0,0)];g=bpy.data.objects.new('Teil',None);bpy.context.collection.objects.link(g);g['joint']=0;groups=[g]
bpy.context.scene['typ']=TYP
exec(compile((root/'teile.py').read_text(encoding='utf8'),'teile.py','exec'))
gr=mat('Stahl.gehaeuse','4b5257');dk=mat('Stahl.dunkel','1d2124');ta=mat('Lack.taste','c9c4b4');gb=mat('Lack.gelb','d7a11c');rt=mat('Lack.rot','a5231a');gn=mat('Lack.gruen','2f7d3f');ws=mat('Lack.weiss','d8d6cd')
lr=mat('Glut.rot','ff2a16');lg=mat('Glut.gruen','39ff6a');lb=mat('Glut.gelb','ffb52e');pcb=mat('Lack.platine','14503a');ku=mat('Messing.kontakt','c8923a');tin=mat('Lack.schrift','17191b')
if TYP=='tastenfeld':
    # Wandkasten 1.9 breit, 2.9 hoch, sitzt mit z 0 auf der Wand
    quader(0,dk,-1.02,1.02,-1.52,1.52,-.14,0,.05);quader(0,gr,-.95,.95,-1.45,1.45,-.42,-.1,.09)
    quader(0,dk,-.74,.74,.72,1.24,-.46,-.4,.04);quader(0,black,-.66,.66,.79,1.17,-.475,-.45,0)
    for k,t in enumerate(['1','2','3','4','5','6','7','8','9','C','0','OK']):
        x=(1-k%3)*.5;y=.38-(k//3)*.42;m=rt if t=='C' else gn if t=='OK' else ta
        quader(0,dk,x-.21,x+.21,y-.175,y+.175,-.44,-.41,0);quader(0,m,x-.18,x+.18,y-.145,y+.145,-.53,-.42,.035)
        schrift(0,ws if m is not ta else tin,t,(x,y,-.532),.19 if len(t)<2 else .15,'v',.004)
    for sx in(-1,1):
        for sy in(-1,1):stab(0,chrom,(sx*.86,sy*1.36,-.4),(sx*.86,sy*1.36,-.45),.055,.045,8)
    stab(0,lr,(-.8,.98,-.4),(-.8,.98,-.455),.045,.035,10);stab(0,lb,(.8,.98,-.4),(.8,.98,-.455),.045,.035,10)
    quader(0,gb,-.95,.95,1.29,1.4,-.43,-.4,0);rohr(0,dk,[(0,1.5,-.12),(0,2.0,-.12),(.25,2.3,-.1),(.25,3.1,-.1)],.09,10)
    # Regenblech
    huelle(0,gr,[[(x,1.45,-.1),(x,1.62,-.1),(x,1.56,-.75),(x,1.5,-.75)] for x in(-1.05,1.05)],False)
if TYP=='hackgeraet':
    # Selbst gebaut: Gehäuse, Bildschirm, offene Platine, zwei Klemmen, die das Zahlenfeld greifen. z 0 liegt auf den Tasten
    quader(0,dk,-.72,.72,-.95,.7,-.5,-.06,.08);quader(0,gr,-.66,.66,-.02,.62,-.55,-.46,.05);quader(0,black,-.58,.58,.06,.54,-.565,-.53,0)
    quader(0,pcb,-.58,.58,-.85,-.1,-.53,-.48,0)
    for x,y,w,h in((-.32,-.36,.26,.26),(.18,-.3,.2,.16),(.3,-.62,.22,.2)):
        quader(0,black,x-w/2,x+w/2,y-h/2,y+h/2,-.6,-.52,.01)
        for i in range(5):
            q=x-w/2+w*(i+.5)/5;quader(0,ku,q-.012,q+.012,y-h/2-.04,y+h/2+.04,-.55,-.525,0)
    for i,m in enumerate((lg,lg,lb,lr)):stab(0,m,(-.44+i*.14,-.74,-.52),(-.44+i*.14,-.74,-.6),.035,.028,8)
    for i in range(3):stab(0,ku,(.02+i*.1,-.52,-.52),(.02+i*.1,-.52,-.64),.035,.035,8)
    for s in(-1,1):
        rohr(0,stahl,[(s*.7,.3,-.3),(s*1.0,.32,-.32),(s*1.1,.32,-.05),(s*1.08,.32,.38),(s*.93,.32,.42)],.07,8)
        rohr(0,stahl,[(s*.7,-.6,-.3),(s*1.0,-.62,-.32),(s*1.1,-.62,-.05),(s*1.08,-.62,.38),(s*.93,-.62,.42)],.07,8)
        quader(0,rub,s*.88-.07,s*.88+.07,-.75,.45,.36,.46,.03)
    rohr(0,rt,[(-.3,.7,-.3),(-.32,1.0,-.42),(-.1,1.2,-.4),(.0,1.32,-.2),(0,1.5,.2)],.04,8);rohr(0,gb,[(.0,.7,-.3),(.06,1.05,-.5),(.12,1.25,-.36),(.06,1.4,.1)],.04,8);rohr(0,gn,[(.24,.7,-.3),(.3,.98,-.38),(.2,1.22,-.3),(.12,1.4,.12)],.04,8)
    stab(0,chrom,(.6,.6,-.28),(.78,1.75,-.34),.028,.018,8);oval_=drehteil
    stab(0,rt,(.775,1.72,-.338),(.79,1.82,-.343),.05,.05,8)
    quader(0,gb,-.74,.74,-.99,-.9,-.44,-.12,.02)
if TYP=='rakete':
    # Steht auf y 0, Spitze oben
    def rot(m,rows,n=30):
        ob=huelle(0,m,[[(r*cos(2*pi*i/n),y,r*sin(2*pi*i/n)) for i in range(n)] for y,r in rows]);kanten(ob);return ob
    rot(ws,[(2.2,1.45),(2.4,1.6),(6.9,1.6)]);rot(gb,[(6.9,1.62),(7.5,1.62)]);rot(ws,[(7.5,1.6),(11.4,1.6)]);rot(dk,[(11.4,1.63),(11.7,1.63)])
    rot(rt,[(11.7,1.58),(12.8,1.5),(13.9,1.28),(14.9,.93),(15.7,.5),(16.1,.2),(16.25,.03)])
    rot(dk,[(.3,1.15),(.5,1.2),(1.5,.7),(2.2,.95)]);rot(black,[(.28,1.0),(.32,1.0)])
    for k in range(4):
        a=k*pi/2+pi/4;c,s=cos(a),sin(a);P=[(1.4,1.2),(3.2,.2),(3.2,2.0),(1.5,5.0)]
        huelle(0,rt,[[(r*c-s*t,y,r*s+c*t) for r,y in P] for t in(-.09,.09)],False)
    for y in(4.4,9.6):
        for k in range(24):
            a=2*pi*k/24;stab(0,dk,(1.59*cos(a),y,1.59*sin(a)),(1.63*cos(a),y,1.63*sin(a)),.05,.04,6)
    schrift(0,tin,'THORN',(0,8.6,-1.6),.5,'v',.02);schrift(0,rt,'III',(0,5.9,-1.63),.8,'v',.02)
eis=mat('Lack.eis','b9dbe8');eis2=mat('Lack.eishell','e4f3f8');nacht=mat('Lack.innen','122532')
if TYP=='kapsel':
    # Stehende Kryokapsel, 6 breit, 9.9 hoch, vorn (-z) offen. Der Mensch steht auf y 1
    quader(0,dk,-3,3,0,1,-2.6,2.6,.12);quader(0,gb,-3.02,3.02,.42,.6,-2.63,-2.5,.01)
    P=[(-2.75,-2.3),(-2.95,-1.2),(-2.9,.8),(-2.2,2.0),(-1.0,2.5),(1.0,2.5),(2.2,2.0),(2.9,.8),(2.95,-1.2),(2.75,-2.3)]
    I=[(2.3,-2.2),(2.45,-1.1),(2.4,.6),(1.8,1.6),(.8,2.05),(-.8,2.05),(-1.8,1.6),(-2.4,.6),(-2.45,-1.1),(-2.3,-2.2)]
    ob=huelle(0,gr,[[(x*k,y,z*k) for x,z in P+I] for y,k in((.9,1),(1.3,1.02),(8.4,1.02),(8.8,1))]);kanten(ob)
    # Innenhaut dunkel, mit Rippen und Rückenpolster
    huelle(0,nacht,[[(x*.985,y,z*.985) for x,z in reversed(I)]+[(x*.95,y,z*.95) for x,z in I] for y in(1.0,8.8)])
    for y in(2.2,3.9,5.6,7.3):quader(0,stahl,-1.5,1.5,y-.09,y+.09,1.55,2.0,.04)
    quader(0,mat('Stoff.polster','22343c'),-1.15,1.15,1.5,8.2,1.35,1.75,.15)
    # Kopfteil mit Kompressor und Leuchtband
    ob=huelle(0,dk,[[(x*k,y,z*k) for x,z in P] for y,k in((8.7,1.03),(9.3,1.03),(9.75,.86),(9.9,.7))]);kanten(ob)
    quader(0,lb if False else mat('Glut.eis','7fe2ff'),-2.0,2.0,8.86,8.98,-2.42,-2.34,.01)
    stab(0,stahl,(0,9.8,.3),(0,10.7,.3),.9,.9,20)
    # Schläuche und Stützen an den Seiten
    for s in(-1,1):
        rohr(0,rub,[(s*2.4,9.3,1.2),(s*3.3,9.0,1.5),(s*3.45,6.4,1.6),(s*3.3,2.6,1.7),(s*2.7,.8,1.9)],.2,10)
        rohr(0,ku,[(s*2.2,9.4,.6),(s*3.1,8.7,.8),(s*3.2,5.0,.9),(s*2.9,1.0,1.0)],.1,8)
        for y in(2.0,4.6,7.2):reif(0,stahl,(s*3.32,y,1.6),.3,.3,.07,'y',14,6)
        quader(0,stahl,s*2.95-.14,s*2.95+.14,1.1,8.7,-2.45,-1.9,.05)
        for y in(1.8,5.0,8.2):stab(0,chrom,(s*2.95,y,-2.45),(s*2.95,y,-2.56),.09,.07,8)
    # Eis: Zapfen oben, Krusten an Rand und Boden
    import random;r=random.Random(4)
    for i in range(26):
        x=r.uniform(1.15,2.35)*(1 if i%2 else -1);z=r.uniform(-2.2,1.2);l=r.uniform(.25,1.0);stab(0,eis if i%2 else eis2,(x,8.72,z),(x+r.uniform(-.05,.05),8.72-l,z),r.uniform(.06,.14),.01,7)
    for i in range(34):
        a=r.uniform(-2.35,2.35);z=r.uniform(-2.3,1.4);h=r.uniform(.1,.42);stab(0,eis2 if i%3 else eis,(a,.98,z),(a+r.uniform(-.2,.2),.98+h,z+r.uniform(-.2,.2)),r.uniform(.12,.3),.03,6)
if TYP=='mine':
    # Treibmine, Mitte auf y 0, Wasserlinie knapp darüber. Hörner aus Blei, Kette nach unten
    al=mat('Lack.mine','2b3230');ros=mat('Rost.mine','6b3a22');blei=mat('Stahl.blei','7d8386');import math
    drehteil(0,al,0,0,0,1,[(-1.5*math.cos(math.pi*k/14),1.5*math.sin(math.pi*k/14)) for k in range(15)],24)
    reif(0,ros,(0,0,0),1.53,1.53,.07);reif(0,rt,(0,.62,0),1.40,1.40,.05)
    for k in range(9):
        a=k*2.4;b=[.95,.45,.1][k%3];d=(math.cos(a)*math.cos(b),math.sin(b),math.sin(a)*math.cos(b))
        stab(0,ros,tuple(v*1.42 for v in d),tuple(v*1.62 for v in d),.24,.2,10);stab(0,blei,tuple(v*1.6 for v in d),tuple(v*2.02 for v in d),.12,.1,10)
    stab(0,lr,(0,1.45,0),(0,1.75,0),.13,.1,10)
    for k in range(5):reif(0,stahl,(0,-1.7-k*.42,0),.2,.14,.055,'x' if k%2 else 'z',10,5)
if TYP=='kapseltuer':
    # Tür mit vereistem Fenster, Scharnier bei x 0, reicht bis x 5.6, z 0 ist innen
    R=[(0,1.05),(5.6,1.05),(5.6,8.65),(0,8.65)]
    quader(0,gr,0,.55,1.05,8.65,-.3,0,.06);quader(0,gr,5.05,5.6,1.05,8.65,-.3,0,.06);quader(0,gr,.5,5.1,1.05,1.75,-.3,0,.05);quader(0,gr,.5,5.1,8.0,8.65,-.3,0,.05)
    quader(0,rub,.5,.62,1.7,8.05,-.2,-.08,.02);quader(0,rub,4.98,5.1,1.7,8.05,-.2,-.08,.02)
    for y in(2.2,7.5):stab(0,stahl,(0,y-.4,-.12),(0,y+.4,-.12),.2,.2,12)
    rohr(0,chrom,[(5.3,4.1,-.3),(5.3,4.1,-.62),(5.3,5.6,-.62),(5.3,5.6,-.3)],.09,8);quader(0,rt,5.12,5.5,3.2,3.6,-.36,-.28,.03)
    # Eisblumen vom Rand zur Mitte. Die Mitte bleibt frei, damit man das Gesicht sieht
    import random;r=random.Random(9)
    for i in range(150):
        t=r.random()*4;k=int(t);f=t-k;A,B=[((.6,1.75),(5.0,1.75)),((5.0,1.75),(5.0,8.0)),((5.0,8.0),(.6,8.0)),((.6,8.0),(.6,1.75))][k]
        x=A[0]+(B[0]-A[0])*f;y=A[1]+(B[1]-A[1])*f;dx=2.8-x;dy=4.6-y;n=(dx*dx+dy*dy)**.5;l=r.uniform(.25,1.15)*(1.25 if y<3 else .3 if y>7.5 and abs(dx)<1.4 else 1);w=r.uniform(-.6,.6);c,s=cos(w),sin(w);ux,uy=dx/n,dy/n;ux,uy=ux*c-uy*s,ux*s+uy*c
        stab(0,eis if i%2 else eis2,(x,y,-.14),(x+ux*l,y+uy*l,-.14),r.uniform(.05,.13),.008,5)
    for i in range(4):
        y=2.4+i*1.5;stab(0,eis2,(.6,y,-.13),(5.0,y+1.1,-.13),.012,.012,5)
if TYP=='kapselkaputt':
    # Splitterkranz der eigenen Kapsel, gleiche Lage wie die Tür
    quader(0,gr,0,.55,1.05,8.65,-.3,0,.06);quader(0,gr,5.05,5.6,1.05,8.65,-.3,0,.06);quader(0,gr,.5,5.1,1.05,1.75,-.3,0,.05);quader(0,gr,.5,5.1,8.0,8.65,-.3,0,.05)
    import random;r=random.Random(3)
    for i in range(46):
        t=(i+r.random()*.6)/46*4;k=int(t)%4;f=t-int(t);A,B=[((.55,1.75),(5.05,1.75)),((5.05,1.75),(5.05,8.0)),((5.05,8.0),(.55,8.0)),((.55,8.0),(.55,1.75))][k]
        q=.055*(1.3 if k%2 else 1);x0=A[0]+(B[0]-A[0])*f;y0=A[1]+(B[1]-A[1])*f;x1=A[0]+(B[0]-A[0])*min(1,f+q);y1=A[1]+(B[1]-A[1])*min(1,f+q);l=r.uniform(.3,1.25);cx,cy=(x0+x1)/2,(y0+y1)/2;n=((2.8-cx)**2+(4.8-cy)**2)**.5;tx,ty=cx+(2.8-cx)/n*l,cy+(4.8-cy)/n*l
        huelle(0,eis2 if i%3 else eis,[[(x0,y0,z),(x1,y1,z),(tx,ty,z)] for z in(-.17,-.11)],False)
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(root/(TYP+'.blend')))
exec(compile((root/'export.py').read_text(encoding='utf8'),'export.py','exec'))
