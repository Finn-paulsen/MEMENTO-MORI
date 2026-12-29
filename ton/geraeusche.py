"""Neue Geräusche und das Anschleich-Motiv, alles selbst berechnet: python ton/geraeusche.py -> inhalt/js/klang-neu.js"""
import numpy as np,subprocess,base64,json
from pathlib import Path
R=Path(__file__).resolve().parent.parent;S=48000;g=np.random.default_rng(7);T={}
t=lambda d:np.arange(int(S*d))/S
def tief(x,f):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/S);return np.fft.irfft(X/(1+(q/np.maximum(f,1))**4)**.5,len(x))
hoch=lambda x,f:x-tief(x,f)
rau=lambda d:g.normal(0,1,int(S*d))
def an(x,a,b):
    n=len(x);e=np.ones(n);i=int(a*S);j=int(b*S)
    if i:e[:i]=np.linspace(0,1,i)
    if j:e[-j:]*=np.linspace(1,0,j)
    return x*e
def schleife(f,d,x=1.):
    a=f(d+x);n=int(d*S);k=len(a)-n;w=np.linspace(0,np.pi/2,k);b=a[:n].copy();b[:k]=a[:k]*np.sin(w)+a[n:]*np.cos(w);return b
def neu(n,a,v=.9):T.setdefault(n,[]).append(a/np.abs(a).max()*v)
for i in range(3):
    q=t(.11);neu('pin_taste',an((np.sin(6.283*(770+i*82)*q)+.8*np.sin(6.283*(1336+i*140)*q))*np.exp(-q*9)+hoch(rau(.11),2500)*.5*np.exp(-q*140),.002,.03),.6)
q=t(.55);neu('pin_falsch',an(np.tanh(3*np.sin(6.283*138*q)+np.sin(6.283*207*q))*((q<.2)|((q>.27)&(q<.5))),.003,.03),.6)
q=t(.6);neu('pin_auf',an(sum(np.sin(6.283*f*q)*(q>s)*np.exp(-np.maximum(0,q-s)*7) for f,s in((880,0),(1108,.1),(1480,.2))),.003,.1),.6)
for i in range(4):
    q=t(.09);f=1800+g.random()*1600;neu('geraet',an(np.sign(np.sin(6.283*(f+600*np.sin(6.283*55*q))*q))*.5+hoch(rau(.09),4000)*.3,.002,.02),.4)
q=t(3.0);m=tief(rau(3),260)*4+np.sin(6.283*47*q+3*np.sin(6.283*6*q))*.6;k=hoch(tief(rau(3),1500),500)*(.4+.6*np.abs(np.sin(6.283*4.5*q)))
z=hoch(rau(3),3500)*np.exp(-q*3.4)*.7;s=np.zeros(len(q));
for p,v in((.02,1),(2.72,1.7)):
    r=np.maximum(0,q-p);s+=(q>p)*v*(np.sin(6.283*(52+60*np.exp(-r*20))*r)*np.exp(-r*8)+sum(np.sin(6.283*h*r)*np.exp(-r*d)*.25 for h,d in((311,9),(523,12),(877,15))))
neu('bunkertuer',an((m*.22+k*1.1)*np.clip(q*4,0,1)*(q<2.75)+z+s,.004,.12))
q=t(3.2);f=np.where((q%1.6)<1.15,1,0.);f=np.convolve(f,np.ones(900)/900,'same');ph=6.283*np.cumsum(392+26*np.minimum(1,(q%1.6)*5))/S;neu('hupe',an(np.tanh(2.2*np.sin(ph)+1.2*np.sin(ph*1.5)+.6*np.sin(2.01*ph))*f,.01,.2),.75)
q=t(7);l=tief(rau(7),150)*7+tief(rau(7),900)*1.6+hoch(tief(rau(7),5000),900)*.35*(1+.6*np.sign(tief(rau(7),30)));neu('rakete',an(np.tanh(l*1.3)*np.minimum(1,q/.25)*np.exp(-np.maximum(0,q-2.2)*.75),.01,.8))
q=t(5);l=tief(rau(5),70)*12+tief(rau(5),300)*1.5*np.abs(tief(rau(5),5))*18;neu('grollen',an(np.tanh(l)*np.sin(np.pi*q/5)**.6,.1,.6))
neu('l_bunker',schleife(lambda d:tief(rau(d),110)*3+np.sin(6.283*50*t(d))*.35+np.sin(6.283*100*t(d))*.18+tief(hoch(rau(d),300),900)*.22*(1+.3*np.sin(6.283*.25*t(d))),8),.5)
q=t(4.5);neu('glocke',an(sum(a*np.sin(6.283*110*r*q)*np.exp(-q*d) for r,a,d in((.5,.7,.7),(1,1,.9),(1.19,.7,1.2),(1.5,.4,1.5),(2,.6,1.8),(2.52,.3,2.6),(3.01,.2,3.4))),.002,.8))
# Motiv: tiefe Fläche in d-Moll, darüber eine verstimmte Spieluhr
def motiv(d):
    q=t(d);a=sum(np.sin(6.283*f*q+1.5*np.sin(6.283*.07*q+i))*(.5+.5*np.sin(6.283*(i+1)/16*q+i*2)) for i,f in enumerate((36.7,55.1,73.3,87.5,110.4)))*.2+tief(rau(d),200)*.25
    M=[(0,587),(1,698),(2,880),(3,831),(4.5,698),(6,587),(8,554),(9,587),(10,698),(11.5,554),(13,440)]
    for r in range(int(d//32)+1):
        for s,f in M:
            p=r*32+2+s*1.25+g.normal(0,.012);i=int(p*S)
            if i>=len(a):continue
            u=t(3.2)[:len(a)-i];a[i:i+len(u)]+=.16*(np.sin(6.283*f*1.004*u)*np.exp(-u*2.2)+.5*np.sin(6.283*f*2.76*u)*np.exp(-u*6)+.25*np.sin(6.283*f*5.4*u)*np.exp(-u*14))
    return a
neu('m_jaga',schleife(motiv,32,2),.7)
# Flugschäden: Triebwerk zerlegt sich, Hydraulik zischt, Masken fallen
q=t(2.4);r=an(tief(rau(2.4),2600),.002,.1)*np.exp(-q*3.2)*1.6+tief(rau(2.4),120)*9*np.exp(-q*2)
for i in range(26):
    p=.02+g.random()**2*1.5;u=np.maximum(0,q-p);f=420+g.random()*2600;r+=(q>p)*(.7+g.random()*.6)*np.exp(-u*(12+g.random()*22))*(np.sin(6.283*f*u)+.6*np.sin(6.283*f*2.31*u))
f=520*np.exp(-q*1.1)+60;r+=.7*np.tanh(2*np.sin(6.283*np.cumsum(f)/S))*np.exp(-q*1.5);neu('schaufel',an(np.tanh(r*.9),.002,.2))
q=t(2.2);neu('zischen',an(hoch(tief(rau(2.2),9000),2200)*np.exp(-q*1.5)*(1+.35*np.sin(6.283*17*q)),.006,.3),.7)
q=t(.7);r=np.zeros(len(q))
for i in range(9):
    p=.02+i*.05+g.random()*.03;u=np.maximum(0,q-p);r+=(q>p)*np.exp(-u*55)*(np.sin(6.283*(900+g.random()*700)*u)+hoch(rau(.7),1500)*.5)
neu('masken',an(r,.002,.05),.6)
# Eis reißt: helles Knacken, das weiterläuft
for k in range(3):
    q=t(.9);r=hoch(rau(.9),1800)*np.exp(-q*60)
    for i in range(22):
        p=g.random()**1.7*.7;u=np.maximum(0,q-p);f=1500+g.random()*4200;r+=(q>p)*(1-p)*(.3+g.random()*.6)*np.exp(-u*(70+g.random()*90))*(np.sin(6.283*f*(1+u*2)*u)+hoch(rau(.9),3000)*.35)
    neu('eisriss',an(r+.5*np.sin(6.283*95*q)*np.exp(-q*22),.001,.05),.7)
o={}
for n,L in T.items():
    o[n]=[]
    for a in L:
        r=subprocess.run(['ffmpeg','-loglevel','error','-threads','1','-f','f32le','-ar',str(S),'-ac','1','-i','-','-c:a','libopus','-b:a','48k' if n in('m_jaga','l_bunker') else '56k','-f','ogg','-'],input=a.astype(np.float32).tobytes(),capture_output=True);assert r.stdout,r.stderr
        o[n].append(base64.b64encode(r.stdout).decode())
p=R/'inhalt/js/klang-neu.js';p.write_text('// Erzeugt von ton/geraeusche.py, nicht von Hand ändern\nObject.assign(SPR.klang,'+json.dumps(o,separators=(',',':'))+');\n',encoding='utf8');print({n:round(len(L[0])/S,2) for n,L in T.items()},round(p.stat().st_size/1e3),'kB')
