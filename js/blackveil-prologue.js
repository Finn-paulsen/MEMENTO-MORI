'use strict';
/* MEMENTO MORI - Prolog 00-15 Min.
   Dieser Inhalt ersetzt den bisherigen Kryo-Inhalt fuer die aktuelle MEMENTO-MORI-Kopie.
*/
// Der Stand liegt in HABE und wird deshalb mit dem Spielstand gesichert und bei "Neues Spiel" gelöscht
const BV={open:false,k12:null,state:{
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
   Generator    x 0..17     z 17..36   Notstromhebel
   Sicherheit   x 0..17     z -34..-17 */
const BV_TX=-20,BV_RAUM={nische:[-26,17,-3,51],generator:[0,17,17,36],sicher:[0,-34,17,-17]},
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

function bvTerminalOverlay(){
  let root=document.getElementById('bv-terminal');
  if(root)return root;
  root=document.createElement('div');
  root.id='bv-terminal';
  root.innerHTML=`<style>
#bv-terminal{position:fixed;inset:6vh 7vw;background:#071018f2;border:1px solid #77d8db;box-shadow:0 0 60px #000;color:#d8f6f5;font:14px Consolas,monospace;z-index:10000;display:none;padding:20px;box-sizing:border-box;grid-template:auto 1fr/3fr 2fr;gap:14px 20px}
#bv-terminal header{grid-column:1/3;display:flex;justify-content:space-between;align-items:start}
#bv-terminal h2{margin:0 0 4px;color:#88ffff}#bv-terminal .sub{color:#83a7ac}
#bv-terminal .grid{display:grid;grid-template-columns:1fr 1fr;gap:6px;overflow:auto;align-content:start}
#bv-terminal button{font:13px Consolas,monospace;padding:7px 9px;text-align:left;white-space:pre-line;background:#0c2029;color:#d8f6f5;border:1px solid #31545a;cursor:pointer}
#bv-terminal button:hover{background:#173943;border-color:#88ffff}#bv-terminal .active{border-color:#e1b65b}
#bv-terminal .detail{border-left:1px solid #31545a;padding-left:18px;color:#b9d0d1;line-height:1.55;overflow:auto}
#bv-terminal .k12{border:1px solid #d9aa54;padding:12px}
#bv-terminal .k12 button{display:block;width:100%;margin-top:10px;color:#071018;background:#d9aa54}</style>
<header><div><h2>ASCENSION // CRYO-07</h2><div class="sub">24 CAPSULE INDEX · LOCAL ACCESS · 2194-03-17</div></div><button id="bv-zu">Schließen (E)</button></header><div class="grid"></div><div class="detail">Eintrag auswählen.</div>`;
  document.body.append(root);
  root.querySelector('#bv-zu').onclick=()=>bvTerminalClose();
  const grid=root.querySelector('.grid');
  for(const[k,name,group,status]of BV_KAPS){
    const b=document.createElement('button');
    b.textContent=`${String(k).padStart(2,'0')}  ${name}\n${group} · ${status}`;
    b.onclick=()=>bvTerminalSelect(k,b);
    grid.append(b);
  }
  return root;
}

function bvTerminalSelect(n,b){
  const root=document.getElementById('bv-terminal');
  root.querySelectorAll('button').forEach(x=>x.classList.remove('active'));
  if(b)b.classList.add('active');
  const data=BV_KAPS.find(v=>v[0]===n);
  const detail=root.querySelector('.detail');
  let html=`<b>KAPSEL ${String(n).padStart(2,'0')}</b><br>${data[1]}<br>Gruppe: ${data[2]}<br>Status: ${data[3]}<br><br>`;
  if(n===9)html+=`<b>ANOMALIE:</b> Protokoll sagt Tod 2081. Lokaler Medienindex enthält eine Aufnahme aus 2142.`;
  if(n===12){
    const w=BV.state.capsule12;
    html+=`<div class="k12">POTENTIAL COMPANION / EINGRIFF KRITISCH<br>Risiko: unbestimmt · Energie: unzureichend · medizinische Freigabe: verweigert`;
    if(w)html+=`<br><br><b>Gespeichert: ${w==='rescue'?'Rettung riskieren.':'Vorläufig nicht öffnen.'}</b>`;
    if(w!=='rescue')html+=`<button id="bv-rescue">RETTUNG RISKIEREN</button>`;
    if(!w)html+=`<button id="bv-delay">VORLÄUFIG NICHT ÖFFNEN</button>`;
    html+=`</div>`;
  }
  detail.innerHTML=html;
  for(const[id,w]of[['#bv-rescue','rescue'],['#bv-delay','delay']]){const b=detail.querySelector(id);if(b)b.onclick=()=>bvK12Decision(w)}
}

function bvSave(){merke();setGoal()}
function bvK12Decision(choice){
  BV.state.capsule12=choice;
  bvSave();
  const detail=document.querySelector('#bv-terminal .detail');
  detail.innerHTML=choice==='rescue'
    ?'<b>Entscheidung gespeichert: Kapsel 12 riskant retten.</b><br>Medizinische Sperre bleibt aktiv. Die Anlage meldet instabile Parameter.'
    :'<b>Entscheidung gespeichert: Kapsel 12 vorläufig nicht öffnen.</b><br>Der Zugang bleibt später möglich.';
}

function bvTerminalOpen(n=1){
  const root=bvTerminalOverlay();
  BV.open=true;BV.state.terminal=true;bvSave();
  root.style.display='grid';
  bvTerminalSelect(n,root.querySelectorAll('.grid button')[n-1]);
  // Erst anhalten, dann die Maus freigeben. Sonst klappt das Pausenmenü auf
  running=false;mouse=false;for(const k in keys)keys[k]=false;
  if(document.pointerLockElement)document.exitPointerLock();
}
function bvTerminalClose(){
  if(!BV.open)return;
  document.getElementById('bv-terminal').style.display='none';
  BV.open=false;start();
}

// Läuft vor der Tastenabfrage in schutt.html. stopImmediate verhindert, dass E das Terminal gleich wieder öffnet
document.addEventListener('keydown',e=>{
  if(!BV.open)return;
  e.stopImmediatePropagation();
  if(!e.repeat&&['Escape','KeyQ','KeyE'].includes(e.code)){e.preventDefault();bvTerminalClose()}
});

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
  for(const[x,z]of[[-15,24],[-15,34],[-15,44],[8,22],[8,31],[8,-22],[8,-30]]){const l=[KX+x-2,Y+10,KZ+z,KX+x+2,Y+10,KZ+z];KRYO.lampen.push(l);box(...l,DGLASS)}
  const tuer=(x,z,n,t,o)=>tafel(KX+x,Y+9.1,KZ+z,n,6.4,.9,t,{at:-1,bg:'#182226',fg:'#ffda7a',e:.9,weit:70,...o});
  tuer(-9,14.97,'n','OSTNISCHE 17–24');tuer(9,14.97,'n','GENERATORRAUM');tuer(9,-13.97,'s','SICHERHEITSRAUM');
  // Terminalbucht in der Nordreihe
  const x=KX+BV_TX;
  box(x-3,Y,KZ-14,x+3,Y+9,KZ-12,DUNKEL);box(x-3,Y,KZ-11,x+3,Y+2,KZ-9,STEEL);
  pult('knopf','bv_terminal','ASCENSION-Terminal',x+.5,Y+4.2,KZ-10.98,'s',{kurz:'Terminal',c:[.2,.8,.9],f:()=>bvTerminalOpen()});
  tafel(x+.5,Y+7,KZ-10.97,'s',6.8,3.7,'ASCENSION\nCRYO-07 // SUBJECT INDEX\n24 EINTRÄGE\n> ZUGRIFF BEREIT',{at:-1,bg:'#06202a',fg:'#88ffff',weit:90,e:1.1});
  // Generatorraum: Block mit Hebel an der Südwand
  box(KX+2,Y,KZ+24,KX+4,Y+5,KZ+34,STEEL);box(KX+13,Y,KZ+24,KX+15,Y+5,KZ+34,STEEL);box(KX+6,Y,KZ+35,KX+11,Y+8,KZ+36,DUNKEL);
  pult('hebel','notstrom','CRYO-07 Notstrom',KX+8.5,Y+4.6,KZ+34.98,'n',{kurz:'Notstrom',c:[1,.75,.1],sperr:()=>HABE.kryo?'Der Notstrom läuft.':'',f:notstrom});
  tafel(KX+8.5,Y+7.3,KZ+34.97,'n',5.6,1.8,'NOTSTROM\nHYDRAULIK / DRUCK / GATE',{at:-1,bg:'#182226',fg:'#ffda7a',weit:70,e:.7});
  // Sicherheitsraum: Pult und Bildschirmwand
  box(KX+3,Y,KZ-31,KX+14,Y+2,KZ-29,STEEL);
  tafel(KX+9,Y+9,KZ-33.97,'s',11,1.2,'SICHERHEITSRAUM   ZUGRIFF / ÜBERWACHUNG',{at:-1,bg:'#1b1820',fg:'#f1e4d3',weit:70,e:.6});
  for(const[i,t,nur]of[['SILENT WARD\n07-A: AKTIV',0],['TITAN-GATE\nVERRIEGELT',1,()=>!bvTorAuf()],['KAM 03\nKEIN SIGNAL',2],['TITAN-GATE\nOFFEN',1,bvTorAuf]].map(a=>[a[1],a[0],a[2]]))tafel(KX+4.2+i*4.8,Y+6,KZ-33.97,'s',4.3,2.8,t,{at:-1,bg:i===2?'#1a0c0c':'#06202a',fg:i===2?'#ff8a70':'#88ffff',weit:60,e:1,...(nur?{nur}:{})});
  // Durchgänge aus der Panzerung nehmen, Räume für spätere Reparatur sichern
  for(const[p,A,I]of R0){pzMark(p,...A);pzMark(p,...I,0);p.v=new Uint8Array(p.m.length);for(let y=p.y0,i=0;y<=p.y1;y++)for(let z=p.z0;z<=p.z1;z++)for(let X=p.x0;X<=p.x1;X++,i++)p.v[i]=V[idx(X,y,z)]}
  for(const[a,b,c,d]of BV_TUER)pzMark(q,KX+a,Y,KZ+b,KX+c,Y+8,KZ+d,0);
}

// Strom allein öffnet das Tor nicht. Erst der Hebel im Generatorraum, dann die Druckschleuse
const bvTorAuf=()=>!!(HABE.bv_tor||HABE.wach);
function bvTor(){if(!HABE.kryo||bvTorAuf())return;HABE.bv_tor=true;merke();kaltTorStart();setGoal()}

// Generator in der Raummitte, dreht sich mit Strom
function bvBild(){
  if(kryoFern(cx0,cz0)>50||cy0>KY+16)return;
  const an=HABE.kryo,w=an?performance.now()*.004:.3,x=KX+9,z=KZ+28.5,m=[.21,.29,.34],d=[.05,.07,.08],c=[.51,.21,.08];
  cube(x,KY+.4,z,6.4,.8,9,QT,d);
  for(let i=-1;i<=1;i++)kugel(x,KY+3.4,z+i*2.6,5.2,5.2,2.9,QT,i?m:c);
  for(let i=0;i<6;i++){const a=w+i*Math.PI/3;cube(x+Math.cos(a)*1.4,KY+3.4+Math.sin(a)*1.4,z-4.4,2.6,.5,.3,qz(a),an?[.9,.65,.2]:m,an?.5:0)}
  cube(x,KY+6.4,z,1.2,.3,5,QT,an?[.4,1,.5]:[1,.2,.1],an?1.6:.9);
}

// Medizinische Sperre: Die Kapseln lassen sich im Prolog befragen, aber nicht öffnen
function bvKapDruck(k){
  if(k.n===12){rede('bv_k12');return true}
  if(k.n===9){bvTerminalOpen(9);return true}
  ton('klick',undefined,0,0,{v:.6});
  say(k.n===7?'Kapsel 7. Leer. Laut Protokoll fehlt niemand.':k.n===21?'OMEGA-21. Zugriff verweigert. Das Glas ist von innen schwarz.':`${k.name}. ${k.bvStatus}. Medizinische Freigabe fehlt.`,4);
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
    }};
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

function bvApplyText(){
  document.title='MEMENTO MORI';
  const h=document.querySelector('#menu h1');if(h)h.textContent='MEMENTO MORI';
  const story=document.getElementById('story');
  if(story)story.textContent='2194. Nach 115 Jahren Kryostase erwacht Subject 07-A in CRYO-07. Der Codename WRAITH gehört zu THE SEVEN - und ehemalige Kameraden regieren inzwischen Teile der Welt.';
  const story2=document.getElementById('story2');
  if(story2)story2.textContent='24 Kapseln stehen still. Eine davon enthält einen potenziellen Begleiter. Die Anlage zeigt widersprüchliche Identitäten und korrigierte Erinnerungen.';
}
bvApplyText();
