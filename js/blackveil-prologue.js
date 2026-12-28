'use strict';
/* MEMENTO MORI - Prolog 00-15 Min.
   Dieser Inhalt ersetzt den bisherigen Kryo-Inhalt fuer die aktuelle MEMENTO-MORI-Kopie.
*/
const BV={open:false,state:{capsule12:null,terminal:false},k12:null};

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

function bvPositions(n){
  if(n===1)return [KX-16,KZ,'e'];
  const west=n<=6, east=n>=7&&n<=12, north=n>=13&&n<=18, south=n>=19;
  if(west)return [KX-18,KZ-12+(n-1)*5,'e'];
  if(east)return [KX+18,KZ-12+(n-7)*5,'w'];
  if(north)return [KX-15+(n-13)*6,KZ-14,'s'];
  return [KX-15+(n-19)*6,KZ+14,'n'];
}

// Die bestehenden 9 Kapseln werden für den aktuellen Prototyp durch 24 Datenplätze ersetzt.
KAPS.splice(0,KAPS.length);
for(const[k,name,group,status,own]of BV_KAPS){
  const pos=bvPositions(k);
  const x=pos[0],z=pos[1],s=pos[2];
  const k12=k===12;
  const entry=kapNeu(k,x,z,s,{
    id:k12?'bv_k12':undefined,
    name,
    ves:k12?[.56,.64,.68]:[.24,.28,.31],
    coat:k12?[.18,.22,.28]:[.08,.10,.13],
    bv:true,
    bvName:name,
    bvGroup:group,
    bvStatus:status,
    leer:k===7,
    tot:k!==12&&k!==1&&k%7===0
  });
  if(k===1){entry.name='WRAITH / Subject 07-A'}
  KAPS.push(entry);
}
BV.k12=KAPS.find(k=>k.n===12);

function bvTerminalOverlay(){
  let root=document.getElementById('bv-terminal');
  if(root)return root;
  root=document.createElement('div');
  root.id='bv-terminal';
  root.innerHTML='<style>#bv-terminal{position:fixed;inset:7vh 8vw;background:#071018eF;border:1px solid #77d8db;box-shadow:0 0 60px #000;color:#d8f6f5;font:14px Consolas,monospace;z-index:10000;display:none;padding:22px;overflow:auto}#bv-terminal h2{margin:0 0 4px;color:#88ffff}#bv-terminal .sub{color:#83a7ac;margin-bottom:16px}#bv-terminal .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#bv-terminal button{font:13px Consolas,monospace;padding:9px;text-align:left;background:#0c2029;color:#d8f6f5;border:1px solid #31545a}#bv-terminal button:hover{background:#173943;border-color:#88ffff}#bv-terminal .active{border-color:#e1b65b}#bv-terminal .detail{margin-top:16px;border-top:1px solid #31545a;padding-top:12px;color:#b9d0d1}#bv-terminal .k12{margin-top:12px;border:1px solid #d9aa54;padding:12px}#bv-terminal .k12 button{display:inline-block;margin-right:8px;color:#071018;background:#d9aa54}</style><h2>ASCENSION // CRYO-07</h2><div class="sub">24 CAPSULE INDEX · LOCAL ACCESS · 2194-03-17</div><div class="grid"></div><div class="detail">Eintrag auswählen.</div>';
  document.body.append(root);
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
    html+=`<div class="k12">POTENTIAL COMPANION / EINGRIFF KRITISCH<br>Risiko: unbestimmt · Energie: unzureichend · medizinische Freigabe: verweigert`;
    html+=`<br><button id="bv-rescue">RETTUNG RISIKIEREN</button><button id="bv-delay">VORLÄUFIG NICHT ÖFFNEN</button></div>`;
  }
  detail.innerHTML=html;
  if(n===12){
    detail.querySelector('#bv-rescue').onclick=()=>bvK12Decision('rescue');
    detail.querySelector('#bv-delay').onclick=()=>bvK12Decision('delay');
  }
}

function bvSave(){
  try{HABE.bv_capsule12=BV.state.capsule12;merke()}catch(e){}
}
function bvK12Decision(choice){
  BV.state.capsule12=choice;
  bvSave();
  const detail=document.querySelector('#bv-terminal .detail');
  detail.innerHTML=choice==='rescue'
    ?'<b>Entscheidung gespeichert: Kapsel 12 riskant retten.</b><br>Medizinische Sperre bleibt aktiv. Die Anlage meldet instabile Parameter.'
    :'<b>Entscheidung gespeichert: Kapsel 12 vorläufig nicht öffnen.</b><br>Der Zugang bleibt später möglich.';
}

function bvTerminalOpen(){
  const root=bvTerminalOverlay();
  BV.open=true;
  root.style.display='block';
  bvTerminalSelect(1,root.querySelector('.grid button'));
  try{running=false}catch(e){}
  document.exitPointerLock&&document.exitPointerLock();
}
function bvTerminalClose(){
  const root=document.getElementById('bv-terminal');
  if(root)root.style.display='none';
  BV.open=false;
}

document.addEventListener('keydown',e=>{
  if(BV.open&&(e.code==='Escape'||e.code==='KeyQ')){
    e.preventDefault();e.stopPropagation();bvTerminalClose();
  }
});

function bvAfterBauKryo(){
  pult('knopf','bv_terminal','ASCENSION / Kryo-Protokolle',KX,KY+5,KZ-14.5,'s',{kurz:'CRYO-07 Terminal',c:[.2,.8,.9],f:bvTerminalOpen});
  tafel(KX,KY+9.2,KZ-14.52,'s',8,1.2,'CRYO-07 // SUBJECT INDEX',{at:-1,bg:'#0c1c25',fg:'#88ffff',weit:80,e:1});
}

function bvKapDruck(k){
  if(k.n===12){
    bvTerminalOpen();
    setTimeout(()=>bvTerminalSelect(12),0);
    return true;
  }
  return false;
}

function bvAfterInitKryo(){
  if(D_){
    D_.bv_k12={s:()=>BV.state.capsule12?'aus': 'a',n:{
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
  if(GOAL&&GOAL[0]){
    GOAL[0].t='CRYO-07 / Erwachen';
    GOAL[0].s='Eis lösen. Den Kryosaal untersuchen. Das ASCENSION-Terminal und Kapsel 12 prüfen.';
  }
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

function bvAfterChapter(n){
  if(n===0){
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
