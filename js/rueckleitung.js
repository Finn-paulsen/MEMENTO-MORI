'use strict';
// Alle Höhen sind Standhöhen. Vor weltLaden bauen, damit abgetragene Teile wegbleiben.
function rueckBau(){
  const b=box;
  function grund(x,z,y,m){
    const j=z*W+x;
    b(x,Math.min(HM[j]-2,y-2),z,x,y-2,z,ROCK);
    b(x,y-1,z,x,y-1,z,m);b(x,y,z,x,H-1,z,0);HM[j]=y;
  }
  function schild(x,y,z,t,n='s',w=25){
    tafelB(x,y,z,n,w,4,t,{bg:'#192b30',fg:'#ffe4a1',px:64,weit:230});
  }
  // An den Rändern in den natürlichen Hang auslaufen.
  function terrasse(a,c,d,e,y,r){
    for(let z=c-r;z<=e+r;z++)for(let x=a-r;x<=d+r;x++){
      const l=Math.hypot(Math.max(a-x,0,x-d),Math.max(c-z,0,z-e));
      if(l>=r||GM[z*W+x])continue;
      const t=l/r;
      grund(x,z,Math.round(y+(HM[z*W+x]-y)*t*t*(3-2*t)),l?ROCK:CONC);
    }
  }
  function gang(x,z,u,v,y,h=15){
    b(x,y-1,z,u,y-1,v,CONC);b(x,y,z,u,y+h-1,v,0);
    for(let i=x+3;i<u-2;i+=14)for(let j=z+3;j<v-2;j+=16){
      if(V[idx(i,y+h,j)])b(i,y+h,j,i+3,y+h,j,NEONB);
    }
  }
  // Treppen mit ebener Antrittsfläche und durchgehend freier Kopfhöhe.
  function treppe(x,z,dir,y,anz,offen){
    for(let i=0;i<=anz*2;i++){
      const a=z+dir*i,h=y-(i>>1);
      b(x-6,h-2,a,x+6,h-1,a,i%2?CONC:STEEL);
      b(x-6,h,a,x+6,offen?y+2:Math.min(y+13,h+14),a,0);
      if(i%8===0)for(const k of [-6,6])b(x+k,h-1,a,x+k,h-1,a,NEON);
    }
  }
  terrasse(996,209,1164,401,82,35);
  // Außenring und vier gestaffelte Wachhäuser
  for(const z of [215,392])b(1001,82,z,1159,96,z+3,CONC);
  for(const x of [1001,1156])b(x,82,215,x+3,96,395,CONC);
  for(const x of [1001,1159])for(const z of [216,394]){
    b(x-10,81,z-10,x+10,107,z+10,CONC);
    b(x-12,106,z-12,x+12,108,z+12,DUNKEL);
    b(x-10,109,z-10,x+10,115,z+10,DGLASS);
    for(const a of [-10,0,10])for(const c of [-10,10]){
      b(x+a,109,z+c,x+a,116,z+c,STEEL);b(x+c,109,z+a,x+c,116,z+a,STEEL)
    }
    b(x-12,116,z-12,x+12,117,z+12,STEEL);b(x,118,z,x,126,z,STEEL);b(x,127,z,x,128,z,NEON)
  }
  // Große Annahmehalle mit Stahlbindern, Oberlicht und zwei Kaminen
  b(1024,82,231,1137,113,296,CONC);b(1027,82,234,1134,110,293,0);
  b(1022,113,229,1139,114,298,DUNKEL);
  for(let x=1030;x<1135;x+=12){
    b(x,82,297,x+2,114,299,STEEL);
    b(x+3,99,294,x+10,108,296,DGLASS);
    b(x,109,234,x+1,110,293,STEEL);
    b(x+3,111,240,x+9,114,284,GLASS);
    b(x,108,248,x,108,275,NEONB);
    for(const z of [246,268])if(x<1060||x>1100)b(x,82,z,x+5,87,z+6,CRATE)
  }
  for(const x of [1042,1118]){
    for(let h=115;h<=148;h++)rund(x,251,h<122?9:6,h,h,h%12<4?RED:WHITE,true);
    b(x,149,245,x,150,245,NEON)
  }
  b(1063,82,293,1095,97,300,0);b(1058,98,296,1100,99,306,STEEL);
  schild(1080,104,297.1,'SCHICHTARCHIV   /   07');
  // Treppen aus dem Hof auf beide Flanken der Ringmauer
  for(const x of [1021,1139])for(let i=0;i<30;i++){
    const z=361+i,h=82+(i>>1);
    b(x-3,82,z,x+3,h,z,CONC);b(x-3,h,z,x+3,h,z,i%2?CONC:STEEL)
  }
  b(1004,96,391,1156,96,392,CONC);
  // Osttor mit langer Zufahrt, Weststollen und unterem Kühlportal
  function portal(z,y,west,ende){
    const start=west?996:1164,dir=west?-1:1;
    const ziel=HM[z*W+ende],n=Math.abs(ende-start);
    for(let i=0;i<=n;i++)for(let j=-10;j<=10;j++){
      const h=Math.round(y+(ziel-y)*i/n),x=start+i*dir;
      grund(x,z+j,h,Math.abs(j)===9?GELB:ASPH)
    }
    const a=west?998:1158;
    b(a,y-1,z-13,a+5,y+20,z+13,STEEL);
    b(a,y+15,z-9,a+5,y+15,z+9,NEON);
    gang(west?996:1152,z-9,west?1008:1164,z+9,y,15);
  }
  portal(330,82,false,1260);portal(270,56,true,926);portal(368,34,false,1250);
  // Ebene -1. Querhalle mit Aktenregalen und einem umlaufenden Wartungsgang.
  gang(1004,261,1035,279,56);
  gang(1020,232,1140,336,56,17);
  for(let x=1034;x<=1124;x+=18)for(const z of [248,283]){
    if(x===1106&&z===248)continue;
    b(x,56,z,x+4,68,z+16,STEEL);
    for(let h=57;h<68;h+=3){
      b(x-1,h,z,x+5,h+1,z+16,DUNKEL);
      for(let j=1;j<16;j+=4)b(x-1,h,z+j,x+5,h,z+j,WHITE)
    }
  }
  for(const x of [1025,1135])for(let z=239;z<335;z+=22)b(x,56,z,x+3,73,z+3,CONC);
  // Ebene -2. Verteiler, Kühlbecken und Leitungsbrücken
  gang(1016,279,1144,378,34,16);gang(1140,359,1160,377,34);
  for(const x of [1035,1072,1110])for(const z of [319,349]){
    rund(x,z,10,34,35,STEEL);rund(x,z,8,36,46,DGLASS);
    for(const h of [37,43,47])rund(x,z,9,h,h,h===43?NEONB:METAL);
    b(x-1,48,z-1,x+1,50,z+1,STEEL)
  }
  for(const x of [1020,1054,1090,1134])b(x,48,284,x+1,49,375,GELB);
  // Durchbrüche zuletzt, damit die Decken keine Stufen versperren.
  treppe(1070,365,-1,82,26,true);treppe(1100,242,1,56,22,false);
  for(const x of [1062,1078])b(x,82,311,x+1,85,365,GELB);
  b(1062,82,310,1079,89,311,STEEL);schild(1071,87,312.05,'01   MAGAZIN','s',16);
  schild(1080,63,231.95,'02   KÜHLUNG   →');
  schild(1060,41,278.95,'RÜCKLEITUNG   /   02');
  // Westwaage. Zwei Fahrbahnen, eingelassene Prüfgrube, Waaghaus und Portalkran.
  terrasse(731,1416,812,1485,26,12);
  for(const x of [751,786]){
    b(x-9,25,1416,x+9,25,1485,ASPH);
    for(const i of [-8,8])b(x+i,25,1416,x+i,25,1485,GELB);
    b(x-6,25,1431,x+6,25,1466,STEEL);
    for(let z=1433;z<1466;z+=4)b(x-5,25,z,x+5,25,z,CONC)
  }
  gang(745,1431,775,1466,17,8);
  treppe(768,1481,-1,26,9,true);
  for(const z of [1436,1459]){
    for(const x of [736,804]){
      b(x-3,26,z-3,x+3,28,z+3,STEEL);
      b(x-1,29,z-1,x+1,57,z+1,GELB);
      for(let i=0;i<11;i++){const a=x+(x===736?i:-i);b(a,44+i,z-1,a,46+i,z+1,GELB)}
    }
    b(732,55,z-2,808,58,z+2,GELB);
    b(732,56,z+3,808,56,z+3,DUNKEL)
  }
  for(const x of [736,804,783,789])b(x,58,1434,x+1,59,1461,STEEL);
  b(782,52,1442,791,59,1451,RED);
  for(const x of [784,789])b(x,40,1446,x,52,1446,STEEL);
  b(781,38,1445,792,40,1447,GELB);b(785,35,1446,787,38,1446,STEEL);
  b(767,26,1422,777,37,1449,BRICK);b(768,26,1423,776,36,1448,0);
  b(766,38,1421,778,39,1450,STEEL);
  b(767,31,1426,777,35,1445,GLASS);b(768,31,1426,776,35,1445,0);
  b(769,26,1448,775,34,1450,0);b(769,26,1427,775,29,1430,WOOD);
  b(769,30,1428,772,32,1429,DUNKEL);b(770,31,1429,771,32,1429,NEONB);
  b(757,51,1461,785,57,1462,DUNKEL);schild(771,54,1463.05,'WESTWAAGE   /   2');
  for(const x of [733,802])for(let z=1467;z<1483;z+=6)b(x,26,z,x+5,z===1467?35:30,z+4,CRATE);
}
