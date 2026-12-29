'use strict';
// Fünf Schauplätze der Rückleitung. Bau nach der Küste, vor dem Laden der Welt.
function talorteBau(deck,halle){
  const b=box;
  function platz(x,z,w,d,y,r=22){
    for(let i=x-r;i<=x+w+r;i++)for(let j=z-r;j<=z+d+r;j++){
      const k=j*W+i,l=Math.hypot(Math.max(x-i,i-x-w,0),Math.max(z-j,j-z-d,0));
      if(l>=r||GM[k])continue;
      const h=Math.round(y+(HM[k]-y)*l/r);
      b(i,Math.min(h-2,HM[k]-1),j,i,h-2,j,ROCK);
      b(i,h-1,j,i,h-1,j,l?GRAVEL:CONC);b(i,h,j,i,H-1,j,0);HM[k]=h
    }
  }
  function stufen(x,z,y,n,dir){
    for(let i=0;i<n*2;i++){
      const j=z+i*dir,h=y+(i>>1);
      b(x-4,h,j,x+4,h,j,i%2?CONC:STEEL);
      if(i%6===0)for(const a of [-4,4])b(x+a,y,j,x+a,h+3,j,GELB)
    }
  }
  // Wäscherei. Öffentlicher Sortierhof, zwei Waschstraßen, Hochgang und Kesselhaus.
  const wy=clamp(HM[1780*W+345],26,38);
  platz(225,1694,240,172,wy,32);
  halle(235,1702,wy,80,68,31,'WÄSCHE   /   01');
  halle(375,1702,wy,80,68,31,'TROCKNUNG');
  halle(365,1810,wy,86,44,22,'LESESAAL');
  for(const x of [251,298,392,438])for(let z=1716;z<=1752;z+=17){
    b(x-6,wy,z,x+6,wy+12,z+8,STEEL);
    for(let a=-5;a<=5;a++)for(let h=-5;h<=5;h++)if(a*a+h*h<=25)
      b(x+a,wy+6+h,z+9,x+a,wy+6+h,z+9,a*a+h*h<15?DGLASS:WHITE)
  }
  b(313,wy+15,1730,377,wy+16,1741,STEEL);
  for(const z of [1730,1741])b(315,wy+17,z,375,wy+20,z,GELB);
  for(const x of [313,375]){
    b(x,wy+17,1731,x+1,wy+26,1740,0);
    b(x-9,wy+16,1730,x+9,wy+16,1741,STEEL);
    stufen(x+(x===313?8:-8),1775,wy,17,-1)
  }
  for(const x of [245,352])for(let z=1806;z<=1854;z+=12)b(x,wy,z,x+1,wy+15,z+1,WOOD);
  for(let z=1806;z<=1854;z+=12){
    b(245,wy+14,z,353,wy+14,z,STEEL);
    for(let x=248;x<346;x+=10){
      b(x,wy+7,z,x+5,wy+13,z,WHITE);b(x-1,wy+11,z,x+6,wy+13,z,WHITE)
    }
  }
  for(const x of [355,365])for(let h=0;h<48;h++)rund(x,1711,4,wy+h,wy+h,h>32&&h%8<4?WHITE:BRICK,true);
  // Kühlinsel. Zwei Seetreppen, unterer Wartungssteg und vier Rohrbündel.
  deck(944,1473,1006,1527,31,STEEL);
  b(968,19,1464,982,20,1536,PLANK);
  for(const x of [950,1000])for(const z of [1479,1521])rund(x,z,4,5,30,CONC);
  for(const x of [956,993])for(const z of [1485,1514]){
    rund(x,z,9,31,45,STEEL);
    for(const h of [32,38,44])rund(x,z,10,h,h,h===38?NEONB:WHITE);
    rund(x,z,8,46,46,DUNKEL);
    b(x-1,47,z-7,x+1,47,z+7,STEEL);b(x-7,47,z-1,x+7,47,z+1,STEEL)
  }
  b(969,21,1464,981,28,1536,0);
  b(940,19,1498,1010,20,1503,PLANK);
  for(const x of [939,1011]){
    // Vom Wasser zum Quersteg und ab dort hinauf zum Rohrdeck.
    stufen(x,1509,17,4,-1);
    stufen(x,1497,21,10,-1);
    b(x-4,29,1472,x+4,30,1477,STEEL);
  }
  for(const z of [1464,1536])b(965,19,z,985,20,z+2,PLANK);
  // Passwerk. Die Straße bleibt unter der Spannbrücke frei.
  const py=64;
  platz(1050,685,92,68,py,15);
  halle(1056,692,py,56,40,25,'PASSWERK');
  const pz=Math.round(passZ(1095));
  b(1087,py-3,750,1103,py-1,842,STEEL);
  for(const x of [1087,1103]){
    b(x,py,750,x,py+3,842,GELB);
    for(const z of [pz-25,pz+25]){
      b(x-2,22,z-2,x+2,py+16,z+2,STEEL);
      for(let i=0;i<24;i++)b(x,py+15-Math.floor(i*.55),z+(z<pz?i:-i),x,py+16-Math.floor(i*.55),z+(z<pz?i:-i),WHITE)
    }
  }
  for(let z=749;z<=842;z++)for(let x=1088;x<=1102;x++)b(x,py,z,x,py+12,z,0);
  for(let z=843;z<=911;z++){
    const h=Math.round(py+(HM[911*W+1095]-py)*(z-842)/69);
    for(let x=1089;x<=1101;x++){
      const i=z*W+x;b(x,Math.min(h-2,HM[i]-1),z,x,h-1,z,CONC);b(x,h,z,x,H-1,z,0);HM[i]=h
    }
  }
  for(const x of [1120,1136]){
    b(x,py,720,x+2,py+42,736,STEEL);b(x,py+43,720,x+2,py+44,736,GELB)
  }
  b(1119,py+43,719,1139,py+45,737,GELB);
  b(1128,py+20,728,1129,py+42,729,STEEL);b(1124,py+10,724,1134,py+20,732,RED);
  // Hörgrat. Hohle Schalltrichter weisen zum Schichtarchiv.
  const hy=clamp(HM[205*W+820]+10,42,78);
  platz(775,171,90,68,hy,32);
  halle(780,178,hy,38,48,21,'HÖRGRAT');
  for(const z of [182,205,228]){
    b(832,hy,z-2,837,hy+19,z+2,STEEL);
    for(let i=0;i<29;i++){
      const r=2+Math.floor(i*i/99);
      for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){
        const d=Math.hypot(a,c);
        if(d<=r+.4&&d>r-1.6)b(828+i,hy+20+a,z+c,828+i,hy+20+a,z+c,i>=26?GELB:WHITE)
      }
    }
    b(826,hy+18,z-2,828,hy+22,z+2,DUNKEL)
  }
  // Rückguss. Ostseite der Werkstraße, Doppelpressen und Gleishof.
  const ry=clamp(HM[945*W+1600],26,40);
  platz(1544,902,124,94,ry,16);
  halle(1590,908,ry,72,78,32,'RÜCKGUSS');
  for(const z of [931,964]){
    for(const x of [1598,1616])b(x,ry,z-6,x+2,ry+26,z+6,STEEL);
    b(1598,ry+23,z-6,1618,ry+27,z+6,GELB);
    b(1606,ry+15,z-3,1610,ry+22,z+3,METAL);
    b(1601,ry+12,z-6,1615,ry+15,z+6,RED);
    b(1601,ry,z-6,1615,ry+3,z+6,DUNKEL)
  }
  for(const x of [1554,1575]){
    for(let z=906;z<993;z+=5)b(x-6,ry-1,z,x+6,ry-1,z+1,WOOD);
    for(const a of [-4,4])b(x+a,ry,905,x+a,ry,993,STEEL);
    for(let z=917;z<985;z+=25){
      b(x-6,ry+1,z,x+6,ry+3,z+17,DUNKEL);
      for(let h=4;h<12;h+=2)b(x-5,ry+h,z+2,x+5,ry+h,z+15,METAL)
    }
  }
}
