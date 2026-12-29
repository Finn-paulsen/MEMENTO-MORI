'use strict';
/* ------------------------------------------- Starre Körper (Rapier) */
const RP=window.RAPIER,bodies=[],rags=[],BY=new Map(),pch=new Map(),pdirty=new Set(),HZ=1/60;
const GROB=[420,2200,7000];let pwT=0,pwN=4;let PW=null,PB=null,pacc=0,grab=null,crack=[];
const grp=(m,f)=>((m<<16)|f)>>>0,G_FIX=grp(1,15),G_DYN=grp(2,15),G_PL=grp(4,2),G_HELD=grp(8,3);
const DENS=[0,2,2,1.5,1.5,1.5,1.5,1,1,1.5,1.5,1.5,2,.6,.6,.5,.06,1.6,2.2,2.5,1.2,1.2,.4,.06,2.2,.25,.6,.06,.06,2.2,.8,1.5,1,.5,.3,2.2,2.2,1.6,2.4,2.2,1.2,2.6,1,.5,2.2,2.2,2.6,2.6,.6,.6,.5,.5,.5,2.4,1.6,1.6,.5,.9,.4,1.1,.35,.8,2.4,2.2,.4];
const qrot=(q,x,y,z)=>{const a=q[1]*z-q[2]*y+q[3]*x,b=q[2]*x-q[0]*z+q[3]*y,c=q[0]*y-q[1]*x+q[3]*z;return[x+2*(q[1]*c-q[2]*b),y+2*(q[2]*a-q[0]*c),z+2*(q[0]*b-q[1]*a)]};
const qmul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const xyz=a=>({x:a[0],y:a[1],z:a[2]}),arr=o=>[o.x,o.y,o.z];
function initPhys(){PW=new RP.World({x:0,y:-60,z:0});PW.lengthUnit=4;PW.timestep=HZ;
  PB=PW.createRigidBody(RP.RigidBodyDesc.kinematicPositionBased().setTranslation(MMHost.pl.x,MMHost.pl.y+3.45,MMHost.pl.z));PW.createCollider(RP.ColliderDesc.capsule(2.4,1).setCollisionGroups(G_PL).setFriction(.2),PB)}
// Weltausschnitt als Voxel-Kollisionsform; nur die obersten zwei Lagen zählen, Laub nicht
const PV=new Int32Array(32768*3),hard=i=>{const m=V[i];return m!==0&&m!==undefined&&!MMHost.SOFT[m]};
const pbit=new Map(),SIDES=[[1,32,0,0],[-1,-32,0,0],[MMHost.CW,0,0,32],[-MMHost.CW,0,0,-32],[MMHost.CW*MMHost.CD,0,32,0],[-MMHost.CW*MMHost.CD,0,-32,0]],DIFF=new Int32Array(901);
const pnext=(ci,c,[d,x,y,z])=>{const o=pch.get(ci+d);return o&&Math.abs(chunks[ci+d].x-c.x-x)<1&&Math.abs(chunks[ci+d].z-c.z-z)<1?o:null};
/* Rapier teilt Voxelkörper in Blöcke zu 8×8×8. Wird beim Entfernen ein Block leer und bleiben nur wenige übrig, stürzt es ab
   und die ganze Physik steht. In dem Fall wird der Körper neu gebaut statt geändert */
function blockLeer(was,cur,dn){for(let k=0;k<dn;k++){const j=DIFF[k];if(cur[j])continue;const X=j&24,Z=j>>5&24,Y=j>>10&24;let voll=false;
    for(let y=Y;y<Y+8&&!voll;y++)for(let z=Z;z<Z+8&&!voll;z++){const o=(y<<10)+(z<<5)+X;for(let x=0;x<8;x++)if(cur[o+x]){voll=true;break}}if(!voll)return true}return false}
function pbuild(ci){pdirty.delete(ci);const c=chunks[ci],old=pch.get(ci),was=pbit.get(ci),cur=new Uint8Array(32768);let n=0,j=0,dn=0;
  for(let y=0;y<32;y++)for(let z=0;z<32;z++){let i=idx(c.x,c.y+y,c.z+z);for(let x=0;x<32;x++,i++,j++){if(!hard(i))continue;
    if(hard(i+1)&&hard(i-1)&&hard(i+MMHost.W)&&hard(i-MMHost.W)&&hard(i+MMHost.WD)&&(hard(i-MMHost.WD)||c.y+y===0)&&hard(i+2)&&hard(i-2)&&hard(i+2*MMHost.W)&&hard(i-2*MMHost.W)&&hard(i+2*MMHost.WD))continue;cur[j]=1;PV[n++]=x;PV[n++]=y;PV[n++]=z}}
  pbit.set(ci,cur);
  if(old&&was&&n){for(j=0;j<32768&&dn<=900;j++)if(cur[j]!==was[j])DIFF[dn++]=j;
    if(!dn)return;if(dn<=900&&!blockLeer(was,cur,dn)){const nb=SIDES.map(s=>pnext(ci,c,s));let x0=99,y0=99,z0=99,x1=-1,y1=-1,z1=-1;
      for(let k=0;k<dn;k++){const j=DIFF[k],x=j&31,z=j>>5&31,y=j>>10;old.setVoxel(x,y,z,cur[j]===1);
        if(x===31&&nb[0])old.propagateVoxelChange(nb[0],x,y,z,32,0,0);if(x===0&&nb[1])old.propagateVoxelChange(nb[1],x,y,z,-32,0,0);if(z===31&&nb[2])old.propagateVoxelChange(nb[2],x,y,z,0,0,32);if(z===0&&nb[3])old.propagateVoxelChange(nb[3],x,y,z,0,0,-32);if(y===31&&nb[4])old.propagateVoxelChange(nb[4],x,y,z,0,32,0);if(y===0&&nb[5])old.propagateVoxelChange(nb[5],x,y,z,0,-32,0);
        if(!cur[j]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}}
      if(x1>=0){const f=o=>{if(!o.rb||!o.rb.isSleeping())return;const q=(o.rad||2)+2,p=o.p;if(p[0]>c.x+x0-q&&p[0]<c.x+x1+q&&p[1]>c.y+y0-q&&p[1]<c.y+y1+q&&p[2]>c.z+z0-q&&p[2]<c.z+z1+q)o.rb.wakeUp()};bodies.forEach(f);rags.forEach(g=>g.parts.forEach(f))}
      return}}
  if(old)PW.removeCollider(old,true);
  const col=n?PW.createCollider(RP.ColliderDesc.voxels(PV.slice(0,n),{x:1,y:1,z:1}).setTranslation(c.x,c.y,c.z).setFriction(.85).setCollisionGroups(G_FIX)):null;pch.set(ci,col);
  if(col)for(const s of SIDES){const o=pnext(ci,c,s);if(o)col.combineVoxelStates(o,s[1],s[2],s[3])}}
/* Zweite, sparsame Bodenform für Bruchstücke: Voxel zu wenigen großen Quadern zusammengefasst */
const kch=new Map(),kdirty=new Set(),KG=new Uint8Array(32768),G_BR=grp(2,30),G_KI=grp(16,2);let kn=0;
function kbuild(ci){kdirty.delete(ci);kn++;const c=chunks[ci],alt=kch.get(ci),l=[],G=KG;let any=0;for(let y=0,j=0;y<32;y++)for(let z=0;z<32;z++){let i=idx(c.x,c.y+y,c.z+z);for(let x=0;x<32;x++,i++,j++)any|=G[j]=hard(i)?1:0}
  if(any)for(let y=31;y>=0;y--)for(let z=0;z<32;z++)for(let x=0;x<32;x++){const j=(y*32+z)*32+x;if(!G[j])continue;let w=1,d=1,h=1;while(x+w<32&&G[j+w])w++;a:while(z+d<32){for(let k=0;k<w;k++)if(!G[j+d*32+k])break a;d++}b:while(y-h>=0){for(let q=0;q<d;q++)for(let k=0;k<w;k++)if(!G[j-h*1024+q*32+k])break b;h++}
    for(let a=0;a<h;a++)for(let q=0;q<d;q++)G.fill(0,j-a*1024+q*32,j-a*1024+q*32+w);l.push(PW.createCollider(RP.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(c.x+x+w/2,c.y+y+1-h/2,c.z+z+d/2).setFriction(.85).setCollisionGroups(G_KI)))}
  if(alt)for(const o of alt)PW.removeCollider(o,true);kch.set(ci,l)}
function around(p,r,f){const a=v=>Math.floor(v)>>5,x0=Math.max(0,a(p[0]-r)),x1=Math.min(MMHost.CW-1,a(p[0]+r)),y0=Math.max(0,a(p[1]-r)),y1=Math.min(MMHost.CH-1,a(p[1]+r)),z0=Math.max(0,a(p[2]-r)),z1=Math.min(MMHost.CD-1,a(p[2]+r));
  for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)f((y*MMHost.CD+z)*MMHost.CW+x)}
function mkBody(X,Y,Z,M,n){
  let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9,cx=0,cy=0,cz=0,mass=0;for(let k=0;k<n;k++){const x=X[k],y=Y[k],z=Z[k],d=DENS[M[k]];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z;cx+=x*d;cy+=y*d;cz+=z*d;mass+=d}
  cx=cx/mass+.5;cy=cy/mass+.5;cz=cz/mass+.5;const w=x1-x0+1,h=y1-y0+1,d=z1-z0+1,g=new Uint8Array(w*h*d);for(let k=0;k<n;k++)g[((Y[k]-y0)*d+Z[k]-z0)*w+X[k]-x0]=M[k];
  const S=new Float32Array(n*4);let ns=0;const wd=w*d;
  for(let k=0;k<n;k++){const x=X[k]-x0,y=Y[k]-y0,z=Z[k]-z0,i=(y*d+z)*w+x;if(x>0&&x<w-1&&y>0&&y<h-1&&z>0&&z<d-1&&g[i-1]&&g[i+1]&&g[i-w]&&g[i+w]&&g[i-wd]&&g[i+wd])continue;S[ns*4]=X[k]+.5-cx;S[ns*4+1]=Y[k]+.5-cy;S[ns*4+2]=Z[k]+.5-cz;S[ns*4+3]=M[k];ns++}
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,S,gl.STATIC_DRAW,0,ns*4);
  const b={X,Y,Z,M,n,g,gw:w,h,d,o:[x0,y0,z0],com:[cx,cy,cz],mass,p:[0,0,0],q:[0,0,0,1],pp:[0,0,0],pq:[0,0,0,1],v:[0,0,0],m:new Float64Array(9),ns,nz:ns,S,buf,vao:cubeVAO(buf,[4],16),rad:Math.hypot(w,h,d)/2,age:0,gen:0,own:0,rb:null};bodies.push(b);if(MMHost.HT.length)MMHost.hautBody(b);return b}
function place(b,p,q,v,w,sleep){ // Körper in die Physik einsetzen; er wartet, bis das Gelände darunter aktuell ist
  b.p=p.slice();b.pp=p.slice();b.q=q.slice();b.pq=q.slice();b.v=v.slice();
  b.rb=PW.createRigidBody(RP.RigidBodyDesc.dynamic().setTranslation(...p).setRotation({x:q[0],y:q[1],z:q[2],w:q[3]}).setLinvel(...v).setAngvel(xyz(w)).setAngularDamping(.25).setLinearDamping(.02).setCcdEnabled(b.n<1500));
  // Je größer der Brocken, desto gröber seine Kollisionsform. Ein Schritt bleibt so auch beim Einsturz unter der Bildzeit
  let D,sz=1;if(b.n<=GROB[0]){const a=[];const all=b.n<=300;for(let k=0;k<(all?b.n:b.ns);k++)all?a.push(b.X[k]-b.o[0],b.Y[k]-b.o[1],b.Z[k]-b.o[2]):a.push(Math.round(b.S[k*4]-.5+b.com[0])-b.o[0],Math.round(b.S[k*4+1]-.5+b.com[1])-b.o[1],Math.round(b.S[k*4+2]-.5+b.com[2])-b.o[2]);D=new Int32Array(a)}
  else{sz=b.n<=GROB[1]?2:b.n<=GROB[2]?3:4;const c0=v=>Math.ceil(v/sz),w2=c0(b.gw),h2=c0(b.h),d2=c0(b.d),c=new Uint8Array(w2*h2*d2),a=[],mn=[0,0,2,6,13][sz];for(let k=0;k<b.n;k++)c[(((b.Y[k]-b.o[1])/sz|0)*d2+((b.Z[k]-b.o[2])/sz|0))*w2+((b.X[k]-b.o[0])/sz|0)]++;
    for(let y=0;y<h2;y++)for(let z=0;z<d2;z++)for(let x=0;x<w2;x++)if(c[(y*d2+z)*w2+x]>mn)a.push(x,y,z);D=new Int32Array(a.length?a:[0,0,0])}
  // Bruchstücke rollen mit glatter Hülle, das halbiert die Rechenzeit gegenüber Voxel gegen Voxel
  let hu=null;if(b.gen>=1&&b.n>200){const q=[],st=Math.max(1,b.ns/420|0);for(let k=0;k<b.ns;k+=st)q.push(b.S[k*4],b.S[k*4+1],b.S[k*4+2]);hu=RP.ColliderDesc.convexHull(new Float32Array(q))}
  {const bau=c=>PW.createCollider(c.setMass(b.mass).setFriction(.75).setRestitution(.05).setCollisionGroups((b.br=b.gen>=1)?G_BR:G_DYN),b.rb),vx=()=>RP.ColliderDesc.voxels(D,{x:sz,y:sz,z:sz}).setTranslation(b.o[0]-b.com[0],b.o[1]-b.com[1],b.o[2]-b.com[2]);try{bau(hu||vx())}catch(e){bau(vx())}} // flache Stücke haben keine Hülle
  BY.set(b.rb.handle,b);mat(b);umher(b,ci=>{if(!pch.has(ci)&&!b.br)pdirty.add(ci)});b.wait=true;b.rb.setEnabled(false);b.nap=sleep;return b}
// Alle Blöcke, die der Quader um den Körper berührt. Bei langen Körpern viel weniger als die Kugel
function umher(b,f){const m=b.m,e=[b.gw,b.h,b.d].map((l,i)=>Math.max(b.com[i]-b.o[i],b.o[i]+l-b.com[i])),r=k=>Math.abs(m[k])*e[0]+Math.abs(m[k+3])*e[1]+Math.abs(m[k+6])*e[2]+1.5,X=r(0),Y=r(1),Z=r(2),g=(v,n)=>clamp(Math.floor(v)>>5,0,n-1);
  for(let y=g(b.p[1]-Y,MMHost.CH),y1=g(b.p[1]+Y,MMHost.CH);y<=y1;y++)for(let z=g(b.p[2]-Z,MMHost.CD),z1=g(b.p[2]+Z,MMHost.CD);z<=z1;z++)for(let x=g(b.p[0]-X,MMHost.CW),x1=g(b.p[0]+X,MMHost.CW);x<=x1;x++)f((y*MMHost.CD+z)*MMHost.CW+x)}
function mat(b){const[x,y,z,w]=b.q,m=b.m;m[0]=1-2*(y*y+z*z);m[1]=2*(x*y+z*w);m[2]=2*(x*z-y*w);m[3]=2*(x*y-z*w);m[4]=1-2*(x*x+z*z);m[5]=2*(y*z+x*w);m[6]=2*(x*z+y*w);m[7]=2*(y*z-x*w);m[8]=1-2*(x*x+y*y)}
function inBody(b,x,y,z){x-=b.p[0];y-=b.p[1];z-=b.p[2];const m=b.m,a=Math.floor(m[0]*x+m[1]*y+m[2]*z+b.com[0]-b.o[0]),c=Math.floor(m[3]*x+m[4]*y+m[5]*z+b.com[1]-b.o[1]),e=Math.floor(m[6]*x+m[7]*y+m[8]*z+b.com[2]-b.o[2]);
  if(a<0||c<0||e<0||a>=b.gw||c>=b.h||e>=b.d)return false;const t=b.g[(c*b.d+e)*b.gw+a];return t!==0&&!MMHost.SOFT[t]}
function boxBody(b,x,y,z,r,h){const dx=x-b.p[0],dy=y+h/2-b.p[1],dz=z-b.p[2],R0=b.rad+h/2+r;if(dx*dx+dy*dy+dz*dz>R0*R0)return false;
  for(let k=0;k<=8;k++)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(inBody(b,x+i*r,y+h*k/8,z+j*r))return true;return false}
function kill(b){if(b.rb){if(grab&&grab.rb===b.rb)MMHost.drop();BY.delete(b.rb.handle);PW.removeRigidBody(b.rb);b.rb=null}b.dead=true;if(!MMHost.repKill(b)){gl.deleteVertexArray(b.vao);gl.deleteBuffer(b.buf)}const i=bodies.indexOf(b);if(i>=0)bodies.splice(i,1)}
function crumble(b,idxs,X,Y,Z,M,n){for(let i=0;i<n;i++){const r=qrot(b.q,X[i]+.5-b.com[0],Y[i]+.5-b.com[1],Z[i]+.5-b.com[2]);debris(b.p[0]+r[0],b.p[1]+r[1],b.p[2]+r[2],b.v[0]+(R()-.5)*8,b.v[1]*.4+R()*6,b.v[2]+(R()-.5)*8,.95,M[i])}}
function splitOff(b,own,s,n,kick,dim){const X=new Int16Array(n),Y=new Int16Array(n),Z=new Int16Array(n),M=new Uint8Array(n);let j=0;for(let i=0;i<b.n;i++)if(own[i]===s){X[j]=b.X[i];Y[j]=b.Y[i];Z[j]=b.Z[i];M[j++]=b.M[i]}
  if(n<(pwT>7?160:pwT>4?60:14)){if(n>40)puff(...b.p,0,4,0,8,8,2,DUST,.5);crumble(b,0,X,Y,Z,M,Math.min(n,45));return}
  const c=mkBody(X,Y,Z,M,n),r=qrot(b.q,c.com[0]-b.com[0],c.com[1]-b.com[1],c.com[2]-b.com[2]),w=b.rb?arr(b.rb.angvel()):[0,0,0];c.gen=b.gen+dim;c.own=b.own;c.bruch=b.bruch;
  place(c,[b.p[0]+r[0],b.p[1]+r[1],b.p[2]+r[2]],b.q,[b.v[0]+w[1]*r[2]-w[2]*r[1]+r[0]*kick,b.v[1]+w[2]*r[0]-w[0]*r[2],b.v[2]+w[0]*r[1]-w[1]*r[0]+r[2]*kick],w)}
function fracture(b){if(b.dead)return;
  const k=clamp((b.n/1500|0)+2,2,pwT>6?4:9),sd=[];for(let i=0;i<k;i++){const j=R()*b.n|0;sd.push([b.X[j],b.Y[j],b.Z[j]])}
  const own=new Uint8Array(b.n),cnt=new Int32Array(k);for(let i=0;i<b.n;i++){let m=1e9,t=0;for(let s=0;s<k;s++){const q=sd[s],dx=b.X[i]-q[0],dy=(b.Y[i]-q[1])*1.3,dz=b.Z[i]-q[2],e=dx*dx+dy*dy+dz*dz;if(e<m){m=e;t=s}}own[i]=t;cnt[t]++}
  for(let s=0;s<k;s++)if(cnt[s])splitOff(b,own,s,cnt[s],.12,1);kill(b)}
function carveBody(b,x,y,z,r,push){ // Loch in ein loses Teil schlagen; getrennte Reste werden eigene Körper
  const v=[x-b.p[0],y-b.p[1],z-b.p[2]],l=qrot([-b.q[0],-b.q[1],-b.q[2],b.q[3]],...v),cx=l[0]+b.com[0],cy=l[1]+b.com[1],cz=l[2]+b.com[2];let hit=0;const own=new Uint8Array(b.n).fill(255);
  for(let i=0;i<b.n;i++){const dx=b.X[i]+.5-cx,dy=b.Y[i]+.5-cy,dz=b.Z[i]+.5-cz,q=dx*dx+dy*dy+dz*dz,k=r*MMHost.HARD[b.M[i]];if(q>k*k)continue;own[i]=254;hit++;if(R()<.35){const w=qrot(b.q,b.X[i]+.5-b.com[0],b.Y[i]+.5-b.com[1],b.Z[i]+.5-b.com[2]),e=push/(Math.sqrt(q)+1);debris(b.p[0]+w[0],b.p[1]+w[1],b.p[2]+w[2],b.v[0]+(R()-.5)*e,b.v[1]+R()*e,b.v[2]+(R()-.5)*e,.5+R()*.5,b.M[i])}}
  if(!hit)return 0;const w=b.gw,wd=w*b.d,at=new Int32Array(b.g.length).fill(-1);for(let i=0;i<b.n;i++)if(own[i]===255)at[((b.Y[i]-b.o[1])*b.d+b.Z[i]-b.o[2])*w+b.X[i]-b.o[0]]=i;
  const st=[],nb=[1,-1,w,-w,wd,-wd];let s=0;for(let i=0;i<b.n;i++){if(own[i]!==255)continue;if(s>200){own[i]=254;continue}own[i]=s;st.push(i);let n=1;while(st.length){const j=st.pop(),X=b.X[j]-b.o[0],Z=b.Z[j]-b.o[2],p=((b.Y[j]-b.o[1])*b.d+Z)*w+X;for(let k=0;k<6;k++){if(k===0&&X===w-1||k===1&&X===0||k===2&&Z===b.d-1||k===3&&Z===0)continue;const t=at[p+nb[k]];if(t>=0&&own[t]===255){own[t]=s;n++;st.push(t)}}}splitOff(b,own,s,n,0,0);s++}
  kill(b);return hit}
