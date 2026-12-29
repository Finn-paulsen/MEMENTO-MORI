'use strict';
function house(x0,z0,w,d,h,gy,wall,roof,t,door){HAEUSER.push([x0,z0,w,d,h,gy,wall,roof,t,door]);
  const x1=x0+w-1,z1=z0+d-1,y1=gy+h-1;
  box(x0,gy-2,z0,x1,y1,z1,wall);box(x0+t,gy,z0+t,x1-t,y1,z1-t,0);
  for(let x=x0+6;x+4<x1-3;x+=10){box(x,gy+5,z0,x+3,gy+9,z0+t-1,GLASS);box(x,gy+5,z1-t+1,x+3,gy+9,z1,GLASS)}
  for(let z=z0+6;z+4<z1-3;z+=10){box(x0,gy+5,z,x0+t-1,gy+9,z+3,GLASS);box(x1-t+1,gy+5,z,x1,gy+9,z+3,GLASS)}
  const mx=x0+(w>>1),mz=z0+(d>>1);
  if(door==='n')box(mx-3,gy,z0,mx+3,gy+9,z0+t-1,0);if(door==='s')box(mx-3,gy,z1-t+1,mx+3,gy+9,z1,0);
  if(door==='w')box(x0,gy,mz-3,x0+t-1,gy+9,mz+3,0);if(door==='e')box(x1-t+1,gy,mz-3,x1,gy+9,mz+3,0);
  if(roof)for(let i=0;i<=(d>>1)+1;i++){const y=y1+1+(i>>1);box(x0-1,y,z0-1+i,x1+1,y+1,z0-1+i,roof);box(x0-1,y,z1+1-i,x1+1,y+1,z1+1-i,roof);
    if(i>1){box(x0,y1+1,z0-1+i,x0,y,z0-1+i,wall);box(x0,y1+1,z1+1-i,x0,y,z1+1-i,wall);box(x1,y1+1,z0-1+i,x1,y,z0-1+i,wall);box(x1,y1+1,z1+1-i,x1,y,z1+1-i,wall)}}
}
function watch(x,z,gy){for(const[a,b]of[[0,0],[9,0],[0,9],[9,9]])box(x+a,gy-2,z+b,x+a+1,gy+24,z+b+1,WOOD);
  box(x-1,gy+18,z-1,x+11,gy+18,z+11,PLANK);for(let i=0;i<2;i++){box(x-1,gy+19,z-1+i*12,x+11,gy+21,z-1+i*12,PLANK);box(x-1+i*12,gy+19,z-1,x-1+i*12,gy+21,z+11,PLANK)}
  box(x-2,gy+25,z-2,x+12,gy+26,z+12,ROOF)}
const LOOSE0=[];function crates(x,z,gy){for(const[a,b,c]of[[0,0,0],[6,0,1],[3,5,1]]){const v=[];for(let i=0;i<5;i++)for(let j=0;j<5;j++)for(let k=0;k<5;k++)v.push([x+a+i,gy+b+j,z+c+k]);LOOSE0.push([v,CRATE])}}
function build(){
  let s=SITE.home,g=s.h;
  house(s.x-17,s.z-13,34,26,13,g,CHAR,0,1,'s');
  for(let x=s.x-18;x<s.x+18;x++)for(let z=s.z-14;z<s.z+14;z++){const cut=g+2+Math.floor(noise(x/6,z/6)*15);for(let y=cut;y<g+16;y++)V[idx(x,y,z)]=0}
  for(let y=g;y<g+14;y++)for(let x=s.x-18;x<s.x+18;x++)for(const z of[s.z-13,s.z+12])if(V[idx(x,y,z)]===GLASS)V[idx(x,y,z)]=0;
  for(let y=g;y<g+14;y++)for(let z=s.z-14;z<s.z+14;z++)for(const x of[s.x-17,s.x+16])if(V[idx(x,y,z)]===GLASS)V[idx(x,y,z)]=0;
  box(s.x+9,g-2,s.z-9,s.x+13,g+21,s.z-5,BRICK);
  for(let i=0;i<22;i++){box(s.x-12+i,g+(i>>2),s.z-2,s.x-12+i,g+(i>>2)+1,s.z-1,CHAR)}
  s=SITE.saw;g=s.h;
  house(s.x-34,s.z-26,30,24,14,g,PLANK,ROOF,1,'s');
  for(let x=0;x<=44;x+=11)for(const z of[0,26])box(s.x+x,g-2,s.z-30+z,s.x+x+1,g+16,s.z-29+z,WOOD);
  box(s.x-2,g+17,s.z-32,s.x+47,g+18,s.z-1,PLANK);
  for(let r=0;r<3;r++)for(let i=0;i<4-r;i++){const cx=s.x+8+i*7+r*3.5,cy=g+3+r*7;const v=[];for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++)if(x*x+y*y<=10)for(let z=-24;z<=-8;z++)v.push([(cx|0)+x,cy+y,s.z+z]);LOOSE0.push([v,WOOD])}
  watch(s.x-30,s.z+22,g);watch(s.x+32,s.z+20,g);crates(s.x-2,s.z+24,g);crates(s.x+16,s.z+12,g);
  s=SITE.quarry;g=s.h;
  house(s.x-34,s.z-20,38,28,17,g,BRICK,ROOF,2,'s');house(s.x-26,s.z+26,24,18,12,g,PLANK,ROOF,1,'n');
  for(let y=g-2;y<g+34;y++)for(let x=-9;x<=9;x++)for(let z=-9;z<=9;z++){const r=Math.hypot(x,z);if(r<9.4&&(r>7.3||y>g+31||y===g+15))V[idx(s.x+24+x,y,s.z+34+z)]=CONC}
  {const x=s.x+24,z=s.z-28;for(let y=g-2;y<g+50;y++){for(const[a,b]of[[0,0],[5,0],[0,5],[5,5]])box(x+a,y,z+b,x+a,y,z+b,METAL);const k=(y-g+60)%10,q=k<5?k:10-k;V[idx(x+q,y,z)]=METAL;V[idx(x+q,y,z+5)]=METAL;V[idx(x,y,z+q)]=METAL;V[idx(x+5,y,z+q)]=METAL}
   for(let i=-14;i<48;i++){box(x+2,g+50,z+i,x+3,g+50,z+i,METAL);if(i%3===0)box(x+2,g+51,z+i,x+3,g+52,z+i,METAL);box(x+2,g+53,z+i,x+3,g+53,z+i,METAL)}
   box(x,g+45,z-14,x+5,g+49,z-9,CONC);box(x+2,g+30,z+42,x+2,g+49,z+42,METAL)}
  watch(s.x-50,s.z+4,g);crates(s.x-4,s.z+14,g);crates(s.x+6,s.z-6,g);
  s=SITE.tower;g=s.h;
  {const R=20,x0=s.x-R,x1=s.x+R,z0=s.z-R,z1=s.z+R;
   for(let f=0;f<4;f++){const y=g+f*13;
     box(x0,y-(f?0:2),z0,x1,y+12,z1,CONC);box(x0+2,y,z0+2,x1-2,y+11,z1-2,0);
     for(let k=0;k<4;k++){const a=x0+5+k*8+(k>1?1:0),b=z0+5+k*8+(k>1?1:0);
       if(f){box(a,y+3,z0,a+4,y+9,z0+1,GLASS);box(a,y+3,z1-1,a+4,y+9,z1,GLASS);box(x0,y+3,b,x0+1,y+9,b+4,GLASS);box(x1-1,y+3,b,x1,y+9,b+4,GLASS)}
       else{box(a,y,z0,a+5,y+9,z0+1,k===1||k===2?0:GLASS);box(a,y,z1-1,a+5,y+9,z1,k===1||k===2?0:GLASS);box(x0,y+2,b,x0+1,y+9,b+5,GLASS);box(x1-1,y+2,b,x1,y+9,b+5,GLASS)}}
     for(const[a,b]of[[-7,-7],[6,-7],[-7,6],[6,6]])box(s.x+a,y-(f?0:2),s.z+b,s.x+a+1,y+12,s.z+b+1,CONC)}
   box(x0,g+52,z0,x1,g+53,z1,CONC);box(x0-1,g+48,z0-1,x1+1,g+51,z0-1,RED);box(x0-1,g+48,z1+1,x1+1,g+51,z1+1,RED);box(x0-1,g+48,z0-1,x0-1,g+51,z1+1,RED);box(x1+1,g+48,z0-1,x1+1,g+51,z1+1,RED);
   box(s.x+8,g+54,s.z+8,s.x+13,g+58,s.z+13,CONC);box(s.x-6,g+54,s.z-6,s.x-6,g+64,s.z-6,METAL)}
  {const R=58;for(let i=-R;i<=R;i++){if(Math.abs(i)<9)continue;for(const k of[-R,R]){box(s.x+i,g-2,s.z+k,s.x+i,g+8,s.z+k+1,CONC);box(s.x+k,g-2,s.z+i,s.x+k+1,g+8,s.z+i,CONC)}}}
  watch(s.x-46,s.z+36,g);watch(s.x+34,s.z+36,g);house(s.x-52,s.z-50,28,20,12,g,PLANK,ROOF,1,'s');crates(s.x+34,s.z-30,g);crates(s.x+30,s.z+10,g);crates(s.x-36,s.z+8,g);
  city();kraftwerk();decor();pass();decorNeu();bauOrte();bauTaten();bauMehr();bauKeller();bauMoebel();saegeBau();flughafenBau();flugTechnikBau();bauSchloss();bauKryo();bauSeeSperre();bauDenkmal();bauNacht();bauSperren();bauSpuren();edenBau();vsBau();rueckBau();kuesteBau();leiternBau();wachBau();echo47Bau();lieferGleisPlan();
}
