"""Zusatzaufnahmen mit der lokalen Verarbeitung aus stimmen.py."""
from pathlib import Path
import sys
src=Path(__file__).with_name('stimmen.py').read_text(encoding='utf8')
src=src.replace("Z=json.loads(Path(sys.argv[1]).read_text(encoding='utf8'))['o'];","")
sys.argv=['kalt.py','',str(Path(__file__).parent/'arbeit31')]
exec(src[:src.index('for e in Z:')])
for t,rolle,fx in [
 ('Die Eins lebt noch.','wache1','funk'),('Dann sag das Thorn.','wache3','funk'),
 ('Stollen drei. … Druckausgleich. … Gelbe Linie freihalten.','bahn','laut'),
 ('Förderkorb fährt aufwärts. … Hände weg vom Gitter.','bahn','laut'),
 ('Wir haben euch eine Zukunft geschenkt. … Vergesst niemals, was sie uns gekostet hat.','krahl','laut')]:
    dazu('|'+t,t,rolle,fx)
for w,t in [('hinnerk','Die Hechte sind heute drüben am Pumpenhaus.'),('hinnerk','Leise. Da beißt gerade einer.'),('anselm','Was liegt dir noch auf dem Herzen?'),('voss','Ich muss die Anzeigen im Auge behalten. Was gibt’s?'),('kapitaen','Noch eine Frage vor dem Start?'),('w_behn','Ich habe kurz Zeit. Was gibt’s?'),('kant','Wieder da? Was brauchst du?'),('w_ilse','Sie haben mich damals aus dem Eis geholt. Das vergesse ich Ihnen nicht.')]+[(w,'Noch etwas?') for w in ['jule','w_ilse','kap_ilse','kap_behn','kap_leser','schalterin','mechaniker']]:
    dazu(w+'|'+t,t,w,'nah')
exec(src[src.index('def ssml('):src.index('for datei,ist')])
(R/'inhalt/js/stimmen-kalt.js').write_text('Object.assign(SPR.ton,'+json.dumps({k:base64.b64encode(b).decode() for k,b,_ in F},ensure_ascii=False)+');',encoding='utf8')
print(len(F))
