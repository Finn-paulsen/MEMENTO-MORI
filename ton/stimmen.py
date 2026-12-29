"""Vertonung: python ton/stimmen.py zeilen.json arbeitsordner
Liest die Zeilen aus pruefung/zeilen.mjs, besetzt die Rollen, spricht sie mit den Windows-Stimmen (sprechen.ps1),
bearbeitet sie mit ffmpeg und schreibt inhalt/js/stimmen-funk.js und inhalt/js/stimmen-rede.js. Alles lokal, kein Netz."""
import json,re,sys,subprocess,hashlib,base64
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import numpy as np
R=Path(__file__).resolve().parent.parent;Z=json.loads(Path(sys.argv[1]).read_text(encoding='utf8'))['o'];A=Path(sys.argv[2]);A.mkdir(parents=True,exist_ok=True)
# Rolle: Grundstimme, Tonhöhe, Tempo
ROLLE={'geist':('Stefan',.8,.8),'erster':('Stefan',.7,.8),'w_ilse':('Hedda',1.0,.92),'w_behn':('Stefan',1.06,1.04),'nachttor':('Stefan',.78,1.02),'nacht':('Stefan',.78,1.04),'wache1':('Stefan',.93,1.06),'wache2':('Stefan',1.05,1.1),'wache3':('Stefan',.84,1.0),'wache4':('Katja',.94,1.08),'krahl':('Stefan',.8,.84),'bruder':('Stefan',1.09,.96),'anselm':('Stefan',.86,.86),'kant':('Stefan',.96,1.04),'thees':('Stefan',1.13,1.1),'hinnerk':('Stefan',.76,.9),
 'jule':('Katja',1.0,1.04),'mara':('Katja',.92,.88),'voss':('Hedda',.95,1.0),'kap_ilse':('Hedda',1.0,.92),'kap_behn':('Stefan',1.06,1.08),'kap_leser':('Stefan',.9,.84),'schalterin':('Katja',1.04,.98),'mechaniker':('Hedda',1.04,1.12),'kapitaen':('Stefan',.94,.9),'kurier':('Stefan',1.12,1.1),'jette':('Hedda',.88,1.05),'sch0':('Katja',1.08,1.06),'sch1':('Stefan',1.02,1.08),'azubi':('Stefan',1.2,1.18),'koenigin':('Hedda',.8,.92),'stimme':('Stefan',.98,.97),'bahn':('Hedda',1.0,.93),'laut':('Katja',1.0,.96),'olga':('Katja',1.08,1.14),
 'b0':('Stefan',1.0,.98),'b1':('Katja',.96,1.0),'b2':('Stefan',.88,1.02),'b3':('Hedda',.84,.84),'b4':('Stefan',1.18,1.12),'b5':('Hedda',1.05,1.04),'kind':('Katja',1.34,.8)}
FX={'geist':'highpass=f=230,lowpass=f=3300,vibrato=f=.7:d=0.12,tremolo=f=33:d=0.35,volume=5dB,asoftclip=type=tanh,apad=pad_dur=0.6,aecho=0.8:0.6:60|140|290:0.3|0.22|0.12',
 'nacht':'highpass=f=260,lowpass=f=2700,tremolo=f=58:d=0.6,volume=8dB,asoftclip=type=tanh,lowpass=f=3000',
 'nah':'highpass=f=70,equalizer=f=220:t=q:w=1:g=2,equalizer=f=3200:t=q:w=1.2:g=2,aecho=0.9:0.5:17|31:0.14|0.09',
 'funk':'highpass=f=380:p=2,lowpass=f=2900:p=2,acompressor=threshold=0.06:ratio=8:attack=3:release=60:makeup=4,volume=9dB,asoftclip=type=tanh,lowpass=f=3300',
 'laut':'highpass=f=430,lowpass=f=3600,volume=7dB,asoftclip=type=tanh,apad=pad_dur=0.7,aecho=0.8:0.75:95|230|410:0.4|0.26|0.13',
 'band':'highpass=f=170,lowpass=f=4000,vibrato=f=1.3:d=0.07,vibrato=f=7:d=0.03,volume=5dB,asoftclip=type=tanh',
 'radio':'highpass=f=240,lowpass=f=4700,acompressor=threshold=0.08:ratio=6:makeup=3,equalizer=f=1800:t=q:w=1:g=4',
 'reim':'highpass=f=260,apad=pad_dur=1.4,aecho=0.8:0.8:170|390|700:0.45|0.3|0.2'}
# Zitate ohne eigenen Sprecher: Anfang der Zeile, Rolle, Klang. Rolle None bleibt Text
Q=[*[(t,'kapitaen','laut')for t in('Hier spricht Ihr Kapitän',)],*[(t,None,'')for t in('Er sah mich an','Eigentum Werk')],
 *[(t,'krahl','funk')for t in('Das war nur Blech', 'Sie machen das mit', 'Wissen Sie, was ein Pl', 'Lassen Sie eins', 'Der Bildhauer')],
 *[(t,'krahl','laut')for t in('Hier spricht Direktor Th', 'Noch einmal, und das')],
 *[(t,'geist','geist')for t in('Guten Morgen. Hier spricht Direktor Thorn. Sie', 'Ich habe Ihnen beim', 'Die drei, die', 'Alle fragen, wann', 'Es ist sehr aufg', 'Das war das Jahr', 'Hören Sie auf', 'Licht … an', 'Guten Morgen. Guten', 'Sie haben mir gerade', 'Ihnen ist kalt')],
 *[(t,'nacht','nacht')for t in('Dienststelle vier', 'Die Tür klemmt', 'Wieso piept')],
 ('Hier Dienststelle vier','nacht','nacht'),('Er ist ab. Der Kragen','wache2','funk'),('Zentrale, die Schwarzen','wache1','funk'),('Hier liest der Vorleser','kap_leser','radio'),
 *[(t,None,'')for t in('Kaltsalz','Es hält keinen','Direktor Thorn, per','3. April','Losung diese','17. Nov','Kammer. Das','Gegen ihn','Fische 40')],
 ('Er hat die Sprengkiste','wache1','funk'),('Die Brücken gehen auf','wache1','funk'),('Die Stadtsperre ist weg','wache3','funk'),('Grenztore offen','wache2','funk'),('Kapsel eins hat','wache2','funk'),('Die Anzeige sagt','wache3','funk'),('Im Kühlraum ist','wache1','funk'),('Das Tor geht auf. Hat','wache2','funk'),('Deine Kapsel, das','bruder','nah'),('Es sind neun',None,''),('Strom für neun',None,''),('Bunker 2. 2406',None,''),('17. November',None,''),('Kammer. Das',None,''),('Gegen ihn',None,''),('Thorn hat den Code',None,''),('Die Einladung',None,''),('Der Kaffee',None,''),('Haben den Raum',None,''),('Fische 40',None,''),('Die Stimme liest',None,''),('Noch einmal, und',None,''),('Alle Mann auf den',None,''),('Anlage räumen!',None,''),('Die sind aus',None,''),('Dann nehmen wir',None,''),('Sag Thorn',None,''),
 *[(t,'bruder','nah')for t in('Da haben Leute','Der hatte nicht','Er hatte die Hände','Gut. Das war','Ich geb dir','Ich bleib','Mach ich','Ich warte','Bin unterwegs','Danke. Das hat','Ich habe einmal','Ich hab ihnen','Sie haben beide','Vater hat')],('Er kommt. Macht','bruder','funk'),
 ('Brennt das','krahl','band'),('Der Bruder hat','wache3','band'),('Winter sieben','krahl','band'),('Mein Name steht','krahl','band'),('Im Keller ist','voss','band'),('Wir senden','stimme','band'),('Seine Rüstung','koenigin','band'),('Der Zug nach','bahn','band'),
 ('Du hast sie beide','koenigin','laut'),('Der Fahrplan ist','koenigin','laut'),('Im Radio rauscht','koenigin','laut'),('Der schwarze Mann! Deine','koenigin','laut'),('Dein Bruder … hat','koenigin','nah'),('Dein Bruder hat dreimal','bahn','laut'),('Er hat hier ang','stimme','radio'),('Und hier, liebe','stimme','radio'),('Regie','stimme','funk'),('Halt an.','mara','laut'),
 *[(t,'laut','laut')for t in('Letzter Aufruf','Tower an alle','An alle','Achtung, Anlage','Wachschicht','Notablass')],*[(t,'bahn','laut')for t in('Achtung, Gleis','Vorsicht an','Dieser Zug','Nächster Halt')],('Hier Thorn','krahl','laut'),
 *[(t,'jette','funk')for t in('Ich hänge','In den Himmel','Kopf weg')],('Entschuldigung! Falsch','azubi','funk'),*[(t,'olga','funk')for t in('Der Kern','Kern über','Schnellab','Rohrbruch','Die Turbine','Turbine über','Der Stab','Wasser im Gen','Die Pumpen')],
 *[(t,'b0','nah')for t in('He! Mein','Das ist nicht mal','Hast du das')],*[(t,'b4','nah')for t in('Nehmen Sie','Da kommt was')],*[(t,'b1','nah')for t in('Weg hier','Nicht schon')],('Danke. Danke! Ich','wache2','nah'),('Du bist es','wache1','nah')]
zu=lambda s:int(hashlib.md5(s.encode()).hexdigest()[:6],16)
norm=lambda s:re.sub(r'\s+',' ',s).strip()
L={}
def dazu(schl,text,rolle,fx,eile=1,sprich=None):L.setdefault(schl,dict(text=sprich or text,rolle=rolle,fx=fx,eile=eile))
for e in Z:
    t=norm(e['t']);w=e['wer']
    if w=='wand' or re.search(r"[{}+\[\]=]|\?:",t) or t in('frieden','gezuendet','Mark.','Ein Haus muss weg:') or t[0] in '.,:':continue
    if w=='wache' and 'n_' in e['wo']:dazu('|'+t,t,'nacht','nacht')
    elif w=='wache':dazu('|'+t,t,'wache'+str(1+zu(t)%4),'funk',1.1 if 'angst' in e['wo'] or 'feuer' in e['wo'] else 1)
    elif w=='?':
        r=next((q for q in Q if t.startswith(q[0])),('','wache'+str(1+zu(t)%4),'funk'))
        if r[1]:dazu('|'+t,t,r[1],r[2])
    elif w in ROLLE:dazu(w+'|'+t,t,w,{'geist':'geist','nachttor':'nacht'}.get(w,'nah'))
for p in('2406','8052'):
    t=' … '.join(p)+'. Bitte. Mach nur das Licht nicht aus.';dazu('|'+t,t,'wache2','nah',1,' … '.join('null eins zwei drei vier fünf sechs sieben acht neun'.split()[int(c)] for c in p)+'. Bitte! Mach nur das Licht nicht aus!')
GE=json.loads((R/'ton/gespraeche.json').read_text(encoding='utf8'))
for g in GE['wachen']:
    for i,t in enumerate(g):dazu('|'+t,t,['wache1','wache3','wache2'][i%2+(zu(g[0])%2)],'nah')
for t in GE['stadtfunk']:dazu('|'+t,t,'stimme','laut')
for t in GE['bord']:dazu('|'+t,t,'bahn','laut')
for t in GE['radio']:dazu('|'+t,t,'stimme','radio')
for t in GE['reim']:dazu('|'+t,t,'kind','reim')
EI=re.search(r'const EITEL_TAL=\[(.*?)\];',(R/'inhalt/daten/denkmal.js').read_text(encoding='utf8'),re.S)[1]
for t in re.findall(r"'([^']+)'",EI):dazu('|'+norm(t),norm(t),'krahl','laut')
def ssml(e):
    t=e['text'].replace('&','und').replace('<','').replace('’',"'");t=re.sub(r'\b[A-ZÄÖÜ]{3,}\b',lambda m:m[0].lower(),t);t=re.sub(r'\s*…\s*','<break time="420ms"/> ',t).replace(' – ',', ')
    return '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="de-DE">'+t+'</speak>'
for k,e in L.items():
    e['basis'],e['ton'],e['tempo']=ROLLE[e['rolle']];e['id']=hashlib.md5((e['basis']+ssml(e)).encode()).hexdigest()[:14]
(A/'auftrag.json').write_text(json.dumps([dict(id=e['id'],basis=e['basis'],ssml=ssml(e)) for e in L.values()],ensure_ascii=False),encoding='utf8')
if subprocess.run(['powershell.exe','-NoProfile','-ExecutionPolicy','Bypass','-File',str(R/'ton/sprechen.ps1'),str(A/'auftrag.json'),str(A)],creationflags=0x4000).returncode:sys.exit(1)
FF=['ffmpeg','-hide_banner','-loglevel','error','-threads','1','-y'];RT=24000
def fertig(it):
    k,e=it;p=e['ton'];t=e['tempo']*e['eile']/p
    r=subprocess.run(FF+['-i',str(A/(e['id']+'.wav')),'-af',f'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,asetrate={int(16000*p)},aresample={RT},atempo={t:.4f},{FX[e["fx"]]}','-ac','1','-ar',str(RT),'-f','f32le','-'],capture_output=True,creationflags=0x4000)
    a=np.frombuffer(r.stdout,np.float32).copy();assert len(a)>RT*.2,(k,r.stderr)
    s=np.random.default_rng(zu(k));n=len(a);g=np.abs(a)>.02;a*=.13/max(1e-4,np.sqrt(np.mean(a[g]**2)))
    if e['fx']=='funk':
        # Rauschen und Knacken der Sprechtaste
        v=int(.09*RT);h=int(.13*RT);a=np.concatenate([np.zeros(v),a,np.zeros(h)]);w=np.convolve(s.normal(0,1,len(a)),[1,-.7],'same')*.012;w[:v]*=5*np.linspace(1,.3,v);w[-h:]*=6*np.linspace(1,0,h);a=a+w
    if e['fx'] in('band','radio'):a=a+np.convolve(s.normal(0,1,n),np.ones(3)/3,'same')*(.012 if e['fx']=='band' else .005)
    a=np.tanh(a*1.5)/1.5;a*=min(1,.9/np.abs(a).max());f=min(200,len(a)//4);a[:f]*=np.linspace(0,1,f);a[-f:]*=np.linspace(1,0,f)
    o=subprocess.run(FF+['-f','f32le','-ar',str(RT),'-ac','1','-i','-','-c:a','libopus','-b:a','22k','-application','voip','-f','ogg','-'],input=a.astype(np.float32).tobytes(),capture_output=True,creationflags=0x4000)
    assert o.stdout,(k,o.stderr);return k,o.stdout,len(a)/RT
with ThreadPoolExecutor(2) as ex:F=list(ex.map(fertig,L.items()))
for datei,ist in(('funk',lambda k:k[0]=='|'),('rede',lambda k:k[0]!='|')):
    d={k:base64.b64encode(b).decode() for k,b,_ in F if ist(k)};p=R/f'inhalt/js/stimmen-{datei}.js'
    p.write_text('// Erzeugt von ton/stimmen.py, nicht von Hand ändern\nObject.assign(SPR.ton,'+json.dumps(d,ensure_ascii=False,separators=(',',':'))+');\n',encoding='utf8');print(p.name,len(d),'Zeilen',round(p.stat().st_size/1e6,2),'MB')
print(round(sum(f[2] for f in F)/60,1),'Minuten')
