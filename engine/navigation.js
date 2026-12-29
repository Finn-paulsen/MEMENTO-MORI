'use strict';
/* -------------------------------------------------- Wegfindung (Recast) */
// Navigationsnetz in Kacheln von 32 x 32 Voxeln. Ändert sich die Welt, wird nur die betroffene Kachel neu gebaut
const RC=window.RECAST,NB2=4,NW=32+2*NB2,nav={dirty:new Map(),built:new Set(),ms:0,max:0,n:0};let NM=null,NQ=null,NC=null,NX=null;
async function initNav(){if(!RC)return;await RC.init(RC.wasm);
  const b=[[0,0,0],[MMHost.W,MMHost.H,MMHost.D]],k=RC.buildTiledNavMeshRcConfig({recastConfig:{...RC.tiledNavMeshGeneratorConfigDefaults,cs:1,ch:1,walkableHeight:8,walkableClimb:2,walkableRadius:1,walkableSlopeAngle:45,tileSize:32,maxEdgeLen:0,maxSimplificationError:1.1,minRegionArea:3,mergeRegionArea:6,detailSampleDist:0,detailSampleMaxError:1},navMeshBounds:b});
  NC=k.config;NX=new RC.RecastBuildContext();NM=new RC.NavMesh();NM.initTiled(RC.NavMeshParams.create({orig:k.orig,tileWidth:32,tileHeight:32,maxTiles:k.maxTiles,maxPolys:k.maxPolysPerTile}));NQ=new RC.NavMeshQuery(NM)}
const OCC=new Uint8Array(NW*NW*MMHost.H),RUNA=new Int16Array(MMHost.H),RUNB=new Int16Array(MMHost.H);
function navTile(k){const t0=performance.now(),tx=k%MMHost.CW,tz=k/MMHost.CW|0,X0=tx*32-NB2,Z0=tz*32-NB2,v=[],q=[];nav.dirty.delete(k);nav.built.add(k);let any=false;
  for(const b of bodies){if(!b.rb||b.wait||b.n<20||!b.rb.isSleeping()||b.p[0]+b.rad<X0||b.p[0]-b.rad>X0+NW||b.p[2]+b.rad<Z0||b.p[2]-b.rad>Z0+NW)continue;const m=b.m,S=b.S;
    for(let i=0;i<b.ns;i++){const a=S[i*4],c=S[i*4+1],d=S[i*4+2],x=Math.floor(b.p[0]+m[0]*a+m[3]*c+m[6]*d)-X0,z=Math.floor(b.p[2]+m[2]*a+m[5]*c+m[8]*d)-Z0;if(x<0||z<0||x>=NW||z>=NW)continue;const y=Math.floor(b.p[1]+m[1]*a+m[4]*c+m[7]*d);if(y>=0&&y<MMHost.H){OCC[(z*NW+x)*MMHost.H+y]=1;any=true}}}
  for(let z=0;z<NW;z++){const wz=Z0+z;if(wz<0||wz>=MMHost.D)continue;RUNB.fill(-9);const end=y=>{const i=v.length/3,a=X0+RUNA[y],c=X0+RUNB[y]+1;v.push(a,y,wz,c,y,wz,a,y,wz+1,c,y,wz+1);q.push(i,i+2,i+1,i+1,i+2,i+3)};
    for(let x=0;x<NW;x++){const wx=X0+x;if(wx<0||wx>=MMHost.W)continue;let free=0,i=idx(wx,MMHost.H-1,wz);const o=(z*NW+x)*MMHost.H;for(let y=MMHost.H-1;y>0;y--,i-=MMHost.WD){if(hard(i)||OCC[o+y]){if(free>=8&&!OCC[o+y]){const f=y+1;if(RUNB[f]===x-1)RUNB[f]=x;else{if(RUNB[f]>=0)end(f);RUNA[f]=RUNB[f]=x}}free=0}else free++}}
    for(let y=0;y<MMHost.H;y++)if(RUNB[y]>=0)end(y)}
  if(any)OCC.fill(0);
  const ref=NM.getTileRefAt(tx,tz,0);if(ref)NM.removeTile(ref);
  if(q.length){const VA=new RC.VerticesArray(),TA=new RC.TrianglesArray(),CM=new RC.RecastChunkyTriMesh();VA.copy(Float32Array.from(v));TA.copy(Int32Array.from(q));
    if(CM.init(VA,TA,q.length/3,256)){const o=RC.generateTileNavMeshData(VA,TA,NC,CM,{x:tx,y:tz,bmin:[tx*32,0,tz*32],bmax:[tx*32+32,MMHost.H,tz*32+32]},{noDetail:true},false,NX);if(o.success&&o.data)NM.addTile(o.data,RC.Detour.DT_TILE_FREE_DATA,0)}
    CM.destroy();VA.destroy();TA.destroy()}
  const ms=performance.now()-t0;nav.ms+=ms;nav.n++;nav.max=Math.max(nav.max,ms)}
function navMark(x0,z0,x1,z1,all){if(!NM)return;const f=v=>clamp(Math.floor(v)>>5,0,MMHost.CW-1);for(let z=f(z0-NB2);z<=f(z1+NB2);z++)for(let x=f(x0-NB2);x<=f(x1+NB2);x++){const k=z*MMHost.CW+x;if(all?!nav.built.has(k)&&!nav.dirty.has(k):nav.built.has(k))nav.dirty.set(k,all?0:MMHost.tick+30)}}
let navT=0;function stepNav(){if(!NM)return;
  if(MMHost.tick%6===0)for(const b of bodies){if(!b.rb||b.wait||b.n<20)continue;const s=b.rb.isSleeping();if(s!==!!b.slp){b.slp=s;const c=b.slpAt||b.p;navMark(c[0]-b.rad,c[2]-b.rad,c[0]+b.rad,c[2]+b.rad);navMark(b.p[0]-b.rad,b.p[2]-b.rad,b.p[0]+b.rad,b.p[2]+b.rad);b.slpAt=b.p}}
  if(nav.dirty.size&&MMHost.tick>=navT&&(pwT<5||MMHost.tick>navT+300))for(const[k,t]of nav.dirty)if(MMHost.tick>=t||MMHost.tick<t-60){navTile(k);navT=MMHost.tick+4;break}}
const HE={x:5,y:9,z:5};
function findWay(e,x,y,z){if(!NQ)return null;const d=Math.hypot(x-e.x,z-e.z),n=Math.min(8,Math.ceil(d/16));for(let i=0;i<=n;i++){const a=e.x+(x-e.x)*Math.min(1,i*16/(d||1)),b=e.z+(z-e.z)*Math.min(1,i*16/(d||1));navMark(a-8,b-8,a+8,b+8,true)}
  const w=NQ.computePath({x:e.x,y:e.y,z:e.z},{x,y,z},{halfExtents:HE});return w.success&&w.path.length>1?w.path.slice(1):null}
let wayN=0; // höchstens zwei Wegsuchen je Schritt
// Setzt die Laufgeschwindigkeit entlang des Wegs; liefert false, wenn das Ziel erreicht oder unerreichbar ist
function walkTo(e,x,y,z,v,dt){e.rt=(e.rt||0)-dt;if(e.block)e.stuck=(e.stuck||0)+dt;else e.stuck=Math.max(0,(e.stuck||0)-dt*.5);
  if((!e.way||e.rt<0||Math.hypot(x-e.gx,z-e.gz)>8||e.stuck>.7)&&wayN<2){wayN++;const bad=e.stuck>.7;e.way=findWay(e,x,y,z)||[{x,y,z}];e.gx=x;e.gz=z;e.rt=1.2+R()*.6;if(bad){e.stuck=0;e.dodge=.45;e.side*=-1}}
  if(!e.way){e.vx=e.vz=0;return true}
  while(e.way.length&&Math.hypot(e.way[0].x-e.x,e.way[0].z-e.z)<1.5)e.way.shift();
  if(!e.way.length){e.way=null;e.vx=e.vz=0;return Math.hypot(x-e.x,z-e.z)>6}
  const dx=e.way[0].x-e.x,dz=e.way[0].z-e.z,d=Math.hypot(dx,dz)||1;let a=dx/d,b=dz/d;if((e.dodge=(e.dodge||0)-dt)>0){const c=a;a=a*.3+b*e.side;b=b*.3-c*e.side}e.vx=a*v;e.vz=b*v;return true}
