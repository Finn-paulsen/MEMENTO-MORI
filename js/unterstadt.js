'use strict';
/* Unterstadt: Kojen, zwölf Kapseln, Rohre und Brunnen aus blender/unterstadt.py, dazu Licht und Dunst.
   Was du am Verteiler entscheidest, bleibt sichtbar: Wasser im Becken, offene Kapseln, leere Kojen füllen sich. */
const usModelle=()=>({us_koje:US_KOJE_MESH,us_kojeleer:US_KOJELEER_MESH,us_kapsel:US_KAPSEL_MESH,us_kapselauf:US_KAPSELAUF_MESH,us_rohre:US_ROHRE_MESH,us_brunnen:US_BRUNNEN_MESH,us_tor:US_TOR_MESH,us_treppe:US_TREPPE_MESH,us_rwasser:US_RWASSER_MESH,us_rkapsel:US_RKAPSEL_MESH,us_rstrom:US_RSTROM_MESH});
const usWasser=()=>['wasser','beide'].includes(HABE.vesper?.strom),usWach=()=>['schlaf','beide'].includes(HABE.vesper?.strom);
// Nur unter der Erde. Oben auf dem Bahnhof bleibt das Licht der Welt
const US={get x(){return pl.y<24?1263:1e6},z:802,y:10,r0:15,r1:36,mood:'unterstadt',staerke:.9,dunst:[.10,.16,.15,.0060],hof:.10,nass:0,k:0,t:0,licht0:[
 [1251,17.5,794,17,[1.9,.95,.35],.6,null],[1275,17.5,794,17,[1.9,.95,.35],.6,null],[1251,17.5,808,17,[1.9,.95,.35],.6,null],[1275,17.5,808,17,[1.9,.95,.35],.6,null],
 [1254,16,814,17,[.25,1.0,1.35],.7,[1254,14,818],()=>usWach()?0:1],[1272,16,814,17,[.25,1.0,1.35],.7,[1272,14,818],()=>usWach()?0:1],
 [1263,17,813,21,[1.9,1.3,.7],.6,null,()=>usWach()?1:0],[1256.5,14,805.5,13,[.3,1.0,1.2],.5,[1256,10,805],()=>usWasser()?1:0]]};
MOODS.unterstadt={h:[.10,.14,.14],z:[.03,.05,.06],s:[.25,.25,.24],a:[.07,.08,.08],b:[.10,.13,.13],g:[.5,.35,.2],f:300,d:[-.62,.40,.42]};
function usBau(){
  const T=(m,x,z,r,at,wenn)=>{oTeil(m,x,10,z,r,at,75,m==='us_rohre'?20:8);NH.teile[NH.teile.length-1].wenn=wenn};
  [1247,1278].forEach((x,a)=>{for(let i=0;i<4;i++){const z=790+7*i,at=[x,11,z],frueh=(i+a)%2===0;if(z>809)continue;
    T('us_koje',x+.5,z+.5,0,at,()=>frueh||usWach());T('us_kojeleer',x+.5,z+.5,0,at,()=>!frueh&&!usWach())}
    box(x-2,10,809,x+2,17,813,0)});
  for(const x of [1253,1272])T('us_rohre',x+.5,802.5,0,[x,22,802]);
  for(let i=0;i<12;i++){const x=1246+i*3;box(x,10,817,x+1,17,819,DUNKEL);T('us_kapsel',x+1,818.4,'n',[x,14,818],()=>!usWach());T('us_kapselauf',x+1,818.4,'n',[x,14,818],usWach)}
  usEingang();box(1255,10,804,1257,11,806,DUNKEL);T('us_brunnen',1256.5,805.5,'w',[1256,10,805]);
}
function usEingang(){
  // Der alte Pfosten bei x 1259 fällt der Straße daneben zum Opfer
  box(1260,26,759,1260,40,759,STEEL);oTeil('us_tor',1266,29,759.5,'n',[1273,30,759],140,16);oTeil('us_treppe',1266.5,29,762,'n',[1260,29,760],110,24);
  for(const [m,x,z] of [['us_rwasser',1255,798],['us_rkapsel',1271,798],['us_rstrom',1263,811]])oTeil(m,x+.5,10,z+.5,'n',[x,13,z],60,6);
}
/* Drei Namenlose. Sie nennen sich nach ihrer Kapsel. Was sie sagen und wo sie stehen, hängt am Verteiler */
const US_LEUTE={
 vier:['Vier',[1259.5,807],[1260,805.5],'wirtin',[.20,.34,.36],[.55,.52,.44]],
 neun:['Neun',[1252.5,796.5],[1252.5,796.5],'meister',[.36,.30,.20],[.42,.38,.32]],
 elf:['Elf',[1270,814],[1273,804],'arbeiter',[.16,.20,.30],[.40,.42,.44]]};
const US_REDE={
 vier:{'':'Vier. So stand es auf der Kapsel, also heiße ich so. Einen Eimer am Tag haben wir. Für alle.',wasser:'Hörst du das? Das ist Wasser. Ich habe mir das Gesicht gewaschen und gewartet, ob ich es kenne.',schlaf:'Jetzt sind alle wach, und alle haben Durst. Ich sage nicht, dass es falsch war.',beide:'Wasser für alle, und alle sind da, um es zu trinken. Ich muss mehr Becher finden.'},
 neun:{'':'Die Zettel an der Koje sind Namen, die mir gefallen. Einer davon könnte meiner sein.',wasser:'Ich habe mich im Becken gesehen. Ich bin älter, als ich dachte.',schlaf:'Meine Koje ist weg. Da liegt jetzt einer und schläft. Richtig schläft, meine ich.',beide:'Ich habe mir einen Namen ausgesucht. Ich sage ihn dir, wenn ich mich daran gewöhnt habe.'},
 elf:{'':'Ich passe auf die Kapseln auf. In der dritten von links liegt eine Frau. Ich glaube, ich bin wegen ihr hier.',wasser:'Du hast das Wasser genommen. Ich verstehe es. Ich bleibe trotzdem hier stehen.',schlaf:'Sie ist aufgewacht. Sie hat mich angesehen und gefragt, wer ich bin. Ich wusste es auch nicht.',beide:'Sie ist wach. Wir haben ausgemacht, uns heute einfach neu kennenzulernen.'}};
let usStand=null;
function usInit(){
  for(const k in US_LEUTE){const [n,[x,z],,modell,a,b]=US_LEUTE[k];mensch('us_'+k,n,x,10.05,z,a,b,{fest:true,modell});D_['us_'+k]={s:()=>'a',n:{a:{t:()=>US_REDE[k][HABE.vesper?.strom||''],o:[['(Gehen)',null]]}}}}
  usStand=null;
}
function usStep(){
  const s=HABE.vesper?.strom||'',um=usStand!==s;usStand=s;if(!um&&US.k<.05)return;
  for(const k in US_LEUTE){const e=NPC['us_'+k];if(!e||e.hp<=0||e.alert>0)continue;
    if(um){const [x,z]=US_LEUTE[k][s?2:1];Object.assign(e,{x,z,y:10.05,hx:x,hz:z,tx:x,tz:z,vx:0,vz:0})}
    const nah=Math.hypot(pl.x-e.x,pl.z-e.z)<13,[x,z]=nah?[pl.x,pl.z]:k==='elf'?[1253,818]:k==='vier'?[1256,805]:[1249,796];e.yaw=Math.atan2(-(x-e.x),-(z-e.z))}
}
function usBild(){
  if(US.k<.05||!usWasser()||!V[idx(1256,10,805)])return;const t=performance.now()*.001;
  cube(1256.5,12.02,805.5,4,.06,4,QT,[.10,.42,.50],.25);
  for(let j=0;j<5;j++){const f=(t*1.6+j/5)%1;kugel(1255.15,14.6-2.5*f*f,805.5,.1,.22,.1,QT,[.5,.85,.95],.6)}
  klang('usWasser','l_dampf',1256,12,805,.10,.8,{bus:TA,ref:9});
}
