'use strict';
// Laub hält Figuren nicht auf, sonst bleibt man an Hängen unter Zweigen stecken
const firm=(x,y,z)=>{if(!solid(x,y,z))return false;if(x<0||z<0||y<0||x>=MMHost.W||z>=MMHost.D)return true;const m=V[idx(x,y,z)];return !MMHost.SOFT[m]};
let touch=null;function hitBox(x,y,z,r,h,near){touch=null;if(near)for(const b of near)if(boxBody(b,x,y,z,r,h)){touch=b;return true}const x0=Math.floor(x-r),x1=Math.floor(x+r),y0=Math.floor(y),y1=Math.floor(y+h),z0=Math.floor(z-r),z1=Math.floor(z+r);for(let b=y0;b<=y1;b++)for(let c=z0;c<=z1;c++)for(let a=x0;a<=x1;a++)if(firm(a,b,c))return true;return false}
function move(o,dt,r,h){ // Bewegung mit Kollision, Stufen bis 50 cm werden automatisch genommen
  const st=Math.max(1,Math.ceil(Math.max(Math.abs(o.vx),Math.abs(o.vy),Math.abs(o.vz))*dt/.8));dt/=st;o.block=false;
  for(let i=0;i<st;i++){for(const a of['x','z']){const d=o['v'+a]*dt;if(!d)continue;const n={x:o.x,z:o.z};n[a]+=d;if(!hitBox(n.x,o.y,n.z,r,h,o.near))o[a]=n[a];else{const tb=touch;let ok=false;if(tb&&tb.rb&&o===MMHost.pl){const g=Math.sign(d),k=g*clamp(tb.mass*(13-tb.v[a==='x'?0:2]*g),0,90);tb.rb.applyImpulse({x:a==='x'?k:0,y:0,z:a==='z'?k:0},true)}if(o.ground)for(const s of[1.01,2.01])if(!hitBox(n.x,o.y+s,n.z,r,h,o.near)){o.y+=s;o[a]=n[a];ok=true;break}if(!ok){o['v'+a]=0;o.block=true}}}
    const ny=o.y+o.vy*dt;if(!hitBox(o.x,ny,o.z,r,h,o.near)){o.y=ny;o.ground=false;o.on=null}else{if(o.vy<0){o.ground=true;o.on=touch;const f=Math.floor(o.y)+.001;if(!o.on&&!hitBox(o.x,f,o.z,r,h,o.near))o.y=f}o.vy=0}}
  if(o.on&&o.on.rb&&!o.on.dead){const v=o.on.v,x=o.x+v[0]*dt*st,z=o.z+v[2]*dt*st;if(Math.hypot(v[0],v[2])<40&&!hitBox(x,o.y+.05,z,r,h)){o.x=x;o.z=z}}
  if(hitBox(o.x,o.y,o.z,r,h,o.near)&&!hitBox(o.x,o.y+.3,o.z,r,h)){o.y+=12*dt*st}}
const nearOf=(o,d)=>bodies.filter(b=>b.rb&&!(grab&&grab.b===b)&&Math.abs(b.p[0]-o.x)<b.rad+d&&Math.abs(b.p[2]-o.z)<b.rad+d)
const hitR={x:0,y:0,z:0,nx:0,ny:0,nz:0,t:0,m:0};
function ray(ox,oy,oz,dx,dy,dz,max){let x=Math.floor(ox),y=Math.floor(oy),z=Math.floor(oz);const sx=dx>0?1:-1,sy=dy>0?1:-1,sz=dz>0?1:-1,ix=Math.abs(1/dx),iy=Math.abs(1/dy),iz=Math.abs(1/dz);let tx=(dx>0?x+1-ox:ox-x)*ix,ty=(dy>0?y+1-oy:oy-y)*iy,tz=(dz>0?z+1-oz:oz-z)*iz,t=0,a=0;
  while(t<=max){if(solid(x,y,z)){hitR.x=ox+dx*t;hitR.y=oy+dy*t;hitR.z=oz+dz*t;hitR.t=t;hitR.nx=a===1?-sx:0;hitR.ny=a===2?-sy:0;hitR.nz=a===3?-sz:0;hitR.m=x<0||z<0||y<0||x>=MMHost.W||z>=MMHost.D?MMHost.BED:V[idx(x,y,z)];return hitR}
    if(tx<ty&&tx<tz){x+=sx;t=tx;tx+=ix;a=1}else if(ty<tz){y+=sy;t=ty;ty+=iy;a=2}else{z+=sz;t=tz;tz+=iz;a=3}}return null}
