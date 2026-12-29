"""python ton/elic.py PFAD/kerstin.onnx (piper-tts 1.9.3, ffmpeg).
https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/kerstin/low
"""
from pathlib import Path
import base64, json, re, subprocess, sys
from piper_tts import PiperVoice, SynthesisConfig
root=Path(__file__).resolve().parents[1]/'inhalt/js'
model=Path(sys.argv[1])
voice=PiperVoice.load(str(model))
file=root/'stimmen-bunker.js'
bank=json.loads(file.read_text('utf8').split('SPR.ton,',1)[1].rstrip(');\n '))
src='\n'.join(p.read_text('utf8') for p in (root.parent.parent/'spiel/bv-elic.js',root.parent.parent/'spiel/bv-tiefe.js') if p.exists())
keys=['|'+s for s in re.findall(r"(?:\btext:|elSag\()'([^']+)'",src)]
keys+=['elic|'+s for s in re.findall(r"\b\w+:\{t:'([^']+)'",src)]
keys+=['|'+s for s in re.findall(r"\bstimme:'([^']+)'",src)]
for key in dict.fromkeys(keys):
    key=' '.join(key.split())
    t=key.split('|')[1].replace('07-A','null sieben A').replace('SABLE','Säibel').replace('ELIC','Elick').replace('Veyr','Wejer').replace('WRAITH','Räith')
    gap=.29 if '…' in t or '?' in t else .175
    audio=bytes(1280)+bytes(2*int(gap*16000)).join(c.audio_int16_bytes for c in voice.synthesize(t,SynthesisConfig(length_scale=1.04,noise_scale=.49,noise_w_scale=.38)))+bytes(4480)
    fx='highpass=f=95,asetrate=15500,aresample=24000,acompressor=threshold=0.16:ratio=2,aecho=0.9:0.87:29|79:0.08|0.035,alimiter=limit=0.91'
    data=subprocess.run(['ffmpeg','-loglevel','error','-f','s16le','-ar','16000','-ac','1','-i','-','-af',fx,'-c:a','libopus','-b:a','36k','-f','ogg','-'],input=audio,stdout=subprocess.PIPE,check=True).stdout
    bank[key]=base64.b64encode(data).decode()
file.write_text('Object.assign(SPR.ton,'+json.dumps(bank,ensure_ascii=False)+');',encoding='utf8')
print(len(set(keys)), 'ELIC')
