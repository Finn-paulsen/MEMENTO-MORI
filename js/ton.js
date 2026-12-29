'use strict';
/* Tonanlage: jeder Klang hat einen Ort, Wände dämpfen, Räume hallen, ferne Knalle kommen später an */
const TB={};let AC=null,NB1=null,TM=null,TF=null,TA=null,TU=null,TH=null,tonAnz=0;const VOL={fx:1,um:.8,mu:.42,st:1},STIM=[],SLF=new Map(),TLET={};
try{Object.assign(VOL,JSON.parse(localStorage.getItem('schutt-ton')||'{}'))}catch(e){}
async function ladeToene(){const T=window.TOENE;if(!T)return;const o=new OfflineAudioContext(1,1,48000);reststrom(o);await Promise.all(Object.keys(T).filter(k=>!TB[k]).map(async k=>{TB[k]=await Promise.all(T[k].map(s=>o.decodeAudioData(b64(s).buffer)))}));window.TOENE=null}
function audio(){if(AC)return;AC=new AudioContext();const n=AC.sampleRate;NB1=AC.createBuffer(1,n*2,n);const d=NB1.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1;
  const G=(v,z)=>{const g=AC.createGain();g.gain.value=v;g.connect(z);return g},k=AC.createDynamicsCompressor();k.threshold.value=-11;k.knee.value=9;k.ratio.value=4;k.attack.value=.009;k.release.value=.16;const li=AC.createDynamicsCompressor();li.threshold.value=-2;li.knee.value=0;li.ratio.value=20;li.attack.value=.001;li.release.value=.06;k.connect(li);li.connect(AC.destination);TM=G(.9,k);TF=G(VOL.fx,TM);TA=G(VOL.um,TM);TU=G(VOL.mu,TM);
  const c=AC.createConvolver(),ir=AC.createBuffer(2,n*1.9|0,n);for(let q=0;q<2;q++){const a=ir.getChannelData(q);let l=0;for(let i=0;i<a.length;i++){const t=i/n,f=.55*Math.exp(-t*2.4)+.08;l+=(R()*2-1-l)*f;a[i]=l*Math.exp(-t*3.6)*(t<.012?.2:1)}for(let e=0;e<11;e++)a[(.007+R()*.07)*n|0]+=(R()*2-1)*.5*(1-e/14)}c.buffer=ir;TH=G(.05,c);TF.connect(TH);c.connect(TM);sprBus();klangbau()}
function lautst(k,v){VOL[k]=v;try{localStorage.setItem('schutt-ton',JSON.stringify(VOL))}catch(e){}if(AC)({fx:TF,um:TA,mu:TU,st:SPR.bus})[k].gain.value=v}
// Wie viel Wand liegt zwischen Ohr und Quelle
function wand(x,y,z){const dx=x-cx0,dy=y-cy0,dz=z-cz0,d=Math.hypot(dx,dy,dz),m=Math.min(d-3,150);let n=0;for(let t=1.5;t<m;t+=1.5){const X=cx0+dx/d*t|0,Y=cy0+dy/d*t|0,Z=cz0+dz/d*t|0;if(Y>=0&&Y<H&&X>=0&&Z>=0&&X<W&&Z<D&&hard(idx(X,Y,Z)))if(++n>8)break}return n}
function platz(x,y,z,v,ref){const dx=x-cx0,dy=y-cy0,dz=z-cz0,d=Math.hypot(dx,dy,dz),c=Math.cos(pl.yaw),s=Math.sin(pl.yaw),re=(dx*c-dz*s)/(d+1),vo=(-dx*s-dz*c)/(d+1);return{d,g:v/(1+Math.pow(d/ref,1.5)),p:clamp(re*.85,-1,1)*Math.min(1,d/6),h:vo<0?1+vo*.45:1}}
function ton(n,x,y,z,o){const L=TB[n];if(!AC||!L||AC.state!=='running')return;o=o||{};const now=AC.currentTime,lk=n+(o.id||'');if(now-(TLET[lk]||-9)<(o.min??.035))return;if(!o.roh)schichten(n,x,y,z,o);let g=o.v??1,p=0,f=20000,dl=0;
  if(x!==undefined){const q=platz(x,y,z,g,o.ref||30);g=q.g;if(g<.006)return;p=q.p;f=20000*q.h;const w=q.d>5?wand(x,y,z):0;if(w){f*=Math.pow(.62,w);g*=Math.pow(.88,w)}f=Math.max(220,f*Math.exp(-q.d/520));if(q.d>70)dl=q.d/1372}
  if(STIM.length>=46){let k=0;for(let i=1;i<STIM.length;i++)if(STIM[i].g<STIM[k].g)k=i;if(STIM[k].g>g)return;try{STIM[k].s.stop()}catch(e){}STIM.splice(k,1)}
  TLET[lk]=now;tonAnz++;const s=AC.createBufferSource(),a=AC.createGain();s.buffer=L[R()*L.length|0];s.playbackRate.value=(o.r||1)*(1+(R()-.5)*(o.str??.14))*tonZeit();a.gain.value=g;let e=s;if(f<17000){const b=AC.createBiquadFilter();b.type='lowpass';b.frequency.value=f;e.connect(b);e=b}e.connect(a);if(p){const q=AC.createStereoPanner();q.pan.value=p;a.connect(q);q.connect(o.bus||TF)}else a.connect(o.bus||TF);
  const S={s,g};STIM.push(S);s.onended=()=>{const i=STIM.indexOf(S);if(i>=0)STIM.splice(i,1);a.disconnect()};s.start(now+dl)}
const tonZeit=()=>typeof FO!=='undefined'&&FO.ts<.95?.55+.45*FO.ts:1;
// Dauerklang: einfach jeden Schritt aufrufen, solange er klingen soll
function klang(id,n,x,y,z,v,r,o){if(!AC||!TB[n]||AC.state!=='running')return;let g=v,p=0,f=20000;o=o||{};if(x!==undefined){const q=platz(x,y,z,v,o.ref||30);g=q.g;p=q.p;let e=SLF.get(id);if(!e||(e.wt=(e.wt||0)-1)<0){const w=g>.004?wand(x,y,z):0;if(e){e.w=w;e.wt=12}else f=w}const w=e?e.w:f;f=Math.max(260,20000*q.h*Math.pow(.66,w)*Math.exp(-q.d/600));g*=Math.pow(.9,w)}
  let e=SLF.get(id);if(!e){if(g<.004)return;const s=AC.createBufferSource(),b=AC.createBiquadFilter(),a=AC.createGain(),q=AC.createStereoPanner();s.buffer=TB[n][0];s.loop=true;b.type='lowpass';a.gain.value=0;s.connect(b).connect(a).connect(q).connect(o.bus||TF);s.start(0,R()*s.buffer.duration);SLF.set(id,e={s,b,a,q,w:0,wt:0})}
  const t=AC.currentTime;e.t=t;e.a.gain.setTargetAtTime(g,t,.08);e.b.frequency.setTargetAtTime(Math.min(20000,f),t,.1);e.q.pan.setTargetAtTime(p,t,.05);e.s.playbackRate.setTargetAtTime((r||1)*tonZeit(),t,.08)}
/* Material zu Klang */
const KL=m=>m===GLASS||m===DGLASS||m===NEON||m===NEONB||m===EIS||m===61?'glas':m===METAL||m===STEEL||m===BLUE||m===BLUE2||m===ROST||m===GELB||m===ORANGE||m===DUNKEL||m===PULTG||m===GLUT||m===57||m===59||m===62||m===63?'metall':m===WOOD||m===PLANK||m===CRATE||m===BIRCH||m===STRAW||m===CARPET||m===58||m===60||m===64?'holz':SOFT[m]?'laub':m===BRICK||m===CONC||m===RUSS||m===RUSSB||m===WHITE||m===ROOF||m===CHAR||m===RED?'stein':'erde';
function bruchTon(m,x,y,z,n){const k=KL(m),v=clamp(.25+Math.sqrt(n)*.035,.25,1);if(k==='glas'){ton('bruch_glas',x,y,z,{v:Math.min(1,v*1.3),ref:34,r:.9});return}if(k==='laub'){ton('schritt_gras',x,y,z,{v:.5});return}if(k==='erde'){ton('schritt_kies',x,y,z,{v,r:.6});return}
  ton('schlag_'+k,x,y,z,{v:v*.9,r:n>120?.72:1});if(n>12)ton('bruch_'+k,x,y,z,{v,r:n>150?.7:1})}
function aufprall(b,dv){
  if(dv>12&&WEST07.licht?.[3]&&Math.abs(b.p[0]-TIEF_X)<46&&Math.abs(b.p[2]-pl.z)<32&&Math.hypot(b.p[0]-pl.x,b.p[2]-pl.z)>7)
    WEST07.echo={x:b.p[0],y:b.p[1],z:b.p[2],t:4};
  const p=b.p,k=KL(b.M[0]),v=clamp(dv/34*Math.min(1,.25+b.mass/900),.08,1),r=clamp(1.35-Math.log10(b.mass+1)*.24,.5,1.3);if(k==='laub')return;ton('schlag_'+(k==='glas'?'metall':k==='erde'?'stein':k),...p,{v,r,id:b.n&7,min:.07,ref:22+b.rad*2});if(b.mass>500&&dv>10)ton('bruch_'+(k==='erde'?'stein':k),...p,{v,r:r*.8,min:.12,ref:50});if(b.mass>2500&&dv>9)ton('explosion_fern',...p,{v:v*.8,r:1.3,min:.3,ref:80})}
const BODEN=m=>{const k=KL(m);return m===GRASS||m===HEATH||m===FIELD||SOFT[m]?'gras':m===GRAVEL||m===SAND||m===PATH||m===DIRT||m===ASH||m===SNOW?'kies':k==='holz'?'holz':k==='metall'?'metall':'hart'};
let trM=0,tonT=0,raum=0,musI=0,musZ=0,musAn=false,alarmiert=0;const muG={},MUR={m_flaeche:1,m_bass:1,m_schlag:1,m_melodie:1};
function tritt(o,v){
  if(o===pl&&WEST07.licht?.[3]&&Math.abs(pl.x-TIEF_X)>39)ton('west_tritt',pl.x,pl.y,pl.z,{v:v*.46,min:.88,ref:12});
  const x=o.x|0,y=o.y|0,z=o.z|0;if(wet(o.x,o.y+1,o.z)){ton('schritt_wasser',o.x,o.y,o.z,{v:v*1.2,id:o===pl?'p':'f',min:.1});return}const m=y>0?V[idx(x,y-1,z)]||V[idx(x,Math.max(0,y-2),z)]:0;ton('schritt_'+(o.on?'metall':m?BODEN(m):'hart'),o.x,o.y,o.z,{v,ref:14,id:o===pl?'p':'f',min:.09})}
function tonStep(dt){if(!AC||!TB.explosion)return;
  if(!drive&&pl.ground){trM+=Math.hypot(pl.vx,pl.vz)*dt;if(trM>(keys.ShiftLeft?10.5:8)){trM=0;tritt(pl,keys.ShiftLeft?.5:.3)}}if(!tonStep.b&&pl.ground&&tonStep.vy<-22){tritt(pl,.9);ton('kleid',undefined,0,0,{v:.3})}tonStep.b=pl.ground;tonStep.vy=pl.vy;
  for(const e of foes){if(e.hp<=0)continue;const s=Math.floor(e.walk/3.1416);if(s!==e.ts){e.ts=s;if(Math.abs(e.x-pl.x)+Math.abs(e.z-pl.z)<130)tritt(e,.42)}}
  for(const b of bodies)if(!b.tA){b.tA=true;if(ready&&b.n>500&&b.age<.4&&!b.keep){ton('knarren',...b.p,{v:1,ref:60,r:.8,min:.4});if(b.n>2500)ton('einsturz',...b.p,{v:1,ref:120,min:1.5});else ton('riesel',...b.p,{v:.7,ref:50,min:.5})}}
  if((tonT-=dt)>0)return;tonT=.1;const aus=h=>h>.3;
  // Raumgröße: Strahlen nach oben und zu den Seiten
  {let s=0,o=0;const D6=[[0,1,0],[1,.1,0],[-1,.1,0],[0,.1,1],[0,.1,-1],[.7,.7,0],[-.7,.7,0]];for(const[a,b,c]of D6){let t=2;while(t<70){const X=cx0+a*t|0,Y=cy0+b*t|0,Z=cz0+c*t|0;if(Y>=H||X<0||Z<0||X>=W||Z>=D){t=70;break}if(hard(idx(X,Y,Z)))break;t+=1.5}if(t>=70)o++;else s+=t}const r=o>2?0:clamp(s/(7-o)/30,.12,1);raum+=(r-raum)*.25;TH.gain.setTargetAtTime(.04+raum*.42,AC.currentTime,.1)}
  const dr=raum>.1?.3:1,na=moodTo==='nacht'||moodTo==='abend';klang('wind','l_wind',undefined,0,0,(.10+clamp((cy0-40)/110,0,.5))*dr,1,{bus:TA});if(!na)klang('vogel','l_vogel',undefined,0,0,.20*dr*(biome(pl.x|0,pl.z|0)===3?.4:1),1,{bus:TA});else klang('grille','l_grille',undefined,0,0,.12*dr,1,{bus:TA});
  {const w=shore(clamp(pl.x|0,5,W-6),clamp(pl.z|0,5,D-6));if(w<70)klang('fluss','l_fluss',undefined,0,0,.5*clamp(1-w/70,0,1)*dr,1,{bus:TA})}
  // Musik: Spuren laufen gleichzeitig, die Lage bestimmt, welche man hört
  if(!musAn&&AC.state==='running'){musAn=true;const t=AC.currentTime+.1;
    WEST07.start=t;WEST07.musicBus=AC.createGain();WEST07.musicBus.connect(TU);for(const k of['m_flaeche','m_bass','m_schlag','m_melodie','m_ruhig','m_jaga']){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=TB[k][0];s.loop=true;g.gain.value=0;s.connect(g).connect(TU);s.start(t);muG[k]=g;if(k==="m_jaga")SPR.mu=g}}
  if(musAn){let a=0;for(const e of foes)if(e.hp>0&&e.alert>0&&!e.ziv&&!e.mine&&!e.freund&&!e.auf&&Math.hypot(e.x-pl.x,e.z-pl.z)<230)a++;const solo=filmLage(a,dt),z=a?Math.min(1,.62+a*.07+(typeof KO!=='undefined'?KO.n*.05:0)):foes.some(e=>e.hp>0&&e.sus>0)?.35:0;musZ=z>musZ?z:Math.max(z,musZ-.0035);const m=Math.max(musZ,window.musZwang||0),t=AC.currentTime,s=(k,v)=>muG[k].gain.setTargetAtTime((solo?0:v)*(k==='m_ruhig'?1:MUR[k]),t,.6);
    WEST07.musicBus.gain.setTargetAtTime(solo?0:1,t,.15);westMusik(t,m);
    s('m_flaeche',m>.15?.75:0);s('m_bass',m>.45?.8:m>.3?.35:0);s('m_schlag',m>.55?.8:0);s('m_melodie',m>.82?.7:m>.55?.33:0);s('m_ruhig',m>.45?.1:.67)}
  const t=AC.currentTime;for(const[k,e]of SLF)if(t-e.t>.35){if(!e.x){e.x=t;e.a.gain.setTargetAtTime(0,t,.12)}else if(t-e.x>.8){e.s.stop();SLF.delete(k)}}else e.x=0}
function tonPause(){if(!AC)return;filmSpiel("");FILMTON.ruhe=0;WEST07.musicBus?.gain.setTargetAtTime(0,AC.currentTime,.08);sprStopp();SPR.plausch=null;if(SPR.mu)SPR.mu.gain.setTargetAtTime(0,AC.currentTime,.3);const t=AC.currentTime;for(const[k,e]of SLF){e.a.gain.setTargetAtTime(0,t,.05);e.s.stop(t+.4)}SLF.clear();for(const k in muG)muG[k].gain.setTargetAtTime(k==='m_ruhig'?.4:0,t,.4)}
let lastB=0;function boom(vol,f,dur,type){if(!AC)return;const t=AC.currentTime;if(t-lastB<.03)return;lastB=t;const s=AC.createBufferSource(),g=AC.createGain(),b=AC.createBiquadFilter();s.buffer=NB1;b.type=type||'lowpass';b.frequency.setValueAtTime(f*4,t);b.frequency.exponentialRampToValueAtTime(Math.max(30,f*.5),t+dur);g.gain.setValueAtTime(vol*.5,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(b).connect(g).connect(TF);s.start(t,R());s.stop(t+dur)}
