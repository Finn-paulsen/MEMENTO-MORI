"""Der Truck als glattes Modell. Maße in Spielvoxeln wie in spiel/truck.js: x 0..10, y nach oben, z 0 vorn bis 24 hinten.
Aufruf: blender -b --factory-startup --python-exit-code 1 -P blender/truck.py   (-- bild  rendert nur Vorschaubilder dazu)
Gelenke: 0 Aufbau, 1 Haube, 2/3 Tür links/rechts, 4 Heckklappe, 5 Lenkrad, 6-9 Räder, 10 Seiltrommel, 11 Tachonadel, 12 Drehzahlnadel, 13 Stoßstange vorn"""
import sys,runpy
from pathlib import Path
exec(compile((Path(__file__).resolve().parent/'basis.py').read_text(encoding='utf8'),'basis.py','exec'))
from math import sqrt,asin
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
RAD=[(.95,0,4.5),(9.05,0,4.5),(.95,0,19.5),(9.05,0,19.5)]
LENK=(2.9,5.2,9.35);TROMMEL=(5,4.25,15.8);UHR=[(2.35,5.42,8.42),(3.45,5.42,8.42)]
orig=[(5,2,12),(5,5.3,6.95),(.3,3,7.5),(9.7,3,7.5),(5,2.75,23.85),LENK,*RAD,TROMMEL,*UHR,(5,1.7,.2)]
NAMEN=['Aufbau','Haube','Tuer.L','Tuer.R','Heckklappe','Lenkrad','Rad.VL','Rad.VR','Rad.HL','Rad.HR','Trommel','Nadel.Tempo','Nadel.Drehzahl','Stossstange']
groups=[]
for i,o in enumerate(orig):
    g=bpy.data.objects.new(NAMEN[i],None);bpy.context.collection.objects.link(g);g.location=xyz(o);g.empty_display_size=.4;g['joint']=i;groups.append(g)
bpy.context.scene['typ']='truck'
exec(compile((root/'teile.py').read_text(encoding='utf8'),'teile.py','exec'))
# ---- Seitenlinie
RA,YA=2.85,.5;ZR=[4.5,19.5]
def breite(y,z):
    # halbe Breite der Karosserie: Bauch auf Höhe der Sicke, unten und oben eingezogen, vorn gerundet
    w=4.92-.05*((y-3.7)/1.4)**2-(.16*max(0,(2.2-y)/1.4)**1.5)
    if y>4.05:w-=.055
    if z<1.7:w-=.42*((1.7-z)/1.5)**2.2
    if z>23:w-=.12*((z-23)/1)**2
    return w
def unten(z,sch=1.0):
    for c in ZR:
        d=abs(z-c)
        if d<RA:return max(sch,YA+sqrt(RA*RA-d*d))
    return sch
def zliste(a,b,fein=.34):
    L=set()
    for c in ZR:
        for i in range(29):
            z=c-RA*cos(pi*i/28)*.9999
            if a<z<b:L.add(round(z,4))
    z=a
    while z<b:
        if all(abs(z-c)>RA for c in ZR):L.add(round(z,4))
        z+=fein
    L=sorted(L|{a,b});R=[L[0]]
    for q in L[1:]:
        if q-R[-1]>.03 or q==b:R.append(q)
    return R
YY=[0,.12,.25,.38,.5,.62,.74,.8,.84,.92,1]
def seite(b,m,s,z0,z1,oben,sch=1.0,ueber=None,dick=.08):
    Z=zliste(z0,z1);P=[]
    for t in YY:
        P.append([(X(s,breite(y:=unten(z,sch)+(oben-unten(z,sch))*t,z)),y,z) for z in Z])
    for dw,dy in ueber or []:P.append([(X(s,breite(oben,z)-dw),oben+dy,z) for z in Z])
    return feld(b,m,P,(s,.25,0),dick)
def bogen(s,c):
    # Radlauf: Lippe außen, dunkle Schale innen
    A=[pi*i/30 for i in range(31)];P=[]
    lip=[(X(s,breite(max(1.0,YA+RA*sin(a)),c-RA*cos(a))+.02),max(1.0,YA+(RA-.02)*sin(a)),c-(RA-.02)*cos(a)) for a in A];rohr(0,lack,lip,.105,8)
    feld(0,dunkel,[[(X(s,w),max(.95,YA+RA*sin(a)),c-RA*cos(a)) for a in A] for w in (4.8,4.2,3.4,2.5)],(0,1,0),.05)
    if c>10:feld(0,dunkel,[[(X(s,2.5),max(.95,YA+RA*sin(a)*k),c-RA*cos(a)*k) for a in A] for k in (.02,.5,1)],(s,0,0),.05)
UEBER=[(.04,.13),(.13,.23),(.28,.29),(.6,.32),(1.06,.33)]
for s in (-1,1):
    seite(0,lack,s,.34,7.42,4.95,1.25,UEBER);[bogen(s,c) for c in ZR]
    # Ecke hinter der Tür, Schweller, Ladebord mit umgelegter Kante
    seite(0,lack,s,12.86,14.0,5.02,1.0,[(.05,.08),(.16,.1),(.4,.1)]);quader(0,lack,X(s,4.72),X(s,4.1),.62,1.12,7.3,14.05,.08)
    seite(0,lack,s,14.12,23.78,4.9,1.1,[(.02,.1),(.08,.17),(.2,.2),(.5,.2),(.57,.12)])
    Z=lin(14.15,23.7,24);feld(0,lack,[[(X(s,4.36),y,z) for z in Z] for y in (2.9,3.5,4.2,5.02)],(-s,0,0),.06)
    # Radkasten auf der Ladefläche
    huelle(0,lack,[[(X(s,w),y,z) for w,y in ((4.4,2.8),(4.4,h),(3.15,h),(2.95,h-.15),(2.95,2.8))] for z,h in ((16.55,2.95),(16.8,3.42),(17.4,3.62),(21.6,3.62),(22.2,3.42),(22.45,2.95))],False)
    for z in (15.0,18.2,22.9):quader(0,stahl,X(s,4.44),X(s,4.68),5.08,5.2,z-.14,z+.14,.03)
    # Zierleiste, Schmutzfänger, Trittbrett
    for a,b2 in ((7.02,7.4),(12.88,13.98),(14.2,16.5),(22.5,23.7),(.75,1.5)):feld(0,chrom,[[(X(s,breite(y,z)+d),y,z) for z in lin(a,b2,max(2,int((b2-a)*2)))] for y,d in ((2.42,.01),(2.46,.07),(2.6,.07),(2.64,.01))],(s,0,0),0)
    for c in ZR:quader(0,dunkel,X(s,4.75),X(s,3.2),-.35,1.15,c+RA+.05,c+RA+.13,.02)
    rohr(0,stahl,[(X(s,4.9),.42,7.9),(X(s,5.05),.42,8.2),(X(s,5.05),.42,12.6),(X(s,4.9),.42,12.9)],.13);[rohr(0,stahl,[(X(s,5.0),.42,z),(X(s,3.6),.9,z)],.09,6) for z in (8.6,12.2)]
# ---- Front
def frontz(w):return .34+.62*(abs(w)/4.55)**4*.55
W=lin(-4.5,4.5,36)
feld(0,lack,[[(5+w,y,frontz(w)+d) for w in W] for y,d in ((4.5,.0),(4.72,-.03),(4.92,.02),(5.06,.12),(5.16,.3))],(0,.3,-1),.07)
feld(0,lack,[[(5+w,y,frontz(w)+d) for w in W] for y,d in ((1.15,.35),(1.4,.12),(1.75,.02),(2.2,0),(2.32,.05))],(0,-.1,-1),.07)
feld(0,dunkel,[[(5+w,y,frontz(w)+.42) for w in W] for y in (2.2,3.4,4.6)],(0,0,-1),.05)
for y in lin(2.55,4.3,6):rohr(0,chrom,[(5+w,y,frontz(w)+.12) for w in lin(-2.72,2.72,14)],.062,6)
for w in lin(-2.4,2.4,6):rohr(0,stahl,[(5+w,2.42,frontz(w)+.18),(5+w,4.42,frontz(w)+.18)],.045,6)
rohr(0,chrom,[(5+w,4.47,frontz(w)-.02) for w in lin(-4.4,4.4,30)],.09);rohr(0,chrom,[(5+w,2.36,frontz(w)-.02) for w in lin(-4.4,4.4,30)],.09)
for s in (-1,1):
    x=X(s,3.6);z=frontz(3.6)
    feld(0,lack,[[(X(s,w),y,frontz(w)+.08) for w in lin(2.76,4.5,8)] for y in (2.36,3,3.6,4.47)],(0,0,-1),.06)
    def scheibe(m,r0,r1,z0,z1,n=32):huelle(0,m,[[(x+r*cos(2*pi*i/n),3.52+r*sin(2*pi*i/n),zz) for i in range(n)] for r,zz in ((r0,z0),(r1,z1))])
    reif(0,chrom,(x,3.52,z-.06),.72,.72,.11,'z',36,10);scheibe(stahl,.66,.66,z+.05,z-.02)
    # Streuscheibe leicht gewölbt
    huelle(0,licht,[[(x+r*cos(2*pi*i/32),3.52+r*sin(2*pi*i/32),zz) for i in range(32)] for r,zz in ((.62,z-.02),(.62,z-.08),(.5,z-.16),(.3,z-.21),(.06,z-.225))])
    for k in (-.3,-.1,.1,.3):quader(0,rueck,x+k-.012,x+k+.012,3.1,3.94,z-.21+abs(k)*.18,z-.17+abs(k)*.18,0)
    quader(0,blink,X(s,3.1),X(s,4.1),2.46,2.72,z-.07,z+.05,.05)
    for y in (2.4,): pass
schrift(0,chrom,'SCHUTT',(5,4.76,.33),.3,'v',.03)
# Stoßstange vorn: eigenes Teil
def stoss(b,m,y,h,t,zf,zz,w1,n=30):
    S=[]
    for w in lin(-w1,w1,n):
        z=zf(w);S.append([(5+w,y+a*h,z+c*t) for a,c in ((-.5,.5),(-.5,-.25),(-.3,-.5),(.3,-.5),(.5,-.25),(.5,.5))])
    kanten(huelle(b,m,S),50)
stoss(13,chrom,1.75,.92,.42,lambda w:-.42+.95*(abs(w)/5.0)**5,0,5.0)
for s in (-1,1):
    quader(13,stahl,X(s,2.3),X(s,2.0),1.45,2.0,-.3,.6,.03);quader(13,dunkel,X(s,1.62),X(s,1.42),1.2,2.45,-.78,-.55,.05);stab(13,rueck,(X(s,3.2),1.75,-.6),(X(s,3.2),1.75,-.72),.22,.2,16);reif(13,stahl,(X(s,2.3),1.25,-.55),.17,.17,.05,'x',14,6)
quader(13,rueck,4.0,6.0,1.52,1.98,-.7,-.655,.02);schrift(13,dunkel,'SCH-UT 73',(5,1.75,-.7),.36,'v',.012)
# ---- Haube
def haube(w,z):
    t=max(0,min(1,(z-.42)/.8));k=1-(1-t)**2.2
    return 5.3+.02*(z/7)+.24*(1-(w/3.85)**2)*k+(.1*max(0,1-(abs(w)/1.7)**4)*k)-.2*(1-k)
feld(1,lack,[[(5+w,haube(w,z),z) for w in lin(-3.78,3.78,32)] for z in [.42,.47,.56,.7,.9]+lin(1.25,6.9,18)],(0,1,0),.09)
for s in (-1,1):
    for j in range(5):quader(1,dunkel,X(s,2.3),X(s,3.2),haube(2.75,5+.28*j)+.0,haube(2.75,5+.28*j)+.035,5+.28*j,5.1+.28*j,.01)
rohr(1,chrom,[(5,haube(0,z)+.03,z) for z in lin(.5,6.8,14)],.045,6);huelle(1,chrom,[[(5+a*.09,haube(0,z)+h*c,z) for a,c in ((-1,0),(0,1),(1,0))] for z,h in ((.62,.02),(.8,.34),(1.35,.06))],False)
# Motorraum, Spritzwand und Windlauf
quader(0,dunkel,1.4,8.6,1.6,1.75,.8,7,.02);huelle(0,stahl,[[(5+a,y,z) for a,y in ((-1.1,2),(1.1,2),(1.3,4.3),(.7,4.75),(-.7,4.75),(-1.3,4.3))] for z in (2.2,6.2)],False);stab(0,ocker,(5,4.85,3.0),(5,5.05,3.0),1.0,1.0,24);stab(0,dunkel,(5,3.4,1.55),(5,3.4,1.7),1.3,1.3,20);quader(0,dunkel,7.2,8.4,2,4.3,4.8,6.2,.05);quader(0,dunkel,.9,9.1,1.9,5.1,6.95,7.1,.02)
for a in range(6):rohr(0,dunkel,[(5.9,4.5,2.6+.55*a),(6.5,4.3,2.6+.55*a),(6.9,3.4,3.2+.4*a)],.06,5)
feld(0,lack,[[(5+w,y,z) for w in lin(-4.32,4.32,20)] for y,z in ((5.2,6.97),(5.29,7.08),(5.3,7.35),(5.26,7.62))],(0,1,0),.06)
feld(0,lack,[[(5+w,5.0+(haube(w,6.9)-.05-5.0)*t,6.97) for w in lin(-3.9,3.9,24)] for t in (0,.5,1)],(0,0,1),.05)
for j in range(14):quader(0,dunkel,3.1+.28*j,3.24+.28*j,5.28,5.33,7.1,7.3,0)
# ---- Kabine
def saeule(t):return (4.36-.66*t,5.28+3.22*t,7.5+1.42*t)   # A-Säule: halbe Breite, Höhe, Tiefe
def heck(t):return (4.5-.72*t,5.1+3.42*t,13.92-.42*t)
def dach(w,z):
    k=max(0,1-(abs(w)/3.98)**5);q=min(1,(z-8.62)/.7,(13.78-z)/.6);q=max(0,q);q=1-(1-q)**2
    return 8.32+.36*k*(.35+.65*q)+.16*(1-(w/4)**2)*q
feld(0,lack,[[(5+w,dach(w,z),z) for w in [-4.0,-3.97,-3.9,-3.78]+lin(-3.5,3.5,22)+[3.78,3.9,3.97,4.0]] for z in [8.62,8.68,8.8,9.0]+lin(9.35,13.1,13)+[13.4,13.6,13.72,13.78]],(0,1,0),.07)
feld(0,himmel,[[(5+w,dach(w,z)-.16,z) for w in lin(-3.8,3.8,14)] for z in lin(8.8,13.6,10)],(0,-1,0),.02)
for s in (-1,1):
    def strebe(m,f,h,b1,b2,n=10):
        kanten(huelle(0,m,[[(X(s,f(t)[0]+a),f(t)[1],f(t)[2]+c) for a,c in h] for t in lin(b1,b2,n)]),45)
    strebe(lack,saeule,((.12,-.02),(.12,.34),(-.14,.34),(-.2,-.02),(-.1,-.1),(.05,-.1)),-.03,1.03)
    strebe(lack,heck,((.12,-1.02),(.14,-.1),(.05,.06),(-.55,.06),(-.55,-.1),(-.02,-.14),(-.02,-1.02)),-.02,1.0)
    rohr(0,lack,[(X(s,3.92),8.42,z) for z in lin(8.95,13.5,10)],.13);rohr(0,stahl,[(X(s,4.03),8.47,z) for z in lin(9.1,13.4,6)],.05,6)
    quader(0,lack,X(s,4.55),X(s,4.2),2.0,5.15,12.9,13.95,.05)
# Rückwand mit Fensterrahmen
feld(0,lack,[[(5+w,y,13.98) for w in lin(-4.5,4.5,20)] for y in (2.0,3,4,5,5.55)],(0,0,1),.08);feld(0,lack,[[(5+w,y,heck((y-5.1)/3.42)[2]+.06) for w in lin(-3.7,3.7,14)] for y in (7.85,8.1,8.4)],(0,0,1),.07);feld(0,kst2,[[(5+w,y,13.8) for w in lin(-4.3,4.3,8)] for y in (2.2,4,5.5)],(0,0,-1),.03)
def ruecks(w,y):return heck((y-5.1)/3.42)[2]+.02
gummirand=lambda P,r=.07:rohr(0,dunkel,P+[P[0],P[1]],r,6)
gummirand([(5+w,5.6,ruecks(0,5.6)) for w in lin(-3.7,3.7,8)]+[(5+w,7.84,ruecks(0,7.84)) for w in lin(3.35,-3.35,8)])
feld(0,glas,[[(5+(3.72-.36*(y-5.6)/2.25)*k,y,ruecks(0,y)) for k in lin(-1,1,12)] for y in lin(5.6,7.85,6)],(0,0,1),0)
def front(k,t):
    w,y,z=saeule(t);return (5+(w-.1)*k,y,z-.34*(1-k*k)+.02)
feld(0,glas,[[front(k,t) for k in lin(-1,1,20)] for t in lin(.02,.965,10)],(0,.4,-1),0)
gummirand([front(k,.015) for k in lin(-1,1,14)]+[front(k,.97) for k in lin(1,-1,14)],.075)
for x0 in (2.2,5.6):
    rohr(0,dunkel,[(x0,5.36,7.2),(x0+.3,5.5,7.24),(x0+2.3,5.62,7.2)],.045,6);rohr(0,dunkel,[(x0+.5,5.5,7.17),(x0+2.9,5.62,7.17)],.035,5)
# ---- Türen
for s,b in ((-1,2),(1,3)):
    Z=lin(7.5,12.78,17)
    feld(b,lack,[[(X(s,breite(y,z)),y,z) for z in Z] for y in [1.18+(5.02-1.18)*t for t in YY]]+[[(X(s,breite(5.02,z)-.1),5.12,z) for z in Z],[(X(s,breite(5.02,z)-.3),5.14,z) for z in Z]],(s,0,0),.07)
    feld(b,kst2,[[(X(s,4.42-(.04 if 2.2<y<4.6 else 0)),y,z) for z in Z] for y in (1.25,2.2,2.3,3.4,4.5,4.6,5.14)],(-s,0,0),.04);quader(b,kst,X(s,4.8),X(s,4.4),1.18,5.05,7.5,7.58,.02);quader(b,kst,X(s,4.8),X(s,4.4),1.18,5.05,12.7,12.78,.02);quader(b,kst,X(s,4.8),X(s,4.4),1.18,1.26,7.5,12.78,.02)
    # Fensterrahmen entlang A-Säule, Dach und B-Säule
    R=[(X(s,4.5),5.1,7.98),(X(s,4.2),6.4,8.52),(X(s,3.98),7.7,9.06),(X(s,3.94),8.12,9.28),(X(s,3.93),8.24,9.6),(X(s,3.93),8.24,12.3),(X(s,3.96),8.1,12.58),(X(s,4.2),6.6,12.66),(X(s,4.5),5.1,12.72)]
    rohr(b,lack,R,.12,8);rohr(b,dunkel,[(X(s,4.44),5.18,z) for z in lin(8.05,12.65,6)],.07,6);rohr(b,chrom,[(X(s,4.68),5.16,z) for z in lin(7.6,12.7,8)],.05,6)
    def sch(y,u):
        vorn=8.0+(y-5.1)*.415 if y<7.9 else 9.16+(y-7.9)*.9;return (X(s,4.48-(y-5.1)*.178),y,vorn+(12.68-vorn)*u)
    feld(b,glas,[[sch(y,u) for u in lin(0,1,12)] for y in lin(5.12,8.18,9)],(s,0,0),0);rohr(b,dunkel,[(X(s,4.32),5.15,8.95),(X(s,3.98),8.2,9.3)],.05,6)
    feld(b,chrom,[[(X(s,breite(y,z)+d),y,z) for z in lin(7.56,12.72,10)] for y,d in ((2.42,.01),(2.46,.07),(2.6,.07),(2.64,.01))],(s,0,0),0)
    rohr(b,chrom,[(X(s,4.86),4.42,11.75),(X(s,5.0),4.44,11.85),(X(s,5.0),4.44,12.4),(X(s,4.86),4.42,12.5)],.065,8);stab(b,chrom,(X(s,4.86),4.2,12.35),(X(s,4.93),4.2,12.35),.08,.07,10)
    rohr(b,chrom,[(X(s,4.36),4.1,9.6),(X(s,4.24),4.1,9.6),(X(s,4.22),3.8,9.35),(X(s,4.08),3.8,9.35)],.045,6);quader(b,leder,X(s,4.4),X(s,3.98),3.75,3.98,10.0,12.2,.08);quader(b,chrom,X(s,4.36),X(s,4.24),4.35,4.45,11.6,12.0,.02)
    # Spiegel
    rohr(b,chrom,[(X(s,4.62),5.2,8.35),(X(s,5.25),5.7,8.1),(X(s,5.45),6.0,8.1)],.05,6);rohr(b,chrom,[(X(s,4.4),6.3,8.55),(X(s,5.45),6.55,8.12)],.04,6)
    huelle(b,chrom,[[(X(s,5.45)+a*.36*k,6.25+c*.62*k,z) for a,c in ((-.8,-1),(.8,-1),(1,-.8),(1,.8),(.8,1),(-.8,1),(-1,.8),(-1,-.8))] for z,k in ((7.86,.7),(7.92,.95),(8.12,1))]);quader(b,stahl,X(s,5.45)-.32,X(s,5.45)+.32,5.67,6.83,8.12,8.14,.01)
if 1:schrift_seite=None
# ---- Innenraum
quader(0,dunkel,.7,9.3,1.95,2.2,7.1,13.8,.04)
huelle(0,kst,[[(x,y,z) for y,z in ((4.1,8.75),(4.3,8.95),(4.7,8.8),(5.12,8.4),(5.28,8.05),(5.3,7.5),(4.1,7.3),(3.8,8.1))] for x in lin(.75,9.25,10)]);quader(0,leder,.8,9.2,4.68,4.74,8.6,8.87,.02)
huelle(0,kst,[[(x,y,z) for y,z in ((5.0,8.42),(5.78,8.4),(5.9,8.32),(5.88,8.0),(5.0,7.7))] for x in (1.55,1.7,4.1,4.25)])
for (x,y,z),t,mx in ((UHR[0],'km/h',12),(UHR[1],'U/min',4)):
    huelle(0,dunkel,[[(x+.36*cos(2*pi*i/28),y+.02+.29*sin(2*pi*i/28),zz) for i in range(28)] for zz in (z-.02,z+.02)]);reif(0,chrom,(x,y+.02,z+.02),.37,.3,.025,'z',28,6)
    for i in range(mx+1):
        a=pi*(1.2-1.4*i/mx);c,q=cos(a),sin(a);stab(0,uhr,(x+c*.33,y+q*.26,z+.024),(x+c*.285,y+q*.225,z+.024),.0085,.0085,5)
        if mx==4 or i%2==0:schrift(0,uhr,str(i*10 if mx==12 else i),(x+c*.235,y+q*.18,z+.024),.062,'h',.002)
    schrift(0,uhr,t,(x,y-.13,z+.024),.05,'h',.002)
for b,(x,y,z) in ((11,UHR[0]),(12,UHR[1])):add(b,nadel,[(x-.012,y-.05,z+.05),(x+.012,y-.05,z+.05),(x+.004,y+.24,z+.05),(x-.004,y+.24,z+.05)],[(0,1,2,3)],False);stab(b,dunkel,(x,y,z+.03),(x,y,z+.06),.03,.03,10)
quader(0,kst,4.7,6.3,4.2,4.66,8.7,8.96,.03);quader(0,uhr,4.95,6.05,4.42,4.56,8.96,8.975,0);[stab(0,chrom,(x,4.32,8.95),(x,4.32,9.05),.06,.05,10) for x in (4.9,6.1)];quader(0,kst2,6.7,8.9,4.2,4.62,8.7,8.94,.03);quader(0,chrom,7.65,7.95,4.4,4.46,8.94,8.98,.01)
stab(0,kst,(2.9,4.55,8.4),(2.9,5.15,9.28),.13,.11,12)
# Lenkrad: in Ruhe zum Fahrer geneigt, Achse (0,.63,.78)
def lr(a,r,h=0):
    u=(cos(a)*r,sin(a)*r);n=Vector((0,.55,.835));q=Vector((0,.835,-.55));p=Vector((u[0],0,0))+q*u[1]+n*h;return (LENK[0]+p.x,LENK[1]+p.y,LENK[2]+p.z)
rohr(5,kst,[lr(2*pi*i/36,.92) for i in range(38)],.062,8);[rohr(5,stahl,[lr(a,.12,.0),lr(a,.5,-.03),lr(a,.9)],.045,6) for a in (0,pi,-pi/2)];huelle(5,kst,[[lr(2*pi*i/18,r,h) for i in range(18)] for r,h in ((.13,-.1),(.24,.02),(.2,.08),(.05,.1))]);huelle(5,chrom,[[lr(2*pi*i/14,r,h) for i in range(14)] for r,h in ((.09,.09),(.08,.12))])
rohr(0,chrom,[(4.7,2.2,9.3),(4.75,3.4,9.6),(4.9,4.0,9.9)],.05,8);oval(kst,4.9,4.08,9.92,.13,.13,.13,12,0) if 'oval' in globals() else stab(0,kst,(4.9,3.98,9.88),(4.92,4.22,9.95),.12,.09,12)
for x in (2.2,2.9,3.55):quader(0,dunkel,x-.17,x+.17,2.75,3.1,8.42,8.5,.03);rohr(0,stahl,[(x,2.95,8.4),(x,3.7,7.7)],.04,5)
# Sitzbank mit Pfeifen
def sitz(y0,z0,y1,z1,d,n=1):
    a=Vector((0,y0,z0));b=Vector((0,y1,z1));q=(b-a).normalized();nn=Vector((0,-q.z,q.y));S=[]
    for i in range(43):
        x=.95+8.1*i/42;r=.09*abs(cos(pi*i/3));e=.6 if i in(0,42) else 1
        L=[a,a+nn*(d-.12+r)*e+q*.05,a+nn*(d+r)*e+q*.25,b+nn*(d+r)*e-q*.25,b+nn*(d-.14+r)*e-q*.03,b];S.append([(x,p.y,p.z) for p in L])
    ob=huelle(0,leder,S);return ob
sitz(2.95,12.9,3.05,10.0,.62);sitz(6.35,13.55,3.2,12.75,.55)
quader(0,dunkel,1.1,8.9,2.2,3.0,10.3,12.9,.05)
for x in (2.9,7.1):quader(0,kst,x-1.1,x+1.1,8.12,8.2,9.0,9.7,.03)
rohr(0,chrom,[(5,8.5,8.95),(5,8.05,9.1)],.03,6);quader(0,kst,4.25,5.75,7.72,8.08,9.1,9.17,.04);quader(0,stahl,4.3,5.7,7.76,8.04,9.17,9.18,.0)
# ---- Ladefläche
for i in range(11):quader(0,(holz,holz2)[i%2],1.0+.73*i,1.0+.73*i+.7,2.78,2.96,14.12,23.72,.03)
for x in (1.0,3.18,5.37,7.56,8.98):quader(0,stahl,x-.05,x+.03,2.93,2.99,14.12,23.7,.01)
feld(0,lack,[[(5+w,y,14.16) for w in lin(-4.5,4.5,18)] for y in (2.0,3,4,5.0)],(0,0,1),.07);rohr(0,stahl,[(.75,5.12,14.2),(9.25,5.12,14.2)],.11,8)
# Überrollbügel mit Arbeitsscheinwerfern
rohr(0,stahl,[(.9,5.1,14.6),(.98,7.4,14.55),(1.3,8.75,14.5),(1.9,9.2,14.5),(8.1,9.2,14.5),(8.7,8.75,14.5),(9.02,7.4,14.55),(9.1,5.1,14.6)],.16,10);rohr(0,stahl,[(1.0,7.2,14.55),(9.0,7.2,14.55)],.1,8)
for x in (3.1,6.9):stab(0,dunkel,(x,9.55,14.75),(x,9.55,14.35),.3,.36,18);stab(0,licht,(x,9.55,14.36),(x,9.55,14.32),.31,.29,18)
# Winde
for x in (3.15,6.85):huelle(0,ocker,[[(x+a,y,z) for y,z in ((2.95,14.75),(2.95,16.85),(4.3,16.45),(4.85,15.95),(4.85,15.65),(4.3,15.15))] for a in (-.09,.09)],False)
quader(0,ocker,6.95,8.1,3.6,4.9,15.2,16.4,.12);quader(0,dunkel,8.1,8.2,3.8,4.7,15.35,16.25,.03);quader(0,stahl,3.1,6.9,2.95,3.08,14.7,16.9,.02)
stab(10,stahl,(3.2,4.25,15.8),(6.8,4.25,15.8),.22,.22,14)
for x in (3.38,6.62):stab(10,ocker,(x-.06,4.25,15.8),(x+.06,4.25,15.8),.88,.88,28);[stab(10,dunkel,(x-.07,4.25+.55*sin(a),15.8+.55*cos(a)),(x+.07,4.25+.55*sin(a),15.8+.55*cos(a)),.13,.13,8) for a in (0,pi/2,pi,-pi/2)]
rohr(10,seil,[(3.5+3.0*i/216,4.25+.6*cos(i*pi/9),15.8+.6*sin(i*pi/9)) for i in range(217)],.085,5)
# ---- Heck
Z=[23.86,23.9];feld(4,lack,[[(5+w,y,23.9+d) for w in lin(-4.28,4.28,30)] for y,d in ((2.75,-.02),(2.9,.02),(3.15,.02),(3.22,-.05),(4.5,-.05),(4.57,.02),(4.95,.02),(5.05,-.03),(5.08,-.12))],(0,0,1),.09)
feld(4,lack,[[(5+w,y,23.72) for w in lin(-4.28,4.28,12)] for y in (2.75,4,5.05)],(0,0,-1),.05);quader(4,chrom,4.3,5.7,4.72,4.86,23.93,24.0,.03);schrift(4,lack2,'ABRISS',(5,3.86,23.86),1.02,'h',.02)
for s in (-1,1):
    feld(0,lack,[[(X(s,w),y,23.8+.02*k) for k,w in enumerate((4.32,4.5,4.7,4.78))] for y in (1.6,2.6,3.6,4.9)],(0,0,1),.07)
    quader(0,chrom,X(s,4.36),X(s,4.84),3.0,4.85,23.82,23.94,.05);quader(0,brems,X(s,4.41),X(s,4.79),3.98,4.78,23.9,24.0,.05);quader(0,blink,X(s,4.41),X(s,4.79),3.52,3.92,23.9,24.0,.05);quader(0,rueck,X(s,4.41),X(s,4.79),3.07,3.46,23.9,24.0,.05)
    rohr(0,seil,[(X(s,4.3),4.7,23.7),(X(s,4.05),4.0,23.68),(X(s,4.2),2.95,23.7)],.04,5)
stoss(0,stahl,1.75,.8,.4,lambda w:24.25-.35*(abs(w)/4.9)**5,0,4.85);quader(0,rueck,2.0,3.9,1.52,1.98,24.44,24.48,.02);schrift(0,dunkel,'SCH-UT 73',(2.95,1.75,24.485),.35,'h',.008)
quader(0,ocker,4.6,5.4,1.45,2.1,23.7,24.5,.06);reif(0,ocker,(5,1.95,24.62),.34,.34,.1,'y',20,8)
feld(0,lack,[[(5+w,y,23.76) for w in lin(-4.4,4.4,8)] for y in (1.9,2.3,2.72)],(0,0,1),.06)
# ---- Rahmen und Unterboden
for s in (-1,1):
    quader(0,dunkel,X(s,2.35),X(s,1.95),.95,1.7,.5,23.9,.03)
    for c in ZR:
        for j in range(4):rohr(0,dunkel,[(X(s,2.7),1.05-.75*sin(pi*t)-.08*j,c+(2.3-.35*j)*(2*t-1)) for t in lin(0,1,8)],.05,4)
for z in (1.2,8,13.5,17,22):quader(0,dunkel,2.9,7.1,1.0,1.5,z-.15,z+.15,.02)
quader(0,dunkel,6.9,8.6,.75,1.9,9.2,12.6,.15);rohr(0,stahl,[(3.9,1.0,6),(3.6,.7,9),(3.6,.7,16),(3.2,1.0,17.2),(1.2,.95,22.6),(.55,.95,23)],.14,8);stab(0,stahl,(3.6,.7,10.5),(3.6,.7,13),.36,.36,14);stab(0,dunkel,(5,.9,6.5),(5,.5,18.9),.16,.16,10);quader(0,dunkel,4.2,5.8,.6,1.9,5.8,8.2,.1)
# ---- Räder
TY=[(-.62,1.38),(-.74,1.55),(-.8,1.8),(-.76,2.06),(-.62,2.2),(-.3,2.235),(.3,2.235),(.62,2.2),(.76,2.06),(.8,1.8),(.74,1.55),(.62,1.38)]
for k,(x,y,z) in enumerate(RAD):
    b=6+k;s=-1 if k%2==0 else 1;drehteil(b,gummi,x,y,z,s,TY,44)
    # Stollen
    for i in range(30):
        a=2*pi*i/30
        for q,o in ((-1,0),(1,.5)):
            a2=2*pi*(i+o)/30;c,d=cos(a2),sin(a2);t=(-d,c);v=[]
            for r in (2.18,2.3):
                for u,w in ((.06,-.075),(.74 if r<2.2 else .68,-.045),(.74 if r<2.2 else .68,.075),(.06,.05)):
                    v.append((x+q*u,y+r*c+t[0]*w,z+r*d+t[1]*w))
            ob=add(b,gummi,v,[(3,2,1,0),(4,5,6,7)]+[(j,(j+1)%4,(j+1)%4+4,j+4) for j in range(4)],False);bm=bmesh.new();bm.from_mesh(ob.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(ob.data);bm.free()
    drehteil(b,lack2,x,y,z,s,[(-.6,1.42),(.6,1.42),(.66,1.46),(.68,1.4),(.6,1.32),(.3,1.24),(.22,1.0),(.34,.72),(.42,.5),(.42,.05),(.2,.05),(.1,1.0),(-.6,1.3)],36)
    drehteil(b,chrom,x,y,z,s,[(.4,.05),(.4,.44),(.52,.42),(.66,.3),(.7,.12),(.71,.02)],24);drehteil(b,chrom,x,y,z,s,[(.64,1.36),(.7,1.4),(.7,1.47),(.62,1.47)],36)
    for i in range(8):
        a=2*pi*i/8;stab(b,dunkel,(x+s*.2,y+.99*cos(a),z+.99*sin(a)),(x+s*.262,y+.99*cos(a),z+.99*sin(a)),.17,.17,12)
    for i in range(6):a=2*pi*i/6+.2;stab(b,chrom,(x+s*.36,y+.58*cos(a),z+.58*sin(a)),(x+s*.5,y+.58*cos(a),z+.58*sin(a)),.07,.06,6)
    stab(b,dunkel,(x-s*.1,y,z),(x-s*(1.4 if k<2 else 4.0),y,z),.17,.17,10);stab(b,stahl,(x-s*.25,y,z),(x-s*.55,y,z),1.05,1.05,20)
    if k==2:stab(b,dunkel,(4.4,0,19.5),(5.6,0,19.5),.55,.55,14)
bpy.context.view_layer.update();bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'truck.blend'),compress=True)
if 'bild' in sys.argv:
    sc=bpy.context.scene;sc.render.engine='BLENDER_WORKBENCH';sc.display.shading.light='STUDIO';sc.display.shading.color_type='MATERIAL';sc.display.shading.show_cavity=True;sc.display.shading.show_shadows=True;sc.render.resolution_x=1000;sc.render.resolution_y=640
    glas.diffuse_color=(*glas.diffuse_color[:3],.25)
    cam=bpy.data.objects.new('k',bpy.data.cameras.new('k'));sc.collection.objects.link(cam);sc.camera=cam
    import os
    for n,p,t,l in (('vorn',(-13,9,-13),(5,3.4,10.5),45),('hinten',(-9,11,38),(5,3.2,13),45),('seite',(-34,5,12),(5,3.8,12),50),('innen',(2.9,7.2,11.2),(3.2,6.0,7),19),('front',(5,4,-22),(5,4,0),60)):
        cam.location=xyz(p);cam.data.lens=l;cam.data.clip_start=.05;cam.rotation_euler=(Vector(xyz(t))-Vector(xyz(p))).to_track_quat('-Z','Y').to_euler();sc.render.filepath=os.path.join(os.environ['TEMP'],'tr_'+n+'.png');bpy.ops.render.render(write_still=True)
    glas.diffuse_color=(*glas.diffuse_color[:3],1)
runpy.run_path(str(root/'export.py'))
