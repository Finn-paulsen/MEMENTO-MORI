'use strict';
/* --------------------------------------------------------- Chunk-Meshing */
const chunks=[];for(let y=0;y<MMHost.CH;y++)for(let z=0;z<MMHost.CD;z++)for(let x=0;x<MMHost.CW;x++)chunks.push({x:x*32,y:y*32,z:z*32,n:0,vao:null,buf:null,dirty:true});
const dirty=new Set(chunks),FERN=[];
// Fernes Land rechnen Hilfsprozesse aus; das Hauptprogramm lädt nur fertige Flächen hoch
const HELF=[],FERTIG=[];let unterwegs=0;
function helfer(){try{const u=URL.createObjectURL(new Blob([`const ST=[1,34*34,34],MASK=new Int32Array(1024),OUT=new Uint32Array(400000);${flaechen};onmessage=e=>{const n=flaechen(e.data.P,ST,MASK,OUT),a=OUT.slice(0,n);postMessage({k:e.data.k,v:e.data.v,a,P:e.data.P},[a.buffer,e.data.P.buffer])}`],{type:'text/javascript'}));
  for(let i=0;i<Math.min(4,Math.max(1,(navigator.hardwareConcurrency||4)-2));i++){const w=new Worker(u);w.frei=Array.from({length:10},()=>new Uint8Array(34*34*34));w.onmessage=e=>{unterwegs--;w.frei.push(e.data.P);FERTIG.push(e.data)};w.onerror=()=>{HELF.length=0};HELF.push(w)}}catch(e){HELF.length=0}}
/* Fernstufe: je 2x2x2 Chunks werden mit halber Feinheit zu einem Block zusammengefasst */
const LODD=560,GR=[],LBX=MMHost.CW>>1,LBZ=MMHost.CD>>1,LBY=MMHost.CH+1>>1,LNEU=new Set();
for(let y=0;y<LBY;y++)for(let z=0;z<LBZ;z++)for(let x=0;x<LBX;x++){const g={x:x*64,y:y*64,z:z*64,lod:true,n:0,vao:null,buf:null,k:GR.length,kids:[]};for(let b=0;b<2;b++)for(let c=0;c<2;c++)for(let a=0;a<2;a++)if(y*2+b<MMHost.CH)g.kids.push(chunks[((y*2+b)*MMHost.CD+z*2+c)*MMHost.CW+x*2+a]);GR.push(g)}
function holG(g,P){let o=0,any=0,all=1;const zelle=(X,Y,Z)=>{if(Y>=MMHost.H)return 0;if(X<0||Z<0||Y<0||X>=MMHost.W||Z>=MMHost.D)return 1;let i=idx(X,Y,Z)+MMHost.WD,n=0,m=0;if(Y+1>=MMHost.H)i-=MMHost.WD;for(let q=0;q<2;q++,i-=MMHost.WD){let v;if(v=V[i]){n++;m=m||v}if(v=V[i+1]){n++;m=m||v}if(v=V[i+MMHost.W]){n++;m=m||v}if(v=V[i+MMHost.W+1]){n++;m=m||v}}return m>=57?0:n>(m>MMHost.TERR?1:2)?m:0};
  for(let y=-1;y<33;y++)for(let z=-1;z<33;z++)for(let x=-1;x<33;x++){const X=g.x+x*2,Y=g.y+y*2,Z=g.z+z*2;let v=zelle(X,Y,Z);
    // Schürze am Blockrand, damit zwischen fein und grob keine Ritzen klaffen
    if(v&&(x<0||z<0||x>31||z>31)&&!(zelle(X,Y+2,Z)&&zelle(X,Y+4,Z)))v=0;P[o++]=v;if(v)any=1;else all=0}
  return any&&!all}
function gmesh(g){g.ver=(g.ver||0)+1;hoch(g,OUT,holG(g,P)?flaechen(P,ST,MASK,OUT):0);g.da=true}
let fernT=0,NAHL=[],fernP=0;
function fernStep(t0,ms){
  while(FERTIG.length&&performance.now()-t0<ms){const d=FERTIG.pop(),c=d.k<0?GR[-1-d.k]:chunks[d.k];if((c.ver||0)===d.v){hoch(c,d.a,d.a.length);c.da=true}}
  // Zerstörtes auch in der Ferne zeigen: ein Block je Bild, bei teurer Physik nur jedes achte Bild
  if(LNEU.size&&(pwT<5||++fernP%8===0))for(const g of LNEU)if(Math.hypot(g.x+32-cx0,g.z+32-cz0)>LODD-120){LNEU.delete(g);gmesh(g);break}
  if(--fernT<0){fernT=30;const d2=c=>(c.x+16-cx0)**2+(c.z+16-cz0)**2;NAHL=FERN.filter(c=>!c.da&&!c.ver&&d2(c)<(LODD+130)**2).sort((a,b)=>d2(b)-d2(a));if(!NAHL.length)fernT=60}
  while(NAHL.length&&performance.now()-t0<ms){const c=NAHL[NAHL.length-1];if(c.da||c.ver){NAHL.pop();continue}if(!HELF.length){NAHL.pop();mesh(c);continue}
    if(!schick(c,((c.y>>5)*MMHost.CD+(c.z>>5))*MMHost.CW+(c.x>>5)))break;NAHL.pop()}}
function schick(c,k){const w=HELF.find(w=>w.frei.length);if(!w)return false;const P=w.frei.pop();c.ver=1;if(!(k<0?holG(c,P):holP(c,P))){c.da=true;w.frei.push(P);return true}unterwegs++;w.postMessage({k,v:1,P},[P.buffer]);return true}
// Beim Start: Chunks ganz unter der Erde oder hoch in der Luft haben keine Flächen
function leer(c){
  // Archivgeschosse unter dem Berg und Abluftkamine oberhalb der normalen Baugrenze
  const rand=c.lod?66:34;
  if(c.x+rand>=1030&&c.x<=1345&&c.z+rand>=940&&c.z<=1230)return false;
  if(c.x+rand>=1580&&c.x<=1850&&c.z+rand>=1300&&c.z<=1495)return false;
  if(c.x+rand>=1090&&c.x<=1150&&c.z+rand>=400&&c.z<=680)return false;
  if(c.x+rand>=1360&&c.x<=1670&&c.z+rand>=90&&c.z<=250&&c.y<48)return false;
  if(c.x+rand>=600&&c.x<=700&&c.z+rand>=2250&&c.z<=2480&&c.y<80)return false;
  if((c.z+rand>=2680&&c.x+rand>=855&&c.x<=978&&c.y<=120)||(c.x+rand>=1880&&c.z+rand>=1170&&c.z<2200&&c.y<=56)||(c.x<=265&&c.z+rand>=1390&&c.z<1670&&c.y<=82))return false;
  // Landeplaetze stehen hoch ueber dem Meeresboden.
  if(c.z+rand>=2578&&c.y<=128&&((c.x+rand>=1476&&c.x<=1544&&c.z+rand>=2822&&c.z<=2878)||(c.x+rand>=1826&&c.x<=1894&&c.z<=2638)))return false;
  if(c.z+rand>=1938&&c.z<=2046&&c.y<50&&((c.x<=546&&c.x+rand>=524)||(c.x<=1071&&c.x+rand>=1049)))return false;
  if(c.z+rand>=2048&&c.y<=128&&(c.x+rand>=330&&c.x<=710&&c.z+rand>=2490&&c.z<=2725||c.x+rand>=1480&&c.x<=1840&&c.z<=2510||c.x+rand>=840&&c.x<=960&&c.z<=2250))return false;
  if(c.x<=1166&&c.x+rand>=994&&c.z<=406&&c.z+rand>=204&&c.y+rand>=32)return false;
  let a=255,b=0;for(let z=Math.max(0,c.z-1);z<=Math.min(MMHost.D-1,c.z+(c.lod?65:32));z++)for(let x=Math.max(0,c.x-1);x<=Math.min(MMHost.W-1,c.x+(c.lod?65:32));x++){const h=HM[z*MMHost.W+x];if(h<a)a=h;if(h>b)b=h}return c.y+(c.lod?70:33)<a||c.y-1>b+(c.x<1384&&c.x+(c.lod?65:33)>1348&&c.z<1690&&c.z+(c.lod?65:33)>1654?82:50)}
const P=new Uint8Array(34*34*34),ST=[1,34*34,34],MASK=new Int32Array(1024),OUT=new Uint32Array(400000);
// Ausschnitt samt Nachbarrand holen; liefert false, wenn es nichts zu sehen gibt
function holP(c,P){
  let o=0,any=0,all=1;
  for(let y=-1;y<33;y++)for(let z=-1;z<33;z++){const wy=c.y+y,wz=c.z+z;
    if(wy>=MMHost.H){for(let x=0;x<34;x++)P[o++]=0;all=0;continue}
    if(wy<0||wz<0||wz>=MMHost.D){for(let x=0;x<34;x++)P[o++]=1;continue}
    let i=idx(0,wy,wz)+c.x-1;for(let x=-1;x<33;x++,i++){const wx=c.x+x,v=wx<0||wx>=MMHost.W?1:V[i];P[o++]=v;if(v)any=1;else all=0}}
  if(MMHost.HT.length)MMHost.hautP(c,P);return any&&!all}
function flaechen(P,ST,MASK,OUT){let n=0;
  for(let d=0;d<6;d++){const ax=d>>1,s=d&1,sa=ST[ax],su=ST[(ax+1)%3],sv=ST[(ax+2)%3],nd=s?sa:-sa;
    for(let k=0;k<32;k++){let cnt=0,m=0;
      for(let v=0;v<32;v++){let p=1+34+34*34+k*sa+v*sv;for(let u=0;u<32;u++,p+=su,m++){const t=P[p],q=p+nd;
        if(t===0||t===255||P[q]!==0&&!(P[q]>=57&&t<57)){MASK[m]=0;continue}
        const l=P[q-su]?1:0,r=P[q+su]?1:0,b=P[q-sv]?1:0,f=P[q+sv]?1:0;
        const a0=l&b?0:3-l-b-(P[q-su-sv]?1:0),a1=r&b?0:3-r-b-(P[q+su-sv]?1:0),a2=l&f?0:3-l-f-(P[q-su+sv]?1:0),a3=r&f?0:3-r-f-(P[q+su+sv]?1:0);
        MASK[m]=t|a0<<8|a1<<10|a2<<12|a3<<14;cnt++}}
      if(!cnt)continue;
      for(let v=0;v<32;v++)for(let u=0;u<32;){const key=MASK[v*32+u];if(!key){u++;continue}
        const a0=key>>8&3,a1=key>>10&3,a2=key>>12&3,a3=key>>14&3;let w=1,h=1;
        if(a0===a1&&a2===a3)while(u+w<32&&MASK[v*32+u+w]===key)w++;
        if(a0===a2&&a1===a3)grow:while(v+h<32){for(let i=0;i<w;i++)if(MASK[(v+h)*32+u+i]!==key)break grow;h++}
        for(let j=0;j<h;j++)for(let i=0;i<w;i++)MASK[(v+j)*32+u+i]=0;
        const px=ax===0?k:ax===1?v:u,py=ax===0?u:ax===1?k:v,pz=ax===0?v:ax===1?u:k;
        OUT[n++]=(px|py<<5|pz<<10|d<<15|(w-1)<<18|(h-1)<<23)>>>0;OUT[n++]=key;u+=w}
    }}
  return n}
function mesh(c){if(MMHost.ready||warm)MMHost.lichtNeu(c);MMHost.laubAlt(c);c.ver=(c.ver||0)+1;hoch(c,OUT,holP(c,P)?flaechen(P,ST,MASK,OUT):0);c.da=true}
function hoch(c,OUT,n){
  if(n){OUT=MMHost.naturMesh(c,OUT,n);n=OUT.length}
  c.n=n>>1;
  if(n){if(!c.vao){c.vao=gl.createVertexArray();c.buf=gl.createBuffer();gl.bindVertexArray(c.vao);gl.bindBuffer(gl.ARRAY_BUFFER,c.buf);gl.enableVertexAttribArray(0);gl.vertexAttribIPointer(0,2,gl.UNSIGNED_INT,8,0);gl.vertexAttribDivisor(0,1);gl.bindVertexArray(null)}
    gl.bindBuffer(gl.ARRAY_BUFFER,c.buf);gl.bufferData(gl.ARRAY_BUFFER,OUT,gl.DYNAMIC_DRAW,0,n)}
}
function markBox(x0,y0,z0,x1,y1,z1){MMHost.naturNeu(x0,y0,z0,x1,y1,z1);if(MMHost.HT.length)MMHost.hautMark(x0,y0,z0,x1,y1,z1);x0=Math.max(0,x0-1)>>5;y0=Math.max(0,y0-1)>>5;z0=Math.max(0,z0-1)>>5;x1=Math.min(MMHost.W-1,x1+1)>>5;y1=Math.min(MMHost.H-1,y1+1)>>5;z1=Math.min(MMHost.D-1,z1+1)>>5;
  for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const k=(y*MMHost.CD+z)*MMHost.CW+x;dirty.add(chunks[k]);if(MMHost.ready)MMHost.spNeu.add(k);if(MMHost.ready)LNEU.add(GR[((y>>1)*LBZ+(z>>1))*LBX+(x>>1)]);if(pch.has(k))pdirty.add(k);if(kch.has(k))kdirty.add(k)}for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const t=MMHost.GT.get(z*MMHost.CW+x);if(t)t.old=true}if(MMHost.ready)navMark(x0*32+4,z0*32+4,x1*32+27,z1*32+27)}
