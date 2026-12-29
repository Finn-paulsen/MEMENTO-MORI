'use strict';
/* Fahren mit allen Autos, Truck mit Seilwinde und Fahrstuhl. Nutzt die Physik aus memento-mori.html.
   WAGEN enthält jedes Fahrzeug F: T Tafel, b Körper, S Fahrwerk, A Schaden. nimmAuto(F) macht eins zum aktuellen, danach
   zeigen wg, TS, VC, AU, vf und steer darauf. akt ist der gefahrene Wagen, truck bleibt immer der Truck der Geschichte. */
let wg=null,akt=null,AU=null,truck=null,VC=null,drive=false,rope=null,steer=0,ramT=0,camT=0,eng=null;
const WAGEN=[];function fahrzeug(T,b){const F={T,b,S:fwNeu(T),A:{T:0},vf:0,ramT:0,pushT:0,bumpT:0};b.keep=true;b.mass=T.masse;b.wagen=F;WAGEN.push(F);return F}
function nimmAuto(F){if(wg===F||!F)return;if(wg){wg.vf=vf;wg.ramT=ramT;wg.pushT=pushT;wg.bumpT=bumpT}wg=F;TS=F.S;VC=TS.r;AU=F.A;vf=F.vf;steer=TS.lenk;ramT=F.ramT;pushT=F.pushT;bumpT=F.bumpT;scrape=[]}
const faehrt=()=>drive&&wg===akt,istTruck=()=>wg.b===truck;
const TRUCK0={x:560,z:686,yaw:Math.PI/2},HITCH=[5,2,24.4],WHEEL=[[.3,4.5],[9.7,4.5],[.3,19.5],[9.7,19.5]];
function truckVox(){const v=[],p=(a0,b0,c0,a1,b1,c1,m)=>{for(let y=b0;y<=b1;y++)for(let z=c0;z<=c1;z++)for(let x=a0;x<=a1;x++)v.push([x,y,z,m])};
  p(1,0,0,8,1,23,CHAR);p(0,2,1,9,4,6,BLUE);p(0,2,0,9,2,0,METAL);p(0,3,0,9,4,0,BLUE);
  p(0,2,7,9,4,7,BLUE);p(0,2,13,9,4,13,BLUE);p(0,2,8,0,4,12,BLUE);p(9,2,8,9,4,12,BLUE);p(1,2,8,8,2,12,CHAR);
  for(const x of[0,9])for(const z of[7,13])p(x,5,z,x,7,z,BLUE);p(1,5,7,8,7,7,DGLASS);p(1,5,13,8,7,13,DGLASS);p(0,5,8,0,7,12,DGLASS);p(9,5,8,9,7,12,DGLASS);p(0,8,7,9,8,13,BLUE);
  p(0,2,14,9,2,23,PLANK);p(0,3,14,0,4,23,BLUE);p(9,3,14,9,4,23,BLUE);p(1,3,23,8,4,23,BLUE);p(1,3,14,8,4,14,METAL);
  return v.filter(([x,y,z])=>!((x===0||x===9)&&y===2&&(Math.abs(z-4)<3||Math.abs(z-19)<3)))}
function bodyOf(v){const n=v.length,f=(C,i)=>C.from(v,a=>a[i]);return mkBody(f(Int16Array,0),f(Int16Array,1),f(Int16Array,2),f(Uint8Array,3),n)}
// glatte Form für lose Teile, die Welt prüft hullStep direkt im Voxelraster
function glatteForm(b,T,L){const I={x:0,y:0,z:0,w:1},c=T.schwer,g=T.traeg;PW.removeCollider(b.rb.collider(0),false);
  L.forEach(([x0,y0,z0,x1,y1,z1],i)=>PW.createCollider(RP.ColliderDesc.roundCuboid((x1-x0)/2-.3,(y1-y0)/2-.3,(z1-z0)/2-.3,.3).setTranslation((x0+x1)/2-b.com[0],(y0+y1)/2-b.com[1],(z0+z1)/2-b.com[2]).setMass(i?0:1).setFriction(i?.5:.15).setCollisionGroups(grp(2,14)),b.rb));
  b.rb.setAdditionalMassProperties(T.masse-1,{x:c[0],y:c[1],z:c[2]},{x:g[0],y:g[1],z:g[2]},I,true);b.rb.setAngularDamping(.35);b.rb.setLinearDamping(0)}
function makeTruck(){fwInit();truck=bodyOf(truckVox());const b=truck;b.isTruck=true;akt=fahrzeug(TRUCK,b);nimmAuto(akt);place(b,[TRUCK0.x,HM[TRUCK0.z*W+TRUCK0.x]+5.5,TRUCK0.z],qy(TRUCK0.yaw),[0,0,0],[0,0,0],false);
  glatteForm(b,TRUCK,[[.2,.9,.6,9.8,3,23.8],[.2,3,1,9.8,5,7],[.2,3,7,9.8,8.8,14],[.1,3,14,.9,5,23.8],[9.1,3,14,9.9,5,23.8],[.9,3,23,9.1,5,23.8]]);
  autoNeu()}
const tLoc=(x,y,z,P,q)=>{const b=wg.b,r=qrot(q||b.q,x-b.com[0],y-b.com[1],z-b.com[2]),p=P||b.p;return[p[0]+r[0],p[1]+r[1],p[2]+r[2]]};
const tYaw=q=>{const f=qrot(q||wg.b.q,0,0,-1);return Math.atan2(-f[0],-f[2])};
function putTruck(x,z,yaw){if(!truck||!truck.rb)return;const alt=drive?akt:truck.wagen;for(const F of WAGEN.slice())if(F.b!==truck&&F.b.rb&&!(drive&&F===akt)&&Math.hypot(F.b.p[0]-x,F.b.p[2]-z)<20)kill(F.b);nimmAuto(truck.wagen);let y=HM[z*W+x];for(let k=H-2;k>y;k--)if(k<y+6&&hard(idx(x,k,z))){y=k+1;break}const b=truck,q=qy(yaw);b.p=[x,y+5.5,z];b.pp=b.p.slice();b.q=q;b.pq=q.slice();b.v=[0,0,0];b.rb.setTranslation(xyz(b.p),true);b.rb.setRotation({x:q[0],y:q[1],z:q[2],w:q[3]},true);b.rb.setLinvel({x:0,y:0,z:0},true);b.rb.setAngvel({x:0,y:0,z:0},true);mat(b);rope=null;autoNeu();around(b.p,24,ci=>{if(!pch.has(ci))pbuild(ci)});akt=alt;nimmAuto(akt)}
// Karosserie gegen das Voxelraster: Messpunkte auf der Hülle, Stöße nacheinander gelöst
const HULL=[],TI=[46000,50000,24000];for(const x of[.1,3.4,6.6,9.9])for(const z of[0,4,8,12,16,20,24])for(const y of[1,4.6]){const e=x<1||x>9||z===0||z===24;if(y>4&&!e)continue;HULL.push([x,y===1&&(z===0||z===24)?1.9:y,z])}for(const x of[.2,5,9.8])for(const z of[7,10.5,14])HULL.push([x,8.9,z]);
const CROSS=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],DOT=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];let bumpT=0;
/* Fahrzeugtafel des Trucks für js/fahrwerk.js. rad: x, z, Lenkanteil, Antriebsanteil, Haftung, Handbremse, Bremsanteil, Federhärte */
const TRUCK={masse:900,traeg:TI,schwer:[0,-1.7,.6],rad:[[.3,4.5,1,.15,1,0,.3,1.16],[9.7,4.5,1,.15,1,0,.3,1.16],[.3,19.5,0,.35,1.02,1,.2,.64],[9.7,19.5,0,.35,1.02,1,.2,.64]],nabe:1.3,radius:2.3,weg:2.6,feder:10400,druck:900,zug:1650,heben:2,stand:15,vorn:7,
  lenk:.6,winkel:.15,bremse:52000,kraft:1000000,gaenge:[27,45,66,90,122],rueck:30,schalt:.24,leer:.2,luft:.42,gleit:.42,
  name:'Truck',hoch:5.5,B:10,L:24,mitte:5,huelle:HULL,ramm:{x:[-.5,2.5,5,7.5,10.5],y:[1.5,4,6.5,8.5],vor:-1.2,nach:25.2,ab:8,r:1,bremst:1,weh:.42},kam:1,hx:[5,6.7,5.6],auge:[2.9,7.12,10.95],ton:1,aus:10};
let TS=null;
let scrape=[];function hullStep(){const b=wg.b,T=wg.T,TI=T.traeg,M=T.masse,HU=T.huelle;if(!b.rb||b.rb.isSleeping())return;scrape=[];const P=[],q=b.q,qc=[-q[0],-q[1],-q[2],q[3]],o=qrot(q,...T.schwer),C=[b.p[0]+o[0],b.p[1]+o[1],b.p[2]+o[2]],inv=a=>{const l=qrot(qc,...a);return qrot(q,l[0]/TI[0],l[1]/TI[1],l[2]/TI[2])};
  for(const h of HU){const p=tLoc(...h),X=Math.floor(p[0]),Y=Math.floor(p[1]),Z=Math.floor(p[2]);if(X<4||Z<4||Y<4||X>=W-4||Z>=D-4||Y>=H-4)continue;const i=idx(X,Y,Z);if(!hard(i))continue;if(V[i]>TERR)scrape.push(p);const f=[p[0]-X,p[1]-Y,p[2]-Z];let best=9,dep=0,n=null;
    for(let a=0;a<3;a++)for(const s of[1,-1]){const st=(a===0?1:a===1?W*D:W)*s;let d=s>0?1-f[a]:f[a],k=1;while(k<4&&hard(i+st*k)){d++;k++}const c=a===1&&s>0&&h[1]<2&&d<2.2?d*.2:d;if(k<4&&c<best){best=c;dep=d;n=[0,0,0];n[a]=s}}
    if(n){const r=[p[0]-C[0],p[1]-C[1],p[2]-C[2]],rn=CROSS(r,n);P.push({r,n,d:dep,m:1/(1/M+DOT(rn,inv(rn))),j:0,h})}}
  if(!P.length)return;const lv=b.rb.linvel(),av=b.rb.angvel(),v=[lv.x,lv.y,lv.z],w=[av.x,av.y,av.z];let hit=0,wo=null;
  const push=(c,n,J)=>{for(let a=0;a<3;a++)v[a]+=n[a]*J/M;const k=inv(CROSS(c.r,n));for(let a=0;a<3;a++)w[a]+=k[a]*J},vel=c=>{const x=CROSS(w,c.r);return[v[0]+x[0],v[1]+x[1],v[2]+x[2]]};
  for(let it=0;it<6;it++)for(const c of P){const u=vel(c),un=DOT(u,c.n);if(!it&&-un>hit){hit=-un;wo=c}let J=(Math.min(9,c.d*7)-un)*c.m*.8;const j=Math.max(0,c.j+J);J=j-c.j;c.j=j;if(J)push(c,c.n,J);
    const s=[u[0]-un*c.n[0],u[1]-un*c.n[1],u[2]-un*c.n[2]],l=Math.hypot(...s);if(l>.1&&c.j>0){const F=Math.min(l*c.m*.25,.12*c.j/6);push(c,s.map(a=>-a/l),F)}}
  b.rb.setLinvel({x:v[0],y:v[1],z:v[2]},true);b.rb.setAngvel({x:w[0],y:w[1],z:w[2]},true);if(wo&&hit>8&&AU.T<0&&!(wo.n[1]>.7&&wo.h[1]<2)){AU.T=.09;autoStoss(wo.h,qrot(qc,...wo.n),hit)}if((bumpT-=HZ)<0&&hit>14){bumpT=.25;ton('schlag_metall',...b.p,{v:clamp(hit*.02,.2,1),r:.6,ref:40})}}
let vf=0,pushT=0;
function ram(cx,cy,cz,r,push){const x0=Math.max(1,cx-r|0),x1=Math.min(W-2,cx+r|0),y0=Math.max(1,cy-r|0),y1=Math.min(H-2,cy+r|0),z0=Math.max(1,cz-r|0),z1=Math.min(D-2,cz+r|0);let n=0;for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const i=idx(x,y,z),m=V[i];if(m<=TERR||panzer(x,y,z))continue;const dx=x+.5-cx,dy=y+.5-cy,dz=z+.5-cz,q=dx*dx+dy*dy+dz*dz,k=r*(.84+hash(x*7+y,z*13+y)*.3);if(q>k*k)continue;V[i]=0;n++;if(R()<.3)debris(x+.5,y+.5,z+.5,dx*3+(R()-.5)*9,R()*push*.7+4,dz*3+(R()-.5)*9,.5+R()*.7,m)}
  if(n){markBox(x0,y0,z0,x1,y1,z1);checks.push([x0-1,y0-1,z0-1,x1+1,y1+1,z1+1]);if(NM)navMark(x0,z0,x1,z1)}return n}
// Tasten oder Controller: Gas, Bremse, Lenkung zwischen 0 und 1 (Lenkung links positiv)
function fahrEin(wasser){if(wg.ki){wg.ki.ein.wasser=wasser;return wg.ki.ein}const P=typeof PAD!=='undefined'&&PAD.da&&PAD.fahr?PAD:{},ich=faehrt(),k=c=>ich&&keys[c]?1:0,g=ich?P.gas||0:0,b=ich?P.brems||0:0,l=ich?P.lenk||0:0;
  return{gas:Math.max(k('KeyW'),g),brems:Math.max(k('KeyS'),b),lenk:clamp(k('KeyA')-k('KeyD')+l,-1,1),hand:!!k('Space'),frei:!ich,schlaf:!ich&&!(rope&&istTruck()),wasser,genau:Math.abs(l)>.02||g>.02||b>.02}}
function truckStep(){for(const F of WAGEN.slice()){if(!F.b.rb){wagenWeg(F);continue}nimmAuto(F);wagenSchritt()}nimmAuto(akt)}
function wagenSchritt(){const b=wg.b,T=wg.T,ich=faehrt(),zug=rope&&istTruck();if(b.wait||!b.rb.isEnabled())return;autoStep();if(!ich&&!zug&&!wg.ki&&b.rb.isSleeping()){wg.v1=null;vf=0;return}if(ich||zug||wg.ki)b.rb.wakeUp();if(wg.ki){kiSchritt();if(!b.rb)return}autoAnprall();
  const f=qrot(b.q,0,0,-1),water=wet(b.p[0],b.p[1]-2.5,b.p[2]),ein=fahrEin(water),thr=ich?(ein.gas>.3?1:0)-(ein.brems>.3?1:0):0;
  TS.nass=typeof WET!=='undefined'?WET.s||0:0;fwStep(b,T,TS,ein);steer=TS.lenk;hullStep();if(b.rb.isSleeping()){vf=0;return}const v=b.rb.linvel();vf=v.x*f[0]+v.y*f[1]+v.z*f[2];fwSpur(b,T,TS);
  if(water){const k=1-HZ*.9;b.rb.setLinvel({x:v.x*k,y:v.y,z:v.z*k},true);if(Math.abs(vf)>8)for(let i=0;i<2;i++)puff(b.p[0]+(R()-.5)*12,WL,b.p[2]+(R()-.5)*14,(R()-.5)*14,8+R()*10,(R()-.5)*14,2.5,20,.6,[.75,.82,.86],.5)}
  // Gelände voraus laden, damit bei Tempo nichts stockt
  if(ich&&Math.abs(vf)>12)for(const k of[34,66])around([b.p[0]+f[0]*k*Math.sign(vf),b.p[1],b.p[2]+f[2]*k*Math.sign(vf)],14,ci=>{if(!pch.has(ci))pdirty.add(ci)});
  // Rammen: schnell brechen Wände, langsam gedrückt geben Bäume und Zäune nach
  ramT-=HZ;if(thr&&Math.abs(vf)<5)pushT+=HZ;else pushT=0;const Q=T.ramm;if(ramT<0&&!(wg.ki&&wg.ki.art==='verkehr')&&(Math.abs(vf)>Q.ab||pushT>.35)){const a=Math.abs(vf),s=pushT>.35?thr:Math.sign(vf),zf=s>0?Q.vor-a*HZ*3:Q.nach+a*HZ*3;let hx=0,hy=0,hz=0,n=0;const L=[],Rr=[];for(const x of Q.x)for(const y of Q.y){const p=tLoc(x,y,zf),X=p[0]|0,Y=p[1]|0,Z=p[2]|0;if(X<1||Z<1||X>=W-1||Z>=D-1||Y<1||Y>=H)continue;const m=V[idx(X,Y,Z)];if(m>TERR&&!SOFT[m]){hx+=p[0];hy+=p[1];hz+=p[2];n++;if(x<T.mitte-1)L.push(p);if(x>T.mitte+1)Rr.push(p)}}
    if(!n&&pushT>.35&&scrape.length){const p=scrape[R()*scrape.length|0];hx=p[0];hy=p[1];hz=p[2];n=1}
    // Links und rechts getrennt brechen, sonst schlägt er in die Lücke dazwischen und klemmt mit den Ecken fest
    if(n){ramT=.045;if(pushT>.35)pushT=.2;const G=L.length&&Rr.length?[L,Rr].map(l=>l.reduce((s,p)=>s.map((v,i)=>v+p[i]/l.length),[0,0,0])):[[hx/n,hy/n,hz/n]];let c=0;for(const g of G)c+=ram(g[0],Math.max(g[1],b.p[1]-1),g[2],clamp(3.4+a*.035,3.6,6.2)*Q.r,a*.5+3);const k=1-Math.min(.3*Q.bremst,(.03+c*.0008)*Q.bremst);b.rb.setLinvel({x:v.x*k,y:v.y,z:v.z*k},true);if(a>12)for(const g of G){const l=autoWelt(...g);autoStoss([clamp(l[0],.4,T.B-.4),clamp(l[1]+(R()-.5)*1.5,T.yu||1.6,(T.yb||4.9)-.1),s>0?0:T.L],[0,-.1,s>0?1:-1],a*Q.weh)}{const m=V[idx(clamp(hx/n|0,0,W-1),clamp((hy/n|0)+3,0,H-1),clamp(hz/n|0,0,W-1))];bruchTon(m||PLANK,hx/n,hy/n,hz/n,60+c*2)}ton('schlag_metall',...b.p,{v:.7,r:.5,ref:40,min:.12});if(ich)pl.kick+=.004;for(let i=0;i<5;i++)puff(hx/n,hy/n,hz/n,(R()-.5)*20,R()*12,(R()-.5)*20,4,8,1,DUST,.4)}}
  if(zug)ropeStep();{const v=b.rb.linvel();wg.v1=[v.x,v.y,v.z]}}
function ropeEnd(){return rope.b?(()=>{const r=qrot(rope.b.q,...rope.l);return[rope.b.p[0]+r[0],rope.b.p[1]+r[1],rope.b.p[2]+r[2]]})():rope.w}
function ropeShot(){if(!istTruck()){hupe();return}if(rope){rope=null;boom(.15,500,.15);return}const d=fwd(),o=[truck.p[0]+d[0]*2,truck.p[1]+7,truck.p[2]+d[2]*2],h=ray(...o,...d,150),t=h?h.t:151,m=h?h.m:0;let g=null;{const q=dynRay([o[0]+d[0]*15,o[1]+d[1]*15,o[2]+d[2]*15],d,135);if(q&&q.b!==truck&&q.t+15<t)g=q}
  ton('kraft',...o,{v:.5,r:2});ton('schwung',...o,{v:.6});if(g){const k=g.t+15,b=g.b,q=[-b.q[0],-b.q[1],-b.q[2],b.q[3]],P=o.map((a,i)=>a+d[i]*k);rope={b,rb:g.rb,l:qrot(q,P[0]-b.p[0],P[1]-b.p[1],P[2]-b.p[2]),w:P,t:0}}
  else if(h&&m>TERR)rope={b:null,w:[h.x-h.nx*1.2,h.y-h.ny*1.2,h.z-h.nz*1.2],t:0};else{say('Der Haken findet keinen Halt.',1.6);return}
  const A=tLoc(...HITCH),B=ropeEnd();rope.len=Math.max(8,Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]))}
function ropeStep(){if(rope.b&&(!rope.b.rb||rope.b.dead)){rope=null;return}const A=tLoc(...HITCH),B=ropeEnd(),d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],L=Math.hypot(...d)||1;if(L>230){rope=null;return}if(keys.ShiftLeft&&faehrt())rope.len=Math.max(9,rope.len-16*HZ);const s=L-rope.len;if(s<=0){rope.t=Math.max(0,rope.t-HZ);return}
  const u=d.map(a=>a/L),tv=truck.rb.linvel(),bv=rope.b?rope.rb.linvel():{x:0,y:0,z:0},rv=(tv.x-bv.x)*u[0]+(tv.y-bv.y)*u[1]+(tv.z-bv.z)*u[2],M=rope.b?(rope.b.rag?rope.b.rag.mass:rope.b.mass):1e9,mu=Math.min(900,M),f=clamp(s*mu*42-rv*mu*5,0,26000);
  truck.rb.applyImpulseAtPoint({x:u[0]*f*HZ,y:u[1]*f*HZ,z:u[2]*f*HZ},xyz(A),true);
  if(rope.b){rope.rb.applyImpulseAtPoint({x:-u[0]*f*HZ,y:-u[1]*f*HZ+Math.min(M,200)*.12,z:-u[2]*f*HZ},xyz(B),true);return}
  if(!hard(idx(B[0]|0,B[1]|0,B[2]|0))&&!V[idx(B[0]|0,B[1]|0,B[2]|0)]){rope=null;return}
  if(f>7000)rope.t+=HZ;if(rope.t>.22&&!job){ // das Seil reißt ein Stück aus dem Bau
    let n=0,r=5.4;const c=B.map(Math.floor);for(let y=c[1]-6;y<=c[1]+6;y++)for(let z=c[2]-6;z<=c[2]+6;z++)for(let x=c[0]-6;x<=c[0]+6;x++){if(x<1||z<1||y<1||x>=W-1||z>=D-1||y>=H-1)continue;const i=idx(x,y,z);if(V[i]>TERR&&!panzer(x,y,z)&&Math.hypot(x-c[0],y-c[1],z-c[2])<r+hash(x+y*3,z)*1.2)Q[n++]=i}
    const ganz=eitelSeil(c);if(ganz)n=ganz;const nb=bodies.length;ton('bruch_stein',...B,{v:1.2,ref:60});ton('bruch_metall',...B,{v:.8,ref:60});for(let i=0;i<10;i++)puff(B[0]+(R()-.5)*8,B[1]+(R()-.5)*8,B[2]+(R()-.5)*8,-u[0]*14,4,-u[2]*14,5,7,1.4,DUST,.5);detach(0,n,null);checks.push([c[0]-9,c[1]-9,c[2]-9,c[0]+9,c[1]+9,c[2]+9]);
    const b=bodies.length>nb?bodies[bodies.length-1]:null;if(ganz&&b&&b.rb)eitelKipp(b,-u[0],-u[2]);if(b&&b.rb)rope={b,rb:b.rb,l:ganz?qrot([-b.q[0],-b.q[1],-b.q[2],b.q[3]],B[0]-b.p[0],B[1]-b.p[1],B[2]-b.p[2]):[0,0,0],len:Math.max(9,rope.len),t:0};else rope=null}}
function enterTruck(F){F=F&&F.T?F:truck&&truck.wagen;if(!F||!F.b.rb||drive)return;if(F.ki)kiRaub(F);if(F.b.limo&&!F.schrott)jagdStart();else if(F.kr)jagdStart('„Der hat unseren Einsatzwagen! Hinterher!“');if(grab)drop();akt=F;nimmAuto(F);drive=true;mouse=false;pl.pitch=FK.l[FK.m][2];pl.yaw=tYaw();camT=9;FK.y0=null;FK.wy=FK.zug=FK.fov=FK.roll=0;if(bro.act&&!bro.cell&&Math.hypot(bro.x-F.b.p[0],bro.z-F.b.p[2])<90)bro.ride=true;ton('tuer',undefined,0,0,{v:.8});ton('energie',undefined,0,0,{v:.3,r:.6});if(AC&&!eng){const o=AC.createOscillator(),p=AC.createOscillator(),l=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';p.type='square';l.type='lowpass';l.frequency.value=260;g.gain.value=0;o.connect(l);p.connect(l);l.connect(g).connect(TF);o.start();p.start();eng={o,p,l,g}}}
function leaveTruck(){if(!drive)return;const b=wg.b,T=wg.T,m=T.mitte,l=T.B>9?-5:-3,r=T.B-l,L=T.L;for(const[x,z]of[[l,T.aus],[r,T.aus],[l,2],[r,2],[l,L-4],[r,L-4],[m,-7],[m,L+7]]){const p=tLoc(x,2,z);for(const dy of[0,2,4,7]){const y=b.p[1]-T.hoch+.5+dy;if(!hitBox(p[0],y,p[2],1.15,6.9,bodies)){drive=false;pl.x=p[0];pl.y=y+.05;pl.z=p[2];pl.vx=pl.vy=pl.vz=0;pl.eye=y+6.3;pl.pitch=0;if(bro.ride){bro.ride=false;const q=tLoc(x<0?l-4:x>T.B?r+4:x,2,z+4);bro.x=q[0];bro.y=y+.1;bro.z=q[2];if(hitBox(bro.x,bro.y,bro.z,1.2,7,bodies)){bro.x=pl.x;bro.z=pl.z}}return}}}say('Hier ist kein Platz zum Aussteigen.',1.6)}
function flipTruck(){const b=wg.b;if(!b||!b.rb)return;b.rb.setTranslation({x:b.p[0],y:b.p[1]+6,z:b.p[2]},true);const q=qy(tYaw());b.rb.setRotation({x:q[0],y:q[1],z:q[2],w:q[3]},true);b.rb.setLinvel({x:0,y:0,z:0},true);b.rb.setAngvel({x:0,y:0,z:0},true)}
function driveStep(dt){nimmAuto(akt);const b=wg.b;if(!b||!b.rb){drive=false;return}pl.x=b.p[0];pl.y=b.p[1]-2;pl.z=b.p[2];pl.eye=b.p[1]+4;pl.vx=b.v[0];pl.vy=0;pl.vz=b.v[2];pl.ground=true;camT+=dt;
  fahrKamera(dt);
  const t0=Math.abs(vf),rutsch=TS.schlupf,m=TS.r[2].m,lose=!!(FWB[m]||FWB0)[2];
  if(rutsch>.3&&!lose)klang('reifen','l_dampf',undefined,0,0,clamp(rutsch-.2,0,.8)*.4,.5+t0*.002);
  if(lose&&t0>8&&TS.on)klang('rollen','l_feuer',undefined,0,0,clamp(t0/110,0,1)*.22+rutsch*.12,.55+t0*.003);
  if(t0>40)klang('fahrtwind','l_wind',undefined,0,0,clamp((t0-40)/90,0,1)*.4,.8+t0*.004);
  if(TS.ruck){TS.ruck=0;ton('relais',undefined,0,0,{v:.22,r:.55})}
  if(rope&&istTruck()&&keys.ShiftLeft)klang('winde','l_lift',undefined,0,0,.45,1.6);
  if(eng){const t=AC.currentTime,n=clamp(TS.n,.18,1.08),f=(26+n*92)*wg.T.ton,z=1+Math.sin(performance.now()*.05)*.012*(1.3-n);eng.o.frequency.setTargetAtTime(f*z,t,.035);eng.p.frequency.setTargetAtTime(f*.5,t,.035);eng.l.frequency.setTargetAtTime(150+n*420+TS.gas*420,t,.06);eng.g.gain.setTargetAtTime(TS.schalt>0?.035:.042+n*.02+TS.gas*.05,t,.05)}}
/* Fahrkamera: fünf Sichten mit C. Blickt in Fahrtrichtung statt starr auf die Nase, zieht beim Gasgeben auf, neigt sich leicht */
const FK={m:1,l:[[25,5.2,-.13,'nah'],[33,6.5,-.17,'normal'],[47,9,-.22,'weit'],[0,0,-.06,'Motorhaube'],[0,0,-.13,'Cockpit']],zug:0,fov:0,roll:0,wy:0,y0:null};try{FK.m=Math.max(0,Math.min(4,+(localStorage.getItem('schutt-fahrkam')??1)||0))}catch(e){}
const fahrFov=()=>drive?FK.fov:0,fahrRoll=()=>drive&&FK.m<3?FK.roll:0,winkelD=a=>((a+9.42478+62.8318)%6.28319)-3.14159;
function fahrSicht(){FK.m=(FK.m+1)%5;FK.wy=0;camT=9;camPos.d=undefined;pl.yaw=tYaw();pl.pitch=FK.l[FK.m][2];try{localStorage.setItem('schutt-fahrkam',FK.m)}catch(e){}say('Sicht: '+FK.l[FK.m][3],1.2)}
function fahrKamera(dt){const S=TS,t=Math.abs(vf),y=tYaw(),K=FK.l[FK.m],zu=(a,z,k)=>a+(z-a)*(1-Math.exp(-k*dt));
  FK.zug=zu(FK.zug,clamp(S.laengs*.075,-3.5,3.5),3);FK.fov=zu(FK.fov,sstep(14,112,t)*.26+clamp(S.laengs,0,40)*.0012,2.5);FK.roll=zu(FK.roll,clamp(S.quer*.0007,-.035,.035),4);
  if(FK.m>=3){if(FK.y0!==null)pl.yaw+=winkelD(y-FK.y0);if(camT>1.1){pl.yaw+=winkelD(y+S.lenk*.18-pl.yaw)*(1-Math.exp(-4*dt));pl.pitch=zu(pl.pitch,K[2],4)}}
  else if(camT>1.1&&t>5){const rw=vf<-9,z=y+(rw?Math.PI:clamp(S.drift||0,-.8,.8)*.6+S.lenk*.16),d=winkelD(z-pl.yaw),wz=d*(2.2+t*.035);FK.wy=zu(FK.wy,wz,9);pl.yaw+=FK.wy*dt;pl.pitch=zu(pl.pitch,K[2]+Math.asin(clamp(qrot(wg.b.q,0,0,-1)[1],-1,1))*.45*(rw?-1:1),2)}else FK.wy=0;
  FK.y0=y;if(S.ruettel>.25&&t>25)ruck=Math.max(ruck,S.ruettel*.045)}
// Blick von der Motorhaube macht jede Bewegung des Wagens mit
function fahrBlick(w){const b=wg.b,al=clamp((pacc+acc)/HZ,0,1),k=b.pq.reduce((s,v,i)=>s+v*b.q[i],0)<0?-1:1,q=qnorm(b.q.map((v,i)=>b.pq[i]+(v*k-b.pq[i])*al)),o=qmul(qmul(q,qy(winkelD(pl.yaw-tYaw(b.q))+w[0])),qx(pl.pitch+w[1]));FK.q=q;return{f:qrot(o,0,0,-1),r:qrot(o,1,0,0),u:qrot(o,0,1,0)}}
function truckHud(){const jz=JAGD.an?jagdL().length:0;const g=TS.gang<0?'R':Math.abs(vf)<1&&!TS.gas?'N':TS.gang,n=Math.round(clamp(TS.n,0,1)*20);return`${Math.round(Math.abs(vf)*.9)} km/h<i class=dz><b style="width:${n*5}%${n>18?';background:#ff5a3c':''}"></b></i><em>Gang ${g}</em>`+(qrot(wg.b.q,0,1,0)[1]<.35&&Math.abs(vf)<6?'|R richtet das Auto auf   ·   E aussteigen':!istTruck()?(AU.motor<=0?'|Der Motor brennt! E aussteigen':'|'+(JAGD.an?'Verfolger: '+jz+'   ·   ':'')+'C Sicht   ·   Q Hupe   ·   E aussteigen'):rope?'|Seil hängt. Umschalt zieht ein, Q löst':'|C Sicht   ·   Q Seil   ·   E aussteigen')}
function fahrMenue(){const b=$('#bild');if(!b)return;const l=document.createElement('label'),s=document.createElement('select');FWH.forEach((h,i)=>s.append(new Option(h.n,i,false,i===FWK.hilfe)));s.onchange=()=>{FWK.hilfe=+s.value;try{localStorage.setItem('schutt-fahr',s.value)}catch(e){}};l.append('Fahrhilfe ',s);b.append(l)}
function hushTruck(){if(eng)eng.g.gain.setTargetAtTime(0,AC.currentTime,.15)}
// Kamera: hinter dem Truck, sonst Augenhöhe
function camPos(al){if(KAM.an)return KAM.l[KAM.i].slice(0,3);if(FLIEG.an||MASCH.an)return maschKam(al);if(drive&&wg&&wg.b.rb){const b=wg.b,T=wg.T,m=i=>b.pp[i]+(b.p[i]-b.pp[i])*al;if(FK.m>=3)return tLoc(...(FK.m===3?T.hx:[T.auge[0]+clamp(TS.quer*-.002,-.1,.1),T.auge[1],T.auge[2]+clamp(TS.laengs*.0025,-.12,.12)]),[m(0),m(1),m(2)],FK.q||b.q);const o=[m(0),m(1)+FK.l[FK.m][1]*T.kam,m(2)],f=fwd(),L=FK.l[FK.m][0]*T.kam+Math.min(5,Math.abs(vf)*.05)+FK.zug,c=Math.cos(pl.yaw),s=Math.sin(pl.yaw),blk=(d,k,u)=>{const x=o[0]-f[0]*d+c*k|0,y=o[1]-f[1]*d+u|0,z=o[2]-f[2]*d-s*k|0;return x<1||z<1||x>=W-1||z>=D-1||y<1||y<H&&hard(idx(x,y,z))};
    let d=0;for(const k of[-3.5,0,3.5]){let q=9;while(q<L&&!blk(q,k,0))q+=.7;d=Math.max(d,q)}while(d>9&&(blk(d,0,0)||blk(d,.8,0)||blk(d,-.8,0)||blk(d,0,-1)))d-=.7;camPos.d=camPos.d===undefined||d<camPos.d?d:camPos.d+(d-camPos.d)*.08;d=camPos.d;const up=d<20?(20-d)*.45:0;return[o[0]-f[0]*d,o[1]-f[1]*d+(blk(d,0,up)?0:up),o[2]-f[2]*d]}
  return[pl.x,pl.eye-(lift&&lift.in?lift.dy*(1-al):0),pl.z]}
function drawTruck(){for(const F of WAGEN){if(!F.b.rb)continue;nimmAuto(F);wagenBild()}nimmAuto(akt)}
function wagenBild(){const b=wg.b;const glatt=autoBild();if(!istTruck()||!glatt&&!b.vis)return;const p=b.rp,q=b.rq,C=(x,y,z,a,h,c,col,e,l)=>{const w=tLoc(x,y,z,p,q);cube(w[0],w[1],w[2],a,h,c,l?qmul(q,l):q,col,e)};
  if(!glatt){for(let i=0;i<4;i++){const s=VC[i].len,y=1.3-s,x=WHEEL[i][0],z=WHEEL[i][1],l=qmul(qy(i<2?steer:0),qx(VC[i].rot));for(let k=0;k<4;k++)C(x,y,z,1.7,4.5,1.9,[.05,.05,.055],0,qmul(l,qx(k*.7854)));C(x,y,z,1.85,1.9,1.9,[.45,.44,.42],0,l);C(x,y,z,1.9,.5,2.6,[.3,.3,.3],0,l)}
  const on=drive?2.4:.25;for(const x of[1.2,8.8]){C(x,3.6,-.1,1.6,1.3,.4,[1,.9,.7],on);C(x,3.6,24.05,1.1,.9,.3,[.8,.06,.04],drive?((keys.KeyS||keys.Space)?2.6:.9):.1)}
  C(5,1.6,-.7,10.6,1.1,.9,[.55,.55,.56]);C(5,3.6,-.05,4.6,1.2,.3,[.08,.08,.09]);for(const x of[-.7,10.7])C(x,6,7.6,.9,1.3,.4,[.05,.1,.12]);C(5,1.7,24.4,1.2,1.2,1.2,[.6,.35,.08]);C(5,3.9,15.8,3,1.7,1.7,[.6,.35,.08],0,qx(rope?rope.len:0))}
  if(rope){const A=tLoc(...HITCH,p,q),B=ropeEnd(),n=14,L=Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]),sag=clamp(rope.len-L,0,20)*.45;let o=A;for(let i=1;i<=n;i++){const t=i/n,c=[0,1,2].map(a=>A[a]+(B[a]-A[a])*t);c[1]-=Math.sin(t*Math.PI)*sag;const d=[c[0]-o[0],c[1]-o[1],c[2]-o[2]],l=Math.hypot(...d);cube((o[0]+c[0])/2,(o[1]+c[1])/2,(o[2]+c[2])/2,.22,.22,l,qmul(qy(Math.atan2(d[0],d[2])),qx(-Math.asin(clamp(d[1]/(l||1),-1,1)))),[.12,.11,.10],0);o=c}cube(B[0],B[1],B[2],1,1,1,QT,[.6,.35,.08],0)}}
/* ---------------------------------------------------------- Fahrstuhl */
let lift=null;
function makeLift(){const v=[],{sx,sz}=HQ,p=(a0,b0,c0,a1,b1,c1,m)=>{for(let y=b0;y<=b1;y++)for(let z=c0;z<=c1;z++)for(let x=a0;x<=a1;x++)v.push([x,y,z,m])},g=HQ.g;
  p(sx-4,g-1,sz-4,sx+4,g-1,sz+5,CARPET);p(sx-4,g+9,sz-4,sx+4,g+9,sz+5,WOOD);p(sx-4,g,sz-4,sx+4,g+8,sz-4,WOOD);p(sx-4,g,sz-3,sx-4,g+8,sz+5,WOOD);p(sx+4,g,sz-3,sx+4,g+8,sz+5,WOOD);for(const c of v)if(c[1]===g+9&&Math.abs(c[0]-sx)<2&&Math.abs(c[2]-sz)<2)c[3]=GLASS;else if(c[2]===sz-4&&c[1]>g+2&&c[1]<g+7&&Math.abs(c[0]-sx)<3)c[3]=METAL;
  const b=bodyOf(v);b.keep=b.isLift=true;b.mass=700;place(b,b.com,[0,0,0,1],[0,0,0],[0,0,0],false);b.rb.setBodyType(RP.RigidBodyType.KinematicPositionBased,true);lift={b,base:b.com[1],off:0,to:0,v:0,dy:0,in:false,dead:false}}
const inLift=(o,m)=>lift&&!lift.dead&&Math.abs(o.x-HQ.sx)<4.4&&o.z>HQ.sz-4.6&&o.z<HQ.sz+(m||5.6)&&o.y-(HQ.g+lift.off)>-2.5&&o.y-(HQ.g+lift.off)<8;
function liftGo(d){const t=clamp(lift.to+d,0,HQ.n-1);if(t===lift.to)return;lift.to=t;ton('knopf',undefined,0,0,{v:.7})}
function liftStep(){const l=lift;if(!l||!l.b.rb||l.b.wait||l.dead)return;l.dy=0;const T=l.to*HQ.f,d=T-l.off;l.in=!drive&&inLift(pl);
  if(Math.abs(d)>.001){if(!(WS.netz[2]&&WS.strom>.2)){l.v=0;if(l.in&&tick%240===0)say('Der Fahrstuhl steht. Kein Strom.',2.5);return}klang('lift','l_lift',HQ.sx,HQ.g+l.off+8,HQ.sz,.6,.5+Math.abs(l.v)*.02);const want=Math.sign(d)*Math.min(24*SCHALT.tempo,Math.sqrt(2*22*Math.abs(d))+.6);l.v+=clamp(want-l.v,-22*HZ,22*HZ);if(Math.abs(want)<Math.abs(l.v))l.v=want;let s=l.v*HZ;if(Math.abs(s)>=Math.abs(d)||Math.abs(d)<.02){s=d;l.v=0;ton('gong',HQ.sx,HQ.g+T+6,HQ.sz,{v:.6});ton('tuer',HQ.sx,HQ.g+T+4,HQ.sz,{v:.6})}
    if(l.in&&!inLift(pl,4.6))pl.z=HQ.sz+4.4;if(l.in&&bro.act&&!bro.cell&&!bro.ride&&!inLift(bro)&&Math.abs(bro.y-pl.y)<9&&Math.hypot(bro.x-pl.x,bro.z-pl.z)<70){bro.x=HQ.sx-1.6;bro.z=HQ.sz-1.8;bro.y=HQ.g+l.off+.05;bro.way=null}
    l.off+=s;l.dy=s;if(l.in){pl.y+=s;pl.eye+=s}if(bro.act&&inLift(bro))bro.y+=s;for(const o of bodies)if(!o.keep&&o.rb&&o.p[1]>HQ.g+l.off-1&&o.p[1]<HQ.g+l.off+9&&Math.abs(o.p[0]-HQ.sx)<4&&Math.abs(o.p[2]-HQ.sz)<5)o.rb.wakeUp();
    l.b.rb.setNextKinematicTranslation({x:l.b.com[0],y:l.base+l.off,z:l.b.com[2]})}else l.v=0;
  if(tick%40===0){let n=0;const y=Math.min(H-2,HQ.g+l.off+12|0);for(let x=HQ.sx-6;x<=HQ.sx+6;x++)for(const z of[HQ.sz-6,HQ.sz+6])if(V[idx(x,y,z)])n++;if(n<7){l.dead=true;l.in=false;l.b.rb.setBodyType(RP.RigidBodyType.Dynamic,true);l.b.keep=false;ton('bruch_metall',HQ.sx,HQ.g+l.off,HQ.sz,{v:1.2,ref:60})}}}
