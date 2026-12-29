'use strict';
// Westbecken, Seefestung und Marinekai. Die Wasserfläche folgt dem vorhandenen Talpegel.
function grossorteBau(steg,halle){
 const b=box;
 function tafelOrt(x,y,z,t){tafelB(x,y,z,'s',28,4,t,{fg:'#ffe6ad',bg:'#1b303a',weit:300})}
 function boden(x,z,h,m){
   const k=z*W+x;
   b(x,Math.min(h-1,HM[k]-1),z,x,h-1,z,m);b(x,h,z,x,H-1,z,0);
   HM[k]=h;GM[k]=+(h<=WL)
 }
 function treppe(x,y,z,n,dir=1){
   for(let i=0;i<2*n;i++){
     const a=z+dir*i,h=y+(i>>1);
     b(x-5,h-1,a,x+5,h,a,i%2?CONC:STEEL);
     for(const k of [-5,5])b(x+k,h,a,x+k,h+2,a,GELB)
   }
 }
 // Altgrund. Hang, versunkene Marktstraße und der aus dem Wasser ragende Glockenturm.
 for(let z=1190;z<=1684;z++)for(let x=14;x<=288;x++){
   const k=z*W+x,r=Math.hypot((x-142)/113,(z-1418)/218);
   if(r<1.23&&z<1580){
     const t=clamp((r-.78)/.45,0,1);
     boden(x,z,Math.round(4+(Math.max(24,HM[k])-4)*t),r<.82?GRAVEL:ROCK)
   }else if(z>=1580&&x>=32&&x<=254){
     const f=clamp((z-1640)/44,0,1);
     boden(x,z,Math.round(22+(HM[k]-22)*f),GRAVEL)
   }
 }
 for(let z=1300;z<1579;z++)for(let x=132;x<=150;x++)boden(x,z,5,ASPH);
 for(const x of [76,108,172,205])for(const z of [1328,1381,1434,1487,1540]){
   if((x===76||x===205)&&z===1540||x===172&&z===1434)continue;
   const h=10+(x+z)%8;
   b(x-11,4,z-14,x+11,h+4,z+14,BRICK);b(x-9,5,z-12,x+9,h+2,z+12,0);
   b(x-3,5,z+12,x+3,12,z+14,0);
   for(const a of [-8,6])b(x+a,h-2,z+13,x+a+2,h+1,z+14,DGLASS);
   for(let i=0;i<13;i++)for(const a of [-1,1])b(x+i*a,h+4+((12-i)>>1),z-15,x+i*a,h+5+((12-i)>>1),z+15,ROOF)
 }
 b(155,4,1416,188,23,1454,BRICK);b(157,5,1418,186,21,1452,0);
 b(165,5,1451,177,16,1454,0);
 for(let i=0;i<18;i++)b(154+i,24+i,1414,189-i,24+i,1456,DUNKEL);
 b(163,4,1443,179,54,1459,CONC);b(162,42,1447,180,51,1455,0);b(167,42,1442,175,51,1460,0);
 rund(171,1451,3,44,49,MESSING);
 for(let i=0;i<22;i++)rund(171,1451,11-(i>>1),55+i,55+i,DUNKEL);
 b(171,77,1451,171,81,1451,STEEL);b(169,79,1451,173,79,1451,STEEL);
 // Bogenmauer mit begehbarem Kontrollstollen und Stützrippen
 for(let x=31;x<=255;x++){
   const z=1580+Math.round(20*((x-143)/112)**2);
   for(let h=3;h<57;h++)b(x,h,z-6,x,h,z+6+Math.floor((57-h)*.38),CONC);
   b(x,34,z-3,x,45,z+5,0);b(x,56,z-5,x,56,z+5,ASPH);
   for(const a of [-6,6])b(x,57,z+a,x,59,z+a,STEEL);
   if(x%18===0)b(x,45,z,x,46,z+2,NEONB);
   if(x%24<5)b(x,21,z+6,x,53,z+17,STEEL);
   if(x%48<11)b(x,27,z+17,x,49,z+18,BLUE)
 }
 for(const x of [50,98,146,194,242]){
   const z=1580+Math.round(20*((x-143)/112)**2);
   b(x-6,57,z-13,x+6,69,z-7,STEEL);
   b(x-5,64,z-6,x+5,68,z-6,DGLASS);
   b(x-7,70,z-14,x+7,71,z-5,GELB)
 }
 for(const x of [62,208]){
   b(x-6,32,1583,x+6,45,1611,0);treppe(x,22,1635,12,-1);
   b(x-6,32,1583,x+6,33,1611,CONC)
 }
 halle(89,1612,22,102,40,28,'TURBINEN  /  ALTGRUND');
 for(const x of [106,127,154,175]){
   rund(x,1632,8,22,29,STEEL);rund(x,1632,7,30,31,RED);rund(x,1632,4,32,34,METAL)
 }
 for(let x=256;x<=408;x++){
   const h=Math.round(57+(HM[1600*W+408]-57)*(x-256)/152);
   for(let z=1595;z<=1605;z++)boden(x,z,h,ASPH)
 }
 // Flugdeck der Kranich. Durchgehender Hangar, Seitenöffnungen, zwei Aufgänge.
 for(let z=2690;z<=3010;z++){
   const r=Math.min(51,20+Math.floor((z-2690)*.43),34+Math.floor((3010-z)*.5));
   const w=Math.min(r-5,36);
   for(let y=8;y<=29;y++){
     const a=w-Math.floor((29-y)*.44);
     b(915-a,y,z,915+a,y,z,y<19?RED:STEEL)
   }
   for(const a of [-1,1])b(915+a*w,30,z,915+a*w,49,z,DUNKEL);
   b(915-r,50,z,915+r,52,z,STEEL);
   for(const a of [-1,1])b(915+a*(r-3),52,z,915+a*(r-3),52,z,z%15?GELB:NEONB);
   if(z%18<10)b(906,52,z,907,52,z,WHITE);
   if(z%20===0)b(915-w,48,z,915+w,49,z,CONC)
 }
 for(const z of [2730,2800,2900,2970]){
   b(875,30,z-10,955,45,z+10,0);b(871,28,z-11,959,29,z+11,STEEL);
   for(const x of [886,944])b(x,47,z-5,x+1,48,z+5,NEONB)
 }
 // Freie Treppenschächte zwischen den tragenden Decksbalken
 for(const z of [2750,2890]){
   b(922,50,z,934,52,z+45,0);b(922,46,z,934,49,z+45,0);treppe(928,30,z,23)
 }
 for(const z of [2770,2830,2870,2940])for(const x of [891,907]){
   b(x-2,30,z-10,x+2,34,z+11,DGLASS);b(x-8,32,z-1,x+8,33,z+4,WHITE);
   b(x-1,35,z+6,x+1,39,z+10,RED)
 }
 for(let i=0;i<7;i++)b(891+i*5,52,2705,893+i*5,52,2722,WHITE);
 for(const z of [2780,2830,2880])b(891,52,z,919,52,z+1,WHITE);
 for(const z of [2760,2955]){
   rund(888,z,14,52,52,WHITE,true);for(const x of [883,892])b(x,52,z-7,x+1,52,z+7,WHITE);b(885,52,z,891,52,z+1,WHITE)
 }
 halle(934,2808,53,24,58,22,'KRANICH');
 b(931,77,2805,961,84,2844,DGLASS);b(929,85,2803,963,87,2846,STEEL);
 b(946,88,2824,948,116,2826,STEEL);
 for(const y of [94,104,113])b(935,y,2824,959,y+1,2826,WHITE);
 b(946,117,2824,948,118,2826,NEON);
 // Inselgefängnis mit zwei Zellentrakten, Freihof, Außenmauer und Seetor.
 for(let x=90;x<=390;x++)for(let z=2630;z<=2910;z++){
   const r=Math.max(Math.abs(x-240)/120,Math.abs(z-2770)/106);
   if(r<1.21)boden(x,z,Math.max(7,Math.round(31-Math.max(0,r-1)*114)),r<.95?GRAVEL:ROCK)
 }
 for(const x of [133,347])b(x,31,2677,x+4,55,2863,CONC);
 for(const z of [2677,2859])b(133,31,z,351,55,z+4,CONC);
 for(const x of [135,349])for(const z of [2679,2861]){
   b(x-8,31,z-8,x+8,66,z+8,STEEL);b(x-10,67,z-10,x+10,74,z+10,DGLASS);
   b(x-12,75,z-12,x+12,77,z+12,DUNKEL);b(x,78,z,x,83,z,NEON)
 }
 for(const x of [152,270]){
   halle(x,2700,31,58,103,26,x===152?'BLOCK A':'BLOCK B');
   for(const a of [x+4,x+38]){
     for(let j=2705;j<=2795;j+=10)b(a,31,j,a+16,43,j,CONC);
     for(let j=2705;j<2795;j+=2)if(j%10>4)b(a+(a===x+4?16:0),31,j,a+(a===x+4?16:0),43,j,STEEL)
   }
 }
 b(228,31,2858,252,46,2864,0);b(222,47,2864,258,54,2865,STEEL);tafelOrt(240,51,2866.05,'INSEL   /   09');
 for(const x of [161,282])halle(x,2817,31,42,26,19,'WACHE');
 b(231,28,2870,249,30,2944,PLANK);
 for(let z=2870;z<=2944;z+=12)for(const x of [232,248])b(x,4,z,x+1,28,z+1,WOOD);
 // Fährpulte am südlichen Werftkai.
 for(const [id,n,x,y,z,u] of [['deck','Kranich',914,53,2984,1580],['insel','Insel 09',240,31,2928,1540]]){
   steg(u,24,2493,id,'Schiff · '+n,x,y,z+9);
   steg(x,y,z,id+'heim','Schiff · Werft',u,24,2503)
 }
 kuestenbahn()
}

// Der vorhandene Güterzug folgt weiterhin GLEIS[1]. Schotterbett, Viadukt und Tunnel teilen die Achse.
function kuestenbahn(){
 const P=GLEIS[1],ende=P[P.length-1],b=box;
 const l=strecke([[ende[0],ende[2]],[1722,1136],[1770,1144],[1850,1164],[1915,1230],[1934,1390],[1934,1650],[1934,1900],[1934,2050],[1910,2160],[1860,2210],[1855,2310],[1855,2480]]);
 const schiene=[];
 for(let i=0;i<l.length;i++){
   const p=l[i],a=l[Math.max(0,i-1)],c=l[Math.min(i+1,l.length-1)],d=Math.hypot(c[0]-a[0],c[2]-a[2])||1;
   const y=ende[1]-1;
   p[1]=y+1;P.push(p);
   for(let j=-7;j<=7;j+=.5){
     const x=Math.floor(p[0]-(c[2]-a[2])*j/d),z=Math.floor(p[2]+(c[0]-a[0])*j/d),k=z*W+x;
     const h=HM[k],tunnel=z>=1910&&z<=2050;
     if(tunnel){
       b(x,y,z,x,y+17,z,0);b(x,y+18,z,x,y+20,z,CONC);
       if(Math.abs(j)>=6)b(x,y,z,x,y+17,z,STEEL);
       if(z%10===0&&Math.abs(j)<2)b(x,y+18,z,x,y+18,z,NEONB)
     }else{
       b(x,y,z,x,H-1,z,0);
       if(h>y)HM[k]=y
     }
     if(h<y-3){if(i%26<3)b(x,h-1,z,x,y-2,z,CONC)}
     else b(x,Math.min(h-1,y-2),z,x,y-2,z,ROCK);
     b(x,y-2,z,x,y-1,z,STEEL);
     if(i%4<2&&Math.abs(j)<4)b(x,y-1,z,x,y-1,z,WOOD);
     if(Math.abs(j)===2)schiene.push(idx(x,y,z))
   }
 }
 // Geschlossene Fahrgasse auch an schrägen Querschnitten und Kurvenübergängen.
 for(const [x,y,z] of l){
   const a=Math.floor(x),c=Math.floor(z);
   b(a-5,y,c-5,a+5,y+14,c+5,0);

 }
 for(const i of schiene)V[i]=ROST;
 const bahn=ende[1];
 b(1838,2,2250,1848,bahn-1,2480,CONC);b(1838,bahn,2250,1848,H-1,2480,0);
 for(let i=0;i<bahn-24;i++)b(1837-i,23,2411,1837-i,bahn-1-i,2421,STEEL);
 b(1820,22,2410,1838,23,2422,CONC);
 for(let z=2260;z<2470;z+=28)b(1840,25,z,1841,48,z+1,STEEL);
 b(1836,49,2255,1849,50,2470,ROOF);
 b(1833,35,2457,1850,40,2457,STEEL);tafelB(1842,38,2458,'s',16,4,'WERFTKAI',{fg:'#ffe7ac'})
}
