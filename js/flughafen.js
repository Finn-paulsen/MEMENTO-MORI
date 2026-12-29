'use strict';
/* Flughafen Thorn: Gelände, Terminal, Tower, Halle, Prüfstand, Tanklager und der begehbare Flieger.
   flughafenBau setzt Voxel vor weltLaden, flughafenInit hängt danach Bedienung, Wachen und Triebwerke ein. */
const FLUGBAU=1,FG=29,FLA=[[1345,1596,1885,1770],[1180,1700,1890,1938],[1400,1552,1650,1600]],FP={x:1414,z:1660},FPST={x:1771,z:1596},FR={x:1644,z:1600};
const TWS=[],LECK=[];let FLO=null,FLRUMPF=null,flugW={licht:true,bahn:true},flugBand=null;
const flugAb=(x,z)=>{let d=1e9;for(const[a,b,c,e]of FLA)d=Math.min(d,Math.hypot(Math.max(a-x,0,x-c),Math.max(b-z,0,z-e)));return d};
const imFlughafen=ci=>{const x=ci%CW*32,z=(ci/CW|0)%CD*32;return FLA.some(([a,b,c,e])=>x+31>=a-46&&x<=c+46&&z+31>=b-46&&z<=e+46)||x+31>=1335&&x<=1470&&z+31>=1445&&z<=1600};
/* ---------------------------------------------------------------- Gelände und Gebäude */
function flugGelaende(){const hoch=[],ST=[[1360,1468],[1432,1530],[1500,1566]],h0=HM[1468*W+1360],L=ST.slice(1).map((b,i)=>Math.hypot(b[0]-ST[i][0],b[1]-ST[i][1])),S=L[0]+L[1];
  for(let z=1440;z<D-6;z++)for(let x=1090;x<1938;x++){const i=z*W+x,h=HM[i],d=flugAb(x,z);let t=h,m=0;
    // Platz für die Tragflächen: der Hang südlich der Bahn beginnt erst hinter der Spannweite
    if(z>1938&&d>0&&shore(x,z)>4){const k=Math.max(0,z-2004)+Math.max(0,x-1896)+Math.max(0,1140-x)*.8,n=noise(x/13,z/13)*4;t=Math.round(Math.min(h,FG+2+n*.6+k*1.5));if(t===h)continue;m=t>FG+9&&noise(x/9,z/9)>.42?ROCK:GRASS}else
    if(d<=0){t=FG;m=GRASS}else if(d<46&&Math.hypot(x-1245,z-1560)>86&&shore(x,z)>4){const n=noise(x/13,z/13)*Math.min(5,d*.3);t=Math.round(clamp(h,FG-d*.8,FG+d*1.15+n));if(t!==h)m=t>FG+3&&d*1.15>5&&noise(x/9,z/9)>.42?ROCK:GRASS}
    if(d>0&&z<1600&&x>1320&&x<1540){let a=0;for(let k=0;k<2;k++){const[p,q]=ST[k],[u,v]=ST[k+1],s=clamp(((x-p)*(u-p)+(z-q)*(v-q))/L[k]/L[k],0,1),e=Math.hypot(x-p-(u-p)*s,z-q-(v-q)*s),y=h0+(FG-h0)*(a+s*L[k])/S;a+=L[k];if(e<46){const r=Math.max(0,e-10),c=Math.round(clamp(t,y-r*.8,y+r*1.15));if(c!==t){t=c;m=GRASS}if(e<9.5){t=Math.round(y);m=e<8?ASPH:GRAVEL}}}}
    if(!m)continue;for(let y=t;y<Math.min(H,Math.max(h,t)+50);y++){const j=idx(x,y,z);if(V[j]>TERR)hoch.push(j);V[j]=0}
    for(let y=Math.max(1,Math.min(h,t)-3);y<t-1;y++)V[idx(x,y,z)]=y<t-6?ROCK:DIRT;V[idx(x,t-1,z)]=m;HM[i]=t}
  // Einflugschneise von Westen: Hänge und Bäume bleiben unter dem Gleitpfad
  for(let z=1770;z<D-6;z++)for(let x=560;x<1200;x++){const i=z*W+x,q=Math.max(0,Math.abs(z-1908)-100);if(q>46||shore(x,z)<=4)continue;const h=HM[i],cap=Math.round(FG+3+Math.max(0,1170-x)*.05+q*1.1+noise(x/13,z/13)*4),t=Math.min(h,cap);
    if(!q)for(let y=t;y<Math.min(H,h+50);y++){const j=idx(x,y,z),m=V[j];if(y>cap+6&&(m===LEAF||m===LEAF2||m===LEAF3||m===LEAF4||m===WOOD||m===BIRCH)){V[j]=0;hoch.push(j)}}
    if(t>=h)continue;for(let y=t;y<Math.min(H,h+50);y++){const j=idx(x,y,z);if(V[j]>TERR)hoch.push(j);V[j]=0}V[idx(x,t-1,z)]=noise(x/9,z/9)>.5&&q>8?ROCK:GRASS;HM[i]=t}
  const o=[1,-1,W,-W,W*D,-W*D];for(const j of hoch.splice(0))for(const d of o)if(V[j+d]>TERR)hoch.push(j+d);while(hoch.length){const j=hoch.pop();if(V[j]<=TERR)continue;V[j]=0;for(const d of o)if(V[j+d]>TERR)hoch.push(j+d)}}
function flughafenBau(){if(!HTYP.flieger)return;flugGelaende();const g=FG,b=box,bo=(a,c,e,f,m)=>b(a,g-1,c,e,g-1,f,m);
  // Vorplatz, Vorfeld, Rollwege, Bahn: Asphalt zählt als Boden, damit Gebautes darauf fallen kann
  bo(1400,1552,1649,1599,ASPH);bo(1400,1644,1884,1768,ASPH);bo(1396,1768,1610,1878,ASPH);bo(1186,1884,1886,1932,ASPH);for(const x of[1420,1560,1760])bo(x,1766,x+26,1886,ASPH);bo(1240,1722,1400,1750,ASPH);bo(1345,1650,1400,1700,ASPH);
  for(let x=1190;x<1884;x+=22)bo(x,1907,x+11,1908,WHITE);for(const x of[1190,1866])for(let z=1888;z<1929;z+=5)bo(x,z,x+15,z+2,WHITE);for(const z of[1886,1930])bo(1186,z,1886,z,WHITE);
  for(const x of[1432,1572,1772])bo(x,1766,x+1,1884,GELB);bo(1500,1650,1500,1768,GELB);bo(1500,1768,1880,1769,GELB);for(let i=0;i<14;i++)bo(1408+i*13,1560,1408+i*13,1576,WHITE);
  for(let x=1190;x<=1882;x+=16)for(const z of[1883,1933]){b(x,g,z,x,g,z,STEEL);b(x,g+1,z,x,g+1,z,NEONB)}
  /* Terminal: Halle mit Glasfront zum Flieger */
  const x0=1404,x1=1596,z0=1600,z1=1644,h=27;b(x0,g-2,z0,x1,g-1,z1,CONC);b(x0+1,g-1,z0+1,x1-1,g-1,z1-1,WHITE);for(let x=x0+8;x<x1;x+=16)b(x,g-1,z0+1,x,g-1,z1-1,GS2);
  b(x0,g,z0,x1,g+h,z0+1,CONC);b(x0,g,z0,x0+1,g+h,z1,CONC);b(x1-1,g,z0,x1,g+h,z1,CONC);b(x0,g+h-4,z1-1,x1,g+h,z1,CONC);b(x0,g,z1-1,x1,g+1,z1,CONC);glasWand(x0+1,g+2,z1,x1-1,g+h-5,z1);b(x0,g+14,z1,x1,g+14,z1,STEEL);
  for(let x=x0;x<=x1;x+=16){b(x,g,z1-2,x+1,g+h,z1,STEEL);b(x,g,z0,x+1,g+h,z0+2,STEEL);b(x,g+h-2,z0,x+1,g+h,z1,STEEL)}for(let x=x0+14;x<x1-10;x+=32){b(x,g+13,z0+1,x+10,g+20,z0+1,0);glasWand(x,g+13,z0,x+10,g+20,z0)}
  b(x0-3,g+h+1,z0-3,x1+3,g+h+2,z1+3,CONC);b(x0+8,g+h+1,1618,x1-8,g+h+2,1625,0);glasWand(x0+8,g+h+2,1618,x1-8,g+h+2,1625);for(let x=x0+16;x<x1-8;x+=16)b(x,g+h+1,1618,x+1,g+h+2,1625,STEEL);b(x0-3,g+h+3,z0-3,x1+3,g+h+4,z0-2,RED);b(x0-3,g+h+3,z1+2,x1+3,g+h+4,z1+3,RED);
  for(let x=x0+10;x<x1-6;x+=20)for(const z of[1609,1634])b(x,g+h-3,z,x+7,g+h-3,z,NEONB);
  for(const x of[1452,1494,1536]){b(x,g,z0,x+11,g+9,z0+1,0);b(x-2,g+10,z0-9,x+13,g+10,z0-1,RED);for(const a of[x-2,x+13])b(a,g,z0-9,a,g+9,z0-9,STEEL)}
  for(const x of[1440,1486]){b(x,g,z1-1,x+9,g+9,z1,0);b(x-1,g+10,z1-1,x+10,g+10,z1,STEEL)}
  // Abfertigung, Gepäckband nach draußen, Sicherheitskontrolle, Galerie mit Büro
  for(let i=0;i<4;i++){const x=1540+i*12;b(x,g,1620,x+7,g+4,1622,NUSS);b(x,g+5,1620,x+7,g+5,1622,STEEL);b(x+2,g+6,1621,x+4,g+8,1621,DUNKEL)}
  b(1536,g,1628,1588,g+1,1633,DUNKEL);b(1536,g+2,1627,1588,g+2,1627,STEEL);b(1536,g+2,1634,1588,g+2,1634,STEEL);b(1589,g,1628,1604,g+1,1633,DUNKEL);b(1594,g+2,1628,1596,g+9,1633,0);flugBand={x0:1536,x1:1604,z0:1628,z1:1634,y:g+2,v:26,id:'krahlband'};BAND.push(flugBand);
  for(let i=0;i<7;i++){const x=1541+i*8;b(x,g+2,1629,x+3,g+3+i%2,1631,[CRATE,BLUE,RED,OLIV,NUSS,BLUE2,GELB][i])}
  b(1406,g+12,1602,1434,g+13,1641,CONC);for(const z of[1604,1622,1638])b(1433,g,z,1434,g+11,z+1,STEEL);glasWand(1434,g+14,1602,1434,g+17,1630);for(let i=0;i<13;i++)b(1435+i*2,g,1631,1436+i*2,g+12-i,1638,CONC);b(1408,g+14,1604,1420,g+17,1607,NUSS);b(1406,g+14,1618,1409,g+22,1630,NUSS);
  b(1512,g,1604,1530,g+4,1607,NUSS);b(1512,g+5,1604,1530,g+5,1607,RED);b(1514,g+12,1602,1528,g+13,1602,NEON);
  // Schalttafel an der Glasfront
  b(1470,g,1640,1477,g+3,1642,STEEL);b(1470,g+4,1642,1477,g+8,1642,PULTG);
  /* Tower mit Wendeltreppe */
  {const tx=1366,tz=1672,Y=g+58;b(tx-8,g-2,tz-8,tx+8,g-1,tz+8,CONC);b(tx-7,g,tz-7,tx+7,Y,tz+7,CONC);b(tx-6,g,tz-6,tx+6,Y,tz+6,0);b(tx-1,g,tz-1,tx+1,Y-1,tz+1,CONC);
   for(let a=-6;a<=6;a++)for(let c=-6;c<=6;c++){if(Math.abs(a)<2&&Math.abs(c)<2)continue;const w=(Math.atan2(c,a)/6.2832+1)%1;for(let k=0;k<5;k++){const y=g-1+Math.floor((w+k)*14.5);if(y>=g&&y<Y)b(tx+a,Math.max(g,y-1),tz+c,tx+a,y,tz+c,STEEL)}}
   for(let k=0;k<4;k++)for(const[a,c]of[[-7,0],[7,0]])b(tx+a,g+6+k*13,tz-2,tx+a,g+10+k*13,tz+2,DGLASS);b(tx+7,g,tz-3,tx+7,g+8,tz+3,0);
   b(tx-14,Y,tz-14,tx+14,Y+1,tz+14,CONC);b(tx-6,Y,tz-6,tx+6,Y+1,tz+6,0);for(let a=-6;a<=6;a++)for(let c=-6;c<=6;c++)if(!(Math.abs(a)<2&&Math.abs(c)<2)){const w=(Math.atan2(c,a)/6.2832+1)%1,y=g-1+Math.floor((w+4)*14.5);if(w<.4)b(tx+a,Math.min(y,Y+1)-1,tz+c,tx+a,Math.min(y,Y+1),tz+c,STEEL)}
   b(tx-14,Y+2,tz-14,tx+14,Y+4,tz+14,CONC);b(tx-13,Y+2,tz-13,tx+13,Y+4,tz+13,0);b(tx-14,Y+5,tz-14,tx+14,Y+13,tz+14,0);for(const q of[-14,14]){glasWand(tx-14,Y+5,tz+q,tx+14,Y+13,tz+q);glasWand(tx+q,Y+5,tz-13,tx+q,Y+13,tz+13)}for(const a of[-14,0,14])for(const c of[-14,0,14])if(a||c)b(tx+a,Y+2,tz+c,tx+a,Y+13,tz+c,STEEL);b(tx-16,Y+14,tz-16,tx+16,Y+15,tz+16,CONC);b(tx-16,Y+16,tz-16,tx+16,Y+16,tz-16,RED);b(tx-16,Y+16,tz+16,tx+16,Y+16,tz+16,RED);b(tx,Y+16,tz,tx,Y+30,tz,STEEL);b(tx,Y+31,tz,tx,Y+31,tz,RED);b(tx-4,Y+13,tz+9,tx+4,Y+13,tz+9,NEONB);
   b(tx-6,Y+2,tz+10,tx+8,Y+5,tz+12,STEEL);b(tx-6,Y+6,tz+12,tx+8,Y+10,tz+12,PULTG)}
  /* Halle: Rumpfteil auf Böcken */
  {const a=1668,c=1792,z=1622,e=1722,H0=30;b(a,g-2,z,c,g-1,e,CONC);for(let x=a;x<=c;x++){const y=g+H0+Math.round(16*Math.sqrt(Math.max(0,1-((x-1730)/62)**2)));b(x,g,z,x,y,z,STEEL);b(x,y,z,x,y+1,e,STEEL)}for(const q of[a,c-1]){b(q,g,z,q+1,g+H0,e,STEEL);b(q,g+8,z,q+1,g+10,e,RED);for(let k=z;k<=e;k+=20)b(q,g,k,q+1,g+H0,k+1,GS2)}
   for(let q=z;q<=e;q+=20)for(let x=a;x<=c;x++){const y=g+H0+Math.round(16*Math.sqrt(Math.max(0,1-((x-1730)/62)**2)));b(x,y-2,q,x,y,q+1,ROST)}for(let q=z+8;q<e-10;q+=20){b(a,g+14,q,a+1,g+20,q+10,DGLASS);b(c-1,g+14,q,c,g+20,q+10,DGLASS)}
   b(a+1,g+31,e-1,c-1,g+34,e,RED);for(const x of[1700,1760])for(let q=z+16;q<e-10;q+=26)b(x,g+34,q,x+2,g+34,q+8,NEONB);for(const x of[1700,1759])for(let q=z+16;q<e-10;q+=26)b(x+1,g+35,q+4,x+1,g+44,q+4,STEEL);
   for(const q of[1652,1692]){b(1720,g,q,1740,g+3,q+5,GELB);b(1718,g,q,1722,g+6,q+5,GELB);b(1738,g,q,1742,g+6,q+5,GELB)}
   crates(1684,1640,g);crates(1772,1700,g);crates(1776,1650,g);for(let i=0;i<5;i++)b(1672,g+i*5,1660,1678,g+i*5,1690,ROST);for(const q of[1660,1675,1690])b(1672,g,q,1672,g+22,q,ROST)}
  /* Prüfstand: Triebwerk am Boden, dahinter liegt Schrott im Strahl */
  b(1822,g,1660,1824,g+9,1674,GELB);b(1836,g,1660,1838,g+9,1674,GELB);b(1812,g,1650,1812,g+3,1674,CONC);glasWand(1812,g+4,1650,1812,g+9,1674);b(1802,g,1672,1810,g+3,1674,STEEL);b(1802,g+4,1674,1810,g+8,1674,PULTG);b(1808,g,1742,1852,g+12,1745,CONC);
  /* Tanklager */
  for(const[x,z]of[[1250,1742],[1290,1742],[1250,1786],[1290,1786]]){rund(x,z,12,g,g+17,WHITE,true);rund(x,z,12,g+18,g+18,STEEL);rund(x,z,12,g+8,g+9,RED,true);for(let y=g;y<g+20;y++)b(x-1,y,z-13,x+1,y,z-13,y%2?STEEL:0)}b(1304,g,1742,1330,g+1,1743,ROST);b(1330,g,1740,1333,g+5,1746,RED);
  for(const x of[1543,1584])b(x,g,1622,x,g+12,1622,STEEL);b(1543,g+9,1622,1584,g+12,1622,DUNKEL);
  // Zaun mit Lücke zur Zufahrt
  for(let x=1400;x<=1649;x+=8)if(x<1470||x>1530)b(x,g,1552,x,g+6,1552,STEEL);for(let x=1400;x<=1649;x++)if((x<1468||x>1530)&&x%2)b(x,g+4,1552,x,g+4,1552,METAL);
  /* Glatte Sachen aus Blender */
  FLO=hautSetzen('flieger',FP.x,g,FP.z,0);FLRUMPF=hautSetzen('flieger',FR.x,g-5,FR.z,0,(x,y,z)=>Math.abs(x-85.5)<12&&y>6&&z>=42&&z<112);FLRUMPF.licht=0;FLRUMPF.fs=[0,0];
  const TS=hautSetzen('flieger',FPST.x,g,FPST.z,0,(x,y,z)=>z>49&&z<87&&(Math.hypot(x-58.5,y-7.2)<7.4&&(z<76||y<11)||Math.abs(x-58.5)<1.6&&y<12&&y>6&&z<79));TS.fs=[1,0];TS.pruef=true;TS.licht=0;FLO.stand=TS;
  hautSetzen('treppe',FP.x+44,g,FP.z+30,0);hautSetzen('tankwagen',FP.x+140,g,FP.z+4,0);hautSetzen('schlepper',FP.x+120,g,FP.z+36,0);hautSetzen('gepaeck',FP.x+121,g,FP.z+54,0);hautSetzen('gepaeck',FP.x+121,g,FP.z+70,0);hautSetzen('gepaeck',1610,g,1626,0);
  for(let i=0;i<5;i++)for(const z of[1614,1622])hautSetzen('bank',1448+i*17,g,z,z===1614?2:0);hautSetzen('roentgen',1484,g,1614,0);
  // Laderampe zur offenen Frachtluke, ein Voxel Luft zum Rumpf
  for(let i=0;i<18;i++)b(FP.x+93+i,g,FP.z+46,FP.x+93+i,g+8-(i>>1),FP.z+53,i<2?GELB:STEEL);
  // Fracht
  const fx=FP.x,fz=FP.z;for(const[x,z,m]of[[83,31,CRATE],[83,38,OLIV],[83,56,CRATE],[83,112,OLIV],[83,118,CRATE]])b(fx+x,g+9,fz+z,fx+x+2,g+12,fz+z+3,m);b(fx+83,g+9,fz+107,fx+88,g+11,fz+108,STEEL)}
/* ---------------------------------------------------------------- Bedienung, Leute, Triebwerke */
const flugOrt=(o,x,y,z)=>[o.x+1+x,o.y+1+y,o.z+1+z];
function flughafenInit(){if(!FLO)return;hautInit();const g=FG,o=FLO,P=(x,y,z)=>flugOrt(o,x,y,z);
  const neu=(o,i)=>{const[x,y,z]=flugOrt(o,i?113:59,7.7,58.6),t={o,i,x,y,z,ex:x,ey:y,ez:z,hp:1,n:0,soll:0,feuer:0,ab:false,tot:false,zu:0,name:o.pruef?'Prüfstand':i?'Triebwerk rechts':'Triebwerk links'};TWS.push(t);o.tw[i]=t;return t},L=neu(o,0),Re=neu(o,1),S=neu(o.stand,0);
  o.stand.tw[1]=o.stand.tw[1]||{ex:-99,ey:-99,ez:-99};o.tank=[1,1];
  const schub=t=>({st:.2,c:[.85,.82,.75],txt:v=>t.ab||t.tot?'Triebwerk fehlt':v?Math.round(v*100)+' %, Drehzahl '+Math.round(t.n*100)+' %':'aus',f:v=>{t.soll=v;if(v&&!t.gemeldet){t.gemeldet=true;say('Nicht vor den Einlass stellen.',3)}}});
  const[cx,,cz]=P(86,0,0),yp=g+20.03,yd=g+19.15,zd=cz+13.02;
  bordInit(cx,g,cz);
  pult('regler','schubL','Schub links',cx-1.1,yp,cz+17,'os',schub(L));pult('regler','schubR','Schub rechts',cx+1.1,yp,cz+17,'os',schub(Re));
  const loesch=t=>()=>{if(t.flasche)return say('Die Flasche ist leer.',2);t.flasche=true;t.soll=0;setz(t.i?'schubR':'schubL',0);ton('schrot',t.x,t.y,t.z,{v:.7,r:.5});for(let k=0;k<16;k++)puff(t.x+(R()-.5)*8,t.y+(R()-.5)*8,t.z+R()*20,(R()-.5)*8,4,8,3,2,2,[.9,.92,.95],.6);if(t.feuer){t.feuer=0;t.hp=Math.max(t.hp,.4);say('Feuer aus. Ein zweites Mal geht das nicht.',4)}else say('Löschmittel verpufft. Da brannte nichts.',3)};
  pult('knopf','loeschL','Löschgriff links',cx-5.2,yd,zd,'s',{c:[1,.08,.04],f:loesch(L)});pult('knopf','loeschR','Löschgriff rechts',cx+5.2,yd,zd,'s',{c:[1,.08,.04],f:loesch(Re)});
  pult('hebel','kabine','Kabinenlicht',cx-3,yd,zd,'s',{v:1,f:v=>{o.licht=v;const c=[1e9,1e9,1e9,0,0,0],G=o.G;for(let i=0,y=0;y<G.h;y++)for(let z=0;z<G.d;z++)for(let x=0;x<G.w;x++,i++)if(G.g[i]===KLICHT){const j=idx(o.x+x,o.y+y,o.z+z);if(V[j]===KLICHT||V[j]===KABINE){V[j]=v?KLICHT:KABINE;c[0]=Math.min(c[0],x);c[1]=Math.min(c[1],y);c[2]=Math.min(c[2],z);c[3]=Math.max(c[3],x);c[4]=Math.max(c[4],y);c[5]=Math.max(c[5],z)}}if(c[3])markBox(o.x+c[0],o.y+c[1],o.z+c[2],o.x+c[3],o.y+c[4],o.z+c[5])}});
  pult('hebel','flande','Landescheinwerfer',cx+3,yd,zd,'s',{f:v=>o.lande=v});
  pult('hebel','fahrwerk','Fahrwerk. Ein Zettel klebt daran: NICHT AM BODEN',cx,yd,zd,'s',{c:[.95,.6,.1],v:1,txt:v=>v?'ausgefahren':'eingezogen',sperr:()=>pv('fahrwerk')?'':'Dafür müsste erst jemand den Flieger anheben.',f:()=>fahrwerkEin(o)});
  // Prüfstand
  pult('regler','schubP','Prüfstand: Schub',1806,g+5.9,1673.98,'n',schub(S));pult('knopf','loeschP','Prüfstand: Löschanlage',1808.6,g+5.9,1673.98,'n',{c:[1,.1,.05],f:()=>{loesch(S)();setz('schubP',0)}});tafel(1806,g+7.9,1673.96,'n',7,1.5,'TRIEBWERKSPRÜFSTAND',{bg:'#bf812f',fg:'#211912'});
  // Terminal
  const hell={bg:'#7e1712',fg:'#f3eee0',weit:420},anz={bg:'#0c0d0f',fg:'#f2b632',weit:150};tafel(1500,g+22,1599.94,'n',74,8,'FLUGHAFEN THORN',hell);tafel(1500,g+24.6,1645.06,'s',60,4.4,'T H O R N   A I R',hell);
  tafel(1500,g+17,1602.06,'s',44,11,()=>0,{...anz,t:'ABFLUG            ZIEL                  STATUS\nTH 001    HAUPTSTADT      WARTET AUF FRACHT\nTH 014    SEEWERK             GESTRICHEN\nTH 027    STAHLWERK        GESTRICHEN\nTH 088    AUSLAND            NUR HERR THORN'});
  tafel(1564,g+10.6,1621.96,'n',40,2.6,'ABFERTIGUNG',hell);tafel(1521,g+9.6,1602.06,'s',14,2.4,'KANTINE',hell);tafel(1445,g+12,1643.94,'n',9,2.2,'FLUGSTEIG 1',hell);tafel(1491,g+12,1643.94,'n',9,2.2,'FLUGSTEIG 2',hell);
  pult('regler','kband','Gepäckband',1472,g+5.9,1641.98,'n',{v:.4,st:.2,f:v=>flugBand.v=v*66});pult('knopf','aufruf','Durchsage: Letzter Aufruf',1475,g+5.9,1641.98,'n',{c:[.3,.6,.9],f:()=>flugRuf(1505,1612,'„Letzter Aufruf für alle Sicherheitskräfte. Bitte zur Kantine.“')});
  // Tower
  const tx=1366,tz=1672,Y=g+58,k=tz+11.98;tafel(tx+8.06,g+11,tz,'e',9,2,'TOWER',hell);
  pult('hebel','bahnlicht','Bahnbefeuerung',tx-4,Y+7.9,k,'n',{v:1,f:v=>{for(let x=1190;x<=1882;x+=16)for(const z of[1883,1933]){const i=idx(x,g+1,z);if(V[i]===NEONB||V[i]===DGLASS){V[i]=v?NEONB:DGLASS;markBox(x,g+1,z,x,g+1,z)}}}});
  pult('knopf','vorfeld','Funk: Alle Wachen zum Tanklager',tx-1,Y+7.9,k,'n',{c:[.3,.6,.9],f:()=>flugRuf(1318,1736,'„Tower an alle. Leck am Tanklager. Sofort hin.“')});
  pult('knopf','fkam','Kameras',tx+2,Y+7.9,k,'n',{c:[.3,.9,.5],f:()=>kamera([[1404,g+40,1700,1500,g+16,1740,'Vorfeld'],[1730,g+26,1740,1730,g+12,1660,'Halle'],[1846,g+20,1700,1830,g+6,1660,'Prüfstand'],[1310,g+34,1710,1268,g+8,1765,'Tanklager']])});
  pult('hebel','fsirene','Sirene',tx+5,Y+7.9,k,'n',{c:[.9,.2,.1]});
  // Halle, Fracht, Tanks
  tafel(1730,g+33,1722.94,'s',60,3.6,'THORN AIR   ·   WERFT',hell);if(V[idx(FP.x+85,g+10,FP.z+107)]===STEEL){tafel(FP.x+86,g+10.6,FP.z+109.04,'s',5.5,1.5,'THORN · PERSÖNLICH',{bg:'#d8cfae',fg:'#1d1712',weit:40});pult('knopf','frachtbrief','Frachtkiste öffnen',FP.x+86,g+9.7,FP.z+109.02,'s',{c:[.8,.65,.2],f:()=>{if(HABE.flugFracht)return say('Leer. Nur noch Holzwolle.',2);HABE.flugFracht=true;GELD.n+=240;merk('Thorns Gepäck','Bargeld, zwei Pässe und ein einfacher Flug ins Ausland. Er plant schon ohne die Stadt.');say('240 Mark, zwei Pässe und ein einfaches Ticket ins Ausland.',5);ton('papier',undefined,0,0,{v:.8})}})}
  const kette=[];for(const[x,z]of[[1250,1742],[1290,1742],[1290,1786],[1250,1786]]){const n=kette.length,los=tankKnall(x,g+6,z);let an=false;const f=()=>{if(an)return;an=true;los();spaeter(1.5,()=>kette[(n+1)%4]())};kette.push(f);for(const[a,c]of[[12,0],[-12,0],[0,12],[0,-12]])if(V[idx(x+a,g+4,z+c)])wacht(x+a,g+4,z+c,f)}
  {const x=FP.x+146,z=FP.z+30,f=tankKnall(x,g+7,z);let n=0;for(const q of[18,24,30,36])for(const a of[1,2,9,10]){const i=idx(FP.x+140+a,g+7,FP.z+4+q);if(V[i]===FAHRW&&n<12){wacht(FP.x+140+a,g+7,FP.z+4+q,f);n++}}}
  // Wachen und Leute
  if(!BENCH){for(const[x,z,r,y]of[[1470,1750,26],[1600,1700,22],[1500,1655,14],[1555,1612,12],[1470,1626,8],[1370,1690,10],[1730,1735,18],[1300,1765,16],[1500,1580,20]])neuerFoe('flug',x,z,r,{ves:[.16,.05,.05],coat:[.09,.09,.10]});neuerFoe('flug',FP.x+86,FP.z+120,1,{y:g+18,ves:[.16,.05,.05],coat:[.09,.09,.10],home:{x:FP.x+86,z:FP.z+110,r:4}});neuerFoe('flug',1755,1668,8,{art:'schild',ves:[.16,.05,.05],coat:[.09,.09,.10]});
   const a=mensch('kapitaen','Flugkapitän Brandt',FP.x+58,g+.02,FP.z+20,[.05,.06,.12],[.85,.85,.82]);a.yaw=1.2;mensch('schalterin','Frau am Schalter',1552,g+.02,1625,[.45,.05,.05],[.85,.85,.82]);mensch('mechaniker','Mechanikerin Ruth',1700,g+.02,1700,[.10,.18,.30],[.12,.16,.22]);
   Object.assign(D_,{kapitaen:{s:()=>FLO.unten?'platt':'a',n:{a:{t:'Die Maschine ist betankt und Thorn lässt mich seit drei Tagen warten. Fracht, sagt er. Ich frage nicht.',o:[['Kann ich rein?','rein'],['Was darf ich im Cockpit anfassen?','cockpit'],['(Gehen)',null]]},rein:{t:'Die Treppe steht. Die Wache hinten in der Kabine gehört nicht zu mir.',o:[['Danke.',null]]},cockpit:{t:'Die zwei Hebel in der Mitte sind Schub. Rote Griffe löschen, einmal je Seite. Und den orangen Hebel lässt du am Boden in Ruhe.',o:[['Warum?','warum'],['Gut.',null]]},warum:{t:'Weil das Fahrwerk nicht fragt, ob es gerade gebraucht wird.',o:[['(Gehen)',null]]},platt:{t:'Der orange Hebel. Ich hatte genau einen Hebel genannt.',o:[['(Gehen)',null]]}}},
    schalterin:{s:()=>'a',n:{a:{t:'Willkommen bei Thorn Air. Alle Flüge sind gestrichen, außer dem von Herrn Thorn.',o:[['Wohin fliegt er?','b'],['(Gehen)',null]]},b:{t:'Ausland. Einfach. Ein Koffer reist im hinteren Frachtraum mit, den darf nicht einmal ich anfassen.',o:[['Interessant.',null]]}}},
    mechaniker:{s:()=>'a',n:{a:{t:'Der Prüfstand draußen läuft. Wer vor dem Einlass steht, kommt hinten nicht am Stück raus. Hinter dem Strahl liegt der Schrott, der war mal weiter vorn.',o:[['Was hält der Flieger aus?','b'],['(Gehen)',null]]},b:{t:'Löcher im Rumpf: viele. Ein Hauptfahrwerk weniger: nein. Und schieß nicht in die Flügel, da ist der Sprit.',o:[['Merke ich mir.',null]]}}}})}
  for(const[t,x,z,a]of[['kombi',1427,1568,0],['kleinwagen',1453,1568,0],['kleinwagen',1557,1568,3.14],['limousine',1583,1568,0],['lieferwagen',1624,1566,0],['kleinwagen',1824,1722,.7],['kombi',1838,1728,2]])wagenNeu(t,x,z,a,t==='limousine'?[.008,.008,.01]:null,true)}
function flugRuf(x,z,t){let n=0;ton('gong',undefined,0,0,{v:.6});funk(t,4);for(const e of foes)if(e.k==='flug'&&e.hp>0&&!e.ziv&&!e.boss&&e.x>1180&&e.z>1550&&e.y<FG+4&&e.alert<=0){e.tx=x+(R()-.5)*18;e.tz=z+(R()-.5)*8;e.way=null;e.wait=0;e.sus=20;n++}return n}
function fahrwerkEin(o){ton('einsturz',...flugOrt(o,86,8,90),{v:1,r:1.4,ref:120});ruck+=.3;say('Hydraulik zischt. Der Boden kommt näher.',3);spaeter(.7,()=>{const G=o.G,c=[1e9,1e9,1e9,0,0,0];for(let i=0,y=0;y<G.h;y++)for(let z=0;z<G.d;z++)for(let x=0;x<G.w;x++,i++){const m=G.g[i];if(!m)continue;const lx=x-86.5,k=Math.round(1.5*Math.sin(y*1.7+x*.9)),bruch=Math.abs(lx)<13&&(z===57+k||z===58+k||z===117-k||z===118-k)||Math.abs(Math.abs(lx)-27)<2&&y>12&&y<17&&z>62;if(m!==FAHRW&&!bruch)continue;const j=idx(o.x+x,o.y+y,o.z+z);if(V[j]===m||m===KLICHT&&V[j]===KABINE){V[j]=0;if(bruch&&R()<.06)debris(o.x+x,o.y+y,o.z+z,(R()-.5)*20,R()*12,(R()-.5)*20,.8,HOLM);c[0]=Math.min(c[0],x);c[1]=Math.min(c[1],y);c[2]=Math.min(c[2],z);c[3]=Math.max(c[3],x);c[4]=Math.max(c[4],y);c[5]=Math.max(c[5],z)}}if(!c[3])return;for(let k=0;k<5;k++)spaeter(k*.35,()=>ton('bruch_metall',...flugOrt(o,86,14,k%2?58:117),{v:1.5,r:.5+R()*.3,ref:140}));const B=[o.x+c[0],o.y+c[1],o.z+c[2],o.x+c[3],o.y+c[4],o.z+c[5]];markBox(...B);checks.push(B.map((v,i)=>v+(i<3?-1:1)));o.unten=true;merk('Fahrwerk + Boden','Der orange Hebel macht aus einem Flugzeug ein Gebäude ohne Erdgeschoss.')})}
/* Jeder Schaden am Voxelgerüst meldet sich hier: Triebwerke verlieren Leben, Flügeltanks laufen aus */
let twTief=0;function twTreffer(x,y,z,r){for(const t of TWS){if(t.tot||t.ab)continue;const q=clamp(z,t.z-4,t.z+24),d=Math.hypot(x-t.x,y-t.y,z-q);if(d>7+r)continue;const v=t.hp;t.hp-=r<2?.028*r:r<5?.05*r:.075*r;twStufe(t,v)}
  const o=FLO;if(!o||!o.tank||r<1.2)return;const a=x-o.x-1-86,b=z-o.z-1,c=y-o.y-1;if(Math.abs(a)<13||Math.abs(a)>62||b<58||b>108||c<6||c>18)return;const s=a<0?0:1;if(o.tank[s]<=0)return;const i=(Math.round(c+1)*o.d+Math.round(b+1))*o.w+Math.round(a+87);let da=false;const e=Math.min(6,Math.ceil(r));for(let u=-e;u<=e&&!da;u++)for(let v=-e;v<=e&&!da;v++)for(let w=-e;w<=e;w++)if(o.G.g[i+(u*o.d+v)*o.w+w]){da=true;break}if(!da)return;
  if(r>=6){o.tank[s]=0;spaeter(.18,()=>explode(x,y,z,12,'benzin'));merk('Flügel + Sprengstoff','In den Flügeln ist der Sprit. Alles davon.')}else if(LECK.length<6&&!LECK.some(l=>Math.hypot(l.x-x,l.z-z)<4))LECK.push({x,y,z,s,t:14})}
function twStufe(t,v){const u=t.hp,k=a=>v>a&&u<=a,nah=Math.hypot(t.x-pl.x,t.z-pl.z)<120;if(k(.8))funken(t.x,t.y,t.z+8,30,26);if(k(.55)&&nah&&t.n>.1)say(t.name+' raucht.',2.5);if(k(.3)){t.feuer=1;ton('zuendung',t.x,t.y,t.z,{v:1,ref:60});if(nah)say(t.name+' brennt.'+(t.flasche?'':' Der rote Griff löscht einmal.'),3.5)}if(u<=.04&&!t.tot)twBersten(t)}
function twBersten(t){if(t.tot)return;t.tot=true;t.hp=0;t.feuer=0;const n=t.n;t.soll=0;t.n=0;t.o.fs[t.i]=0;setz(t.o.pruef?'schubP':t.i?'schubR':'schubL',0);if(n>.25&&TB.schaufel)ton('schaufel',t.x,t.y,t.z,{v:1.6,ref:120});spaeter(.05,()=>{explode(t.x,t.y,t.z+6,n>.3?9:7,'benzin');ruck+=.4});if(n<.25)return;
  merk('Triebwerk + Schaden','Bei voller Drehzahl fliegen die Schaufeln einfach geradeaus weiter. Auch durch die Kabine.');
  for(let a=0;a<9;a++){const w=a*.698+R()*.3,ca=Math.cos(w),sa=Math.sin(w);if(sa<-.35)continue;let k=0;for(let s=8;s<52;s+=1.7){const x=t.x+ca*s,y=t.y+sa*s,z=t.z+(R()-.5)*1.2;if(y>H-3||y<FG)break;const m=V[idx(x|0,y|0,z|0)];if(m){carve(x,y,z,1.5,24);if(++k>9)break}funken(x,y,z,1,14)}}}
function twWind(t,dt){const n=t.n,zf=t.z-4.6,zh=t.z+25,A=n*n,sog=(x,y,z,h)=>{const dz=zf-z,l=Math.hypot(x-t.x,y+h-t.y);if(dz>-3&&dz<62&&l<6+dz*.55){const d=Math.hypot(l,dz)+.1,a=A*230/(1+Math.max(0,dz)*.09);return[(t.x-x)/d*a,(t.y-y-h)/d*a*.35,dz/d*a,dz<5&&l<6.4]}const e=z-zh;if(e>-1&&e<105&&l<7+e*.13){const a=A*420/(1+e*.03);return[(x-t.x)*A*2,A*24,a,false]}return null};
  const hart=(w,s)=>{const v=t.hp;t.hp-=s;twStufe(t,v);ton('bruch_metall',t.x,t.y,t.z,{v:1.4,ref:90});funken(t.x,t.y,t.z-4,40,34);for(let i=0;i<14;i++)puff(t.x+(R()-.5)*6,t.y+(R()-.5)*6,zh+R()*6,(R()-.5)*10,R()*8,70+R()*40,1.6,6,1.3,w,.8)};
  const f=!drive&&!FLIEG.an&&!MASCH.an&&sog(pl.x,pl.y,pl.z,3.4);if(f){pl.vx+=f[0]*dt;pl.vz+=f[2]*dt;if(f[3]&&n>.4&&!(t.biss>0)){t.biss=1.2;hurt(120);hart([.4,.02,.02],.2);merk('Triebwerk + Riedel','Der Einlass ist kein Aussichtspunkt.')}}t.biss=(t.biss||0)-dt;
  for(const e of foes){if(e.hp<=0)continue;const q=sog(e.x,e.y,e.z,3.5);if(!q)continue;if(q[3]&&n>.35){hurtFoe(e,999,[0,10,60],'triebwerk');hart([.4,.02,.02],.22);continue}const x=e.x+q[0]*dt*.16,z=e.z+q[2]*dt*.16;if(!hitBox(x,e.y+.1,z,1.4,7)){e.x=x;e.z=z}if(q[2]>120*A&&e.z>zh&&n>.7)hurtFoe(e,60*dt,[0,20,60],'triebwerk')}
  if(tick%2===0)for(const b of bodies.slice()){if(!b.rb||b.flug||b.p[1]>t.y+30||Math.abs(b.p[0]-t.x)>45||b.p[2]<zf-64||b.p[2]>zh+106)continue;const q=sog(b.p[0],b.p[1],b.p[2],0);if(!q)continue;const m=b.rb.mass();if(q[3]&&n>.3&&b.n<260&&!b.wagen){kill(b);hart(PAL[b.M[0]]||DUST,.10+b.n*.0007);continue}const k=m*dt*2*(b.wagen?.55:.9);b.rb.applyImpulse({x:q[0]*k,y:q[1]*k,z:q[2]*k},true)}}
let fluT=0;function flughafenStep(dt){if(!FLO)return;
  // Große Bruchstücke verkeilen sich sonst und schießen davon
  for(const b of HBOD)if(b.rb&&b.n>400){const v=b.rb.linvel(),h=Math.hypot(v.x,v.z),f=h>16?16/h:1;if(f<1||v.y>9){b.rb.setLinvel({x:v.x*f,y:Math.min(v.y,9),z:v.z*f},true);const w=b.rb.angvel(),a=Math.hypot(w.x,w.y,w.z);if(a>1.2)b.rb.setAngvel({x:w.x*1.2/a,y:w.y*1.2/a,z:w.z*1.2/a},true)}}
const nah=GF.an||Math.abs(pl.x-1540)<480&&pl.z>1380||Math.hypot(pl.x-FLO.x-90,pl.z-FLO.z-90)<330;if(!nah)return;fluT+=dt;
  for(const t of TWS){if(!t.tot&&!t.ab&&!t.o.r&&tick%30===t.i*7){let a=0,b=0;const o=t.o,q=o.G.g;for(let y=1;y<16;y++)for(let x=-8;x<=8;x+=2)for(let z=52;z<84;z+=4){const i=(y*o.d+z+1)*o.w+Math.round(t.x-o.x)+x;if(q[i]===TRIEB||q[i]===RUMPF){a++;if(V[idx(Math.round(t.x)+x,o.y+y,o.z+z+1)]===q[i])b++}}
      if(a&&b/a<.3){t.ab=true;t.n=t.soll=0;t.feuer=0;o.fs[t.i]=0;setz(o.pruef?'schubP':t.i?'schubR':'schubL',0);if(!o.unten)say(t.name+' ist ab.',2.5)}}
    if(t.ab||t.tot)continue;const G=t.hahn?0:t.soll*(t.hp<.55?.75+Math.sin(fluT*9+t.i)*.08:1)*(t.feuer?.8:1);t.n+=clamp(G-t.n,-dt*.16,dt*.22);t.o.fan[t.i]=(t.o.fan[t.i]+t.n*dt*34)%6.2832;const d=Math.hypot(t.x-pl.x,t.y-pl.y,t.z-pl.z);
    if(t.n>.02){klang('tw'+t.o.x+t.i,'l_turbine',t.x,t.y,t.z,1.5*Math.min(1,t.n*1.6),.35+t.n*1.05+(t.hp<.8?Math.sin(fluT*21)*.04:0),{ref:70});if(t.n>.3)klang('tb'+t.o.x+t.i,'l_brumm',t.x,t.y,t.z+24,1.1*t.n,.5+t.n*.7,{ref:80});if(t.n>.5&&d<90)ruck=Math.max(ruck,t.n*.035);if(t.n>.15&&!t.o.r)twWind(t,dt);if(R()<t.n*.5)puff(t.x+(R()-.5)*4,t.y+(R()-.5)*4,t.z+26,(R()-.5)*4,2,60+90*t.n,2.4,5,.7,[.55,.53,.5],.10)}
    if(t.hp<.8&&t.n>.1&&R()<dt*(1-t.hp)*9){funken(t.x+(R()-.5)*8,t.y+(R()-.5)*8,t.z+R()*18,5,18);ton('relais',t.x,t.y,t.z,{v:.7,r:.7,min:.2})}
    if(t.hp<.55&&R()<.5)puff(t.x+(R()-.5)*5,t.y+4,t.z+10+R()*14,(R()-.5)*3,9+R()*6,t.n*50,1.4+R()*1.6,5,2.2,SMOKE,.26);
    if(t.feuer){for(let k=0;k<3;k++)flamme(t.x+(k-1)*3.4,t.y+3,t.z+6+k*6,4.5,9+3*Math.sin(fluT*7+k),k*3.1+t.i,1);klang('tf'+t.i,'l_feuer',t.x,t.y,t.z,.9,1,{ref:40});t.hp-=dt*(t.n>.2?.016:.007);if(!GF.an&&R()<dt*1.5)giess(t.x+(R()-.5)*6,FG,t.z+R()*14,.8);if(t.hp<=.04)twBersten(t);else if(!GF.an&&tick%60===1&&R()<.4)anzuenden(t.x+(R()-.5)*6,FG+.5,t.z+R()*14)}}
  for(let i=LECK.length-1;i>=0;i--){const l=LECK[i];l.t-=dt;if(FLO.tank[l.s]<=0||l.t<0){LECK.splice(i,1);continue}FLO.tank[l.s]=Math.max(.01,FLO.tank[l.s]-dt*.02);if(R()<.7)puff(l.x,l.y-1,l.z,(R()-.5)*2,-14,(R()-.5)*2,.35,30,.7,[.75,.62,.30],.6);if(!GF.an&&tick%14===0)giess(l.x+(R()-.5)*5,FG,l.z+(R()-.5)*5,1.2)}
  const o=FLO,B=TWS.some(t=>t.o===o&&(t.feuer||t.hp<.55&&t.n>.1)),ck=Math.hypot(pl.x-FP.x-86,pl.z-FP.z-20)<16&&pl.y>FG+15;if(B&&ck)klang('fwarn','l_alarm',FP.x+86,FG+22,FP.z+14,.35,1.4,{ref:14});if(pv('fsirene'))klang('fsir','l_sirene',1366,FG+80,1672,1.1,1,{ref:150});
  if(ck&&!HABE.cockpit){HABE.cockpit=true;merk('Cockpit','Zwei Schubhebel, zwei Löschgriffe und ein Hebel, den man am Boden nicht anfasst.')}}
