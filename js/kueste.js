'use strict';
// Die Südschlucht mündet bei x=900. Durchgehende Fahrbahn bis zum Nordkai.
function kuesteBoden(top){
  for(let z=2048;z<D;z++)for(let x=0;x<W;x++){
    const i=z*W+x,n=noise(x/66,z/66),r=noise(x/18,z/18);
    const u=2180+75*Math.sin(x/210)+80*n-z;
    let h=clamp(18+u*.36+(n-.5)*18+(r-.5)*6,6,78);
    if(z<2110)h+=(HM[2047*W+x]-h)*(2110-z)/62;
    if(x>800&&x<1000){
      const a=Math.abs(x-900);
      h+=(clamp(12+(a-16)*.8,10,24)-h)*clamp((100-a)/30,0,1)*clamp((2280-z)/45,0,1)
    }
    const str=Math.min(Math.hypot(Math.max(940-x,x-1660,0),z-2120),Math.hypot(x-1660,Math.max(2120-z,z-2260,0)));
    h+=(24-h)*clamp((33-str)/23,0,1);
    // Vulkanischer Felsturm und vorgelagerte Schären
    const dist=Math.hypot(x-1210,(z-2780)*1.12);
    h=Math.max(h,clamp(113-(dist+12*n+5*r-82)*1.65,5,108));
    for(const [a,b,t] of KUEST_RIFF)h=Math.max(h,t-Math.hypot(x-a,z-b)*.84+12*n);
    h=Math.round(h);HM[i]=h;GM[i]=h<=WL?1:0;
    top[i]=str<=10?ASPH:h<=21?SAND:h>65||r>.66?ROCK:n>.49?HEATH:GRASS
  }
  // Den alten Randwall im Flussbett und am Ostufer öffnen.
  for(let z=1970;z<=2048;z++)for(let x=866;x<=962;x++){
    const i=z*W+x,a=Math.abs(x-900),t=clamp((z-1970)/40,0,1)*clamp(Math.min(x-866,962-x)/10,0,1);
    const h=Math.round(HM[i]*(1-t)+clamp(12+(a-16)*.8,10,24)*t);
    HM[i]=h;GM[i]=+(h<=WL);top[i]=h<=21?SAND:GRAVEL
  }
}
const KUEST_RIFF=[[235,2430,56],[280,2460,39],[744,2840,42],[901,2645,32],[1310,2890,52],[1810,2760,40],[139,2960,31]];
function kuesteBau(){
  const b=box;
  function deck(x,z,u,v,y,m=CONC){
    b(x,y-2,z,u,y-1,v,m);
    for(let i=x+2;i<u;i+=19)for(let j=z+2;j<v;j+=19)b(i,4,j,i+2,y-3,j+2,STEEL)
  }
  function text(x,y,z,t,w=24){tafelB(x,y,z,'s',w,4,t,{fg:'#ffe4a0',bg:'#102731',weit:260,px:60})}
  function halle(x,z,y,w,d,h,t){
    b(x,y,z,x+w,y+h,z+d,CONC);b(x+2,y,z+2,x+w-2,y+h-2,z+d-2,0);
    for(let i=x+3;i<x+w-7;i+=10){
      b(i,y+h-8,z,i+6,y+h-4,z+1,DGLASS);
      b(i,y+h-8,z+d-1,i+6,y+h-4,z+d,GLASS);
      b(i,y+h-1,z+4,i+4,y+h+1,z+d-4,GLASS);
      for(const j of [z-1,z+d+1])b(i-2,y,j,i-1,y+h,j,STEEL);
      b(i,y+h-2,z+5,i+1,y+h-2,z+d-6,NEONB)
    }
    for(const i of [x,x+w])b(i,y,z+6,i,y+h,z+7,GELB);
    const c=x+(w>>1);
    b(c-7,y,z-2,c+7,y+10,z+d+2,0);
    b(x-2,y+h,z-2,x+w+2,y+h+1,z+1,DUNKEL);
    b(x-2,y+h,z+d,x+w+2,y+h+1,z+d+2,DUNKEL);
    b(c-12,y+11,z+d+2,c+12,y+16,z+d+2,STEEL);text(c,y+14,z+d+3.05,t,23);
    for(let j=z+6;j<z+d-6;j+=10)b(x+4,y,j,x+9,y+5,j+5,CRATE)
  }
  function steg(x,y,z,id,name,X,Y,Z){
    b(x-3,y,z,x+3,y+6,z,STEEL);b(x-3,y+7,z,x+3,y+7,z,GELB);
    pult('knopf','see_'+id,name,x+.5,y+4,z+1.05,'s',{c:[1,.62,.12],schild:{},f:()=>{
      if(drive||hitBox(X,Y+.1,Z,1,7))return say('Ausstieg nicht frei.',3);
      Object.assign(pl,{x:X,y:Y+.1,z:Z,eye:Y+6.4,vx:0,vy:0,vz:0,yaw:0,pitch:0});
      krtAuf(X,Z,110);say(name,4)
    }})
  }
  talorteBau(deck,halle);
  // Treidelweg auf der Ostseite, vom Seeauslauf bis zum Schleusenkai.
  for(let z=1688;z<=2090;z++){
    const t=clamp((z-1910)/90,0,1),x=Math.round((RX[z]+31)*(1-t)+945*t);
    const y=20+Math.min(4,Math.floor((z-1688)/6));
    for(let i=x-7;i<=x+7;i++){
      const j=z*W+i;
      b(i,y,z,i,Math.max(y+12,HM[j]+45),z,0);HM[j]=Math.min(y,HM[j]);
      b(i,y-2,z,i,y-1,z,Math.abs(i-x)===7?WOOD:PLANK);
      if(z%10===0||!GM[j])b(i,Math.min(HM[j],y-3),z,i,y-3,z,WOOD)
    }
    if(z%24===0){b(x-7,y,z,x-7,y+5,z,WOOD);b(x-7,y+6,z,x-7,y+6,z,NEON)}
  }
  deck(Math.round(RX[1688])+31,1685,1100,1696,20,PLANK);
  // Schleusenkammer, zwei Schleusentürme und Leuchtfeuer
  for(const x of [841,919]){
    deck(x,2085,x+40,2250,24);
    b(x,7,2100,x+40,23,2245,CONC);
    for(const z of [2110,2204]){
      const a=x===841?x+20:x;
      b(a,24,z,a+19,57,z+20,STEEL);
      b(a-2,54,z-2,a+21,56,z+22,GELB);
      b(a,57,z,a+19,64,z+20,DGLASS);b(a-2,65,z-2,a+21,66,z+22,STEEL);
      for(let j=25;j<54;j+=6)b(a+7,j,z+20,a+12,j+2,z+20,NEONB)
    }
    for(let j=2090;j<2250;j+=13)b(x===841?881:919,18,j,x===841?882:920,26,j+2,DUNKEL)
  }
  b(878,51,2115,922,54,2121,STEEL);text(900,53,2122.05,'SALZSCHLEUSE',34);
  for(let y=24;y<86;y++)rund(850,2168,y<70?8:10,y,y,y>=78?NEON:y>=70?STEEL:y%20<10?RED:WHITE);
  rund(850,2168,12,86,88,DUNKEL);
  for(let x=950;x<=1650;x+=50)b(x,24,2109,x+2,25,2111,WHITE);
  steg(945,24,2227,'boot','Boot · Spindelgrund',540,36,2700);
  // Drei Plattformen und geschlossener Stegring
  for(const [x,z] of [[520,2680],[380,2540],[660,2540]]){
    deck(x-42,z-40,x+42,z+40,36,STEEL);
    for(const a of [-34,34])for(const c of [-32,32]){
      rund(x+a,z+c,6,4,34,RED);rund(x+a,z+c,7,21,24,WHITE)
    }
    for(const j of [-40,40])b(x-42,31,z+j,x+42,34,z+j,GELB);
    halle(x-28,z-29,36,50,32,21,'SPINDELGRUND');
    for(const a of [x-22,x-3])rund(a,z+22,7,36,49,RED);
    for(let i=0;i<60;i++){
      const r=12-Math.floor(i/6);
      for(const a of [-r,r])for(const c of [-r,r])b(x+6+a,59+i,z-14+c,x+7+a,59+i,z-13+c,GELB);
      if(i%10===0)b(x+6-r,59+i,z-14-r,x+7+r,59+i,z-13+r,STEEL)
    }
    b(x+6,119,z-14,x+7,123,z-13,NEON)
  }
  deck(420,2560,620,2570,36);
  for(let i=0;i<140;i++)for(const a of [-1,1]){
    const x=520+a*i,z=2680-i;
    b(x-7,34,z,x+7,35,z,STEEL);
    if(i%16===0)b(x,5,z,x+2,33,z+2,CONC)
  }
  steg(546,36,2690,'hafen','Boot · Salzschleuse',945,24,2237);
  // Plateau mit Landekreis, Wetterstation und Richtfunk
  deck(1158,2740,1262,2820,108);
  halle(1165,2745,108,56,35,20,'WOLKENBRUCH');
  rund(1233,2800,18,107,107,DUNKEL);rund(1233,2800,16,107,107,WHITE,true);
  for(const x of [1227,1237])b(x,107,2792,x+2,107,2808,GELB);
  b(1229,107,2799,1237,107,2801,GELB);
  for(const x of [1175,1208]){
    rund(x,2760,4,130,138,STEEL);
    for(let i=-10;i<=10;i++)rund(x,2760,Math.round(Math.sqrt(105-i*i)),149+i,149+i,WHITE)
  }
  steg(1192,108,2790,'flug','Helikopter · Werft',1550,24,2320);
  // Werft. Landzunge mit offenem, geflutetem Dock zwischen beiden Hallen
  for(let z=2210;z<=2510;z++)for(let x=1480;x<=1840;x++){
    const dock=z>=2330&&x>1620&&x<1700,i=z*W+x,h=dock?9:24;
    HM[i]=h;GM[i]=+dock;b(x,2,z,x,h-1,z,dock?ROCK:CONC);b(x,h,z,x,120,z,0)
  }
  halle(1500,2224,24,101,70,32,'WERFT   /   01');
  halle(1710,2240,24,104,108,36,'MASCHINENBAU');
  for(const z of [2360,2460]){
    for(const x of [1608,1712]){
      b(x-5,24,z-6,x+5,30,z+6,STEEL);b(x-3,31,z-3,x+3,95,z+3,GELB);
      for(let i=0;i<28;i++){const a=x+(x<1660?i:-i);b(a,61+i,z-2,a,64+i,z+2,GELB)}
    }
    b(1588,88,z-5,1732,96,z+5,GELB);b(1588,92,z+6,1732,93,z+6,DUNKEL);
    b(1642,82,z-6,1656,98,z+6,RED);b(1648,56,z,1650,81,z+1,STEEL);b(1644,53,z,1654,56,z+1,GELB)
  }
  for(let j=0;j<6;j++)for(let i=0;i<4;i++)for(let k=0;k<1+(j+i)%3;k++){
    const x=1740+i*22,z=2370+j*20;
    b(x,24+k*9,z,x+18,32+k*9,z+8,[RED,BLUE,STEEL][(i+j+k)%3]);
    b(x,25+k*9,z+9,x+1,31+k*9,z+9,WHITE)
  }
  steg(1550,24,2310,'berg','Helikopter · Wolkenbruch',1192,108,2800);
  rund(1548,2370,27,23,23,DUNKEL);rund(1548,2370,24,23,23,WHITE,true);
  for(const x of [1538,1555])b(x,23,2357,x+3,23,2383,GELB);
  b(1540,23,2369,1556,23,2372,GELB)
  wegeBau(steg);grossorteBau(steg,halle);sechserBau(halle,steg);
}
