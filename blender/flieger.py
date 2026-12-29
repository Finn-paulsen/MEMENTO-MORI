"""Verkehrsflugzeug der Thorn Air. Maße in Spielvoxeln: x 0..172 (Mitte 86), y 0 ist der Boden, z 0 vorn bis 200 hinten.
Aufruf: blender -b --factory-startup --python-exit-code 1 -P blender/flieger.py -- [bild]
Gelenke: 0 außen, 1/2 Schaufelrad links/rechts, 3 Innenraum. Schreibt inhalt/js/flieger-mesh.js mit Modell und Voxelgerüst.
Fenster, Türen und Lackierung zeichnet der Shader in spiel/haut.js, sie stehen dort noch einmal als Zahlen."""
import sys,runpy,json
from pathlib import Path
R0=Path(__file__).resolve().parent
exec(compile((R0/'basis.py').read_text(encoding='utf8'),'basis.py','exec'))
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
CX=86;TWX=27;TWY=7.7;orig=[(0,0,0),(CX-TWX,TWY,58.6),(CX+TWX,TWY,58.6),(0,0,0),(0,0,0),(0,0,0),(0,0,0),(0,0,0)];groups=[]
for i,o in enumerate(orig):
    g=bpy.data.objects.new(['Aussen','Fan.L','Fan.R','Innen','Tuer.auf','Tuer.zu','Luke.auf','Luke.zu'][i],None);bpy.context.collection.objects.link(g);g.location=xyz(o);g['joint']=i;groups.append(g)
bpy.context.scene['typ']='flieger'
exec(compile((root/'teile.py').read_text(encoding='utf8'),'teile.py','exec'))
exec(compile((root/'voxel.py').read_text(encoding='utf8'),'voxel.py','exec'))
haut=mat('Flughaut','e8e8e4');weissl=mat('Fluglack.weiss','e4e5e2');graul=mat('Fluglack.grau','a9adb0');rotl=mat('Fluglack.rot','a3201a');dunl=mat('Fluglack.dunkel','2b2f36');wand=mat('Flugkabine','d9d4c6')
tepp=mat('Teppich','2c3a4c');teppf=mat('Teppich.rot','6b1c1a');laderaum=mat('Teppich.lade','85888a');lampe=mat('Leuchte','fff2dc');notl=mat('Leuchte.gruen','2fe07a');schirm=mat('Bildschirm','3fb4e8');schirm2=mat('Bildschirm.gruen','4be08a');schirm3=mat('Bildschirm.gelb','f0b23c')
tw=mat('Triebwerk','8f9499');twd=mat('Triebwerk.dunkel','2a2c30');lippe=mat('Triebwerk.lippe','d5d9dc');schaufel=mat('Triebwerk.schaufel','6d7278');knopf=mat('Kunststoff.knopf','c9c4b4');armatur=mat('Kunststoff.armatur','3a4048');kueche=mat('Kunststoff.kueche','b9b9b4');sitzl=mat('Polster.pilot','2b2d31');rotk=mat('Kunststoff.rot','b3241c');gelbk=mat('Kunststoff.gelb','d8a21c')
# ---- Rumpfprofil: z, Unterkante, Oberkante, halbe Breite
RP=[(2,15.3,16.3,.5),(3,13.7,18,2.1),(5,12,20,3.8),(8,10.3,22.2,5.6),(12,8.9,25.2,7.5),(16,7.9,28,8.9),(20,7.3,29.8,9.8),(25,7.05,30.8,10.4),(31,7,31,10.6),(80,7,31,10.6),(136,7,31,10.6),(146,8.2,31,10.5),(156,11,30.9,9.7),(166,14.5,30.7,8.3),(176,18.2,30.3,6.4),(186,22,29.7,4.1),(194,25,28.8,2),(197,26.4,28,.8)]
def glatt(Z,Y):
    n=len(Z);h=[Z[i+1]-Z[i] for i in range(n-1)];d=[(Y[i+1]-Y[i])/h[i] for i in range(n-1)];m=[d[0]]+[0 if d[i-1]*d[i]<=0 else 2*d[i-1]*d[i]/(d[i-1]+d[i]) for i in range(1,n-1)]+[d[-1]]
    def f(z):
        z=min(max(z,Z[0]),Z[-1]);i=0
        while i<n-2 and z>Z[i+1]:i+=1
        t=(z-Z[i])/h[i];return (1+2*t)*(1-t)**2*Y[i]+t*(1-t)**2*h[i]*m[i]+t*t*(3-2*t)*Y[i+1]+t*t*(t-1)*h[i]*m[i+1]
    return f
FU,FO,FW=[glatt([r[0] for r in RP],[r[k] for r in RP]) for k in (1,2,3)]
def halb(y,z,ein=0):
    # halbe Breite des Rumpfs in Höhe y, um ein nach innen versetzt
    u,o,w=FU(z)+ein,FO(z)-ein,FW(z)-ein;q=(y-(u+o)/2)/max(.01,(o-u)/2);return w*sqrt(max(0,1-q*q))
def netz(b,m,P,zu=False,innen=False,glattf=True):
    # Raster aus Punktreihen, Außenseite nach rechts der Laufrichtung; einseitig
    ni=len(P[0]);v=[p for r in P for p in r];f=[]
    for j in range(1,len(P)):
        for i in range(ni if zu else ni-1):
            l=(i+1)%ni;q=((j-1)*ni+i,j*ni+i,j*ni+l,(j-1)*ni+l);f.append(tuple(reversed(q)) if innen!=(zu and b==0) else q)
    return add(b,m,v,f,glattf)
def ellz(z,ein=0,n=56,ab=0):
    u,o,w=FU(z)+ein,FO(z)-ein,FW(z)-ein;return [(CX+w*cos(2*pi*i/n),(u+o)/2+(o-u)/2*sin(2*pi*i/n),z) for i in range(n)]
Zs=[2,2.4,3,3.8,5,6.5,8,9.5,11,12.5,14,16,18,20,22.5,25,28,31]+[31+5.25*i for i in range(1,21)]+[141,146,151,156,161,166,171,176,181,186,190,194,197]
netz(0,haut,[ellz(z) for z in Zs],True)
netz(0,haut,[[(CX,15.8,1.86)]*56,ellz(2)],True);netz(0,dunl,[ellz(197),[(CX+.4*cos(2*pi*i/56),27.2+.35*sin(2*pi*i/56),197.6) for i in range(56)]],True);stab(0,twd,(CX,27.2,197.2),(CX,27.2,198.3),.42,.36,16)
# Bauchwanne am Flügelansatz
def wanne(t):
    z=58+t*54;k=sin(pi*t)**.55 if 0<t<1 else 0;return [(CX+(10.7+1.0*k)*cos(a),19+(12.05+1.35*k)*sin(a) if True else 0,z) for a in [pi*(1.10+.80*i/30) for i in range(31)]]
netz(0,graul,[wanne(t) for t in lin(0,1,26)],False,True)
# ---- Flügel
def fl(s):
    """s 0 Wurzel (x=8 ab Mitte) bis 1 Spitze: dx, Vorderkante, Hinterkante, Mitte, Dicke"""
    dx=8+s*76;v=63+(dx-8)*.535;h=104.5 if dx<30 else 104.5+(dx-30)*.135;d=5.4+(1.05-5.4)*min(1,(dx-8)/76)**.72;return dx,v,h,10.9+(dx-8)*.105,d
def nase(t):return 1.18*(2.969*sqrt(t)-1.26*t-3.516*t*t+2.843*t**3-1.036*t**4)*.98   # halbe Dicke je Dicke, 0..1
def flp(s,q,seite,spitz=1):
    dx,v,h,m,d=fl(s);o=[]
    for t,u in q:o.append((CX+seite*dx,m+u*(nase(t)*d*.5*(1.12 if u>0 else .88)*spitz+.03),v+(h-v)*t))
    return o
QT=[1,.9,.78,.65,.5,.36,.24,.14,.07,.025,0];QF=[(t,1) for t in QT]+[(t,-1) for t in reversed(QT[:-1])]
for s in (-1,1):
    S=[0,.03,.08,.14,.2,.25,.29,.34,.42,.5,.58,.66,.74,.82,.9,.96,1]
    netz(0,graul,[flp(k,QF,s) for k in S],False,s<0)
    # Winglet: Bogen nach oben
    dx,v,h,m,d=fl(1);W=[]
    for i,(ox,oy,a,b,k) in enumerate([(0,0,0,1,1),(.9,.35,.06,1.02,.95),(1.5,1.4,.16,1.06,.85),(1.9,3.5,.34,1.14,.7),(2.4,6.5,.6,1.26,.55),(2.9,9.6,.88,1.38,.35)]):
        l=h-v;W.append([(CX+s*(dx+ox-u*nase(t)*d*.5*k*(.0 if i==0 else 1)),m+oy+u*(nase(t)*d*.5*(1.12 if u>0 else .88)+.03)*(1 if i==0 else .25),v+l*(a+(b-a)*t)) for t,u in QF])
    netz(0,rotl,W,False,s<0);netz(0,rotl,[W[-1],[(p[0],W[-1][5][1]+.12,p[2]) for p in W[-1]]],False,s<0)
    # Klappen, Querruder und Klappenführungen
    for a,b,k in ((.05,.27,.74),(.31,.66,.72),(.70,.93,.74)):
        for u in (1,):
            rohr(0,dunkel,[flp(x,[(k,u)],s)[0] for x in lin(a,b,6)],.05,4)
            for x in (a,b):rohr(0,dunkel,[flp(x,[(t,u)],s)[0] for t in (k,.86,.98)],.05,4)
    for x in (.12,.36,.5,.62):
        p=flp(x,[(.62,-1),(1,-1)],s);huelle(0,graul,[[(p[0][0]+r*cos(2*pi*i/10),yy+r*1.3*sin(2*pi*i/10),z) for i in range(10)] for r,yy,z in ((.05,p[0][1]-.2,p[0][2]),(.42,p[0][1]-.55,p[0][2]+2.5),(.42,p[1][1]-.75,p[1][2]-.5),(.06,p[1][1]-.35,p[1][2]+2.4))])
    # Positionslichter und Landescheinwerfer
    huelle(0,mat('Leuchte.pos'+('L' if s<0 else 'R'),'ff2a1c' if s<0 else '28e060'),[[(CX+s*(dx+.1)+.3*cos(2*pi*i/10)*k,m+.25*sin(2*pi*i/10)*k,v+.7+q) for i in range(10)] for k,q in ((.1,-.3),(1,0),(.1,.5))])
    # ---- Triebwerk: Einlauf, Verkleidung, Düse, Kern
    ex=CX+s*TWX;N=40
    def ring(r,z,fl_=0):return [(ex+r*cos(2*pi*i/N),TWY+r*sin(2*pi*i/N)*(1-(.07 if sin(2*pi*i/N)<0 and fl_ else 0)),z) for i in range(N)]
    netz(0,lippe,[ring(r,z,1) for r,z in ((4.72,56.6),(4.72,55.4),(4.86,54.5),(5.1,54.1),(5.38,54.15),(5.6,54.7),(5.72,55.5))],True)
    netz(0,weissl,[ring(r,z,1) for r,z in ((5.72,55.5),(5.92,57.5),(6.02,60.5),(6.0,64),(5.8,68),(5.45,71.5),(5.05,74.5))],True)
    netz(0,twd,[ring(r,z) for r,z in ((5.05,74.5),(4.85,74.4),(4.95,70),(4.9,64),(4.75,60),(4.72,56.6))],True)
    netz(0,tw,[ring(r,z) for r,z in ((2.0,59.6),(3.1,62),(3.35,67),(3.3,72),(3.0,76),(2.55,78.6))],True);netz(0,twd,[ring(r,z) for r,z in ((2.55,78.6),(2.35,78.5),(1.7,78.2),(1.5,79.5),(.9,81.6),(.12,83))],True)
    for i in range(12):
        a=2*pi*(i+.5)/12;c,q=cos(a),sin(a);P=[(ex+r*c+w*-q,TWY+r*q+w*c,z) for r,z,w in ((2.9,63,.0),(4.95,63.4,.0),(4.95,65.6,.35),(2.9,65.6,.35))];add(0,tw,P,[(0,1,2,3)],False);add(0,tw,P,[(3,2,1,0)],False)
    rohr(0,rotl,ring(6.03,60.3,1)+ring(6.03,60.3,1)[:1],.09,5)
    # Pylon
    Lf=[((54.8+q*0,0),0) for q in ()];pf=[]
    for y,z0,z1,w in ((12.6,61,86,.75),(13.4,62.5,86,.8),(14.2,66,84,.7),(14.75,70,82,.3)):pf.append([(ex+w*k*x,y,z0+(z1-z0)*t) for t,k,x in ((0,0,1),(.06,.7,1),(.2,1,1),(.6,1,1),(1,.2,1),(.6,1,-1),(.2,1,-1),(.06,.7,-1))])
    huelle(0,weissl,pf)
    # ---- Hauptfahrwerk
    gx=CX+s*14.5;stab(0,stahl,(gx,3,97),(gx,10.4,97),.55,.7,14);stab(0,lippe,(gx,2.6,97),(gx,5.2,97),.38,.38,12);stab(0,stahl,(gx-1.5,2.75,97),(gx+1.5,2.75,97),.32,.32,10);rohr(0,stahl,[(gx,6,97),(gx-s*4.4,9.8,96)],.28,8);rohr(0,stahl,[(gx,3.6,98),(gx,5.2,98.9),(gx,6.6,98)],.16,6);quader(0,graul,gx+s*1.0,gx+s*1.14,4.8,9.6,95.2,98.8,.05)
    for k in (-1,1):drehteil(0,gummi,gx+k*.75,2.75,97,k,[(0,1.3),(0,2.5),(.2,2.74),(.75,2.74),(1,2.45),(1,1.3)],26);drehteil(0,lippe,gx+k*.75,2.75,97,k,[(.05,.1),(.05,1.32),(.92,1.32),(.7,1.0),(.55,.3),(.8,.1)],20)
    # Schaufelrad
    b=1 if s<0 else 2;ez=58.6
    huelle(b,twd,[[(ex+r*cos(2*pi*i/20),TWY+r*sin(2*pi*i/20),z) for i in range(20)] for r,z in ((.06,56.4),(.55,56.75),(1.05,57.5),(1.4,58.6),(1.45,59.4))])
    rohr(b,weiss if 'weiss' in globals() else lippe,[(ex+r*cos(a),TWY+r*sin(a),z-.03) for r,z,a in [(.15+.95*t,56.5+1.0*t**1.6,5.2*t) for t in lin(0,1,14)]],.09,5)
    for i in range(22):
        a=2*pi*i/22;Pv=[]
        for r,w,tz in ((1.3,.42,.62),(2.4,.52,.5),(3.6,.6,.36),(4.62,.62,.24)):
            for k in (-1,1):aa=a+k*w/r*.72;Pv.append((ex+r*cos(aa),TWY+r*sin(aa),ez+k*tz*1.1))
        F=[(2*j,2*j+1,2*j+3,2*j+2) for j in range(3)];add(b,schaufel,Pv,F);add(b,schaufel,Pv,[tuple(reversed(f)) for f in F])
# ---- Bugfahrwerk
stab(0,stahl,(CX,2,26),(CX,9,26.8),.4,.5,12);rohr(0,stahl,[(CX,4.5,26.2),(CX,8.6,23)],.2,8);stab(0,stahl,(CX-1.1,1.85,26),(CX+1.1,1.85,26),.2,.2,8)
for k in (-1,1):
    drehteil(0,gummi,CX+k*.5,1.85,26,k,[(0,.9),(0,1.65),(.15,1.84),(.55,1.84),(.7,1.6),(.7,.9)],22);drehteil(0,lippe,CX+k*.5,1.85,26,k,[(.05,.1),(.05,.92),(.64,.92),(.45,.6),(.5,.1)],16);quader(0,graul,CX+k*1.5,CX+k*1.62,4.6,7.6,23.5,29,.04)
    huelle(0,licht,[[(CX+k*.42+.3*cos(2*pi*i/12)*r,5.6+.3*sin(2*pi*i/12)*r,q) for i in range(12)] for r,q in ((.4,25.9),(1,25.6),(.9,25.5),(.1,25.44))])
# ---- Seitenleitwerk und Höhenleitwerk
def flosse(b,m,P,Q,d0,d1,hoch,n=8):
    # P Wurzel (x,y,zv,zh), Q Spitze; hoch: Dicke in x statt y
    R=[]
    for i in range(n+1):
        t=i/n;x,y,v,h=[P[k]+(Q[k]-P[k])*t for k in range(4)];d=d0+(d1-d0)*t
        R.append([((x+u*nase(q)*d*.5+(.02*u),y,v+(h-v)*q) if hoch else (x,y+u*nase(q)*d*.5+.02*u,v+(h-v)*q)) for q,u in QF])
    sp=R[-1];mx=sum(p[0] for p in sp)/len(sp);my=sum(p[1] for p in sp)/len(sp)
    R.append([(mx+(p[0]-mx)*.4,my+(p[1]-my)*.4+(.35 if hoch else 0),p[2]) for p in sp]) if hoch else R.append([(p[0]+(.35 if Q[0]>CX else -.35),my+(p[1]-my)*.4,p[2]) for p in sp])
    return R
netz(0,rotl,flosse(0,rotl,(CX,29.6,158,186),(CX,62,183,195),3.4,1.5,True),False,True)
netz(0,rotl,flosse(0,rotl,(CX,30.2,146,170),(CX,37,164,172),.9,.5,True,4),False,True)
for s in (-1,1):netz(0,graul,flosse(0,graul,(CX+s*3,26.4,171,188.5),(CX+s*36,29.4,188,196),2.7,1.0,False),False,s<0)
rohr(0,dunkel,[(CX+k,y,z) for k,y,z in ((.72,33,182),(.35,61,191.6))],.05,4);rohr(0,dunkel,[(CX-k,y,z) for k,y,z in ((.72,33,182),(.35,61,191.6))],.05,4)
# Kleinteile außen: Antennen, Staurohre, Wischer, Blinklichter
for z,y in ((52,31),(118,31)):huelle(0,weissl,[[(CX+w*cos(2*pi*i/8),y-.1+h,z+l*sin(2*pi*i/8)+o) for i in range(8)] for w,h,l,o in ((.16,0,1.1,0),(.1,1.3,.6,.7),(.03,1.6,.3,.9))])
for z,y in ((70,31),(92,5.75)):huelle(0,mat('Leuchte.blitz','ff3a20'),[[(CX+w*cos(2*pi*i/10),y+(h if y>10 else -h),z+w*sin(2*pi*i/10)) for i in range(10)] for w,h in ((.5,-.05),(.5,.3),(.3,.6),(.05,.7))])
for s in (-1,1):
    for z in (9.5,11):x=CX+s*(halb(15,z)+.0);rohr(0,lippe,[(x-s*.1,15,z),(x+s*.5,15,z-.1),(x+s*.5,15,z-1.1)],.07,6)
    rohr(0,dunkel,[(CX+s*.5,21.4,7.9),(CX+s*3.2,22.1,9.1)],.07,5)
# Türen: Rahmen als Leiste, Blätter offen neben der Öffnung
def rand(b,m,s,z0,z1,y0,y1,r=.05,ab=.03,ein=0):
    e=.9;Pk=[(y0,z) for z in lin(z0+e,z1-e,3)]+[(y0+e*(1-cos(a)),z1-e+e*sin(a)) for a in lin(0,pi/2,4)]+[(y,z1) for y in lin(y0+e,y1-e,6)]+[(y1-e+e*sin(a),z1-e+e*cos(a)) for a in lin(0,pi/2,4)]+[(y1,z) for z in lin(z1-e,z0+e,3)]+[(y1-e*(1-cos(a)),z0+e-e*sin(a)) for a in lin(0,pi/2,4)]+[(y,z0) for y in lin(y1-e,y0+e,6)]+[(y0+e-e*sin(a),z0+e-e*cos(a)) for a in lin(0,pi/2,4)]
    rohr(b,m,[(CX+s*(halb(y,z,ein)+(ab if not ein else 0)),y,z) for y,z in Pk],r,5)
def blatt(s,z0,z1,y0,y1,dz,raus,m,dreh=0,J=4):
    v=[]
    for ab_ in (raus,raus+.45):v.append([[(CX+s*(halb(y,z)+ab_),y+dreh,z+dz) for z in lin(z0,z1,5)] for y in lin(y0,y1,12)])
    netz(J,m,v[1],False,s<0);netz(J,graul,v[0],False,s>0)
    rohr(J,graul,[v[1][0][0],v[1][0][-1],v[1][-1][-1],v[1][-1][0],v[1][0][0]],.2,6)
rand(0,graul,-1,31,36,18,27,.12);blatt(-1,31.2,35.8,18.2,26.8,-5.6,.55,weissl)
rohr(4,stahl,[(CX-halb(22,31)-.2,22.6,31),(CX-halb(22,30)-1.2,22.6,30.2),(CX-halb(22,28)-.9,22.6,28.6)],.14,6)
rand(0,dunkel,1,31,36,18,27);rand(0,graul,-1,129,134,18,27,.12);blatt(-1,129.2,133.8,18.2,26.8,5.6,.55,weissl);rand(0,dunkel,1,129,134,18,27)
for s in (-1,1):rand(0,dunkel,s,84.6,88.4,19.6,25.6)
rand(0,graul,1,44,55,9,16.4,.12);rand(0,dunkel,1,112,122,9,16.4)
P=[];  # Ladeluke vorn rechts, nach oben geklappt
for a in lin(0,1,8):y=16.4+a*6.2;P.append([(CX+halb(16.4,50)+.3+a*4.6,y+.0,z) for z in (44.2,49.5,54.8)])
netz(6,weissl,P,False,False);netz(6,graul,[[(p[0]+.05,p[1]-.4,p[2]) for p in r] for r in P],False,True)
for z in (44.6,54.4):rohr(6,stahl,[(CX+halb(13,50),13.4,z),(CX+halb(16.4,50)+3.0,20,z)],.12,6)
# Dieselben Türen geschlossen: liegen bündig in der Haut, innen mit Griff, Sichtfenster und Rutschenkasten
def zu(J,s,z0,z1,y0,y1):
    ab=lambda y,z,e:(CX+s*(halb(y,z)+e),y,z)
    netz(J,haut,[[ab(y,z,.015) for z in lin(z0,z1,8)] for y in lin(y0,y1,14)],False,s<0)
    netz(J,graul,[[ab(y,z,-.75) for z in lin(z0,z1,8)] for y in lin(y0,y1,14)],False,s>0)
    K=[(y0,z) for z in lin(z0,z1,6)]+[(y,z1) for y in lin(y0,y1,8)][1:]+[(y1,z) for z in lin(z1,z0,6)][1:]+[(y,z0) for y in lin(y1,y0,8)][1:]
    rohr(J,dunkel,[ab(y,z,-.02) for y,z in K],.07,5);rohr(J,graul,[ab(y,z,-.72) for y,z in K],.16,6)
for z0,z1 in ((31.02,35.98),(129.02,133.98)):
    zu(5,-1,z0,z1,18.02,26.98);zm=(z0+z1)/2;x=lambda y:CX-halb(y,zm)
    rohr(5,stahl,[(x(22)+.8,22,zm-1.3),(x(22)+1.35,22.05,zm-1.2),(x(22)+1.35,22.25,zm+1.2)],.13,8);quader(5,rotk,x(24.6)+.75,x(24.6)+.95,24.3,24.9,zm-.8,zm+.8,.03)
    quader(5,graul,x(19)+.5,x(19)+1.5,18.3,20.6,zm-1.9,zm+1.9,.2);quader(5,gelbk,x(20)+1.2,x(20)+1.36,20.6,20.85,zm-1.5,zm+1.5,.03)
zu(7,1,44.02,54.98,9.05,16.38)
# ---- Schrift auf der gewölbten Haut
def aufhaut(s,text,y,h,z,m,b=0):
    c=bpy.data.curves.new('t','FONT');c.body=text;c.size=h;c.align_x='CENTER';c.align_y='CENTER';c.resolution_u=4;c.offset=.02*h;c.space_character=1.08;o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(o);bpy.data.objects.remove(o)
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.001)
    yy=-h*.6
    while yy<h*.6:
        bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,yy,0),plane_no=(0,1,0));yy+=.45
    bm.verts.index_update();v=[(p.co.x,p.co.y) for p in bm.verts];f=[tuple(q.index for q in p.verts) for p in bm.faces];bm.free()
    if b=='leit':vs=[(CX+s*(1.75-.03*(y+q-31)),y+q,z-s*p) for p,q in v]
    else:vs=[(CX+s*(halb(y+q,z-s*p)+.06),y+q,z-s*p) for p,q in v]
    a,b2,c2=[Vector(vs[k]) for k in f[0][:3]];n=(b2-a).cross(c2-a);add(0,m,vs,f if n.x*s>0 else [tuple(reversed(q)) for q in f],False)
for s in (-1,1):
    aufhaut(s,'THORN AIR',27.35,4.0,62,rotl);aufhaut(s,'T',47,10.5,183.4,weissl,'leit');aufhaut(s,'D-THOR',25.6,1.6,147,dunl)
# ================================================== Innenraum
def pr(z,s=1):
    # Querschnitt der Verkleidung vom Boden bis zur Deckenmitte
    e=.95;P=[(halb(y,z,e),y) for y in lin(18,25.5,9)];w=P[-1][0];return P+[(w-.35,25.85),(6.6,25.75),(5.3,25.9),(4.75,26.4),(4.35,27.3),(4.1,28.3),(3.6,28.75),(2.2,29.05),(0,29.15)]
Zk=[28.2,31,36,41]+lin(46,126,16)+[129,134,137.6]
for s in (-1,1):
    netz(3,wand,[[(CX+s*x,y,z) for x,y in pr(z)] for z in Zk],False,s<0)
    # Fensterlaibungen
    for k in range(29):
        z=43.5+3*k;U=[]
        for ein in (0,.95):U.append([(CX+s*halb(23.2+dy,z+dz,ein),23.2+dy,z+dz) for dy,dz in [(1.42*(abs(sin(a))**.6)*(1 if sin(a)>0 else -1),.86*(abs(cos(a))**.6)*(1 if cos(a)>0 else -1)) for a in [2*pi*i/16 for i in range(16)]]])
        netz(3,wand if False else mat('Kunststoff.laib','c9c5b8') if k==0 and s<0 else mats['Kunststoff.laib'],U,True,s>0)
    # Lichtleisten über den Fenstern und an der Decke, Fußbodenlicht am Gang
    for a,b in lin(41.4,126.4,17) and [(41.4+5*i,46.0+5*i) for i in range(17)]:quader(3,lampe,CX+s*2.95-.32,CX+s*2.95+.32,28.72,28.86,a,b,0)
    quader(3,notl,CX+s*2.02-.05,CX+s*2.02+.05,18.02,18.1,42,126,0)
    # Klappengriffe, Leselampen, Belüftung
    for i in range(10):
        z=46+8*i;quader(3,stahl,CX+s*4.42-.07,CX+s*4.42+.07,26.65,26.85,z-.5,z+.5,0)
    for i in range(20):
        z=44.2+4*i;quader(3,kueche,CX+s*6.9-.9,CX+s*6.9+.9,25.62,25.78,z-.35,z+.35,0)
def boden(m,x0,x1,z0,z1,y=18.02,b=3,n=1):add(b,m,[(x0,y,z0),(x0,y,z1),(x1,y,z1),(x1,y,z0)],[(0,1,2,3)],False)
def bodenr(m,z0,z1,y,ein,x0=None,x1=None,n=6):
    for a,b in zip(lin(z0,z1,n),lin(z0,z1,n)[1:]):
        w0,w1=halb(y,a,ein),halb(y,b,ein);l0=CX-w0 if x0 is None else x0;l1=CX-w1 if x0 is None else x0;r0=CX+w0 if x1 is None else x1;r1=CX+w1 if x1 is None else x1;add(3,m,[(l0,y,a),(l1,y,b),(r1,y,b),(r0,y,a)],[(0,1,2,3)],False)
bodenr(kst,12.4,27,18.02,.7,n=5);bodenr(tepp,28,41,18.02,.9);bodenr(tepp,41,128,18.02,.9,n=1);boden(teppf,CX-1.9,CX+1.9,28.2,128,18.05)
bodenr(kst,128,129,18.02,.9,n=1);bodenr(kst,129,137,18.02,.9,None,86,1);bodenr(kst,129,137,18.02,.9,90,None,1);bodenr(kst,137,138,18.02,.9,n=1)
for z in (128.95,137.05):quader(3,gelbk,86,90,17.4,18.06,z-.07,z+.07,0)
for x in (85.95,90.05):quader(3,gelbk,x-.07,x+.07,17.4,18.06,129,137,0)
# Schotten
def schott(z,tuer,m=wand,dick=.5,yo=None):
    o=yo or FO(z)-1;n=16
    for zz,nn in ((z,-1),(z+dick,1)):
        for s in (-1,1):
            P=[]
            for y in lin(18,min(o,29.2),n):
                i=2 if tuer and y<26.2 else 0;P.append([(CX+s*i,y,zz),(CX+s*max(i,halb(y,zz,.8)),y,zz)])
            netz(3,m,P,False,(s*nn)>0,False)
    if tuer:
        for x in (CX-2,CX+2):quader(3,stahl,x-.12,x+.12,18,26.3,z-.05,z+dick+.05,.03)
        quader(3,stahl,CX-2.1,CX+2.1,26.2,26.45,z-.05,z+dick+.05,.03)
weissk=mat('Kunststoff.wand','cfcabc')
schott(27.2,True,weissk);schott(137.9,False,weissk)
# Bordküche rechts, Toilette links, hinten zweite Küche links
def kuechen(x0,x1,z0,z1,s,blick):
    quader(3,kueche,x0,x1,18,25.7,z0,z1,.08);zf=z0 if blick<0 else z1;q=blick
    for i in range(3):
        for j,(a,b) in enumerate(((18.3,20.6),(20.8,22.2),(23.5,25.4))):
            xa=x0+.2+i*(x1-x0-.4)/3;xb=xa+(x1-x0-.4)/3-.12;quader(3,armatur if j==1 else weissk,xa,xb,a,b,zf-.06+q*.05,zf+.06+q*.05,.03);quader(3,stahl,(xa+xb)/2-.35,(xa+xb)/2+.35,b-.3,b-.18,zf+q*.1,zf+q*.2,.0)
    for i in range(2):stab(3,stahl,(x0+1.2+i*1.6,22.3,zf+q*.35),(x0+1.2+i*1.6,23.2,zf+q*.35),.32,.27,12)
kuechen(89,94.2,37,41,1,-1);kuechen(77.8,83,134.5,137.6,-1,-1)
quader(3,weissk,77.6,83,18,25.7,37,41,.08);quader(3,mat('Kunststoff.tuer','a9a494'),79,82.4,18.2,25,36.9,37,.04);quader(3,stahl,82,82.2,21.4,21.7,36.8,36.92,0);quader(3,rotk,80.3,81.1,24.2,24.5,36.84,36.92,0)
for z in (41.05,127.6):
    for s in (-1,1):   # Vorhang, zur Seite gezogen
        P=[[(CX+s*(2.1+.22*i+.0),y,z+.28*sin(i*1.9)) for i in range(12)] for y in (18.3,25.6)];ob=netz(3,teppf,P);netz(3,teppf,P,False,True)
    quader(3,stahl,CX-4.6,CX+4.6,25.6,25.72,z-.06,z+.06,0)
for z,s in ((36.5,-1),(128.6,-1),(128.6,1)):quader(3,notl,CX+s*2.4-1.1,CX+s*2.4+1.1,27.6,28.4,z-.1,z+.1,.03)
# ---- Cockpit
def cockpitwand(z):return [(CX+halb(y,z,.6)*k,y) for k in (1,) for y in lin(18,min(21.4,FO(z)-1),4)]
for s in (-1,1):
    netz(3,armatur,[[(CX+s*halb(y,z,.6),y,z) for y in lin(18,min(21.3,FO(z)-.8),5)] for z in lin(10.5,27.2,9)],False,s<0)
    netz(3,armatur,[[(CX+s*halb(FO(z)-.7-k*(FO(z)-.7-max(25.9,FO(z)-3.4)),z,.7),FO(z)-.7-k*(FO(z)-.7-max(25.9,FO(z)-3.4)),z) for k in lin(1,0,5)]+[(CX,FO(z)-.68,z)] for z in lin(16.5,27.2,7)],False,s<0)
    x=CX+s*4.1   # Pilotensitz
    quader(3,sitzl,x-1.25,x+1.25,19.6,20.3,17.6,20.2,.2);huelle(3,sitzl,[[(x+w*a,y,20.2+.12*(y-20)+d*c) for a,c in ((-1,-.6),(-.7,-1),(.7,-1),(1,-.6),(1,1),(-1,1))] for y,w,d in ((20,1.1,.25),(21.5,1.22,.34),(23.1,1.1,.3),(23.5,.6,.26),(24.4,.66,.24),(24.7,.4,.14))]);quader(3,armatur,x-.7,x+.7,18,19.6,18.2,19.8,.1)
    for k in (-1,1):quader(3,armatur,x+k*1.4-.16,x+k*1.4+.16,21,21.25,18.2,20.2,.05)
    stab(3,armatur,(x,18,14.6),(x,20.3,15.2),.16,.14,8);rohr(3,kst,[(x-1.1,21.3,15.3),(x-.95,20.5,15.2),(x,20.3,15.15),(x+.95,20.5,15.2),(x+1.1,21.3,15.3)],.17,8)
    for k,m in ((-.95,schirm),(.95,schirm2)):quader(3,kst,x+k-.86,x+k+.86,20.1,21.5,12.96,13.12,.04);quader(3,m,x+k-.72,x+k+.72,20.24,21.36,13.12,13.14,0)
huelle(3,armatur,[[(CX+q[0]*w,q[1],q[2]) for q in ((-1,18,13),(1,18,13),(1,21.7,13),(1,22.05,12.4),(1,21.9,10.4),(-1,21.9,10.4),(-1,22.05,12.4),(-1,21.7,13))] for w in (6.6,-6.6)],False)
quader(3,kst,CX-1.6,CX+1.6,20.2,21.5,12.96,13.12,.04)
for i in range(2):quader(3,schirm3 if i else schirm2,CX-1.45+i*1.5,CX-.05+i*1.5,20.35,21.35,13.12,13.14,0)
quader(3,armatur,CX-2,CX+2,18,20,14,19,.12);quader(3,kst,CX-1.7,CX+1.7,20,20.03,14.2,18.8,0)
quader(3,armatur,CX-2.4,CX+2.4,26.2,26.5,16.6,21.4,.06)   # Überkopfpanel
for i in range(6):
    for j in range(5):quader(3,[knopf,schirm3,knopf,rotk,knopf][(i*3+j*2)%5],CX-1.95+i*.78-.16,CX-1.95+i*.78+.16,26.08,26.2,17.2+j*.85-.2,17.2+j*.85+.2,0)
# ---- Frachtraum vorn und hinten
def lade(z0,z1):
    Z=lin(z0,z1,6);e=.75
    for s in (-1,1):netz(3,laderaum,[[(CX+s*halb(y,z,e),y,z) for y in lin(9,16.9,8)] for z in Z],False,s<0)
    bodenr(laderaum,z0,z1,9.02,e,n=1)
    ob=[(CX-halb(16.9,z0,e),16.9,z0),(CX-halb(16.9,z1,e),16.9,z1),(CX+halb(16.9,z1,e),16.9,z1),(CX+halb(16.9,z0,e),16.9,z0)]
    if z1<130:add(3,laderaum,ob,[(3,2,1,0)],False)
    else:
        for a,b,c,d in ((z0,129,CX-10,CX+10),(129,z1,CX-10,86),(129,z1,90,CX+10)):add(3,laderaum,[(c,16.9,a),(c,16.9,b),(d,16.9,b),(d,16.9,a)],[(3,2,1,0)],False)
    for z,q in ((z0,1),(z1,-1)):netz(3,laderaum,[[(CX+k*halb(y,z,e),y,z) for k in (-1,1)] for y in lin(9,16.9,8)],False,q<0,False)
    for z in lin(z0+2,z1-2,max(2,int((z1-z0)/7))):
        for s in (-1,1):rohr(3,stahl,[(CX+s*(halb(y,z,e)-.05),y,z) for y in lin(9,16.9,8)],.13,5)
        quader(3,lampe,CX-1,CX+1,16.7,16.85,z-.25,z+.25,0)
    for x in (-2.6,0,2.6):quader(3,stahl,CX+x-.1,CX+x+.1,9.02,9.14,z0+.5,z1-.5,0)
lade(29,62);lade(106,137)
# Treppe in den hinteren Frachtraum
for i in range(4):
    y=16.1-2*i;z=135-i;quader(3,stahl,86,90,y-.16,y,z-.05,z+(2.0 if i==0 else 1.3),.03);quader(3,gelbk,86.05,89.95,y,y+.03,z-.05,z+.12,0)
for x in (88.1,91.9):rohr(3,stahl,[(x,17.4,137),(x,9.2,128.6)],.15,6)
# ================================================== Voxelgerüst
V=Vox(172,66,200);x,y,z=V.x,V.y,V.z;zz=np.arange(200)+.5
U=np.array([FU(q) for q in zz])[None,:,None];O=np.array([FO(q) for q in zz])[None,:,None];B=np.array([FW(q) for q in zz])[None,:,None]
def inn(e):
    h=np.maximum((O-U)/2-e,.01);w=np.maximum(B-e,.01);return (((x-CX)/w)**2+((y-(U+O)/2)/h)**2<1)&(z>2+e)&(z<197-e)&((O-U)/2>e)&(B>e*.6)
rumpf=inn(.42);hohl=inn(1.95);V.wo(rumpf&~hohl,HAUT)
# Cockpitscheiben und Kabinenfenster
im=rumpf&hohl
def innen(x0,x1,y0,y1,z0,z1,m):
    q=V.g[y0:y1,z0:z1,x0:x1];q[im[y0:y1,z0:z1,x0:x1]]=m
innen(60,112,17,18,12,139,HOLM);innen(60,112,8,9,29,62,HOLM);innen(60,112,8,9,106,138,HOLM);innen(60,112,7,8,20,140,HOLM)
innen(60,112,18,30,27,28,KAB);V.box(84,88,18,26,27,28,0);innen(60,112,9,31,138,139,KAB);innen(60,112,9,17,28,29,HOLM);innen(60,112,9,17,62,63,HOLM);innen(60,112,9,17,105,106,HOLM)
for q in range(46,140,12):innen(84,88,29,31,q,q+1,HOLM)
innen(60,112,29,30,28,138,KAB);innen(76,82,26,27,41,128,KAB);innen(90,96,26,27,41,128,KAB);innen(81,82,26,29,41,128,KAB);innen(90,91,26,29,41,128,KAB)
V.box(85,87,28,29,42,127,KLICHT);V.box(85,87,16,17,31,60,KLICHT);V.box(85,87,16,17,108,128,KLICHT)
for k in range(29):
    q=43+3*k
    for a,b in ((74,79),(93,98)):g=V.g[22:25,q:q+1,a:b];g[g==HAUT]=FGLAS
ck=rumpf&~hohl&(z<21)&(z>9)&(y>21.6)&(y<26)&(y<O-1.2);V.wo(ck,FGLAS)
for a in (85,86):V.g[21:26,8:15,a][V.g[21:26,8:15,a]==FGLAS]=HOLM
# Türen offen: vorn links, Ladeluke vorn rechts
def auf(s,z0,z1,y0,y1):
    a,b=(70,80) if s<0 else (92,102);q=V.g[y0:y1,z0:z1,a:b];q[(q==HAUT)|(q==FGLAS)]=0
auf(-1,31,36,18,27);auf(-1,129,134,18,27);auf(1,44,55,9,16)
# Einbauten
innen(88,95,18,26,37,41,KAB);innen(77,83,18,26,37,41,KAB);innen(77,83,18,26,135,138,KAB)
V.box(86,90,17,18,129,137,0)
for i in range(4):V.box(86,90,8 if False else 9,16-2*i,135-i,137 if i==0 else 136-i,HOLM)
for r in range(20):
    q=43+4*r
    for a,b in ((77,84),(88,95)):innen(a,b,18,21,q,q+2,SITZ);innen(a,b,18,23,q+2,q+3,SITZ)
innen(79,93,18,22,10,13,HOLM);V.box(84,88,18,20,14,19,HOLM);V.box(84,88,20,21,18,19,HOLM)
for a in (80,88):V.box(a+1,a+3,18,21,17,20,SITZ);V.box(a+1,a+3,18,24,20,21,SITZ)
# Flügelkasten im Rumpf, Flügel, Winglets
V.wo(rumpf&(z>63)&(z<105)&(y<16)&(y>8)&((y<9)|(np.floor(z)==66)|(np.floor(z)==84)|(np.floor(z)==103)|(y>15)),HOLM)
dx=abs(x-CX);s_=np.clip((dx-8)/76,0,1);v_=63+(dx-8)*.535;h_=np.where(dx<30,104.5,104.5+(dx-30)*.135);t_=(z-v_)/(h_-v_);m_=10.9+(dx-8)*.105;d_=5.4+(1.05-5.4)*s_**.72;tt=np.clip(t_,0,1)
na=1.18*(2.969*np.sqrt(tt)-1.26*tt-3.516*tt**2+2.843*tt**3-1.036*tt**4)*.98
fluegel=(dx>8)&(dx<84)&(t_>.02)&(t_<.985)&(y<m_+np.maximum(na*d_*.56-.05,.5))&(y>m_-np.maximum(na*d_*.44-.05,.5))
kern=(y<m_+na*d_*.56-1.3)&(y>m_-na*d_*.44+1.3)&(t_>.06)&(t_<.9);rippe=(np.floor(dx)%9==0)|(abs(t_-.22)*(h_-v_)<.6)|(abs(t_-.66)*(h_-v_)<.6)
frei=V.g==0;V.wo(fluegel&~kern&frei,HAUT);V.wo(fluegel&kern&rippe&frei,HOLM)
wl=fl(1);V.wo((dx>83.6)&(dx<86)&(y>wl[3]-.3)&(y<wl[3]+9.4)&(z>wl[1]+(y-wl[3])*.75+.3)&(z<wl[2]+(y-wl[3])*.32),HAUT)
# Triebwerke, Pylone
for s in (-1,1):
    ex=CX+s*TWX;r=np.sqrt((x-ex)**2+(y-TWY)**2);ra=np.interp(zz,[54,56,60,64,68,72,75],[5.5,5.75,6,6,5.8,5.4,5.0])[None,:,None]
    V.wo((r<ra-.1)&(r>4.55)&(z>54.3)&(z<74.4),TRIEB);V.wo((r<np.where(z>76,2.4,3.1))&(z>59.8)&(z<79.5),TRIEB);V.wo((r<5)&(z>63)&(z<65)&((abs(x-ex)<1)|(abs(y-TWY)<1)),TRIEB)
    V.wo((abs(x-ex)<1.01)&(y>11.5)&(y<14.6)&(z>62+(y-12)*1.2)&(z<85)&(V.g==0),HOLM)
    gx=CX+s*14.5;V.wo((abs(x-gx)<1.6)&(abs(z-97)<1.6)&(y<10)&(V.g==0),FAHRW);V.wo((abs(x-gx)<2.1)&(abs(z-97)<2.6)&(y<5),FAHRW)
V.box(85,87,0,8,25,27,FAHRW);V.box(84,88,0,3,25,28,FAHRW)
# Leitwerke
fv=158+(y-29.6)/32.4*25;fh=186+(y-29.6)/32.4*9;V.wo((abs(x-CX)<1.01)&(y>30)&(y<62)&(z>fv+.4)&(z<fh-.2),HAUT)
sv=171+(dx-3)/33*17;sh=188.5+(dx-3)/33*7.5;sm=26.4+(dx-3)/33*3;V.wo((dx>3)&(dx<36)&(z>sv+.3)&(z<sh-.3)&(abs(y-sm)<np.maximum(.52,1.1-(dx/36)*.7))&(V.g==0),HAUT)
bpy.context.view_layer.update();bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'flieger.blend'),compress=True)
if 'bild' in sys.argv:
    sc=bpy.context.scene;sc.render.engine='BLENDER_WORKBENCH';sh=sc.display.shading;sh.light='STUDIO';sh.color_type='MATERIAL';sh.show_cavity=True;sh.show_shadows=True;sc.render.resolution_x=1000;sc.render.resolution_y=560
    cam=bpy.data.objects.new('k',bpy.data.cameras.new('k'));sc.collection.objects.link(cam);sc.camera=cam
    import os
    for n,p,t,l in (('vorn',(-20,34,-95),(80,16,60),34),('hinten',(215,60,260),(95,18,110),34),('innen',(86,24.3,44),(86,22.5,90),18),('cockpit',(86,24.6,24.6),(86,20.6,12),16),('fan',(40,11,38),(60,8,62),40),('lade',(86,14.8,131),(86,12,108),18)):
        cam.location=xyz(p);cam.data.lens=l;cam.data.clip_start=.05;cam.data.clip_end=900;cam.rotation_euler=(Vector(xyz(t))-Vector(xyz(p))).to_track_quat('-Z','Y').to_euler();sc.render.filepath=os.path.join(os.environ['TEMP'],'fl_'+n+'.png');bpy.ops.render.render(write_still=True)
bpy.context.scene['zaehlen']=1
runpy.run_path(str(root/'export.py'))
V.schreibe(root.parent/'inhalt/js'/'flieger-mesh.js','FLIEGER')
