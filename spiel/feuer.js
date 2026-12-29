'use strict';
/* Feuer auf Zellen von 2 x 2 x 2 Voxeln, Benzin als dünne Schicht, die abwärts läuft */
const BRD=new Float32Array(256),FE=new Map(),BZ=new Map(),TROPF=[];let feMax=650,feT=0,feS=0,feL=0,feuLi=[],feN=0,feCheck=new Map();
function feuerInit(){for(const[m,s]of[[GRASS,3.2],[FIELD,4],[HEATH,4],[STRAW,7],[LEAF,5],[LEAF2,5],[LEAF3,4],[LEAF4,5],[WOOD,26],[BIRCH,20],[PLANK,17],[ROOF,15],[CRATE,14],[CARPET,9]])BRD[m]=s}
const BRP=m=>m===GRASS?.10:m===FIELD||m===HEATH||m===STRAW?.13:SOFT[m]?.16:m===CARPET?.12:m===PLANK||m===CRATE?.075:.055;
const zk=(x,y,z)=>((y>>1)*(W>>1)+(z>>1))*(W>>1)+(x>>1);
const hofZu=(x,z)=>mission>=7&&Math.abs(x-SITE.home.x)<26&&Math.abs(z-SITE.home.z)<24;
function anzuenden(x,y,z,o){x=x&~1;y=y&~1;z=z&~1;if(x<4||z<4||y<2||x>=W-4||z>=D-4||y>=H-4||FE.size>=feMax)return false;const k=zk(x,y,z);if(FE.has(k))return false;if(y<WL-1&&GM[z*W+x]===1||hofZu(x,z))return false;o=o||{};
  let n=0,m=0,luft=false;for(let b=0;b<2;b++)for(let c=0;c<2;c++)for(let a=0;a<2;a++){const q=V[idx(x+a,y+b,z+c)];if(BRD[q]){n++;if(BRD[q]>BRD[m])m=q}else if(!q)luft=true}
  if(!luft)for(const[a,b,c]of[[0,2,0],[2,0,0],[-1,0,0],[0,0,2],[0,0,-1],[0,-1,0]])if(!V[idx(x+a,y+b,z+c)]){luft=true;break}if(!luft)return false;const bz=BZ.get(k);if(!n&&!o.kleb&&!bz)return false;
  const g=o.gen||0;if(g>42)return false;if(bz)BZ.delete(k);FE.set(k,{k,x,y,z,n,m,t:0,d:Math.max(n?BRD[m]*(.7+R()*.6):0,o.kleb||0,bz?4+bz.a*3:0),gen:bz?0:g,um:!n,s:R()*9,bz:!!bz});if(bz&&R()<.3)ton('zuendung',x,y,z,{v:.7,min:.25});return true}
const loesche=(x,y,z,r)=>{let n=0;for(const[k,c]of FE)if(Math.hypot(c.x-x,(c.y-y)*.6,c.z-z)<r){FE.delete(k);n++;if(n%4===0)puff(c.x+1,c.y+2,c.z+1,0,6,0,3,6,1.4,[.6,.6,.62],.4)}return n};
function giess(x,y,z,a){const k=zk(x,y,z),c=BZ.get(k);if(FE.has(k)){FE.get(k).d+=a;return}if(c)c.a=Math.min(4,c.a+a);else if(BZ.size<520)BZ.set(k,{a,x:x&~1,y:y&~1,z:z&~1})}
const NACHB=[];for(let y=-2;y<=1;y++)for(let z=-2;z<=2;z++)for(let x=-2;x<=2;x++)if(x||y||z)NACHB.push([x*2,y*2,z*2]);
function feuerStep(dt){for(let i=TROPF.length-1;i>=0;i--){const o=TROPF[i];o.vy-=46*dt;o.life-=dt;const nx=o.x+o.vx*dt,ny=o.y+o.vy*dt,nz=o.z+o.vz*dt;let weg=o.life<=0;
    if(o.w&&!weg){for(const e of foes)if(e.hp>0&&Math.abs(e.x-nx)<2.6&&Math.abs(e.z-nz)<2.6&&ny>e.y-1&&ny<e.y+9){e.burn=0;e.nass=12;e.taumel=Math.max(e.taumel||0,.3);e.vx=clamp(e.vx+o.vx*.09,-40,40);e.vz=clamp(e.vz+o.vz*.09,-40,40);if(R()<.2)e.vy=6;weg=true;break}}if(o.f&&!weg){if(!o.von)for(const e of foes)if(e.hp>0&&Math.abs(e.x-nx)<2.6&&Math.abs(e.z-nz)<2.6&&ny>e.y-1&&ny<e.y+9){e.burn=Math.max(e.burn||0,4.5);e.alert=8;weg=true;break}if(o.von&&Math.hypot(pl.x-nx,pl.z-nz)<2.4&&ny>pl.y-1&&ny<pl.y+8){hurt(4);weg=true}}
    if(solid(Math.floor(nx),Math.floor(ny),Math.floor(nz))){weg=true;if(o.w){wasserAuf(o.x,o.y,o.z,3.2);puff(o.x,o.y,o.z,(R()-.5)*14,8,(R()-.5)*14,.8,6,.4,[.7,.8,.88],.4)}else if(o.f){if(!anzuenden(nx,ny,nz,{kleb:3}))anzuenden(o.x,o.y,o.z,{kleb:2.6})}else{giess(o.x,o.y,o.z,o.a);if(R()<.2)puff(o.x,o.y,o.z,0,2,0,.5,1,.3,[.5,.4,.2],.4)}}else if(wet(nx,ny,nz))weg=true;
    o.x=nx;o.y=ny;o.z=nz;if(weg){TROPF[i]=TROPF[TROPF.length-1];TROPF.pop()}}
  if((feT+=dt)<.1)return;const h=feT;feT=0;feS++;
  // Benzin läuft abwärts und breitet sich aus
  let nb=0;for(const[k,c]of BZ){if(++nb>300)break;const unten=!V[idx(c.x,c.y-1,c.z)]&&!V[idx(c.x+1,c.y-1,c.z+1)];if(unten&&c.y>4){BZ.delete(k);giess(c.x,c.y-2,c.z,c.a);continue}if(c.a>1.05){const[a,b]=[[2,0],[-2,0],[0,2],[0,-2]][R()*4|0];if(!V[idx(c.x+a,c.y,c.z+b)]){c.a-=.45;giess(c.x+a,c.y,c.z+b,.45)}}}
  if(FE.size){const px=pl.x,py=pl.y+3,pz=pl.z;let nah=0,naeh=null,nd=1e9;
    for(const c of FE.values()){c.t+=h;const d=Math.hypot(c.x+1-px,(c.y+1-py)*.7,c.z+1-pz);if(d<nd){nd=d;naeh=c}if(d<4.2)nah++;
      if(c.bz||c.t<1.2)for(const[a,b,e]of NACHB){const q=BZ.get(zk(c.x+a,c.y+b,c.z+e));if(q)anzuenden(q.x,q.y,q.z)}
      if(c.t>.4&&(c.n||c.bz))for(let i=0;i<2;i++){const r=R(),dy=r<.38?2:r<.5?4:r<.8?0:-2,a=((R()*3|0)-1)*2+(R()<.22?2:0),b=((R()*3|0)-1)*2,X=c.x+a,Y=c.y+dy,Z=c.z+b;if(Y>=H-4||Y<2)continue;let m=0;for(let q=0;q<8;q++){const v=V[idx(X+(q&1),Y+(q>>1&1),Z+(q>>2))];if(BRD[v]>BRD[m])m=v}if(m&&R()<BRP(m)*(dy>0?1.5:1))anzuenden(X,Y,Z,{gen:c.gen+(m===GRASS||m===HEATH||m===FIELD?1:.25)})}
      const ende=c.t>=c.d;if(!c.um&&c.t>c.d*.45||ende){let n=0;for(let q=0;q<8;q++){const i=idx(c.x+(q&1),c.y+(q>>1&1),c.z+(q>>2)),v=V[i];if(!BRD[v]&&!(ende&&v===CHAR&&!c.um2))continue;const w=v===GRASS||v===HEATH||v===FIELD?ASH:SOFT[v]||v===STRAW?0:ende&&R()<.72?0:CHAR;if(w!==v){V[i]=w;if(!w)n++}}c.um=true;markBox(c.x,c.y,c.z,c.x+1,c.y+1,c.z+1);
        if(n){const q=(c.x>>4)+(c.y>>4)*64+(c.z>>4)*4096,f=feCheck.get(q);if(f){f[0]=Math.min(f[0],c.x-1);f[1]=Math.min(f[1],c.y-1);f[2]=Math.min(f[2],c.z-1);f[3]=Math.max(f[3],c.x+2);f[4]=Math.max(f[4],c.y+2);f[5]=Math.max(f[5],c.z+2)}else feCheck.set(q,[c.x-1,c.y-1,c.z-1,c.x+2,c.y+2,c.z+2])}}
      if(ende)FE.delete(c.k)}
    if(nah&&feS%3===0&&!drive&&!fly&&!HABE.brand)hurt(Math.min(9,2+nah));if(naeh)klang('feuer','l_feuer',naeh.x,naeh.y,naeh.z,clamp(.25+FE.size/160,0,1.1),1,{ref:26});
    if(feS%3===0)for(const e of foes){if(e.hp<=0||e.burn>0)continue;for(const[a,b]of[[0,0],[2,0],[0,2],[-2,0],[0,-2]])if(FE.has(zk(e.x+a,e.y+.5,e.z+b))||FE.has(zk(e.x+a,e.y-1,e.z+b))){e.burn=4;e.alert=Math.max(e.alert,5);break}}
    if(feS%5===0)for(const b of bodies){if(b.keep||!b.rb||b.brand||b.wait)continue;if(b.bh===undefined)b.bh=BRD[b.M[b.n>>1]]>0;if(!b.bh)continue;for(let i=0;i<3;i++){const p=b.p,a=(R()-.5)*b.rad*1.6,c=(R()-.5)*b.rad*1.6;if(FE.has(zk(p[0]+a,p[1]-b.h*.5+R()*b.h,p[2]+c))||FE.has(zk(p[0]+a,p[1]-b.h*.5-1,p[2]+c))){b.brand=.01;break}}}
    // Licht der größten Brandherde in der Nähe
    if((feL-=h)<0){feL=.3;const l=[];const A=[...FE.values()].filter(c=>Math.hypot(c.x-px,c.z-pz)<230).sort((a,b)=>Math.hypot(a.x-px,a.z-pz)-Math.hypot(b.x-px,b.z-pz));for(const c of A){if(l.length>=3)break;if(l.every(q=>Math.hypot(q.x-c.x,q.z-c.z)>30))l.push({x:c.x,y:c.y+5,z:c.z,n:A.length})}feuLi=l}}else feuLi=[];
  for(const b of bodies.slice()){if(!b.brand||!b.rb)continue;b.brand+=h;const n=R()*b.n|0,c=qrot(b.q,b.X[n]-b.com[0]+.5,b.Y[n]-b.com[1]+.5,b.Z[n]-b.com[2]+.5),p=[b.p[0]+c[0],b.p[1]+c[1],b.p[2]+c[2]];puff(...p,0,7,0,2+R()*2,-2,.5,FIRE,.8);if(R()<.3)puff(p[0],p[1]+3,p[2],0,8,0,3,5,2,SMOKE,.35);if(R()<.18)anzuenden(...p);if(b.brand>12+b.n*.012){crumble(b,0,b.X,b.Y,b.Z,b.M,Math.min(40,b.n));kill(b)}}
  if(feS%5===0&&feCheck.size){const[q,f]=feCheck.entries().next().value;feCheck.delete(q);checks.push(f)}
  // Flammen und Rauch, nur für die nächsten Zellen
  const N=FE.size;if(N){const p=Math.min(1,46/N);for(const c of FE.values()){if(R()>p)continue;const d=Math.hypot(c.x-pl.x,c.z-pl.z);if(d>300)continue;if(R()<.3)funken(c.x+1,c.y+3,c.z+1,1,7);if(R()<.24)puff(c.x+1,c.y+6,c.z+1,3,11+R()*6,1,2.6,6,2.6,[.20,.18,.175],.24);if(R()<.10)puff(c.x+1,c.y+3,c.z+1,(R()-.3)*14,18,(R()-.5)*12,.35,0,1.4,[1,.7,.3],1)}}}
function feuerBild(){let n=0,m=FE.size>260?2:1;for(const c of FE.values()){const d=Math.abs(c.x-cx0)+Math.abs(c.z-cz0);if(d>420||++n>1200)continue;if(m>1&&(c.x+c.z>>1)%2&&d>60)continue;const k=Math.min(1,c.t*3)*Math.min(1,(c.d-c.t)*1.5+.15),o=c.um&&c.n?0:1.6,q=.75+(c.s%1)*.6;flamme(c.x+1+Math.sin(c.s*7)*.7,c.y+o,c.z+1+Math.cos(c.s*5)*.7,(3.6+m)*k,(6.2+m*1.5)*q*k,c.s,.95);if(d<120&&m<2)flamme(c.x+1-Math.sin(c.s*7)*.8,c.y+o,c.z+1-Math.cos(c.s*5)*.8,2.4*k,3.6*k,c.s+3.3,.9)}
  for(const c of BZ.values())if(Math.abs(c.x-cx0)+Math.abs(c.z-cz0)<200){const g=.9+Math.min(1.1,c.a*.55);cube(c.x+1,c.y+.07,c.z+1,g*1.25,.14,g*1.25,QT,[.15,.10,.04],.05)}
  for(const o of TROPF){if(o.w)cube(o.x,o.y,o.z,.5,.5,1.4,qy(Math.atan2(o.vx,o.vz)),[.35,.55,.7],-1);else if(o.f)flamme(o.x,o.y-.6,o.z,2.2,2.2,o.life*3,.9);else cube(o.x,o.y,o.z,.35,.35,.35,QT,[.55,.40,.14],.2)}}
