'use strict';
/* Unterstadt: Kojen, zwölf Kapseln, Rohre und Brunnen aus blender/unterstadt.py, dazu Licht und Dunst.
   Was du am Verteiler entscheidest, bleibt sichtbar: Wasser im Becken, offene Kapseln, leere Kojen füllen sich. */
const usModelle=()=>({us_koje:US_KOJE_MESH,us_kojeleer:US_KOJELEER_MESH,us_kapsel:US_KAPSEL_MESH,us_kapselauf:US_KAPSELAUF_MESH,us_rohre:US_ROHRE_MESH,us_brunnen:US_BRUNNEN_MESH});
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
  box(1255,10,804,1257,11,806,DUNKEL);T('us_brunnen',1256.5,805.5,'w',[1256,10,805]);
}
function usBild(){
  if(US.k<.05||!usWasser()||!V[idx(1256,10,805)])return;const t=performance.now()*.001;
  cube(1256.5,12.02,805.5,4,.06,4,QT,[.10,.42,.50],.25);
  for(let j=0;j<5;j++){const f=(t*1.6+j/5)%1;kugel(1255.15,14.6-2.5*f*f,805.5,.1,.22,.1,QT,[.5,.85,.95],.6)}
  klang('usWasser','l_dampf',1256,12,805,.10,.8,{bus:TA,ref:9});
}
