'use strict';
// Name, Mittelpunkt, Typ. Die vier Seeziele haben keine Landverbindung.
const WEGE_ORTE=[
 ['Waldhof',339,1184,'Hof'],['Brückenwacht',487,1184,'Wache'],
 ['Schäferhaus',370,1388,'Hütte'],['Kieslager',639,1412,'Lager'],
 ['Parkgarage',372,1632,'Tankstelle'],['Waschhof',508,1690,'Hof'],
 ['Milchrampe',613,1576,'Lager'],['Weststollen',502,1908,'Bunker'],
 ['Salzhof',595,2078,'Hof'],['Schluchtblick',793,1766,'Hütte'],
 ['Notlager Ost',1094,1882,'Bunker'],['Leitstand Süd',1094,2079,'Wache'],
 ['Lotsenrast',1250,2157,'Tankstelle'],['Zollhof',1540,2083,'Wache'],
 ['Gratwarte',889,274,'Wache'],['Sprengdepot',873,372,'Bunker'],
 ['Bergrettung',1263,412,'Hütte'],['Flugbenzin',1320,526,'Tankstelle'],
 ['Kabelhof',1218,630,'Lager'],['Passrast',1166,714,'Hütte'],
 ['Altmetall',1715,963,'Lager'],['Ofenwacht',1772,1060,'Wache'],
 ['Boje Nord',414,2320,'Boot'],['Treibgut',1020,2460,'Boot'],
 ['Adlerhorst',1510,2850,'Helikopter'],['Windmesser',1860,2610,'Helikopter']
];
function wegeBau(steg){
 const b=box,hoehe=(x,z)=>HM[z*W+x],boden=new Map();
 // Querschnitte mit gemeinsamem Höhenprofil. In Kurven gewinnt der nächste Achspunkt.
 function weg(r,...punkte){
   const p=punkte.map(([x,z,y])=>[x,z,y??Math.max(21,hoehe(x,z))]);
   for(let j=1;j<p.length;j++){
     const [a,c,h]=p[j-1],[u,v,g]=p[j],n=Math.ceil(Math.hypot(u-a,v-c));
     for(let i=0;i<=n;i++){
       const t=i/n,x=Math.round(a+(u-a)*t),z=Math.round(c+(v-c)*t),y=Math.round(h+(g-h)*t);
       for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){
         const d=dx*dx+dz*dz,k=(z+dz)*W+x+dx;
         if(d>r*r||d>=(boden.get(k)?.d??Infinity))continue;
         boden.set(k,{y,r,d})
       }
     }
   }
 }
 const wa=hoehe(345,1780),grat=hoehe(820,205);
 // Westufer, Park und Betriebe. Keine neue Querung der Kapitelgrenze.
 weg(5,[310,1048],[310,1150,30],[450,1150,26],[555,1150,24],[660,1150,24],[810,1150,27],[985,1290]);
 weg(4,[310,1150,30],[334,1270,27],[334,1390,29],[385,1420,29]);
 weg(7,[505,1450,29],[605,1450,27],[731,1450,26]);
 weg(5,[408,1562,29],[408,1640,28],[345,1694,wa]);
 weg(6,[605,1450,27],[577,1576,28],[543,1690,wa],[535,1850,24],[535,2120,24],[900,2120,24],[945,2120,24]);
 weg(5,[345,1866,wa],[345,1890,wa],[535,1890,24]);
 weg(4,[578,1576,28],[688,1635,26],[757,1766,26],[757,1885,24],[535,1890,24]);
 weg(4,[757,1766,26],[788,1600,25],[788,1485,26]);
 weg(6,[1060,1696,20],[1060,1800,24],[1060,2120,24]);
 // Archivzufahrten, Flugfeld und Verbindung zwischen Werkstraße und Gießerei
 weg(4,[770,340],[836,336,grat],[836,239,grat]);
 weg(4,[836,306,grat],[926,306,49],[926,270,56]);
 weg(6,[1260,330],[1298,368,35],[1298,474,32],[1380,474,32]);
 weg(4,[1250,368],[1298,368,35]);
 weg(5,[1298,474,32],[1284,555,32],[1255,630,34],[1255,796,29]);
 weg(4,[1255,630,34],[1175,654,48],[1131,685,64]);
 weg(4,[1142,748,64],[1195,748,51],[1255,796,29]);
 weg(5,[1498,995],[1530,1017,30],[1679,1017,31],[1736,1060,31],[1736,1100,31]);
 weg(4,[1679,1017,31],[1679,924,32],[1725,854,31],[1785,818]);
 weg(4,[1668,955],[1679,955,32]);
 // Tunnel behalten das Gelände über dem Gewölbe. Brücken lassen das Flussbett unangetastet.
 for(const [k,{y,r,d}] of boden){
   const x=k%W,z=Math.floor(k/W),h=HM[k],rand=d>(r-1)**2;
   const tunnel=z>=1940&&z<=2043&&(Math.abs(x-535)<=6||Math.abs(x-1060)<=6);
   const br=GM[k]||z>=2114&&z<=2126&&x>=881&&x<=919;
   if(br){
     // Schleusenbrücke unter dem vorhandenen oberen Querträger.
     b(x,y-2,z,x,y-1,z,rand?GELB:PLANK);
     if(x%18<2&&rand)b(x,3,z,x,y-3,z,STEEL);
     continue
   }
   b(x,Math.min(h-1,y-2),z,x,y-2,z,ROCK);
   b(x,y-1,z,x,y-1,z,rand?GRAVEL:r>=5?ASPH:PATH);
   if(tunnel){
     b(x,y,z,x,y+14,z,0);b(x,y+15,z,x,y+17,z,CONC);
     if(h<y+18){HM[k]=y+18;b(x,y+18,z,x,H-1,z,0)}
     if(rand)b(x,y,z,x,y+15,z,z%15<2?GELB:STEEL);
     if(z%12===0&&d<=4)b(x,y+15,z,x,y+15,z,NEONB)
   }else{
     HM[k]=y;b(x,y,z,x,z>=2114&&z<=2126&&x>=850&&x<=940?y+13:H-1,z,0)
   }
 }
 // Wegweiser und Portalrahmen
 for(const x of [535,1060])for(const z of [1940,2043]){
   for(const a of [-8,6])b(x+a,22,z-1,x+a+2,43,z+1,CONC);
   b(x-8,39,z-1,x+8,43,z+1,DUNKEL);
   tafelB(x,41,z===1940?z-1.05:z+2.05,z===1940?'n':'s',16,3,x===535?'WEST  /  01':'OST  /  02',{fg:'#ffe0a2'})
 }
 function haus(x,z,y,m){
   b(x-11,y,z-9,x+11,y+12,z+9,m);b(x-10,y,z-8,x+10,y+11,z+8,0);
   b(x-3,y,z-9,x+3,y+8,z+9,0);
   for(const i of [-9,5])b(x+i,y+4,z+9,x+i+4,y+8,z+9,GLASS);
   for(let i=0;i<12;i++)b(x-13,y+12+(i>>1),z-11+i,x+13,y+12+(i>>1),z-11+i,ROOF),
     b(x-13,y+12+(i>>1),z+11-i,x+13,y+12+(i>>1),z+11-i,ROOF);
   b(x+6,y,z-6,x+9,y+19,z-4,BRICK);b(x-9,y,z-6,x-5,y+3,z+2,WOOD)
 }
 for(const [name,x,z,art] of WEGE_ORTE){
   const boot=art==='Boot',flug=art==='Helikopter';
   let ziel,dist=Infinity;
   if(!boot&&!flug){
     // Kurzer Zubringer zur nächsten Spur, einschließlich der vorhandenen Küstenstraße.
     for(const [k,q] of boden){
       const a=k%W,c=Math.floor(k/W),d=(a-x)**2+(c-z)**2;
       if(d<dist){dist=d;ziel=[a,c,q.y]}
     }
     if(z>2050&&x>940&&Math.abs(z-2120)**2<dist)ziel=[x,2120,24]
   }
   const y=boot?25:flug?91:ziel[2];
   if(boot||flug){
     // Geschlossene Schwimmkörper ohne Grundpfeiler bzw. senkrechter Felssockel.
     if(flug){
       for(let h=3;h<y-2;h++){
         rund(x,z,38-Math.floor(h/7),h,h,ROCK);
         for(let i=0;i<7;i++){
           const a=i*6.283/7,r=33-Math.floor(h/8);
           rund(x+Math.round(r*Math.sin(a)),z+Math.round(r*Math.cos(a)),7+i%4,h,h,ROCK)
         }
       }
     }
     else for(const i of [-22,0,22]){
       b(x+i-6,13,z-26,x+i+6,21,z+26,RED);
       b(x+i-6,19,z-26,x+i+6,20,z+26,WHITE)
     }
     b(x-33,y-3,z-27,x+33,y-1,z+27,STEEL);
     for(const a of [-33,33])b(x+a,y,z-27,x+a,y+2,z+27,GELB);
     haus(x-14,z-10,y,STEEL);
     if(flug){
       rund(x+15,z-5,14,y-1,y-1,WHITE,true);
       for(const a of [10,19])b(x+a,y-1,z-12,x+a+1,y-1,z+2,GELB);
       b(x+10,y-1,z-5,x+20,y-1,z-4,GELB)
     }else for(const a of [7,23]){
       rund(x+a,z-10,7,y,y+13,BLUE);rund(x+a,z-10,8,y+12,y+13,WHITE)
     }
     b(x-29,y,z-21,x-28,y+32,z-20,STEEL);b(x-29,y+33,z-21,x-28,y+35,z-20,NEON);
     const [a,c]=boot?[x<600?923:932,2240]:[x<1700?1527:1570,2326];
     steg(a,24,c,'hin'+x,art+' · '+name,x,y,z+22);
     steg(x,y,z+13,'zur'+x,art+' · '+(boot?'Salzschleuse':'Werft'),a,24,c+7);
     continue
   }
   function frei(a,c,m){
     const k=c*W+a;if(boden.has(k)||GM[k])return;
     b(a,Math.min(HM[k]-1,y-2),c,a,y-2,c,ROCK);b(a,y-1,c,a,y-1,c,m);
     b(a,y,c,a,H-1,c,0);HM[k]=y
   }
   const [u,v]=ziel,n=Math.ceil(Math.hypot(x-u,z-v));
   for(let i=0;i<n;i++)for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)
     frei(Math.round(x+(u-x)*i/n)+a,Math.round(z+(v-z)*i/n)+c,GRAVEL);
   for(let a=-16;a<=16;a++)for(let c=-14;c<=18;c++)frei(x+a,z+c,art==='Hof'?DIRT:GRAVEL);
   if(art==='Bunker'){
     b(x-13,y,z-10,x+13,y+12,z+10,CONC);b(x-10,y,z-8,x+10,y+9,z+6,0);
     b(x-4,y,z+6,x+4,y+8,z+10,0);b(x-6,y+9,z+11,x+6,y+10,z+11,GELB);
     b(x-11,y+13,z-9,x+11,y+14,z+9,GRASS);b(x-9,y+15,z,x-7,y+19,z+2,STEEL)
   }else if(art==='Wache'){
     for(const a of [-9,9])for(const c of [-8,8])b(x+a,y,z+c,x+a+1,y+18,z+c+1,STEEL);
     b(x-11,y+16,z-10,x+11,y+17,z+10,CONC);b(x-9,y+18,z-8,x+9,y+25,z+8,DGLASS);
     b(x-11,y+26,z-10,x+11,y+27,z+10,DUNKEL);b(x,y+28,z,x,y+37,z,STEEL);b(x,y+38,z,x,y+39,z,NEON)
   }else if(art==='Tankstelle'||art==='Lager'){
     for(const a of [-12,12])for(const c of [-9,9])b(x+a,y,z+c,x+a+1,y+14,z+c+1,STEEL);
     b(x-15,y+14,z-12,x+15,y+16,z+12,art==='Lager'?DUNKEL:RED);
     for(const a of [-8,6])if(art==='Lager'){
       for(let j=-7;j<8;j+=6)b(x+a,y,z+j,x+a+4,y+5+(j+7)%5,z+j+4,CRATE)
     }else{
       b(x+a,y,z-2,x+a+3,y+6,z+2,WHITE);b(x+a,y+4,z+3,x+a+3,y+5,z+3,DUNKEL)
     }
   }else{
     haus(x,z,y,art==='Hof'?BRICK:PLANK);
     if(art==='Hof'){rund(x+13,z-9,3,y,y+20,METAL);rund(x+13,z-9,4,y+21,y+22,RED)}
   }
   b(x-11,y,z+15,x-10,y+7,z+15,WOOD);b(x-15,y+5,z+15,x-4,y+8,z+15,DUNKEL);
   tafelB(x-9,y+7,z+16.05,'s',12,3,name,{fg:'#ffe5ac',weit:120})
 }
}
