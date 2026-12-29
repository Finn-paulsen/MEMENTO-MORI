'use strict';
// Eden Valley · Ein Platz im Flieger. Alle Koordinaten in Voxeln.
const EDEN_TEXT={
 hirte:{
  a:'Ich habe sechs Familien durch den Winter gebracht. Eine davon hat mir dafür ihren schlimmsten Tag verkauft. Würdest du ihr den wirklich zurückgeben?',
  preis:'Die Direktion zahlt in Insulin. Für jede Erinnerung eine Ampulle. Frag Nela, wie viele Kinder heute noch leben.',
  deal:'Gib mir die Liste aus dem Funkhaus. Ich lasse die Patienten hier. Die Aufnahmen gehen mit Flug zwei null sieben.',
  fertig:'Du hast die Namen gebracht. Heute Nacht schläft das Tal. Morgen musst du mit dem Rest leben.',
  weg:'Die Menschen sollten ihren Schmerz selbst behalten dürfen, sagst du. Dann bleib auch hier, wenn sie aufwachen.',
  alarm:'Sie haben mein Tal umstellt. Gib mir ein Zeichen, dann rufe ich die Männer zurück. Die Liste kostet es dich.'
 },
 nela:{
  a:'Mein Vater sitzt jeden Morgen am Frühstückstisch. Er deckt für drei. Wenn ich ihn frage, wer fehlt, bricht er in Tränen aus.',
  start:'Am Ufer steht ein Grab mit deinem Namen. Unter der Platte liegt ein Abholschein. Bring ihn zum Funkhaus. Dann kennst du den Preis für unseren Frieden.',
  hinweis:'Der Hirte will die Liste, der Sender kann sie veröffentlichen. Oder du gehst selbst zum Flughafen und streichst die Namen im Cockpit.',
  ende:'An der Tür hängt jetzt ein Zettel mit allen Namen. Mein Vater liest ihn jeden Morgen.',
  handel:'Zwölf Mark für einen Verband. Für die Hälfte, wenn du uns den Transport erspart hast.',
  arm:'Komm wieder, wenn du das Geld hast. Die Krankenstation im Westflügel hilft dir vielleicht auch so.'
 }
};

const ED={heat:0,t:0,ruhe:0,zeit:0,gerufen:0,helfer:[],relais:[],ort:null};
const edenD=()=>HABE.eden||(HABE.eden={});
const edenHier=()=>!KRYO.in&&(HABE.wach||mission>0)&&pl.y>20&&Math.hypot(pl.x-305,pl.z-746)<138;
const edenNetz=()=>ED.relais.every(i=>V[i]===NEONB)&&!HABE.eden?.still;
function edenBau(){
  const schild=(x,y,z,t,w=13)=>tafel(x,y,z,'s',w,2,t,{bg:'#112622',fg:'#ffe4a0',weit:105,px:42,e:.56});
  // Die Bauten stehen auf dem flachen Ufer nördlich des Hofs.
  for(const [x,z,name,material] of [[273,739,'EDEN   /   KLINIK',WHITE],[333,741,'HAUS DER RUHE',PLANK]]){
    box(x-11,27,z-9,x+11,49,z+12,0);
    box(x-10,24,z-8,x+10,26,z+9,BRICK);
    box(x-10,27,z-8,x+10,38,z+7,material);
    box(x-9,27,z-7,x+9,37,z+6,0);
    box(x-3,27,z+7,x+3,35,z+7,0);
    for(const a of [-1,1]){
      box(x+a*7-2,30,z+7,x+a*7+2,34,z+7,GLASS);
      box(x+a*10,30,z-3,x+a*10,34,z+3,GLASS);
      box(x+a*7-1,27,z-6,x+a*7+1,28,z+1,WOOD);
      box(x+a*7-1,29,z-6,x+a*7+1,29,z+1,x===273?WHITE:STRAW);
      box(x+a*8,27,z+10,x+a*8,36,z+10,WOOD);
    }
    for(let i=0;i<6;i++)box(x-11+i*2,39+i,z-9,x+11-i*2,39+i,z+9,ROOF);
    box(x-10,36,z+8,x+10,36,z+11,ROST);
    box(x-2,37,z-2,x+2,37,z,NEONB);
    schild(x+.5,38,z+8.07,name,17);
    schild(x+.5,32.8,z-6.95,x===273?'BLUTGRUPPE  /  07-A':'VERGESSEN IST GNADE',12);
  }
  // Markt unter einer gestreiften Plane
  box(291,27,726,310,48,744,0);box(291,24,726,310,26,744,PLANK);
  for(const x of [292,309])for(const z of [728,741])box(x,27,z,x,37,z,WOOD);
  for(let i=0;i<10;i++)box(291+i*2,37,727,292+i*2,37,742,i%2?GELB:RUSSB);
  box(293,27,732,307,29,734,WOOD);box(294,30,732,297,31,733,CRATE);
  box(292,34,742,309,36,742,WOOD);schild(301,36,743.05,'TAUSCHMARKT  ·  EDEN',17);
  const p=(id,l,x,y,z,f)=>pult('knopf','eden_'+id,l,x,y,z,'s',{schild:{},f});
  p('markt','Brot und Verband kaufen',303,28.8,735.25,edenKauf);
  p('termin','Klinik · Termin abrufen',273,30.7,732.28,edenTermin);
  tafel(273,35.6,732.1,'s',13,1.8,(g,w,h)=>{
    const d=HABE.eden||{};
    g.fillStyle='#061d20';g.fillRect(0,0,w,h);g.fillStyle='#baf9c8';g.font='bold '+Math.floor(h*.55)+'px Consolas';
    g.fillText(d.akte?'07-A  /  ENTLASSEN':d.termin===undefined?'BITTE WARTEN':d.termin>0?'07-A  /  '+Math.ceil(d.termin)+' S':'07-A  /  AUFRUF',w*.04,h*.69,w*.92)
  },{weit:33,e:.8,neu:900,px:40});
  // Grab und Sender bestehen aus echten Weltvoxeln.
  box(280,27,711,287,42,718,0);box(281,22,711,286,26,718,ROCK);
  box(281,27,712,286,33,712,DUNKEL);box(282,27,713,285,27,717,CONC);
  schild(284,32,713.06,'WRAITH',5.7);
  p('grab','Lose Grabplatte untersuchen',284,30,713.3,edenGrab);
  box(311,27,709,326,56,721,0);box(311,22,709,326,26,721,CONC);
  box(313,27,712,323,34,714,DUNKEL);box(315,35,712,315,53,712,STEEL);
  for(let j=0;j<4;j++)box(312,41+j*3,712,318,41+j*3,712,METAL);
  box(315,54,712,315,54,712,NEON);
  ED.relais=[];
  for(const y of [29,31,33]){box(322,y,715,322,y,715,NEONB);ED.relais.push(idx(322,y,715))}
  schild(317,33.2,715.05,'TALFUNK  /  207',8);
  p('sender','Frachtliste / Sendekanal',316,31,715.28,edenSender);
  p('strom','Relais trennen oder reparieren',320,31,715.28,edenStrom);
  // Schwarzer Resonator auf dem Seegrund. Der rote Spalt weist zum Hof.
  for(let j=0;j<7;j++){
    const r=10-j;
    box(243-r,6+j*19,634-r,243+r,24+j*19,634+r,DUNKEL);
    box(243-r,23+j*19,634-r,243+r,23+j*19,634+r,RUSSB);
    box(243,16+j*19,635+r,243,24+j*19,635+r,NEON);
  }
  box(242,139,633,244,149,635,STEEL);box(243,150,634,243,150,634,NEON);
}
function edenNotiz(k,t){merk(k,t);merke();say(t,6)}
function edenTermin(){
  const d=edenD();
  if(d.akte)return say('Patient 07-A · entlassen. Die Akte liegt im Notizbuch.',3);
  if(d.termin===undefined){
    d.termin=720;return edenNotiz('Bitte warten','Der Arzt starb vor 91 Jahren. Dein Termin ist in zwölf Minuten. Der Automat zählt weiter, während du unterwegs bist.');
  }
  if(d.termin>0)return say('Noch '+Math.ceil(d.termin)+' Sekunden. Der Automat hält deinen Platz frei.',3);
  d.akte=true;pl.hp=100;
  edenNotiz('Patient 07-A','Entlassung: heute. Todeszeit: morgen, 06:12. Unterzeichnet vom Obelisken. Die Behandlung heilt deine Verletzungen.');
}
function edenGrab(){
  const d=edenD();d.start=d.grab=true;
  const aus=HABE.tief?.ende;
  edenNotiz('Ein Platz im Flieger','07-A · Flug 207. '+(aus==='insel'?'ECHO verweigert den Schreibzugriff.':aus==='aus'?'Der Westkern ist tot. Wer hat gestern unterschrieben?':'Abholung vom Obelisken bestätigt.')+' Der Beleg passt zum Talfunk östlich vom Grab.');
}
function edenKauf(){
  const d=edenD(),preis=d.ende==='flug'?6:12;
  if(pl.hp>=100)return say('Du bist unverletzt. Verband und Brot kosten '+preis+' Mark.',3);
  if(GELD.n<preis)return say('Dir fehlen '+(preis-GELD.n)+' Mark.',3);
  GELD.n-=preis;pl.hp=Math.min(100,pl.hp+40);merke();ton('leder');say('Brot und Verband · '+preis+' Mark',3)
}
function edenStrom(){
  const d=edenD();
  if(!ED.relais.every(i=>V[i]===NEONB)){
    if(!V[idx(322,30,714)])return say('Der Schaltschrank ist zerstört.',3);
    for(const i of ED.relais)V[i]=NEONB;
    markBox(322,29,715,322,33,715);d.still=false;
  }else d.still=!d.still;
  ton('relais');merke();say(d.still?'Funk getrennt. Keine neuen Einsatzbefehle.':'Funkverbund aktiv.',4)
}
function edenSender(){
  const d=edenD();if(d.ende)return say('Flug 207 · Fall abgeschlossen.',3);
  if(!d.grab)return say('Beleg fehlt. Suche das Grab westlich des Masts.',4);
  if(!thTalfunk())return;
  if(!d.liste){d.liste=true;d.flug=false;return edenNotiz('Flug 207','Sechs Namen. Sechs Ampullen. Sende die Liste, übergib sie dem Hirten oder streiche sie im Cockpit am Flughafen Thorn.')}
  if(!edenNetz())return say('Der Sender ist offline. Prüfe das Relais rechts.',4);
  if(!d.warn){d.warn=true;return say('Noch einmal drücken veröffentlicht alle Namen. Die Direktion wird dich suchen.',5)}
  edenEnde('funk');
}
function edenEnde(w){
  const d=edenD();if(!d.liste||d.ende)return;
  d.ende=w;
  if(w==='funk')edenAlarm(2);
  else if(w==='hirte'){GELD.n+=45;edenRuhe()}
  else{GELD.n+=20;edenRuhe()}
  edenNotiz('Eden Valley',({funk:'Die Liste läuft über alle Empfänger. Nela kennt jetzt den Namen ihres Bruders.',hirte:'Der Hirte verkauft die Aufnahmen. Die Klinik erhält Insulin. Dein Anteil beträgt 45 Mark.',flug:'Sechs Plätze gestrichen. Die Familien bleiben. Nela halbiert die Preise am Markt. 20 Mark Kurierlohn.'})[w]);
}
function edenInit(){
  const d=edenD,geh=['Gehen',null],fertig=()=>!!d().ende;
  mensch('hirte','Silvan · der Hirte',333,27.05,741,[.15,.18,.17],[.66,.53,.27],{fest:true,modell:'vp_hirte'});
  mensch('nela','Nela · Klinik',273,27.05,740,[.23,.42,.4],[.88,.8,.63],{fest:true,modell:'vp_nela'});
  const h=EDEN_TEXT.hirte,n=EDEN_TEXT.nela;
  D_.hirte={s:()=>fertig()?d().ende==='hirte'?'fertig':'weg':ED.heat>=6?'alarm':'a',n:{
    a:{t:h.a,o:[['Was zahlt die Direktion?','preis'],['Ich habe die Liste.','deal',null,()=>d().liste],geh]},
    preis:{t:h.preis,o:[['Ich suche den Beleg.',null,()=>{d().start=true;merke()}],geh]},
    deal:{t:h.deal,o:[['Liste verkaufen · 45 Mark',null,()=>edenEnde('hirte')],geh]},
    alarm:{t:h.alarm,o:[['Liste übergeben',null,()=>edenEnde('hirte'),()=>d().liste],geh]},
    fertig:{t:h.fertig,o:[geh]},weg:{t:h.weg,o:[geh]}}};
  D_.nela={s:()=>d().ende==='funk'?'ende':d().liste&&!fertig()?'hinweis':'a',n:{
    a:{t:n.a,o:[['Wen vermisst er?','start',null,()=>!fertig()],['Hast du Verbände?','handel'],geh]},
    start:{t:n.start,f:()=>{d().start=true;merke()},o:[geh]},
    hinweis:{t:n.hinweis,o:[['Zum Flieger · Route markieren',null,()=>{d().flug=true;merke()}],geh]},
    handel:{t:n.handel,o:[['Kaufen',null,edenKauf],geh]},ende:{t:n.ende,o:[['Handeln','handel'],geh]}}};
  const c=pu('kabine');
  if(c)pult('knopf','eden_bord','Flug 207 · Passagierliste',c.x+4.5,c.y+1.35,c.z+6,'s',{
    c:[.98,.65,.14],schild:{},f:()=>{
      if(!gfBord(pl))return say('Nur vom Cockpit aus bedienbar.',3);
      if(fertig())return say('Flug 207 · Liste geschlossen.',3);
      if(!d().liste)return say('Sechs Buchungen ohne Namen. Der Beleg liegt bei Eden Valley, nördlich vom Hof.',5);
      if(!d().freigabe){d().freigabe=true;merke();return say('Noch einmal drücken streicht alle sechs Buchungen.',5)}
      edenEnde('flug')
    }
  });
  const e=document.createElement('div');e.id='edenInfo';e.style.cssText='position:absolute;left:32px;top:160px;background:#101b1de8;color:#ffe4a0;border-left:3px solid #efa343;padding:8px 13px;font:600 14px/1.5 Bahnschrift,sans-serif;white-space:pre-line;pointer-events:none';e.hidden=true;$('#hud').append(e);ED.ort=e;
}

const ED_STUFE=['Ruhe','Streife','Kontrollposten','Suchdrohne','Einsatzgruppe','Schwere Drohne','Ultimatum'];
function edenRuhe(){
  for(let i=foes.length-1;i>=0;i--)if(foes[i].eden)foes.splice(i,1);
  Object.assign(ED,{frist:0,heat:0,gerufen:0,ruhe:0,zeit:0,helfer:[],cool:0});
  if(ED.ort)ED.ort.hidden=true;
}
function edenAlarm(n){
  if(!edenHier())return;
  ED.heat=Math.min(6,ED.heat+n);ED.ruhe=0;
}
function edenZeuge(e,art){
  if(!edenHier()||ED.cool>0||['feuer','sturz'].includes(art))return;
  if(!e.eden&&!e.ziv&&e.k!=='saw')return;
  const sieht=foes.some(f=>{
    if(f.hp<=0||f.eis||f.auf||Math.hypot(f.x-pl.x,f.z-pl.z)>88)return false;
    const a=pl.x-f.x,b=pl.eye-f.y-6,c=pl.z-f.z,l=Math.hypot(a,b,c);
    return l>1&&!ray(f.x,f.y+6,f.z,a/l,b/l,c/l,l-.5)
  });
  if(sieht){ED.cool=1.6;edenAlarm(e.ziv?2:1)}
}
function edenRuf(n){
  const ziel=[pl.x,pl.y,pl.z];
  const posten=(x,z,hp)=>{const e=neuerFoe('eden',x,z,14,{eden:true,hp,alert:13,lk:ziel.slice(),mut:90});ED.helfer.push(e)};
  if(n===1)posten(312,720,75);
  if(n===2){posten(267,757,90);posten(341,768,90)}
  if(n===3||n===5){
    const e=drohneNeu(n===3?'leicht':'schwer',319,715);
    Object.assign(e,{eden:true,k:'eden',alert:13,lk:ziel});ED.helfer.push(e)
  }
  if(n===4){posten(291,724,150);posten(330,723,150)}
  if(n===6){
    if(NPC.hirte?.hp>0&&!edenD().ende&&edenD().liste){
      for(const e of ED.helfer){e.alert=0;e.see=false}
      ED.frist=18;funk('Der Hirte bietet eine Waffenruhe. Übergib die Liste im Haus der Ruhe.',6)
    }else posten(317,720,165)
  }
  ED.gerufen=n;ton('hupe',315,40,712,{v:.45,ref:60});
}
function edenZiel(d){
  if(!d.start&&!d.grab&&NPC.nela?.hp>0)return ['Nela · Eden',NPC.nela.x,NPC.nela.z];
  if(!d.grab)return ['Grab am Ufer',284,714];
  if(!d.liste)return ['Beleg am Talfunk lesen',316,716];
  if(d.flug||NPC.nela?.hp<=0&&d.liste){
    const c=pu('eden_bord');
    if(c&&!c.weg)return [gfBord(pl)?'Cockpit · Passagierliste':'Flug 207 · Flughafen Thorn',c.x,c.z];
  }
  return ED.frist>0?['Waffenruhe · Hirte',333,741]:['Liste senden · Hirte oder Nela fragen',316,716];
}
function edenStep(dt){
  if(HABE.eden?.termin>0){
    HABE.eden.termin=Math.max(0,HABE.eden.termin-dt);
    if(!HABE.eden.termin){merke();say('Eden · Patient 07-A bitte zur Anmeldung.',5)}
  }
  if(!ED.ort||(ED.t-=dt)>0)return;
  ED.t=.35;
  const hier=edenHier(),d=HABE.eden||{};
  if(!hier&&ED.heat&&Math.hypot(pl.x-305,pl.z-746)>220)edenRuhe();
  if(!hier&&!ED.heat&&!(d.flug&&!d.ende)){ED.ort.hidden=true;return}
  ED.cool=Math.max(0,(ED.cool||0)-.35);
  ED.frist=Math.max(0,(ED.frist||0)-.35);
  const netz=edenNetz(),sicht=hier&&ED.helfer.some(e=>e.hp>0&&e.see&&e.alert>0);
  if(ED.heat){
    ED.ruhe=sicht?0:ED.ruhe+.35;
    if(ED.ruhe>12){ED.heat--;ED.ruhe=4;if(!ED.heat)edenRuhe()}
    if(sicht&&netz&&ED.heat<6&&(ED.zeit+=.35)>15){ED.zeit=0;edenAlarm(1)}
    if(hier&&ED.gerufen<ED.heat&&(netz||!ED.gerufen))edenRuf(ED.gerufen+1);
  }
  if(hier){
    const nela=NPC.nela;
    if(nela&&nela.hp>0){const markt=moodTo==='tag'||moodTo==='gold';nela.hx=markt?300:273;nela.hz=markt?738:740}
    if(nela&&nela.hp>0&&!nela.alert&&!DLG&&Math.hypot(nela.x-nela.hx,nela.z-nela.hz)>4){
      const inHaus=nela.x<284&&nela.z<750;
      const heim=nela.hx===273;
      if(!heim&&(inHaus||nela.x<285&&nela.z<750)){nela.hx=273;nela.hz=753}
      else if(heim&&!inHaus&&nela.x>275){nela.hx=273;nela.hz=753}
    }
    if(netz)klang('edenRadio','l_brumm',316,32,715,.21,.76,{ref:15,bus:TA});
    if(!d.signal&&pl.z<726&&pl.x<300){
      edenD().signal=true;merke();ton('energie',243,50,634,{v:.78,r:.54,ref:120});
      merk('Der Obelisk','Das rote Licht setzt für sieben Schläge aus. Dann antwortet der Sender am Grab.');
      say('Sieben Schläge aus dem schwarzen Turm. Auf dem Grabstein steht dein Name.',6);
    }
  }
  const [name,x,z]=edenZiel(d),dx=x-pl.x,dz=z-pl.z;
  const richtung=['N','NO','O','SO','S','SW','W','NW'][(Math.round(Math.atan2(dx,-dz)*4/Math.PI)+8)%8];
  const stufe=ED.heat?'   /   '+ED.heat+' · '+ED_STUFE[ED.heat]:'';
  ED.ort.hidden=true; // Das Ziel steht jetzt oben links, siehe ozWahl
  ED.ort.textContent='EDEN VALLEY   /   '+(netz?'207':'FUNK AUS')+stufe+'\n'+(d.ende?'Fahndung · Sichtkontakt lösen':name+'   '+richtung+' · '+Math.round(Math.hypot(dx,dz))+' Voxel');
}
function edenBild(){
  if(HABE.vesper?.ende!=='aus'&&Math.hypot(cx0-243,cz0-634)<480){
    const t=performance.now()*.001%10;
    for(let i=0;i<7;i++){const m=V[idx(243,i?24+i*19:33,645-i)];if(m===NEON||m===NEONB)
      cube(243.5,i?20.5+i*19:33,646.05-i,.85,i?8.9:4,.12,QT,m===NEON?[1,.12,.04]:[.15,.7,1],.12+Math.max(0,1-Math.abs(t-i*.87)*3)*2.5)}
  }
  if(Math.hypot(cx0-302,cz0-740)>155)return;
  const t=performance.now()/1000;
  for(let j=0;j<7;j++){
    const c=[.7,.37,.11],u=297+j*1.35;
    kugel(u,30.36,734,.8,.68,.8,QT,c);
    cube(u,30.76,734,.1,.24,.1,QT,[.25,.36,.15]);
  }
  for(const x of [273,333]){
    for(const a of [-1,1]){
      cube(x+a*8,34,750,.42,.8,.42,QT,[1,.6,.23],.82);
      cube(x+a*4.5,31,735,.2,7,.2,QT,[.24,.23,.19]);
    }
  }
  if(edenNetz()&&V[idx(315,54,712)])kugel(315.5,55,712.5,1.3,1.3,1.3,QT,[1,.12,.02],1+Math.sin(t*3));
}
