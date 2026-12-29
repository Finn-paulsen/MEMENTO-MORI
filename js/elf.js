'use strict';
// Elf Minuten. Text und Besetzung sind zugleich die Quelle für ton/elf.py.
const ELF={
 spur:['jule','Dein Bruder hat mir die Spule in die Hand gedrückt. Die war noch warm. Dann hat er gefragt, ob man bei so einem Ding auch die eigene Stimme löschen kann.'],
 band:['jule','Hör auf den Anfang. Erst kommt die Uhr vom Werk. Dann elf Minuten lang nur dieses Ticken. … Ich hab an der Stelle beinahe drübergespielt.'],
 warum:['jule','Weil ich das Geräusch kenne. So klingt ein Relais, das Strom kriegt und trotzdem nicht anzieht. Irgendwer hat es festgehalten.'],
 ilse:['kap_ilse','Vor dem Eis? … Auf Station hab ich damals einen Jungen beatmet. Mit der Hand. Als das Licht wiederkam, hat er mir in den Finger gebissen. Ich hatte noch nie so gern Schmerzen.'],
 schicht:['voss','Ich hatte die Frühschicht. Auf meinem Stuhl saß noch der Mann von der Nacht. Elf Minuten, hat er gesagt. Immer wieder. Dann hat er mir den Schlüssel gegeben.'],
 schalter:['voss','Die Klinik hing am selben Notstrom wie die Pumpen von Schacht vier. Der Diesel schaffte nur eins von beiden. Im Buch steht, unten sei schon keiner mehr gewesen.'],
 buch:['voss','Mein Vater hat seine Grubenlampe nie zurückgegeben. Jeden Monat kam eine Mahnung. … Nach der dritten hab ich die Lampe bezahlt.'],
 chef:['krahl','Elf Minuten. … Wissen Sie, wie oft man in elf Minuten den Hörer abheben kann?'],
 wahl:['krahl','Der Arzt hat mir den Hörer ans Bett eines Kindes gehalten. Ich habe die Pumpen abschalten lassen. Als unten das Wasser kam, hatte das Kind wieder Luft.'],
 name:['krahl','Paul. … Mein kleiner Bruder. Er war der Steiger. Er hat die Männer noch mal durchgezählt. Dann bat er mich, Mutter zu sagen, er sei gleich da.'],
 schuld:['krahl','Im Bericht stand, der Schacht sei leer gewesen. Mit meiner Unterschrift. Sonst hätten die Witwen erfahren, dass sie Anspruch auf eine Rente hatten.'],
 anklage:['krahl','Ja. Ich hätte die Renten zahlen können. … Sie möchten, dass ich jetzt wieder von dem Kind anfange. Diesmal lasse ich es.'],
 antwort32:['bruder','Der Seitenschneider liegt noch in meiner Jacke. … Soll ich die Jacke holen? Oder soll ich gehen?'],
 band2:['bruder','Du hast die Aufnahme vom Steinbruch gehört? … Ich hab an dem Tag zwei Kisten besorgt. Eine für deine Bücher. Eine für das Geschirr. Ich dachte wirklich, ich helfe dir beim Umzug.'],
 leitung:['bruder','Ilse lebt? … Sie hat mir gezeigt, welche Leitung zu dir führt. Ich hab ihr versprochen, ich hol sie als Erste raus. Dann kamen die Wachen.'],
 bruch:['bruder','Ich hab unterschrieben. Sie wollten dich fortbringen. Auf dem Papier stand Umsiedlung. Ich hätte auch unterschrieben, wenn da Gefängnis gestanden hätte.'],
 grund:['bruder','Weißt du noch, wie du nachts die Stiefel vor meiner Tür ausgezogen hast? Damit ich nicht wach werde. … Ich lag schon wach. Ich hab immer gezählt, mit wie vielen Schritten du zurückkommst.'],
 kabel:['bruder','Im Archiv fand ich die Aufnahme. Im Buch stand, der Schacht war leer. Auf dem Band rief einer nach seiner Mutter. Und dann sah ich deine Karte. … Kapsel eins. Leer.'],
 schnitt:['bruder','Ich hab den Seitenschneider zweimal angesetzt. Beim ersten Mal bin ich wieder raus. … Das wollte ich dir eigentlich nie erzählen.'],
 zeuge:['bruder','Am Ende vom Band sag ich, wer ich bin und wo ich das Original gefunden hab. Ohne den Satz heißt es wieder, die Aufnahme sei gefälscht. Mit ihm wissen sie, wo sie mich finden.'],
 bitte:['bruder','Wenn du es sendest, lass mich den Satz zu Ende sagen. Ich hab lang genug für andere unterschrieben.'],
 pult:['jule','Der Sender ist warm. Ich kann die ganze Spule laufen lassen. Oder ich halte vor der letzten Stimme an. Dein Bruder hat da seine Aussage draufgesprochen.'],
 warte:['voss','Die Werksleitung ist frei. Am Ende gibt dein Bruder sich als Zeuge zu erkennen. Soll ich die Spule vorher anhalten?'],
 ganz:['jule','Läuft. … Siehst du den Zeiger? Der schlägt sogar aus, wenn dein Bruder vor dem ersten Wort Luft holt.'],
 kurz:['jule','Ich hab vor seinem Atemzug gestoppt. Jetzt ruft einer aus der Siedlung an. Er will wissen, wer das Band gefunden hat.'],
 zu:['jule','Gut. Ich wickel es zurück. … Und wenn Frau Voss morgen wieder hier steht, erklärst du es ihr.'],
 vganz:['voss','Jetzt haben sie einen Zeugen. Ich nehme das Schichtbuch mit aufs Amt. Diesmal warte ich, bis mir einer den Empfang quittiert.'],
 vkurz:['voss','Sein Name ist raus. Ich verstehe das. Aber meinen muss ich jetzt ganz allein unter den Antrag setzen.'],
 vzu:['voss','Dann machen Sie die Tür hinter sich zu. Ich möchte das Band noch einmal hören. Allein.'],
 dank:['bruder','Eben war eine Frau hier. Ich dachte, jetzt holen sie mich. Sie wollte nur wissen, ob ihr Mann auf dem Band was gesagt hat. Wir haben es dreimal angehört.'],
 schutz:['bruder','Du hast mich rausgeschnitten. Früher hast du für mich die Tür zugemacht, wenn es laut wurde. … Ich bin inzwischen groß.'],
 still:['bruder','Ich hab die ganze Nacht am Radio gesessen. Irgendwann kam der Wetterbericht. Da wusste ich, du hast dich entschieden.'],
 mara1:['mara','Dein Bruder hat im Radio gesagt, wer er ist. Hier hat meine Mutter ihren in die Unterseite vom Tisch geritzt. Hilfst du mir, ihn umzudrehen?'],
 mara2:['mara','Bei euch hört das Band mitten im Atemzug auf. Ich kenne das. Bei uns im Dorf fehlen auf einmal siebzehn Hausnummern.'],
 mara3:['mara','Frau Voss hat mich gefragt, wie lange man warten muss, bis einer redet. Ich hab ihr einen Stuhl hingestellt.'],
 mara4:['mara','Da. Lene. Vier Buchstaben. … Wenn du von Hollenbach erzählst, fang mit denen an.'],
 sanft:['jule','Ich hab gesehen, wie du mit den Leuten umgehst. Deshalb liegt die Spule noch hier.'],
 hart:['jule','Leg erst die Hand vom Griff. … Gut. Jetzt können wir reden.'],
 funk1:['bahn','Schacht vier an die Warte. Wir sind noch unten. Hört ihr uns?'],
 funk2:['wache3','Paul, bleib dran. Ich hol deinen Bruder.'],
 funk3:['bruder','Ich bin der Bruder des Mannes aus Kapsel eins. Ich hab das Band im Archiv gefunden. Meine Unterschrift steht im Ausleihbuch.'],
 hof1:['jule','Du hast die ganze Nacht das Licht angelassen.'],
 hof2:['bruder','Wenn ich es ausmache, höre ich wieder das Relais.'],
 hof3:['jule','Dann lass es an. Ich setz Kaffee auf.']
};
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
