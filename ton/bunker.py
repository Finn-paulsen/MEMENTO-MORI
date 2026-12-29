"""Durchsagen der Anlage, WRAITHs Aufzeichnung und Dr. Veyr im Prolog. Aufruf: python ton/bunker.py, schreibt inhalt/js/stimmen-bunker.js"""
from pathlib import Path
import sys,re
src=Path(__file__).with_name('stimmen.py').read_text(encoding='utf8')
src=src.replace("Z=json.loads(Path(sys.argv[1]).read_text(encoding='utf8'))['o'];","")
sys.argv=['bunker.py','',str(Path(__file__).parent/'arbeit-bunker')]
exec(src[:src.index('for e in Z:')])
L.clear();ROLLE['anlage']=('Hedda',.86,.86)
wacht=(R/'spiel/bv-wacht.js').read_text(encoding='utf8')
for t in re.findall(r"bwSag\('([^']+)'",wacht)+re.findall(r"bwSag\('([^']+)'",(R/'spiel/blackveil-prologue.js').read_text(encoding='utf8'))+re.findall(r"bwSag\('([^']+)'",(R/'spiel/bv-energie.js').read_text(encoding='utf8'))+re.findall(r"bwSag\('([^']+)'",(R/'spiel/bv-technik.js').read_text(encoding='utf8')):
    s=t.replace('07-A','null sieben A').replace('07-D','null sieben D').replace('07','null sieben').replace('TITAN-GATE','Titan Geht').replace('SABLE','Säibel')
    dazu('|'+t,t,'anlage','laut',sprich=s)
# WRAITHs Aufzeichnung und Dr. Veyr
ROLLE['wraith']=('Stefan',.88,.9);ROLLE['veyr']=('Stefan',.97,.92);en=(R/'inhalt/daten/bv-energie.js').read_text(encoding='utf8')+(R/'spiel/bv-energie.js').read_text(encoding='utf8')
for t in re.findall(r"sagt:'([^']+)'",en):dazu('|'+norm(t),t,'wraith','band',sprich=t.replace('Veyr','Wejer'))
for t in re.findall(r"\b(?:v|v_\w+):\{t:'([^']+)'",en):dazu('bv_k12|'+norm(t),t,'veyr','nah',sprich=t.replace('Veyr','Wejer'))
# ELIC: ruhig, nah, ein leiser zweiter Klang darunter
ROLLE['elic']=('Katja',.9,.9);FX['elic']='highpass=f=110,equalizer=f=2600:t=q:w=1.2:g=2,chorus=0.7:0.7:22|31:0.28|0.2:0.35|0.5:0.6|0.9,aecho=0.9:0.6:43|87:0.16|0.09'
el=(R/'spiel/bv-elic.js').read_text(encoding='utf8');es=lambda t:t.replace('07-A','null sieben A').replace('SABLE','Säibel').replace('ELIC','Elick').replace('Veyr','Wejer').replace('ECHO','Echo')
for t in re.findall(r"\btext:'([^']+)'",el)+re.findall(r"elSag\('([^']+)'",el):dazu('|'+norm(t),t,'elic','elic',sprich=es(t))
for t in re.findall(r"\b\w+:\{t:'([^']+)'",el):dazu('elic|'+norm(t),t,'elic','elic',sprich=es(t))
exec(src[src.index('def ssml('):src.index('for datei,ist')])
(R/'inhalt/js/stimmen-bunker.js').write_text('Object.assign(SPR.ton,'+json.dumps({k:base64.b64encode(b).decode() for k,b,_ in F},ensure_ascii=False)+');',encoding='utf8')
for k,_,d in F:print('%.1f s'%d,k)
