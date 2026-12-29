'use strict';
/* Neues Land jenseits der Berge (v6). Das alte Tal belegt weiter 0..1023 und bleibt Voxel für Voxel gleich,
   dieses Land schließt im Osten und Süden an. Verbindung: ein Pass hinter der Stadt und die Schlucht des Flusses. */
const ALT=1024;
const RIVER2=[[1023,560],[1150,545],[1280,640],[1400,860],[1480,960],[1560,1000],[1700,1010],[1850,930],[2047,900]];
const SEE={x:1000,z:1560,r:150};
// Ebene Plätze für die nächsten Anlagen, bisher nur Wiese
const NEU={bahnhof:{x:1330,z:830,r:95,h:29},flugfeld:{x:1560,z:470,r:190,h:32},stahlwerk:{x:1720,z:1180,r:120,h:31},hafen:{x:1245,z:1560,r:80,h:22},park:{x:420,z:1480,r:110,h:29}},NL=Object.values(NEU);
const ROADN=[[{x:1165,z:797},NEU.bahnhof],[NEU.bahnhof,NEU.flugfeld],[NEU.bahnhof,NEU.stahlwerk],[NEU.stahlwerk,NEU.hafen],[NEU.hafen,{x:985,z:1290}],[{x:985,z:1290},NEU.park]];
const FELDN=[[1120,560,1220,680],[1440,900,1560,1010],[1340,1330,1450,1420],[200,1240,330,1330],[560,1620,680,1720],[1750,820,1850,920]];
const neuland=(x,z)=>x>=ALT||z>=ALT;
const seeufer=(x,z)=>neuland(x,z)?Math.hypot(x-SEE.x,(z-SEE.z)*1.15)-SEE.r-noise(x/30+3,z/30)*26:1e9;
function terrainNeu(top){
  for(let z=0;z<2048;z++)for(let x=z<ALT?ALT:0;x<W;x++){
    const lo=26+(noise(x/150,z/150)-.5)*30;let h=lo+(noise(x/52+9,z/52)-.5)*12+(noise(x/17,z/17+5)-.5)*2.4;
    const e=Math.min(x,z,W-1-x,2047-z,Math.hypot(Math.max(0,x-1023),Math.max(0,z-1023)));let cliff=false;
    const kn=noise(x/64+50,z/64+11);if(kn>.74){const k=sstep(.74,.9,kn);h+=k*30;cliff=k>.25}
    const rd=e>95?roadDist(x,z,ROADN):99;if(rd<30)h=lo+(h-lo)*sstep(7,30,rd);
    if(e<135){const k=(135-e)/135,rg=1-Math.abs(noise(x/46+3,z/46)*2-1);h+=k*k*52+k*rg*34+(noise(x/15,z/15)-.5)*10*k}
    for(const s of NL){const dx=x-s.x,dz=z-s.z;if(Math.abs(dx)<s.r+70&&Math.abs(dz)<s.r+70){const d=Math.hypot(dx,dz);if(d<s.r+70)h=s.h+(h-s.h)*sstep(s.r,s.r+70,d);if(d<s.r+26)cliff=false}}
    const w=shore(x,z);if(w<54&&Math.min(x,W-1-x,2047-z)>4){if(w>0)h=WL+1+w*.12+(h-WL-1-w*.12)*sstep(5,54,w);else{h=WL-1-Math.min(9,-w*.5);GM[z*W+x]=1}}
    h=clamp(Math.round(h),4,H-34);let m=GRASS;const n=noise(x/11,z/11)+hash(x,z)*.35,b=biome(x,z);
    if(b===3)m=n>.72?HEATH:GRASS;if(b===1&&n>.95)m=DIRT;else if(n>1.16)m=DIRT;
    if(cliff||h>50+n*7)m=ROCK;if(h>74+n*9)m=SNOW;
    if(inField(x,z)&&w>4&&rd>9)m=FIELD;if(w<5+n*3)m=w<-4?GRAVEL:SAND;if(w>-1&&rd<5+n*1.5)m=PATH;
    HM[z*W+x]=h;top[z*W+x]=m}}
// Pass: erst nach dem Bau des alten Tals eingeschnitten, damit dort sonst alles bleibt
const passZ=x=>797+(noise(x/60,4)-.5)*22*sstep(884,930,x)*(1-sstep(1130,1165,x));
function pass(){const hoch=[];
  // Der Fluss brach am alten Kartenrand ab, die Schlucht wird durchgezogen
  for(let z=1019;z<ALT;z++)for(let x=470;x<660;x++){const i=z*W+x,q=1018*W+x,t=HM[q],h=HM[i];if(shore(x,z)>50||t>=h)continue;for(let y=t;y<h;y++)V[idx(x,y,z)]=0;for(let y=h;y<h+46;y++)if(V[idx(x,y,z)])hoch.push(idx(x,y,z));V[idx(x,t-1,z)]=V[idx(x,t-1,1018)];HM[i]=t;GM[i]=GM[q]}
  for(let x=878;x<1185;x++){const c=passZ(x),r=sstep(878,905,x);for(let z=c-150|0;z<c+150;z++){const i=z*W+x,h=HM[i],q=Math.max(0,Math.abs(z-c)-15-noise(x/22,z/22)*8),t=Math.round(28.5+q*1.15+noise(x/9,z/9)*Math.min(4,q*.4));if(t>=h||r<=0)continue;
      for(let y=t;y<h;y++)V[idx(x,y,z)]=0;for(let y=h;y<Math.min(H,h+46);y++)if(V[idx(x,y,z)])hoch.push(idx(x,y,z));
      const n=noise(x/11,z/11);V[idx(x,t-1,z)]=Math.abs(z-c)<6+n*2?PATH:q>1?ROCK:GRASS;HM[i]=t}}
  // Bäume und Masten, die auf dem Weggenommenen standen, ganz entfernen
  const o=[1,-1,W,-W,W*D,-W*D];while(hoch.length){const i=hoch.pop();if(V[i]<=TERR)continue;V[i]=0;for(const d of o)if(V[i+d]>TERR)hoch.push(i+d)}}
function decorNeu(){const nah=(x,z,p)=>NL.some(s=>Math.hypot(x-s.x,z-s.z)<s.r+p),inPass=(x,z)=>x<1200&&Math.abs(z-797)<40;
  for(const[a,b]of ROADN){const L=Math.hypot(b.x-a.x,b.z-a.z);for(let z=Math.min(a.z,b.z)-40;z<=Math.max(a.z,b.z)+40;z++)for(let x=Math.min(a.x,b.x)-40;x<=Math.max(a.x,b.x)+40;x++){if(!neuland(x,z)||shore(x,z)>3.5)continue;const rd=roadDist(x,z,ROADN);if(rd>=11)continue;const e=rd>9.6;box(x,WL+1,z,x,WL+1,z,e?WOOD:PLANK);if(e&&(x+z)%7<2)box(x,WL+2,z,x,WL+4,z,WOOD);if(e)box(x,WL+5,z,x,WL+5,z,WOOD);if((x+z)%22<2&&rd>7)box(x,WL-10,z,x,WL,z,WOOD)}
    const dx=(b.x-a.x)/L,dz=(b.z-a.z)/L;for(let t=40;t<L-40;t+=52){const x=a.x+dx*t-dz*26|0,z=a.z+dz*t+dx*26|0;if(!neuland(x,z)||shore(x,z)<3||nah(x,z,4))continue;const g=HM[z*W+x];box(x,g-3,z,x,g+26,z,WOOD);for(let k=-4;k<=4;k++)box(x-dz*k,g+23,z+dx*k,x-dz*k,g+23,z+dx*k,WOOD)}}
  for(const[a,b,c,d]of FELDN){const po=(x,z)=>{if(shore(x,z)>3&&roadDist(x,z,ROADN)>10){const g=HM[z*W+x];box(x,g-1,z,x,g+3,z,WOOD)}};for(let x=a;x<=c;x+=6)for(const z of[b,d])po(x,z);for(let z=b;z<=d;z+=6)for(const x of[a,c])po(x,z);
    for(let k=0;k<7;k++){const x=a+8+rnd()*(c-a-16)|0,z=b+8+rnd()*(d-b-16)|0;if(shore(x,z)<6||roadDist(x,z,ROADN)<12)continue;const g=HM[z*W+x];for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(i*i+j*j<11)box(x+i,g+3+j,z-3,x+i,g+3+j,z+3,STRAW)}}
  for(const[x,z]of[[1240,720],[1800,300],[1150,1250],[800,1420],[1500,1750],[180,1750]]){const g=Math.max(HM[z*W+x],HM[(z+9)*W+x+9]);if(shore(x,z)>8)watch(x,z,g)}
  for(let i=0;i<900;i++){const x=30+rnd()*(W-60)|0,z=30+rnd()*(2048-60)|0;if(x<ALT+8&&z<ALT+8||inPass(x,z)||nah(x,z,2)||roadDist(x,z,ROADN)<19)continue;const w=shore(x,z);if(w>4&&rnd()<.45)continue;rock(x,z,2+rnd()*rnd()*8,w<8?ROCK:rnd()<.8?ROCK:DIRT)}
  for(let cz=2;cz<(2048/19|0)-2;cz++)for(let cx=2;cx<(W/19|0)-2;cx++){const x=cx*19+(rnd()*5|0),z=cz*19+(rnd()*5|0);if(x<ALT+8&&z<ALT+8||inPass(x,z))continue;const b=biome(x,z),d=noise(x/40+3,z/40),want=b===1?.72:b===2?.6:b===3?.1:.13;if(rnd()>want*(.45+d))continue;
    if(nah(x,z,8)||roadDist(x,z,ROADN)<17||shore(x,z)<5||inField(x,z))continue;const gy=HM[z*W+x];if(gy>66||V[idx(x,gy,z)])continue;tree(x,z,b===1?1:b===2?2:b===3?(rnd()<.5?1:2):(rnd()<.6?3:2))}}
