'use strict';
/* Thorn, der Wärter. Die Sieben haben ihm das Tal verpachtet, solange WRAITH schläft.
   Vier Gelände liegen im Weg. Dort gibt es Ausrüstung und das, was der nächste Ort verlangt.
     Sägewerk   Gewehr, Benzin             Talfunk in Eden
     Steinbruch Schrotflinte, Lieferschein Stadttor
     Zentrale   Haftladungen, Grenzhebel   Grenze nach Neonhafen
     Seewerk    Schubhandschuh, Tesla      Strom für Helios
   Mit jedem blauen Licht schickt er mehr. HABE.th {benzin,tor,jagd,wahl,sag} */
const THW={jagd:0,ort:null,leute:[],wagen:0,t:0,schau:0,zu:''};
const thD=()=>HABE.th||(HABE.th={sag:{}});
const thFrei=()=>kryoTest()||BENCH||wiese||mission===11;
// Zerstörte Schalter zählen als offen, damit nichts dauerhaft zu bleibt
const thStrom=()=>WS.mein||WS.tot||!!HABE.werk||!!pu('ka')?.weg||!!pu('kb')?.weg;
const thStadt=()=>!thFrei()&&!HABE.stadtpass;
const thGrenze=()=>!thFrei()&&!HABE.th?.tor;
const TH_ORTE=[
 ['Sägewerk','Gewehr und Benzin',()=>pl.has[1]&&(HABE.kanister||HABE.th?.benzin)],
 ['Steinbruch','Schrotflinte und Lieferschein',()=>HABE.schrot&&HABE.stadtpass],
 ['Zentrale','Haftladungen und Grenzhebel',()=>HABE.ladung&&HABE.th?.tor],
 ['Seewerk','Schubhandschuh, Teslaspule, Strom',()=>HABE.handschuh&&HABE.tesla&&thStrom()]];
/* Was vor dem nächsten der Sieben noch zu tun ist: [Titel, Warum, Schritt, x, z, y] */
function thSchritt(k){
  const e=HABE.eden||{},v=HABE.vesper||{},t=HABE.th||{};if(!HABE.heim||thFrei())return null;
  if(k===1&&e.grab&&!e.liste&&!t.benzin&&!HABE.kanister)return['Benzin für den Talfunk','Der Talfunk in Eden hat keinen Strom. Thorns Leute im Sägewerk haben Benzin, und im Büro steht ein Gewehr.','Kanister im Sägewerk holen',514,621,28];
  if(k===2&&!v.start||k===1&&e.flug&&!e.ende){
    if(thGrenze()&&thStadt())return['Rein in die Stadt','Thorn hat die Grenze zugemacht. Der Hebel steht in seiner Zentrale, und in die Stadt kommt nur, wer liefert.','Lieferschein im Steinbruch holen',...TH_PASS,24];
    if(thGrenze())return['Der Grenzhebel','Dein Lieferschein öffnet das Stadttor. Der Hebel für die Grenze steht in Thorns Schaltraum.',pl.y<hqY(6)-3?'Zentrale, 7. Stock':'Hebel „Grenztore“ am Pult',800,803,pl.y<hqY(6)-3&&!inHQ(pl)?SITE.city.h+4:hqY(6)+3]}
  if(k===5&&v.band&&!v.kastor&&!thStrom())return['Strom für Helios','Der Ring ist tot. Thorn hat die Leitung vom Seewerk gekappt, damit Ward nicht reden kann.',!WS.ka?'Schlüsselschalter A: Schaltwarte, Westwand':'Schlüsselschalter B: Turbinenhalle, Nordwand',742,930,WK.g+4];
  if(k===7&&!t.wahl)return['Thorn','Das Archiv verlangt den Schlüssel von Hollow. Thorn hat ihn seit hundert Jahren im Tresor.',cityDown?'Thorn wartet vor den Trümmern':'Zentrale, 9. Stock. Die Wachen lassen dich durch',krahl.x,krahl.z,inHQ(pl)||cityDown?krahl.y+4:SITE.city.h+4];
  return null;
}
/* ------------------------------------------------- Beute und Sperren */
const TH_PASS=[748,436];
function thItems(){
  item({id:'gewehr',wp:1,x:521,y:28,z:624,t:'Ein altes Jagdgewehr aus Riedels Büro. Geladen. Er wird es nicht vermissen.'});
  item({id:'stadtpass',x:TH_PASS[0],y:24,z:TH_PASS[1],t:'Ein Stapel Lieferscheine, schon gestempelt. Damit geht das Stadttor auf.'});
}
function thTalfunk(){ // vor dem ersten Lesen am Sender
  const d=thD();if(thFrei()||d.benzin||HABE.eden?.liste)return true;
  if(!HABE.kanister){say('Das Aggregat ist trocken. Benzin gibt es drüben in Thorns Sägewerk.',6);if(!d.sag.trocken){d.sag.trocken=1;merke();setGoal()}return false}
  d.benzin=true;merke();ton('energie',316,30,713,{v:1});say('Ein Schluck Benzin aus dem Kanister. Das Aggregat hustet und läuft.',4);return true;
}
function thHebel(){
  const d=thD();if(d.tor)return say('Die Grenztore stehen offen.',3);
  d.tor=true;merke();spStand();ton('gong',undefined,0,0,{v:1,r:.5});ton('energie',undefined,0,0,{v:.9,r:.6});
  for(const e of foes)if(e.k==='city'&&!e.ziv&&e.hp>0)e.sus=Math.max(e.sus||0,20);
  if(!KAM.an)kamera([[940,82,850,1021,46,795,'Grenztor']]);
  talk(['Zwei Kilometer weiter fährt eine Mauer auseinander.',4]);thSagt('tor','„Der Hebel war hundert Jahre nicht bewegt. … Ölen Sie ihn wenigstens.“');
}
function thRing(){ // Kaltstart in Helios
  if(thFrei()||thStrom()||HABE.vesper?.kastor)return true;
  say('Der Ring bekommt keinen Strom. Die Leitung kommt aus dem Seewerk, und das Seewerk gehört noch Thorn.',6);return false;
}
function thSchluessel(){ // Pulte im Archiv
  if(thFrei()||HABE.th?.wahl)return true;
  say('Am Pult ist ein Schlüsselloch, darunter steht HOLLOW. Den Schlüssel verwahrt Thorn. Zentrale, 9. Stock.',6);return false;
}
// Thorn spricht selten und leise
function thSagt(id,t){const d=thD();if(d.sag[id])return;d.sag[id]=1;merke();spaeter(4,()=>funk('Thorn: '+t,6))}
/* ------------------------------------------------------------ Die Jagd */
const TH_JAGD=[null,
 {sagt:'„In meinem Vertrag steht ein einziger Satz. Der Berg bleibt zu. … Bringen Sie ihn zurück ins Bett.“',info:'Thorns Streife sucht dich'},
 {sagt:'„Er hat mit Cross gesprochen. Nehmen Sie die Wagen.“',info:'Thorns Wagen sind auf der Straße'},
 {sagt:'„Voss lebt seit achtzig Jahren nur noch auf Band. Ich nicht. Lassen Sie die Drohnen steigen.“',info:'Suchdrohnen in der Luft'},
 {sagt:'„Wecken Sie die Nachtschicht. Und schreiben Sie auf, wie viele wiederkommen.“',info:'Die Nachtschicht ist unterwegs'},
 {sagt:'„Wissen Sie, was sie mir sagen, wenn noch ein Licht umspringt? Nichts. Sie sagen seit Wochen nichts mehr. … Alles, was fährt.“',info:'Thorn schickt alles, was fährt'},
 {sagt:'„Der Bagger ist eine dumme Idee. Ich weiß. Kommen Sie in den neunten Stock. Ich habe die Leute weggeschickt.“',info:'Der große Bagger rollt'}];
// Ebener, verdeckter Platz im Umkreis
function thPlatz(min,max){
  let w=null;for(let k=0;k<70;k++){const a=R()*6.283,q=min+R()*(max-min),x=Math.round(pl.x+Math.cos(a)*q),z=Math.round(pl.z+Math.sin(a)*q);if(x<12||z<12||x>W-12||z>D-12)continue;
    const h=HM[z*W+x];if(h<WL+1||Math.abs(h-pl.y)>22||hitBox(x+.5,h+.1,z+.5,2,8,bodies))continue;const y=h+6-pl.eye,l=Math.hypot(x-pl.x,y,z-pl.z);
    if(ray(pl.x,pl.eye,pl.z,(x-pl.x)/l,y/l,(z-pl.z)/l,l-2))return[x+.5,z+.5];w=w||[x+.5,z+.5]}
  return w;
}
function thTrupp(n,art){
  const p=thPlatz(75,125);if(!p)return 0;const o={jagdth:true,alert:14,lk:[pl.x,pl.y,pl.z],mut:90};let da=0;
  for(let i=0;i<n;i++){const x=p[0]+(i%3-1)*4,z=p[1]+(i/3|0)*4;
    const e=art==='nacht'?nachtMann(x,z,3,{...o,hp:120}):art==='leicht'||art==='schwer'?Object.assign(drohneNeu(art,x,z),o):neuerFoe('city',x,z,3,{...o,hp:95});THW.leute.push(e);da++}
  return da;
}
function thLos(k){
  const J=TH_JAGD[k],d=thD();d.jagd=k;merke();THW.jagd=0;revInfo(J.info);ton('hupe',undefined,0,0,{v:.5,r:.7});funk('Thorn: '+J.sagt,7);
  if(k===1)thTrupp(3);
  if(k===2||k===5){if(VERK.plan&&VERK.R.length){JAGD.an||jagdStart('„Alle Wagen, alle Wagen. Er ist auf der Straße.“');THW.wagen=22}else thTrupp(4)}
  if(k===3){thTrupp(2,'leicht');thTrupp(2)}
  if(k===4)thTrupp(4,'nacht');
  if(k===5)thTrupp(1,'schwer');
  if(k===6&&!BAG.a&&!HABE.bagger){baggerDa(1590,850,1.5708);BAG.halt=false;BAG.ziel=0;BAG.rv=1;ton('einsturz',1590,50,850,{v:2,r:.4,ref:900,min:.4});if(!KAM.an&&!drive)kamera([[1440,95,930,1590,60,850,'Osthang']])}
}
// Abseits der Straßen, vor allem im Osten: Wagen kommen quer übers Feld
function thWagen(J){
  J.t=1;for(let k=0;k<3;k++){const p=thPlatz(100,210);if(!p)return;const[x,z]=p,h=HM[(z|0)*W+(x|0)];let eben=true;
    for(const[a,b]of[[8,0],[-8,0],[0,8],[0,-8],[6,6],[-6,-6]])if(Math.abs(HM[(z+b|0)*W+(x+a|0)]-h)>1.5)eben=false;
    if(!eben||!kFreiP(x|0,z|0)||hitBox(x,h+1.5,z,6,5,bodies)||WAGEN.some(F=>F.b.rb&&Math.hypot(F.b.p[0]-x,F.b.p[2]-z)<30)||!kWeg(x,z,pl.x,pl.z,7000))continue;
    const F=wagenNeu('einsatz',x,z,Math.atan2(-(pl.x-x),-(pl.z-z)),EINSATZ);if(!F)continue;kiNeu(F,'jagd');F.blau=true;F.nr=J.zahl++;F.kr=true;F.ki.P=null;
    if(!kiWeg(F,pl.x,pl.z,7000)){J.zahl--;kill(F.b);continue}J.nach--;J.t=J.zahl<2?1.5:7;return}
}
function thWeg(){for(const e of THW.leute){const i=foes.indexOf(e);if(i>=0)foes.splice(i,1)}THW.leute=[]}
const thDraussen=()=>!KRYO.in&&!GF.an&&!FLIEG.an&&!MASCH.an&&!DLG&&!KAM.an&&pl.hp>0&&!fin&&pl.y>HM[(pl.z|0)*W+(pl.x|0)]-4;
/* ----------------------------------------------- Neunter Stock */
const thDa=()=>mission===8&&fdKap()===7&&!HABE.th?.wahl;
// Bis zum Schluss ist sein Büro leer. Danach wartet er dort, oder vor den Trümmern
function thStand(){
  if(!krahl)return;for(const e of foes)if(e.thf)e.frei=e.thf=false;thWeg();THW.jagd=0;THW.ort=null;THW.wagen=0;THW.zu='';
  // Er steht immer frisch da, auch nach Tod oder Flucht in einem früheren Durchgang
  const i=foes.indexOf(krahl);if(i>=0)foes.splice(i,1);thKrahl();
  if(HABE.th?.wahl==='freund')thFrieden();
}
function thKrahl(){
  const da=thDa(),i=foes.indexOf(krahl);
  if(!da){if(i>=0&&!krahl.weggang&&krahl.hp>0)foes.splice(i,1);return}
  if(i>=0&&krahl.hp>0&&!krahl.weggang)return;if(i<0)foes.push(krahl);
  const p=cityDown?fdPlatz(800,846,3):[813.5,801.5,hqY(8)-1];
  Object.assign(krahl,{hp:340,boss:true,ziv:false,frei:true,weggang:false,flieht:0,burn:0,taumel:0,auf:false,ko:false,alert:0,sus:0,see:false,way:null,vx:0,vy:0,vz:0,x:p[0],z:p[1],y:p[2]+1.05,tx:p[0],tz:p[1]});krahl.home={x:p[0],z:p[1],r:2};
  // Er hat seine Leute weggeschickt
  for(const e of foes)if(e!==krahl&&e.k==='city'&&!e.ziv&&!e.jagdth&&!e.frei){e.frei=e.thf=true;e.alert=0;e.see=false}
}
const TH_SEINE=['saw','quarry','tower','city','werk','flug','bahn','stahl','hafen'];
function thFrieden(){for(const e of foes)if(TH_SEINE.includes(e.k)&&!e.ziv&&!e.boss&&!e.freund&&!e.frei&&e.hp>0){e.frei=e.thf=true;e.alert=0;e.see=false}}
function thWahl(w){
  const d=thD();if(d.wahl)return;d.wahl=w;thWeg();if(JAGD.an)jagdEnde('aus');
  if(w!=='tot'&&BAG.a&&!BAG.tot&&!BAG.ich){BAG.halt=true;BAG.rv=0;BAG.v=0;HABE.bagger=HABE.bagger||4}
  if(w==='tot'){RUF.angst+=15;talk(['In seiner Westentasche steckt ein Schlüssel. HOLLOW. Er ist warm.',6],['Auf dem Schreibtisch liegt der Pachtvertrag, aufgeschlagen beim einzigen Satz.',5])}
  if(w==='weg'){krahlWeg(true);talk(['Er legt den Schlüssel auf den Tisch. HOLLOW. Dann nimmt er seinen Mantel und die Treppe.',6],['Draußen bleibt der Bagger stehen.',4])}
  if(w==='freund'){HABE.krahlweg='freund';RUF.ehre+=6;pinFund('raum');thFrieden();talk(['Er schiebt dir den Schlüssel hin. HOLLOW.',5],['„An alle. Hier Thorn. Der Mann ist wach, und das ist in Ordnung. … Waffen runter.“',6],['Im ganzen Tal gehen die Sirenen aus.',4])}
  merk('Thorn',{tot:'Du hast ihn erschossen. Er hatte schon die Hand am Tresor.',weg:'Er ist gegangen, ohne sich umzudrehen. Der Schlüssel liegt bei dir.',freund:'Thorn hat den Pachtvertrag zerrissen. Seine Leute schießen nicht mehr auf dich.'}[w]);
  merke();setGoal();
}
function thInit(){
  const K=D_.krahl.n,frag=['Die Sieben haben dich benutzt. So wie mich.','pacht'],warum=['Warum hast du mich gejagt?','jagd'];
  K.a.o.unshift(warum,frag);
  K.jagd={t:'Weil es im Vertrag steht. Wenn Sie aufwachen, endet die Pacht. Das Tal, die Häuser, das Licht in den Häusern. Ich habe achthundert Leute, die am Freitag Lohn wollen.',o:[frag,['Dann endet sie jetzt.','ende']]};
  K.pacht={t:'… Zeigen Sie mir die Unterschriften. Sechs. Und der siebte Platz … Das ist Ihre Handschrift. Sie haben mich eingestellt. Um auf Sie aufzupassen.',o:[['Ich erinnere mich nicht daran.','sie'],['Und du hast es gut gemacht.','sie']]};
  K.sie={t:'Seit das erste Licht blau ist, hebt im Obelisken keiner mehr ab. Sie lassen mich das hier allein auslöffeln. Was wollen Sie jetzt von mir?',o:[
    ['Deine Leute. Du behältst das Tal, aber es gibt keinen Vertrag mehr.',null,()=>thWahl('freund')],['Den Schlüssel. Und dann geh.',null,()=>thWahl('weg')],['Nichts mehr. (Schießen)',null,thKampf]]};
  K.ende.o=[['Lauf, bevor ich nachdenke.',null,()=>thWahl('weg')],['Bleib. Erst siehst du dir den Vertrag an.','pacht'],['Nein. (Schießen)',null,thKampf]];
  pult('hebel','th_tor','Grenztore',805,hqY(6)+4.02,802.6,'on',{c:[1,.55,.08],kurz:'Grenze',f:v=>{if(v)thHebel()}});
}
function thKampf(){krahl.frei=false;krahl.alert=14;krahl.lk=[pl.x,pl.y,pl.z];krahl.see=true;say('Er greift unter den Schreibtisch.',3)}
/* ---------------------------------------------------------------- Ablauf */
function thStep(dt){
  if(krahl?.frei&&thDa()&&Math.hypot(krahl.x-pl.x,krahl.z-pl.z)<40)krahl.yaw=Math.atan2(-(pl.x-krahl.x),-(pl.z-krahl.z));
  if((THW.t-=dt)>0)return;THW.t=.4;if(mission!==8||wiese||BENCH)return;const d=thD(),k=fdKap();
  // Tore folgen dem Spielstand
  const zu=spZu.stadt()+'/'+spZu.grenze();if(zu!==THW.zu){if(THW.zu)spStand();THW.zu=zu}
  if(!cityDown&&!d.tor&&pu('th_tor')?.weg){d.tor=true;merke();spStand();talk(['Der Grenzhebel ist Schrott. Die Tore fahren in Notstellung. Offen.',5])}
  if(cityDown&&!d.tor){d.tor=true;merke();spStand();talk(['Mit der Zentrale fällt auch die Steuerung der Grenztore aus. Sie gleiten auf.',5])}
  if(HABE.kanister)thSagt('saw','„Riedel geht nicht ans Telefon. … Dann hat er Besuch.“');
  if(HABE.stadtpass)thSagt('quarry','„Im Steinbruch fehlen Lieferscheine. Zählen Sie auch die Schrotflinten.“');
  if(thStrom())thSagt('werk','„Bei mir flackert das Licht. Das ist also Ihre Art zu klopfen.“');
  if(krahl.hp<=0&&thDa()&&foes.includes(krahl))thWahl('tot');
  thKrahl();
  if(!thDa()&&!d.wahl&&inHQ(pl)&&pl.y>hqY(8)-3&&!cityDown&&!d.sag.leer){d.sag.leer=1;merke();say('Thorns Büro ist leer. Der Stuhl dreht sich noch.',5)}
  if(d.wahl){THW.jagd=0;if(d.wahl==='freund')thFrieden();return}
  // Neues Licht: Er schickt jemanden, sobald du den Ort verlässt
  if(k>1&&(d.jagd||0)<k-1&&FD.k===k&&!THW.jagd){THW.jagd=k-1;THW.ort=[pl.x,pl.z]}
  if(THW.jagd&&thDraussen()&&!lines.length&&sayT<=0&&!(FD.film>0)&&Math.hypot(pl.x-THW.ort[0],pl.z-THW.ort[1])>45)thLos(THW.jagd);
  // Kommen keine Wagen durch, gehen sie zu Fuß
  if(THW.wagen>0&&(THW.wagen-=.4)<=0&&JAGD.an&&!jagdL().length&&!JAGD.zahl){jagdEnde('aus');thTrupp(4)}
  // Abgehängte Trupps geben auf
  THW.leute=THW.leute.filter(e=>{if(e.hp<=0)return false;if(Math.hypot(e.x-pl.x,e.z-pl.z)<330)return true;const i=foes.indexOf(e);if(i>=0)foes.splice(i,1);return false});
}
// Stand für Kapitelwahl und alte Spielstände
function thNach(k){
  const v=HABE.vesper||{},d=thD(),hat=(...l)=>{for(const i of l)HABE[i]=true};d.sag=d.sag||{};
  if(k>1&&!d.benzin){d.benzin=true;hat('gewehr','kanister','feuerzeug')}
  if((k>2||v.start)&&!d.tor){d.tor=true;hat('stadtpass','schrot','ladung')}
  if((k>5||v.kastor)&&!HABE.werk){HABE.werk=true;hat('handschuh','tesla')}
  WS.mein=!!HABE.werk;if(!WS.mein)WS.ka=WS.kb=0;
  if(k<8&&(k<7||!d.wahl)){delete d.wahl;delete HABE.krahlweg}if(k>7&&!d.wahl)d.wahl='weg';
  // Was schon erbeutet ist, kommentiert er nicht noch einmal
  if(HABE.kanister)d.sag.saw=1;if(HABE.stadtpass)d.sag.quarry=1;if(thStrom())d.sag.werk=1;
  d.jagd=Math.min(d.jagd??k-1,k-1);
  for(const[i,w]of[['gewehr',1],['schrot',4],['kanister',5],['ladung',7],['handschuh',8],['tesla',9]])if(HABE[i])pl.has[w]=true;
}
function thJournal(add){add('Thorns Gelände','b');TH_ORTE.forEach(([n,b,f])=>add((f()?'✓  ':'     ')+n+' · '+b))}
const thSchluss=(k)=>({tot:'Thorns Mantel hängt noch am Haken im neunten Stock. Niemand traut sich, ihn wegzuräumen.',weg:'Thorn wurde in drei Städten gesehen. Überall zahlt er seine Miete im Voraus.',freund:k==='stuhl'?'Thorn rückt dir den Stuhl zurecht. Er sagt nichts dazu.':'Thorn hat sein Schild vom Turm genommen. Am Freitag gab es trotzdem Lohn.'})[HABE.th?.wahl];
