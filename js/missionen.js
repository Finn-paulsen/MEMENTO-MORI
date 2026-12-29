'use strict';
/* Modulares Missionssystem. Missionen lesen bestehende Spielzustände aus und
   speichern nur Fortschritt, Entscheidungen und Konsequenzen in HABE. */
const MISSIONS={
  aktive:null,
  journal:false,
  data:{},
  defs:[{
    id:'stille-forschung',
    titel:'Das stille Forschungsgebiet',
    beschreibung:'Der Generatorraum ist gesperrt. Der Zugang wird aus mehreren Gründen benötigt.',
    start:()=>!!HABE.kryo&&!HABE.wach&&mission===0,
    loesungen:{
      karte:{name:'Zugangskarte',ok:()=>!!HABE.pin_kryogen},
      strom:{name:'Strom und Wartung',ok:()=>!!(HABE.bv_drin&&HABE.bv_kuehl&&enSecu())},
      hack:{name:'Terminal hacken',ok:()=>!!HABE.auf_kryogen},
      schacht:{name:'Wartungsschacht',ok:()=>!!HABE.missionen?.schacht}
    },
    done:()=>!!HABE.auf_kryogen,
    fail:()=>!!HABE.bv_frei&&mission===0&&!HABE.auf_kryogen,
    objective:()=>{
      if(HABE.auf_kryogen)return 'Generatorraum betreten';
      const s=MISSIONS.defs[0].loesungen;
      const offen=Object.entries(s).filter(([,v])=>v.ok()).map(([k,v])=>v.name);
      return offen.length?'Zugang möglich: '+offen.join(', '):'Zugangskarte, Stromversorgung, Terminal oder Wartungsschacht verwenden';
    },
    consequence:()=>HABE.missionen?.weg
  }]
};
const missD=()=>HABE.missionen||(HABE.missionen={active:null,done:{},failed:{},decisions:{},history:[],schacht:false});
function missStart(){
  const d=missD();
  if(d.active)return;
  const m=MISSIONS.defs.find(x=>!d.done[x.id]&&!d.failed[x.id]&&x.start());
  if(!m)return;
  d.active=m.id;d.started=mission;d.history.push({id:m.id,t:'start'});
  merke();
}
function missReconcile(){
  const d=missD(),m=MISSIONS.defs.find(x=>x.id===d.active);
  if(!m)return;
  if(HABE.auf_kryogen&&!d.decisions[m.id]){
    const lo=Object.entries(m.loesungen).find(([k,v])=>k==='schacht'&&HABE.missionen?.schacht||v.ok());
    if(lo)missLoesung(lo[0]);
  }
}
function missLoesung(weg){
  const d=missD(),m=MISSIONS.defs.find(x=>x.id===d.active);
  if(!m||d.decisions[m.id])return;
  d.decisions[m.id]=weg;
  d.history.push({id:m.id,t:'entscheidung',weg});
  if(weg==='strom')d.konsequenz='Sicherheitsstrom wurde für den Zugang verwendet.';
  if(weg==='karte')d.konsequenz='Der Zugangscode wurde vorzeitig verwendet.';
  if(weg==='hack')d.konsequenz='ELIC hat den Einbruch bemerkt.';
  if(weg==='schacht')d.konsequenz='Der Wartungsschacht bleibt offen.';
  merke();
}
function missStep(dt){
  const d=missD(),m=MISSIONS.defs.find(x=>x.id===d.active);
  if(!d.active){missStart();return}
  if(!m)return;
  missReconcile();
  if(m.done()&&!d.done[m.id]){
    d.done[m.id]=true;d.history.push({id:m.id,t:'done'});
    if(!d.decisions[m.id]){
      const lo=Object.entries(m.loesungen).find(([,v])=>v.ok());
      if(lo)missLoesung(lo[0]);
    }
    d.active=null;merke();say('Mission abgeschlossen: '+m.titel,5);
  }else if(m.fail()&&!d.failed[m.id]){
    d.failed[m.id]=true;d.active=null;d.history.push({id:m.id,t:'failed'});merke();
  }
}
function missSetSolution(weg){
  const d=missD();
  if(!d.active||d.decisions[d.active])return;
  if(weg==='karte'&&!HABE.pin_kryogen)return;
  if(weg==='strom'&&!(HABE.bv_drin&&HABE.bv_kuehl&&enSecu()))return;
  if(weg==='schacht'&&!HABE.missionen?.schacht)return;
  if(weg==='hack'&&!HABE.auf_kryogen)return;
  missLoesung(weg);
}
function missJournal(){
  MISSIONS.journal=!MISSIONS.journal;
  let e=$('#missions-journal');
  if(!e){
    e=document.createElement('div');e.id='missions-journal';
    e.style.cssText='position:absolute;right:32px;top:10%;width:460px;max-height:80vh;overflow:auto;background:#17131aee;border-left:4px solid #ffb35c;padding:14px 18px;display:none';
    $('#hud').append(e);
  }
  e.style.display=MISSIONS.journal?'block':'none';
  if(!MISSIONS.journal)return;
  const d=missD();
  e.replaceChildren();
  const add=(t,k='span')=>{const n=document.createElement(k);n.textContent=t;n.style.cssText='display:block;margin-top:'+(k==='b'?10:3)+'px';e.append(n)};
  add('MISSIONSJOURNAL','b');
  const active=MISSIONS.defs.find(m=>m.id===d.active);
  if(active){
    add(active.titel,'b');add(active.beschreibung);
    add('Aktiv','b');add(active.objective());
    add(d.konsequenz||'Keine Entscheidung abgeschlossen.','span');
  }else add('Keine aktive Mission.');
  add('Abgeschlossen','b');
  for(const m of MISSIONS.defs)if(d.done[m.id])add(m.titel);
  add('Fehlgeschlagen','b');
  for(const m of MISSIONS.defs)if(d.failed[m.id])add(m.titel);
  add('J · Missionsjournal schließen','b');
}
function missBau(){
  pult('knopf','mission_schacht','Wartungsschacht · Notöffnung',KX+16.6,KY+4.9,KZ+14.98,'n',{
    kurz:'Notöffnung',c:[.35,.7,.95],
    sperr:()=>HABE.auf_kryogen?'Die Tür ist schon offen.':pl.has[0]?'':'Die Blende ist festgeschraubt. Mit einem Hammer ginge sie ab.',
    f:()=>{
      const l=schl('kryogen');
      HABE.missionen=missD();HABE.missionen.schacht=true;
      missLoesung('schacht');
      if(l&&!HABE.auf_kryogen)tuerAuf(l);
      merke();setGoal();say('Wartungsschacht geöffnet. Der Generatorraum ist erreichbar.',5)
    }
  });
}
