"""Durchsagen der Anlage, WRAITHs Aufzeichnung und Dr. Veyr im Prolog. Aufruf: python ton/bunker.py, schreibt js/stimmen-bunker.js"""
from pathlib import Path
import sys,re
src=Path(__file__).with_name('stimmen.py').read_text(encoding='utf8')
src=src.replace("Z=json.loads(Path(sys.argv[1]).read_text(encoding='utf8'))['o'];","")
sys.argv=['bunker.py','',str(Path(__file__).parent/'arbeit-bunker')]
exec(src[:src.index('for e in Z:')])
L.clear();ROLLE['anlage']=('Hedda',.86,.86)
wacht=(R/'js/bv-wacht.js').read_text(encoding='utf8')
for t in re.findall(r"bwSag\('([^']+)'",wacht)+re.findall(r"bwSag\('([^']+)'",(R/'js/blackveil-prologue.js').read_text(encoding='utf8'))+re.findall(r"bwSag\('([^']+)'",(R/'js/bv-energie.js').read_text(encoding='utf8')):
    s=t.replace('07-A','null sieben A').replace('07-D','null sieben D').replace('07','null sieben').replace('TITAN-GATE','Titan Geht').replace('SABLE','Säibel')
    dazu('|'+t,t,'anlage','laut',sprich=s)
# WRAITHs Aufzeichnung und Dr. Veyr
ROLLE['wraith']=('Stefan',.88,.9);ROLLE['veyr']=('Stefan',.97,.92);en=(R/'js/bv-energie.js').read_text(encoding='utf8')
for t in re.findall(r"sagt:'([^']+)'",en):dazu('|'+norm(t),t,'wraith','band',sprich=t.replace('Veyr','Wejer'))
for t in re.findall(r"\b(?:v|v_\w+):\{t:'([^']+)'",en):dazu('bv_k12|'+norm(t),t,'veyr','nah',sprich=t.replace('Veyr','Wejer'))
exec(src[src.index('def ssml('):src.index('for datei,ist')])
(R/'js/stimmen-bunker.js').write_text('Object.assign(SPR.ton,'+json.dumps({k:base64.b64encode(b).decode() for k,b,_ in F},ensure_ascii=False)+');',encoding='utf8')
for k,_,d in F:print('%.1f s'%d,k)
