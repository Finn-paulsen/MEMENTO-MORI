"""Vier Autos aus einem Bauplan. Maße in Spielvoxeln (4 = 1 m): x 0..B, y 0 ist der Boden, z 0 vorn bis L hinten.
Aufruf: blender -b --factory-startup --python-exit-code 1 -P blender/wagen.py -- kleinwagen|kombi|limousine|lieferwagen|einsatz [bild]
Gelenke wie beim Truck: 0 Aufbau, 1 Haube, 2/3 Türen, 4 Heckklappe, 5 Lenkrad, 6-9 Räder, 10 frei, 11/12 Nadeln, 13 Stoßstange vorn.
Schreibt inhalt/js/<typ>-mesh.js mit Modell und Maßen. Die Farbe Wagenlack setzt das Spiel je Auto."""
import sys,runpy,json
from pathlib import Path
exec(compile((Path(__file__).resolve().parent/'basis.py').read_text(encoding='utf8'),'basis.py','exec'))
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
TYP=[a for a in sys.argv[sys.argv.index('--')+1:] if a!='bild'][0]
# ys Schweller, yn Haubenkante vorn, yb Gürtellinie, yd Dach, zc Scheibe unten, zr0..zr1 Dach, zh Heckscheibe unten, t0..t1 Tür, t2 hintere Tür
SP=dict(
 kleinwagen=dict(B=7.0,L=15.4,R=1.25,za=2.75,zb=12.3,ys=.95,yn=3.05,yb=3.5,yd=6.05,zc=4.9,zr0=6.75,zr1=13.2,zh=14.75,t0=5.0,t1=9.35,t2=None,ein=.5,heck='klappe',sitz=8.35),
 kombi=dict(B=7.2,L=18.4,R=1.28,za=3.0,zb=14.0,ys=.95,yn=3.05,yb=3.5,yd=6.05,zc=5.7,zr0=7.6,zr1=16.9,zh=17.95,t0=5.8,t1=9.5,t2=12.7,ein=.48,heck='klappe',sitz=8.85),
 limousine=dict(B=7.8,L=21.4,R=1.38,za=3.5,zb=16.6,ys=.95,yn=3.05,yb=3.65,yd=6.1,zc=7.1,zr0=9.1,zr1=14.7,zh=17.2,t0=7.2,t1=11.1,t2=14.9,ein=.62,heck='stufe',sitz=10.5),
 lieferwagen=dict(B=8.2,L=20.0,R=1.4,za=2.95,zb=15.2,ys=1.1,yn=3.5,yb=4.5,yd=9.3,zc=2.3,zr0=4.5,zr1=19.75,zh=19.9,t0=2.75,t1=6.5,t2=None,ein=.3,heck='wand',sitz=5.9),
 einsatz=dict(B=8.0,L=17.8,R=1.56,za=3.05,zb=13.6,ys=1.35,yn=3.95,yb=4.25,yd=7.15,zc=5.9,zr0=6.85,zr1=16.9,zh=17.45,t0=6.0,t1=9.7,t2=12.75,ein=.3,heck='klappe',sitz=8.95))[TYP]
globals().update(SP);C=B/2;bus=TYP=='lieferwagen';limo=TYP=='limousine';wacht=TYP=='einsatz';RA=R+.27;RR=[(.78,R,za),(B-.78,R,za),(.78,R,zb),(B-.78,R,zb)]
H=(C-1.42 if not bus else C-1.75,ys+.95+(1.35 if bus else 0),sitz+ (.0 if bus else .35));LENK=(H[0],H[1]+1.12,H[2]-1.72);UHR=[(H[0]-.42,LENK[1]+.2,LENK[2]-.72),(H[0]+.42,LENK[1]+.2,LENK[2]-.72)]
KL=(C,yb+.05,zh+.12) if heck=='stufe' else (C,1.75,L-.1)
orig=[(C,2,L/2),(C,yb-.02,zc-.05),(.12,2.2,t0),(B-.12,2.2,t0),KL,LENK,*RR,(C,2,L/2),*UHR,(C,1.45,.1)]
groups=[]
for i,o in enumerate(orig):
    g=bpy.data.objects.new(['Aufbau','Haube','Tuer.L','Tuer.R','Heckklappe','Lenkrad','Rad.VL','Rad.VR','Rad.HL','Rad.HR','frei','Nadel.Tempo','Nadel.Drehzahl','Stossstange'][i],None);bpy.context.collection.objects.link(g);g.location=xyz(o);g.empty_display_size=.4;g['joint']=i;groups.append(g)
bpy.context.scene['typ']=TYP
exec(compile((root/'teile.py').read_text(encoding='utf8'),'teile.py','exec'))
lack=mat('Wagenlack','8a8a8a');zier=chrom if TYP!='kleinwagen' else mat('Kunststoff.zier','1b1c1e');stos=chrom if limo else mat('Kunststoff.stoss','25272a')
sitzf=mat('Polster.sitz',{'kleinwagen':'4a4a44','kombi':'6b5236','limousine':'4a1512','lieferwagen':'2e3134','einsatz':'1f2124'}[TYP]);felge=mat('Chrom.felge','a6abae') if not bus else mat('Autolack.felge','cfcabb')
def X(s,w):return C+s*w
ein=globals()['ein']
def schulter(z):
    # Oberkante der Seitenwand: vorn flach ansteigend, ab der Scheibe Gürtellinie, Stufenheck fällt etwas
    if z<zc:t=max(0,min(1,z/zc));return yn+(yb-yn)*(1-(1-t)**1.7)
    if heck=='stufe' and z>zh:return yb-.16*((z-zh)/(L-zh))**2
    return yb
W0=C-.06
def breite(y,z):
    w=W0-.075*((y-(yb*.62))/1.3)**2-(.22*max(0,(1.7-y)/.9)**1.6)
    if y>yb*.74:w-=.045
    if z<2:w-=(.42 if not bus else .3)*((2-z)/2)**2.3
    if z>L-1.6:w-=(.22 if not bus else .1)*((z-L+1.6)/1.6)**2.2
    return w
def unten(z,sch):
    for c in (za,zb):
        if abs(z-c)<RA:return max(sch,R+sqrt(RA*RA-(z-c)**2))
    return sch
def zliste(a,b,fein=.42):
    Q=set()
    for c in (za,zb):
        for i in range(25):
            z=c-RA*cos(pi*i/24)*.9999
            if a<z<b:Q.add(round(z,4))
    z=a
    while z<b:
        if all(abs(z-c)>RA for c in (za,zb)):Q.add(round(z,4))
        z+=fein
    Q=sorted(Q|{a,b});r=[Q[0]]
    for q in Q[1:]:
        if q-r[-1]>.03 or q==b:r.append(q)
    return r
YY=[0,.14,.3,.45,.6,.7,.74,.78,.9,1]
def seite(b,s,z0,z1,sch,ueber=(),oben=schulter,dick=.06):
    Z=zliste(z0,z1);P=[[(X(s,breite(y:=unten(z,sch)+(oben(z)-unten(z,sch))*t,z)),y,z) for z in Z] for t in YY]
    for dw,dy in ueber:P.append([(X(s,breite(oben(z),z)-dw),oben(z)+dy,z) for z in Z])
    return feld(b,lack,P,(s,.25,0),dick)
def leiste(b,m,s,z0,z1,y,h,d=.05):
    feld(b,m,[[(X(s,breite(yy,z)+e),yy,z) for z in lin(z0,z1,max(2,int((z1-z0)*1.5)))] for yy,e in ((y-h/2,.0),(y-h*.35,d),(y+h*.35,d),(y+h/2,.0))],(s,0,0),0)
te=t2 or t1;UE=[(.03,.07),(.1,.12),(.22,.15)]
def ecke(z):return (z-.18*0)
hinten=L-.14
for s in (-1,1):
    seite(0,s,.16,t0-.02,ys,UE)
    for c in (za,zb):
        A=[pi*i/26 for i in range(27)];rohr(0,lack,[(X(s,breite(max(ys,R+RA*sin(a)),c-RA*cos(a))+.0),max(ys,R+(RA-.01)*sin(a)),c-(RA-.01)*cos(a)) for a in A],.07,6)
        feld(0,dunkel,[[(X(s,w),max(ys-.05,R+RA*sin(a)),c-RA*cos(a)) for a in A] for w in (W0-.1,W0-.8,W0-1.5)],(0,1,0),.04);feld(0,dunkel,[[(X(s,W0-1.5),max(ys-.05,R+RA*sin(a)*k),c-RA*cos(a)*k) for a in A] for k in (.02,.5,1)],(s,0,0),.04)
    if t2:
        seite(0,s,t1+.02,t2-.02,ys+.1,[(.05,.04)]);rohr(0,chrom if zier==chrom else dunkel,[(X(s,W0-.0),yb*.8,t2-.95),(X(s,W0+.1),yb*.8,t2-.85),(X(s,W0+.1),yb*.8,t2-.45),(X(s,W0),yb*.8,t2-.35)],.05,6)
        quader(0,dunkel,X(s,W0-.12),X(s,W0-.3),ys+.1,yb,t2-.05,t2+.05,0)
    seite(0,s,te+.02,hinten,ys,UE if heck=='stufe' else [(.05,.04)],schulter if not bus else (lambda z:yb))
    quader(0,lack,X(s,W0-.14),X(s,W0-.6),ys-.32,ys+.02,za+RA,zb-RA,.06);quader(0,dunkel,X(s,W0-.1),X(s,W0-.35),ys,yb-.1,t0-.06,t0+.04,0);quader(0,dunkel,X(s,W0-.12),X(s,W0-.3),ys,yb-.05,t1-.05,t1+.05,0)
    for a,b2 in ((za+RA+.05,t0-.08),(te+.08,zb-RA-.05),(zb+RA+.05,L-.5))+(((t1+.08,min(t2-.08,zb-RA-.05)),) if t2 else ()):
        if b2-a>.25:leiste(0,zier,s,a,b2,yb*.55,.17 if not limo else .13)
    quader(0,dunkel,X(s,W0-.15),X(s,W0-1.1),.45,ys+.3,za+RA+.02,za+RA+.08,0);quader(0,dunkel,X(s,W0-.15),X(s,W0-1.1),.45,ys+.3,zb+RA+.02,zb+RA+.08,0)
# ---- Front: schräge Nase, Grill, Lampen
nase=.55 if bus else .1
def fz(w,y=2.4):return .12+.55*(abs(w)/C)**4*.7+nase*max(0,(y-1.6)/(yn-1.6))*.6
Wf=lin(-(W0-.36),W0-.36,24);gu,go=(1.98,yn-.27) if not bus else (2.3,3.0)
feld(0,lack,[[(C+w,y,fz(w,y)+d) for w in Wf] for y,d in ((go,0),(yn-.1,-.02),(yn+.0,.04),(yn+.05,.16))],(0,.3,-1),.05)
feld(0,lack,[[(C+w,y,fz(w,y)+d) for w in Wf] for y,d in ((ys-.15,.25),(ys+.1,.08),(1.7,.0),(gu,0))],(0,-.1,-1),.05);feld(0,dunkel,[[(C+w,y,fz(w,y)+.3) for w in Wf] for y in (gu-.05,(gu+go)/2,go+.05)],(0,0,-1),.04)
lx,ly=(1.05 if not bus else 1.15),(gu+go)/2;gw=C-lx-.62
if limo:
    # hoher Kühler mit senkrechten Rippen
    huelle(0,chrom,[[(C+a*1.02,y,z) for a,y in ((-1,1.95),(1,1.95),(1,yn+.12),(.8,yn+.26),(-.8,yn+.26),(-1,yn+.12))] for z in (-.02,.4)],False);quader(0,dunkel,C-.9,C+.9,2.05,yn+.08,-.06,.0,.02)
    for a in lin(-.8,.8,12):quader(0,chrom,C+a-.028,C+a+.028,2.05,yn+.08,-.1,-.03,0)
    stab(0,chrom,(C,yn+.26,.18),(C,yn+.62,.22),.05,.02,8)
    for s in (-1,1):
        for y in lin(gu+.12,go-.1,4):rohr(0,chrom,[(X(s,w),y,fz(w,y)+.06) for w in lin(1.05,C-lx-.5,5)],.035,5)
        # Standarten
        stab(0,chrom,(X(s,W0-.55),yn+.1,.9),(X(s,W0-.55),yn+1.25,.9),.03,.025,6);feld(0,brems,[[(X(s,W0-.55),yn+1.2-.5*k-.05*sin(t*7),.93+t) for t in lin(0,.8,8)] for k in (0,.5,1)],(1,0,0),.015)
else:
    for y in lin(gu+.1,go-.08,4 if not bus else 3):rohr(0,zier if TYP!='kombi' else chrom,[(C+w,y,fz(w,y)+.05) for w in lin(-gw,gw,10)],.04,5)
    stab(0,chrom,(C,ly,fz(0,ly)+.04),(C,ly,fz(0,ly)-.05),.24,.24,18)
rohr(0,zier,[(C+w,go+.03,fz(w,go)-.01) for w in Wf],.045,5);rohr(0,zier,[(C+w,gu-.02,fz(w,gu)-.01) for w in Wf],.045,5)
for s in (-1,1):
    def lampe(x,r):
        z=fz(x-C,ly)
        reif(0,chrom,(x,ly,z-.02),r,r,.05,'z',26,6);huelle(0,licht,[[(x+q*cos(2*pi*i/24),ly+q*sin(2*pi*i/24),zz) for i in range(24)] for q,zz in ((r*.94,z+.02),(r*.94,z-.04),(r*.7,z-.1),(r*.1,z-.13))])
    if TYP in ('kombi',):
        a,b2=X(s,C-lx-.55),X(s,C-lx+.5);zz=fz(C-lx,ly);quader(0,chrom,a,b2,gu+.04,go-.02,zz-.04,zz+.2,.05);quader(0,licht,a+.06*s,b2-.06*s,gu+.1,go-.08,zz-.09,zz,.04)
    else:
        r=min(.46,(go-gu)/2-.03) if not bus else .44;lampe(X(s,C-lx),r)
        if limo:lampe(X(s,C-lx-.8),r*.86)
    quader(13,blink,X(s,C-lx-.35),X(s,C-lx+.3),1.36,1.58,-.33,-.2,.02)
def stoss(b,m,y,h,t,zf,w1,n=22):
    kanten(huelle(b,m,[[(C+w,y+a*h,zf(w)+c*t) for a,c in ((-.5,.5),(-.5,-.2),(-.3,-.5),(.3,-.5),(.5,-.2),(.5,.5))] for w in lin(-w1,w1,n)]),50)
stoss(13,stos,1.45,.6,.34,lambda w:-.12+.62*(abs(w)/C)**5,C-.02);quader(13,rueck,C-.85,C+.85,1.28,1.62,-.33,-.295,.01);schrift(13,dunkel,{'kleinwagen':'TAL K 12','kombi':'TAL S 480','limousine':'K · 1','lieferwagen':'TAL B 77','einsatz':'K · 07'}[TYP],(C,1.45,-.33),.28,'v',.01)
if limo:[quader(13,dunkel,X(s,1.5),X(s,1.3),1.1,1.85,-.42,-.25,.03) for s in (-1,1)]
else:rohr(13,zier,[(C+w,1.62,-.3+.62*(abs(w)/C)**5) for w in lin(-C+.2,C-.2,16)],.03,5)
# ---- Haube
hw=W0-.3
def haube(w,z):
    k=1-(1-max(0,min(1,(z-.2)/.7)))**2.2;return schulter(z)+.1+(.17 if not limo else .26)*(1-(w/hw)**2)*k+(.05*max(0,1-(abs(w)/1.3)**4)*k)-.09*(1-k)
z1=zc-.06;feld(1,lack,[[(C+w,yn-.03,.24+fz(w,yn)*.61+.0) for w in lin(-hw,hw,22)]]+[[(C+w,haube(w,z),z+fz(w,yn)*max(0,1-z)*.8) for w in lin(-hw,hw,22)] for z in [.24,.3,.42,.6]+lin(.85,z1,max(4,int(zc*2)))],(0,1,0),.07)
if limo:rohr(1,chrom,[(C,haube(0,z)+.02,z) for z in lin(.6,z1-.05,12)],.035,5)
quader(0,dunkel,.9,B-.9,ys+.1,ys+.2,.6,zc,0);quader(0,dunkel,.5,B-.5,ys,yb-.05,zc-.02,zc+.1,0)
if not bus:
    huelle(0,stahl,[[(C+a,y,z) for a,y in ((-.8,1.2),(.8,1.2),(.9,2.5),(.4,2.75),(-.4,2.75),(-.9,2.5))] for z in (1.3,zc-.9)],False);stab(0,ocker,(C,2.72,1.9),(C,2.9,1.9),.62,.62,18);quader(0,dunkel,B-1.9,B-1.1,1.4,2.7,zc-1.6,zc-.7,.04);stab(0,dunkel,(C,2.0,.75),(C,2.0,.85),.75,.75,16)
feld(0,dunkel if not limo else lack,[[(C+w,y,z) for w in lin(-hw,hw,14)] for y,z in ((yb+.02,zc-.05),(yb+.13,zc+.05),(yb+.12,zc+.4))],(0,1,0),.04)
# ---- Kabine
wb=W0-.17;wr=wb-ein;ho=yd-.22
def A(t):return (wb+(wr-wb)*t,yb+.02+(ho-yb)*t,zc+.12+(zr0-zc)*t)
def D(t):return (wb+(wr-wb)*t,yb+.02+(ho-yb)*t,zh-(zh-zr1)*t)
def dach(w,z):
    k=max(0,1-(abs(w)/(wr+.12))**5);q=max(0,min(1,(z-zr0)/.55,(zr1+.12-z)/.45));q=1-(1-q)**2
    return ho+.02+.22*k*(.3+.7*q)+.1*(1-(w/wr)**2)*q
ra=wr+.12;feld(0,lack,[[(C+w,dach(w,z),z) for w in [-ra,-ra+.04,-ra+.13]+lin(-ra+.35,ra-.35,14)+[ra-.13,ra-.04,ra]] for z in [zr0,zr0+.07,zr0+.2,zr0+.4]+lin(zr0+.75,zr1-.5,9)+[zr1-.2,zr1,zr1+.12]],(0,1,0),.05)
feld(0,himmel,[[(C+w,dach(w,z)-.12,z) for w in lin(-ra+.1,ra-.1,10)] for z in lin(zr0+.1,zr1-.02,8)],(0,-1,0),0)
if bus:
    for z in lin(zr0+1.4,zr1-1.2,7):quader(0,lack,C-wr+.4,C+wr-.4,yd-.02,yd+.09,z-.09,z+.09,.03)
for s in (-1,1):
    def strebe(m,f,h,a=-.02,e=1.0,n=8):kanten(huelle(0,m,[[(X(s,f(t)[0]+p),f(t)[1],f(t)[2]+q) for p,q in h] for t in lin(a,e,n)]),45)
    strebe(lack,A,((.1,0),(.1,.22),(-.1,.22),(-.14,.02),(-.06,-.06),(.04,-.06)))
    br=.95 if TYP=='kleinwagen' else .5 if TYP=='kombi' else 1.1 if limo else .2
    strebe(lack,D,((.1,-br),(.11,-.08),(.03,.04),(-.35,.04),(-.35,-.06),(-.03,-.1),(-.03,-br)))
    rohr(0,lack,[(X(s,ra-.03),ho+.05,z) for z in lin(zr0+.05,zr1,9)],.085,6);rohr(0,zier,[(X(s,ra+.03),ho-.02,z) for z in lin(zr0+.1,zr1-.1,7)],.035,5)
    def saeule(z,b=.17,m=lack):strebe(m,lambda t:(wb+(wr-wb)*t,yb+.0+(ho-yb+.05)*t,z),((.08,-b),(.08,b),(-.1,b),(-.1,-b)),0,1,4)
    saeule(t1+.12)
    def fens(m,b,za0,za1,u=1.0):
        # Seitenfenster zwischen zwei Kanten, die Kanten hängen von der Höhe ab
        f=lambda t,k:(X(s,wb+(wr-wb)*t+.02),yb+.05+(ho-yb-.02)*t,za0(t)+(za1(t)-za0(t))*k)
        feld(b,m,[[f(t,k) for k in lin(0,1,8)] for t in lin(0,1,5)],(s,0,0),0 if m==glas else .05)
        if m==glas:P=[f(.02,k) for k in (0,.33,.66,1)]+[f(t,1) for t in (.3,.6,.97)]+[f(.97,k) for k in (.66,.33,0)]+[f(t,0) for t in (.6,.3)];rohr(b,dunkel,P+[P[0]],.05,5)
    if bus:fens(lack,0,lambda t:t1+.25,lambda t:D(t)[2]-.15)
    else:
        ende=lambda t:D(t)[2]-br+.03
        if t2:saeule(t2+.05,.08,dunkel if TYP=='kombi' else lack);fens(glas,0,lambda t:t1+.28,lambda t:min(t2-.03,ende(t)))
        fens(glas,0,(lambda t:t2+.13) if t2 else (lambda t:t1+.28),lambda t:max(ende(t),(t2+.2 if t2 else 0)))
    if bus:
        # Schiebetür und Beschriftung
        if s>0:
            for z in (7.3,11.6):rohr(0,dunkel,[(X(s,breite(y,z)+.01) if y<yb else X(s,wb+(wr-wb)*(y-yb)/(ho-yb)+.04),y,z) for y in lin(ys+.1,ho-.3,10)],.03,4)
            rohr(0,stahl,[(X(s,wb+.05),yb+.25,z) for z in lin(7.4,17,6)],.05,5);quader(0,dunkel,X(s,W0+.02),X(s,W0-.1),3.6,3.75,7.6,8.2,.03)
def scheibe(f,m,sg,joint=0,kl=.12,tu=.02):
    P=lambda k,t:(C+(f(t)[0]-.03)*k,f(t)[1],f(t)[2]+sg*kl*(1-k*k))
    feld(joint,m,[[P(k,t) for k in lin(-1,1,14)] for t in lin(tu,.97,7)],(0,.4,sg),0);Q=[P(k,tu) for k in lin(-1,1,9)]+[P(k,.975) for k in lin(1,-1,9)];rohr(joint,dunkel,Q+[Q[0]],.055,5)
scheibe(A,glas,-1)
for x0 in (C-1.9,C+.4):rohr(0,dunkel,[(x0,yb+.16,zc+.02),(x0+.2,yb+.24,zc-.02),(x0+1.5,yb+.3,zc-.02)],.035,5)
# ---- Heck
Wh=lin(-(W0-.3),W0-.3,20);hz=lambda w:L-.16-.3*(abs(w)/C)**5
kl=heck=='klappe'
def lampenh(y0,y1,w0,w1):
    for s in (-1,1):
        z=hz(w1)+.04;quader(0,zier if limo else dunkel,X(s,w0-.05),X(s,w1+.05),y0-.05,y1+.05,z-.12,z+.02,.03);h=(y1-y0)/3
        if limo:
            q=(w1-w0)/3;[quader(0,m,X(s,w1-q*i-.02),X(s,w1-q*(i+1)+.02),y0,y1,z-.02,z+.06,.03) for i,m in enumerate((blink,brems,rueck))]
        else:[quader(0,m,X(s,w0),X(s,w1),y0+h*i+.02,y0+h*(i+1)-.02,z-.02,z+.06,.03) for i,m in enumerate((rueck,brems,blink))]
feld(0,lack,[[(C+w,y,hz(w)+d) for w in Wh] for y,d in ((ys-.1,-.2),(ys+.1,-.04),(1.4,.0),(1.78,0))],(0,0,1),.05)
if heck=='stufe':
    yt=lambda w,z:schulter(z)+.09+.13*(1-(w/hw)**2)
    feld(4,lack,[[(C+w,yt(w,z),z) for w in lin(-hw,hw,18)] for z in lin(zh+.12,L-.34,8)]+[[(C+w,yt(w,L-.34)-d,hz(w)+e) for w in lin(-hw,hw,18)] for d,e in ((.05,-.03),(.18,.03),(.6,.03),(1.15,.0),(1.3,-.04))],(0,.6,1),.06)
    quader(0,dunkel,.6,B-.6,1.0,1.15,zh,L-.4,0);feld(0,sitzf,[[(C+w,y,zh+.02) for w in lin(-hw,hw,4)] for y in (1.1,2.3,yb)],(0,0,1),.03);lampenh(2.45,2.95,hw-1.75,hw-.12);quader(4,chrom,C-1.1,C+1.1,yt(0,L)-.62,yt(0,L)-.5,L-.2,L-.06,.02);feld(0,lack,[[(C+w,y,hz(w)) for w in Wh] for y in (1.78,2.1,2.4)],(0,0,1),.05)
    feld(0,lack,[[(C+w,yb+.1+.05*(1-(w/hw)**2),z) for w in lin(-hw,hw,10)] for z in (zh-.25,zh+.1)],(0,1,0),.05)
    for s in (-1,1):feld(0,lack,[[(X(s,w),y,hz(w)) for w in lin(hw-.1,W0-.24,4)] for y in (1.78,2.6,3.2,yb-.12)],(0,0,1),.05)
else:
    wk=W0-.42 if kl else W0-.3
    if kl:
        for s in (-1,1):feld(0,lack,[[(X(s,w),y,hz(w)-.02) for w in lin(wk-.75 if y>5 else wk-.72,W0-.22,5)] for y in (1.7,2.4,3.1,yb+.05)],(0,0,1),.05)
        lampenh(2.35,3.25,wk-.62,wk+.12);ku=wk-.76
        def G(t):return (hz(0)*(1-t)+(zh+.1)*t)
        feld(4,lack,[[(C+w,y,G((y-1.8)/(yb-1.8))+.05+d) for w in lin(-ku,ku,14)] for y,d in ((1.8,-.03),(1.95,.02),(2.5,.02),(3.1,.02),(yb-.06,.0),(yb+.1,-.02))],(0,0,1),.06)
        fa=lambda t:(wr*0+(D(t)[0]-.3),D(t)[1],D(t)[2]+.02);scheibe(fa,glas,1,4,.08,.06)
        for s in (-1,1):
            kanten(huelle(4,lack,[[(X(s,fa(t)[0]+p),fa(t)[1],fa(t)[2]+q) for p,q in ((-.1,-.05),(.24,-.05),(.22,.05),(-.1,.06))] for t in lin(0,1,6)]),45)
        feld(4,lack,[[(C+w,dach(w,zr1)-.02-d,zr1+e) for w in lin(-wr+.15,wr-.15,12)] for d,e in ((0,.1),(.12,.2),(.24,.18))],(0,.4,1),.05);quader(4,dunkel,C-.5,C+.5,2.95,3.05,L-.08,L+.04,.02)
        wis=(C,yb+.15,zh+.12);rohr(4,dunkel,[wis,(C+1.4,yb+.5,zh+.02)],.035,5);feld(0,kst2,[[(C+w,y,L-.42) for w in lin(-wk,wk,4)] for y in (1.2,1.7)],(0,0,1),0)
    else:
        for w0,w1 in ((-wk+.32,-.02),(.02,wk-.32)):
            feld(4,lack,[[(C+w,y,L-.1) for w in lin(w0,w1,6)] for y in (1.8,2,3.4,yb,5.2)],(0,0,1),.07);feld(4,glas,[[(C+w,y,L-.09) for w in lin(w0+.35,w1-.35,5)] for y in (5.4,6.6,7.8)],(0,0,1),0)
            for a,b2 in ((w0,w0+.36),(w1-.36,w1)):quader(4,lack,C+a,C+b2,5.15,8.75,L-.17,L-.09,.02)
            quader(4,lack,C+w0,C+w1,7.8,8.8,L-.17,L-.09,.02);m=(w0+w1)/2;P=[(C+w0+.35,5.35),(C+w1-.35,5.35),(C+w1-.35,7.85),(C+w0+.35,7.85)];rohr(4,dunkel,[(x,y,L-.07) for x,y in P+[P[0]]],.05,5)
        quader(4,chrom,C+.1,C+.22,3.7,4.6,L-.06,L+.03,.02);[quader(4,dunkel,X(s,wk-.3),X(s,wk-.42),y,y+.35,L-.08,L+.0,.02) for s in (-1,1) for y in (2.4,8.0)]
        for s in (-1,1):feld(0,lack,[[(X(s,(wk-.3)+((W0-.12 if y<yb else wb+(wr-wb)*(y-yb)/(ho-yb))-(wk-.3))*k) ,y,L-.12) for k in (0,.5,1)] for y in (1.7,3,yb,6.5,8,ho)],(0,0,1),.06)
        feld(0,lack,[[(C+w,y,L-.13) for w in lin(-wr,wr,6)] for y in (8.75,ho,ho+.1)],(0,0,1),.06);lampenh(2.2,3.6,W0-.46,W0-.14)
stoss(0,stos,1.45,.6,.32,lambda w:L-.0-.42*(abs(w)/C)**5,C-.05);quader(0,rueck,C-.85,C+.85,1.28,1.62,L+.15,L+.19,.01);schrift(0,dunkel,{'kleinwagen':'TAL K 12','kombi':'TAL S 480','limousine':'K · 1','lieferwagen':'TAL B 77','einsatz':'K · 07'}[TYP],(C,1.45,L+.195),.28,'h',.008)
# ---- Türen
for s,b in ((-1,2),(1,3)):
    Z=[z for z in zliste(t0+.02,t1-.03,.5)];un=lambda z:unten(z,ys+.1)
    P=[[(X(s,breite(y:=un(z)+(yb-un(z))*t,z)),y,z) for z in Z] for t in YY]+[[(X(s,breite(yb,z)-.06),yb+.05,z) for z in Z],[(X(s,wb-.12),yb+.06,z) for z in Z]];feld(b,lack,P,(s,0,0),.05)
    feld(b,kst2 if not limo else sitzf,[[(X(s,W0-.32),max(un(z),y),z) for z in Z] for y in (ys+.12,yb*.55,yb*.8,yb+.04)],(-s,0,0),.03)
    va=lambda t:max(A(t)[2]+.2,t0+.05) if not bus else A(t)[2]+.22
    ga=lambda t,k:(X(s,wb+(wr-wb)*t+.03),yb+.06+(ho-yb-.05)*t,va(t)+(t1-.1-va(t))*k)
    feld(b,glas,[[ga(t,k) for k in lin(0,1,8)] for t in lin(0,1,6)],(s,0,0),0)
    R0=[ga(t,0) for t in lin(0,1,6)]+[ga(1,k) for k in (.3,.65,1)]+[ga(t,1) for t in (.66,.33,0)];rohr(b,lack if not limo else chrom,R0,.075,6);rohr(b,dunkel,[ga(.0,k) for k in lin(0,1,5)],.05,5)
    a0=max(t0+.1,za+RA+.05);leiste(b,zier,s,a0,t1-.08,yb*.55,.17 if not limo else .13)
    y=yb*.8;rohr(b,chrom if zier==chrom else dunkel,[(X(s,breite(y,t1-1)),y,t1-1.0),(X(s,breite(y,t1-1)+.1),y,t1-.9),(X(s,breite(y,t1-1)+.1),y,t1-.45),(X(s,breite(y,t1-1)),y,t1-.35)],.05,6)
    quader(b,sitzf,X(s,W0-.34),X(s,W0-.62),yb*.68,yb*.74,(t0+t1)/2,t1-.5,.04)
    m=ga(.12,.02);hs=.34 if not bus else .62;stab(b,dunkel,m,(m[0]+s*.38,m[1]+.12,m[2]-.05),.05,.05,6)
    q=(m[0]+s*.62,m[1]+.1+hs*.4,m[2]-.1);huelle(b,chrom if limo else dunkel if TYP!='kombi' else lack,[[(q[0]+a*.34*k,q[1]+c*hs*k,q[2]+z) for a,c in ((-.8,-1),(.8,-1),(1,-.7),(1,.7),(.8,1),(-.8,1),(-1,.7),(-1,-.7))] for z,k in ((-.2,.6),(-.1,.92),(.08,1))]);quader(b,stahl,q[0]-.29,q[0]+.29,q[1]-hs*.85,q[1]+hs*.85,q[2]+.08,q[2]+.1,0)
# ---- Innenraum
yf=ys+.12 if not bus else ys+.9
quader(0,dunkel,1.42,B-1.42,ys-.15,yf,zc+.1,min(zh,L-.3),0);quader(0,dunkel,.35,B-.35,ys-.15,yf,za+RA+.05,zb-RA-.05,0)
dz=LENK[2]-.42;dy=LENK[1]+.32
huelle(0,kst,[[(x,y,z) for y,z in ((dy-1.0,dz-.55),(dy-.75,dz-.12),(dy-.35,dz-.18),(dy-.12,dz-.45),(dy-.05,zc+.35),(dy-1.0,zc+.2))] for x in lin(.5,B-.5,6)])
if limo:quader(0,holz,.6,B-.6,dy-.62,dy-.42,dz-.16,dz-.08,.02)
huelle(0,kst,[[(x,y,z) for y,z in ((dy-.35,dz-.2),(dy+.18,dz-.22),(dy+.24,dz-.34),(dy+.16,dz-.8),(dy-.3,dz-.9))] for x in (H[0]-1.05,H[0]-.95,H[0]+.95,H[0]+1.05)])
UZ=dz-.2
for (x,y,_),t,mx in ((UHR[0],'km/h',8),(UHR[1],'U/min',4)):
    z=UZ;y=dy-.08
    huelle(0,dunkel,[[(x+.3*cos(2*pi*i/22),y+.25*sin(2*pi*i/22),zz) for i in range(22)] for zz in (z-.02,z+.015)]);reif(0,chrom,(x,y,z+.015),.31,.26,.018,'z',22,5)
    for i in range(mx+1):
        a=pi*(1.2-1.4*i/mx);c,q=cos(a),sin(a);stab(0,uhr,(x+c*.28,y+q*.225,z+.018),(x+c*.235,y+q*.19,z+.018),.008,.008,4)
        if i%2==0:schrift(0,uhr,str(i*20 if mx==8 else i),(x+c*.185,y+q*.145,z+.018),.06,'h',.001)
quader(0,uhr,C-.4,C+.4,dy-.75,dy-.63,dz-.14,dz-.1,0);quader(0,kst,C-.35,C+.35,yf,yf+.35,dz,H[2],.06);stab(0,stahl,(C,yf+.3,dz+.5),(C,yf+1.0,dz+.62),.035,.035,6);stab(0,kst,(C,yf+.95,dz+.6),(C,yf+1.15,dz+.64),.09,.08,8)
UZL=[(UHR[0][0],dy-.08,UZ+.03),(UHR[1][0],dy-.08,UZ+.03)]
for b,p in ((11,UZL[0]),(12,UZL[1])):
    groups[b].location=xyz(p);orig[b]=p;x,y,z=p;add(b,nadel,[(x-.01,y-.04,z),(x+.01,y-.04,z),(x+.004,y+.2,z),(x-.004,y+.2,z)],[(0,1,2,3)],False);stab(b,dunkel,(x,y,z-.01),(x,y,z+.015),.025,.025,8)
stab(0,kst,(H[0],LENK[1]-.35,dz-.4),(H[0],LENK[1]-.03,LENK[2]-.05),.1,.09,8)
def lr(a,r,h=0):
    n=Vector((0,.55,.835));q=Vector((0,.835,-.55));p=Vector((cos(a)*r,0,0))+q*sin(a)*r+n*h;return (LENK[0]+p.x,LENK[1]+p.y,LENK[2]+p.z)
rohr(5,kst,[lr(2*pi*i/28,.75) for i in range(30)],.05,6);[rohr(5,kst if not limo else holz,[lr(a,.1,.0),lr(a,.72)],.045,5) for a in (0,pi,-pi/2)];huelle(5,kst,[[lr(2*pi*i/12,r,h) for i in range(12)] for r,h in ((.12,-.08),(.18,.02),(.05,.06))])
def sitzb(x0,x1,z,y=None,lehne=2.0,kopf=True):
    y=y or H[1]-.42;n=9
    def pol(P):
        S=[]
        for i in range(n):
            t=i/(n-1);x=x0+(x1-x0)*t;e=.55 if i in (0,n-1) else 1;m=(P[0][0]+P[2][0])/2,(P[0][1]+P[2][1])/2;S.append([(x,m[0]+(a-m[0])*e,m[1]+(b-m[1])*e) for a,b in P])
        huelle(0,sitzf,S)
    pol([(y-.3,z-1.5),(y+.1,z-1.55),(y+.22,z-1.2),(y+.1,z+.1),(y-.3,z+.2)]);k=.55;pol([(y-.1,z+.15),(y+.3,z-.0),(y+lehne,z+k),(y+lehne+.05,z+k+.3),(y+.1,z+.5)]);quader(0,dunkel,x0+.15,x1-.15,yf,y-.25,z-1.3,z+.1,0)
    if kopf:
        for x in ([(x0+x1)/2] if x1-x0<2.6 else [x0+.9,x1-.9]):quader(0,sitzf,x-.4,x+.4,y+lehne+.15,y+lehne+.75,z+k+.05,z+k+.32,.1)
for s in (-1,1):sitzb(X(s,C-H[0])-.95,X(s,C-H[0])+.95,H[2]+.35)
if bus:
    feld(0,kst2,[[(C+w,y,t1+.3) for w in lin(-wr,wr,4)] for y in (yf,3,5,ho)],(0,0,-1),.05);quader(0,holz,.5,B-.5,yf-.02,yf+.06,t1+.4,L-.4,0)
    for i,(x,z) in enumerate(((1.7,15.5),(3.2,16.6),(5.8,15.8))):quader(0,(holz,holz2)[i%2],x-.7,x+.7,yf+.06,yf+1.3+.3*(i%2),z-.8,z+.8,.03)
else:sitzb(.75,B-.75,(t2 or zh-1.75)-.55 if t2 else zb+.1,lehne=1.7,kopf=limo)
if limo:
    for s in (-1,1):quader(0,holz,X(s,.35),X(s,.0),yf+.4,yf+1.5,H[2]+1.3,H[2]+1.7,.05)
rohr(0,stahl,[(C,ho-.05,zr0+.2),(C,ho-.32,zr0+.3)],.03,5);quader(0,kst,C-.55,C+.55,ho-.55,ho-.28,zr0+.3,zr0+.36,.03)
if TYP=='kombi':
    for s in (-1,1):rohr(0,stahl,[(X(s,wr-.25),yd-.05,zr0+1.2),(X(s,wr-.25),yd+.22,zr0+1.4),(X(s,wr-.25),yd+.22,zr1-.6),(X(s,wr-.25),yd-.05,zr1-.4)],.055,6)
    [rohr(0,stahl,[(C-wr+.25,yd+.22,z),(C+wr-.25,yd+.22,z)],.05,6) for z in (zr0+2.2,zr1-1.6)]
if bus:
    def tafel(s):
        # Aufschrift liegt auf der geneigten Seitenwand
        for text,yy,hh,zz in (('BÄCKEREI',7.45,1.0,13.0),('TALBLICK',6.25,1.0,13.0),('Brot seit 1931',5.25,.55,13.0)):
            c=bpy.data.curves.new('t','FONT');c.body=text;c.size=hh;c.align_x='CENTER';c.align_y='CENTER';c.resolution_u=2;o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);bpy.context.view_layer.update();me=o.to_mesh()
            v=[(X(s,wb+(wr-wb)*(yy+p.co.y-yb)/(ho-yb)+.075),yy+p.co.y,zz-s*p.co.x) for p in me.vertices];f=[tuple(p.vertices) for p in me.polygons];f=[tuple(q) for q in f];o.to_mesh_clear();bpy.data.objects.remove(o)
            ob=add(0,braun,v,f,False);bm=bmesh.new();bm.from_mesh(ob.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0005)
            for q in bm.faces:
                if q.normal.x*s<0:q.normal_flip()
            bm.to_mesh(ob.data);bm.free()
    braun=mat('Autolack.schrift','5a2d17');tafel(1);tafel(-1)
# ---- Unterboden
for z in (za,zb):stab(0,dunkel,(1.2,R,z),(B-1.2,R,z),.12,.12,8)
quader(0,dunkel,1.3,B-1.3,ys-.4,ys,.7,L-.6,0);ax=B-1.5;rohr(0,stahl,[(ax-.6,.72,zc),(ax,.65,zc+2),(ax,.65,zb-RA-.3),(ax-.8,.75,zb),(ax,.7,zb+RA),(ax,.7,L+.12)],.1,6);stab(0,stahl,(ax,.66,zb-RA-2.6),(ax,.66,zb-RA-.7),.26,.26,10)
# ---- Räder
br=.42 if not limo else .48;ri=R*.62
TY=[(-br*.86,ri),(-br,ri*1.12),(-br*1.04,R*.83),(-br*.96,R*.94),(-br*.72,R*.985),(br*.72,R*.985),(br*.96,R*.94),(br*1.04,R*.83),(br,ri*1.12),(br*.86,ri)]
for k,(x,y,z) in enumerate(RR):
    b=6+k;s=-1 if k%2==0 else 1;drehteil(b,gummi,x,y,z,s,TY,34)
    for i in range(34):
        a=2*pi*i/34;c,d=cos(a),sin(a);v=[]
        for u,w in ((-br*.8,-.045),(br*.8,-.02),(br*.8,.045),(-br*.8,.02)):r=R*1.0;v.append((x+u,y+r*c-d*w,z+r*d+c*w))
        ob=add(b,gummi,v,[(0,1,2,3)],False)
        n=ob.data.polygons[0].normal
        if n.dot(Vector(xyz((0,c,d))))<0:ob.data.flip_normals()
    drehteil(b,felge,x,y,z,s,[(-br*.8,ri*1.02),(br*.82,ri*1.02),(br*.9,ri*1.04),(br*.88,ri*.97),(br*.5,ri*.9),(br*.35,ri*.72),(br*.62,ri*.42),(br*.7,ri*.05),(br*.3,ri*.05),(-br*.5,ri*.9)],28)
    if limo:drehteil(b,chrom,x,y,z,s,[(br*.6,.03),(br*.62,ri*.62),(br*.8,ri*.6),(br*.98,ri*.3),(br*1.0,.03)],24);drehteil(b,lack2,x,y,z,s,[(br*.98,ri*1.16),(br*1.06,ri*1.2),(br*1.06,ri*1.34),(br*.98,ri*1.36)],34)
    else:
        for i in range(8 if TYP!='kombi' else 5):
            a=2*pi*i/(8 if TYP!='kombi' else 5);r=ri*.74;stab(b,dunkel,(x+s*br*.34,y+r*cos(a),z+r*sin(a)),(x+s*br*.47,y+r*cos(a),z+r*sin(a)),ri*(.11 if TYP!='kombi' else .2),ri*(.11 if TYP!='kombi' else .2),8)
        drehteil(b,dunkel if TYP=='kleinwagen' else chrom,x,y,z,s,[(br*.6,.03),(br*.62,ri*.25),(br*.84,ri*.2),(br*.86,.03)],14)
    stab(b,stahl,(x-s*br*.3,y,z),(x-s*br*.55,y,z),ri*.8,ri*.8,16)
if not wacht:add(10,dunkel,[(C,2,L/2),(C+.001,2,L/2),(C,2.001,L/2)],[(0,1,2)],False)
else:
    weiss=mat('Autolack.weiss','d8d6cf');rot=mat('Autolack.rot','9a1712');gitter=mat('Kunststoff.gitter','17181a')
    # Rundumleuchte auf eigenem Gelenk, dreht sich im Spiel
    zl=zr0+1.15;hl=dach(0,zl)+.42;groups[10].location=xyz((C,hl,zl));orig[10]=(C,hl,zl)
    for s in (-1,1):stab(0,gitter,(X(s,.62),hl-.5,zl),(X(s,.62),hl-.1,zl),.09,.09,8)
    quader(0,gitter,C-1.9,C+1.9,hl-.2,hl-.02,zl-.32,zl+.32,.05)
    for x0 in (0,):huelle(10,blink,[[(C+x0+q*cos(2*pi*i/22),hl+h,zl+q*sin(2*pi*i/22)) for i in range(22)] for q,h in ((.36,0),(.36,.34),(.3,.5),(.16,.6),(.02,.62))])
    stab(0,gitter,(C,hl-.05,zl),(C,hl+.06,zl),.42,.42,20)
    for s in (-1,1):
        quader(0,gitter,X(s,1.05),X(s,1.75),hl-.02,hl+.42,zl-.2,zl+.22,.06);drehen=[(X(s,1.4)+.2*cos(2*pi*i/16),hl+.2+.16*sin(2*pi*i/16)) for i in range(16)];huelle(0,stahl,[[(x,y,z) for x,y in drehen] for z in (zl-.21,zl-.24)])
    # Dachträger mit Reserverad und Kanistern
    yr=yd+.42
    for s in (-1,1):
        rohr(0,gitter,[(X(s,wr-.15),yr,z) for z in lin(zr0+2.2,zr1-.3,5)],.065,6);rohr(0,gitter,[(X(s,wr-.15),yr+.42,z) for z in lin(zr0+2.2,zr1-.3,5)],.06,6)
        for z in lin(zr0+2.2,zr1-.3,5):stab(0,gitter,(X(s,wr-.15),yd-.1,z),(X(s,wr-.15),yr+.42,z),.05,.05,6)
    for z in lin(zr0+2.2,zr1-.3,9):rohr(0,gitter,[(C-wr+.15,yr,z),(C+wr-.15,yr,z)],.05,6)
    for z in (zr0+2.2,zr1-.3):rohr(0,gitter,[(C-wr+.15,yr+.42,z),(C+wr-.15,yr+.42,z)],.06,6)
    P=[(q*cos(2*pi*i/26),h,q*sin(2*pi*i/26)) for q,h in () for i in range(26)]
    huelle(0,gummi,[[(C-.9+q*cos(2*pi*i/28),yr+.08+h,13.9+q*sin(2*pi*i/28)) for i in range(28)] for q,h in ((.8,.1),(1.3,0),(1.5,.15),(1.5,.6),(1.3,.75),(.8,.65),(.78,.4),(.1,.4))])
    for i in range(2):quader(0,rot,C+1.0,C+1.9,yr+.06,yr+1.3,12.6+i*1.0,13.4+i*1.0,.12);quader(0,gitter,C+1.35,C+1.55,yr+1.3,yr+1.42,12.8+i,13.2+i,.03)
    # Rammbügel mit Zusatzscheinwerfern an der Stoßstange
    for s in (-1,1):rohr(13,gitter,[(X(s,1.55),1.2,-.35),(X(s,1.55),2.2,-.62),(X(s,1.5),3.5,-.5),(X(s,1.2),3.85,-.42)],.13,8);rohr(13,gitter,[(X(s,1.55),1.7,-.52),(X(s,3.0),1.75,-.42),(X(s,3.35),2.4,-.3),(X(s,3.2),3.2,-.22),(X(s,1.52),3.4,-.5)],.085,7)
    for y in (2.0,2.9,3.85):rohr(13,gitter,[(C+w,y,-.62+.1*(y>3)+.1*(y>3.5)) for w in lin(-1.5 if y<3.5 else -1.2,1.5 if y<3.5 else 1.2,5)],.1,8)
    for s in (-1,1):
        x=X(s,.72);huelle(13,gitter,[[(x+q*cos(2*pi*i/18),4.2+q*sin(2*pi*i/18),z) for i in range(18)] for q,z in ((.12,-.1),(.34,-.3),(.38,-.55))]);huelle(13,licht,[[(x+q*cos(2*pi*i/18),4.2+q*sin(2*pi*i/18),z) for i in range(18)] for q,z in ((.35,-.54),(.33,-.6),(.05,-.63))])
    # Kotflügelverbreiterung, Trittbrett, Schutzgitter hinten
    for s in (-1,1):
        for c in (za,zb):
            Aw=[pi*(.06+.88*i/22) for i in range(23)];feld(0,gitter,[[(X(s,breite(max(ys,R+RA*sin(a)),c-RA*cos(a))+d),max(ys-.1,R+(RA+o)*sin(a)),c-(RA+o)*cos(a)) for a in Aw] for d,o in ((.0,.3),(.16,.2),(.17,.02),(.0,-.02))],(s,.3,0),.03)
        rohr(0,gitter,[(X(s,W0-.1),.95,za+RA+.1),(X(s,W0+.12),.9,za+RA+.5),(X(s,W0+.12),.9,zb-RA-.5),(X(s,W0-.1),.95,zb-RA-.1)],.12,8)
        fw=lambda y,z:(X(s,wb+(wr-wb)*(y-yb)/(ho-yb)+.12),y,z)
        for z in lin(t2+.5,D(.5)[2]-1.2,7):rohr(0,gitter,[fw(y,z) for y in (yb+.15,ho-.25)],.03,5)
        for y in (yb+.15,(yb+ho)/2,ho-.25):rohr(0,gitter,[fw(y,z) for z in (t2+.35,D(.5)[2]-1.05)],.04,5)
    # Roter Streifen und Schrift
    def schild(s,text,yy,hh,zz,b,m):
        c=bpy.data.curves.new('t','FONT');c.body=text;c.size=hh;c.align_x='CENTER';c.align_y='CENTER';c.resolution_u=2;c.space_character=1.12;c.offset=.012;o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);bpy.context.view_layer.update();me=o.to_mesh()
        v=[(X(s,breite(yy+p.co.y,zz-s*p.co.x)+.05),yy+p.co.y,zz-s*p.co.x) for p in me.vertices];f=[tuple(p.vertices) for p in me.polygons];o.to_mesh_clear();bpy.data.objects.remove(o)
        ob=add(b,m,v,f,False);bm=bmesh.new();bm.from_mesh(ob.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0005)
        for q in bm.faces:
            if q.normal.x*s<0:q.normal_flip()
        bm.to_mesh(ob.data);bm.free()
    for s,b in ((-1,2),(1,3)):
        schild(s,'THORN',3.42,.8,7.36,b,weiss);schild(s,'WERKSCHUTZ',3.42,.36,10.7,0,weiss)
        leiste(b,rot,s,za+RA+.35 if za+RA+.35>t0+.1 else t0+.1,t1-.08,2.72,.2,.045);leiste(0,rot,s,t1+.08,zb-RA-.4,2.72,.2,.045)
bpy.context.view_layer.update();bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/(TYP+'.blend')),compress=True)
if 'bild' in sys.argv:
    sc=bpy.context.scene;sc.render.engine='BLENDER_WORKBENCH';sh=sc.display.shading;sh.light='STUDIO';sh.color_type='MATERIAL';sh.show_cavity=True;sh.show_shadows=True;sc.render.resolution_x=900;sc.render.resolution_y=560
    alt=lack.diffuse_color[:];lack.diffuse_color={'kleinwagen':(.36,.05,.03,1),'kombi':(.10,.19,.12,1),'limousine':(.02,.02,.024,1),'lieferwagen':(.55,.53,.46,1),'einsatz':(.012,.013,.016,1)}[TYP];glas.diffuse_color=(*glas.diffuse_color[:3],.25)
    cam=bpy.data.objects.new('k',bpy.data.cameras.new('k'));sc.collection.objects.link(cam);sc.camera=cam
    import os
    for n,p,t,l in (('vorn',(-10,7,-10),(C,2.8,L*.42),45),('hinten',(-8,8,L+11),(C,2.8,L*.58),45),('seite',(-27,4.2,L/2),(C,3,L/2),48),('innen',(H[0],H[1]+3.02,H[2]-.42),(H[0]+.5,H[1]+2.3,H[2]-5),18)):
        cam.location=xyz(p);cam.data.lens=l;cam.data.clip_start=.05;cam.rotation_euler=(Vector(xyz(t))-Vector(xyz(p))).to_track_quat('-Z','Y').to_euler();sc.render.filepath=os.path.join(os.environ['TEMP'],'wg_'+TYP+'_'+n+'.png');bpy.ops.render.render(write_still=True)
    lack.diffuse_color=alt;glas.diffuse_color=(*glas.diffuse_color[:3],1)
runpy.run_path(str(root/'export.py'))
# Maße für spiel/wagen.js an die Modelldatei hängen
r3=lambda v:[round(q,3) for q in v]
M=dict(typ=TYP,B=B,L=L,R=R,za=za,zb=zb,ys=ys,yb=yb,yd=yd,zc=zc,zr0=zr0,zr1=zr1,zh=zh,t0=t0,t1=t1,lx=lx,ly=round(ly,3),ax=ax,H=r3(H),ort=[r3(o) for o in orig],
 k4=dict(h=[round(hw,2),.12,round((L-zh)/2-.2,2)],c=[0,0,round((L-zh)/2,2)]) if heck=='stufe' else dict(h=[round(W0-.5,2),round((yd-1.9)/2,2),.15],c=[0,round((yd-1.9)/2,2),-.1]))
p=root.parent/'inhalt/js'/(TYP+'-mesh.js');s=p.read_text(encoding='utf8').rstrip()+'\nconst '+TYP.upper()+'_MASS='+json.dumps(M,separators=(',',':'))+';\n';p.write_text(s,encoding='utf8',newline='\n')
