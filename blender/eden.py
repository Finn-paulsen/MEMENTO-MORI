"""Eden Valley (ed_): Kapelle, Klinik, Friedhof, Markt und Dorfplatz. Maße in Spielvoxeln, y 0 ist der Boden, vorn ist -z.
Aufruf: blender -b --factory-startup --python-exit-code 1 -P blender/eden.py -- alle | ed_kapelle ed_baum ...
Werkzeuge und Farben kommen aus neon.py und orte.py. Aufgestellt wird alles in spiel/eden-ort.js."""
import sys
from pathlib import Path
_o=(Path(__file__).resolve().parent/'orte.py').read_text(encoding='utf8')
exec(compile(_o[:_o.index("# ================================================================ Gl")],str(Path(__file__).resolve()),'exec'))
FARBEN.update({'br1':('Holz.weiss1','b9b6a6'),'br2':('Holz.weiss2','a5a394'),'br3':('Holz.weiss3','8b897c'),'br4':('Holz.blank','6b5c48'),'sch1':('Holz.schindel1','3a4240'),'sch2':('Holz.schindel2','2d3534'),'sch3':('Holz.schindel3','4a504a'),
 'putz':('Beton.putz','b7b8aa'),'putz2':('Beton.putz2','9fa397'),'mint':('Lack.mint','6f9c92'),'mint2':('Lack.mint2','58837b'),'weissk':('Lack.klinik','c3c9c4'),'laken':('Stoff.laken','c9c8bb'),'decke':('Stoff.decke','5f7f86'),
 'haut':('Stoff.haut','a87f68'),'stein1':('Beton.stein1','6f736c'),'stein2':('Beton.stein2','565b57'),'moos':('Beton.moos','4c5a35'),'erde':('Beton.erde','3d2e20'),'erde2':('Beton.erde2','4c3a28'),'rinde':('Holz.rinde','4d463c'),'rinde2':('Holz.rinde2','5d5548'),
 'band':('Kunststoff.band','2a1a12'),'rotst':('Stoff.rot','7f2b22'),'crst':('Stoff.creme','c7b48a'),'brot':('Papier.brot','9a6a35'),'wachs':('Papier.wachs','d9cfae'),'gruenst':('Stoff.gruen','56683c'),'foto':('Papier.foto','8b8574'),'bernst':('Glut.bernstein','ffa040'),'eisb':('Glut.eis','7fd0ff')})
def bretter(ms,ax,fest,s,a0,a1,y0,y1,loecher=(),h=.82,dick=.16):
    # Stülpschalung. ax 'z': Wand bei z=fest, läuft in x. ax 'x': Wand bei x=fest, läuft in z. s zeigt nach außen
    y=y0
    while y<y1-.05:
        o=min(y+h,y1);T=[(a0,a1)]
        for l0,l1,u0,u1 in loecher:
            if u0<o-.02 and u1>y+.02:T=[q for p in T for q in((p[0],min(p[1],l0)),(max(p[0],l1),p[1])) if q[1]-q[0]>.05]
        for p,q in T:
            k=p
            while k<q-.01:
                e=min(q,k+random.uniform(3.5,8));e=q if q-e<1.2 else e
                if random.random()>.012:
                    u,i=fest+s*(dick+.1),fest+s*.02;P=[(i,y),(u,y-.05),(fest+s*dick*.55,o+.03),(i,o+.03)]
                    huelle(0,random.choice(ms),[[(e_,b,a) if ax=='z' else (a,b,e_) for a,b in P] for e_ in(k+.015,e-.015)],False)
                k=e
        y+=h
def dach(ms,xr,z0,z1,yf,stufen=9,dick=.24):
    # Satteldach aus Schindelreihen, yf(x) ist die Unterkante
    for s in(-1,1):
        for i in range(stufen):
            a,b=xr*(1-i/stufen),xr*(1-(i+1)/stufen);z=z0
            while z<z1-.01:
                e=min(z1,z+random.uniform(1.3,2.4));e=z1 if z1-e<.7 else e;d=random.uniform(0,.1);a_=a+random.uniform(0,.16)
                P=[(s*a_,yf(a_)+.02),(s*a_,yf(a_)+dick+.12+d),(s*max(0,b-.1),yf(max(0,b-.1))+dick*.6+d*.5),(s*max(0,b-.1),yf(max(0,b-.1))+.02)]
                huelle(0,random.choice(ms),[[(x,y,q) for x,y in P] for q in(z+.02,e-.02)],False);z=e
def spitzfenster(z,x,y0,w,h,ax='z',s=-1,glas=None):
    # Rahmen mit Spitzbogen vor einer Glasfläche
    g=glas or glasb;P=[(-w,0),(w,0),(w,h*.62),(w*.72,h*.82),(0,h),(-w*.72,h*.82),(-w,h*.62)]
    q=lambda a,b,t:(x+a,y0+b,z+s*t) if ax=='z' else (x+s*t,y0+b,z+a)
    huelle(0,g,[[q(a,b,t) for a,b in P] for t in(.0,.1)],False)
    for i in range(7):stab(0,br1,q(*P[i],.2),q(*P[(i+1)%7],.2),.17,None,6)
    stab(0,br1,q(0,0,.16),q(0,h,.16),.09,None,5)
    for v in(.3,.62):stab(0,br1,q(-w,h*v,.16),q(w,h*v,.16),.08,None,5)
    quader(0,br3,*((x-w-.35,x+w+.35,y0-.3,y0-.02,min(z,z+s*.55),max(z,z+s*.55)) if ax=='z' else (min(x,x+s*.55),max(x,x+s*.55),y0-.3,y0-.02,z-w-.35,z+w+.35)),.04)
def ringzeichen(x,y,z,r,birnen=True,m=None):
    # Das Zeichen des Hirten: ein leerer Ring mit sieben Lampen
    reif(0,m or gold,(x,y,z),r,r,.13,'z',40,7)
    if birnen:
        for i in range(7):
            a=pi/2+2*pi*i/7;stab(0,bernst,(x+r*cos(a),y+r*sin(a),z-.34),(x+r*cos(a),y+r*sin(a),z+.34),.2,None,8)
def kerze(x,y,z,h=.6,an=True):
    stab(0,wachs,(x,y,z),(x,y+h,z),.13,.11,8)
    if an:stab(0,bernst,(x,y+h,z),(x,y+h+.3,z),.075,.01,6)
# ================================================================ Kapelle
@bau
def ed_kapelle():
    random.seed(3);W=[br1,br1,br2,br2,br3];yf=lambda x:13.15+(11.5-abs(x))/2
    tuer=(-3.5,3.5,-1,9.05);F=[(-9.2,-4.8,2.9,8.1),(4.8,9.2,2.9,8.1)]
    bretter(W,'z',-8,-1,-10.6,10.6,.35,12,[tuer]+F);bretter(W,'z',8,1,-10.6,10.6,.35,12)
    for s in(-1,1):
        bretter(W,'x',s*10.5,s,-8.1,8.1,.35,12,[(-3.6,3.6,2.9,8.1)])
        quader(0,stein2,min(s*10.45,s*10.95),max(s*10.45,s*10.95),-1.5,.4,-8.5,8.5,.05)
        for z in(-8.15,8.15):quader(0,br1,s*10.65-.32,s*10.65+.32,.3,12.2,z-.32,z+.32,.04)
        for z in(-1.8,1.8):spitzfenster(z,s*10.5,3,1.55,4.9,'x',s)
    for s in(-1,1):spitzfenster(-8,s*7,3,1.75,4.9)
    quader(0,stein2,-10.9,-3.5,-1.5,.4,-8.5,-8.0,.05);quader(0,stein2,3.5,10.9,-1.5,.4,-8.5,-8.0,.05);quader(0,stein2,-10.9,10.9,-1.5,.4,8,8.5,.05)
    # Giebel vorn und hinten, vorn der leere Ring
    for z,s in((-10.05,-1),(9.05,1)):
        y=12.0
        while y<18.4:
            w=min(11.6,2*(18.9-y)-.3)
            if w>.3:quader(0,random.choice(W),-w,w,y,y+.78,z+min(0,s*.2),z+max(0,s*.2),0)
            y+=.82
        for q in(-1,1):stab(0,br1,(q*12.5,yf(12.5)-.1,z+s*.3),(0,yf(0)-.1,z+s*.3),.3,None,6)
    ringzeichen(0,15.3,-10.6,1.75)
    dach([sch1,sch1,sch2,sch2,sch3],12.6,-10.6,9.6,yf,10);stab(0,sch2,(0,yf(0)+.3,-10.7),(0,yf(0)+.3,9.7),.26,None,6)
    # Portal mit zwei offenen Flügeln
    for s in(-1,1):
        quader(0,br1,s*3.75-.28,s*3.75+.28,0,9.3,-8.5,-7.7,.05)
        a=1.95 if s<0 else 1.2
        for k in range(4):
            d0,d1=k*.8,k*.8+.76;C,S_=cos(a),sin(a);P=[(s*3.5-s*d*C,-8.4-d*S_) for d in(d0,d1)]
            huelle(0,[rotst,wein][k%2],[[(P[0][0],y,P[0][1]),(P[1][0],y,P[1][1]),(P[1][0]+.02,y,P[1][1]+.24),(P[0][0]+.02,y,P[0][1]+.24)] for y in(.15,8.7)],False)
    quader(0,br1,-4.3,4.3,9.1,9.9,-8.7,-7.7,.06);txt(schw,'KOMM · GIB · SCHLAF',(0,9.5,-8.74),.52)
    for i,y in enumerate((.32,.0)):quader(0,stein1,-4.4-i*.4,4.4+i*.4,-1.2,y-.02,-10.0-i*.9,-8.0,.05)
    for s in(-1,1):
        rohr(0,dk,[(s*4.5,7.8,-8.2),(s*4.7,8.2,-9.0),(s*4.6,7.7,-9.3)],.07,5);dreh(bernst,s*4.6,-9.3,[(6.8,.18),(7.0,.32),(7.5,.3),(7.6,.1)],10);dreh(dk,s*4.6,-9.3,[(7.55,.42),(7.75,.12)],10)
    # Turm sitzt über dem Eingang
    z=-5.5;bretter(W,'z',z-2.75,-1,-2.9,2.9,15.5,26.5);bretter(W,'z',z+2.75,1,-2.9,2.9,15.5,26.5)
    for s in(-1,1):bretter(W,'x',s*2.75,s,z-2.9,z+2.9,15.5,26.5)
    for sx in(-1,1):
        for sz in(-1,1):quader(0,br1,sx*2.95-.24,sx*2.95+.24,15.3,33.2,z+sz*2.95-.24,z+sz*2.95+.24,.04)
    quader(0,br1,-3.5,3.5,26.4,27.0,z-3.5,z+3.5,.06);quader(0,br3,-3.6,3.6,33.0,33.7,z-3.6,z+3.6,.06)
    for q in range(9):
        y=27.2+q*.66
        for s in(-1,1):
            quader(0,br4,-2.6,2.6,y,y+.14,z+s*3.0-.35,z+s*3.0+.35,0);quader(0,br4,s*3.0-.35,s*3.0+.35,y,y+.14,z-2.6,z+2.6,0)
    ringzeichen(0,29.9,z-3.55,1.7,False,ku)
    for k in range(9):
        a,b=33.7+k*1.7,33.7+(k+1)*1.7;f=lambda y:3.75*(1-(y-33.7)/15.8)
        for s in(-1,1):
            for m,P in((random.choice([sch1,sch2]),[(-1,s),(1,s)]),(random.choice([sch1,sch3]),[(s,-1),(s,1)])):
                huelle(0,m,[[(P[0][0]*r,y,z+P[0][1]*r),(P[1][0]*r,y,z+P[1][1]*r),(P[1][0]*(r-.2),y,z+P[1][1]*(r-.2)),(P[0][0]*(r-.2),y,z+P[0][1]*(r-.2))] for y,r in((a,f(a)+.14),(b+.05,max(.21,f(b))))],False)
    stab(0,dk,(0,48.5,z),(0,51.5,z),.14,.1,8);ringzeichen(0,53.4,z,1.9)
@bau
def ed_altar():
    # 5 breit, 3 hoch: Tuch, Bandgerät, sieben Schalen
    quader(0,br4,-2.7,2.7,0,3.02,-1.15,1.15,.06);quader(0,laken,-2.95,2.95,3.02,3.14,-1.35,1.3,.02)
    huelle(0,laken,[[(-2.9+5.8*i/24,y,-1.3-(.07+.05*sin(i*1.7))*(3.1-y)*.6) for i in range(25)]+[(2.9,y,-1.18),(-2.9,y,-1.18)] for y in(1.5,3.1)],False);ringzeichen(0,2.35,-1.5,.42,False)
    quader(0,gr,-1.25,1.25,3.14,3.75,-.6,.85,.08);quader(0,dk,-1.15,1.15,3.75,5.6,.25,.85,.08)
    for s in(-1,1):
        stab(0,hell,(s*.56,4.85,.24),(s*.56,4.85,.12),.5,None,18);stab(0,band,(s*.56,4.85,.2),(s*.56,4.85,.1),.38,None,16)
        for k in range(3):a=k*2*pi/3+s;stab(0,dk,(s*.56,4.85,.08),(s*.56+.42*cos(a),4.85+.42*sin(a),.08),.05,None,5)
    stab(0,rot,(.9,3.95,.22),(.9,3.95,.12),.09,None,8);quader(0,bernst,-.9,-.3,3.88,4.1,.18,.26,0)
    rohr(0,gum,[(-1.1,3.5,0),(-1.8,3.3,-.3),(-2.2,3.5,-.6)],.06,5)
    for i in range(7):
        x=-2.5+i*.83;z=-.85;dreh(gold,x,z,[(3.14,.1),(3.3,.1),(3.42,.3),(3.55,.34)],10);dreh(bernst if i else glasd,x,z,[(3.45,.26),(3.52,.28),(3.54,.02)],10)
    for x,h in((-2.4,.9),(-2.05,.6),(2.3,1.1),(1.9,.7)):kerze(x,3.14,.6,h)
@bau
def ed_bank():
    for x in(-2.15,2.15):huelle(0,br4,[[(q,0,-1),(q,0,1),(q,3.9,1.2),(q,4.1,.9),(q,1.9,.6),(q,1.9,-1)] for q in(x-.14,x+.14)],False)
    quader(0,nuss2,-2.2,2.2,1.78,2.02,-1.05,.7,.05)
    for y in(2.35,3.05,3.65):quader(0,nuss2,-2.2,2.2,y,y+.5,.72+(y-2)*.12,.9+(y-2)*.12,.03)
    quader(0,wein,-1.2,-.4,2.02,2.2,-.7,-.1,.04);quader(0,papier,.7,1.2,2.02,2.12,-.6,0,.02)
@bau
def ed_archiv():
    # Regal mit Bandschachteln, jede trägt einen Namen. Die leeren Plätze sind die verkauften
    random.seed(8);quader(0,nuss,-2.6,2.6,0,10.2,.55,.75,0)
    for x in(-2.6,-.05,2.5):quader(0,nuss,x-.02,x+.12,0,10.2,-.65,.7,0)
    for k in range(9):
        y=.15+k*1.13;quader(0,nuss2,-2.6,2.6,y-.1,y+.02,-.68,.7,0)
        for h in(-1,1):
            x=-2.4 if h<0 else .15
            while x<(-.2 if h<0 else 2.3):
                w=random.uniform(.14,.26)
                if random.random()>.16 and k<8:
                    t=random.uniform(.6,.92);quader(0,random.choice([foto,papier,crst,mint2,wein,dk,crst]),x,x+w,y+.02,y+t,-.55+random.random()*.12,.45,0)
                    if random.random()<.12:quader(0,bernst,x+.03,x+w-.03,y+.12,y+.22,-.6,-.5,0)
                x+=w+.02
# ================================================================ Klinik
@bau
def ed_klinik():
    random.seed(5);F=[(-9.2,-4.8,2.9,8.1),(4.8,9.2,2.9,8.1)];tuer=(-3.5,3.5,-1,9.05)
    def wand(ax,fest,s,a0,a1,L):
        def teil(m,l0,l1,y0,y1,d,r=0):
            for p,q in [(l0,l1)]:
                S=[(p,q)]
                for u,v,b0,b1 in L:
                    if b0<y1-.02 and b1>y0+.02:S=[t for w in S for t in((w[0],min(w[1],u)),(max(w[0],v),w[1])) if t[1]-t[0]>.05]
                for u,v in S:
                    a,b=sorted((fest+s*.02,fest+s*d));quader(0,m,*((u,v,y0,y1,a,b) if ax=='z' else (a,b,y0,y1,u,v)),r)
        for j in range(5):
            x=a0
            while x<a1-.01:
                e=min(a1,x+1.02);teil(random.choice([mint,mint,mint2,weissk] if j<4 else [weissk]),x+.03,e-.03,.1+j*.56,.1+j*.56+.52,.2);x=e
        for y0,y1 in((2.95,5.2),(5.2,8.1),(8.1,11.9)):
            x=a0
            while x<a1-.01:e=min(a1,x+random.uniform(3,6));e=a1 if a1-e<1 else e;teil(random.choice([putz,putz,putz2]),x,e,y0,y1,random.uniform(.13,.18));x=e
    wand('z',-8,-1,-10.6,10.6,F+[tuer]);wand('z',8,1,-10.6,10.6,[])
    for s in(-1,1):
        wand('x',s*10.5,s,-8.1,8.1,[(-3.6,3.6,2.9,8.1)])
        for z0,z1 in((-3.6,-.1),(.1,3.6)):
            quader(0,weissk,min(s*10.5,s*10.85),max(s*10.5,s*10.85),2.8,3.05,z0,z1,.02);quader(0,weissk,min(s*10.5,s*10.8),max(s*10.5,s*10.8),7.9,8.2,z0,z1,.02)
            for z in(z0,z1):quader(0,weissk,min(s*10.5,s*10.8),max(s*10.5,s*10.8),2.9,8.1,z-.1,z+.1,.02)
            quader(0,laken,min(s*10.52,s*10.62),max(s*10.52,s*10.62),5.0,7.9,z0+.2,z1-.2,0)
        x=s*7
        for a in(-2.2,0,2.2):quader(0,weissk,x+a-.12,x+a+.12,2.9,8.1,-8.32,-8.0,.02)
        for y in(2.9,5.6,8.0):quader(0,weissk,x-2.3,x+2.3,y-.1,y+.12,-8.32,-8.0,.02)
        quader(0,laken,x-2,x-.2,5.7,7.9,-8.12,-8.02,0);quader(0,weissk,x-2.6,x+2.6,2.6,2.8,-8.7,-8,.04)
        quader(0,weissk,s*3.7-.2,s*3.7+.2,0,9.2,-8.4,-7.8,.03)
    # Flachdach mit Attika, Lüfter, Kreuzlampe
    quader(0,putz2,-12.05,12.05,11.85,11.98,-9.6,10.05,0)
    for a,b,c,d in((-12.1,12.1,-9.75,-9.4),(-12.1,12.1,9.95,10.3),(-12.1,-11.75,-9.7,10.2),(11.75,12.1,-9.7,10.2)):quader(0,putz,a,b,11.8,14.0,c,d,.05);quader(0,mint2,a-.08,b+.08,13.95,14.15,c-.08,d+.08,.02)
    quader(0,teer if 'teer' in globals() else gum,-11.8,11.8,13.02,13.12,-9.4,10,0)
    dreh(hell,-6,4,[(13.1,.9),(14.6,.9),(14.8,1.3),(15.3,1.2),(15.6,.2)],14);dreh(gr,5,5,[(13.1,1.6),(16.2,1.6),(16.5,1.2),(16.6,.1)],18)
    for a in range(3):stab(0,dk,(5+1.8*cos(a*2.1),13.1,5+1.8*sin(a*2.1)),(5+1.5*cos(a*2.1),15,5+1.5*sin(a*2.1)),.1,None,5)
    quader(0,schw,7.0,10.2,14.4,17.6,-9.65,-9.35,.08)
    for a,b,c,d in((7.3,9.9,15.55,16.45),(8.15,9.05,14.7,17.3)):quader(0,gruen,a,b,c,d,-9.78,-9.62,0);quader(0,gruen,a,b,c,d,-9.38,-9.22,0)
    for x in(7.6,9.6):stab(0,dk,(x,13,-9.5),(x,14.5,-9.5),.1,None,6)
    # Vordach mit Wellblech, schlanke Säulen, Bank und Rollstuhl darunter
    n=66
    huelle(0,blech if 'blech' in globals() else gr,[[(-10.9+21.8*i/n,10.12+(.12 if i%2 else 0)-(z+12.4)*-.02,z) for i in range(n+1)]+[(10.9,10.03,z),(-10.9,10.03,z)] for z in(-12.5,-8)],False)
    quader(0,weissk,-10.9,10.9,8.75,9.0,-12.4,-8,0);quader(0,mint,-10.95,10.95,8.8,10.15,-12.55,-12.05,.05)
    for x in(-10.9,10.9):quader(0,mint,x-.15,x+.15,8.8,10.15,-12.5,-8,.04)
    for x in(-8,8):quader(0,weissk,x-.62,x+.62,0,9,-11.12,-9.88,.1);quader(0,mint2,x-.75,x+.75,0,1.1,-11.25,-9.75,.05)
    txt(schw,'EDEN',(0,9.48,-12.6),.8)
    stab(0,natr if 'natr' in globals() else warm,(-1.6,8.6,-10.2),(1.6,8.6,-10.2),.14,None,6)
@bau
def ed_bett():
    # Krankenbett 3,4 breit, Kopf bei -z. Haube mit Bandkabeln
    bettrahmen();kopf_z=-3.1
    huelle(0,decke,[[(-1.62,3.0,z),(-1.6,3.35,z),(-.85*b,3.3+h,z),(0,3.42+h*1.12,z),(.85*b,3.3+h,z),(1.6,3.35,z),(1.62,3.0,z)] for z,b,h in((-1.9,1.1,.55),(-.6,1.05,.75),(.8,.9,.5),(2.4,.7,.48),(3.3,.62,.8),(3.8,.6,.55))])
    quader(0,laken,-1.6,1.6,3.3,3.95,-2.25,-1.85,.12)
    dreh(haut,0,-2.95,[(3.55,.1),(3.7,.45),(4.05,.58),(4.4,.48),(4.6,.12)],14);stab(0,haut,(0,3.7,-2.6),(0,3.75,-2.0),.26,None,8)
    for s in(-1,1):rohr(0,haut,[(s*1.0,3.9,-1.5),(s*1.35,3.95,-.4),(s*1.2,3.95,.5)],.2,7)
    reif(0,gr,(0,4.15,-3.0),.66,.66,.12,'y',18,6)
    for k in range(5):a=pi*k/4;p=(.62*cos(a),4.2,-3.0-.55*sin(a));stab(0,ku,p,(p[0]*1.15,4.35,p[2]*1.02),.08,None,6);rohr(0,band,[p,(p[0]*1.4,5.6,-3.6),(p[0]*.6,7.6,-3.7),(0,9.5,-2.8)],.045,4)
    quader(0,schw,-.5,.5,4.05,4.35,-2.45,-2.3,.04)
def bettrahmen():
    kissen(laken,-1.6,1.6,2.5,3.2,-4.0,4.0,.12);quader(0,weissk,-1.65,1.65,.9,2.55,-4.05,4.05,.06);kissen(laken,-1.2,1.2,3.15,3.6,-3.9,-2.5,.15)
    for z in(-4.2,4.2):
        for x in(-1.6,1.6):stab(0,hell,(x,0,z),(x,4.9 if z<0 else 4.1,z),.1,None,7)
        for y in(3.3,4.0)+((4.8,) if z<0 else ()):stab(0,hell,(-1.6,y,z),(1.6,y,z),.08,None,6)
    quader(0,papier,-.5,.5,3.2,3.95,4.26,4.32,0);txt(schw,'07-A',(0,3.65,4.36),.3,pi)
@bau
def ed_bettleer():
    bettrahmen();huelle(0,decke,[[(-1.62,3.0,z),(-1.6,3.3,z),(-.7,3.32+h,z),(0,3.3+h*.5,z),(.9,3.34+h*.8,z),(1.62,3.28,z),(1.64,3.0,z)] for z,h in((1.0,.7),(1.7,.3),(2.5,.55),(3.8,.1))]);quader(0,papier,-.4,.35,3.6,3.66,-3.4,-2.9,0)
@bau
def ed_geraet():
    # Hängt unter der Decke zwischen den Betten: zwei große Bandteller, Trichterlampe, Schläuche
    quader(0,weissk,-3.4,3.4,8.7,10.95,-1.0,1.0,.2);quader(0,dk,-3.1,3.1,8.55,8.75,-.8,.8,.04)
    for s in(-1,1):
        stab(0,gr,(s*1.8,9.85,-1.25),(s*1.8,9.85,-1.0),1.45,None,30);stab(0,band,(s*1.8,9.85,-1.3),(s*1.8,9.85,-1.2),1.15 if s<0 else .8,None,28)
        for k in range(3):a=k*2*pi/3+.4*s;stab(0,hell,(s*1.8,9.85,-1.36),(s*1.8+1.35*cos(a),9.85+1.35*sin(a),-1.36),.12,None,6)
        rohr(0,gum,[(s*3.3,9.6,0),(s*4.6,9.9,0),(s*6.2,9.8,-.5),(s*7,9.5,-1)],.2,8);rohr(0,band,[(s*3.3,9.2,.4),(s*5,9.3,.3),(s*7,9.6,-.8)],.09,5)
        stab(0,gr,(s*2.6,10.9,0),(s*2.6,12,0),.16,None,8)
    rohr(0,band,[(-1.8,8.72,-1.28),(0,8.6,-1.28),(1.8,9.05,-1.28)],.05,4)
    dreh(hell,0,0,[(7.3,1.0),(7.5,.95),(8.2,.35),(8.7,.3)],18);dreh(eisb,0,0,[(7.28,.75),(7.36,.8),(7.4,.1)],16);quader(0,bernst,-.9,.9,10.3,10.6,-1.06,-.98,0);txt(schw,'EINMAL VERGESSEN: 1 AMPULLE',(0,8.95,-1.05),.3)
# ================================================================ Friedhof
@bau
def ed_grab1():
    random.seed(2);P=[(-1.0,-.6)]+[(-1.0,2.6)]+[(-1.0*cos(pi*i/8),2.6+.85*sin(pi*i/8)) for i in range(1,8)]+[(1.0,2.6),(1.0,-.6)]
    huelle(0,stein1,[[(x,y,z) for x,y in P] for z in(-.62,.62)],False);quader(0,stein2,-1.35,1.35,-.8,.35,-.95,.95,.08);huelle(0,moos,[[(x*1.02,y*1.01,z) for x,y in P[2:6]]+[(-.3,2.9,z),(-.8,2.3,z)] for z in(-.66,.4)],False)
    txt(schw,'07',(0,2.3,-.64),.55);quader(0,stein2,-.6,.6,1.75,1.82,-.66,-.6,0)
    dreh(rotst,.8,-1.2,[(-.2,.24),(.25,.2),(.4,.26)],8);kerze(-.75,-.1,-1.3,.5)
@bau
def ed_grab2():
    # Kreuzlos: ein Pfahl mit leerem Ring
    quader(0,stein2,-1.0,1.0,-.8,.8,-.8,.8,.1);quader(0,br4,-.62,.62,.7,3.3,-.56,.56,.06);reif(0,ku,(0,3.95,0),.58,.58,.075,'z',22,6);quader(0,papier,-.45,.45,1.9,2.6,-.62,-.55,0);txt(schw,'?',(0,2.25,-.64),.5)
    rohr(0,moos,[(-.6,.8,-.6),(-.3,1.6,-.62),(-.6,2.4,-.6),(.1,3.2,-.6)],.09,5)
@bau
def ed_grab3():
    huelle(0,stein2,[[(-1.1+k*.24,y,z),(1.0+k*.24,y,z),(1.0+k*.24,y,z+1.25),(-1.1+k*.24,y,z+1.25)] for y,k,z in((-.7,0,-.62),(1.8,1,-.75),(3.0,1.5,-.66))],False);huelle(0,moos,[[(-1.0+.1*i,y,-.8) for i in(0,6,9)]+[(-.2,y,.6),(-1.0,y,.6)] for y in(-.2,.5)],False)
    txt(schw,'SCHLAF GUT',(.2,2.0,-.8),.3);dreh(gruenst,-.9,-1.1,[(-.2,.5),(.3,.35),(.6,.05)],7)
@bau
def ed_grube():
    # Ein frisch ausgehobenes, leeres Grab: Aushub rechts, Bretter, Nummernpfahl, Schaufel
    random.seed(9)
    for j in range(3):
        huelle(0,[erde,erde2,erde][j],[[(1.35+w*(cos(a)+1)*.5+j*.1,h*max(0,sin(a)),z) for a in[pi*k/9 for k in range(10)]]+[(1.35+j*.1,-.3,z),(1.35+w+j*.1,-.3,z)] for z,w,h in((-2.4+j*.5,.5,.1),(-1.6+j*.3,1.4,.95-j*.1),(0+j*.3,1.55,1.2-j*.14),(1.5+j*.2,1.3,.9),(2.4,.4,.1))],False)
    for s in(-1,1):quader(0,br4,s*1.15-.16,s*1.15+.16,-.1,.16,-2.7,2.7,.02)
    quader(0,erde2,-1,1,-4.9,-4.7,-2.5,2.5,0)
    for x in(-1.02,1.02):quader(0,erde,x-.04,x+.04,-4.9,0,-2.5,2.5,0)
    quader(0,br4,-.14,.14,-.3,3.0,2.75,2.95,.02);quader(0,papier,-.8,.8,1.9,2.9,2.66,2.76,.02);txt(schw,'FREI',(0,2.4,2.64),.5)
    stab(0,br4,(2.6,1.0,.4),(3.4,4.2,1.3),.1,None,6);huelle(0,dk,[[(2.6+a*.4,1.05-q*.9,.4+b*.05-q*.25) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))] for q in(0,1)],False)
@bau
def ed_grabzu():
    random.seed(4);huelle(0,erde2,[[(w*cos(a),h*max(0,sin(a))-.1,z) for a in[pi*k/10 for k in range(11)]] for z,w,h in((-2.8,.4,.1),(-2.2,1.2,.5),(0,1.4,.75),(2.2,1.2,.5),(2.7,.4,.1))])
    for i in range(16):
        x,z=random.uniform(-.8,.8),random.uniform(-2,2);y=.75-.35*x*x-.05*z*z;stab(0,gruenst,(x,y-.2,z),(x+.05,y+.45,z),.04,None,4);dreh(random.choice([ws,gelb if False else stoffg,rotst,stoffb]),x+.05,z,[(y+.4,.05),(y+.52,.2),(y+.62,.06)],6)
@bau
def ed_tor():
    # Bogen zwischen zwei Pfosten, 4 Voxel Durchgang
    for s in(-1,1):
        quader(0,stein1,s*2.5-.72,s*2.5+.72,-.6,8.2,-.72,.72,.08);quader(0,stein2,s*2.5-.95,s*2.5+.95,8.2,8.7,-.95,.95,.06);quader(0,stein2,s*2.5-.95,s*2.5+.95,-.6,.8,-.95,.95,.06)
        dreh(dk,s*2.5,0,[(8.7,.4),(9.0,.5),(9.1,.35)],10);dreh(bernst,s*2.5,0,[(9.1,.3),(9.8,.34),(9.9,.1)],10);dreh(dk,s*2.5,0,[(9.85,.5),(10.3,.08)],10)
    for r in(2.6,3.3):rohr(0,dk,[(r*cos(pi*k/16),8.6+r*1.05*sin(pi*k/16),0) for k in range(17)],.11,6)
    for k in range(1,16):a=pi*k/16;stab(0,dk,(2.6*cos(a),8.6+2.73*sin(a),0),(3.3*cos(a),8.6+3.46*sin(a),0),.06,None,4)
    ringzeichen(0,13.5,0,1.15,False,dk);txt(ku,'HIER LIEGT, WER WIR WAREN',(0,9.35,-.2),.3);quader(0,dk,-1.95,1.95,9.1,9.6,-.16,.0,.03)
# ================================================================ Dorfplatz
@bau
def ed_baum():
    # Bänderbaum: an jedem Ast hängen Tonbänder. Was sie vergessen haben, klappert im Wind
    random.seed(21);S=[];E=[]
    def wuchs(p,d,l,r,t):
        q=[p];v=Vector(d).normalized()
        for k in range(4):v=(v+Vector((random.uniform(-.22,.22),random.uniform(-.02,.16),random.uniform(-.22,.22)))).normalized();p=tuple(Vector(p)+v*l/4);q.append(p)
        for a,b,i in zip(q,q[1:],range(4)):stab(0,rinde if i%2 else rinde2,a,b,r*(1-i*.11),r*(1-(i+1)*.11),max(5,9-t))
        if t>1:E.extend(q[1:])
        if t<4:
            for k in range(3 if t<3 else 2):
                a=random.uniform(0,6.28);wuchs(q[-1 if k<2 else 2],(v.x*.55+cos(a)*.8,v.y*.5+random.uniform(.05,.4),v.z*.55+sin(a)*.8),l*random.uniform(.6,.78),r*.56,t+1)
    for a in range(6):stab(0,rinde,(0,1.4,0),(2.4*cos(a+.4),-.5,2.4*sin(a+.4)),.8,.2,7)
    stab(0,rinde2,(0,-.4,0),(.2,8,0),1.75,1.35,12)
    for k in range(5):a=k*1.257+.3;wuchs((.2,7.2+k*.5,0),(cos(a),.75,sin(a)),6.4,.85,1)
    random.shuffle(E)
    for i,p in enumerate(E[:150]):
        L=random.uniform(1.6,5.2);n=5;w=random.uniform(0,6.28);C,Sn=cos(w),sin(w);b=random.uniform(.06,.12);m=band if i%4 else random.choice([crst,rotst,papier,mint])
        huelle(0,m,[[(p[0]+a*C+.16*sin(k*1.3+i)*Sn,p[1]-L*k/n,p[2]+a*Sn+.16*sin(k*1.3+i)*C) for a in(-b,b)]+[(p[0]+b*C+.03,p[1]-L*k/n,p[2]+b*Sn+.03)] for k in range(n+1)],False)
        if i%5==0:stab(0,gr if i%2 else gold,(p[0]-.05*Sn,p[1]-L,p[2]+.05*C),(p[0]+.12*Sn,p[1]-L,p[2]-.12*C),.4,None,12)
def stuhl(x,z,a,m=None):
    C,Sn=cos(a),sin(a);w=lambda p,q,r:(x+p*C+r*Sn,q,z-p*Sn+r*C)
    kl=lambda m,x0,x1,y0,y1,z0,z1:huelle(0,m,[[w(px,py,pz) for px,pz in((x0,z0),(x1,z0),(x1,z1),(x0,z1))] for py in(y0,y1)],False)
    kl(m or nuss2,-.8,.8,1.75,1.95,-.8,.8);kl(m or nuss2,-.8,.8,3.0,3.5,.62,.78);kl(m or nuss2,-.8,.8,3.8,4.2,.62,.78)
    for px in(-.7,.7):
        for pz in(-.7,.7):stab(0,nuss,w(px,0,pz),w(px,4.2 if pz>0 else 1.75,pz),.1,None,6)
def gedeck(x,z,a=0):
    dreh(ws,x,z,[(3.02,.35),(3.06,.55),(3.14,.62)],16);dreh(ws,x+.2*cos(a),z,[(3.1,.2),(3.12,.3)],10)
    for s in(-1,1):quader(0,hell,x+s*.8-.05,x+s*.8+.05,3.02,3.07,z-.45,z+.45,0)
    dreh(glasw,x+.75,z-.65*(1 if z<0 else -1),[(3.02,.16),(3.6,.2)],8)
def tischplatte(l,b,tuch):
    quader(0,nuss2,-l,l,2.75,3.0,-b,b,.05);quader(0,tuch,-l-.05,l+.05,2.99,3.03,-b*.75,b*.75,0)
    for x in(-l+.35,l-.35):
        for z in(-b+.35,b-.35):quader(0,nuss,x-.16,x+.16,0,2.8,z-.16,z+.16,.03)
@bau
def ed_tisch():
    # Frühstück für drei. Auf dem dritten Stuhl hat lange keiner gesessen
    tischplatte(2.1,1.6,crst);gedeck(-1.1,-.85);gedeck(1.1,-.85);gedeck(0,.9);stuhl(-1.1,-2.5,pi);stuhl(1.1,-2.5,pi);stuhl(0,2.6,0,mint2)
    dreh(ku,-.2,-.1,[(3.02,.3),(3.4,.42),(3.75,.3),(3.8,.1)],12);quader(0,brot,.5,1.4,3.02,3.45,-.2,.25,.12);quader(0,rotst,-.3,.3,1.95,2.5,2.3,2.8,.1);dreh(gruenst,-1.4,.6,[(3.02,.14),(3.5,.1),(3.7,.32),(3.9,.1)],7)
@bau
def ed_tafel():
    # Lange Tafel nach dem abgesagten Flug: sieben Plätze, Laternen, ausgepackte Koffer
    random.seed(6);tischplatte(7.4,1.5,laken)
    for i in range(6):
        x=-6.2+i*2.48;gedeck(x,-.8);gedeck(x+.4,.85);stuhl(x,-2.4,pi+random.uniform(-.2,.2),[None,mint2,rotst][i%3]);stuhl(x+.4,2.45,random.uniform(-.25,.25),[mint2,None,wein][i%3])
    for x in(-5,-1.2,2.4,5.8):kerze(x,3.02,0,.7);kerze(x+.45,3.02,.1,.45)
    dreh(dk,.6,0,[(3.02,.7),(3.7,.85),(3.9,.8)],16);dreh(brot,.6,0,[(3.75,.72),(3.8,.02)],14)
    for x in(-3.4,4.2):quader(0,brot,x-.7,x+.7,3.02,3.55,-.3,.3,.16)
    for x in(-2.4,3.4):flasche(x,3.02,.2,glasg,1.3,.18,papier)
    for x in(-8.6,8.6):stab(0,br4,(x,0,-2.6),(x,11,-2.6),.18,.13,7);stab(0,br4,(x,0,2.6),(x,11,2.6),.18,.13,7)
    for z in(-2.6,2.6):
        P=[(-8.6+17.2*k/14,10.8-2.0*(1-(k/7-1)**2),z) for k in range(15)];rohr(0,gum,P,.05,4)
        for k in range(1,14):p=P[k];stab(0,bernst,(p[0],p[1]-.1,z),(p[0],p[1]-.5,z),.13,.16,7)
@bau
def ed_namen():
    # Wand der Namen, 7 breit, 8 hoch
    random.seed(13)
    for x in(-3.6,3.6):quader(0,br4,x-.22,x+.22,-.5,8.6,-.3,.5,.04)
    for k in range(9):quader(0,random.choice([br4,nuss2,rinde2]),-3.5,3.5,.9+k*.82,1.68+k*.82,-.08,.42,.02)
    N=['EMIL','HANNA','TOMAS','RUTH','ILKA','JORIS']
    for i,n in enumerate(N):
        x=-2.35+(i%3)*2.35;y=6.15-(i//3)*2.75;a=random.uniform(-.05,.05)
        quader(0,papier,x-.95,x+.95,y-1.15,y+1.2,-.16,-.1,0);quader(0,foto,x-.72,x+.72,y-.45,y+1.0,-.2,-.15,0);dreh_=[(x+.33*cos(q*.785),y+.42+.4*sin(q*.785)) for q in range(8)]
        huelle(0,haut,[[(u,v,z) for u,v in dreh_] for z in(-.23,-.19)],False);quader(0,[mint2,wein,stoffb,rotst,oliv,schw][i],x-.5,x+.5,y-.45,y-.02,-.24,-.19,0);txt(schw,n,(x,y-.8,-.19),.42)
    quader(0,dk,-3.0,3.0,7.75,8.35,-.2,-.08,.03);txt(ws,'WIR WISSEN ES WIEDER',(0,8.05,-.22),.38)
    for i in range(26):
        x=random.uniform(-3.8,3.8);z=-random.uniform(.6,2.4);kerze(x,0,z,random.uniform(.25,1.0),random.random()<.9)
    for i in range(14):x=random.uniform(-3.4,3.4);z=-random.uniform(.5,1.5);stab(0,gruenst,(x-.4,.1,z),(x+.3,.22,z-.2),.05,None,4);dreh(random.choice([ws,rotst,stoffg]),x+.35,z-.22,[(.08,.08),(.22,.26),(.36,.08)],7)
@bau
def ed_kisten():
    # Der Handel des Hirten: Kühlkisten mit Insulin gegen Schachteln voller Bänder, 5 breit
    random.seed(17)
    for x,y,z,m,t in((-1.3,0,0,weissk,'INSULIN'),(1.4,0,.1,weissk,'INSULIN'),(-.1,2.05,0,weissk,'INSULIN')):
        quader(0,m,x-1.25,x+1.25,y+.02,y+1.95,z-1,z+1,.08);quader(0,mint2,x-1.3,x+1.3,y+1.5,y+1.68,z-1.05,z+1.05,.02);txt(schw,t,(x,y+.95,z-1.04),.42)
        for s in(-1,1):quader(0,gr,x+s*.8-.12,x+s*.8+.12,y+1.35,y+1.8,z-1.12,z-1.0,.02)
    quader(0,eisb,-.9,.7,3.98,4.03,-.7,.7,0)
    for i in range(12):dreh(glasw,-.75+(i%6)*.28,-.35+(i//6)*.6,[(4.0,.1),(4.4,.1),(4.45,.05),(4.55,.07)],7)
@bau
def ed_markt():
    # Verkaufsstand unter gestreifter Plane, 20 breit, Boden y 0. Vorn ist -z
    random.seed(11);n=20
    for i in range(n):
        x0,x1=-10.25+i*1.025,-10.25+(i+1)*1.025;m=[crst,rotst][i%2]
        huelle(0,m,[[(x,y,z) for x in(x0,x1)]+[(x,y-.12,z) for x in(x1,x0)] for z,y in((-8.6,11.12),(-4,11.45),(0,11.75),(4,11.45),(8.6,11.12))],False);huelle(0,m,[[(x,9.92,z) for x in(x0,x1)]+[(x,9.84,z) for x in(x1,x0)] for z in(-8.55,8.55)],False)
        xm=(x0+x1)/2
        for z in(-8.6,8.6):huelle(0,m,[[(x0,11.15,z+d),(x1,11.15,z+d),(x1,9.5,z+d),(xm+.25,9.05,z+d),(xm-.25,9.05,z+d),(x0,9.5,z+d)] for d in(-.05,.05)],False)
    for s in(-1,1):huelle(0,rotst if s>0 else crst,[[(s*10.28,11.12,z),(s*10.2,11.12,z),(s*10.2,9.3,z),(s*10.28,9.3,z)] for z in(-8.6,8.6)],False)
    for x in(-8.5,8.5):
        for z in(-6.5,6.5):quader(0,nuss2,x-.6,x+.6,0,10,z-.6,z+.6,.06)
    P=[(-8.4+16.8*k/12,9.6-1.1*(1-(k/6-1)**2),-7.4) for k in range(13)];rohr(0,gum,P,.05,4)
    for p in P[1:-1]:stab(0,bernst,(p[0],p[1]-.1,p[2]),(p[0],p[1]-.5,p[2]),.12,.15,7)
@bau
def ed_theke():
    # Umhüllt die Theke: 15 breit, 3 hoch, 3 tief. Rechts Brot, links Verbände
    random.seed(12)
    for k in range(15):quader(0,random.choice([nuss2,br4,rinde2]),-7.6+k*1.013,-6.62+k*1.013,.05,3,-1.68,-1.52,.02);quader(0,random.choice([nuss2,br4,rinde2]),-7.6+k*1.013,-6.62+k*1.013,.05,3,1.52,1.68,.02)
    quader(0,nuss,-7.8,7.8,3.01,3.2,-1.8,1.8,.05)
    for s in(-1,1):quader(0,nuss2,s*7.58-.06,s*7.58+.06,.05,3,-1.6,1.6,0)
    for i in range(5):x=2.6-i*.95;z=.9;kissen(brot,x-.42,x+.42,3.2,3.75,z-.7,z+.5,.2)
    for i in range(7):x=6.9-i*.55;stab(0,laken,(x,3.45,-1.2),(x,3.45,-.6),.25,None,12);stab(0,rotst if i%3==0 else papier,(x,3.45,-1.22),(x,3.45,-1.18),.1,None,8)
    for i in range(4):flasche(6.6-i*.6,3.2,.9,[glasb,glasg][i%2],1.1,.2,papier)
    dreh(hell,-7.0,-.6,[(3.2,.4),(3.3,.5),(3.5,.12),(4.4,.1)],10);stab(0,hell,(-7.7,4.4,-.6),(-6.3,4.4,-.6),.05,None,5)
    for x in(-7.6,-6.4):dreh(ku,x,-.6,[(3.75,.05),(3.8,.4),(3.95,.45)],10);stab(0,hell,(x,3.9,-.6),(x,4.4,-.6),.03,None,4)
@bau
def ed_mast():
    # Funkmast des Talfunks, Gitter um eine Voxelspalte. y 0 steht auf dem Kasten, 19 hoch
    for i in range(10):
        a=i*1.95;r,q=1.15-i*.05,1.15-(i+1)*.05
        for sx,sz in((-1,-1),(1,-1),(1,1),(-1,1)):stab(0,dk if i%2 else rot if False else gr,(sx*r,a,sz*r),(sx*q,a+1.95,sz*q),.11,None,5)
        for (sx,sz),(tx,tz) in zip(((-1,-1),(1,-1),(1,1),(-1,1)),((1,-1),(1,1),(-1,1),(-1,-1))):stab(0,gr,(sx*r,a,sz*r),(tx*q,a+1.95,tz*q),.055,None,4);stab(0,gr,(sx*r,a,sz*r),(tx*r,a,tz*r),.06,None,4)
    for y,w in((8,3.4),(12,2.9),(16,2.4)):
        for s in(-1,1):
            stab(0,dk,(0,y,0),(s*w,y,0),.13,None,6);stab(0,gr,(s*w*.95,y,0),(s*.6,y+1.3,0),.05,None,4)
            for u in(.55,.95):dreh(ws,s*w*u,0,[(y+.1,.12),(y+.25,.28),(y+.4,.14),(y+.55,.28),(y+.7,.14),(y+.85,.24),(y+1.0,.08)],9)
    dreh(ws,0,-1.6,[(5.0,.1),(5.0,.1)],6);stab(0,ws,(0,5.6,-1.5),(0,5.9,-2.2),.4,1.5,20);stab(0,dk,(0,5.8,-2.0),(0,6.3,-3.2),.06,None,5)
    for sx,sz in((-1,-.5),(1,-.5),(-.7,1),(.8,1)):stab(0,dk,(0,17,0),(sx*10,-7.5,sz*9),.045,None,4)
    dreh(rot,0,0,[(19.4,.2),(19.7,.42),(20.2,.42),(20.5,.1)],10)
@bau
def ed_kasten():
    # Umrahmt den Schaltkasten des Talfunks: 11 breit, 8 hoch, 3 tief
    quader(0,gr,-5.9,5.9,8.02,8.5,-1.9,1.9,.08);quader(0,dk,-5.7,5.7,-.6,.35,-1.75,1.75,.05)
    for s in(-1,1):
        for z in(-1.5,1.5):quader(0,gr,s*5.55-.18,s*5.55+.18,0,8.1,z-.18,z+.18,.03)
        for k in range(7):quader(0,dk,min(s*5.52,s*5.7),max(s*5.52,s*5.7),1.6+k*.8,2.0+k*.8,-1.1,1.1,.02)
    quader(0,mint2,-5.5,5.5,.3,8.0,1.52,1.62,0);quader(0,warn,-5.4,5.4,.36,.9,-1.6,-1.5,0);txt(schw,'VORSICHT · STIMMEN',(0,.63,-1.63),.4)
    for x in(-4.6,4.9):rohr(0,gum,[(x,8.4,0),(x*.8,9.4,.2),(x*.3,9.8,.3),(1.8,8.6,.2)],.14,6)
    rohr(0,gum,[(5.6,3,1.2),(6.4,1.4,1.4),(6.8,-.2,1.6),(8,-.8,2)],.16,6)

arg=sys.argv[sys.argv.index('--')+1:];blend='blend' in arg;arg=[a for a in arg if a!='blend']
for TYP in(list(B) if arg==['alle'] else arg):
    neu(TYP);B[TYP]();bpy.context.view_layer.update();print('==',TYP)
    if blend:bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=str(R0/(TYP+'.blend')),compress=True)
    root=R0;exec(EXPORT,globals())
