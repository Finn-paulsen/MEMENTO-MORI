'use strict';
// Elf Minuten. Text und Besetzung sind zugleich die Quelle für ton/elf.py.

const elfText=k=>ELF[k][1];
function elfMerken(k){HABE[k]=true;merke()}
function elfSenden(w){
 if(HABE.elfSendung)return;
 HABE.elfSendung=w;
 merk('Elf Minuten',w==='ganz'?'Das Tal hörte die Aufnahme mit der Aussage deines Bruders.':w==='kurz'?'Die Aufnahme lief ohne den Namen des Zeugen.':'Das Band blieb unter Verschluss.');
 merke()
}
function elfEnde(){
 return {ganz:'Drei Witwen bekommen Post vom Amt. Zum ersten Mal liegt ein Scheck bei.',kurz:'Selma Voss steht jeden Montag vor dem Amt. Seit letzter Woche stehen dort vier Frauen.',zu:'Im Archiv steht noch immer, Schacht vier sei leer gewesen. Jemand hat die Seite mit Bleistift unterstrichen.'}[HABE.elfSendung]
}
function elfEinbau(){
 const J=D_.jule.n,V=D_.voss.n,B=D_.bruder.n,T=D_.krahl.n,M=D_.mara.n,I=D_.kap_ilse.n;
 if(J.spur)return;
 const node=(k,o,f)=>({t:elfText(k),o,f}),weg=['(Gehen)',null];
 const offen=()=>false; // Die Spule gehörte zur alten Geschichte
 for(const n of [J.neu,J.wieder])n.o.unshift(['Was hat mein Bruder hiergelassen?','spur',null,offen]);
 J.spur=node('spur',[['Was ist auf dem Band?','band'],weg]);
 J.band=node('band',[['Warum hast du es behalten?','warum']]);
 J.warum=node('warum',[['Und meine Pistole?','fund',null,()=>!HABE.jule],weg],()=>{
   if(HABE.elfBand)return;
   elfMerken('elfBand');merk('Elf Minuten','Jules Spule. Frag Selma Voss im Seewerk nach dem Relais. Dein Bruder kennt den Schluss.')
 });
 I.wer.o.unshift(['Was haben Sie vor dem Eis gemacht?','ilse32',null,()=>!HABE.elfIlse]);
 I.ilse32=node('ilse',[['Und warum bin ich wach?','wach'],['Geh nach Hause.','gut',()=>{RUF.ehre+=3}]],()=>elfMerken('elfIlse'));
 for(const n of [V.neu,V.mein])n.o.unshift(['Was geschah in der Nachtschicht an Schacht vier?','schicht',null,()=>!HABE.elfVoss]);
 V.schicht=node('schicht',[['Was schaltete der Schlüssel?','schalter']]);
 V.schalter=node('schalter',[['Glaubst du dem Buch?','buch']]);
 V.buch=node('buch',[weg],()=>{elfMerken('elfVoss');merk('Die Grubenlampe','Selma Voss hat die Lampe ihres Vaters bezahlt. Im Schichtbuch steht, unten sei niemand gewesen.')});
 T.a.o.unshift(['Erzähl mir von der Nacht in Schacht vier.','chef',null,()=>!HABE.elfThorn&&(HABE.elfBand||HABE.elfVoss||HABE.elfIlse)]);
 T.chef=node('chef',[['Ich will es von dir hören.','wahl']]);
 T.wahl=node('wahl',[['Wer war unten am Telefon?','name'],['Was steht im Bericht?','schuld']]);
 T.name=node('name',[['Und was hast du den Familien gesagt?','schuld']]);
 T.schuld=node('schuld',[['Das Geld war da.','anklage'],['Gib mir den Schlüssel.','ende']],()=>elfMerken('elfThorn'));
 T.anklage=node('anklage',[['Der Schlüssel.','ende']]);
 B.verrat.t=()=>elfText(HABE.b_2?'band2':'bruch');
 const einstieg=D_.bruder.s;
 D_.bruder.s=()=>{const k=einstieg();return k==='verrat'&&HABE.elfBruder?'antwort32':k};
 B.antwort32=node('antwort32',B.verrat.o.slice());
 B.verrat.o.unshift(['Warum hattest du solche Angst vor mir?','grund',null,()=>!HABE.elfBruder]);
 B.los.o.unshift(['Warum hast du mich wieder aufgeweckt?','kabel',null,()=>!HABE.elfBruder]);
 B.grund=node('grund',[['Und warum hast du mich dann rausgeholt?','kabel']]);
 B.leitung=node('leitung',[['Und dann?','schnitt']]);
 B.kabel=node('kabel',[['Ilse sagt, nur meine Leitung war durch.','leitung',null,()=>HABE.leitung&&HABE.ilseHilfe],['Du bist in den Bunker gegangen.','schnitt']]);
 B.schnitt=node('schnitt',[['Was ist noch auf der Spule?','zeuge']]);
 B.zeuge=node('zeuge',[['Was willst du, dass ich tue?','bitte']]);
 B.bitte=node('bitte',[['Und jetzt?','antwort32',null,()=>!HABE.bruder&&HABE.verrat],weg],()=>{
   elfMerken('elfBruder');merk('Der Zeuge','Dein Bruder steht zu seiner Aussage. Sprich mit Jule oder Selma Voss über die Sendung.')
 });
 for(const [d,roots,prefix] of [[J,[J.neu,J.wieder],''],[V,[V.neu,V.mein],'v']]){
   for(const n of roots)n.o.unshift(['Die Aufnahme über den Werksfunk senden …','senden',null,()=>HABE.elfBruder&&!HABE.elfSendung]);
   d.senden=node(prefix?'warte':'pult',[
     ['Alles senden. Auch seine Aussage.','ganz',()=>elfSenden('ganz')],
     ['Den Zeugen schützen. Vor seiner Aussage stoppen.','kurz',()=>elfSenden('kurz')],
     ['Band unter Verschluss halten.','zu',()=>elfSenden('zu')],
     ['Ich entscheide später.',null]]);
   for(const k of ['ganz','kurz','zu'])d[k]=node(prefix+k,[weg])
 }
 B.los.o.unshift(['Hast du gestern Radio gehört?','radio32',null,()=>!!HABE.elfSendung&&!HABE.elfAntwort]);
 B.radio32={t:()=>elfText(({ganz:'dank',kurz:'schutz',zu:'still'})[HABE.elfSendung]),f:()=>elfMerken('elfAntwort'),o:[weg]};
 M.neu.o.unshift(['Du hast von Schacht vier gehört?','frage32',null,()=>!!HABE.elfSendung&&!HABE.elfMara]);
 M.frage32={t:()=>elfText(({ganz:'mara1',kurz:'mara2',zu:'mara3'})[HABE.elfSendung]),o:[['Wie hieß deine Mutter?','lene']]};
 M.lene=node('mara4',[['Erzähl mir von ihr.','holl']],()=>elfMerken('elfMara'));
 const vorher=J.wieder.t;
 J.wieder.t=()=>HABE.duese||HABE.flamme?vorher():RUF.angst>30?elfText('hart'):RUF.ehre>9?elfText('sanft'):vorher()
}
function elfStep(){
 if(mission<7||wiese||DLG||lines.length||sayT>0||funkT>0||SPR.jetzt||!running||fin)return;
 if(HABE.elfSendung&&!HABE.elfGespielt&&HABE.elfSendung!=='zu'){
   elfMerken('elfGespielt');
   talk(...(HABE.elfSendung==='ganz'?['funk1','funk2','funk3']:['funk1','funk2']).map(k=>['Werksfunk   „'+elfText(k)+'“',4]));
 }else if(!HABE.elfHof&&HABE.elfBruder&&HABE.bruder!==2&&bro.act&&bro.stay&&!bro.weg&&NPC.jule?.hp>0&&
   Math.hypot(pl.x-bro.x,pl.z-bro.z)<16&&Math.hypot(NPC.jule.x-bro.x,NPC.jule.z-bro.z)<24){
   elfMerken('elfHof');talk(...['hof1','hof2','hof3'].map(k=>[(k==='hof2'?'Bruder':'Jule')+'   „'+elfText(k)+'“',3]))
 }
}
