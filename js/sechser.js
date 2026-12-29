'use strict';
// Die sechs Großanlagen verwenden die vorhandene Voxelwelt, keine zusätzlichen Simulationsschritte.
function sechserBau(halle,steg){
 const b=box;
 function ebne(x,z,h,m){
   const k=z*W+x;
   b(x,Math.min(h-2,HM[k]-1),z,x,h-2,z,ROCK);
   b(x,h-1,z,x,h-1,z,m);b(x,h,z,x,H-1,z,0);HM[k]=h;GM[k]=0
 }
 function feld(x,z,u,v,y,r=20){
   for(let i=x-20;i<=u+20;i++)for(let j=z-20;j<=v+20;j++){
     const d=Math.max(0,x-i,i-u,z-j,j-v);
     if(d<r)ebne(i,j,Math.round(y+(HM[j*W+i]-y)*d/r),d?ROCK:CONC)
   }
 }
 function strasse(x,z,u,v,h,g){
   const n=Math.max(Math.abs(x-u),Math.abs(z-v));
   for(let i=0;i<=n;i++)for(let j=-6;j<=6;j++){
     const a=Math.round(x+(u-x)*i/n)+(x===u?j:0),c=Math.round(z+(v-z)*i/n)+(z===v?j:0);
     ebne(a,c,Math.round(h+(g-h)*i/n),Math.abs(j)===6?GRAVEL:ASPH)
   }
 }
 function stufe(x,y,z,n,d=1){
   for(let i=0;i<2*n;i++){
     const h=y+(i>>1),j=z+i*d;
     b(x-5,h-1,j,x+5,h,j,i%2?STEEL:CONC);
     for(const a of [-5,5])b(x+a,h,j,x+a,h+2,j,GELB)
   }
 }
 function schild(x,y,z,t){
   b(x-14,y-2,z,x+14,y+2,z,DUNKEL);
   tafelB(x,y+.5,z+1.05,'s',28,4,t,{fg:'#f2cf79',weit:260})
 }
 // Hohlstadt. Drei Querstraßen, offene Erdgeschosse und ausgebrochene Fassaden.
 feld(1044,958,1324,1210,34);
 strasse(1095,958,1095,911,34,HM[911*W+1095]);
 strasse(1163,1210,1163,1340,34,HM[1340*W+1163]);
 for(const x of [1095,1163,1233,1301])b(x-9,33,958,x+9,33,1210,ASPH);
 for(const z of [1020,1084,1148]){
   b(1044,33,z-9,1324,33,z+9,ASPH);
   for(let x=1048;x<1320;x+=16)b(x,33,z,x+7,33,z,WHITE)
 }
 let nr=0;
 for(const x of [1065,1129,1198,1267])for(const z of [986,1052,1116,1180]){
   const i=nr++;if(i===9||i===6)continue;
   const h=34+[54,90,42,72,84,108,48,60,54,78,96,60,84,42,72,48][i],m=[BRICK,CONC,STEEL][i%3];
   b(x-18,34,z-20,x+18,h,z+20,m);b(x-16,34,z-18,x+16,h-2,z+18,0);
   for(let y=34;y<h-5;y+=12){
     if(y>34)b(x-16,y-1,z-18,x+16,y-1,z+18,CONC);
     for(let k=-15;k<=12;k+=7)for(const d of [-1,1]){
       b(x+k,y+3,z+19*d,x+k+4,y+8,z+20*d+Number(d<0)*2,DGLASS);
       b(x+18*d,y+3,z+k,x+18*d,y+8,z+k+4,GLASS)
     }
     b(x-18,y+3,z-20,x+18,y+8,z-19,DGLASS);
     b(x-17,y+3,z-15,x-17,y+8,z+15,DGLASS);b(x+17,y+3,z-15,x+17,y+8,z+15,DGLASS);
     if(y>46&&(i+y/6)%3<1)b(x-19,y,z+6,x+2,y+14,z+21,0)
   }
   b(x-6,34,z-21,x+6,43,z+21,0);
   b(x-15,44,z-15,x-5,46,z+9,0);stufe(x-10,34,z-15,12);
   if(i%3===0)for(let k=0;k<6;k++)b(x-19+k*4,h-4*k,z-1,x-16+k*4,h+1,z+21,0);
   if(i%3===1)b(x-5,h+1,z-7,x+7,h+5,z+5,STEEL)
 }
 // U-Bahn, zwei offene Treppen und ein liegengebliebener Zug.
 b(1108,10,1040,1220,30,1128,0);b(1108,9,1040,1220,9,1128,CONC);
 for(const x of [1148,1153,1176,1181])b(x,10,1040,x,10,1128,ROST);
 for(const x of [1129,1198]){
   b(x-5,10,1060,x+5,34,1107,0);stufe(x,10,1060,24);
   for(const a of [-7,7])b(x+a,34,1059,x+a,37,1109,GELB)
 }
 for(let z=1046;z<1124;z+=12)b(1140,30,z,1188,30,z+1,NEONB);
 for(const z of [1055,1087]){
   b(1144,11,z,1157,22,z+28,RED);b(1146,13,z+2,1155,21,z+26,0);
   b(1144,16,z+3,1157,19,z+24,DGLASS);b(1146,16,z+3,1155,19,z+24,0);
   b(1144,13,z+10,1157,21,z+16,0)
 }
 schild(1164,20,1040,'HOHLSTADT   /   U 3');
 // Nordstellung mit drei offenen Schächten und einem querliegenden Versorgungsgang.
 feld(1370,92,1660,244,42);strasse(1515,244,1515,304,42,32);
 halle(1378,100,42,77,46,26,'NORDSTELLUNG');halle(1560,100,42,89,46,24,'MAGAZIN');
 b(1395,13,157,1635,27,178,0);b(1395,12,157,1635,12,178,STEEL);
 for(let x=1400;x<1630;x+=17)b(x,27,160,x+3,27,174,NEONB);
 b(1510,13,110,1520,43,167,0);stufe(1515,13,167,29,-1);
 for(const x of [1415,1515,1615]){
   rund(x,210,29,41,44,STEEL);rund(x,210,24,7,45,0);
   b(x-7,13,177,x+7,24,191,0);
   for(const y of [10,23,36,44])rund(x,210,24,y,y,GELB,true);
   rund(x,210,9,7,49,WHITE);rund(x,210,10,37,40,DUNKEL);
   for(let i=0;i<17;i++)rund(x,210,9-(i>>1),50+i,50+i,RED);
   for(const a of [-1,1])b(x+a*33,43,189,x+a*33+3,48,230,CONC)
 }
 // Kernkraftwerk am Güterkorridor. Offene Kühltürme mit umlaufenden Betonrippen.
 feld(1590,1310,1844,1490,30);
 strasse(1700,1310,1700,1260,30,HM[1260*W+1700]);
 strasse(1700,1490,1700,1550,30,HM[1550*W+1700]);
 for(const x of [1642,1789]){
   for(let i=0;i<104;i++){
     const r=24+Math.round(.004*(i-68)**2);
     rund(x,1360,r,30+i,30+i,i>96?RED:CONC,true);
     rund(x,1360,r-1,30+i,30+i,CONC,true)
   }
   b(x-6,30,1384,x+6,43,1405,0);
   rund(x,1360,22,29,29,BLUE)
 }
 halle(1600,1419,30,85,58,32,'TURBINEN   /   2');
 halle(1714,1421,30,113,55,33,'REAKTORHALLE');
 for(let i=0;i<29;i++)rund(1770,1448,Math.round(Math.sqrt(841-i*i)),65+i,65+i,WHITE,true);
 for(const x of [1693,1707])b(x,48,1318,x+2,50,1460,STEEL);
 for(const z of [1320,1380,1458])for(const x of [1693,1707])b(x,30,z,x+2,48,z+2,STEEL);
 // Thorns Anwesen, verglaste Galerie, Gartenbecken und Untergeschoss.
 feld(1776,362,1980,533,48);strasse(1776,470,1734,470,48,32);
 b(1806,48,380,1952,72,431,WHITE);b(1808,48,382,1950,70,429,0);
 b(1806,51,430,1952,68,431,DGLASS);
 for(let x=1806;x<1952;x+=16)b(x,48,430,x+2,72,439,CONC);
 b(1801,72,375,1957,74,443,DUNKEL);b(1868,48,429,1883,61,440,0);
 for(const x of [1844,1904]){b(x,48,382,x+1,70,429,WOOD);b(x,48,400,x+1,58,410,0)}
 for(const x of [1820,1925])for(const z of [390,416])b(x,48,z,x+13,51,z+5,WOOD);
 b(1839,47,455,1912,47,503,WHITE);b(1842,47,458,1909,47,500,BLUE);
 for(let x=1790;x<=1966;x+=16)for(const z of [510,522])b(x,48,z,x+9,52,z+3,LEAF);
 rund(1943,476,22,47,47,DUNKEL);rund(1943,476,19,47,47,WHITE,true);
 for(const x of [1936,1948])b(x,47,465,x+2,47,487,WHITE);b(1936,47,475,1950,47,477,WHITE);
 b(1830,24,380,1920,41,438,0);b(1830,23,380,1920,23,438,STEEL);
 b(1852,24,382,1862,48,429,0);stufe(1857,24,429,24,-1);b(1852,47,380,1862,58,381,0);b(1852,47,380,1862,47,381,CONC);
 for(let x=1836;x<1918;x+=17)b(x,41,384,x+1,41,433,NEONB);
 schild(1877,67,432,'THORN');
 // Seilbahn vom Archiv zum Pass. Kabinen bleiben fest am Tragseil.
 for(const [z,y] of [[420,82],[665,64]]){
   feld(1099,z-15,1141,z+15,y,4);
   b(1099,y+19,z-14,1141,y+21,z+14,STEEL);
   for(const a of [1101,1138])for(const c of [-12,11])b(a,y,z+c,a+1,y+18,z+c+1,GELB);
 }
 strasse(1120,401,1120,405,82,82);strasse(1120,680,1120,685,64,64);
 // Erst nach den Straßen, die räumen über sich frei
 schild(1120,99,435,'BERGSTATION');schild(1120,81,680,'PASSWERK');
 b(1114,82,392,1126,93,395,0);
 for(let z=420;z<=665;z++){
   const h=101-Math.round(18*(z-420)/245+4*Math.abs(Math.sin((z-420)*Math.PI/81)));
   if((z-420)%81===0&&z>430&&z<650){
     b(1118,HM[z*W+1120]-2,z-2,1122,h,z+2,STEEL);b(1106,h-1,z-1,1134,h+1,z+1,GELB)
   }
   for(const x of [1110,1130]){
     b(x,h,z,x,h+1,z,DUNKEL);
     if((z-420+(x===1110?0:38))%80===24){
       b(x,h-4,z,x,h,z,STEEL);b(x-6,h-16,z-7,x+6,h-4,z+7,RED);
       b(x-6,h-13,z-7,x+6,h-7,z+7,DGLASS);b(x-5,h-15,z-6,x+5,h-5,z+6,0)
     }
   }
 }
 // Gestrandeter Frachter. Zwei getrennte Rumpfhälften, überfluteter Laderaum.
 for(let z=2260;z<=2470;z++){
   if(z>2350&&z<2365)continue;
   const x=z<=2350?644:663,r=Math.min(31,9+Math.floor((z-2260)*.52)),h=20+Math.floor((2470-z)/13);
   b(x-r,6,z,x+r,10,z,RED);
   for(const a of [-1,1])b(x+a*r-1,10,z,x+a*r+1,h,z,ROST);
   b(x-r,h,z,x+r,h+1,z,STEEL);
   if(z>2294&&z<2340||z>2370&&z<2418)b(x-18,h,z,x+18,h+1,z,0);
   if(z%16===0)b(x-r,11,z,x+r,12,z,STEEL)
 }
 for(const x of [641,664])for(const z of [2425,2438])b(x,24,z,x+17,31,z+9,x===641?RED:BLUE);
 b(625,35,2274,663,50,2293,WHITE);b(625,44,2293,663,48,2294,DGLASS);
 b(643,51,2280,645,76,2282,STEEL);b(633,69,2280,655,70,2282,STEEL);
 b(638,22,2450,688,24,2470,PLANK);
 steg(854,24,2238,'wrack','Boot · Wrack',661,25,2464);
 steg(661,25,2455,'wrackheim','Boot · Salzschleuse',854,24,2246)
}
