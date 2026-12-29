'use strict';
// Vesper · Der siebte Passagier. Die vier Rollen teilen die vorhandene Dialogbank.
const VS_REDE={
 zero:[
 'Man hat sechs Tickets bezahlt. Aber sieben Leute sind ausgestiegen. Der siebte hatte deine Stimme.',
 'In Wohnung vier null vier stehen drei Spiegel. Einer zeigt die Mieterin vor der Operation. Der zweite zeigt sie danach. Der dritte ist für die Rechnung.',
 'Die Klinik schreibt alle Schulden auf eine Glasplatte. Bring mir die echte Nummer und ich verschaffe dir einen Platz auf der Fähre.',
 'Auf dem Kai wartet ein Boot. Wer die Liste besitzt, entscheidet, wer auf der anderen Seite ankommt.'
 ],
 lotse:[
 'An der Küste gibt es zwei Währungen. Diesel und Schweigen. Heute nehme ich auch die Wahrheit.',
 'Der Sender lotst die Patrouille zu uns. Stell ihn ab, oder lenk die Wachen mit einer falschen Frachtmeldung weg.',
 'Der Flugschreiber liegt im Glasfeld. Geh den roten Lampen nach. Wenn du dich selbst hörst, bleib stehen.'
 ],
 lio:[
 'Diese Menschen haben keine Namen mehr. Sie tragen die Nummer der Pumpe, die ihnen Wasser gibt.',
 'Mit dem Strom aus Helios kann ich die Filter starten. Oder wir wecken die Schlafenden. Für beides reicht es nur, wenn du den Speicher heil gelassen hast.',
 'Wenn du oben bist, sag ihnen, dass wir noch hier sind.'
 ],
 archivar:[
 'Ich habe deinen Tod beurkundet. Siebenmal. Beim achten Mal hast du mich darum gebeten, die Feder wegzulegen.',
 'Die Erben kaufen sich neue Körper. Die Namenlosen bezahlen dafür mit ihrem ersten Schultag, mit ihren Kindern, mit dem Geruch von Regen.',
 'Gib die Namen zurück, verkaufe den Speicher oder trenne die Leitung. Du darfst nur einmal entscheiden.'
 ]
};

const VS07={punkte:[],zeit:0,fenster:null,karte:false,bot:null};
const vsD=()=>HABE.vesper??={};
const vsFarb=['#62eced','#ffbd6d','#f3e7ae','#ffa567','#97efac','#e9a1fd'];
const vsTitel=['Neonhafen','Costa Ferrum','Gläserne Wüste','Helios','Unterstadt','Obelisk'];
const vsOrt=[[1272,1508],[1100,1554],[1786,773],[1635,1100],[1266,786],[243,634]];
function vsMeldung(k,t){
  if(k)merk(k,t);
  merke();say(t,6);ton('relais',undefined,0,0,{v:.34});
}
function vsSchild(x,y,z,t,w=13,i=0,n='s'){
  tafel(x,y,z,n,w,2.1,t,{bg:'#07131b',fg:vsFarb[i],weit:110,px:48,e:.88});
}
function vsPult(id,name,x,y,z,f,i=0){
  const c=pult('knopf','vs_'+id,name,x+.5,y+4.4,z+1.23,'s',{c:[[.18,.88,1],[1,.55,.13],[.93,.84,.39],[1,.36,.15],[.29,1,.62],[.97,.24,.68]][i],schild:{},f});
  VS07.punkte.push(c);return c;
}
function vsStation(id,name,x,y,z,f,i){
  box(x-3,y,z-1,x+3,y+6,z,DUNKEL);
  box(x-3,y+7,z,x+3,y+7,z,i%2?NEON:NEONB);
  vsSchild(x+.5,y+5.9,z+1.06,name,6.6,i);
  return vsPult(id,name,x,y,z,f,i);
}
function vsBau(){
  VS07.punkte.length=0;
  vsNeon();vsCosta();vsGlas();vsHelios();vsUnten();vsTurm();
}
function vsNeon(){
  const y=NEU.hafen.h;
  box(1251,y,1486,1296,80,1528,0);
  box(1251,y-2,1486,1296,y-1,1528,DUNKEL);
  // Zwei Reihen begehbarer Ladenlokale unter gestapelten Wohncontainern.
  for(const a of [-1,1])for(let j=0;j<2;j++){
    const x=a<0?1252:1280,z=1487+j*21;
    for(let n=0;n<3+j+(a>0?1:0);n++){
      const h=y+11*n,m=[RUSSB,BLUE2,ROST,STEEL][(n+j+(a>0?1:0))%4];
      box(x,h,z,x+15,h+10,z+16,m);
      box(x+1,h,z+1,x+14,h+9,z+15,0);
      if(n)box(x+1,h,z+1,x+14,h,z+15,STEEL);
      const w=a<0?x+15:x;
      if(!n)box(w,h,z+5,w,h+8,z+11,0);
      else for(let r=0;r<3;r++)box(w,h+3,z+2+r*5,w,h+6,z+4+r*5,r===n%3?NEONB:GLASS);
      box(x+2,h+4,z+16,x+13,h+6,z+16,DGLASS);
      box(x,h+9,z+16,x+15,h+9,z+16,(j+n)%2?NEON:NEONB);
      for(const k of [1,14])box(x+k,h,z+16,x+k,h+10,z+16,STEEL);
    }
    const label=a<0?(j?'ZERO  /  NACHTBAR':'404  /  MIETARCHIV'):(j?'KLINIK  /  NEURAL':'PFAND  /  ERBEN');
    vsSchild(a<0?1268.05:1279.95,y+10,z+8,label,15,0,a<0?'e':'w');
  }
  for(const z of [1492,1515]){
    box(1268,y+13,z,1279,y+13,z+4,STEEL);
    for(const k of [z,z+4])box(1268,y+14,k,1279,y+16,k,DGLASS);
  }
  vsSchild(1274,y+14.9,1520.05,'NEONHAFEN',11.8);
  for(const x of [1269,1278])for(let z=1488;z<1527;z+=4)box(x,y-1,z,x,y-1,z+1,NEONB);
  box(1255,y,1510,1264,y+3,1511,STEEL);
  for(let i=0;i<8;i++)box(1255+i,y+4,1510,1255+i,y+4+i%3,1510,i%3?DGLASS:NEON);
  vsSchild(1260,y+8.1,1509.05,'ZERO   /   00:00',12);
  vsStation('vertrag','Auftrag 207',1261,y,1518,vsStart,0);
  // Rückwand zum Besucher nach Süden, exakt drei nummerierte Spiegel.
  for(let i=0;i<3;i++){
    const x=1255+i*5;
    box(x-1,y+1,1488,x+1,y+8,1488,DGLASS);
    tafel(x+.5,y+4.4,1489.035,'s',2.93,6.1,(g,w,h)=>vsGlasbild(i,g,w,h),{px:64,neu:350,e:.57,weit:26});
    vsPult('spiegel'+i,'Spiegel '+(i+1),x,y,1488,()=>vsSpiegel(i));
    vsSchild(x+.5,y+7.6,1489.07,['VORHER','NACHHER','PREIS'][i],4);
  }
  vsStation('konto','Konto 404',1287,y,1510,vsKonto,0);
  vsStation('pfand','Pfandbüro',1287,y,1489,vsPfand,0);
  for(const x of [1283,1292])box(x,y,1517,x+1,y+2,1521,WHITE);
  tafel(1260,y+20,1525.07,'s',14,8,(g,w,h)=>{
    g.scale(w/560,h/320);g.fillStyle='#061521';g.fillRect(0,0,560,320);
    g.strokeStyle='#e65aa5';g.lineWidth=7;
    for(let i=0;i<9;i++){g.beginPath();g.ellipse(431,143,45+i*9,120-i*7,.45,0,6.29);g.stroke()}
    g.fillStyle='#8cffff';g.font='bold 73px Bahnschrift';g.fillText('DEIN',23,95);g.fillText('GESTERN',23,170);
    g.fillStyle='#fff4c4';g.font='bold 30px Consolas';g.fillText('HEUTE IN BAR   /   404',25,280);
  },{at:-1,weit:160,px:40,e:1});
}
function vsStart(){
  const d=vsD();if(d.start)return say(vsZiel(d)[0],5);
  d.start=true;
  vsMeldung('Der siebte Passagier','Sechs Tickets, sieben Stimmen. In Wohnung 404 die Spiegel in der Reihenfolge Vorher, Preis, Nachher lesen.');
}
function vsSpiegel(i){
  const d=vsD();if(!d.start)return vsStart();
  if(d.code)return say('Kundennummer 714 · Klinik gegenüber der Bar.',4);
  const k=d.spiegel||0;
  if(i!==[0,2,1][k]){d.spiegel=0;return vsMeldung(null,'Spiegelbild abgebrochen. Erst das Gesicht, dann der Preis, dann das Ergebnis.')}
  d.spiegel=k+1;
  if(k===2)d.code=true;
  vsMeldung(k===2?'Wohnung 404':null,['7 · Die Mieterin hält ein Kind im Arm.','1 · Als Pfand wurde ein Name hinterlegt.','4 · Das Kind ist aus dem Bild verschwunden. Konto 714 in der Klinik öffnen.'][k]);
}
function vsKonto(){
  const d=vsD();
  if(!d.code)return say('Gesperrt. Drei Spiegel in Wohnung 404 bilden den Schlüssel.',4);
  if(d.kai)return say('Die echte Nummer liegt beim Lotsen am Westkai.',4);
  d.kai=true;
  vsMeldung('Konto 714',HABE.eden?.ende==='flug'?'Sechs Plätze gestrichen. Die Kopie reiste trotzdem. Zum Lotsen am Westkai.':'Konto 714 gehört einem Kind ohne Namen. Sein Gedächtnis ging zum Westkai.');
}
function vsPfand(){
  const d=vsD();
  if(!d.kai)return say('Bringe den Klinikbeleg von Konto 714.',4);
  if(d.pfand||d.kurs)return say('Kein weiteres Siegel nötig.',3);
  const preis=HABE.eden?.ende==='funk'?0:18;
  if(GELD.n<preis)return say('18 Mark für das Siegel. Ohne Siegel bleibt der Küstensender.',4);
  if(!d.angebot){d.angebot=true;return vsMeldung(null,'Siegel der Erben für '+preis+' Mark. Noch einmal drücken zum Kauf. Alternative am Kai.')}
  GELD.n-=preis;d.pfand=true;vsMeldung('Siegel der Erben','Die Küstenwache erkennt das Siegel. Die Funkanlage kann unbeschädigt bleiben.');
}

function vsCosta(){
  const y=WL+4;
  // Der bestehende Kai setzt sich bis zum Ponton fort. Der Frachter im Süden bleibt frei.
  box(1067,y-4,1535,1116,y-1,1572,RUSSB);
  box(1068,y-1,1536,1121,y-1,1571,PLANK);
  for(const z of [1536,1571])box(1068,y,z,1114,y+1,z,STEEL);
  for(const x of [1069,1091])for(const z of [1538,1559])box(x,y,z,x+1,y+11,z+1,STEEL);
  box(1068,y+12,1537,1094,y+12,1562,RUSSB);
  box(1068,y+11,1562,1094,y+11,1562,NEON);
  vsSchild(1081,y+10,1562.08,'COSTA FERRUM   /   KAI 9',21,1);
  box(1073,y,1541,1089,y+7,1542,ROST);
  vsStation('funk','Peilsender',1077,y,1544,()=>vsKurs('still'),1);
  vsStation('koeder','Falschmeldung',1087,y,1544,()=>vsKurs('umweg'),1);
  vsStation('lotse','Frachtbrief',1106,y,1550,vsBrief,1);
  box(1100,y,1540,1101,y+25,1541,STEEL);
  for(let j=0;j<4;j++)box(1096,y+14+j*3,1540,1105,y+14+j*3,1541,RUSSB);
  for(let j=0;j<3;j++)box(1100,y+3+j,1542,1101,y+3+j,1542,NEON);
  for(const x of [1072,1082,1092])box(x,y,1566,x+4,y+3,1569,CRATE);
}
function vsKurs(w){
  const d=vsD();if(!d.kai)return say('Frachtbrief aus der Klinik fehlt.',3);
  if(d.kurs)return say('Der Lotse hat die Route festgelegt.',3);
  d.kurs=w;
  if(w==='umweg'){
    for(const e of foes)if(e.hp>0&&e.k==='hafen'&&!e.ziv&&!e.alert){
      e.tx=1255;e.tz=1585;e.wait=6;e.sus=24;e.way=null;
    }
  }else{
    box(1100,25,1542,1101,27,1542,DUNKEL);markBox(1100,25,1542,1101,27,1542);
  }
  vsMeldung('Küstenwache',w==='umweg'?'Falscher Notruf am Kühllager. Freie Hafenwachen ziehen ab.':'Peilung unterbrochen. Der Empfänger am Steg ist frei.');
}
function vsBrief(){
  const d=vsD();if(!d.kai)return say('Die Klinik in Neonhafen kennt die Fracht.',4);
  if(!d.kurs){
    if(d.pfand)d.kurs='siegel';
    else if(V[idx(1100,26,1542)]!==NEON)d.kurs='bruch';
    else return say('Peilsender oder Falschmeldung unter dem Dach. Alternativ das rote Relais am Mast zerstören oder ein Siegel besorgen.',6);
  }
  d.brief=true;vsMeldung('Die stumme Fähre','Blackbox 714 · Drei rote Baken im Glasfeld nordöstlich von Helios. Die Reihenfolge steht im Frachtbrief: Rumpf, Flügel, Cockpit.');
}
function vsGlas(){
  const X=1786,Z=772,y=32;
  // Den Kraterrand dem Gelände annähern, die Straße im Westen aussparen.
  for(let a=-37;a<=37;a++)for(let b=-35;b<=35;b++){
    const r=Math.hypot(a,b),x=X+a,z=Z+b;
    if(r>35)continue;
    const j=z*W+x,h=HM[j],v=Math.round(y+(h-y)*clamp((r-24)/11,0,1));
    box(x,Math.min(v,h)-2,z,x,v-1,z,(a*a+b*b)%13<3?DGLASS:r>24?GRAVEL:ASH);
    box(x,v,z,x,Math.max(h+15,v+14),z,0);HM[j]=v;
  }
  for(let j=0;j<20;j++){
    const a=j*2.39996,x=X+Math.round(Math.cos(a)*22),z=Z+Math.round(Math.sin(a)*22);
    if(Math.abs(x-X)<5||Math.abs(z-Z)<5)continue;
    for(let k=0;k<4;k++)box(x+k,y,z,x+k,y+3+(j*7%16)-k,z+1,k===1?GLASS:DGLASS);
  }
  for(let k=-11;k<=10;k++)for(const a of [-1,1]){
    const x=X+a*6,z=Z+k;
    if((k+12)%4===0)box(x,y,z,x,y+5,z,ROST);
    box(x,y,z,x,y+1,z,WHITE);
  }
  for(const [j,[x,z]]of [[1786,780],[1772,768],[1798,762]].entries()){
    vsStation('bake'+j,['Rumpf','Flügel','Cockpit'][j],x,y,z,()=>vsBake(j),2);
    box(x-3,y+8,z,x-3,y+13,z,ROST);box(x-3,y+14,z,x-3,y+14,z,NEON);
  }
  vsSchild(X,y+8.8,Z+11,'TH 207    /    KEIN NOTRUF',18,2);
}
function vsBake(i){
  const d=vsD();if(!d.brief)return say('Die Frequenz fehlt. Frachtbrief am Kai 9 lesen.',4);
  if(d.band)return say('Blackbox geborgen. Ringgenerator am Stahlwerk aufsuchen.',4);
  if((d.bake||0)!==i){d.bake=0;return vsMeldung(null,'Signal verloren. Beginne beim Rumpf im Süden, dann Westflügel, dann Cockpit.')}
  d.bake=i+1;if(i===2)d.band=true;
  vsMeldung(i===2?'Aufzeichnung 714':null,['Rumpf · Sieben Stimmen. Nur sechs Herzschläge. Weiter zum Westflügel.','Flügel · Eine Stimme kommt über das Stromnetz. Cockpit im Nordosten.','Cockpit · Der siebte Passagier ist ein Sendesignal aus Helios. Suche den Ring am Stahlwerk.'][i]);
}
function vsHelios(){
  const y=NEU.stahlwerk.h;
  box(1621,y,1084,1654,y+53,1116,0);box(1621,y-2,1084,1654,y-1,1116,STEEL);
  for(const a of [-1,1]){
    const x=1637+12*a;
    box(x-2,y,1094,x+2,y+24,1100,CONC);
    box(x-1,y+2,1101,x+1,y+20,1101,NEONB);
  }
  for(let i=0;i<128;i++){
    const a=i*Math.PI/64,x=1637+Math.round(15*Math.cos(a)),h=y+21+Math.round(15*Math.sin(a));
    box(x-1,h-1,1095,x+1,h+1,1099,RUSSB);
    box(x,h,1100,x,h,1100,i%5?GLUT:NEON);
  }
  vsSchild(1637,y+11,1101.1,'HELIOS   /   KASTOR',16,3);
  vsStation('start','Kaltstart',1628,y,1106,vsSchutz,3);
  vsStation('kern','Kern lösen',1645,y,1106,vsKern,3);
  for(const x of [1624,1650])box(x,y,1086,x+2,y+3,1090,CRATE);
}
function vsSchutz(){
  const d=vsD();if(!d.band)return say('Blackbox aus dem Glasfeld fehlt.',4);
  if(d.kern)return say('Kern bereits geborgen.',3);
  if(d.kastor)return say('Riesenmagnet im Stahlwerk einschalten oder die Drohne besiegen.',4);
  d.kastor=true;merke();vsWache();
  say(MAGNET.an?'Der Riesenmagnet hält KASTOR fest. Kern entnehmen.':'KASTOR wacht auf. Besiege die Drohne oder nutze den Riesenmagneten im Stahlwerk.',6);
}
function vsWache(){
  const d=HABE.vesper;
  if(!d?.kastor||d.kern||d.sieg||MAGNET.an||VS07.bot)return;
  const e=drohneNeu('schwer',1637,1089);e.k='kastor';e.hp=210;e.alert=14;e.lk=[pl.x,pl.y,pl.z];VS07.bot=e;
}
function vsBotAus(){
  const e=VS07.bot,j=foes.indexOf(e);if(j>=0)foes.splice(j,1);VS07.bot=null;
}
function vsTreffer(e){
  if(e!==VS07.bot)return;
  if(e.hp<=0){
    vsD().sieg=true;merke();return;
  }
  if(e.hp<=105&&!e.vsPhase){
    e.vsPhase=2;e.alert=18;e.lk=[pl.x,pl.y,pl.z];
    ton('energie',e.x,e.y,e.z,{v:.8,ref:65});
    for(const x of [1625,1649]){
      if(!V[idx(x,40,1101)])continue;
      flash(x,40,1101,[.1,1.8,2],24,.55);
      e.hp+=22;
    }
    say('KASTOR zapft die blauen Leitungen an. Der Magnet kann ihn noch stoppen.',5);
  }
}
function vsKern(){
  const d=vsD();if(d.kern)return say('Kern bereits geborgen.',3);
  if(!d.kastor)return say('Erst den Kaltstart links vom Ring auslösen.',4);
  if(!d.sieg&&!MAGNET.an)return say('KASTOR sichert den Ring. Die Magnetsteuerung steht in der Werkhalle.',5);
  d.kern=d.sieg?'bruch':'ganz';vsBotAus();
  vsMeldung('Helios',d.sieg?'Der Speicher ist beschädigt. Die Restladung reicht für einen Stromkreis in der Unterstadt.':'Speicher intakt. Beide Kreise der Unterstadt lassen sich versorgen.');
}

function vsUnten(){
  // Treppe am Nordrand des Bahnhofs. Der Bahnverkehr bleibt oberhalb der Decke.
  box(1242,8,784,1284,24,821,CONC);box(1244,10,785,1282,22,819,0);
  box(1244,9,785,1282,9,819,PLANK);
  for(let n=-5;n<=20;n++){
    const z=762+n,h=29-clamp(n,0,19);
    box(1260,8,z,1272,h-1,z,STEEL);
    box(1260,h,z,1272,Math.max(46,HM[z*W+1266]+12),z,0);
    for(const x of [1260,1272])box(x,h,z,x,h+2,z,n%4?DUNKEL:NEONB);
  }
  for(let z=783;z<=786;z++){
    box(1261,9,z,1271,9,z,STEEL);box(1261,10,z,1271,21,z,0);
  }
  for(const x of [1259,1273])box(x,26,759,x,40,759,STEEL);
  box(1259,38,759,1273,40,759,DUNKEL);
  for(const n of ['s','n'])vsSchild(1266,39,n==='s'?760.1:758.9,'↓   UNTERSTADT',13,4,n);
  for(const x of [1247,1278])for(let i=0;i<4;i++){
    const z=790+7*i;
    box(x-1,10,z-2,x+1,12,z+2,BRICK);box(x,13,z-2,x,15,z+2,WOOD);
    box(x-2,16,z-2,x+2,16,z+2,i%2?HEATH:STRAW);box(x,17,z,x,17,z,NEONB);
  }
  for(const x of [1253,1272])box(x,22,785,x,22,819,STEEL);
  for(const z of [790,802,814])box(1258,22,z,1268,22,z,NEONB);
  vsStation('wasser','Wasser',1255,10,798,()=>vsSaft('wasser'),4);
  vsStation('schlaf','Kapseln',1271,10,798,()=>vsSaft('schlaf'),4);
  vsStation('bus','Verteiler',1263,10,811,()=>vsSaft('beide'),4);
  vsSchild(1263,20,799,'DIE NAMENLOSEN  /  12',18,4);
}
function vsSaft(k){
  const d=vsD();if(!d.kern)return say('Der Generator braucht den Kern von Helios.',4);
  if(d.strom)return say('Zuteilung verriegelt. Das Archiv im Obelisken erwartet dich.',4);
  if(k==='beide'&&d.kern!=='ganz')return say('Speicherbruch. Nur Wasser oder Kapseln sind möglich.',5);
  if(d.wahl!==k){d.wahl=k;return vsMeldung(null,({wasser:'Die Filter versorgen das Viertel. Die Kapseln bleiben kalt.',schlaf:'Zwölf Menschen wachen auf. Die Brunnen bleiben trocken.',beide:'Beide Kreise starten. Der Speicher entlädt sich vollständig.'})[k]+' Zum Bestätigen erneut drücken.')}
  d.strom=k;vsMeldung('Zuteilung',k==='beide'?'Wasser fließt. Zwölf Stimmen antworten. Der Obelisk öffnet sich.':'Die Entscheidung ist gefallen. Zurück zum Obelisken im See bei Eden.');
}
function vsTurm(){
  // Zugang durch den südlichen Spalt, mit ansteigenden Bohlen bis zum Ufer.
  for(let z=644;z<=728;z++){
    const h=21+clamp(z-717,0,6);
    box(240,h-1,z,246,h-1,z,PLANK);box(240,h,z,246,h+10,z,0);
    if(z%7===0)for(const x of [240,246]){
      box(x,10,z,x,h+1,z,RUSSB);box(x,h+2,z,x,h+2,z,NEON);
    }
  }
  box(235,21,626,251,33,642,0);
  box(240,21,642,246,30,646,0);
  box(235,20,626,251,20,645,STEEL);
  box(237,33,628,249,33,628,NEON);
  vsSchild(243.5,31.8,645.06,'ARCHIV   /   07',12,5);
  for(let j=0;j<3;j++){
    const x=237+6*j;
    box(x-2,21,626,x+2,28,626,RUSSB);
    vsSchild(x+.5,27.7,627.06,['NAMEN','VERKAUF','TRENNEN'][j],5,5);
    vsPult('ende'+j,['Namen zurückgeben','An die Erben verkaufen','Leitung trennen'][j],x,21,626,()=>vsEnde(j),5);
  }
  for(const x of [236,250])for(const z of [633,638]){
    box(x,21,z,x,32,z,STEEL);box(x,25,z,x,29,z,NEONB);
  }
}
function vsEnde(i){
  const d=vsD();
  if(d.ende)return say('Das Archiv hat deine Entscheidung registriert.',4);
  if(!d.strom)return say('Kein Signal aus der Unterstadt. Die Spur beginnt an Zeros Bar in Neonhafen.',6);
  const k=['namen','verkauf','aus'][i];
  if(d.vor!==k){d.vor=k;return vsMeldung(null,['Alle Betroffenen erhalten ihre Erinnerungen zurück.','Die Erben kaufen das Archiv für 120 Mark.','Die Leitung verstummt. Niemand erhält eine Kopie.'][i]+' Erneut drücken bestätigt endgültig.')}
  d.ende=k;if(i===1)GELD.n+=120;vsSignal();
  vsMeldung('Der siebte Passagier',['Ein Kind nennt zum ersten Mal seinen Namen. Auf Konto 714 bleibt nur eine Null.','120 Mark. Auf der Quittung steht dein nächstes Geburtsdatum.','Im Tal ist es still. Zum ersten Mal hörst du nur deinen eigenen Atem.'][i]);
}
function vsInit(){
  const weg=['Gehen',null],d=vsD;
  function person(id,name,x,y,z,farbe,knoten){
    mensch(id,name,x,y+.05,z,[.17,.18,.22],farbe,{fest:true});
    const n={};knoten.forEach((o,j)=>n['s'+j]={t:VS_REDE[id][j],o:[...o,weg]});
    D_[id]={s:()=> 's0',n};
  }
  person('zero','Madame Zero',1257,22,1514,[.62,.08,.32],[
    [['Wessen Wohnung ist 404?','s1',vsStart],['Was willst du dafür?','s2'],['Wo ist die Fähre?','s3',null,()=>d().kai]],
    [['Und der Preis?','s2']],[['Ich suche die Nummer.',null,vsStart]],[]
  ]);
  person('lotse','Ivo · Lotse',1099,22,1557,[.7,.34,.12],[
    [['Wie kommen wir durch?','s1'],['Wohin ging die Fracht?','s2',null,()=>d().kai]],[['Weiter','s2']],[]
  ]);
  person('lio','Lio · die Namenlosen',1264,10,803,[.11,.45,.35],[
    [['Wie kann ich helfen?','s1'],['Was soll ich oben sagen?','s2',null,()=>d().strom]],[['Und danach?','s2']],[]
  ]);
  person('archivar','Der Archivar',248,21,635,[.45,.21,.6],[
    [['Wer bezahlt dich?','s1'],['Was bleibt mir?','s2']],[['Welche Wahl habe ich?','s2']],[]
  ]);
  const el=document.createElement('div');el.id='vsRoute';el.hidden=true;
  el.style.cssText='position:absolute;right:2%;top:24%;width:min(310px,38vw);padding:13px 15px;background:#071317ed;border-left:3px solid #6be4db;color:#ebf4eb;font:600 14px/1.5 Bahnschrift,sans-serif;pointer-events:none;white-space:pre-line';
  $('#hud').append(el);VS07.fenster=el;
}
function vsZiel(d){
  if(!d.start)return ['Madame Zero · Nachtbar',1261,1518,0];
  if(!d.code)return ['Wohnung 404 · Vorher, Preis, Nachher',1260,1492,0];
  if(!d.kai)return ['Klinik · Konto 714',1287,1513,0];
  if(!d.brief)return d.kurs||d.pfand?['Frachtbrief am Kai',1106,1553,1]:['Lotse · Peilsender oder Falschmeldung',1082,1548,1];
  if(!d.band)return [[ 'Rumpf',1786,783,2],['Westflügel',1772,771,2],['Cockpit',1798,765,2]][d.bake||0];
  if(!d.kastor)return ['Ringgenerator · Kaltstart',1628,1109,3];
  if(!d.kern)return d.sieg||MAGNET.an?['Ringgenerator · Kern lösen',1645,1109,3]:['KASTOR besiegen oder Magnet einschalten',pu('magnet')?.x||1718,1164,3];
  if(!d.strom)return pl.y<24&&Math.hypot(pl.x-1264,pl.z-800)<45?['Zuteilung · Verteiler im Süden',1263,814,4]:['Treppe nördlich des Bahnhofs',1266,760,4];
  return ['Archiv · über den Steg bei Eden',243,640,5];
}
function vsReset(){
  vsSignal();
  vsBotAus();VS07.karte=false;VS07.zeit=0;
  if(VS07.fenster)VS07.fenster.hidden=true;
}
function vsStep(dt){
  const v=VS07,el=v.fenster;if(!el||(v.zeit-=dt)>0)return;v.zeit=.24;
  if(KRYO.in||!HABE.wach&&mission===0||KAM.an||DLG){el.hidden=true;return}
  const d=HABE.vesper||{},dist=(x,z)=>Math.hypot(x-pl.x,z-pl.z);
  if(v.bot&&v.bot.hp<=0){vsD().sieg=true;vsBotAus();merke()}
  if(v.bot&&MAGNET.an)vsBotAus();
  if(dist(1637,1100)<130)vsWache();
  if(dist(1266,800)<56&&pl.y<25){
    if(d.strom&&d.strom!=='schlaf')klang('vsPumpe','l_pumpe',1255,14,798,.38,.84,{bus:TA,ref:24});
    klang('vsTropf','west_tropf',1271,14,798,.4,.83,{bus:TA,ref:21});
  }
  if(dist(1637,1100)<95)klang('vsRing','l_turbine',1637,52,1097,d.kern?.06:.43,.83,{bus:TA,ref:42});
  if(dist(1261,1516)<70)klang('vsClub','l_brumm',1258,26,1511,.32,1.3,{bus:TA,ref:24});
  if(dist(243,634)<38&&d.ende!=='aus')klang('vsKern','west_server',243,29,629,.5,.75,{bus:TA,ref:18});
  const [name,x,z,i]=vsZiel(d);
  el.hidden=!v.karte&&(d.ende||!d.start&&!HABE.eden?.ende&&dist(1270,1510)>130);
  if(el.hidden)return;
  const dir=['N','NO','O','SO','S','SW','W','NW'][(Math.round(Math.atan2(x-pl.x,pl.z-z)*4/Math.PI)+8)%8];
  el.style.borderColor=vsFarb[i];
  const zeilen=vsTitel.map((n,j)=>(j<i||d.ende?'✓ ':j===i?'→ ':'    ')+n+'   '+vsOrt[j].join(' / '));
  el.textContent='VESPER    /    '+(d.ende?'ARCHIV GESCHLOSSEN':vsTitel[i].toUpperCase())+'\n'+(d.ende?({namen:'Namen zurückgegeben',verkauf:'Archiv verkauft',aus:'Verbindung getrennt'})[d.ende]:name+'\n'+dir+'   ·   '+Math.round(dist(x,z))+' Voxel')+'\n'+(v.karte?'\n'+zeilen.join('\n')+'\n\nF8   Schließen':'F8   Regionen');
}
document.addEventListener('keydown',e=>{
  if(e.code==='F8'&&running&&!e.repeat&&!DLG&&!KRYO.in){e.preventDefault();VS07.karte=!VS07.karte;VS07.zeit=0}
});
function vsBild(){
  const d=HABE.vesper||{},t=performance.now()*.001;
  const nah=(x,z,r)=>Math.hypot(cx0-x,cz0-z)<r;
  if(nah(1271,1506,125)){
    for(let i=0;i<5;i++){
      const c=i%2?[.07,.75,.9]:[.97,.09,.43];
      cube(1274,34,1496+i*4,11.8,.12,.15,QT,c,.52+.43*Math.sin(t*2+i));
      kugel(1270+i*2,36.7,1518,.8,1,.8,QT,c,1);
    }
    for(let i=0;i<3;i++){
      const ok=d.code||[0,2,1].indexOf(i)<(d.spiegel||0);
      cube(1255.5+i*5,23,1489.09,2.7,.16,.12,QT,ok?[.23,.99,.67]:[.96,.28,.48],.8);
    }
  }
  if(nah(1100,1550,145)){
    const a=d.kurs==='still'||V[idx(1100,26,1542)]!==NEON?0:t*.9;
    for(const k of [-1,1])cube(1101+3*k*Math.cos(a),49,1541-3*k*Math.sin(a),6,.46,1.3,qy(a),[.79,.74,.57]);
  }
  if(nah(1786,772,120)){
    for(let j=0;j<20;j++){
      const a=j*2.4+t*.16,h=35+1.6*Math.sin(a*3);
      kugel(1786+Math.cos(a)*17,h,772+Math.sin(a)*17,.24,.24,.24,QT,[1,.61,.18],1.15);
    }
  }
  if(nah(1637,1100,230)){
    for(let j=0;j<24;j++){
      const a=j*Math.PI/12+(d.kern?0:t*.45);
      cube(1637.5+11.7*Math.cos(a),52.5+11.7*Math.sin(a),1099.5,2.6,.64,1,qz(a+1.57),MAGNET.an?[.08,.7,1]:[1,.39,.09],d.kern?.04:.9);
    }
  }
  if(nah(243,634,42)&&cy0<42&&d.ende!=='aus'){
    for(let i=0;i<30;i++){
      const a=i*2.39+t*.32,h=22+(i*1.911+t*.57)%10;
      cube(243.5+5*Math.sin(a),h,635+4*Math.cos(a),.12,.62,.12,QT,d.ende==='namen'?[.24,.98,.85]:[.86,.28,.96],.78);
    }
  }
  if(nah(1264,800,55)&&cy0<28){
    for(let j=0;j<12;j++){
      const x=1248+(j%6)*5.8,h=j<6?12.5:18;
      cube(x,h,818.5,4.7,5.2,1,QT,[.11,.22,.21]);
      cube(x,h+1.5,817.85,3.8,.23,.12,QT,[.27,.92,.72],d.strom&&d.strom!=='wasser'?1:.08);

    }
  }
}
function vsSignal(){
  const aus=HABE.vesper?.ende==='aus';
  for(let i=0;i<7;i++){
    const z=645-i;
    for(let y=16+i*19;y<=24+i*19;y++){
      const n=idx(243,y,z);
      if(V[n]===(aus?NEON:DGLASS)){V[n]=aus?DGLASS:NEON;markBox(243,y,z,243,y,z)}
    }
  }
}
function vsGlasbild(i,g,w,h){
  const d=HABE.vesper||{},ok=d.code||[0,2,1].indexOf(i)<(d.spiegel||0);
  const c=ok?'#69ffcd':'#ed89b8',t=performance.now()/1000;
  g.save();g.scale(w/180,h/380);
  const grad=g.createLinearGradient(0,0,180,380);grad.addColorStop(0,'#1c344b');grad.addColorStop(1,'#090e18');g.fillStyle=grad;g.fillRect(0,0,180,380);
  g.fillStyle=c;g.font='bold 16px Consolas';g.fillText('ECHO // 0'+(i+1),14,28);
  if(i<2){
    for(let j=0;j<2-i;j++){
      const x=j?122:67,y=j?186:109,r=j?17:31;
      g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
      g.beginPath();g.ellipse(x,y+3.45*r,1.51*r,2.25*r,0,0,Math.PI*2);g.fill();
    }
  }else for(let j=0;j<32;j++)g.fillRect(10+j*5,78,1+(j*j%3),115);
  g.fillStyle='#111e30';for(let j=0;j<55;j++)g.fillRect(0,42+j*5,180,1);
  g.fillStyle=c;g.fillRect(0,42+(t*56)%251,180,2);g.font='bold 40px Consolas';g.fillText(ok?['7','4','1'][i]:'?',77,354);
  g.restore();
}
