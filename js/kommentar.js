'use strict';
// Ereignisse verfallen, bevor sie als verspäteter Kommentar unpassend würden.
const ICH={
  modus:2,zeit:0,frei:0,gesagt:new Set(),clips:{},jetzt:null,offen:null,
  text:{
    lichter:'Sieben Lichter. Und ich weiß nicht, warum mir das Angst macht.',
    werk:'Da hinten. Das Seewerk läuft also noch.',
    still:'Verdammt. Das ganze Werk steht still.',
    auto:'Na, immerhin fährt er noch.',
    leer:'Das war die letzte. Ich brauch Nachschub.',
    schluessel:'Die hätten den Schlüssel besser verstecken sollen.',
    bruch:'Wenn das so knackt, geh ich lieber einen Schritt zurück.',
    baum:'Vorsicht, der Baum fällt!',
    knapp:'Das war knapp. Viel zu knapp.',
    hoch:"Hier oben zieht’s ganz schön.",
    fall:'Zeit für den Fallschirm.',
    boden:'Wieder festen Boden unter den Füßen.'
  }
};
function ichPause(){
  if(ICH.jetzt){ICH.jetzt.stop();ICH.jetzt=null}
  ICH.bis=0;ICH.offen=null;$('#ich').hidden=true
}
async function ichInit(){
  try{const n=localStorage.getItem('schutt-kommentar');if(['0','1','2'].includes(n))ICH.modus=+n}catch{}
  const label=document.createElement('label'),s=document.createElement('select');
  label.textContent='Eigene Kommentare';label.htmlFor=s.id='stimme';
  ['Aus','Nur Untertitel','Stimme + Text'].forEach((t,i)=>s.add(new Option(t,i)));
  s.value=ICH.modus;
  s.onchange=()=>{ichPause();ICH.modus=+s.value;try{localStorage.setItem('schutt-kommentar',s.value)}catch{}};
  $('#laut').append(label,s);
  const dec=new OfflineAudioContext(1,1,32000);
  for(const [id,b64] of Object.entries(ICH_TON)){
    try{ICH.clips[id]=await dec.decodeAudioData(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer)}catch{ /* Untertitel bleiben verfügbar */ }
  }
}
function ichSag(id,dauer=3){
  if(BENCH||!running||ICH.modus===0||ICH.gesagt.has(id)||ICH.zeit<ICH.frei)return;
  ICH.offen={id,bis:ICH.zeit+dauer}
}
function ichStep(dt){
  const s=ICH;s.zeit+=dt;
  if(!s.modus||BENCH)return;
  const ruhe=SPR.jetzt||DLG||fin||KAM.an||funkT>0||sayT>0||lines.length||pl.hp<=0;
  if(s.bis&&(ruhe||s.zeit>s.bis))ichPause();
  const dist=Math.hypot(pl.x-742,pl.z-930);
  if(!s.offen&&s.zeit>s.frei){
    if(WS.still&&dist<95&&!s.gesagt.has('still'))ichSag('still');
    else if(!WS.tot&&!WS.still&&WS.P>10&&dist<128&&dist>26&&!s.gesagt.has('werk')&&
      (742-pl.x)*fwd()[0]+(930-pl.z)*fwd()[2]>dist*.62)ichSag('werk');
    else if(mission===8&&fdKap()===1&&s.zeit>6&&s.zeit<27&&Math.hypot(pl.x-300,pl.z-805)<140)ichSag('lichter');
    else if(pl.hp<25&&pl.hp>0)ichSag('knapp');
    else if(drive&&Math.hypot(pl.vx,pl.vz)>9)ichSag('auto');
    else if(FALL.an)ichSag('hoch');
    else if(!pl.ground&&!FLIEG.an&&!GF.an&&HABE.schirm&&pl.vy<-28&&pl.y-HM[(pl.z|0)*W+(pl.x|0)]>55)ichSag('fall',.8)
  }
  if(s.flog&&pl.ground){s.flog=false;ichSag('boden')}
  if(FALL.an)s.flog=true;
  const e=s.offen;if(!e)return;
  if(s.zeit>e.bis){s.offen=null;return}
  if(ruhe)return;
  const id=e.id,clip=s.clips[id];s.offen=null;s.gesagt.add(id);
  s.bis=s.zeit+(clip?.duration||3.6);s.frei=s.zeit+14;
  const el=$('#ich');el.textContent=s.text[id];el.hidden=false;
  if(s.modus===2&&clip&&AC?.state==='running'){
    const a=AC.createBufferSource(),g=AC.createGain();g.gain.value=.88;
    a.buffer=clip;a.connect(g);g.connect(SPR.bus||TF);s.jetzt=a;
    a.onended=()=>{if(s.jetzt===a)s.jetzt=null;g.disconnect()};a.start()
  }
}
