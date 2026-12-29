"""Unterstadt (us_): Kojen, Kapselwand, Rohre, Brunnen. y 0 ist der Boden, vorn ist -z. Aufgestellt in spiel/unterstadt.js."""
import sys
from pathlib import Path
_o=(Path(__file__).resolve().parent/'orte.py').read_text(encoding='utf8')
exec(compile(_o[:_o.index("# ================================================================ Gl")],str(Path(__file__).resolve()),'exec'))
FARBEN.update({'br1':('Holz.weiss1','b9b6a6'),'br2':('Holz.weiss2','a5a394'),'br3':('Holz.weiss3','8b897c'),'br4':('Holz.blank','6b5c48'),'sch1':('Holz.schindel1','3a4240'),'sch2':('Holz.schindel2','2d3534'),'sch3':('Holz.schindel3','4a504a'),
 'putz':('Beton.putz','b7b8aa'),'putz2':('Beton.putz2','9fa397'),'mint':('Lack.mint','6f9c92'),'mint2':('Lack.mint2','58837b'),'weissk':('Lack.klinik','c3c9c4'),'laken':('Stoff.laken','c9c8bb'),'decke':('Stoff.decke','5f7f86'),
 'haut':('Stoff.haut','a87f68'),'stein1':('Beton.stein1','6f736c'),'stein2':('Beton.stein2','565b57'),'moos':('Beton.moos','4c5a35'),'erde':('Beton.erde','3d2e20'),'erde2':('Beton.erde2','4c3a28'),'rinde':('Holz.rinde','4d463c'),'rinde2':('Holz.rinde2','5d5548'),
 'band':('Kunststoff.band','2a1a12'),'rotst':('Stoff.rot','7f2b22'),'crst':('Stoff.creme','c7b48a'),'brot':('Papier.brot','9a6a35'),'wachs':('Papier.wachs','d9cfae'),'gruenst':('Stoff.gruen','56683c'),'foto':('Papier.foto','8b8574'),'bernst':('Glut.bernstein','ffa040'),'eisb':('Glut.eis','7fd0ff')})

def koje(voll):
    # Umhüllt Lager 3 breit, 5 lang, 3 hoch, Rückwand und Plane. Offen nach -x und +x
    random.seed(7);quader(0,nuss,-1.62,1.62,0,2.6,-2.6,2.6,.04)
    for z in(-1.7,0,1.7):
        for s in(-1,1):quader(0,br4,s*1.64-.05,s*1.64+.05,.4,2.2,z-.75,z+.75,.02);quader(0,ku,s*1.72-.04,s*1.72+.04,1.2,1.4,z-.25,z+.25,0)
    kissen(laken,-1.6,1.6,2.6,3.2,-2.6,2.6,.15);quader(0,nuss2,-.58,.58,3.0,6.02,-2.62,2.62,.03)
    for i in range(5):
        z=-1.9+i*.95;quader(0,random.choice([papier,foto,crst]),-.66,.66,3.9+i%2*.7,4.8+i%2*.6,z-.32,z+.32,0)
    for s in(-1,1):
        kissen(crst,s*1.12-.42,s*1.12+.42,3.15,3.6,-2.5,-1.6,.12)
        if voll:
            huelle(0,decke if s<0 else wein,[[(s*1.1+.5*cos(a),3.2+h*max(0,sin(a)),z) for a in[pi*k/8 for k in range(9)]] for z,h in((-1.6,.35),(-1.0,.75),(.3,.6),(1.4,.42),(2.3,.5),(2.5,.1))]);dreh(haut,s*1.12,-2.0,[(3.5,.1),(3.65,.32),(3.95,.36),(4.15,.1)],10)
        else:huelle(0,decke if s<0 else wein,[[(s*1.1+.48*cos(a),3.2+h*max(0,sin(a)),z) for a in[pi*k/6 for k in range(7)]] for z,h in((1.0,.1),(1.5,.5),(2.4,.35))])
    huelle(0,gruenst,[[(x,7.1+.25*cos(x*.6)-(.5 if abs(x)>2.6 else 0),z) for x in(-2.9,-1.4,0,1.4,2.9)]+[(x,5.95-(.35 if abs(x)>2.6 else 0),z) for x in(2.9,1.4,0,-1.4,-2.9)] for z in(-2.8,-1,1,2.8)])
    for z in(-2.7,2.7):
        for x in(-2.6,2.6):stab(0,ku,(x,0,z),(x,6.3,z),.1,None,6)
@bau
def us_koje():koje(True)
@bau
def us_kojeleer():koje(False)
def kapselreihe(auf):
    # Eine Kapsel, 2,8 breit, 8 hoch, 3 tief, senkrecht an der Wand
    quader(0,gr,-1.38,1.38,0,8.1,-1.55,1.55,.12);quader(0,dk,-1.3,1.3,0,.7,-1.85,-1.5,.05)
    P=[(1.02*cos(2*pi*k/20),4.3+2.7*sin(2*pi*k/20)) for k in range(20)]
    huelle(0,schw if auf else glasw,[[(x,y,z) for x,y in P] for z in(-1.62,-1.58)],False);rohr(0,weissk,[(x,y,-1.65) for x,y in P+[P[0]]],.14,6)
    if auf:huelle(0,glasw,[[(-1.05-q*.1,4.3+(y-4.3),-1.7-(x+1.02)*.9) for x,y in P] for q in(0,1)],False);quader(0,laken,-.5,.4,1.7,1.9,-1.75,-1.6,.02)
    else:
        huelle(0,haut,[[(.36*cos(2*pi*k/12),5.7+.45*sin(2*pi*k/12),z) for k in range(12)] for z in(-1.68,-1.63)],False);huelle(0,decke,[[(-.62,2.2,z),(.62,2.2,z),(.7,4.9,z),(0,5.2,z),(-.7,4.9,z)] for z in(-1.67,-1.63)],False)
    quader(0,gruen if auf else eisb,-.5,.5,7.35,7.6,-1.62,-1.54,0);quader(0,papier,-.45,.45,.85,1.35,-1.62,-1.54,0);txt(schw,'KEIN NAME',(0,1.1,-1.65),.17)
    rohr(0,gum,[(.9,8.0,-.4),(1.0,9.6,-.3),(.5,11.8,.2)],.16,6)
@bau
def us_kapsel():kapselreihe(False)
@bau
def us_kapselauf():kapselreihe(True)
@bau
def us_rohre():
    # Rohrbündel unter der Decke, 35 lang in z, hängt bei y 12
    for x,y,r,m in((-1.0,11.6,.55,ku),(.35,11.8,.4,mint2),(1.2,11.5,.25,ku)):stab(0,m,(x,y,-17.4),(x,y,17.4),r,None,12)
    for i in range(9):
        z=-16+i*4;stab(0,dk,(-1,11.6,z-.2),(-1,11.6,z+.2),.72,None,12);quader(0,dk,-1.8,1.7,12.3,12.6,z-.15,z+.15,0)
        for x in(-1.75,1.65):stab(0,dk,(x,11,z),(x,12.6,z),.07,None,5)
    for z in(-9,5):rohr(0,ku,[(1.2,11.5,z),(1.2,10.6,z),(1.2,10.2,z)],.18,7);reif(0,rotst,(1.2,10.4,z-.4),.5,.5,.08,'z',16,5)
@bau
def us_brunnen():
    # Achteckiges Becken 5 breit mit Pumpe
    P=lambda r,y:[(r*cos(pi/8+k*pi/4),y,r*sin(pi/8+k*pi/4)) for k in range(8)]
    huelle(0,stein1,[P(2.75,0),P(2.75,1.7),P(2.95,1.7),P(2.95,2.15),P(2.2,2.15),P(2.2,2.02)],False);stab(0,dk,(0,1.9,0),(0,5.4,0),.32,.26,10)
    rohr(0,ku,[(0,5.0,0),(0,5.3,-.6),(0,5.2,-1.2),(0,4.7,-1.35)],.17,7);rohr(0,dk,[(0,5.4,0),(.2,5.9,.8),(.2,5.2,1.9)],.1,6);dreh(gold,0,0,[(5.4,.34),(5.6,.38),(5.9,.1)],10)
    for a in(.6,2.4,4.0):dreh(ku,2.55*cos(a),2.55*sin(a),[(2.15,.2),(2.6,.26),(2.62,.2)],9)
@bau
def us_tor():
    # Eingang am Bahnhof, 12 breit. Die Voxelpfosten bei x -5,5 und 7,5 stecken in der Verkleidung, frei sind x -5 bis 5
    for s in(-1,1):
        x=7.4 if s>0 else -5.7;quader(0,gr,x-.95,x+.95,0,1.4,-1.0,1.0,.1);quader(0,dk,x-.7,x+.7,1.4,8.8,-.72,.72,.08)
        for y in(2.2,4.4,6.6):quader(0,ku,x-.78,x+.78,y,y+.2,-.8,.8,0)
        stab(0,dk,(x,8,-.7),(x-s*.4,8.2,-2.2),.09,None,6);dreh(bernst,x-s*.4,-2.2,[(7.2,.1),(7.3,.34),(7.8,.34),(8.0,.12)],10);dreh(dk,x-s*.4,-2.2,[(8.0,.5),(8.25,.12)],10)
        rohr(0,gum,[(x-s*.75,1,-.76),(x-s*.8,5,-.8),(x-s*.7,8.6,-.6)],.09,6)
    huelle(0,gruenst,[[(x,12.1,-3.0),(x,13.1,.0),(x,12.1,3.0),(x,11.85,3.0),(x,12.8,0),(x,11.85,-3.0)] for x in(-7.4,9.1)])
    for x in(-7,-3,1,5,8.7):
        for s in(-1,1):stab(0,dk,(x,12.75,0),(x,11.9,s*2.9),.1,None,5)
    for s in(-1,1):x=7.4 if s>0 else -5.7;stab(0,dk,(x,8.6,0),(x,12.8,0),.22,None,8);stab(0,ku,(x,10,0),(x+s*1.1,11.95,-2.6),.1,None,6)
    for i in range(6):quader(0,[papier,foto,crst][i%3],-6.32+(i%2)*.65,-5.8+(i%2)*.65,2.6+i//2*1.0,3.4+i//2*1.0,-.86,-.8,0)
@bau
def us_treppe():
    # Handläufe, Lampen und Kabel über der Treppe. z 0 ist die oberste Stufe, 19 lang, fällt um 19
    for s in(-1,1):
        x=s*6;P=[(x,4.4,-4.5),(x,4.4,0),(x,-14.6,19),(x,-14.6,20)];rohr(0,ku,P,.17,7);rohr(0,dk,[(x,y-.75,z) for x,y,z in P],.09,6)
        for z in(-4,-.5,3,6.5,10,13.5,17):y=3.0-max(0,z);stab(0,dk,(x,y,z),(x,y+1.4,z),.1,None,6)
        rohr(0,gum,[(s*5.42,1.9,-4),(s*5.42,1.9,0),(s*5.42,-17,18.9)],.08,5)
        for z in(1.5,7.5,13.5):
            y=1.5-z;quader(0,dk,s*5.35-.16,s*5.35+.16,y-.1,y+.9,z-.4,z+.4,.04);quader(0,bernst,s*5.2-.14,s*5.2+.14,y+.08,y+.72,z-.27,z+.27,.03)
def ruecken(name,art):
    # Rückseite eines Pults, vorn -z. Vorher war hier eine glatte graue Fläche
    quader(0,dk,-1.12,1.12,.45,2.95,-.95,-.68,.06);quader(0,ku,-1.0,1.0,2.45,2.8,-1.0,-.94,0);txt(schw,name,(0,2.62,-1.03),.2)
    for x in(-.95,.95):
        for y in(.65,2.2):dreh(ku,x,-.98,[(y,.07),(y+.12,.07)],6)
    for i in range(5):quader(0,schw,-.7,.7,.7+i*.18,.78+i*.18,-.98,-.94,0)
    if art==0:
        rohr(0,ku,[(-.7,.1,-1.2),(-.7,3.4,-1.2),(0,3.8,-1.1),(.7,3.4,-1.2),(.7,.1,-1.2)],.16,8);reif(0,rotst,(0,3.8,-1.35),.45,.45,.08,'z',16,5);stab(0,ku,(0,3.8,-1.4),(0,3.8,-.6),.1,None,6)
    elif art==1:
        for x in(-.62,0,.62):quader(0,gr,x-.26,x+.26,3.2,4.9,-1.0,-.5,.04);quader(0,eisb,x-.16,x+.16,4.3,4.6,-1.04,-.98,0)
        rohr(0,gum,[(-.6,3.2,-.9),(-.9,2.0,-1.2),(-1.2,.1,-1.3)],.11,6)
    else:
        quader(0,gr,-1.0,1.0,3.15,5.1,-1.0,-.4,.05)
        for i in range(6):x=-.7+i%3*.7;y=3.45+i//3*.85;quader(0,schw,x-.2,x+.2,y,y+.55,-1.04,-.98,0);quader(0,[rotst,gruen][i%2],x-.07,x+.07,y+.2,y+.45,-1.16,-1.02,0)
        for k in range(4):rohr(0,[gum,ku][k%2],[(-.9+k*.6,3.2,-.9),(-.95+k*.6,1.6,-1.25-k*.04),(-1.2+k*.8,.08,-1.5)],.09,6)
@bau
def us_rwasser():ruecken('WASSER',0)
@bau
def us_rkapsel():ruecken('KAPSELN',1)
@bau
def us_rstrom():ruecken('VERTEILER',2)
arg=sys.argv[sys.argv.index('--')+1:];blend='blend' in arg;arg=[a for a in arg if a!='blend']
for TYP in(list(B) if arg==['alle'] else arg):
    neu(TYP);B[TYP]();bpy.context.view_layer.update();print('==',TYP)
    if blend:bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=str(R0/(TYP+'.blend')),compress=True)
    root=R0;exec(EXPORT,globals())
