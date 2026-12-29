"""Offline-Nachvertonung der bestehenden Dialogbanken. Aufruf siehe docs/WESTFLUEGEL.md."""
from pathlib import Path
import base64, json, os, re, sys, hashlib, subprocess, logging
from concurrent.futures import ThreadPoolExecutor
import onnxruntime as ort
from piper_tts import PiperVoice, SynthesisConfig
logging.getLogger('piper_tts').setLevel(logging.ERROR)
root=Path(__file__).resolve().parents[1]
js=root/'inhalt/js'
work=Path(sys.argv[1])
cache=work/'clips'
cache.mkdir(exist_ok=True)
def read(p):return p.read_text('utf8')
plan=json.loads(read(Path(__file__).with_name('besetzung.json')))
def cast(key,file):
    role,fx,*override=plan['zeilen'][file][key]
    return override[0] if override else key.partition('|')[2],role,fx
opts=ort.SessionOptions
def small():
    o=opts();o.intra_op_num_threads=2;o.inter_op_num_threads=1
    return o
ort.SessionOptions=small
models={k:PiperVoice.load(work/(k+'.onnx')) for k in ['thorsten','kerstin','emo','ramona','karlsson','eva_k']}
ort.SessionOptions=opts
# Bei diesen Modellen enden Verschlusslaute oft hart. Etwas mehr Auslauf
# vor dem Satzende lässt die Konsonanten hörbar ausklingen.
for name in ('karlsson','emo'):
    voice=models[name]
    voice.phonemize=lambda text,fn=voice.phonemize: [p+[' ',' ','.'] for p in fn(text)]
effects={'nah':'equalizer=f=2600:t=q:w=1:g=1.5','laut':'highpass=f=250,lowpass=f=4900,aecho=.92:.85:68|155:.11|.05','funk':'highpass=f=190,lowpass=f=5300','band':'lowpass=f=4300,vibrato=f=2:d=.035','radio':'highpass=f=200,lowpass=f=4700','nacht':'lowpass=f=3100,tremolo=f=33:d=.08','geist':'aecho=.96:.86:72|189:.16|.07','reim':'aecho=.9:.8:175|345:.3|.16'}
def render(item):
    key,file=item
    t,role,fx=cast(key,file)
    basis,pitch,speed=plan['rollen'][role]
    emotion={'geist':7,'nacht':7,'nachttor':7,'krahl':4,'wache1':4,'wraith':4}.get(role)
    if role=='wache1' and t.endswith('!') and len(t)<18:emotion=1
    model='emo' if emotion is not None else basis
    pitch=max(.94,min(1.07,pitch))
    t=t.replace('Notstromversorgung','Notstrom Versorgung').replace('NOTSTROMVERSORGUNG','Notstrom Versorgung').replace('07-A','null sieben A').replace('07-D','null sieben D').replace('07','null sieben').replace('SABLE','Säibel').replace('WRAITH','Räith').replace('Veyr','Wejer').replace('ELIC','Elick').replace('TITAN-GATE','Titan Geht')
    t=re.sub(r'\b[A-ZÄÖÜ]{3,}\b',lambda m:m[0].lower(),t).replace('…',' — ')
    fx=effects[fx]
    dest=cache/(hashlib.sha256(str((4 if model in ("ramona","karlsson","emo") else 3,t,model,emotion,pitch,speed,fx)).encode()).hexdigest()+'.ogg')
    if not dest.exists():
        v=models[model]
        if model=="ramona":speed*=.86
        cfg=SynthesisConfig(speaker_id=emotion,length_scale=max(.96,min(1.26 if model=="ramona" else 1.12,1.04*pitch/speed)),noise_scale=.53,noise_w_scale=.42)
        hz=v.config.sample_rate
        # synthesize() liefert einzelne Sätze ohne den Abstand von synthesize_wav().
        gap=.22 if fx in ('band','geist','nacht') else .135 if fx=='funk' else .18
        parts=[c.audio_int16_bytes for c in v.synthesize(t,cfg)]
        pcm=bytes(2*int(.04*hz))+bytes(2*int(gap*hz)).join(parts)+bytes(2*int(.14*hz))
        if not parts:raise ValueError(key)
        hz=v.config.sample_rate
        chain=f'asetrate={int(hz*pitch)},aresample=24000,highpass=f=90,{fx},acompressor=threshold=0.16:ratio=2:makeup=1.15,alimiter=limit=.9'
        data=subprocess.check_output(['ffmpeg','-loglevel','error','-f','s16le','-ar',str(hz),'-ac','1','-i','-','-af',chain,'-c:a','libopus','-b:a','32k','-f','ogg','-'],input=pcm)
        assert len(data)>400,key
        dest.write_bytes(data)
    return key,base64.b64encode(dest.read_bytes()).decode()
with ThreadPoolExecutor(max_workers=2) as pool:
    for file in ['kommentar-ton','stimmen-bunker','stimmen-kalt','stimmen-rat','stimmen-elf','stimmen-funk','stimmen-rede','stimmen-tal']:
        if os.environ.get('NUR',file)!=file:continue # NUR=stimmen-tal vertont nur diese Bank
        p=js/(file+'.js')
        a='const ICH_TON=' if file=='kommentar-ton' else 'Object.assign(SPR.ton,'
        b=';' if file=='kommentar-ton' else ');'
        s=read(p).strip()
        bank=json.loads(s.split(a)[1][:-len(b)])
        todo=[(k,file) for k in plan['zeilen'][file]]
        if len(sys.argv)>2:
            todo=[(k,f) for k,f in todo if plan['zeilen'][f][k][0] in sys.argv[2:]]
            if not todo:continue
        print(file,len(todo),flush=True)
        for k,data in pool.map(render,todo):bank[k]=data
        p.write_text(a+json.dumps(bank,ensure_ascii=False)+b+'\n','utf8')
