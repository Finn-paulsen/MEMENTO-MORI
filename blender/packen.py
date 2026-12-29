# Modelle klein speichern: Werte nach Art sortiert, als Unterschiede, dann gepackt.
# Eingabe wie bisher 20 Byte je Punkt (3 float, 3 int8, Gelenk, RGB, Klasse) plus uint16-Indizes.
# Aufruf ohne Blender: python blender/packen.py  packt alle alten inhalt/js/*-mesh.js um.
import struct,zlib,base64,json,sys,re
from pathlib import Path
def packe(data,nv,ni):
    V=[struct.unpack_from('<3f3b5B',data,i*20) for i in range(nv)]
    I=struct.unpack_from('<%dH'%ni,data,nv*20)
    # Reihenfolge nach erstem Gebrauch: Nachbarn liegen beieinander, das packt besser
    neu={};O=[]
    for i in I:
        if i not in neu:neu[i]=len(O);O.append(i)
    V=[V[i] for i in O];I=[neu[i] for i in I];nv=len(V)
    s=max(max(abs(c) for c in v[:3]) for v in V)/32767
    pal=[];pi={};spal=[]
    for v in V:
        k=v[6:]
        if k not in pi:pi[k]=len(pal);pal.append(k)
        spal.append(pi[k])
    assert len(pal)<=256
    out=bytearray()
    for a in range(3):
        q=[round(v[a]/s) for v in V];lo=bytearray();hi=bytearray();p=0
        for x in q:
            d=(x-p)&65535;p=x;d=((d<<1)^(65535 if d&32768 else 0))&65535;lo.append(d&255);hi.append(d>>8)
        out+=lo+hi
    for a in range(3,6):
        p=0
        for v in V:out.append((v[a]-p)&255);p=v[a]
    out+=bytes(spal)
    # Index: Abstand zum bisher höchsten Punkt, 0 heißt neuer Punkt
    lo=bytearray();hi=bytearray();top=0
    for i in I:
        d=top-i;lo.append(d&255);hi.append(d>>8)
        if d==0:top+=1
    out+=lo+hi
    c=zlib.compressobj(9,zlib.DEFLATED,-15);z=c.compress(bytes(out))+c.flush()
    return dict(vertices=nv,count=ni,s=s,pal=[list(k) for k in pal],z=base64.b64encode(z).decode())
def schreibe(pfad,name,data,nv,ni):
    pfad.write_text('const '+name+'_MESH='+json.dumps(packe(data,nv,ni),separators=(',',':'))+';',encoding='utf8')
if __name__=='__main__' and 'bpy' not in sys.modules:
    for p in sorted((Path(__file__).resolve().parent.parent/'inhalt/js').glob('*-mesh.js')):
        t=p.read_text(encoding='utf8');m=re.match(r'const (\w+)_MESH=(.*);\s*$',t,re.S);o=json.loads(m[2])
        if 'raw' not in o:continue
        a=p.stat().st_size;schreibe(p,m[1],base64.b64decode(o['raw']),o['vertices'],o['count']);print(p.name,a//1024,'->',p.stat().st_size//1024,'KB')
