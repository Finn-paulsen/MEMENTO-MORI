"""Die sechs Hauptpersonen aus Vesper und Eden Valley mit eigener Kleidung.
Aufruf: blender -b --factory-startup --python-exit-code 1 -P blender/vesper.py -- alle | zero hirte nela lotse lio archivar
Gesicht und Gelenke kommen aus bewohner.py. Schreibt blender/vp_<name>.blend und inhalt/js/vp_<name>-mesh.js."""
import sys
from pathlib import Path
B0=Path(__file__).resolve().parent
NUR_TEILE=True
exec(compile((B0/'bewohner.py').read_text(encoding='utf8'),str(B0/'bewohner.py'),'exec'))
base=B0
def farbe(m,code):m.diffuse_color=tuple((int(code[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
P={
 'zero':dict(f=1,haar='dfe3ea',haut='d9a98c',lippe='8e1236',rumpf='15141c',arm='15141c',hose='101016',schuh='0e0e11',lang=-2.6,hand='c79a80'),
 'hirte':dict(alt=1,bart=1,haar='b9b2a5',haut='bd8b6c',rumpf='b8a98a',arm='b8a98a',hose='5a4d3c',schuh='4a3524',lang=-3.3,hand='b98767'),
 'nela':dict(f=1,haar='5b2f1c',haut='c98f70',lippe='9c5046',rumpf='3f7470',arm='3f7470',hose='35424a',schuh='5c4634',lang=-1.5,hand='c08666'),
 'lotse':dict(bro=1,bart=1,haar='3a2c22',haut='b57c5c',rumpf='c98a1e',arm='c98a1e',hose='2d3a40',schuh='1d2022',lang=-1.9,hand='a87052'),
 'lio':dict(haar='241a16',haut='8d5b41',rumpf='3f5a3c',arm='3f5a3c',hose='4a4438',schuh='2c2a27',lang=-.7,hand='855439'),
 'archivar':dict(alt=1,glatze=1,haar='cfcfd6',haut='c9c2c4',rumpf='241a35',arm='241a35',hose='17131f',schuh='0f0d14',lang=-3.4,hand='c2babd')}
def person(n):
    p=P[n];w=bool(p.get('f'));alt=bool(p.get('alt'));bro=bool(p.get('bro'));anfang('vp_'+n)
    globals()['root']=B0
    kopf('vp_'+n,bro,w,alt,frisur=not p.get('glatze') and n!='lio',bart=bool(p.get('bart')))
    farbe(hair,p['haar']);farbe(face,p['haut']);farbe(ear,p['haut'])
    if p.get('lippe'):farbe(lip,p['lippe'])
    if p.get('glatze'):
        # Ohne Haarkappe: Haarteile der Kopfform auf Hautfarbe setzen
        for ob in list(groups[1].children):
            if ob.data.materials and ob.data.materials[0]==hair:bpy.data.objects.remove(ob)
    st=mat('Stoff.rumpf',p['rumpf']);sa=mat('Stoff.arm',p['arm']);ho=mat('Stoff.hose',p['hose']);le=mat('Leder.schuh',p['schuh']);ha=mat('Hand',p['hand']);so=mat('Gummi.sohle','151517')
    gold=mat('Messing.zier','c29a4a');sil=mat('Stahl.zier','9aa3aa')
    k=.93 if w else 1
    rings(0,ho,[(-.33,.61*k,.41),(-.19,.8*k,.485),(.45,.77*k,.493)])
    rings(0,st,[(.2,.84*k,.53),(.41,.86*k,.57),(.65,.75*k,.52),(.95,.73*k,.51),(1.2,.72*k,.51),(1.5,.76*k,.55),(1.87,.84*k,.6 if w else .585),(2.21,.93*k,.61),(2.54,1.0*k,.56),(2.7,1.04*k,.52),(2.8,.95*k,.49),(2.93,.7*k,.42),(3.055,.36,.30)],24)
    rings(0,face,[(2.88,.337,.31),(3.14,.27 if w else .287,.26),(3.55,.28,.28)])
    # Mantel oder Rock ab der Hüfte, vorn offen, hängt am Rumpf
    L=p['lang']
    if L<-1:
        weit=1.12 if n in('hirte','archivar') else 1.0
        mantel(0,st,[(.75,.80*k,.58),(.2,.90*k,.64),(L*.35,1.0*k*weit,.76*weit),(L*.7,1.1*k*weit,.86*weit),(L,1.18*k*weit,.94*weit)],-.215,.715,.07,40)
    for s,i in ((-1,2),(1,7)):
        glied(i,sa,[(-1.64,.18,.19),(-1.476,.25,.24),(-1.164,.27,.27),(-.59,.3,.3),(-.2,.33,.34),(-.02,.315,.325),(.1,.245,.255)])
        weitarm=1.5 if n in('archivar','hirte') else 1.12 if n=='lotse' else 1
        glied(i+1,sa,[(-1.293,.2*weitarm,.2*weitarm),(-1.1,.225*weitarm,.23*weitarm),(-.71,.255*(1+(weitarm-1)*.5),.25*(1+(weitarm-1)*.5)),(-.416,.25,.25),(-.215,.28,.28),(.106,.212,.211)])
        hm=mat('Leder.handschuh','241f1f') if n in('lotse','zero') else ha
        oval(hm,0,-1.436,0,.125*k,.224,.17,12,i+1)
        for q in range(4):oval(hm,-s*.026,-1.625+.03*abs(1-q),-.124+.079*q,.066,.158-.012*abs(1-q),.044,8,i+1)
        oval(hm,-s*.105,-1.466,-.14,.07,.131,.066,10,i+1)
        glied(i+2,ho,[(-1.931,.22,.215),(-1.715,.29,.31),(-1.404,.32,.325),(-.701,.36,.375),(-.224,.405,.415),(.13,.345,.375)])
        glied(i+3,ho,[(-1.39,.2,.23),(-1.16,.27,.27),(-.924,.28,.295),(-.417,.3,.32),(-.111,.3,.3),(.133,.23,.22)])
        rings(i+3,le,[(-1.672,.243,.254),(-1.36,.26,.265),(-1.1,.265,.285)])
        stiefel(i+4,le,so,le)
    globals()['aus_'+n](p,st,gold,sil,k)
    # Bleibt unter 65536 Punkten
    sichern('vp_'+n)
def aus_zero(p,st,gold,sil,k):
    pink=mat('Glut.pink','ff2f8e');cy=mat('Glut.cyan','28e4ff');sch=mat('Lack.zero','0c0b12');inn=mat('Stoff.futter','8c1240')
    # Hoher Kragen, innen rot, Leuchtkante
    mantel(0,st,[(2.62,.66,.5),(2.9,.6,.52,.02),(3.3,.6,.56,.05),(3.62,.7,.66,.08)],-.16,.66,.06,30)
    mantel(0,inn,[(2.75,.58,.45,.02),(3.3,.55,.51,.05),(3.58,.64,.6,.08)],-.15,.65,.03,30)
    r=[(.72*cos(2*pi*(-.16+.82*i/30)),3.64,.08+.68*sin(2*pi*(-.16+.82*i/30))) for i in range(31)];line(pink,r,.035,0)
    for s in(-1,1):
        line(pink,[(s*(.16+.05*j),2.75-j*.36,-.60-.03*sin(j)) for j in range(7)],.03,0)
        box(0,sch,s*.72,2.78,0,.62,.14,.86,.05,-s*.22)
        for j in range(3):box(0,sil,s*(.55+.14*j),2.87-.03*j,-.3,.05,.05,.12,.01)
    rings(0,sch,[(.5,.80,.56),(.72,.74,.545)],24);box(0,gold,0,.61,-.56,.34,.26,.06,.02)
    reif(0,gold,(0,3.02,0),.30,.29,.035,'y',24,6);oval(cy,0,3.0,-.31,.05,.07,.03,10,0)
    # Leuchtendes Visier über dem rechten Auge, Bügel zum Ohr
    huelle(1,mat('Rauchglas.visier','0d3c46'),[[(x,y,-.50-.03*cos(x*4)+z) for x,y in((.03,.67),(.33,.69),(.36,.83),(.05,.85))] for z in(-.05,-.025)],False)
    line(cy,[(.02,.86,-.555),(.18,.875,-.56),(.37,.845,-.5)],.014);line(sil,[(.36,.77,-.5),(.44,.76,-.3),(.45,.7,.0)],.022)
    for s in(-1,1):line(gold,[(s*.43,.52,-.0),(s*.45,.38,.01),(s*.44,.22,.0)],.022)
    # Strenger Pony, eine Seite lang
    for j in range(13):
        x=-.36+j*.058;line(hair,[(x*.6,1.42,-.18),(x,1.22,-.45),(x*1.08,.97-.10*(j/12),-.515)],.045)
    for j in range(6):line(hair,[(-.36,1.25,-.25+j*.09),(-.47,.8,-.28+j*.1),(-.45,.22-.02*j,-.27+j*.11),(-.38,-.05,-.24+j*.1)],.07)
def aus_hirte(p,st,gold,sil,k):
    wo=mat('Wolle.hell','d6c9ab');br=mat('Leder.riemen','4a3220');hz=mat('Holz.stab','6e4b2c');rt=mat('Wolle.rot','7b2a20')
    # Schultertuch und Kapuze im Nacken
    rings(0,wo,[(2.2,1.06,.70),(2.45,1.12,.69),(2.72,1.05,.62),(2.95,.74,.56),(3.12,.52,.47)],28);oval(wo,0,2.95,.48,.52,.34,.3,18,0)
    for j in range(16):a=2*pi*j/16;line(wo,[(1.06*cos(a),2.24,.7*sin(a)),(1.07*cos(a),1.98,.72*sin(a))],.045,0)
    line(rt,[(-.55,2.9,-.42),(-.5,2.1,-.70),(-.42,1.0,-.70),(-.40,.0,-.80)],.09,0);line(rt,[(.55,2.9,-.42),(.5,2.1,-.70),(.42,1.0,-.70),(.40,.0,-.80)],.09,0)
    rings(0,br,[(.5,.84,.6),(.66,.81,.585)],24);line(br,[(.3,.55,-.62),(.36,.0,-.72),(.32,-.5,-.78)],.05,0)
    # Sieben Schlüsselringe am Gürtel, einer je Familie, einer für ihn selbst
    for j in range(7):reif(0,sil,(-.62+.07*j,.36,-.63),.08,.12,.016,'z',12,5)
    # Hirtenstab in der rechten Hand, am Unterarm geführt
    b=8;stab(b,hz,(0,-4.4,-.12),(0,2.6,-.12),.075,.06,8);reif(b,hz,(-.36,2.6,-.12),.36,.42,.07,'z',22,6,0,.62)
def aus_nela(p,st,gold,sil,k):
    ws=mat('Leinen','d9d6ca');rt=mat('Kreuz','a32922');br=mat('Leder.tasche','6a452b')
    # Schürze mit Trägern, Ärmelbinde, Tasche, Dutt
    huelle(0,ws,[[(x*wd,y,-z-.012*abs(sin(x*9))) for x in(-1,-.6,0,.6,1)]+[(x*wd,y,-z+.06) for x in(1,.6,0,-.6,-1)] for y,wd,z in((2.35,.42,.655),(1.6,.48,.62),(.8,.56,.62),(.2,.66,.72),(-1.0,.74,.86),(-1.7,.78,.93))],False)
    for s in(-1,1):line(ws,[(s*.4,2.3,-.62),(s*.5,2.85,-.33),(s*.42,3.0,.1),(s*.25,2.5,.55),(s*.1,1.0,.55)],.05,0)
    rings(0,ws,[(.86,.72,.54),(1.02,.71,.54)],24)
    for q in((.36,.1),(.1,.36)):box(0,rt,0,1.85,-.665,q[0],q[1],.03,.01)
    rings(2,ws,[(-.72,.325,.33),(-.38,.345,.35)],18);box(2,rt,-.34,-.55,0,.03,.22,.07,0);box(2,rt,-.34,-.55,0,.03,.07,.22,0)
    box(0,br,.92,.1,-.05,.3,.75,.8,.08);line(br,[(.9,.45,-.1),(.4,1.8,-.63),(-.5,2.75,-.42),(-.6,2.7,.3)],.045,0)
    oval(hair,0,1.36,.42,.27,.24,.25,18);line(rt,[(-.44,1.12,-.28),(-.2,1.38,-.33),(.2,1.40,-.33),(.44,1.12,-.28)],.05)
def aus_lotse(p,st,gold,sil,k):
    dk=mat('Wolle.muetze','27343c');rf=mat('Reflex.band','d8dcc8');sw=mat('Kunststoff.funk','17191b');rt=mat('Glut.rot','ff3426')
    # Ölzeug mit Reflexband, Strickmütze, Funkgerät, Signalpfeife
    for y,wd,d in((1.05,.80,.56),(-1.2,1.13,.87)):mantel(0,rf,[(y,wd,d),(y+.2,wd-.01,d-.01)],-.215,.715,.03,40)
    rings(0,st,[(2.7,.62,.5),(2.95,.6,.53),(3.2,.55,.5),(3.25,.46,.42)],22)
    for j in range(5):box(0,sil,.10,.9+j*.42,-.63,.17,.07,.04,.015)
    for i in(3,8):rings(i,rf,[(-.95,.29,.29),(-.78,.295,.295)],16)
    rings(1,dk,[(.98,.49,.60,.05),(1.08,.515,.625,.05),(1.24,.505,.60,.06),(1.26,.46,.55,.06),(1.45,.40,.47,.07),(1.6,.24,.28,.08),(1.66,.05,.06,.08)],26)
    box(0,sw,-.62,2.1,-.66,.32,.62,.2,.04);line(sw,[(-.52,2.4,-.66),(-.5,3.1,-.62)],.03,0);oval(rt,-.7,2.28,-.775,.03,.03,.02,8,0)
    line(gold,[(-.3,2.85,-.46),(0,2.2,-.66),(.3,2.85,-.46)],.022,0);box(0,gold,0,2.13,-.68,.08,.2,.07,.02)
def aus_lio(p,st,gold,sil,k):
    fl=mat('Flicken','8a6a3a');fl2=mat('Flicken.b','56707a');sw=mat('Gummi.maske','1c1f21');li=mat('Glut.lampe','ffe3a8');gn=mat('Glut.gruen','4dffa0')
    # Kapuze aufgesetzt, vorn offen
    v=[];n1=26
    mantel(1,st,[(-.12,.52,.56,.08),(.25,.52,.62,.08),(.7,.545,.66,.08),(1.1,.53,.64,.09),(1.38,.42,.5,.11),(1.56,.2,.26,.13),(1.6,.03,.04,.13)],-.13,.63,.07,34)
    r=[(.57*cos(a)*.86,.66+.80*sin(a),-.34-.10*sin(a)) for a in[pi*(-.12+1.24*i/20) for i in range(21)]];line(st,r,.075)
    rings(0,st,[(2.65,.66,.54),(2.9,.64,.56,.04),(3.1,.55,.5,.05)],22);box(0,st,0,1.0,-.56,.95,.6,.13,.06)
    for x,y,a,m in((-.45,1.75,.2,fl),(.5,1.3,-.15,fl2),(.38,2.25,.1,fl)):box(0,m,x,y,-.605,.36,.32,.04,.01,a)
    box(9,fl2,0,-.95,-.36,.36,.42,.05,.02);box(4,fl,0,-1.2,-.34,.34,.36,.05,.02)
    # Stirnlampe und Atemmaske am Hals
    line(sw,[(-.47,1.12,-.2),(-.3,1.18,-.46),(0,1.2,-.53),(.3,1.18,-.46),(.47,1.12,-.2)],.045);stab(1,sw,(0,1.2,-.5),(0,1.2,-.68),.13,.15,14);oval(li,0,1.2,-.68,.11,.11,.03,12)
    oval(sw,0,2.78,-.6,.27,.23,.2,16,0)
    for s in(-1,1):stab(0,sw,(s*.18,2.72,-.66),(s*.34,2.64,-.82),.11,.12,12);oval(gn,s*.35,2.635,-.83,.05,.05,.02,8,0)
    # Wasserflasche und Rohrzange am Gürtel
    rings(0,sw,[(.38,.86,.58),(.52,.85,.575)],22);stab(0,fl2,(-.95,-.25,0),(-.95,.4,0),.16,.16,12);stab(0,sil,(.93,-.8,-.1),(.9,.4,-.1),.05,.05,8)
def aus_archivar(p,st,gold,sil,k):
    lila=mat('Glut.lila','a457ff');sb=mat('Seide','3a2c55');ws=mat('Papier.kragen','cfc9d6')
    # Sieben Lichtlinien auf der Robe, eine je beurkundetem Tod
    for j in range(7):
        x=-.54+j*.18;line(lila,[(x,2.45-abs(x)*.5,-.62+abs(x)*.12),(x*1.0,1.5,-.585+abs(x)*.10),(x*1.05,.6,-.60+abs(x)*.12)],.022,0)
    rings(0,sb,[(2.55,1.12,.66),(2.75,1.1,.62),(2.95,.8,.52),(3.05,.5,.42)],28);rings(0,ws,[(3.02,.42,.38),(3.3,.37,.35),(3.42,.40,.38)],24)
    for s in(-1,1):line(gold,[(s*1.0,2.72,-.25),(s*.6,2.35,-.62),(s*.12,2.1,-.68)],.03,0)
    reif(0,gold,(0,2.05,-.70),.14,.14,.03,'z',18,6);oval(lila,0,2.05,-.70,.07,.07,.03,10,0)
    rings(0,sb,[(.45,.84,.6),(.85,.78,.56)],26)
    # Drei Lesegläser übereinander vor dem linken Auge
    for q in range(3):reif(1,gold,(-.18,.755,-.53-q*.07),.11-.012*q,.11-.012*q,.014,'z',20,5)
    line(gold,[(-.29,.76,-.53),(-.42,.8,-.3),(-.43,.75,.05)],.018)
    # Feder im Ärmel und ein schweres Buch an der Kette
    line(ws,[(.05,-1.5,-.2),(.1,-1.2,-.5),(.12,-.6,-.75)],.05,8);box(0,mat('Leder.buch','42202c'),-.75,-.25,-.55,.6,.85,.22,.03);box(0,ws,-.75,-.25,-.55,.54,.8,.16,0);line(gold,[(-.75,.18,-.58),(-.7,.6,-.55)],.03,0)
a=sys.argv[sys.argv.index('--')+1:]
for n in(list(P) if a==['alle'] else a):person(n)
