"""Teile für Westflügel und Hauptgeschichte: westschott, pfleger, stuhl07. Maße in Spielvoxeln, y 0 ist der Boden, vorn ist -z.
Aufruf: blender -b --factory-startup --python-exit-code 1 -P blender/faden.py -- alle | westschott pfleger ...
Werkzeuge und Farben kommen aus neon.py und orte.py. Aufgestellt wird alles in spiel/west-weg.js und spiel/faden.js."""
import sys
from pathlib import Path
_o=(Path(__file__).resolve().parent/'orte.py').read_text(encoding='utf8')
exec(compile(_o[:_o.index("# ================================================================ Gl")],str(Path(__file__).resolve()),'exec'))
FARBEN.update({'gelbl':('Lack.gelb','b98a1c'),'stahlb':('Stahl.blau','3d4d57'),'weissk':('Lack.klinik','bfc6c2'),'mint':('Lack.mint','6f9c92'),'rotl':('Lack.rot','7c1f1a')})

@bau
def westschott():
    # Hubschott: 6 breit, 9 hoch, von beiden Seiten gleich
    quader(0,stahlb,-3,3,0,9,-.62,.62,.08)
    for s in(-1,1):
        f=lambda a,b:(a,b) if s>0 else (-b,-a)
        def q(m,x0,x1,y0,y1,z0,z1,r=.03):
            a,b=f(z0,z1);quader(0,m,x0,x1,y0,y1,a,b,r)
        for x0,x1 in((-2.95,-2.45),(2.45,2.95)):q(dk,x0,x1,.1,8.9,.6,.86,.05)
        for y0,y1 in((.95,1.35),(4.05,4.5),(7.35,7.75)):q(dk,-2.6,2.6,y0,y1,.6,.84,.05)
        q(gr,-2.3,2.3,1.5,3.9,.6,.7,.05);q(gr,-2.3,2.3,4.65,7.2,.6,.7,.05)
        # Warnstreifen unten
        q(gelbl,-2.95,2.95,.08,.9,.6,.72,0)
        for i in range(6):
            x=-2.7+i*.95;P=[(x,.08),(x+.42,.08),(x+.84,.9),(x+.42,.9)]
            huelle(0,schw,[[(min(px,2.94),py,s*zz) for px,py in P] for zz in(.7,.76)],False)
        # Handrad mit Riegelstangen
        reif(0,rotl,(0,3.0,s*1.12),.78,.78,.09,'z',22,6);stab(0,dk,(0,3.0,s*.6),(0,3.0,s*1.2),.16,None,10)
        for k in range(3):
            a=k*pi/3;stab(0,rotl,(-.74*cos(a),3.0-.74*sin(a),s*1.12),(.74*cos(a),3.0+.74*sin(a),s*1.12),.055,None,6)
        for x in(-1,1):
            stab(0,hell,(x*.9,3.0,s*.82),(x*2.6,3.0,s*.82),.11,None,8);q(dk,min(x*1.55,x*1.85),max(x*1.55,x*1.85),2.75,3.25,.68,.98,.03)
        # Sichtschlitz
        q(dk,-1.35,1.35,5.35,6.55,.66,.86,.08);q(glasd,-1.1,1.1,5.6,6.3,.84,.9,.03)
        for x in(-2.7,2.7):
            for y in(1.9,2.6,3.3,5.1,5.8,6.5,8.2):stab(0,hell,(x,y,s*.84),(x,y,s*.94),.1,None,6)

@bau
def pfleger():
    # Pflegeroboter: Fahrgestell, schmaler Rumpf, ein Auge, Greifarm links, Spritzenarm rechts
    for x in(-1,1):
        huelle(0,gum,[[(x*1.05+w,.62+(.62)*sin(a)*1.0,1.25*cos(a)*(1.25)) for a in[2*pi*k/18 for k in range(18)]] for w in(-.3,.3)])
        for z in(-.95,0,.95):stab(0,gr,(x*1.05-.33,.6,z),(x*1.05+.33,.6,z),.36,None,12)
    quader(0,dk,-.8,.8,.5,1.35,-1.25,1.25,.15);quader(0,weissk,-1.2,1.2,1.3,1.75,-1.35,1.35,.18)
    quader(0,rotl,-.22,.22,1.38,1.68,-1.42,-1.32,0);quader(0,rotl,-.5,.5,1.46,1.6,-1.42,-1.32,0)
    stab(0,dk,(0,1.7,.1),(0,2.7,.1),.42,.34,14)
    for k in range(4):reif(0,gum,(0,1.9+k*.2,.1),.44,.44,.06,'y',16,6)
    dreh(weissk,0,.1,[(2.6,.5),(2.8,.86),(3.6,1.02),(4.7,1.12),(5.25,.98),(5.5,.55)],20)
    quader(0,mint,-.62,.62,3.2,4.75,-1.18,-.82,.12);quader(0,schw,-.45,.45,4.0,4.55,-1.24,-1.1,.03)
    for i in range(3):quader(0,[cy,rot,gelb][i],-.36+i*.26,-.2+i*.26,3.45,3.6,-1.26,-1.16,0)
    txt(schw,'07',(0,3.78,-1.21),.34)
    # Kopf
    stab(0,dk,(0,5.4,.05),(0,5.95,.05),.24,None,12);quader(0,weissk,-.78,.78,5.9,6.9,-.62,.7,.28)
    stab(0,schw,(0,6.4,-.5),(0,6.4,-.86),.42,.38,18);stab(0,rot,(0,6.4,-.84),(0,6.4,-.9),.2,None,14)
    for x in(-1,1):quader(0,mint,x*.8-.08,x*.8+.08,6.1,6.7,-.25,.35,.04)
    # Greifarm
    rohr(0,gr,[(-1.05,4.7,.1),(-1.7,4.5,-.1),(-1.85,3.7,-.5),(-1.7,3.2,-1.5)],.17,8);stab(0,weissk,(-1.0,4.75,.1),(-1.35,4.72,.05),.38,.32,12);reif(0,dk,(-1.85,3.7,-.5),.24,.24,.09,'x',12,5)
    for a in(-.28,0,.28):rohr(0,dk,[(-1.7+a*.4,3.2,-1.5),(-1.7+a*1.3,3.15,-1.95),(-1.7+a*.8,3.05,-2.35)],.06,5)
    # Spritzenarm
    rohr(0,gr,[(1.05,4.7,.1),(1.75,4.55,-.1),(1.9,4.0,-.7),(1.7,4.0,-1.5)],.17,8);stab(0,weissk,(1.0,4.75,.1),(1.35,4.72,.05),.38,.32,12)
    stab(0,glasg,(1.7,4.0,-1.5),(1.7,4.0,-2.5),.23,None,12);stab(0,gruen,(1.7,4.0,-1.7),(1.7,4.0,-2.3),.13,None,8);stab(0,dk,(1.7,4.0,-1.4),(1.7,4.0,-1.58),.28,None,12);stab(0,hell,(1.7,4.0,-2.5),(1.7,4.0,-3.2),.05,.01,6)
    # Beutel am Rücken
    stab(0,hell,(.55,5.2,.9),(.55,7.4,.9),.05,None,5);stab(0,hell,(.2,7.4,.9),(.9,7.4,.9),.05,None,5);quader(0,glasw,.05,.5,6.3,7.25,.82,1.0,.06)

@bau
def stuhl07():
    # Der siebte Platz: hoher Sitz mit Kopfbügel und sieben Kontakten, Blick nach -z
    dreh(dk,0,0,[(0,2.3),(.25,2.3),(.35,1.9),(.6,1.5),(1.3,.75),(2.0,.7),(2.2,1.2)],24)
    for k in range(7):
        a=2*pi*k/7;stab(0,rot,(1.98*cos(a),.36,1.98*sin(a)),(1.98*cos(a),.46,1.98*sin(a)),.12,None,8)
    kissen(stahlb,-1.55,1.55,2.1,2.7,-1.4,1.5,.15);kissen(schw,-1.3,1.3,2.6,3.1,-1.3,1.1,.2)
    huelle(0,stahlb,[[(x*w,y,z+z0) for x,z in((-1,-.18),(1,-.18),(1,.22),(-1,.22))] for y,w,z0 in((2.4,1.5,1.2),(5.0,1.42,1.5),(7.2,1.0,1.8),(8.0,.55,1.9))])
    kissen(schw,-1.05,1.05,3.2,6.2,.85,1.3,.2)
    for x in(-1,1):
        quader(0,dk,x*1.62-.22,x*1.62+.22,2.4,4.05,-.9,1.3,.08);quader(0,schw,x*1.62-.3,x*1.62+.3,4.0,4.28,-1.3,1.25,.1)
        reif(0,hell,(x*1.62,4.5,-.7),.34,.34,.06,'z',14,5)
    # Kopfbügel, zwei Kabelstränge nach hinten
    P=[(1.02*cos(pi*k/12),7.0+1.02*sin(pi*k/12),.55-.1*sin(pi*k/12)) for k in range(13)];rohr(0,hell,P,.1,6)
    for k in range(7):
        p=P[k*2];stab(0,ku,p,(p[0]*.72,7.0+(p[1]-7.0)*.72,.5),.06,.02,6)
    for x in(-.5,.5):rohr(0,gum,[(x,7.6,1.9),(x*1.3,8.4,2.6),(x*1.5,6,3.4),(x*1.6,1.2,3.1),(x*1.4,.2,2.6)],.16,6)
    quader(0,papier,-.5,.5,7.35,7.75,1.5,1.62,.02);txt(schw,'VII',(0,7.55,1.48),.3)

arg=sys.argv[sys.argv.index('--')+1:];blend='blend' in arg;arg=[a for a in arg if a!='blend']
for TYP in(['westschott','pfleger','stuhl07'] if arg==['alle'] else arg):
    neu(TYP);B[TYP]();bpy.context.view_layer.update();print('==',TYP)
    if blend:bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=str(R0/(TYP+'.blend')),compress=True)
    root=R0;exec(EXPORT,globals())
