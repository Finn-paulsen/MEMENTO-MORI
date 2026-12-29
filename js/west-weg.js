'use strict';
/* Der Weg durch den Westflügel: Schotts, Reihenfolge, Leitlinie, Raumschilder, Übersichtstafel, der Pflegeroboter
   und die sieben Stühle vor Speicher 03. Schott, Roboter und Stuhl kommen aus blender/faden.py.
   Reihenfolge: TITAN-Gate lehnt ab, Westtür geht auf, Ausweis (UG 1), OP, Quarantäne, Kühlarchiv (UG 2),
   Turbinen (UG 3), Speicher 03, Kern (UG 4), zurück zum Tor. Alles hängt an HABE.bv_west und HABE.tief */
const WW={S:[],t:0,bot:null,stuhl:{},echo:0,pz:null,los:false,wartung:0};
const wwD=()=>HABE.tief||{},wwAlt=()=>!!HABE.wach||bvTorAuf();
const wwAn=()=>!!HABE.bv_west&&!wwD().ende&&!bvTorAuf();
const WW_FARBE=['#ffc266','#9fe8f0','#ff9a4a','#c9a4ff'],WW_RGB=[[1,.68,.26],[.45,.9,1],[1,.5,.16],[.7,.45,1]];let WW_BAND=[];
// Schlüssel je Schott: offen, wenn Bedingung erfüllt; sonst steht der Grund an der Tür
const WW_SCHLUSS={
  west:{auf:()=>!!HABE.bv_west,kurz:'KEIN ZUTRITT',t:'Die Westtür ist verriegelt. Sie hängt an der Steuerung vom TITAN-Gate.'},
  op:{auf:()=>!!wwD().karte,kurz:'NUR MIT AUSWEIS',t:'Der OP geht nur mit Dienstausweis auf. Den stellt die Ausweiskontrolle in UG 1 aus.'},
  probe:{auf:()=>!!wwD().op,kurz:'FREIGABE DURCH OP',t:'Quarantäne. Freigegeben wird sie am Pult im Operationssaal.'},
  eis:{auf:()=>!!wwD().probe,kurz:'BLUTPROBE FEHLT',t:'Das Kühlarchiv will eine Blutprobe. Deine liegt in der Quarantäne gegenüber.'},
  ug3:{auf:()=>!!wwD().code,kurz:'ARCHIVNUMMER FEHLT',t:'Abgang zu UG 3. Das Schott fragt nach einer Archivnummer. Die steht im Kühlarchiv.'},
  ug4:{auf:()=>!!(wwD().auf4||wwD().band),kurz:'KEIN STROM',t:'Abgang zu UG 4. Ohne die Reserveturbine bewegt sich das Schott nicht.'},
  kern:{auf:()=>!!wwD().band,kurz:'ERST SPEICHER 03',t:'ELICs Kern. Er öffnet erst, wenn Speicher 03 gelesen ist.'}
};
const WW_RAUM={5:'op',6:'probe',7:'eis',14:'kern'};
const wwOffen=k=>!k||wwAlt()||WW_SCHLUSS[k].auf();
/* ---------------------------------------------------------------- Der nächste Schritt */
function wwZiel(){
  const d=wwD(),s=(i,id,t,x)=>({i,id,t,s:x});
  if(!d.karte)return s(0,3,'Ausweis holen · UG 1','Deine Stimme liegt in Speicher 03, ganz unten. Ohne Ausweis geht hier keine Tür auf. Folge der Leitlinie zur Ausweiskontrolle.');
  if(!d.op)return s(1,5,'Deine Akte · Operationssaal','Der Ausweis öffnet den OP in UG 2. Dort steht, was sie mit dir gemacht haben.');
  if(!d.probe)return s(1,6,'Beweisen, wer du bist · Quarantäne','Das Archiv glaubt nur Blut. Deine Probe liegt in der Quarantäne. Pass auf den Pfleger auf.');
  if(!d.code)return s(1,7,'Die Archivnummer · Kühlarchiv','Mit der Probe kommst du ins Kühlarchiv. Die Nummer dort öffnet den Weg nach unten.');
  if(!d.auf4&&!d.band)return s(2,10,'Strom für UG 4 · Turbinen','Das Schott nach unten hat keinen Strom. Schalte die Reserveturbine zu.');
  if(!d.band)return s(3,12,'Speicher 03','Hier liegt deine Stimme. Und das, was du vergessen wolltest.');
  if(!d.rettung&&!d.trennen)return d.kalt?s(1,4,'ELIC · deine Entscheidung','Kryo B stabilisieren, dann bekommt ELIC die Wache. Oder im Drohnenlabor in UG 4 die Abschaltung vorwählen.'):s(3,13,'ELIC · deine Entscheidung','Hier im Drohnenlabor wählst du die Abschaltung vor. Willst du die vier in Kryo B retten, öffne zuerst das Kühlbecken in UG 3.');
  return s(3,14,'ELICs Kern','Der Kern überträgt deine Stimme ans TITAN-Gate. Vorher musst du entscheiden, was aus ELIC wird.');
}
const wwOrt=(i,id)=>{const k=id%4,x=k%2?23:-23;return[TIEF_X+x+.5,TIEF_Y[i],tiefZ(i)+(k<2?-12:id===7?13:10)]};
function wwMarke(){
  const g=wwZiel(),[x,y,z]=wwOrt(g.i,g.id);
  if(pl.x>TIEF_X+48)return{x:KWEST-2,y:KY+5,z:KZ+7.5};
  const i=wwEbene();if(i<0||i===g.i)return{x,y:y+5,z};
  return{x:TIEF_X+.5,y:TIEF_Y[i]+5,z:tiefZ(i)+(g.i>i?23:-23)};
}
const wwEbene=()=>{if(Math.abs(pl.x-TIEF_X)>48||pl.y>TIEF_Y[0]+9||KRYO.in)return-1;const i=Math.floor((pl.z-TIEF_Z+72)/48);return i>=0&&i<4?i:pl.z<tiefZ(0)&&pl.z>tiefZ(0)-50?0:-1};
/* ------------------------------------------------------------------- Bauen
   Läuft am Ende von tiefBau, wenn Räume, Treppen und Tunnel stehen */
function wwBau(){
  const X=TIEF_X;WW.S.length=0;WW_BAND=[GELB,WHITE,ORANGE,BLUE2];
  // Der Anschluss ist ein eigener Gang. Das Kühlarchiv liegt dahinter
  {const Y=TIEF_Y[1],Z=tiefZ(1);box(X+6,Y,Z+8,X+38,Y+9,Z+8,CONC)}
  // Zum Kern führt nur noch der Hauptgang und der Wartungsgang, an der Wand stehen die Stühle
  {const Y=TIEF_Y[3],Z=tiefZ(3);box(X-27,Y,Z,X-21,Y+9,Z,CONC)}
  // Farbband je Ebene
  for(let i=0;i<4;i++)for(const s of[-5,5,-39,39])for(let z=-23;z<=22;z++)for(let y=3;y<5;y++){const n=idx(X+s,TIEF_Y[i]+y,tiefZ(i)+z);if(V[n]===STEEL||V[n]===RUSSB)V[n]=WW_BAND[i]}
  const teil=(b,n,s,l)=>({b,n,s,l,p:[(b[0]+b[3]+1)/2,b[1],(b[2]+b[5]+1)/2],m:null});
  const schott=(k,...T)=>{const S={k,T,a:1,offen:true,sag:0};WW.S.push(S);return S};
  schott('west',teil([KWEST-3,KY,KZ+5,KWEST-3,KY+8,KZ+10],'e',1,9));
  for(const id of[5,6,7,14]){
    const i=id>>2,k=id%4,Y=TIEF_Y[i],Z=tiefZ(i),s=k%2?1:-1,N=k<2,T=[
      teil([X+s*5,Y,Z+(N?-14:9),X+s*5,Y+8,Z+(N?-9:14)],'e',1,9),
      teil([X+s*39,Y,Z+(N?-13:9),X+s*39,Y+7,Z+(N?-9:13)],'e',.875,8)];
    if(id===5||id===6)T.push(teil([X+(s<0?-27:21),Y,Z,X+(s<0?-21:27),Y+8,Z],'n',1.04,9));
    schott(WW_RAUM[id],...T);
  }
  for(const[k,i]of[['ug3',2],['ug4',3]])schott(k,...[-42,0,42].map(x=>teil([X+x-2,TIEF_Y[i-1],tiefZ(i)-25,X+x+2,TIEF_Y[i-1]+11,tiefZ(i)-25],'n',.9,12)));
  // Schild auf dem Schott, auf beiden Seiten
  for(const S of WW.S){const L=WW_SCHLUSS[S.k];
    for(const T of S.T)for(const q of T.n==='e'?['e','w']:['n','s']){const N=PN[q];
      tafel(T.p[0]+N[0]*.98*T.s,T.p[1]+8.3*T.s,T.p[2]+N[2]*.98*T.s,q,4.7*T.s,1.0*T.s,L.kurz,{at:-1,weit:60,px:70,bg:'#7e1712',fg:'#f7efe0',e:.7,nur:()=>!S.offen})}}
  tafel(KWEST+.06,KY+9.45,KZ+7.5,'e',9,1.35,(g,w,h)=>wwZeile(g,w,h,'WESTFLÜGEL  ·  KLINIK UND ARCHIV',wwOffen('west')),{at:-1,weit:75,px:60,e:1,neu:900});
  for(let i=0;i<4;i++){const Y=TIEF_Y[i],Z=tiefZ(i);
    // Raumschild in Augenhöhe neben jeder Tür am Hauptgang
    for(let k=0;k<4;k++){const id=i*4+k,s=k%2?1:-1,z=Z+(k<2?-7.2:16.6);
      tafel(X+(s<0?-3.94:4.94),Y+5.2,z,s<0?'e':'w',3.3,3.6,(g,w,h)=>wwRaumschild(g,w,h,id),{at:-1,weit:45,px:76,e:.85,neu:1100})}
    tafel(X-3.94,Y+5.2,Z+1.2,'e',9.2,6.2,(g,w,h)=>wwPlan(g,w,h,i),{at:-1,weit:50,px:78,e:.9,neu:700});
    // Wegweiser über den Treppen
    if(i<3)tafel(X+.5,Y+8.35,Z+20.6,'n',4.6,1.1,'▼  UG '+(i+2)+'  '+TIEF_NAMEN[i+1].toUpperCase(),{at:-1,weit:55,px:64,bg:'#14191c',fg:WW_FARBE[i+1],e:1});
    if(i>0)tafel(X+.5,Y+8.35,Z-20.6,'s',4.6,1.1,'▲  UG '+i+'  '+TIEF_NAMEN[i-1].toUpperCase(),{at:-1,weit:55,px:64,bg:'#14191c',fg:WW_FARBE[i-1],e:1})}
  tafel(X+22,KY+5.2,KZ+14.94-7,'s',9.2,6.2,(g,w,h)=>wwPlan(g,w,h,1),{at:-1,weit:50,px:78,e:.9,neu:700});
  // Die Stühle. Erst nach der Aufzeichnung stehen Namen darüber
  WW_STUEHLE.forEach(([n,o],j)=>tafel(X-35.5+j*4,TIEF_Y[3]+6.6,tiefZ(3)-.06,'n',3.7,1.7,n+'\n'+o,{at:-1,weit:32,px:70,bg:'#120d12',fg:j===3?'#ff6a55':'#f3e7ae',e:1,nur:()=>!!wwD().band}));
  // Gepanzerte Hülle: Mit dem Hammer kommt hier niemand an einem Schott vorbei
  const r=WW.pz=pzNeu(X-58,TIEF_Y[3]-2,tiefZ(0)-52,KWEST,TIEF_Y[0]+13,tiefZ(3)+26),hart=new Uint8Array(256);for(const m of[CONC,STEEL,RUSSB,DUNKEL,...WW_BAND])hart[m]=1;
  let q=0;for(let y=r.y0;y<=r.y1;y++)for(let z=r.z0;z<=r.z1;z++)for(let x=r.x0;x<=r.x1;x++,q++)if(hart[V[idx(x,y,z)]])r.m[pzI(r,x,y,z)]=1;
}
/* ----------------------------------------------------------------- Schilder */
const WW_STUEHLE=[['MALACH','EDEN'],['CROSS','NEONHAFEN'],['VOSS','COSTA FERRUM'],['HOLLOW','?'],['RANE','GLASWÜSTE'],['WARD','HELIOS'],['KANE','UNTERSTADT']];
const wwSchrift=(g,px,fett=700)=>{g.font=fett+' '+px+'px Bahnschrift,"Segoe UI",sans-serif'};
function wwZeile(g,w,h,t,offen){g.fillStyle='#0e1a1e';g.fillRect(0,0,w,h);g.fillStyle=offen?'#58e08a':'#ff4a36';g.fillRect(0,0,h*.32,h);g.textBaseline='middle';g.textAlign='left';wwSchrift(g,h*.52);g.fillStyle='#ffe3ad';g.fillText(t,h*.6,h*.53,w*.7);g.textAlign='right';g.fillStyle=offen?'#58e08a':'#ff6a55';g.fillText(offen?'OFFEN':'GESPERRT',w-h*.3,h*.53)}
function wwRaumschild(g,w,h,id){
  const i=id>>2,k=WW_RAUM[id],offen=wwOffen(k),ziel=wwAn()&&wwZiel().id===id;
  g.fillStyle='#10181b';g.fillRect(0,0,w,h);g.fillStyle=WW_FARBE[i];g.fillRect(0,0,w,h*.36);
  g.textBaseline='middle';g.textAlign='left';g.fillStyle='#10181b';wwSchrift(g,h*.3,800);g.fillText((i+1)+'.'+(id%4+1),w*.06,h*.19);
  g.textAlign='right';wwSchrift(g,h*.11);g.fillText('UG '+(i+1),w*.94,h*.13);
  g.textAlign='center';g.fillStyle='#f2efe4';wwSchrift(g,h*.135);g.fillText(TIEF_RAUM[i][id%4],w/2,h*.52,w*.9);
  g.fillStyle=offen?'#58e08a':'#ff4a36';g.beginPath();g.arc(w*.13,h*.74,h*.045,0,7);g.fill();
  g.textAlign='left';wwSchrift(g,h*.1);g.fillText(offen?'OFFEN':'GESPERRT',w*.22,h*.745);
  g.fillStyle=ziel?'#ffd257':'#9fb0b3';wwSchrift(g,h*.082,600);g.fillText(ziel?'► HIER WEITER':offen?'':WW_SCHLUSS[k].kurz,w*.07,h*.89,w*.88);
}
function wwPlan(g,w,h,hier){
  g.fillStyle='#0c1417';g.fillRect(0,0,w,h);g.strokeStyle='#38525a';g.lineWidth=3;g.strokeRect(6,6,w-12,h-12);
  g.textBaseline='middle';g.textAlign='left';g.fillStyle='#f2efe4';wwSchrift(g,h*.075,800);g.fillText('WESTFLÜGEL',w*.04,h*.09);
  g.textAlign='right';wwSchrift(g,h*.045,600);g.fillStyle='#9fb0b3';g.fillText('ANLAGE CRYO-07',w*.96,h*.09);
  const Z=wwAn()?wwZiel():null,eh=h*.195,y0=h*.16;
  for(let i=0;i<4;i++){const y=y0+i*(eh+h*.012),f=WW_FARBE[i];
    if(i===hier){g.fillStyle='#ffffff14';g.fillRect(w*.03,y,w*.94,eh)}
    g.fillStyle=f;g.fillRect(w*.03,y,w*.016,eh);g.textAlign='left';wwSchrift(g,eh*.36,800);g.fillText('UG '+(i+1),w*.06,y+eh*.33);
    wwSchrift(g,eh*.19,600);g.fillStyle='#cfd8d6';g.fillText(TIEF_NAMEN[i],w*.06,y+eh*.68,w*.15);
    if(i===hier){g.fillStyle='#ffd257';wwSchrift(g,eh*.15,800);g.fillText('SIE SIND HIER',w*.06,y+eh*.89,w*.15)}
    for(let k=0;k<4;k++){const id=i*4+k,x=w*.225+(k%2)*w*.375,yy=y+(k>>1)*eh*.5+eh*.05,offen=wwOffen(WW_RAUM[id])&&wwOffen(i===2?'ug3':i===3?'ug4':''),ziel=Z&&Z.id===id;
      g.fillStyle=ziel?'#ffd257':offen?'#17333a':'#2c1513';g.fillRect(x,yy,w*.355,eh*.41);g.fillStyle=ziel?'#111':offen?'#58e08a':'#ff4a36';g.fillRect(x,yy,w*.012,eh*.41);
      g.fillStyle=ziel?'#111':offen?'#e8f3f1':'#c98d86';wwSchrift(g,eh*.21,700);g.fillText((i+1)+'.'+(k+1)+'  '+TIEF_RAUM[i][k],x+w*.025,yy+eh*.215,w*.32)}}
}
/* -------------------------------------------------------------------- Schotts */
function wwSetz(S,offen,sofort){
  S.offen=offen;for(const T of S.T){box(...T.b,offen?0:STEEL);pzMark(WW.pz,...T.b);if(ready)markBox(...T.b)}
  if(sofort)S.a=offen?1:0;
}
function wwReset(){
  for(const S of WW.S){const o=wwOffen(S.k);wwSetz(S,o,true);S.zu=o?0:1}
  wwBotWeg();WW.echo=0;WW.wartung=0;
}
function wwStep(dt){
  // Tore fahren hoch, der Durchgang wird erst im letzten Drittel frei
  for(const S of WW.S){const o=wwOffen(S.k);
    if(o&&S.a<1){if(!S.a)for(const T of S.T)if(Math.hypot(T.p[0]-pl.x,T.p[2]-pl.z)<90)ton('west_schott',T.p[0],T.p[1]+4,T.p[2],{ref:36,v:.85});S.a=Math.min(1,S.a+dt/2.2);if(S.a>.62&&!S.offen)wwSetz(S,true)}
    else if(!o&&S.a>0&&S.offen)wwSetz(S,false,true)}
  if(WW.echo>0)WW.echo+=dt;
  wwBotStep(dt);
  if((WW.t-=dt)>0)return;WW.t=.25;
  if(KRYO.in||!running||DLG)return;
  // Vor einem geschlossenen Schott steht, was fehlt
  for(const S of WW.S){if(S.offen){S.sag=0;continue}
    const nah=S.T.some(T=>Math.abs(pl.y-T.p[1])<4&&Math.hypot(pl.x-T.p[0],pl.z-T.p[2])<5.5);
    if(nah&&S.sag<=0&&sayT<=0){S.sag=9;say(HABE.kryo?WW_SCHLUSS[S.k].t:'Verriegelt. Ohne Strom geht hier nichts.',4);ton('klick',undefined,0,0,{v:.4,r:.6})}
    if(!nah)S.sag=Math.max(0,S.sag-.25)}
  if(pl.y<TIEF_Y[3]+9&&wwEbene()===3)bvWeg(TIEF_X-37.6,tiefZ(3)-4.2,TIEF_X-9.4,tiefZ(3)-.4);
}
/* ------------------------------------------------------------- Das Tor sagt Nein */
function wwTor(){
  if(HABE.tief?.ende||HABE.wach){if(!bvTorAuf()&&HABE.tief?.ende)bwSag('STIMME ERKANNT. WILLKOMMEN ZURÜCK, DIREKTOR.',5);return bvTor()}
  ton('energie_aus',KX+20,KY+5,KZ-8,{v:.7,r:1.2});
  if(HABE.bv_west)return say('Das Tor will deine Stimme. Die liegt in Speicher 03, unten im Westflügel.',5);
  HABE.bv_west=true;merke();ruck=Math.max(ruck,.12);
  BW.q=BW.q.filter(q=>q.dann);bwSag('STIMMABGLEICH. … SUBJEKT 07-A HAT KEINE STIMME. ZUGANG VERWEIGERT.',6);
  elSag('Sie wurde gelöscht. Auf deinen eigenen Wunsch. Die Sicherung liegt in Speicher 03, ganz unten im Westflügel.');
  elSag('Ich habe die Westtür geöffnet. Sie ist direkt neben deiner Kapsel.');
  merk('Das Tor kennt dich nicht','Protokoll 07 ist aufgehoben, aber das TITAN-Gate verlangt deine Stimme. Sie liegt in Speicher 03 im Westflügel, vier Ebenen tief.');
  ton('west_schott',KWEST,KY+4,KZ+7,{v:1.4,ref:120});setGoal();
}
// Aufruf aus tiefAktion, sobald ein Fund gespeichert ist
function wwFund(k){
  setGoal();
  if(k==='op'&&!wwD().bot){spaeter(3.2,()=>{if(!HABE.wach){wwBotLos();elSag('Der Pfleger ist aufgewacht. Er bringt Patienten zurück ins Bett. Lass dich nicht anfassen.')}})}
  if(k==='band')spaeter(4.5,wwEcho);
  if(k==='ende')spaeter(5,()=>{if(bvTorAuf())return;talk(['Deine Stimme ist wieder da. Das TITAN-Gate wartet oben.',5],['Die Schleuse im Südosten dieser Ebene bringt dich direkt zurück in die Kryohalle.',5]);setGoal()});
}
function wwEcho(){
  WW.echo=.01;ton('energie',TIEF_X-23,6,tiefZ(3)-4,{v:.9,r:.6,ref:40});
  talk(['An der Wand gehen sieben Lampen an. Unter jeder steht ein Stuhl.',5],
    ['„Versuch zwölf. Wenn du das hörst, hast du es wieder vergessen.“ Es ist deine eigene Stimme.',6],
    ['„Father Malach. Evelyn Cross. Marcus Voss. Viktor Rane. Helena Ward. Elias Kane. Sechs, denen ich vertraut habe.“',8],
    ['„Jeder von ihnen hat ein Stück meiner Erinnerung als Pfand. Ich habe es ihnen selbst gegeben. Hol es dir nicht zurück.“',8],
    ['Über dem siebten Stuhl steht DIRECTOR HOLLOW. Daneben: hat nie jemand gesehen.',6]);
  merk('Die Sieben','Malach, Cross, Voss, Rane, Ward, Kane, Hollow. Jeder hält ein Stück deiner Erinnerung. Sie sitzen an sieben Orten über Tage.');
}
/* ---------------------------------------------------------------- Der Pfleger
   Fährt durch UG 2. Fasst er dich an, liegst du wieder im OP. Kein Tod, nur Zeit */
const WW_RUNDE=[[0,-17],[0,11.5],[-13,11.5],[0,11.5],[0,17],[0,-11.5],[-13,-11.5],[0,-11.5]];
function wwBotWeg(){const i=foes.indexOf(WW.bot);if(i>=0)foes.splice(i,1);WW.bot=null}
const wwBotSoll=()=>{const d=wwD();return!!d.op&&d.bot!=='tot'&&!d.ende&&!HABE.wach&&!KRYO.in};
function wwBotLos(){
  if(WW.bot||!wwBotSoll())return;const x=TIEF_X-12.5,z=tiefZ(1)-11.5;
  const e=neuerFoe('nacht',x,z,0,{art:'drohne',typ:'pfleger',hp:150,mut:1e9,modell:null,a:0,m:'streife',wp:7,sus:0,steht:0});
  Object.assign(e,{x,z,y:TIEF_Y[1]+.02,home:{x,z,r:1},yaw:-Math.PI/2,vx:0,vy:0,vz:0,lk:[x,0,z]});WW.bot=e;
  ton('bunkertuer',x,TIEF_Y[1]+3,z,{v:.6,r:1.3,ref:36});
}
function wwBotStep(dt){
  const e=WW.bot;if(!wwBotSoll()){if(e)wwBotWeg();return}
  if(!e){if(wwEbene()===1&&!WW.wartung&&(WW.los||HABE.tief.probe||pl.x<TIEF_X+4&&Math.abs(pl.z-tiefZ(1))<22))wwBotLos();return}
  if(e.hp<=0)WW.bot=null;
}
function wwPfleger(e,dt){
  if(wwEbene()!==1||HABE.tief?.still){e.see=false;e.m='streife';return}
  const X=TIEF_X+.5,Z=tiefZ(1)+.5,dx=pl.x-e.x,dz=pl.z-e.z,l=Math.hypot(dx,dz)||1,nah=Math.abs(pl.y-e.y)<5;e.a+=dt;
  if(tick%6===2){const c=(-Math.sin(e.yaw)*dx-Math.cos(e.yaw)*dz)/l,h=pl.eye-1-(e.y+6.2),L=Math.hypot(l,h);
    e.see=nah&&L<(LAMPE.u[3]>0?52:34)&&(c>.45||l<6||e.m==='jagt')&&!ray(e.x,e.y+6.2,e.z,dx/L,h/L,dz/L,L-1);
    if(nah&&l<20&&Math.hypot(pl.vx,pl.vz)>24)e.see=e.see||!ray(e.x,e.y+6.2,e.z,dx/L,h/L,dz/L,L-1)}
  if(e.see){e.lk=[pl.x,0,pl.z];e.weg=0;if(e.m!=='jagt'){e.m='jagt';ton('geraet',e.x,e.y+6,e.z,{v:1,r:.7,ref:45});say('„Patient 07-A. Sie gehören ins Bett.“',3)}}
  else if(e.m==='jagt'&&(e.weg=(e.weg||0)+dt)>4){e.m='streife';e.wp=wwNaechster(e)}
  let zx,zz,v=9;
  if(e.m==='jagt'){[zx,,zz]=e.lk;v=15.5}else{const p=WW_RUNDE[e.wp%WW_RUNDE.length];zx=X+p[0];zz=Z+p[1];if(Math.hypot(zx-e.x,zz-e.z)<1.4){e.wp++;e.halt=1.6}}
  if(e.halt>0&&e.m!=='jagt'){e.halt-=dt;e.vx=e.vz=0;e.yaw+=Math.sin(e.a*2.2)*dt*1.3}
  else{const D=Math.hypot(zx-e.x,zz-e.z)||1,k=1-Math.exp(-5*dt);e.vx+=((zx-e.x)/D*v-e.vx)*k;e.vz+=((zz-e.z)/D*v-e.vz)*k;bwDreh(e,Math.atan2(-e.vx,-e.vz),3.2,dt)}
  const x0=e.x,z0=e.z,y=TIEF_Y[1]+.02,frei=(x,z)=>!hitBox(x,y+1.1,z,1.35,5.6);
  if(frei(e.x+e.vx*dt,e.z))e.x+=e.vx*dt;if(frei(e.x,e.z+e.vz*dt))e.z+=e.vz*dt;
  e.x=clamp(e.x,TIEF_X-37,TIEF_X+44);e.z=clamp(e.z,tiefZ(1)-21,tiefZ(1)+20);e.y=y;
  // Hängt er fest, dreht er um
  if(e.halt>0||Math.hypot(e.x-x0,e.z-z0)>v*dt*.25)e.steht=0;else if((e.steht+=dt)>1.8){e.steht=0;e.m='streife';e.see=false;e.weg=9;e.wp=wwNaechster(e)}
  if(l<60)klang('pfleger','l_pumpe',e.x,e.y+1,e.z,e.m==='jagt'?.5:.3,e.m==='jagt'?1.7:1.25,{ref:16});
  if(nah&&l<3.6&&e.m==='jagt')wwGriff(e);
}
const wwNaechster=e=>{let b=0,d=1e9;WW_RUNDE.forEach(([x,z],i)=>{const l=Math.hypot(TIEF_X+.5+x-e.x,tiefZ(1)+.5+z-e.z);if(l<d){d=l;b=i}});return b};
function wwGriff(e){
  const d=tiefDaten();d.griff=(d.griff||0)+1;merke();ton('zischen',undefined,0,0,{v:.9});ton('hieb',undefined,0,0,{v:.5});blend=1.5;blendC=[.75,.95,.9];
  Object.assign(pl,{x:TIEF_X+24,y:TIEF_Y[1]+.05,z:tiefZ(1)-5.5,yaw:0,pitch:.35,vx:0,vy:0,vz:0,hp:100});pl.eye=pl.y+6.3;
  Object.assign(e,{x:TIEF_X-12.5,z:tiefZ(1)+12,vx:0,vz:0,m:'streife',wp:3,see:false,weg:9,halt:2});
  say(d.griff>1?'Wieder der OP. Wieder eine frische Naht am Arm. Er arbeitet sauber.':'Du liegst wieder im OP. Er hat dich verbunden, zugedeckt und das Licht gedimmt.',5);
}
function wwBotTot(e){
  tiefDaten().bot='tot';merke();WW.bot=null;for(let i=0;i<16;i++)debris(e.x+(R()-.5)*2,e.y+2+R()*4,e.z+(R()-.5)*2,(R()-.5)*18,R()*10,(R()-.5)*18,.2+R()*.4,i%3?WHITE:STEEL);
  funken(e.x,e.y+5,e.z,18,24);ton('bruch_metall',e.x,e.y+3,e.z,{v:1,ref:35});ton('energie_aus',e.x,e.y+3,e.z,{v:1,ref:35});
  say('„Gute … Besse … rung.“',3);
}
/* -------------------------------------------------------------------- Bilder */
function wwPunkte(){
  // Verlauf der Leitlinie als Folge von Eckpunkten [x,y,z]
  if(!HABE.kryo||bvTorAuf()||KRYO.in)return null;
  const heim=!!wwD().ende;if(!HABE.bv_west)return null;
  const Y=KY+.05,saal=[[KX+16,Y,KZ+.5],[KX-14,Y,KZ+.5],[KWEST+14,Y,KZ+.5],[KWEST+7,Y,KZ+7.5],[KWEST-16,Y,KZ+7.5]];
  if(pl.x>TIEF_X+47)return heim?saal.reverse():saal;
  const i=wwEbene();if(i<0)return null;
  const g=heim?{i:3,id:15}:wwZiel(),y=TIEF_Y[i]+.05,X=TIEF_X+.5,Z=tiefZ(i),L=[];
  if(i===1&&pl.x>X+5&&pl.z>Z&&pl.z<Z+8)L.push([X+46,y,Z+4.5],[X,y,Z+4.5]);else L.push([X,y,clamp(pl.z,Z-21,Z+20)]);
  if(g.i!==i)L.push([X,y,Z+(g.i>i?22:-22)]);
  else{const k=g.id%4,z=Z+(k<2?-11:12);L.push([X,y,z],[X+(k%2?23:-23),y,z])}
  return L;
}
function wwBild(){
  if(!RI.vao||cy0>36||Math.abs(cx0-TIEF_X)>175)return;
  const t=performance.now()*.001;
  for(const S of WW.S)for(const T of S.T){
    const dx=cx0-T.p[0],dz=cz0-T.p[2];if(dx*dx+dz*dz>5200||Math.abs(cy0-T.p[1])>22)continue;
    const a=S.a*S.a*(3-2*S.a),N=PN[T.n];if(a<1)T.m=riTeil(T.m,'westschott',[T.p[0],T.p[1]+a*T.l*1.05,T.p[2]],RIQ[T.n],T.s);
    const c=S.a>0?[.15,1,.42]:[1,.13,.07],e=S.a>0&&S.a<1?.6+.6*Math.sin(t*16):1.1,h=Math.min(9.15,T.b[4]-T.b[1]+1.15);
    for(const s of[-1,1])for(const q of[-1,1])cube(T.p[0]+N[0]*s*.72+N[2]*q*1.7,T.p[1]+h,T.p[2]+N[2]*s*.72+N[0]*q*1.7,N[0]?.3:1.1,.34,N[0]?1.1:.3,QT,c,e)}
  const L=wwPunkte();if(L){const c=pl.x>TIEF_X+47?[.45,.9,1]:WW_RGB[wwEbene()]||[1,1,1];let s=0;
    for(let k=1;k<L.length;k++){const[a,y,b]=L[k-1],[u,,w]=L[k],D=Math.hypot(u-a,w-b)||1,q=qy(Math.atan2(u-a,w-b));
      for(let r=.8;r<D;r+=2.4,s+=2.4){const x=a+(u-a)*r/D,z=b+(w-b)*r/D;if(Math.abs(x-cx0)+Math.abs(z-cz0)>62)continue;const p=((t*15-s)%24+24)%24;cube(x,y,z,.42,.05,1.35,q,c,.35+1.5*Math.exp(-p*.32))}}}
  const e=WW.bot;if(e&&e.hp>0){const j=e.m==='jagt',b=Math.sin(e.a*9)*(j?.05:.025);WW.stuhl.bot=riTeil(WW.stuhl.bot,'pfleger',[e.x,e.y+b,e.z],qy(e.yaw),1.02);const f=[-Math.sin(e.yaw),-Math.cos(e.yaw)];kugel(e.x+f[0]*.95,e.y+6.53+b,e.z+f[1]*.95,.42,.42,.42,QT,j?[1,.1,.04]:[.2,1,.6],1.6+.5*Math.sin(t*(j?18:3)))}
  if(cy0<TIEF_Y[3]+11&&Math.abs(cz0-tiefZ(3))<48){const y=TIEF_Y[3],z=tiefZ(3)-2.4,d=wwD();
    for(let j=0;j<7;j++){const x=TIEF_X-35.5+j*4,an=d.band&&(!WW.echo||WW.echo>1+j*.55),m=j===3;WW.stuhl[j]=riTeil(WW.stuhl[j],'stuhl07',[x,y,z],qy(0),m?.62:.5);
      cube(x,y+8.6,z+.6,1.7,.2,.5,QT,m?[1,.16,.08]:[1,.82,.5],an?1.5+(m?.5*Math.sin(t*3):0):.03)}}
}
