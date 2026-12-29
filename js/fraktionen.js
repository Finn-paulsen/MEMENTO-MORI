'use strict';
// Die fünf Rufwerte und alle zehn Beziehungen sind eine Projektion des Spielstands.
// Reihenfolge Direktion, Werksbund, Freie Schicht, Nachtschicht, Aufgetaute.
const TALRAT=['Direktion','Werksbund','Freie Schicht','Nachtschicht','Aufgetaute'];
const RATZIEL=['Kant · Lieferverträge und Kontrolle','Voss · sichere Arbeit und Lohn','Jule · unabhängige Versorgung','Torwache · Akten geheim halten','Ilse · Schutz und Aufklärung'];
const RATPAARE={'01':-1,'02':-3,'03':2,'04':-2,'12':0,'13':-1,'14':1,'23':-3,'24':1,'34':-3};
function talStand(h=HABE){
 const r=[0,0,0,0,0],p={...RATPAARE},log=[];
 function tat(t,v,paare={}){
  for(let i=0;i<5;i++)r[i]+=v[i];
  for(const [k,n] of Object.entries(paare))p[k]+=n;
  log.push([t,v,paare])
 }
 if(h.vesper?.strom==='wasser')tat('Unterstadt · Brunnen',[0,2,2,0,-1]);
 if(h.vesper?.strom==='schlaf')tat('Unterstadt · Zwölf erwacht',[0,-1,0,0,3]);
 if(h.vesper?.strom==='beide')tat('Unterstadt · Beide Kreise',[0,2,1,0,3],{'14':1});
 if(h.vesper?.ende==='namen')tat('Archiv · Namen zurückgegeben',[-2,0,2,-2,3],{'24':1});
 if(h.vesper?.ende==='verkauf')tat('Archiv · Erben',[3,0,-2,1,-2]);
 if(h.vesper?.ende==='aus')tat('Archiv · Leitung getrennt',[-1,1,1,-1,0]);
 if(h.eden?.ende==='funk')tat('Eden · Namen veröffentlicht',[-2,1,2,-1,1],{'24':1});
 if(h.eden?.ende==='hirte')tat('Eden · Handel mit dem Hirten',[2,1,-1,1,-2],{'14':-1});
 if(h.eden?.ende==='flug')tat('Eden · Sechs Plätze gestrichen',[-1,0,1,-1,3],{'24':1});
 if(h.riedelLohn==='lassen')tat('Lohn freigegeben',[-1,3,1,0,0],{'12':1});
 if(h.riedelLohn==='nehmen')tat('Lohn genommen',[1,-3,-1,0,0],{'12':-1});
 if(h.ilseHilfe)tat('Ilse geholfen',[0,0,1,-1,3],{'24':1});
 if(h.thees===1)tat('Öffentliche Berichtigung',[-1,1,2,-1,1],{'24':1});
 if(h.thees===3)tat('Thees gefügig gemacht',[2,-1,-2,1,-1],{'03':1});
 if(h.strom===1)tat('Strom für alle',[-2,2,3,-1,1],{'12':2,'14':1,'01':-1});
 if(h.strom===2)tat('Strom auf eigene Rechnung',[3,-2,-3,1,-1],{'12':-2,'01':2,'03':1});
 if(h.elfSendung==='ganz')tat('Zeugenaussage gesendet',[-2,3,2,-3,1],{'12':1,'14':2,'03':-1});
 if(h.elfSendung==='kurz')tat('Zeuge geschützt',[-1,1,2,-1,3],{'24':2,'14':-1});
 if(h.elfSendung==='zu')tat('Aufnahme gesperrt',[2,-2,-2,3,-2],{'03':2,'14':-1});
 if(h.akte==='verteilt')tat('Akte verteilt',[-2,1,2,-2,2],{'24':1,'03':-1});
 if(h.akte==='verbrannt')tat('Akte verbrannt',[1,0,-1,2,-2],{'03':1});
 if(h.nacht_feind)tat('Falscher Funkspruch',[-2,0,2,-4,0],{'03':-8});
 if(h.nacht_zweifel)tat('Vertrag vorgelegt',[-1,1,1,-2,1],{'03':-4,'13':2});
 if(h.nacht_zu)tat('Dienststelle versiegelt',[0,1,1,-5,2],{'24':1});
 if(h.kragen==='auf')tat('Kragen geöffnet',[0,1,1,-2,2],{'14':1});
 if(h.mara==='frieden')tat('Land an Mara',[-2,1,2,0,1],{'12':1});
 if(h.rat==='netz')tat('Gemeinsames Netz',[-3,3,3,-2,1],{'12':4,'01':-2});
 if(h.rat==='liste')tat('Register ausgehändigt',[3,1,-3,4,-5],{'01':2,'03':3,'14':-4,'24':2});
 if(h.rat==='schutz')tat('Namen entfernt',[-2,-1,2,-3,4],{'24':3,'14':-2});
 if(h.rat==='lohn')tat('Küchenleitung bezahlt',[-1,3,2,0,0],{'12':4});
 for(const g of REVIER){
  const d=h.gebiete?.[g.k];
  if(d?.verrat)tat('Eigene Streife angegriffen · '+g.name,g.f===1?[1,-3,-1,0,0]:[1,-1,-3,0,0],{'12':-1});
  if(d?.gewonnen)tat('Posten befreit · '+g.name,g.f===1?[-1,2,1,0,0]:[-1,1,2,0,0],{'12':1})
 }
 return {r,p,log}
}
function ratHilfe(s=talStand()){
 const {r,p}=s;
 return [
 r[0]>=3,
 r[1]>=3&&r[2]>=1&&p['12']>=2,
 r[2]>=3&&r[4]>=1&&p['24']>=2,
 r[3]>=3&&p['03']>=2&&!HABE.nacht_feind&&!HABE.nacht_zu&&mission<8,
 r[4]>=3&&r[1]>=1&&p['14']>=2]
}
const RATBONUS=['Kant · 60 Mark Lieferkredit','Jule · 45 Patronen für die Pistole','Jule · Verbandszeug heilt vollständig','Torwache · freier Zutritt ohne Verzerrer','Voss · 80 Mark aus der Hilfskasse'];
const RATBED=['Direktion ≥ 3','Bund ≥ 3, Freie ≥ 1, Bündnis','Freie ≥ 3, Aufgetaute ≥ 1, Bündnis','Nacht ≥ 3, Bündnis mit Direktion, vor Kap. 9','Aufgetaute ≥ 3, Bund ≥ 1, Bündnis'];
const ratPlus=v=>v>0?'+'+v:String(v);
const ratPaar=k=>TALRAT[+k[0]]+' · '+TALRAT[+k[1]];
const ratLage=v=>v>=2?'Bündnis':v<=-2?'Konflikt':v>0?'Kontakt':v<0?'Misstrauen':'offen';
const ratDelta=v=>v.map((n,i)=>n?TALRAT[i]+' '+ratPlus(n):'').filter(Boolean).join('   ');
let ratLetzte='',ratSeite=0;
function ratMeldung(){
 const s=talStand(),id=s.log.map(a=>a[0]).join('/');
 if(id===ratLetzte)return;
 const vor=ratLetzte.split('/');ratLetzte=id;
 const neu=s.log.filter(a=>!vor.includes(a[0]));
 if(!running||!neu.length||neu.length>2)return;
 const [t,v,paare]=neu.at(-1),e=$('#ratinfo');
 if(!e)return;e.textContent=t+'   ·   Umschalt + M\n'+ratDelta(v);
 for(const [k,n] of Object.entries(paare)){
  const a=ratLage(s.p[k]),b=ratLage(s.p[k]-n);
  if(a!==b)e.textContent+='\n'+ratPaar(k)+'   '+b+' → '+a
 }
 e.hidden=false;clearTimeout(e.timer);e.timer=setTimeout(()=>e.hidden=true,5400)
}
function ratBuch(){
 const e=$('#ratbuch'),s=talStand(),b=ratHilfe(s);
 if(buchAn)notizbuch();
 ratSeite=(ratSeite+1)%5;e.hidden=!ratSeite;if(!ratSeite)return;
 const titel=['','Dein Ruf','Bündnisse und Konflikte','Deine Entscheidungen','Gebiete und Wege'][ratSeite];
 e.replaceChildren();e.scrollTop=0;
 function zeile(t,c=''){const d=document.createElement('div');d.textContent=t;d.className=c;e.append(d)}
 zeile(titel+'    ·    '+ratSeite+'/4','kopf');
 if(ratSeite===4)revBuch(zeile);else if(ratSeite===1){
  for(let i=0;i<5;i++){
   const v=s.r[i],fertig=HABE['ratHilfe'+i];
   zeile(TALRAT[i]+'   '+ratPlus(v)+'   ·   '+(v>=3?'verbündet':v<=-3?'feindlich':v>0?'wohlgesinnt':v<0?'skeptisch':'neutral'),v>0?'gut':v<0?'rot':'hell');
   zeile(RATZIEL[i]);zeile((fertig?'Erhalten':!b[i]?'Gesperrt':i===1&&!pl.has[3]?'Pistole nötig':i===2&&pl.hp>=100?'Gesund':'Verfügbar')+' · '+RATBONUS[i]);
   if(!b[i]&&!fertig)zeile(RATBED[i],'klein')
  }
 }else if(ratSeite===2){
  for(const [k,v] of Object.entries(s.p).sort())zeile(ratPaar(k)+'   '+ratPlus(v)+'   '+ratLage(v),v>=2?'gut':v<=-2?'rot':'hell');
  zeile('Ab +2 arbeiten Gruppen zusammen. Ab −2 stehen sie im Konflikt.');
  if(HABE.strom===2)zeile(WS.tot?'Seewerk ausgefallen. Keine Einnahmen.':'Stromgeld je Auszahlung · '+ratErlos()+' Mark. Gemeinsames Netz 20, Lieferpakt der Direktion 60, sonst 40.')
 }else{
  if(!s.log.length)zeile('Noch keine Einträge. Im Kesselhaus liegt der Lohn der Schicht.');
  for(const [t,v,p] of s.log){zeile(t,'hell');zeile(ratDelta(v));zeile(Object.entries(p).map(([k,n])=>ratPaar(k)+' '+ratPlus(n)).join('  /  '),'klein')}
 }
 if(ratSeite!==4)zeile(HABE.rat?ratEnde():'Nach der Stromwahl bei Voss über den Schichtvertrag sprechen.','hinweis');
 zeile('Umschalt + M   ·   '+(ratSeite===4?'Schließen':'Weiter')+'     /     M   ·   Schließen','fuss')
}
// Lieferverträge lohnen sich für die Direktion. Ein gemeinsames Netz erlaubt
// beiden Schichten, Haushalte an der privaten Abrechnung vorbei zu versorgen.
function ratErlos(h=HABE){
 const {p}=talStand(h);
 if(p['12']>=2)return 20;
 if(p['01']>=2&&p['03']>=2)return 60;
 return 40
}
function ratAbrechnung(){
 const n=ratErlos();
 GELD.n+=n;merke();
 funk('„'+RATSTIMME['strom'+n][1]+'“',5)
}
const RATSTIMME={
 strom20:['voss','Die Schicht hat die Wohnhäuser direkt angeschlossen. Für dich bleiben zwanzig Mark.'],
 strom40:['voss','Die Stromgelder sind da. Vierzig Mark.'],
 strom60:['voss','Kant hat die Lieferung für die Direktion bezahlt. Sechzig Mark, wie vereinbart.'],
 tarif:['voss','Der alte Vertrag läuft aus. Die Schicht braucht Geld für Kupfer. Kant zahlt, wenn er die Namen aus den Kapseln kriegt. Jule will lieber selber Leitungen ziehen.'],
 netz:['voss','Jule bringt die Leitungen. Meine Leute machen die Nachtschicht. Zum ersten Mal hängen Werk und Siedlung am selben Sicherungskasten.'],
 liste:['voss','Das Kupfer ist schon da. Und vor Ilses Wohnung steht seit heute früh ein grauer Wagen. Den Mann darin kenne ich von der Dienststelle.'],
 schutz:['voss','Die Namen sind weg. Die Leute im Werk werden mich fragen, wovon ich jetzt das Kupfer zahle. Ich sag ihnen, sie sollen dich fragen.'],
 lohn:['voss','Achtzig Mark. Dafür kriegen wir wenigstens die Leitung zur Küche hin. Jule sagt, sie schickt zwei Leute mit Werkzeug.'],
 kredit:['kant','Die Direktion hat dir ein Konto eröffnet. Sechzig Mark. Unterschreib mit dem Namen, der dir gerade passt.'],
 mun:['jule','Voss hat die Kiste durch die Kontrolle gebracht. Ich hab sie trocken gelagert. Fünfundvierzig Schuss. Zähl ruhig nach.'],
 heil:['jule','Ilse hat mir gezeigt, wie das geht. Halt still. Und wenn du sie siehst, sag ihr, wir brauchen wieder Mull.'],
 frei:['nachttor','Ihr Name steht auf der Lieferliste. Gehen Sie durch. Und lassen Sie die Hände da, wo ich sie sehen kann.'],
 kasse:['voss','Ilse hat die alten Beitragsbücher gefunden. Die Schicht hat für euch weiter eingezahlt. Achtzig Mark davon gehören dir.'],
 wut:['jule','Du hast ihnen die Namen gegeben. Wir bringen die Leute jetzt jede Nacht woanders unter. Gestern war mein Bett dran.'],
 dank:['jule','Ilse ist heute mit der Straßenbahn gefahren. Zum ersten Mal ohne vorher nachzusehen, wer an der Haltestelle steht.'],
 streit:['jule','Mit den Leuten vom Werk rede ich erst wieder, wenn sie den Strom auch bei denen anlassen, die nicht zahlen können.']
};
function ratEnde(){
 return {netz:'Werksbund und Freie Schicht warten das Netz gemeinsam.',liste:'Die Direktion bekam die Liste. Die Freie Schicht versteckt die Aufgetauten.',schutz:'Die Namen sind gelöscht. Der Werksbund muss das Kupfer selbst bezahlen.',lohn:'Mit deinem Geld reparierten beide Schichten die Küchenleitung.'}[HABE.rat]
}
function ratEinbau(){
 const J=D_.jule.n,V=D_.voss.n,K=D_.kant.n,N=D_.nachttor.n;
 const ende=['(Gehen)',null],antwort=k=>({t:RATSTIMME[k][1],o:[ende]});
 const posten=[
  ['netz','Gemeinsames Netz',()=>talStand().p['12']>=2,'Werksbund und Freie Schicht müssen verbündet sein.'],
  ['liste','Namen gegen Kupfer',()=>!HABE.nacht_zu&&!HABE.nacht_feind&&talStand().p['03']>=2,'Direktion und Nacht müssen verbündet sein'],
  ['schutz','Namen löschen',()=>true,''],
  ['lohn','80 Mark selbst zahlen',()=>GELD.n>=80,'80 Mark nötig']
 ];
 // Schon vor der Tarifwahl die möglichen politischen Kosten zeigen.
 for(const o of V.mein.o){
   if(o[1]==='gut')o[0]+='  [Bund +2, Freie +3, Direktion −2]';
   if(o[1]==='boese')o[0]+='  [Direktion +3, Bund −2, Freie −3]'
 }
 V.mein.o.unshift(['Wer bezahlt die Leitungen?','tarif',null,()=>!!HABE.strom&&!HABE.rat&&!WS.tot]);
 V.tarif={...antwort('tarif'),o:[...posten.map(([k,t])=>[t,'rat_'+k]),['Später.',null]]};
 for(const [k,t,ok,grund] of posten){
  V['rat_'+k]={t:()=>{
   if(!ok())return grund;
   const [,v,p]=talStand({...HABE,rat:k}).log.at(-1);
   return t+'?  '+(HABE.strom===2?'Stromgeld '+ratErlos()+' → '+ratErlos({...HABE,rat:k})+' Mark.  ':'')+ratDelta(v)+' · '+Object.keys(p).map(a=>ratPaar(a)+' '+ratPlus(p[a])).join(', ')
  },o:[
   ['Verbindlich zusagen','ratJa_'+k,()=>{
    if(HABE.rat||!ok())return;
    if(k==='lohn')GELD.n-=80;
    HABE.rat=k;merke();merk('Schichtvertrag',ratEnde())
   },()=>!HABE.rat&&ok()],['Zurück','tarif']]};
  V['ratJa_'+k]=antwort(k)
 }
 const zugang=[[K,['neu'],'kredit','Lieferkredit einlösen',()=>GELD.n+=60],
  [J,['neu','wieder'],'mun','Munition vom Werksbund holen',()=>vor[3]+=45],
  [J,['neu','wieder'],'heil','Ilse hat Verbandszeug geschickt.',()=>pl.hp=100],
  [N,['a'],'frei','Ich stehe auf der Lieferliste.',()=>nachtRein()],
  [V,['neu','mein'],'kasse','Was steht mir aus der Kasse zu?',()=>GELD.n+=80]];
 zugang.forEach(([d,roots,k,t,f],i)=>{
  const ok=()=>!HABE['ratHilfe'+i]&&ratHilfe()[i]&&(i!==2||pl.hp<100)&&(i!==1||pl.has[3]);
  for(const z of roots)d[z].o.push([t,'rat_'+k,()=>{if(ok()){HABE['ratHilfe'+i]=true;f();merke()}},ok]);
  d['rat_'+k]=antwort(k)
 });
 for(const z of ['neu','wieder'])J[z].o.push(['Wie geht es den Leuten aus den Kapseln?','ratFolge',null,()=>!HABE.ratReaktion&&['liste','schutz'].includes(HABE.rat)]);
 J.ratFolge={t:()=>RATSTIMME[HABE.rat==='liste'?'wut':'dank'][1],f:()=>{HABE.ratReaktion=true;merke()},o:[ende]};
 J.wieder.o.push(['Und der Werksbund?','ratStreit',null,()=>talStand().p['12']<=-2&&!HABE.ratStreit]);
 J.ratStreit={...antwort('streit'),f:()=>{HABE.ratStreit=true;merke()}};

}
