'use strict';
/* ------------------------------------------------ Trümmer, Partikel, Licht */
const R=Math.random,MD=3200,deb=[];let debI=0;
function debris(x,y,z,vx,vy,vz,s,m,life){const o=deb.length<MD?(deb[deb.length]={}):deb[debI=(debI+1)%MD];o.x=x;o.y=y;o.z=z;o.vx=vx;o.vy=vy;o.vz=vz;o.s=s;o.c=MMHost.PAL[m];o.e=-20-R();o.form=m===MMHost.WOOD||m===MMHost.PLANK||m===MMHost.CRATE?1:m===MMHost.GLASS||m===MMHost.DGLASS?2:0;o.life=life||5+R()*8;o.a=R()*6;o.w=(R()-.5)*18;const a=R()*6.28,b=R()*2-1,k=Math.sqrt(1-b*b);o.ax=Math.cos(a)*k;o.ay=b;o.az=Math.sin(a)*k;o.rest=false}
const parts=[];function puff(x,y,z,vx,vy,vz,s,g,life,c,a){if(parts.length<MAXP)parts.push({x,y,z,vx,vy,vz,s,g,life,max:life,c,a})}
const lights=[];const flash=(x,y,z,c,r,life)=>{lights.unshift({x,y,z,c,r,life,max:life});lights.length=Math.min(lights.length,4)};
const DUST=[.42,.33,.28],SMOKE=[.13,.11,.12],FIRE=[1,.62,.24];
function stepFx(dt){
  for(let i=deb.length-1;i>=0;i--){const o=deb[i];o.life-=dt;if(o.life<=0){deb[i]=deb[deb.length-1];deb.pop();continue}
    if(o.rest){if(!solid(o.x|0,(o.y-.6)|0,o.z|0))o.rest=false;continue}
    o.vy-=60*dt;o.a+=o.w*dt;let nx=o.x+o.vx*dt;if(solid(Math.floor(nx),Math.floor(o.y),Math.floor(o.z))){o.vx*=-.35;nx=o.x}o.x=nx;
    let nz=o.z+o.vz*dt;if(solid(Math.floor(o.x),Math.floor(o.y),Math.floor(nz))){o.vz*=-.35;nz=o.z}o.z=nz;
    const hs=o.s*.5;let ny=o.y+o.vy*dt;if(solid(Math.floor(o.x),Math.floor(ny-(o.vy<0?hs:-hs)),Math.floor(o.z))){if(o.vy<-7){o.vy*=-.32;o.vx*=.6;o.vz*=.6;o.w*=.6}else if(o.vy<=0){o.vx=o.vz=o.vy=0;o.rest=true}else o.vy=0;ny=o.y}o.y=ny}
  if(deb.length<MD)debI=0;
  for(let i=parts.length-1;i>=0;i--){const o=parts[i];o.life-=dt;if(o.life<=0){parts[i]=parts[parts.length-1];parts.pop();continue}const k=Math.exp(-2.2*dt);o.vx*=k;o.vy*=k;o.vz*=k;o.x+=o.vx*dt;o.y+=(o.vy+(o.up||0))*dt;o.z+=o.vz*dt;o.s+=o.g*dt}
  for(let i=lights.length-1;i>=0;i--)if((lights[i].life-=dt)<=0)lights.splice(i,1)}
