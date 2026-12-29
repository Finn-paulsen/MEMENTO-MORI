'use strict';
/* Explosionen in Schichten, Druckwelle, Funken, Ruß und die Stoffregeln: Gas, Wasser, Dampf, Kälte, Hitze */
const RAUSCH=`float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h3(i.xyx),h3((i+vec2(1,0)).xyx),f.x),mix(h3((i+vec2(0,1)).xyx),h3((i+vec2(1,1)).xyx),f.x),f.y);}`;
const VS_PT2=()=>FSH+`layout(location=0)in vec4 p;layout(location=1)in vec4 c;layout(location=2)in vec4 d;uniform mat4 uVP;uniform float uH;out vec4 vC;flat out vec4 vD;void main(){vC=c;gl_Position=uVP*vec4(p.xyz,1.);float s=p.w*uH/max(gl_Position.w,.1);gl_PointSize=min(s,900.);vD=vec4(d.xyz,s);}`;
const FS_PT2=()=>FSH+TIEF+RAUSCH+`in vec4 vC;flat in vec4 vD;uniform sampler2D uSd;uniform vec3 uSs,uSC,uA1;uniform vec3 uPx;out vec4 o;void main(){vec2 d=gl_PointCoord*2.-1.;d.y=-d.y;float r=dot(d,d);if(r>1.)discard;
 if(vD.z>.5){o=vec4(vC.rgb,vC.a*smoothstep(.62,.9,r)*smoothstep(1.,.92,r));return;}float n=.5;if(vD.w>14.){float s=vD.x*97.;n=vn(d*1.5+s)*.55+vn(d*3.6+s*1.7)*.3+vn(d*7.8-s)*.15;}
 float a=smoothstep(0.,.6,1.-r+(n-.5)*1.1)*(1.-smoothstep(.75,1.,r));vec3 m=vec3(d,sqrt(max(0.,1.-r)));vec3 c=vC.rgb*(.62+.55*max(0.,dot(m,uSs))+.25*(n-.5));if(vC.r<.92||vC.b>.6)c*=min(uA1*1.3+uSC*.42+.06,vec3(1.5));
 if(vD.y>0.){float t=clamp(vD.y*(1.2-r*.55)+(n-.5)*.9,0.,1.3);vec3 f=mix(vec3(.75,.10,.01),vec3(1.7,.72,.14),smoothstep(.3,.75,t));f=mix(f,vec3(2.8,2.1,1.1),smoothstep(.8,1.2,t));c=mix(c,f,smoothstep(.12,.38,t));}
 if(uPx.z>.5){float z=lin(texture(uSd,gl_FragCoord.xy*uPx.xy).r),v=lin(gl_FragCoord.z);a*=clamp((z-v)/clamp(v*.02,.6,5.),0.,1.);}o=vec4(c,vC.a*a);}`;
const FUNKEN=[],DRUCK=[],GAS=[],NASS=new Map(),HEISS=new Map(),PILZ=[];
const heiss=(x,y,z,vx,vy,vz,s,g,life,h,c,a)=>{if(parts.length<MAXP)parts.push({x,y,z,vx,vy,vz,s,g,life,max:life,c:c||[.10,.09,.09],a:a||.9,h})};
const ring=(x,y,z,s,g,life,c,a)=>{if(parts.length<MAXP)parts.push({x,y,z,vx:0,vy:0,vz:0,s,g,life,max:life,c,a,ty:1})};
function funken(x,y,z,n,v,c,life){for(let i=0;i<n&&FUNKEN.length<420;i++){const a=R()*6.28,b=R()*1.9-.55,k=Math.sqrt(Math.max(0,1-b*b)),s=v*(.35+R());FUNKEN.push({x,y,z,vx:Math.cos(a)*k*s,vy:b*s+v*.25,vz:Math.sin(a)*k*s,t:(life||1)*(.5+R()),c:c||[1,.62,.2]})}}
/* Jede Sprengart hat ihren eigenen Ablauf */
const ART={tnt:{f:1,rauch:1,hart:1,l:[9,5.5,2.4]},benzin:{f:1.9,rauch:1.3,hart:.35,l:[9,4,1.2]},gas:{f:1.4,rauch:.3,hart:.7,l:[6,6,9]},strom:{f:0,rauch:.25,hart:.6,l:[4,7,14]},dampf:{f:0,rauch:0,hart:.6,l:[2,2,2.2]},atom:{f:2.6,rauch:2,hart:2,l:[20,17,12]}};
function knall(x,y,z,r,art){const A=ART[art]||ART.tnt,q=Math.min(1,.35+300/(parts.length+300)),d=Math.hypot(x-cx0,y-cy0,z-cz0),K=(n,f)=>{for(let i=0;i<n*q;i++){const a=R()*6.28,b=R()*2-1,k=Math.sqrt(1-b*b);f(Math.cos(a)*k,b,Math.sin(a)*k,R())}};
  flash(x,y+2,z,A.l,r*7.5,.42);ruck=Math.min(1.6,ruck+A.hart**.5*r*.13/(1+Math.pow(d/70,1.6)));if(d<r*4){blend=Math.max(blend,.5*(1-d/(r*4)));blendC=art==='strom'?[.7,.85,1]:[1,.93,.8];if(d<r*3)DUMPF.v=Math.max(DUMPF.v,1-d/(r*3))}
  // 1 Blitz, 2 Druckring
  heiss(x,y+1,z,0,0,0,r*1.7,r*9,.09,art==='strom'?0:2,art==='strom'?[.8,1.4,2.6]:[2,1.8,1.2],1);ring(x,y+1,z,r*1.2,r*26,.24,art==='strom'?[.6,.9,1.6]:[1,.96,.9],.34*A.hart+.08);
  if(art==='strom')for(let i=0;i<7;i++){const a=R()*6.28,l=r*(1+R()*1.6);blitz([x,y,z],[x+Math.cos(a)*l,y+(R()-.2)*l,z+Math.sin(a)*l])}
  if(art==='dampf')K(30,(a,b,c,t)=>puff(x+a*r*.4,y+b*r*.4,z+c*r*.4,a*r*7*(.5+t),b*r*5+8,c*r*7*(.5+t),r*.45,r*1.1,1.4+t*1.6,[.88,.89,.92],.5));
  // 3 Feuerball: schnell hinaus, bremst, kühlt zu Rauch
  if(A.f){K(9*A.f,(a,b,c,t)=>heiss(x+a*r*.25,y+b*r*.2,z+c*r*.25,a*r*(4.5+t*4),b*r*3.6+r*1.6,c*r*(4.5+t*4),r*(.45+t*.35),r*(1.1+t),.55+t*.5+A.f*.14,1.35));K(7*A.f,(a,b,c,t)=>spaeter(.05+t*.09,()=>heiss(x+a*r*.7,y+Math.abs(b)*r*.7,z+c*r*.7,a*r*2.4,r*(1.3+t*2),c*r*2.4,r*.5,r*1.2,.8+t*.8,1.15)))}
  if(art==='benzin')K(12,(a,b,c,t)=>spaeter(.1+t*.22,()=>heiss(x+a*r,y+t*r,z+c*r,a*r*1.4,r*(2.2+t*1.6),c*r*1.4,r*.6,r*.9,1.1+t*.7,1.2)));
  // 4 Funken und rauchende Brocken
  funken(x,y,z,(art==='benzin'||art==='dampf'?8:26)*q,r*7,art==='strom'?[.5,.8,1.6]:undefined,1.1);
  if(A.hart>.5)for(let i=0;i<4*q;i++){const a=R()*6.28,s=r*(4+R()*4);debris(x,y+1,z,Math.cos(a)*s,r*(4+R()*4),Math.sin(a)*s,1.3,CHAR,2.6);deb[deb.length-1].fahne=2.2}
  // 5 Staubring am Boden, 6 stehender Rauch
  const gy=ray(x,y,z,0,-1,0,r*1.6),by=gy?gy.y+1:0;if(gy)K(18,(a,b,c,t)=>puff(x+a*r*.8,by+t*2,z+c*r*.8,a*r*(9+t*6),2+t*5,c*r*(9+t*6),r*.28,r*.55,1.2+t*1.2,DUST,.42));
  if(A.rauch)K(10*A.rauch,(a,b,c,t)=>spaeter(.18+t*.3,()=>{puff(x+a*r*.6,y+r*.3+t*r*.6,z+c*r*.6,a*r*.9,r*(1.2+t),c*r*.9,r*.6,r*.42,2.4+t*2.6,i2(t),.5);const o=parts[parts.length-1];if(o)o.up=r*.35}));
  if(r>=7||art==='gas')DRUCK.push({x,y,z,r:r*.7,m:Math.min(150,r*(A.hart>1?14:7)),k:Math.min(1.4,r/11)*Math.max(.5,A.hart),j:null,art});if(DRUCK.length>9)DRUCK.shift();
  if(art!=='dampf'&&art!=='strom')russ(x,y,z,r)}
const i2=t=>t<.5?SMOKE:[.2,.17,.16];
const RUSSM=new Uint8Array(256);function russInit(){for(let i=0;i<256;i++)RUSSM[i]=i;for(const m of[CONC,WHITE,PULTG])RUSSM[m]=RUSS;RUSSM[BRICK]=RUSSM[ROOF]=RUSSB;for(const m of[PLANK,WOOD,CRATE,BIRCH,CARPET])RUSSM[m]=CHAR;for(const m of[GRASS,HEATH,FIELD,PATH,SAND,GRAVEL])RUSSM[m]=ASH}
function russ(x,y,z,r){const e=r*1.33;let n=0;for(let i=0;i<r*26;i++){const a=R()*6.28,b=R()*2-1,k=Math.sqrt(1-b*b),h=ray(x,y,z,Math.cos(a)*k||1e-4,b||1e-4,Math.sin(a)*k||1e-4,e);if(!h||h.t<.6)continue;const X=Math.floor(h.x-h.nx*.5),Y=Math.floor(h.y-h.ny*.5),Z=Math.floor(h.z-h.nz*.5);if(X<2||Z<2||Y<2||X>W-3||Z>D-3||Y>H-3)continue;for(const o of[0,1,-1,W,-W,WD])if(!o||R()<.5){const j=idx(X,Y,Z)+o,m=V[j];if(RUSSM[m]!==m){V[j]=RUSSM[m];n++}}}if(n)markBox(x-e,y-e,z-e,x+e,y+e,z+e)}
/* Druckwelle: läuft hinaus, legt Gras um, lässt Scheiben reihenweise platzen */
function*glasSuche(w){const m=w.m|0,M=new Map(),x0=Math.max(2,w.x-m|0),x1=Math.min(W-3,w.x+m|0),z0=Math.max(2,w.z-m|0),z1=Math.min(D-3,w.z+m|0),y0=Math.max(4,w.y-26|0),y1=Math.min(H-2,w.y+70|0);let c=0;
  for(let y=y0;y<=y1;y+=2)for(let z=z0;z<=z1;z++){for(let x=x0+(z&1);x<=x1;x+=2){const v=V[idx(x,y,z)];if(v===GLASS||v===DGLASS){const k=(x>>2)+((z>>2)<<10)+((y>>3)<<20);if(!M.has(k)){const d=Math.hypot(x-w.x,y-w.y,z-w.z);if(d<m)M.set(k,{x:x&~3,y:y&~7,z:z&~3,d})}}}if(++c%60===0)yield}
  w.g=[...M.values()].sort((a,b)=>a.d-b.d).slice(0,90)}
function druckStep(dt){for(let i=DRUCK.length-1;i>=0;i--){const w=DRUCK[i];if(!w.j)w.j=glasSuche(w);const t=performance.now();while(!w.g&&performance.now()-t<1)w.j.next();w.r+=dt*420;let n=0;
    while(w.g&&w.g.length&&w.g[0].d<w.r&&n++<6){const g=w.g.shift(),wa=ray(w.x,w.y,w.z,(g.x+2-w.x)/(g.d||1)||1e-4,(g.y+4-w.y)/(g.d||1)||1e-4,(g.z+2-w.z)/(g.d||1)||1e-4,g.d-4);if(wa&&R()<.72)continue;scheibe(g.x,g.y,g.z,w)}
    if(w.r>w.m&&(!w.g||!w.g.length))DRUCK.splice(i,1)}}
function scheibe(X,Y,Z,w){let n=0;for(let y=Y;y<Y+8;y++)for(let z=Z;z<Z+4;z++)for(let x=X;x<X+4;x++){const i=idx(x,y,z),m=V[i];if(m!==GLASS&&m!==DGLASS)continue;V[i]=0;n++;if(R()<.3){const l=w?Math.hypot(x-w.x,z-w.z)||1:1,k=w?26:6;debris(x+.5,y+.5,z+.5,(w?(x-w.x)/l*k:0)+(R()-.5)*12,R()*9,(w?(z-w.z)/l*k:0)+(R()-.5)*12,.3+R()*.35,m,3)}}if(n){markBox(X,Y,Z,X+3,Y+7,Z+3);ton('bruch_glas',X,Y,Z,{v:.9,ref:46,min:.05})}return n}
/* ------------------------------------------------------------ Stoffregeln */
function gasAus(x,y,z,a){for(const g of GAS)if(Math.hypot(g.x-x,g.y-y,g.z-z)<22){g.a=Math.min(90,g.a+a);return g}if(GAS.length<12){const g={x,y,z,a,t:0};GAS.push(g);return g}}
const gasR=g=>4+Math.sqrt(g.a)*3;
function gasZuenden(x,y,z,r){for(let i=GAS.length-1;i>=0;i--){const g=GAS[i];if(Math.hypot(g.x-x,g.y-y,g.z-z)>gasR(g)+(r||0))continue;GAS.splice(i,1);const k=clamp(5+Math.sqrt(g.a)*1.4,6,17);merk('Gas + Funke','Der ganze Raum ist weg.');explode(g.x,g.y+1,g.z,k,'gas');if(g.a>30)for(let j=0;j<2;j++)spaeter(.12+j*.1,()=>explode(g.x+(R()-.5)*k*1.6,g.y+1,g.z+(R()-.5)*k*1.6,k*.65,'gas'));return true}return false}
// Wasser löscht, macht nass, und auf Glut wird es zu Dampf
function wasserAuf(x,y,z,r){let n=0;const h=[];for(const[k,c]of FE)if(Math.hypot(c.x-x,(c.y-y)*.7,c.z-z)<r){FE.delete(k);n++;if(n%3===0)puff(c.x+1,c.y+2,c.z+1,(R()-.5)*8,9,(R()-.5)*8,3,7,1.6,[.8,.8,.84],.4)}
  for(const[k,g]of HEISS)if(Math.hypot(g.x-x,g.y-y,g.z-z)<r){HEISS.delete(k);if(V[k]===GLUT)V[k]=ROST;markBox(g.x,g.y,g.z,g.x,g.y,g.z);n+=2;puff(g.x,g.y+1,g.z,(R()-.5)*10,12,(R()-.5)*10,2,8,1.4,[.85,.85,.88],.45)}
  for(const[k,b]of BZ)if(Math.hypot(b.x-x,b.y-y,b.z-z)<r*.6)BZ.delete(k);const q=zk(x,y,z);if(NASS.size<900)NASS.set(q,{x:x&~1,y:y&~1,z:z&~1,t:25});for(const e of foes)if(e.hp>0&&Math.hypot(e.x-x,e.y+3-y,e.z-z)<r+1){e.burn=0;e.nass=12}if(n){ton('l_dampf' in TB?'zuendung':'zuendung',x,y,z,{v:.35,r:1.9,min:.15});dampfIn(x,y,z,n)}return n}
// Dampf im geschlossenen Raum: Der Druck steigt, bis die schwächste Wand fliegt
let kessel=null;function dampfIn(x,y,z,n){if(kessel&&Math.hypot(kessel.x-x,kessel.z-z)<40){kessel.p+=n;kessel.t=0}else kessel={x,y:y+3,z,p:n,t:0};if(kessel.p<34)return;const k=kessel;kessel=null;const S=new Set(),q=[[k.x|0,k.y|0,k.z|0]];let wand1=null,offen=false;
  while(q.length&&S.size<5200){const[a,b,c]=q.pop(),i=idx(a,b,c);if(S.has(i))continue;S.add(i);if(b>=H-3||a<3||c<3||a>W-4||c>D-4){offen=true;break}for(const[u,v,w]of[[2,0,0],[-2,0,0],[0,2,0],[0,-2,0],[0,0,2],[0,0,-2]]){const j=idx(a+u,b+v,c+w);if(!V[j])q.push([a+u,b+v,c+w]);else if(!v&&V[j]>TERR&&(!wand1||HARD[V[j]]>HARD[V[idx(...wand1)]]))wand1=[a+u,b+v,c+w]}}
  if(!offen&&S.size<5200&&wand1){merk('Wasser + Glut + geschlossener Raum','Der Dampf nimmt die Wand mit.');explode(...wand1,9,'dampf')}}
// Kälte: Material wird sprödes Eis, Wasser trägt
function frost(x,y,z,r){let n=0;const R2=r*r;for(let b=Math.max(2,y-r|0);b<=y+r&&b<H-2;b++)for(let c=Math.max(2,z-r|0);c<=z+r&&c<D-2;c++)for(let a=Math.max(2,x-r|0);a<=x+r&&a<W-2;a++){if((a+.5-x)**2+(b+.5-y)**2+(c+.5-z)**2>R2)continue;const i=idx(a,b,c),m=V[i];if(!m){if(b===WL-1&&GM[c*W+a]===1){V[i]=EIS;n++}continue}if(m===EIS||panzer(a,b,c)||m<=ROCK||m<=TERR&&R()<.8)continue;V[i]=EIS;n++}
  if(n)markBox(x-r,y-r,z-r,x+r,y+r,z+r);for(const[k,c]of FE)if(Math.hypot(c.x-x,c.y-y,c.z-z)<r+2)FE.delete(k);for(const e of foes)if(e.hp>0&&Math.hypot(e.x-x,e.y+3-y,e.z-z)<r+2.5){e.burn=0;if(!e.boss)e.eis=6;e.taumel=Math.max(e.taumel||0,e.boss?.5:6)}return n}
// Strom sucht sich Wasser und Metall
function stromIn(x,y,z){const nah=(o,l)=>Math.hypot(o.x-x,o.y-y,o.z-z)<l;let q=[[x,y,z]],hit=0;const im=wet(x,y-1,z)||NASS.has(zk(x,y,z));if(im){for(const c of NASS.values())if(nah(c,46)&&R()<.4&&q.length<7){blitz(q[q.length-1],[c.x+1,c.y+1,c.z+1]);q.push([c.x+1,c.y+1,c.z+1])}for(const e of foes)if(e.hp>0&&Math.hypot(e.x-x,e.z-z)<60&&(e.nass>0||wet(e.x,e.y+1,e.z)||NASS.has(zk(e.x,e.y+.5,e.z)))){blitz(q[R()*q.length|0],[e.x,e.y+4,e.z]);hurtFoe(e,90,[0,14,0],'tesla');e.taumel=2;hit++}if(hit>1)merk('Wasser + Strom','Alle, die darin stehen, haben ein Problem.')}gasZuenden(x,y,z,3);for(const c of BZ.values())if(nah(c,5)){anzuenden(c.x,c.y,c.z);break}}
// Hitze macht Stahl weich
function gluehen(x,y,z,d){const k=idx(x,y,z),m=V[k];if(m!==METAL&&m!==STEEL&&m!==ROST||panzer(x,y,z))return;V[k]=GLUT;HEISS.set(k,{x,y,z,t:d||14});markBox(x,y,z,x,y,z)}
let stfT=0;function stoffStep(dt){druckStep(dt);for(let i=FUNKEN.length-1;i>=0;i--){const o=FUNKEN[i];o.t-=dt;if(o.t<=0){FUNKEN[i]=FUNKEN[FUNKEN.length-1];FUNKEN.pop();continue}o.vy-=52*dt;const nx=o.x+o.vx*dt,ny=o.y+o.vy*dt,nz=o.z+o.vz*dt;if(solid(Math.floor(nx),Math.floor(ny),Math.floor(nz))){o.vy*=-.45;o.vx*=.6;o.vz*=.6;o.t-=.15;if(R()<.02)anzuenden(nx,ny,nz)}else{o.x=nx;o.y=ny;o.z=nz}}
  for(const o of deb)if(o.fahne>0&&!o.rest){o.fahne-=dt;if(R()<dt*40)heiss(o.x,o.y,o.z,0,2,0,1.1,2.4,.8,o.fahne>1.4?.9:.2)}
  for(let i=PILZ.length-1;i>=0;i--){const p=PILZ[i];p.t+=dt;const h=Math.min(150,p.t*26),a=R()*6.28;if(R()<dt*30){heiss(p.x+(R()-.5)*16,p.y+R()*h*.8,p.z+(R()-.5)*16,0,10,0,14,3,5,p.t<7?.7:0,[.16,.13,.12],.6)}if(R()<dt*34){const q=22+Math.min(46,p.t*5);heiss(p.x+Math.cos(a)*q*R(),p.y+h+(R()-.3)*24,p.z+Math.sin(a)*q*R(),Math.cos(a)*7,3,Math.sin(a)*7,24,3,7,p.t<9?.9-p.t*.07:0,[.20,.16,.14],.62)}if(p.t>p.d)PILZ.splice(i,1)}
  if((stfT+=dt)<.2)return;const h=stfT;stfT=0;for(const[k,c]of NASS)if((c.t-=h)<=0)NASS.delete(k);if(kessel&&(kessel.t+=h)>5)kessel=null;
  for(const[k,c]of HEISS){if((c.t-=h)<=0){HEISS.delete(k);if(V[k]===GLUT){V[k]=ROST;markBox(c.x,c.y,c.z,c.x,c.y,c.z)}}}
  for(let i=GAS.length-1;i>=0;i--){const g=GAS[i];g.t+=h;g.a-=h*(raum>.35?.15:1.3);if(g.a<=0){GAS.splice(i,1);continue}const q=gasR(g);if(Math.hypot(g.x-pl.x,g.z-pl.z)<200)for(let j=0;j<2;j++)puff(g.x+(R()-.5)*q*1.6,g.y+R()*5,g.z+(R()-.5)*q*1.6,0,1,0,4,2,1.6,[.62,.68,.32],.13);let f=false;for(const c of FE.values())if(Math.hypot(c.x-g.x,c.y-g.y,c.z-g.z)<q){f=true;break}if(f)gasZuenden(g.x,g.y,g.z,1)}
  if(FE.size){let n=0;for(const c of FE.values()){if(c.t<3||R()>.12)continue;if(++n>24)break;const x=c.x+(R()*6|0)-2,y=c.y+(R()*7|0)-1,z=c.z+(R()*6|0)-2;if(x>2&&z>2&&y>2&&x<W-3&&z<D-3&&y<H-3){const m=V[idx(x,y,z)];if(m===METAL||m===STEEL){gluehen(x,y,z);if(R()<.2)checks.push([x-2,y-2,z-2,x+2,y+2,z+2])}else if(m===EIS){V[idx(x,y,z)]=0;markBox(x,y,z,x,y,z)}}}}
  for(const e of foes){if(e.nass>0)e.nass-=h;if(e.eis>0){e.eis-=h}}}
function stoffBild(){for(const o of FUNKEN){const l=Math.hypot(o.vx,o.vy,o.vz)||1,s=Math.min(3,l*.035);cube(o.x,o.y,o.z,o.d||.13,o.d||.13,o.d?.12+s*.5:.3+s,qmul(qy(Math.atan2(o.vx,o.vz)),qx(-Math.asin(clamp(o.vy/l,-1,1)))),o.c,Math.min(3,o.t*5))}
  for(const e of foes)if(e.eis>0&&e.hp>0)cube(e.x,e.y+3.8,e.z,3.4,7.8,2.6,qy(e.yaw),PAL[EIS],-1)}
const druckF=new Float32Array(8);function druckU(P){druckF.fill(0);const n=DRUCK.length;for(let i=0;i<2&&i<n;i++){const w=DRUCK[n-1-i];druckF.set([w.x,w.z,w.r,w.k*clamp(1.2-w.r/w.m,0,1)],i*4)}gl.uniform4fv(P.u.uDr,druckF)}
/* Notizbuch der Kettenreaktionen */
const BUCH={};try{Object.assign(BUCH,JSON.parse((localStorage.getItem('schutt-buch')||'{}').replaceAll('Krahl','Thorn')))}catch(e){}
function merk(n,t){if(BUCH[n]||BENCH||!ready)return;BUCH[n]=t;try{localStorage.setItem('schutt-buch',JSON.stringify(BUCH))}catch(e){}const e=$('#notiz');if(e){e.innerHTML='';const b=document.createElement('b'),s=document.createElement('span');b.textContent='Notiert: '+n;s.textContent=t;e.append(b,s);e.style.opacity=1;clearTimeout(merk.t);merk.t=setTimeout(()=>e.style.opacity=0,5200)}ton('papier',undefined,0,0,{v:.6})}
/* Kernschmelze: erst Stille, dann Weiß, dann die Welle, dann der Pilz */
function kernschmelze(){if(WS.tot)return;WS.tot=true;WS.P=0;RUF.ehre-=30;RUF.angst+=30;merke();merk('Kernschmelze','Man sieht sie aus jedem Winkel des Tals.');const{kx,kz,g}=WK;ton('energie_aus',undefined,0,0,{v:1,r:.5});if(AC){TM.gain.setTargetAtTime(.03,AC.currentTime,.05);TM.gain.setTargetAtTime(.9,AC.currentTime+1.85,.02)}funk('„Der Kern ist durch. Gott steh uns bei.“',5);
  spaeter(1.9,()=>{blend=1.9;blendC=[1,.98,.92];ruck=1.6;ton('explosion',kx,g,kz,{v:2,ref:500,r:.55,min:0});ton('explosion_fern',undefined,0,0,{v:1.2,r:.6,min:0});ton('einsturz',kx,g,kz,{v:1.5,ref:400});PILZ.push({x:kx,y:g+10,z:kz,t:0,d:150});DRUCK.push({x:kx,y:g+20,z:kz,r:10,m:150,k:1.8,j:null})
    ;for(let i=0;i<9;i++)spaeter(i*.24,()=>{const a=i*2.4,q=i?6+i*1.6:0;explode(kx+Math.cos(a)*q,g+(i<4?6:30),kz+Math.sin(a)*q,i<4?12:14,i<3?'atom':'tnt')});for(const e of foes)if(e.hp>0&&!e.ziv&&Math.hypot(e.x-kx,e.z-kz)<60)hurtFoe(e,300,[(e.x-kx)*2,30,(e.z-kz)*2])});
  spaeter(3.6,()=>{setMood('asche');for(let i=0;i<40;i++)anzuenden(kx+(R()-.5)*44,g+R()*4,kz+(R()-.5)*44,{kleb:20+R()*30})});
  spaeter(8,()=>talk(['Der Kern ist geschmolzen. Im ganzen Tal geht das Licht aus.',5],['Um das Werk herum tickt der Geigerzähler. Bleib nicht lange.',5]))}
