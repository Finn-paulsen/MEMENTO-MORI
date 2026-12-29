"""Nur v32 rendern. Gleiche lokale Stimmen und Filter wie im Hauptspiel."""
from pathlib import Path
import sys
src=Path(__file__).with_name('stimmen.py').read_text(encoding='utf8')
src=src.replace("Z=json.loads(Path(sys.argv[1]).read_text(encoding='utf8'))['o'];","")
sys.argv=['elf.py','',str(Path(__file__).parent/'arbeit32')]
exec(src[:src.index('for e in Z:')])
js=(R/'inhalt/daten/elf.js').read_text(encoding='utf8')
for k,w,t in re.findall(r"^ (\w+):\['(\w+)','([^']+)'\]",js,re.M):
    fx='band' if k.startswith('funk') else 'nah'
    key=('' if k.startswith(('funk','hof')) else w)+'|'+t
    tempo=.92 if k in ('buch','name','schnitt','dank','mara4','grund') else .99
    dazu(key,t,w,fx,tempo)
assert len(L)==js.split('const ELF={')[1].split('};')[0].count(":['")
exec(src[src.index('def ssml('):src.index('for datei,ist')])
(R/'inhalt/js/stimmen-elf.js').write_text('Object.assign(SPR.ton,'+json.dumps({k:base64.b64encode(b).decode() for k,b,_ in F},ensure_ascii=False)+');',encoding='utf8')
print(len(F),round(sum(d for _,_,d in F)))
