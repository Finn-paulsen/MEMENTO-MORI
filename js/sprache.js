'use strict';
/* Vertonung: Funk, Durchsagen, Tonbänder und Gespräche. Die Aufnahmen erzeugt ton/stimmen.py, die Geräusche ton/geraeusche.py.
   Beides wird nach dem Start nachgeladen und erst beim Abspielen entpackt */
const SPR={ton:{},klang:{},puf:new Map(),bus:null,jetzt:null,nr:0,plausch:null,pt:25,st:70,rt:120,letzte:[],stufe:-1,mu:null,mv:0};
const SPR_WACHEN=[
['Meine Oma hat jeden Abend ein Glas Milch vor die Tür gestellt. Für ihn.','Und? Hat er sie getrunken?','Das Glas war morgens weg. Die Tür auch.'],
['Warum stehen wir eigentlich zu viert hier?','Weil drei nicht gereicht haben.'],
['Hast du das Licht im Lager ausgemacht?','Ich war nie im Lager.','Dann mach es bitte wieder an.'],
['Thorn zahlt doppelt für die Nachtschicht.','Der Letzte hat gesagt, er nimmt lieber halb und schläft.'],
['Er klopft nicht, sagen sie.','Wieso sollte er klopfen? Er kommt ja nicht durch die Tür.'],
['In Hollenbach standen siebzehn Häuser.','Und heute?','Heute steht da ein Schild.'],
['Ich hab den Bruder gefragt, wie er so ist.','Und?','Er hat gefragt, ob die Lampe an bleiben darf.'],
['Ist doch nur ein Mann mit einem Hammer.','Sag das noch mal lauter. Ich geh so lange da rüber.'],
['Bei drei drehen wir uns um. Eins. Zwei.','Zähl langsamer.'],
['Was macht Thorn im Bunker?','Er wartet, dass es hell wird.','Es ist Mittag.'],
['Baba Jaga hat im Märchen ein Haus auf Hühnerbeinen.','Unserer hat gar kein Haus mehr. Das haben wir angezündet.','Genau das macht mir Sorgen.'],
['Wenn er kommt, ergebe ich mich.','Und wenn er das nicht sieht?','Ich ergebe mich sehr laut.']];
const SPR_STADT=['Thorn Bergbau wünscht einen ruhigen Abend. Es gibt keinen schwarzen Mann. Bitte lassen Sie trotzdem das Licht an.','Eine Durchsage. Das Betreten der Bunker ist verboten. Es gibt keine Bunker.','Bürger, die nachts Schritte hören, bleiben im Bett. Bürger, die keine Schritte mehr hören, melden sich bitte im Rathaus.','Die Märchenstunde für Kinder entfällt. Der Vorleser ist verzogen.','Thorn Bergbau sucht Wachleute für die Nacht. Erfahrung ist nicht nötig. Es hat niemand welche.'];
const SPR_REIM=['Eins, zwei, drei, das Licht geht aus. Vier, fünf, sechs, er steht im Haus. Sieben, acht, er klopft nicht an. Neun und zehn, der schwarze Mann.','Thorn hat Türen, dick wie Stein. Baba Jaga kommt doch rein.'];
const SPR_STUFE=['Ein Gerücht','Ein Schatten','Der schwarze Mann','Baba Jaga'],stufeAngst=()=>RUF.angst>60?3:RUF.angst>30?2:RUF.angst>10?1:0;
const sprNorm=t=>t.replace(/\s+/g,' ').trim(),sprKey=(w,t)=>w+'|'+sprNorm(t),sprZitate=t=>[...t.matchAll(/„([^“]+)“/g)].map(m=>sprKey('',m[1])).filter(k=>SPR.ton[k]);
function sprBus(){SPR.bus=AC.createGain();SPR.bus.gain.value=VOL.st;const hp=AC.createBiquadFilter(),eq=AC.createBiquadFilter(),comp=AC.createDynamicsCompressor();
  hp.type='highpass';hp.frequency.value=85;
  eq.type='peaking';eq.frequency.value=3100;eq.gain.value=2;eq.Q.value=.75;
  comp.threshold.value=-19;comp.ratio.value=3;comp.attack.value=.012;comp.release.value=.13;
  SPR.bus.connect(hp).connect(eq).connect(comp).connect(TM);
  const echo=AC.createDelay(),wet=AC.createGain(),lp=AC.createBiquadFilter();
  echo.delayTime.value=.043;wet.gain.value=.085;lp.frequency.value=2200;
  comp.connect(echo).connect(lp).connect(wet).connect(TM)}
// Skripte laden auch per Doppelklick, deshalb kein fetch
async function sprLaden(){for(const n of['klang-neu','stimmen-funk','stimmen-rede'])await new Promise(r=>{const s=document.createElement('script');s.src='js/'+n+'.js';s.onload=s.onerror=r;document.head.append(s)});
  const o=new OfflineAudioContext(1,1,48000);for(const k in SPR.klang)if(k!=="m_jaga")try{TB[k]=await Promise.all(SPR.klang[k].map(s=>o.decodeAudioData(b64(s).buffer)))}catch(e){console.warn('Klang',k,e)}SPR.klang={}}
async function sprPuffer(k){let b=SPR.puf.get(k);if(b)return b;b=await AC.decodeAudioData(b64(SPR.ton[k]).buffer);SPR.puf.set(k,b);if(SPR.puf.size>24)SPR.puf.delete(SPR.puf.keys().next().value);return b}
function sprStopp(){SPR.nr++;const j=SPR.jetzt;SPR.jetzt=null;if(j){try{j.a.gain.setTargetAtTime(0,AC.currentTime,.03);j.s.stop(AC.currentTime+.15)}catch(e){}}sprLeiser(false)}
function sprLeiser(an){if(TU){TU.gain.setTargetAtTime(VOL.mu*(an?.5:1),AC.currentTime,.25);TA.gain.setTargetAtTime(VOL.um*(an?.7:1),AC.currentTime,.25)}}
/* Spielt die Zeilen nacheinander. ort() liefert den Platz des Sprechers, da(dauer) meldet die Länge */
async function sprich(L,o={}){if(!L.length||!AC||AC.state!=='running'||VOL.st<=0)return false;if(SPR.jetzt&&SPR.jetzt.L===L.join())return true;sprStopp();const nr=SPR.nr;SPR.jetzt={L:L.join(),s:{stop(){}},a:{gain:{setTargetAtTime(){}}}};
  try{const B=[];for(const k of L)B.push(await sprPuffer(k));if(nr!==SPR.nr)return false;if(o.da)o.da(B.reduce((s,b)=>s+b.duration+.15,0));sprLeiser(true);
    for(const b of B){await new Promise(fertig=>{const s=AC.createBufferSource(),a=AC.createGain(),p=AC.createStereoPanner(),f=AC.createBiquadFilter();f.type='lowpass';s.buffer=b;s.playbackRate.value=tonZeit();if(o.radio){
        const band=AC.createBiquadFilter(),edge=AC.createWaveShaper();
        band.type='bandpass';band.frequency.value=o.elic?(WEST07.alarm>0?2300:1450):1650;
        band.Q.value=o.elic?.37:.32;
        if(o.elic&&HABE.tief?.blind){
          const t=AC.currentTime;
          s.playbackRate.setTargetAtTime(.93,t+.44,.025);
          s.playbackRate.setTargetAtTime(1,t+.58,.02);
        }
        edge.curve=Float32Array.from({length:257},(_,i)=>.86*Math.tanh((i-128)/96));
        s.connect(band).connect(edge).connect(f);
      }else s.connect(f);
      f.connect(a).connect(p).connect(SPR.bus);
      const stell=()=>{if(!o.ort){a.gain.value=o.v??1;f.frequency.value=20000;return}const[x,y,z]=o.ort(),q=platz(x,y,z,o.v??1,o.ref||16),w=wand(x,y,z),t=AC.currentTime;a.gain.setTargetAtTime(q.g*Math.pow(.82,w),t,.06);f.frequency.setTargetAtTime(Math.max(400,16000*q.h*Math.pow(.6,w)),t,.06);p.pan.setTargetAtTime(q.p,t,.06)};
      a.gain.value=o.ort?0:1;stell();const u=o.ort?setInterval(stell,120):0;SPR.jetzt={L:L.join(),s,a,mund:portrStimme(s,o.person)};s.onended=()=>{clearInterval(u);a.disconnect();p.disconnect();fertig()};s.start(AC.currentTime+(o.ort?.05:0))});if(nr!==SPR.nr)return false}
  }catch(e){console.warn('Stimme',e)}if(nr===SPR.nr){SPR.jetzt=null;sprLeiser(false)}return nr===SPR.nr}
// Aufgerufen aus funk(), say() und den Gesprächen
function sprFunk(t){const L=sprZitate(t);if(L.length){SPR.plausch=null;sprich(L,{radio:!t.startsWith('ELIC:')||!HABE.tief?.band,elic:t.startsWith('ELIC:'),da:d=>{if($('#funk').textContent===t)funkT=Math.max(funkT,d+.3)}})}}
function sprSag(t){if(!t.includes('„'))return;const L=sprZitate(t);if(L.length){SPR.plausch=null;sprich(L,{da:d=>{if($('#msg').textContent===t)sayT=Math.max(sayT,d+.4)}})}}
function sprRede(id,t){const k=sprKey(id,t);SPR.plausch=null;if(DLG?.id===id)DLG.aufnahme=!!SPR.ton[k]&&!!AC&&AC.state==='running'&&VOL.st>0;if(SPR.ton[k])sprich([k],{person:id,da:d=>{if(DLG&&DLG.id===id)DLG.bis=performance.now()*.001+d}});else sprStopp()}
/* Wachen, die nichts ahnen, reden miteinander. Wer näher schleicht, hört mehr */
const sprRuhig=e=>e.hp>0&&!e.ziv&&!e.boss&&!e.auf&&!e.art&&!e.mine&&!(e.alert>0)&&!(e.sus>0)&&!(e.flieht>0);
function sprPaar(){const L=foes.filter(e=>sprRuhig(e)&&Math.hypot(e.x-pl.x,e.z-pl.z)<60&&Math.abs(e.y-pl.y)<14);for(const a of L)for(const b of L)if(a!==b&&Math.hypot(a.x-b.x,a.z-b.z)<22&&Math.abs(a.y-b.y)<5)return[a,b];return null}
async function sprPlausch(P){let i;do i=R()*SPR_WACHEN.length|0;while(SPR.letzte.includes(i));SPR.letzte.push(i);if(SPR.letzte.length>8)SPR.letzte.shift();const p=SPR.plausch={P};
  for(let n=0;n<SPR_WACHEN[i].length;n++){const e=P[n%2],t='„'+SPR_WACHEN[i][n]+'“';if(SPR.plausch!==p||!P.every(sprRuhig))break;const el=$('#funk');el.textContent=t;el.style.display='block';funkT=3.5;if(!await sprich(sprZitate(t),{ort:()=>[e.x,e.y+6,e.z],ref:20,da:d=>{if(el.textContent===t)funkT=d+.35}})){if(AC&&SPR.plausch===p)await new Promise(r=>setTimeout(r,2600))}}
  if(SPR.plausch===p)SPR.plausch=null}
function sprStep(dt){if(!running||BENCH)return;
  // Gespräch bricht ab, sobald jemand etwas merkt
  if(SPR.plausch&&!SPR.plausch.P.every(sprRuhig)){SPR.plausch=null;sprStopp();funkT=Math.min(funkT,.1)}
  SPR.pt-=dt;SPR.st-=dt;SPR.rt-=dt;const s=stufeAngst();if(SPR.stufe<0||s<SPR.stufe)SPR.stufe=s;else if(s>SPR.stufe){SPR.stufe=s;if(!ozFremd()){ton('glocke',undefined,0,0,{v:.8,str:0});say('Im Tal nennen sie dich jetzt: '+SPR_STUFE[s]+'.',4)}}
  for(const id in BUNKER){const B=BUNKER[id];if(pl.y<B.h-5&&Math.abs(pl.x-B.x)<36&&Math.abs(pl.z-B.z+12)<32)klang('bunker','l_bunker',undefined,0,0,.5,1,{bus:TA})}
  if(tick%30===9){sprMusik();const frei=!SPR.jetzt&&!SPR.plausch&&funkT<=0&&sayT<=0&&!lines.length&&!DLG&&!KAM.an&&!drive;
    if(mission===0&&HABE.wach&&!HABE.ruf1&&frei&&SPR.ton['|Er kommt. Macht die Lichter an.']&&(SPR.r1=(SPR.r1||0)+.5)>2){HABE.ruf1=true;funk('„Er kommt. Macht die Lichter an.“',4)}
    else if(frei&&ozFremd()){}
    else if(frei&&SPR.pt<0){const P=sprPaar();if(P){SPR.pt=38+R()*30;sprPlausch(P)}else SPR.pt=2}
    else if(frei&&SPR.st<0){SPR.st=95+R()*60;const c=SITE.city;if(!cityDown&&Math.hypot(pl.x-c.x,pl.z-c.z)<190){const t=SPR_STADT[R()*SPR_STADT.length|0];ton('gong',c.x,c.h+30,c.z,{v:.7,ref:120});spaeter(1.1,()=>{if(!SPR.jetzt)sprich([sprKey('',t)],{ort:()=>[c.x,c.h+30,c.z],ref:110,v:.9})})}}
    else if(frei&&SPR.rt<0&&s>1&&moodTo==='nacht'){SPR.rt=230;const a=R()*6.28,x=pl.x+Math.cos(a)*34,z=pl.z+Math.sin(a)*34,y=pl.y+5;sprich([sprKey('',SPR_REIM[R()*SPR_REIM.length|0])],{ort:()=>[x,y,z],ref:22,v:.75})}}}
/* Eigenes Motiv, solange du unbemerkt in der Nähe von Gegnern bist */
function sprMusik(){if(!AC||AC.state!=='running'||!TB.m_jaga)return;if(!SPR.mu)return;
  let nah=0,war=false;for(const e of foes)if(e.hp>0&&!e.ziv&&!e.mine&&!e.auf){const d=Math.hypot(e.x-pl.x,e.z-pl.z);if(e.alert>0&&d<230)war=true;else if(d<95)nah++}const v=war||drive||KAM.an?0:nah?Math.min(1,.55+stufeAngst()*.15):0;SPR.mu.gain.setTargetAtTime(v*.85,AC.currentTime,war?.4:1.8);SPR.mv=v}
