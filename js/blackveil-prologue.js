'use strict';
/* MEMENTO MORI - Prolog 00-15 Min.
   Dieser Inhalt ersetzt den bisherigen Kryo-Inhalt fuer die aktuelle MEMENTO-MORI-Kopie.
*/
// Der Stand liegt in HABE und wird deshalb mit dem Spielstand gesichert und bei "Neues Spiel" gelöscht
const BV={open:false,teil:{},sel:1,k12:null,state:{
  get capsule12(){return HABE.bv_capsule12||null},set capsule12(v){HABE.bv_capsule12=v},
  get terminal(){return !!HABE.bv_term},set terminal(v){HABE.bv_term=v}}};

const BV_KAPS=[
  [1,'07-A / WRAITH','SUBJECT 07-A','Ungeklärt',true],
  [2,'MARA VALE','WACHPERSONAL','STASIS: STABIL'],
  [3,'DR. LIN','MEDIZIN','STASIS: STABIL'],
  [4,'KODEX-04','WARTUNG','STASIS: UNBESTÄTIGT'],
  [5,'NOMAD-11','UNKNOWN','STASIS: STABIL'],
  [6,'ASH-22','MINING','STASIS: STABIL'],
  [7,'SABLE','SECURITY','STATUS: FEHLT'],
  [8,'KALDER','R&D','STASIS: STABIL'],
  [9,'J. ERWIN','RESEARCH','OFFIZIELL 2081: TOD / MEDIA 2142: VORHANDEN'],
  [10,'UNKNOWN-10','UNKNOWN','STASIS: UNLESBAR'],
  [11,'NEXUS-11','RESEARCH','STASIS: STABIL'],
  [12,'POTENTIAL COMPANION','UNKNOWN','K12 / RETTUNG KRITISCH'],
  [13,'WALKER','SECURITY','STASIS: STABIL'],
  [14,'Y. OKADA','MEDIZIN','STASIS: STABIL'],
  [15,'ORPHEUS-15','AI RESEARCH','STATUS: TEILWEISE GELÖSCHT'],
  [16,'UNKNOWN-16','UNKNOWN','STASIS: STABIL'],
  [17,'I. RANE','MILITARY','STASIS: STABIL'],
  [18,'ATLAS-18','MILITARY','STASIS: STABIL'],
  [19,'ECHO-19','PERSONALITY','STATUS: FRAGMENTIEREND'],
  [20,'GENESIS-20','BIOTECH','STASIS: STABIL'],
  [21,'OMEGA-21','OMEGA-00','ZUGRIFF VERWEIGERT'],
  [22,'WARD-22','RESEARCH','STASIS: STABIL'],
  [23,'HOLLOW-23','UNKNOWN','STASIS: STABIL'],
  [24,'NIGHT-24','UNKNOWN','STATUS: VERSCHLUSS']
];

/* Kryoanlage 07, Maße relativ zu KX/KZ. Alles muss westlich des Stollenbunkers bleiben (x < 20), dort liegen Treppe und Förderkorb.
   Silent Ward  x -83..-16  Kapsel 1 am Westende, 2 bis 8 im Norden, 9 bis 16 im Süden, Terminal im Norden bei x=-20
   Vorraum      x -13..19   Türen zu Ostnische, Generatorraum und Sicherheitsraum, TITAN-Gate im Osten
   Ostnische    x -26..-3   z 17..51   Kapseln 17 bis 24
   Generator    x 0..17     z 17..51   hinter einer Wartungstür mit Code, Aggregat und Schaltschrank
   Sicherheit   x 0..17     z -34..-17 Spind mit Sicherung und Hammer
   Ablauf: Terminal -> Akte 04 (Code) -> Sicherheitsraum (Sicherung) -> Generatorraum -> TITAN-Gate -> Förderkorb */
const BV_TX=-20,BV_RAUM={nische:[-26,17,-3,51],generator:[0,17,17,51],sicher:[0,-34,17,-17]},
  // Durchgänge: x0, z0, x1, z1
  BV_TUER=[[-12,15,-7,16],[6,15,11,16],[6,-16,11,-15]];
function bvPositions(n){
  if(n===1)return [KWEST+3,KZ,'e'];
  if(n<=8)return [KX-76+(n-2)*8,KZ-11,'s'];
  if(n<=16)return [KX-76+(n-9)*8,KZ+11,'n'];
  return n<=20?[KX-23,KZ+24+(n-17)*8,'e']:[KX-6,KZ+24+(n-21)*8,'w'];
}
// Im Vorraum bleiben die Wände für Türen frei
const bvFrei=i=>i>-16;

const BV_KLEID={WACHPERSONAL:[.13,.15,.17],SECURITY:[.13,.15,.17],MEDIZIN:[.74,.77,.76],WARTUNG:[.50,.33,.10],MINING:[.42,.30,.16],MILITARY:[.20,.23,.15]};
KAPS.splice(0,KAPS.length);
for(const[k,name,group,status]of BV_KAPS){
  const [x,z,s]=bvPositions(k),v=BV_KLEID[group]||[.30,.34,.38];
  KAPS.push(kapNeu(k,x,z,s,{
    // Ohne id bleibt die Kapsel sichtbar leer: die eigene, die fehlende 07 und die gesperrte 21
    id:k===1||k===7||k===21?undefined:k===12?'bv_k12':'bv_'+k,
    name,bvStatus:status,leer:k===7,
    ves:k===12?[.56,.64,.68]:v,coat:v.map(c=>c*.55)
  }));
}
BV.k12=KAPS.find(k=>k.n===12);
const bvSuche=()=>!BV.state.terminal||!BV.state.capsule12;
const bvZiel=()=>BV.state.terminal?{x:BV.k12.x+4,y:KY+5,z:BV.k12.z+PN[BV.k12.s][2]*3}:{x:KX+BV_TX,y:KY+5,z:KZ-9};

function bvDeko(){
  const Y=KY;
  // Silent Ward: Wartungswagen, lose Werkzeugkiste und Kabelkanäle.
  box(KX-68,Y,KZ+8,KX-63,Y+2,KZ+11,DUNKEL);
  box(KX-67,Y+3,KZ+8,KX-64,Y+3,KZ+11,STEEL);
  box(KX-66,Y+4,KZ+9,KX-65,Y+4,KZ+10,GELB);
  for(const z of[KZ+8,KZ+11])box(KX-68,Y,z,KX-63,Y,z+1,WOOD);
  for(const x of[KX-72,KX-70,KX-68])box(x,Y+1,KZ+13,x,Y+7,KZ+13,RUSSB);
  // Vorraum: Kabelkanäle und ein abgedeckter Sicherungskasten.
  box(KX-11,Y+1,KZ-12,KX-9,Y+2,KZ-10,STEEL);
  box(KX-10,Y+3,KZ-12,KX-10,Y+7,KZ-10,RUSSB);
  box(KX-10,Y+4,KZ-12,KX-10,Y+5,KZ-10,NEONB);
  for(const z of[KZ-11,KZ-7,KZ-3])box(KX-12,Y+8,z,KX+18,Y+8,z,STEEL);
  // Generatorraum: offener Teilewagen und Rohre bleiben außerhalb der Laufwege.
  box(KX+14,Y,KZ+24,KX+17,Y+2,KZ+27,DUNKEL);
  box(KX+14,Y+3,KZ+24,KX+17,Y+3,KZ+27,STEEL);
  box(KX+15,Y+4,KZ+25,KX+16,Y+4,KZ+26,GELB);
  box(KX+14,Y+1,KZ+24,KX+14,Y+8,KZ+24,RUSSB);
  box(KX+17,Y+1,KZ+24,KX+17,Y+8,KZ+24,RUSSB);
  // Sicherheitsraum: abgenutzte Sitzfläche, Aktenstapel und Warnlampe.
  box(KX+10,Y,KZ-30,KX+13,Y+1,KZ-27,WOOD);
  box(KX+11,Y+2,KZ-29,KX+12,Y+2,KZ-28,PULTG);
  box(KX+11,Y+3,KZ-29,KX+12,Y+3,KZ-28,NEONB);
  for(let i=0;i<4;i++)box(KX+14,Y+i*.08,KZ-24-i*.2,KX+16,Y+.06+i*.08,KZ-23-i*.2,i%2?PULTG:CONC);
}

/* --------------------------------------------------- ASCENSION-Terminal
   Links ein Plan der Anlage mit allen Kapseln an ihrem echten Platz, rechts die Akte. Klick oder Pfeiltasten wählen, E schließt */
const BV_AKTE={
  1:['Freigabe zum Wecken: nur durch THE SEVEN, einstimmig.','Eingelagert 2079. Das Feld „Name“ wurde nachträglich geleert.'],
  2:['Hat die letzte Schicht gefahren und sich danach selbst eingelagert.'],
  3:['Letzter Eintrag: „07-A träumt. Das dürfte er nicht.“'],
  4:['Letzte Wartung am Notstromaggregat N-07, 2081. Hauptsicherung vermutlich durchgebrannt, Ersatz und Werkzeug im Spind im Sicherheitsraum.','Vermerk: „Code am Generatorraum bleibt <mark>2079</mark>. Das Jahr, in dem 07-A kam. Merkt sich jeder.“'],
  5:['Keine Herkunft hinterlegt.'],6:['Bergmann. Stollen drei wurde nach seinem Trupp benannt.'],
  7:['Kapsel leer. Kein Öffnungsprotokoll. Laut System fehlt niemand.','Zuständig für die Wacheinheiten. Dienstausweis nicht zurückgegeben.'],8:['Zugriff auf Forschungsnotizen gesperrt.'],
  9:['Anomalie: Das Protokoll sagt Tod 2081. Der lokale Medienindex enthält eine Aufnahme aus 2142.'],
  10:['Sensoren antworten nicht. Gewicht in der Kapsel: vorhanden.'],11:['Letzte Abfrage der Akte: heute.'],
  12:['Risiko unbestimmt. Energie unzureichend. Medizinische Freigabe verweigert.'],
  13:['Wachdienst, Saal A.'],14:['Hat Kapsel 12 zuletzt untersucht.'],15:['Teile der Persönlichkeit wurden gelöscht. Von innen.'],16:['Keine Angaben.'],
  17:['Militärische Freigabe erforderlich.'],18:['Militärische Freigabe erforderlich.'],19:['Antwortet auf Fragen, bevor sie gestellt werden.'],
  20:['Biologisches Alter: nicht bestimmbar.'],21:['Zugriff verweigert. Dieser Versuch wurde gemeldet.'],22:['Keine Auffälligkeiten.'],23:['Kein Herzschlag. Stabil seit 2090.'],24:['Verschluss auf Anweisung. Anweisung nicht auffindbar.']};
// Farbklasse je Kapsel: ok, warn, weg, rot, zu
const bvArt=n=>n>16&&n!==21&&HABE.bv_sich==='nische'?'warn':n===7?'weg':n===12?'rot':n===21||n===24?'zu':[4,9,10,15,19].includes(n)?'warn':n===1?'ich':'ok';
const BV_FARBE={ok:'#6fe3e6',warn:'#ffbf57',weg:'#5b7377',rot:'#ff5b4a',zu:'#a77bd8',ich:'#e9fbfb'};
const bvLage=()=>bvTorAuf()?['TITAN-GATE OFFEN','ok']:BW.alarm?['SICHERHEITSALARM','rot']:HABE.bv_frei?['PROTOKOLL 07 AUSGESETZT','ok']:HABE.kryo?['PROTOKOLL 07 AKTIV','warn']:['RESTENERGIE 4 %','rot'];

function bvTerminalOverlay(){
  let root=document.getElementById('bv-terminal');
  if(root)return root;
  root=document.createElement('div');root.id='bv-terminal';
  let karte='';
  const raum=(a,b,c,d,t,x,y)=>`<rect x="${a}" y="${b}" width="${c-a}" height="${d-b}"/><text x="${x??(a+c)/2}" y="${y??(b+d)/2}">${t}</text>`,R=BV_RAUM;
  karte+=raum(-84,-15,-14,16,'SILENT WARD',-50,1.2)+raum(-14,-15,20,16,'VORRAUM',3,1.2);
  karte+=raum(R.nische[0],16,R.nische[2]+1,R.nische[3]+1,'OSTNISCHE',-38,35)+raum(0,16,18,52,'AGGREGAT')+raum(0,53,18,78,'PUMPE')+raum(0,-35,18,-15,'SICHERHEIT');
  karte+=`<path class="tor" d="M20.6-5V6"/><path class="tuer" d="M-15.5 0h3M-10 16h4M7 16h4M7-15h4"/><text x="26" y="1.6" class="gate" transform="rotate(90 25 .5)">TITAN-GATE</text>`;
  for(const[n]of BV_KAPS){const[x,z]=bvPositions(n),a=x-KX+.5,b=z-KZ+.5;karte+=`<g class="kap ${bvArt(n)}" data-n="${n}"><rect x="${a-3}" y="${b-3}" width="6" height="6" rx="1.2"/><text x="${a}" y="${b+1.1}">${String(n).padStart(2,'0')}</text></g>`}
  root.innerHTML=`<style>
#bv-terminal{position:fixed;inset:0;z-index:10000;display:none;place-items:center;background:radial-gradient(#04090ce0,#000000f7);font:15px/1.5 Bahnschrift,"Segoe UI",sans-serif;color:#c4e6e6}
#bv-terminal .glas{position:relative;width:min(1240px,94vw);height:min(760px,90vh);box-sizing:border-box;padding:26px 32px 20px;display:grid;grid-template:auto 1fr auto/minmax(0,1.55fr) minmax(300px,1fr);gap:18px 30px;overflow:hidden;border-radius:22px;background:radial-gradient(120% 110% at 50% 40%,#0b2229,#051014 72%);box-shadow:0 0 0 2px #1d3238,0 0 0 13px #10191c,0 0 0 15px #2b3c41,0 0 90px #1b7d8544,inset 0 0 90px #000b}
#bv-terminal .glas:after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(#0000 0 2px,#0003 2px 4px)}
#bv-terminal header{grid-column:1/3;display:flex;align-items:baseline;gap:16px;border-bottom:1px solid #24484e;padding-bottom:12px}
#bv-terminal h2{margin:0;font-size:27px;font-weight:600;letter-spacing:.2em;color:#eafcfc}
#bv-terminal header span{color:#7fa5a8}#bv-terminal header .lage{margin-left:auto;font-weight:600}
#bv-terminal .ok{--f:#6fe3e6}#bv-terminal .warn{--f:#ffbf57}#bv-terminal .weg{--f:#5b7377}#bv-terminal .rot{--f:#ff5b4a}#bv-terminal .zu{--f:#a77bd8}#bv-terminal .ich{--f:#e9fbfb}
#bv-terminal .lage,#bv-terminal .status{color:var(--f)}
#bv-terminal .plan{min-height:0;display:flex;flex-direction:column}
#bv-terminal svg.karte{flex:1;min-height:0;width:100%}
#bv-terminal .karte>rect{fill:#0a1d2380;stroke:#2f5a61;stroke-width:.5}#bv-terminal .karte text{font-size:2.6px;fill:#5f8a8f;text-anchor:middle;letter-spacing:.06em}
#bv-terminal .tor{stroke:#ff5b4a;stroke-width:1.8;fill:none}#bv-terminal.offen .tor{stroke:#6fe3e6}#bv-terminal .tuer{stroke:#9fd6d9;stroke-width:1.1;fill:none}
#bv-terminal .kap{cursor:pointer}#bv-terminal .kap rect{fill:#0d272e;stroke:var(--f);stroke-width:.45}#bv-terminal .kap text{fill:var(--f);font-size:3.1px;letter-spacing:0;font-weight:600}
#bv-terminal .kap:hover rect{fill:#1b4650}#bv-terminal .kap.an rect{fill:var(--f);stroke-width:1}#bv-terminal .kap.an text{fill:#041013}
#bv-terminal .kap.weg rect{stroke-dasharray:1 .8}#bv-terminal .kap.rot:not(.an) rect{animation:bvpuls 1.3s infinite}@keyframes bvpuls{50%{fill:#5a1512}}
#bv-terminal .leg{display:flex;flex-wrap:wrap;gap:4px 20px;color:#86abad;font-size:14px}#bv-terminal .leg i{display:inline-block;width:10px;height:10px;margin-right:7px;border-radius:2px;background:var(--f)}
#bv-terminal .wacht{align-items:center;gap:18px;margin-bottom:12px;padding:10px 14px;border:1px solid #6b2a22;background:#200d0b;color:#ffd9d4}#bv-terminal .wacht button{margin-left:auto;flex:none}
#bv-terminal .akte{min-height:0;overflow:hidden auto;scrollbar-color:#2f5a61 #0000;border-left:1px solid #24484e;padding-left:28px;display:flex;flex-direction:column;gap:12px}
#bv-terminal .nr{font-size:66px;line-height:.9;font-weight:600;color:var(--f)}#bv-terminal .name{font-size:25px;line-height:1.2;color:#f0fdfd}
#bv-terminal dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:2px 16px}#bv-terminal dt{color:#6f979a}#bv-terminal dd{margin:0}
#bv-terminal canvas{position:static;display:block;flex:none;width:100%;height:74px;background:#041013;border:1px solid #1e3d43;border-radius:4px}
#bv-terminal .akte p{margin:0;color:#d6eded;max-width:46ch}#bv-terminal mark{background:#ffbf57;color:#0a1315;padding:0 6px;font-weight:700}
#bv-terminal .wahl{display:grid;gap:8px;margin-top:2px}
#bv-terminal button{font:600 15px Bahnschrift,"Segoe UI",sans-serif;padding:11px 14px;text-align:left;cursor:pointer;color:#ffd9d4;background:#3a1411;border:1px solid #ff5b4a;border-radius:4px}#bv-terminal button.still{color:#cbe6e7;background:#0e2930;border-color:#4b7d84}
#bv-terminal button:hover{filter:brightness(1.35)}#bv-terminal button:focus-visible{outline:2px solid #fff}
#bv-terminal footer{grid-column:1/3;display:flex;justify-content:space-between;align-items:center;border-top:1px solid #24484e;padding-top:12px;color:#86abad}
</style><div class="glas"><header><h2>ASCENSION</h2><span>CRYO-07, Saal A. 17. März 2194</span><span class="lage"></span><span class="elic"></span></header>
<div class="plan"><svg class="karte" viewBox="-87 -37 118 117">${karte}</svg><div class="wacht"></div><div class="leg"><span class="ok"><i></i>stabil</span><span class="warn"><i></i>auffällig</span><span class="rot"><i></i>kritisch</span><span class="zu"><i></i>gesperrt</span><span class="weg"><i></i>leer</span></div></div>
<div class="akte"></div><footer><span>Kapsel anklicken oder mit den Pfeiltasten blättern</span><button id="bv-zu" class="still">Terminal verlassen (E)</button></footer></div>`;
  document.body.append(root);
  root.querySelector('#bv-zu').onclick=()=>bvTerminalClose();
  for(const g of root.querySelectorAll('.kap'))g.onclick=()=>{ton('klick',undefined,0,0,{v:.5});bvTerminalSelect(+g.dataset.n)};
  return root;
}

// Wer der Ostnische die Sicherung nimmt, liest es hier
const bvNot=n=>n>16&&n!==21&&HABE.bv_sich==='nische',bvAkte=n=>[...(BV_AKTE[n]||[]),...(bvNot(n)?['Hauptversorgung unterbrochen. Notkühlung läuft. Restdauer unbekannt.']:[])];
function bvTerminalSelect(n){
  const root=bvTerminalOverlay(),d=n===12&&(enAkte12(),HABE.bv_veyr)?EN_VEYR:BV_KAPS[n-1],art=bvArt(n),w=BV.state.capsule12;BV.sel=n;
  root.querySelectorAll('.kap').forEach(g=>g.classList.toggle('an',+g.dataset.n===n));
  let h=`<div class="nr ${art}">${String(n).padStart(2,'0')}</div><div class="name">${d[1]}</div>
<dl><dt>Gruppe</dt><dd>${d[2]}</dd><dt>Status</dt><dd class="status ${art}">${bvNot(n)?'NOTKÜHLUNG':d[3].replace(/^(STASIS|STATUS): /,'')}</dd></dl><canvas width="640" height="148"></canvas>`;
  for(const s of n===12&&enAkte12()||bvAkte(n))h+=`<p>${s}</p>`;
  if(n===12&&!HABE.kryo){
    if(w)h+=`<p><b>Gespeichert: ${w==='rescue'?'Rettung riskieren.':'Vorläufig nicht öffnen.'}</b> ${w==='rescue'?'Die medizinische Sperre bleibt aktiv, die Werte schwanken.':'Der Zugang bleibt später möglich.'}</p>`;
    h+='<div class="wahl">'+(w!=='rescue'?'<button id="bv-rescue">Rettung riskieren</button>':'')+(w?'':'<button id="bv-delay" class="still">Vorläufig nicht öffnen</button>')+'</div>';
  }
  const a=root.querySelector('.akte');a.innerHTML=h;a.scrollTop=0;
  for(const[id,v]of[['#bv-rescue','rescue'],['#bv-delay','delay']]){const b=a.querySelector(id);if(b)b.onclick=()=>bvK12Decision(v)}
  if(n===4)pinFund('kryogen');
}
// Herzschlag im Eis: sehr langsam. Leere und gesperrte Kapseln haben keinen
function bvPuls(){
  if(!BV.open)return;requestAnimationFrame(bvPuls);
  const c=document.querySelector('#bv-terminal canvas');if(!c)return;
  const g=c.getContext('2d'),W0=c.width,H0=c.height,n=BV.sel,art=bvArt(n),t=performance.now()*.001,takt=n===12?.9:n===1?1.2:2.6+n%5*.3,tot=art==='weg'||n===23||n===10;
  g.clearRect(0,0,W0,H0);g.strokeStyle='#12303a';g.lineWidth=1;g.beginPath();for(let x=0;x<W0;x+=32){g.moveTo(x,0);g.lineTo(x,H0)}for(let y=10;y<H0;y+=32){g.moveTo(0,y);g.lineTo(W0,y)}g.stroke();
  g.strokeStyle=BV_FARBE[art];g.lineWidth=3;g.beginPath();
  for(let x=0;x<=W0;x+=3){const q=((t-(W0-x)/150)/takt%1+1)%1*takt,s=n===12?Math.sin(t*3+x*.01)*5:0;let y=tot?0:art==='zu'?(Math.sin(x*12.9+Math.floor(t*12)*7)*18):Math.exp(-(((q-.2)/.035)**2))*14-Math.exp(-(((q-.32)/.018)**2))*58+Math.exp(-(((q-.38)/.02)**2))*24-Math.exp(-(((q-.6)/.06)**2))*12;g.lineTo(x,H0*.58+y+s)}
  g.stroke();
}

function bvSave(){merke();setGoal()}
function bvK12Decision(choice){BV.state.capsule12=choice;bvSave();ton('relais',undefined,0,0,{v:.8});bvTerminalSelect(12)}

function bvTerminalOpen(n=1){
  const root=bvTerminalOverlay(),l=bvLage(),e=root.querySelector('.lage');
  BV.open=true;BV.state.terminal=true;bvSave();
  e.textContent=l[0];e.className='lage '+l[1];root.classList.toggle('offen',bvTorAuf());{const h=elHaltung(),s=root.querySelector('.elic');s.textContent='ELIC: '+h;s.className='elic status '+{hilfsbereit:'ok',misstrauisch:'warn',feindlich:'rot'}[h]}
  root.querySelectorAll('.kap').forEach(g=>g.setAttribute('class','kap '+bvArt(+g.dataset.n)));bwKonsole(root);root.style.display='grid';bvTerminalSelect(n);requestAnimationFrame(bvPuls);
  // Erst anhalten, dann die Maus freigeben. Sonst klappt das Pausenmenü auf
  running=false;mouse=false;for(const k in keys)keys[k]=false;
  if(document.pointerLockElement)document.exitPointerLock();
}
function bvTerminalClose(){
  if(!BV.open)return;
  document.getElementById('bv-terminal').style.display='none';
  BV.open=false;start();
}

// Läuft vor der Tastenabfrage in memento-mori.html. stopImmediate verhindert, dass E das Terminal gleich wieder öffnet
document.addEventListener('keydown',e=>{
  if(!BV.open)return;
  e.stopImmediatePropagation();
  if(!e.repeat&&['Escape','KeyQ','KeyE'].includes(e.code)){e.preventDefault();bvTerminalClose();return}
  const s={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.code];if(s){e.preventDefault();bvTerminalSelect((BV.sel-1+s+24)%24+1)}
});
// Bildschirm am Gerät: derselbe Plan in klein, mit wanderndem Suchstrahl
function bvSchirm(g,w,h){
  g.fillStyle='#04161b';g.fillRect(0,0,w,h);const t=performance.now()*.001,k=w/118,X=x=>(x+87)*k,Y=z=>h*.24+(z+37)*k*.8;
  g.fillStyle='#e9fbfb';g.font=`600 ${h*.105}px Bahnschrift,sans-serif`;g.textAlign='left';g.textBaseline='middle';g.fillText('ASCENSION',w*.035,h*.1);
  const l=bvLage();g.fillStyle=BV_FARBE[l[1]];g.font=`600 ${h*.062}px Bahnschrift,sans-serif`;g.textAlign='right';g.fillText(l[0],w*.965,h*.1);
  g.strokeStyle='#2f6f78';g.lineWidth=2;for(const[a,b,c,d]of[[-84,-15,-14,16],[-14,-15,20,16],[-26,16,-2,52],[0,16,18,52],[0,-35,18,-15]])g.strokeRect(X(a),Y(b),(c-a)*k,(d-b)*k*.8);
  for(const q of KAPS){const a=bvArt(q.n);if(a==='rot'&&t%1.2<.5)continue;g.fillStyle=BV_FARBE[a];g.fillRect(X(q.x-KX-2.2),Y(q.z-KZ-2.2),5*k,4.4*k)}
  g.fillStyle='#6fe3e622';g.fillRect(w*(t*.12%1)-w*.06,h*.2,w*.06,h*.8);
  g.fillStyle='#ffbf57';g.textAlign='left';g.font=`600 ${h*.075}px Bahnschrift,sans-serif`;if(t%1.6<1.1)g.fillText('ZUGRIFF: E',w*.035,h*.9);
}

// Läuft in bauKryo nach der Halle und vor deren Sicherung. q ist die Panzerung der Halle
function bvAfterBauKryo(q){
  const Y=KY,R0=[];
  // Trennwand mit breitem Durchgang zwischen Silent Ward und Vorraum
  box(KX-15,Y,KZ-14,KX-14,Y+9,KZ+14,CONC);box(KX-15,Y,KZ-5,KX-14,Y+8,KZ+5,0);
  tafel(KX-15.02,Y+8.9,KZ+.5,'w',8,.9,'DRUCKBEREICH  /  TITAN-GATE',{at:-1,bg:'#112532',fg:'#ffe197',e:1,weit:90});
  tafel(KX-12.98,Y+8.9,KZ+.5,'e',8,.9,'THE SILENT WARD',{at:-1,bg:'#0c1c25',fg:'#88ffff',e:1,weit:70});
  // Erst alle Schalen, dann alle Innenräume, weil sich Nachbarn eine Wand teilen
  for(const id in BV_RAUM){const[a,b,c,d]=BV_RAUM[id],A=[KX+a-2,Y-2,KZ+(b>0?b:b-2),KX+c+2,Y+12,KZ+(b>0?d+2:d)],p=pzNeu(...A);p.kryo=true;box(...A,CONC);R0.push([p,A,[KX+a,Y,KZ+b,KX+c,Y+10,KZ+d]])}
  for(const[,,I]of R0){box(...I,0);box(I[0],Y-1,I[2],I[3],Y-1,I[5],DUNKEL)}
  for(const[a,b,c,d]of BV_TUER)box(KX+a,Y,KZ+b,KX+c,Y+8,KZ+d,0);
  // Lampen gehen mit dem Notstrom an
  for(const[x,z]of[[-15,24],[-15,34],[-15,44],[8,22],[8,31],[8,40],[8,48],[8,60],[8,72],[8,-22],[8,-30]]){const l=[KX+x-2,Y+10,KZ+z,KX+x+2,Y+10,KZ+z];KRYO.lampen.push(l);box(...l,DGLASS)}
  // Schilder sitzen vorn auf dem Deckenträger
  const tuer=(x,z,n,t)=>tafel(KX+x,Y+9.5,KZ+z,n,6,.85,t,{at:-1,bg:'#182226',fg:'#ffda7a',e:.9,weit:70});
  tuer(-9,13.97,'n','OSTNISCHE 17–24');tuer(9,13.97,'n','GENERATORRAUM');tuer(9,-12.97,'s','SICHERHEITSRAUM');
  schlossNeu({id:'kryogen',name:'CRYO-07: Generatorraum',pin:'2079',tuer:[KX+6,Y,KZ+16,KX+11,Y+8,KZ+16],m:STEEL,r:q,feld:[KX+13.6,Y+5.4,KZ+14.98],n:'n'});
  // Terminalbucht in der Nordreihe. Der Knopf ist unsichtbar (zahlen), bedient wird der Bildschirm selbst
  const x=KX+BV_TX;
  box(x-4,Y,KZ-14,x+4,Y+10,KZ-13,DUNKEL);box(x-3,Y,KZ-12,x+3,Y+2,KZ-11,DUNKEL);
  pult('knopf','bv_terminal','ASCENSION-Terminal',x+.5,Y+6.6,KZ-11.9,'s',{zahlen:1,schild:{},f:()=>bvTerminalOpen()});
  tafel(x+.5,Y+6.9,KZ-10.97,'s',5.6,3.5,bvSchirm,{at:-1,weit:75,e:1.25,px:110,neu:420});
  // Generatorraum: Schaltschrank an der Westwand, das Aggregat davor zeichnet bvBild
  box(KX,Y,KZ+30,KX,Y+7,KZ+37,DUNKEL);
  const pa=(typ,id,l,i,o)=>pult(typ,id,l,KX+1.58,Y+4.6,BV_SCHRANK[2]-i*3.25,'e',o);
  pa('knopf','bv_sicherung','Hauptsicherung',-1,{kurz:'Einsetzen',c:[.75,.8,.85],sperr:()=>HABE.kryo||HABE.bv_drin?'Die Sicherung sitzt.':HABE.bv_sich?'':'Durchgebrannt. Ohne Ersatz geht hier nichts.',f:()=>{HABE.bv_drin=true;merke();setGoal();ton('schlag_metall',undefined,0,0,{v:.6,r:1.5});say('Die Sicherung rastet ein.',3)}});
  pa('regler','bv_druck','Druck der Leitung bestätigen',0,{kurz:'Druck',st:.125,v:.75,c:[.35,.7,.95],txt:v=>Math.round(v*8)+' bar',sperr:()=>HABE.kryo?'Der Motor läuft. Nicht mehr anfassen.':'',f:()=>setGoal()});
  pa('hebel','notstrom','Aggregat starten',1,{kurz:'Start',c:[.3,.9,.4],sperr:enSperre,f:notstrom});
  for(const[i,n]of['1  SICHERUNG','2  DRUCK','3  START'].entries())tafel(KX+1.66,Y+7.25,BV_SCHRANK[2]-(i-1)*3.25,'e',2.5,.75,n,{at:-1,bg:'#d7a11c',fg:'#14181a',weit:60,e:.35});
  tafel(KX+17.97,Y+7.6,KZ+31,'w',7,2,'NOTSTROMAGGREGAT N-07\nLETZTE WARTUNG 2081',{at:-1,bg:'#182226',fg:'#ffda7a',weit:60,e:.6});
  // Sicherheitsraum: Pult und Bildschirmwand
  box(KX+4,Y,KZ-32,KX+13,Y+1,KZ-31,DUNKEL);box(KX,Y,KZ-27,KX,Y+7,KZ-25,DUNKEL);
  pult('knopf','bv_spind','Spind der Wartung',KX+1.5,Y+4.8,KZ-25.5,'e',{zahlen:1,schild:{},sperr:()=>HABE.bv_spind?'Leer. Nur noch ein Paar Handschuhe in Größe Kind.':'',f:bvSpind});
  pult('knopf','bv_kam','Kameras der Anlage',KX+9,Y+8.1,KZ-33.5,'s',{zahlen:1,schild:{},f:()=>kamera(BV_KAMS)});
  pult('knopf','bv_kamera_aus','Bewegungsmelder / Kamera',KX+13,Y+5.2,KZ-33.5,'e',{zahlen:1,schild:{},c:[.35,.8,.95],
    sperr:()=>enSecu()?'':'Kein Strom. Bewegungsmelder und Kamera sind offline.',
    f:()=>{
      HABE.bv_kameraAus=!HABE.bv_kameraAus;merke();setGoal();
      say(HABE.bv_kameraAus?'Bewegungsmelder und Kameras sind offline.':'Bewegungsmelder und Kameras sind wieder online.',3)
    }});
  for(let i=0;i<6;i++)tafel(KX+9+(i%3-1)*4.1,Y+(i<3?8.25:5.75),KZ-32.66,'s',3.5,2,(g,w,h)=>bvMonitor(g,w,h,i),{at:-1,weit:45,e:1.15,px:80,neu:180+i*17});
  bwBau(q);enBau();elBau();tkBau();evtBau();missBau();bvDeko();
  // Durchgänge aus der Panzerung nehmen. Gesichert wird erst, wenn auch die Kapselsockel stehen
  for(const[p,A,I]of R0){pzMark(p,...A);pzMark(p,...I,0)}
  for(const[a,b,c,d]of BV_TUER)pzMark(q,KX+a,Y,KZ+b,KX+c,Y+8,KZ+d,0);
  // Der Gang zum Pumpenraum liegt zwischen zwei eigenen Schalen
  for(const[p]of R0)pzMark(p,KX+12,Y,KZ+52,KX+16,Y+8,KZ+53,0);
  LICHTM.push(BV.gl=[KX+5,KY+8,KZ+30,24,.3,.1,.05],[KX+9,KY+6,KZ-28,13,.34,.62,.7]);
  return ()=>{for(const[p]of R0){p.v=new Uint8Array(p.m.length);for(let y=p.y0,i=0;y<=p.y1;y++)for(let z=p.z0;z<=p.z1;z++)for(let X=p.x0;X<=p.x1;X++,i++)p.v[i]=V[idx(X,y,z)]}}
}
// Echte Kameras: x, y, z, Blickpunkt, Name. E schaltet weiter, W führt zurück an den Platz
const BV_KAMS=[[KX-17,KY+8.4,KZ+3,KX-55,KY+2,KZ,'Silent Ward'],[KX-66,KY+8.4,KZ+4,KWEST+3,KY+4,KZ,'Kapsel 01'],[KX-12,KY+8.4,KZ-10,KX+20,KY+3,KZ+2,'Vorraum und TITAN-Gate'],[KX-14.5,KY+9.4,KZ+18,KX-14.5,KY+3,KZ+42,'Ostnische'],[KX+27,KY+9,KZ+11,KX+52,KY+2,KZ-6,'Maschinenraum']];
// Monitor 5 ist tot, die anderen zeigen Standbilder ihrer Kamera
const BV_MON=[0,1,2,3,-1,4],bvBilder=[];
function bvMonitor(g,w,h,i){
  const k=BV_MON[i],t=performance.now()*.001,q=k>=0&&typeof BV_KAMBILD!=='undefined'&&BV_KAMBILD[k];
  g.fillStyle='#04090b';g.fillRect(0,0,w,h);
  if(q){const b=bvBilder[k]||(bvBilder[k]=Object.assign(new Image(),{src:q}));if(b.complete&&b.width){const s=R()<.04?(R()-.5)*w*.06:0;g.globalAlpha=.86+R()*.14;g.drawImage(b,s,0,w,h);g.globalAlpha=1}}
  else for(let n=0;n<420;n++){const v=R()*150|0;g.fillStyle=`rgb(${v},${v+8},${v+12})`;g.fillRect(R()*w,R()*h,w*.035,h*.014)}
  g.fillStyle='#0003';for(let y=0;y<h;y+=4)g.fillRect(0,y,w,2);g.fillStyle='#ffffff0c';g.fillRect(0,(t*.35+i*.3)%1*h,w,h*.14);
  g.font=`600 ${h*.095}px Consolas,monospace`;g.textBaseline='middle';g.fillStyle='#e8f4f4';g.textAlign='left';g.fillText('KAM 0'+(i+1),w*.04,h*.1);
  if(k<0){const da=enSecu();g.textAlign='center';g.fillStyle='#000c';g.fillRect(w*.08,h*.36,w*.84,h*(da?.34:.2));g.fillStyle=da?'#ffbf57':'#ff6a55';g.fillText(da?'AUFZEICHNUNG 07-A':'KEIN SIGNAL',w/2,h*.46);if(da&&t%1.2<.8)g.fillText('E ABSPIELEN',w/2,h*.61)}
  else{g.fillText(BV_KAMS[k][6].split(' und')[0].toUpperCase(),w*.04,h*.9);if(t%1.4<.8){g.fillStyle='#ff4a3a';g.beginPath();g.arc(w*.93,h*.1,h*.035,0,7);g.fill()}}
}
function bvSpind(){HABE.bv_spind=true;ton('leder',undefined,0,0,{v:.7});ton('schlag_metall',undefined,0,0,{v:.5,r:1.3});
  if(!pl.has[0]){pl.has[0]=true;if(pl.wp<0)pl.wp=0;weap()}merke();setGoal();
  talk(['Ein Wartungshammer. Die Schachtel für die Hauptsicherung ist leer.',4],['Auf dem Deckel: „Musste ich schon brauchen. Passende stecken noch in der Entladeschleuse und in der Ostnische. Eine davon wird jemand vermissen. KODEX-04“',8])}
// Nächster Handgriff bis zum Strom: Titel, Hinweis, Ort
function bvSchritt(){
  const N='Notstrom herstellen',o=(x,y,z)=>({x:KX+x,y:KY+y,z:KZ+z});
  if(!HABE.bv_waffe&&!HABE.bv_spind&&!HABE.bv_diag)return['Dem Licht nachgehen',HABE.bv_platte?'In der Nische hinter der Wand brennt noch eine Lampe.':'Im Vorraum steht links eine Wandplatte schief. Dahinter brennt noch Licht.',{x:BW_NX,y:KY+4,z:HABE.bv_platte?KZ-23:KZ-14}];
  if(!HABE.auf_kryogen&&!HABE.pin_kryogen)return[N,'Der Generatorraum ist verriegelt. Im Terminal steht, wer für die Wartung zuständig war.',o(BV_TX,6,-10)];
  if(!HABE.auf_kryogen)return[N,'Der Generatorraum liegt rechts vor dem Tor. Code: 2079.',o(13.6,5,15)];
  if(!HABE.bv_diag)return[N,'Das Steuerpult gleich rechts hinter der Tür zeigt, was kaputt ist.',o(1,6,22.8)];
  if(!HABE.bv_spind&&!pl.has[0])return[N,'Sicherung defekt, kein Kühlwasser, Steuerung gesperrt. Werkzeug und Ersatzteile liegen im Spind im Sicherheitsraum.',o(1,5,-25)];
  if(!HABE.bv_sich&&!HABE.bv_drin)return[N,'Nimm eine Sicherung aus der Entladeschleuse im Vorraum oder aus der Ostnische. Was du nimmst, fällt aus.',o(-12.5,5,13)];
  if(!HABE.bv_pumpe)return[N,HABE.bv_trenn?'Die Pumpe ist blockiert. Mach den Ansaugkorb frei.':'Kein Kühlwasser. Folge der blauen Leitung in den Pumpenraum hinter dem Generator.',HABE.bv_trenn?o(5,3,68):pl.z>KZ+53?o(15,7,77):o(14.5,5,52)];
  if(!HABE.bv_drin)return[N,'Setz die Sicherung am Schaltschrank ein.',o(2,5,37)];
  if(!HABE.bv_kuehl)return[N,'Die Pumpe ist frei. Dreh das rote Handrad an der Wand auf.',o(2,5,42.5)];
  if(enSoll()!==EN.bar)return[N,'Die Steuerung will den echten Leitungsdruck. Stell ihn am Schaltschrank ein.',o(2,5,34)];
  if(enLast()<2)return[N,'Der Strom reicht für zwei von drei Stromkreisen. Such sie dir an der Lastverteilung neben der Tür aus.',o(2.75,5,17.5)];
  return[N,'Alles bereit. Aggregat am Schaltschrank starten.',o(2,5,31)]}
// Feste Modelle ohne Voxel schieben von Hand weg. x0, z0, x1, z1
// Der kürzeste freie Weg zählt, nie in eine Wand hinein
function bvWeg(x0,z0,x1,z1){const r=1.3,a=pl.x-x0+r,b=x1+r-pl.x,c=pl.z-z0+r,d=z1+r-pl.z;if(a<=0||b<=0||c<=0||d<=0)return;
  for(const[,x,z]of[[a,-a,0],[b,b,0],[c,0,-c],[d,0,d]].sort((p,q)=>p[0]-q[0]))if(!hitBox(pl.x+x,pl.y+.1,pl.z+z,1.1,6.9)){pl.x+=x;pl.z+=z;return}}
let bvZielT='';
function bvStep(dt){
  bwStep(dt);enStep(dt);elStep(dt);tkStep(dt);evtStep(dt);
  const kam=KAM.an&&KAM.l===BV_KAMS;if(kam!==BV.kam){BV.kam=kam;cv.style.filter=kam?'grayscale(.85) contrast(1.15) brightness(1.1)':''}
  BV.hub=HABE.auf_kryogen?Math.min(1,(BV.hub??1)+dt/1.2):0;
  if(mission===0&&tick%30===5){const s=GOAL[0].t+GOAL[0].s;if(s!==bvZielT){bvZielT=s;setGoal()}}
  if(KRYO.in||pl.y>KY+9||kryoFern(pl.x,pl.z)>45)return;
  const G=BV_AGG,t=KALT.tor,m=KZ+.5;
  bvWeg(G[0]-3.1,G[2]-9.2,G[0]+3.1,G[2]+10.3);bvWeg(KX+.4,KZ+47.2,KX+9,KZ+52);bvWeg(KX+12,KZ-22.6,KX+18,KZ-17.4);bvWeg(KX+15.8,KZ-30.5,KX+18,KZ-23.5);bvWeg(KX,KZ-21.8,KX+2.1,KZ-19.2);
  // Tor: zu, in Bewegung, offen
  if(t<7.3){if(pl.x>KX+(t?13.6:16.1)&&pl.x<KX+21.5&&pl.z>m-6.4&&pl.z<m+(t>2?15:6.4))pl.x=t?Math.max(KX+13.6,pl.x-60*dt):KX+16.1;else if(pl.x>=KX+21.5&&pl.x<KX+24&&Math.abs(pl.z-m)<6)pl.x=KX+24}
  else{bvWeg(KX+14.9,m+KTORR-5.1,KX+19.5,KZ+15);if(pl.x>KX+18.8&&pl.x<KX+24.2&&Math.abs(pl.z-m)<6)pl.z=clamp(pl.z,m-2.3,m+2.3)}
  if(HABE.kryo)klang('aggregat','l_bunker',G[0],KY+4,G[2],.75,1.7,{ref:20});
}

// Strom allein öffnet das Tor nicht. Erst der Hebel im Generatorraum, dann die Druckschleuse
const bvTorAuf=()=>!!(HABE.bv_tor||HABE.wach);
function bvTor(){if(!HABE.kryo||!HABE.bv_frei||bvTorAuf())return;HABE.bv_tor=true;merke();kaltTorStart();setGoal();if(bwHier())bwSag('SUBJEKT 07-A VERLÄSST DIE ANLAGE. … BITTE BLEIBEN SIE.',6)}

const BV_AGG=[KX+12.3,KY,KZ+32],BV_SCHRANK=[KX,KY,KZ+34];
const bvTeil=(n,m,p,q)=>{BV.teil[n]=riTeil(BV.teil[n],m,p,q,1)};
function bvBild(){
  if(!RI.vao||kryoFern(cx0,cz0)>62||cy0>KY+30)return;
  kaltTor();
  // Transportkisten im Maschinenraum
  const B=BUNKER.stollen;for(const[i,[x,z]]of[[-15,-31],[-15,-14],[11,-31],[11,-25]].entries())if(V[idx(B.x+x+2,KY,B.z+z+2)])bvTeil('k'+i,'kiste',[B.x+x+2.5,KY,B.z+z+2.5],i&1?RIQ.n:RIQ.s);
  if(cy0>KY+14.5)return;
  bwBild();enBild();elBild();tkBild();
  const an=HABE.kryo,t=performance.now()*.001,G=BV_AGG,z=an?Math.sin(t*61)*.018:0;
  bvTeil('terminal','terminal',[KX+BV_TX+.5,KY,KZ-12],RIQ.s);
  bvTeil('spind','spind',[KX,KY,KZ-25.5],RIQ.e);bvTeil('ks','kiste',[KX+15,KY,KZ-20],RIQ.w);
  bvTeil('wache','wache',[KX+9,KY,KZ-34],RIQ.s);bvTeil('st1','drehstuhl',[KX+8.2,KY,KZ-26.8],qy(-.5));bvTeil('st2','drehstuhl',[KX+12.6,KY+1.1,KZ-25],qmul(qy(1.1),qz(1.5)));
  bvTeil('waffen','waffengitter',[KX+18,KY,KZ-27],RIQ.w);bvTeil('akten','aktenschrank',[KX,KY,KZ-20.5],RIQ.e);
  // Verstreute Papiere
  for(let i=0;i<9;i++)cube(KX+2.4+i*1.37%5,KY+.03+i*.004,KZ-22.5+i*2.3%5,.62,.012,.86,qy(i*1.9),[.72,.72,.66]);
  Object.assign(BV.gl,an?{4:1.05,5:.95,6:.72}:{4:.34+.1*Math.sin(t*2.4),5:.1,6:.05});
  // Hubtür zum Generatorraum fährt in die Wand hinauf
  const auf=HABE.auf_kryogen,h=BV.hub??(auf?1:0),gelb=[.85,.6,.08];
  if(h<1)bvTeil('wt','wartungstor',[KX+9,KY+9*kaltS(h),KZ+15.55],RIQ.n);
  for(const x of[5.8,12.2])cube(KX+x,KY+4.5,KZ+14.98,.4,9,.12,QT,gelb);
  if(!an&&!auf&&cz0<KZ+15)return;
  bvTeil('agg','aggregat',[G[0],G[1]+z,G[2]],RIQ.w);
  bvTeil('rad','schwungrad',[G[0],G[1]+3.3+z,G[2]-2.45],qmul(RIQ.w,qx(an?t*17:.4)));
  bvTeil('schrank','schaltschrank',BV_SCHRANK,RIQ.e);bvTeil('tank','tank',[KX+4.4,KY,KZ+49.5],RIQ.n);
  cube(KX+9.15,KY+.14,KZ+44.6,.26,.26,10,QT,[.8,.58,.1]);
  for(const[i,o]of[HABE.bv_drin||an,enSoll()===EN.bar||an,an].entries())cube(KX+1.7,KY+6.05,BV_SCHRANK[2]-(i-1)*3.25,.16,.3,1.5,QT,o?[.2,1,.35]:[1,.14,.06],o?1.7:1.1);
}

// Medizinische Sperre: Die Kapseln lassen sich im Prolog befragen, aber nicht öffnen
function bvKapDruck(k){
  if(k.n===12){rede('bv_k12');return true}
  if(k.n===9){bvTerminalOpen(9);return true}
  if(k.n===19&&el19())return true;
  ton('klick',undefined,0,0,{v:.6});
  say(bvNot(k.n)?`${k.name}. Die Anzeige steht auf Gelb. Notkühlung.`:k.n===7?'Kapsel 7. Leer. Laut Protokoll fehlt niemand.':k.n===21?'OMEGA-21. Zugriff verweigert. Das Glas ist von innen schwarz.':`${k.name}. ${k.bvStatus}. Medizinische Freigabe fehlt.`,4);
  return true;
}

function bvAfterInitKryo(){
  if(D_){
    D_.bv_k12={s:()=>BV.state.capsule12==='rescue'?'aus':'a',n:{
      a:{t:'Bitte nicht bewegen. Ich höre Ihre Stimme, aber Ihre Akte sagt, Sie sind seit 115 Jahren tot.',o:[['Wer bist du?','wer'],['Bleib ruhig. Ich sehe nach.','ruhe',()=>{BV.state.capsule12='rescue'}],['Ich kann dich noch nicht öffnen.','delay',()=>{BV.state.capsule12='delay'}]]},
      wer:{t:'Ich weiß nur meinen Namen nicht mehr. Die Anlage nennt mich Potenzial. Das klingt wie eine Drohung.',o:[['Ich sehe nach.','ruhe',()=>{BV.state.capsule12='rescue'}],['Ich komme später zurück.','delay',()=>{BV.state.capsule12='delay'}]]},
      ruhe:{t:'Die Anzeige wird rot, wenn Sie näher kommen. Vielleicht ist das keine Warnung für mich.',f:()=>bvSave(),o:[['(Zurücktreten)',null]]},
      delay:{t:'Dann lassen Sie mich nicht allein. Nicht wieder.',f:()=>bvSave(),o:[['(Zurücktreten)',null]]},
      aus:{t:'Die Entscheidung ist getroffen. Die Anlage erinnert sich besser als ich.',o:[['(Zurücktreten)',null]]}
    }};enRede();elRede();
  }
}

function bvKryoLos(){
  if(kryoTest()){HABE.wach=true;HABE.heim=true;setGoal();return}
  const k=KAPS[0];
  Object.assign(KRYO,{in:true,n:0,t:0});
  Object.assign(pl,{x:k.x+.6,y:KY+1.02,z:k.z+.5,yaw:-Math.PI/2,pitch:0,vx:0,vy:0,vz:0,hp:100});
  pl.has.fill(false);
  pl.wp=-1;
  pl.eye=pl.y+6.3;
  setGoal();blend=1.6;blendC=[.75,.9,1];kryoFrost();
  spaeter(1.2,()=>{if(KRYO.in)funk('„WRAITH. Subject 07-A lebt.“',2.4)});
  spaeter(3.35,()=>{if(KRYO.in)funk('„Das Protokoll kannte diesen Namen nicht.“',2.4)});
  spaeter(6.5,()=>{if(KRYO.in)say('E oder Linksklick: gegen das Kryoglas schlagen.',5)});
  return true;
}

function bvAfterKryoSchlag(){
  if(KRYO.n>=5&&!KRYO.in){
    const k=KAPS[0];
    lines.length=0;
    pl.x=k.x+5.2;
    pl.y=KY+.05;
    pl.z=k.z+.5;
    pl.eye=pl.y+6.3;
    pl.vx=pl.vy=pl.vz=0;
    pl.ground=true;
    pl.cool=0;
    pl.has.fill(false);
    pl.wp=-1;
    if(typeof weap==='function')weap();
  }
}
