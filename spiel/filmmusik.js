'use strict';
// Alle Einsätze laufen über TU, inklusive Sprachabsenkung und Musikregler.
const FILMTON={clips:{},aktiv:null,ruhe:0,wechsel:false};
async function filmLaden(){
 const ctx=new OfflineAudioContext(2,1,44100);
 await Promise.all(Object.entries(window.PARTITUR||{}).map(async ([name,daten])=>{
  try{FILMTON.clips[name]=await ctx.decodeAudioData(b64(daten).buffer)}
  catch(e){console.warn('Musik',name,e)}
 }));
 window.PARTITUR=null
}
function filmSpiel(name){
 const f=FILMTON,alt=f.aktiv,t=AC.currentTime;
 if((alt?.name||'')===name)return;
 if(alt){
  alt.g.gain.cancelAndHoldAtTime(t);
  alt.g.gain.linearRampToValueAtTime(0,t+(name?.65:1.9));
  alt.s.stop(t+2);f.aktiv=null
 }
 if(!f.clips[name])return;
 const s=AC.createBufferSource(),g=AC.createGain(),a={name,s,g};
 s.buffer=f.clips[name];s.loop=name==='halle';
 g.gain.setValueAtTime(0,t);
 g.gain.linearRampToValueAtTime(({grab:.62,vesper:.46,kreise:.64,preis:.57,halle:.88,korb:.53,sieg:.46,kampf:.44,sturm:.44})[name],t+(name==='halle'?2:.42));
 s.connect(g).connect(TU);
 s.onended=()=>{if(f.aktiv===a)f.aktiv=null;g.disconnect()};
 f.aktiv=a;s.start()
}
function filmTitel(){
 if(!FILMTON.clips.halle)return;
 audio();
 const knopf=document.querySelector('#titelton');
 knopf.onclick=()=>AC.resume();
 const status=()=>knopf.hidden=AC.state==='running'||!!start.did;
 AC.addEventListener('statechange',status);status();
 filmSpiel('halle')
}
function filmMoment(name){
 if(!AC||!running||!FILMTON.clips[name])return;
 FILMTON.ruhe=0;filmSpiel(name)
}
function filmLage(gefahr,dt){
 const f=FILMTON,n=f.aktiv?.name;
 if(gefahr)f.ruhe=4;
 else f.ruhe=Math.max(0,f.ruhe-dt);
 if(gefahr&&n!=='kampf'&&n!=='sturm'){
  filmSpiel(f.wechsel?'sturm':'kampf');f.wechsel=!f.wechsel
 }else if(n==='halle'||(!f.ruhe&&(n==='kampf'||n==='sturm')))filmSpiel('');
 return !!f.aktiv
}
