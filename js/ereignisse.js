'use strict';
/* Dynamische, bedingte Ereignisse für Kryoanlage 07.
   Nur Laufzeitdaten stehen in EVT. Relevante Auswirkungen liegen in HABE
   und werden deshalb über das bestehende schutt-welt-Format gespeichert. */
const EVT={
  next:null,
  active:null,
  phase:0,
  phaseTimer:0,
  noteTimer:0
};
const evtD=()=>HABE.ereignisse||(HABE.ereignisse={history:{},active:null});
const evtDone=id=>!!evtD().history[id];
function evtBau(){
  pult('knopf','evt_reparatur','Störungsdiagnose und Reparatur',KX+5,KY+5.4,KZ+18.2,'s',{
    kurz:'Reparatur',c:[.25,.85,.45],schild:{},zahlen:1,
    sperr:()=>evtD().active!=='generator'?'Keine aktive Störung.':HABE.bv_drin?'':'Die Hauptsicherung fehlt.',
    f:evtReparatur
  }).at=idx(KX+5,KY+4,KZ+18)
}
function evtStart(id){
  const d=evtD();
  d.active=id;
  d.before=d.before||{};
  d.before.bv_secu=!!HABE.bv_secu;
  d.before.bv_licht=!!HABE.bv_licht;
  d.history[id]=(d.history[id]||0)+1;
  EVT.active=id;EVT.phase=0;EVT.phaseTimer=0;EVT.noteTimer=0;
  merke();
  if(id==='generator'){
    say('Im Generatorraum fällt ein Relais aus. Die Sicherheit läuft nicht mehr.',5);
    ton('energie_aus',KX+5,KY+6,KZ+32,{v:.9,r:.8});
    HABE.bv_secu=false;
    enHebel();
    setGoal();
  }else if(id==='metall'){
    say('Tief hinter der Wand klopft Metall. Der Rhythmus kommt nicht von einer Maschine.',5);
    ton('schlag_metall',KWEST+12,KY+8,KZ+2,{v:.22,r:.35,ref:35,min:.03});
  }else if(id==='alarm'){
    say('ELIC meldet einen kurzen Fehlalarm aus dem Sicherheitsbereich.',4);
    if(BW.d&&bwLebt())BW.alarm=true;
  }
  merke();
}
function evtReparatur(){
  const d=evtD();
  if(d.active!=='generator')return say('Keine aktive Störung.',2);
  d.active=null;d.history.generator_repariert=(d.history.generator_repariert||0)+1;
  EVT.active=null;EVT.phase=0;EVT.phaseTimer=0;
  HABE.bv_secu=d.before?.bv_secu!==false;
  HABE.bv_licht=d.before?.bv_licht!==false;
  d.before=null;
  if(HABE.kryo){enKreis('bv_secu',true);enKreis('bv_licht',true);kryoLampen(true)}
  enHebel();merke();setGoal();
  ton('relais',KX+5,KY+6,KZ+32,{v:.8,r:.8});
  say('Relais gesetzt. Die Sicherheitsversorgung läuft wieder.',4);
}
function evtAuswahl(){
  const d=evtD();
  const q=[];
  if(HABE.kryo&&!evtDone('generator')&&HABE.auf_kryogen&&HABE.bv_drin&&!evtDone('alarm'))q.push(['generator',.55]);
  if(!evtDone('metall')&&HABE.kryo)q.push(['metall',.34]);
  if(evtDone('generator_repariert')&&!evtDone('alarm'))q.push(['alarm',.11]);
  const total=q.reduce((n,a)=>n+a[1],0);
  let n=R()*total;
  for(const[a,w]of q){n-=w;if(n<=0)return a}
  return null;
}
function evtStep(dt){
  if(BENCH||KRYO.in||!HABE.kryo||HABE.wach||DLG||KAM.an||kryoFern(pl.x,pl.z)>45||pl.y>KY+9)return;
  const d=evtD();
  if(EVT.next===null)EVT.next=110+R()*90;
  if(d.active){EVT.active=d.active;EVT.phaseTimer-=dt;
    if(d.active==='generator'){
      if(EVT.phase===0&&EVT.phaseTimer<=0){
        EVT.phase=1;EVT.phaseTimer=7;
        HABE.bv_licht=false;
        enHebel();kryoLampen(true);
        say('Die Beleuchtung fällt aus. Das Relais ist auch mit dem Lichtverteiler verbunden.',5);
        ton('energie_aus',undefined,0,0,{v:.7,r:.8});
        merke();
      }
    }
    return;
  }
  EVT.next-=dt;
  if(EVT.next>0)return;
  EVT.next=170+R()*190;
  const id=evtAuswahl();
  if(id)evtStart(id);
}
