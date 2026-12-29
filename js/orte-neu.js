'use strict';
/* Gläserne Wüste, Helios und Costa Ferrum: Bau, Aufstellung der Modelle aus blender/orte.py, Licht und Stimmung. Zeichnen übernimmt nhBild in js/neonhafen.js */
const orteModelle=()=>({cf_wache:CF_WACHE_MESH,cf_telefon:CF_TELEFON_MESH,cf_fahne1:CF_FAHNE1_MESH,cf_fahne2:CF_FAHNE2_MESH,cf_steg:CF_STEG_MESH,kt_karte:KT_KARTE_MESH,
 cf_halle:CF_HALLE_MESH,cf_funkwand:CF_FUNKWAND_MESH,cf_mast:CF_MAST_MESH,cf_radar:CF_RADAR_MESH,cf_faehre:CF_FAEHRE_MESH,cf_patrouille:CF_PATROUILLE_MESH,cf_geschuetz:CF_GESCHUETZ_MESH,cf_container1:CF_CONTAINER1_MESH,cf_container2:CF_CONTAINER2_MESH,cf_kante:CF_KANTE_MESH,cf_laterne:CF_LATERNE_MESH,cf_pumpe:CF_PUMPE_MESH,cf_boje:CF_BOJE_MESH,cf_poller:CF_POLLER_MESH,
 gw_rumpf:GW_RUMPF_MESH,gw_cockpit:GW_COCKPIT_MESH,gw_fluegel:GW_FLUEGEL_MESH,gw_triebwerk:GW_TRIEBWERK_MESH,gw_leitwerk:GW_LEITWERK_MESH,gw_sitz:GW_SITZ_MESH,gw_koffer:GW_KOFFER_MESH,gw_kristall1:GW_KRISTALL1_MESH,gw_kristall2:GW_KRISTALL2_MESH,gw_baum1:GW_BAUM1_MESH,gw_baum2:GW_BAUM2_MESH,gw_bake:GW_BAKE_MESH,hl_ring:HL_RING_MESH,hl_ringblau:HL_RINGBLAU_MESH,hl_ringaus:HL_RINGAUS_MESH,hl_pfeiler:HL_PFEILER_MESH,hl_kern:HL_KERN_MESH,hl_kuehlturm:HL_KUEHLTURM_MESH,hl_rohre:HL_ROHRE_MESH,hl_bogen:HL_BOGEN_MESH,hl_trafo:HL_TRAFO_MESH});
const helKern=()=>HABE.vesper?.kern?.12:1;
const GW={x:1786,z:772,y:32,r0:75,r1:170,mood:'glas',dunst:[.50,.33,.20,.0034],hof:.09,nass:1,k:0,t:0,licht0:[
 [1783.5,45.6,780.5,26,[2.3,.35,.16],1,[1783,45,780]],[1769.5,45.6,768.5,26,[2.3,.35,.16],1,[1769,45,768]],[1795.5,45.6,762.5,26,[2.3,.35,.16],1,[1795,45,762]],
 [1794.5,40,793,17,[2.0,1.25,.5],.5,null],[1798.5,35.5,756,13,[.35,1.1,1.3],0,null],[1786.5,36,764,17,[1.5,.8,.35],0,null],[1777,35,757,12,[1.7,.4,.15],.3,null]]};
const HL={x:1637,z:1097,y:31,r0:60,r1:135,mood:'helios',staerke:.85,dunst:[.24,.21,.22,.0022],hof:.085,nass:2,k:0,t:0,licht0:[
 [1637.5,52,1097.5,46,[2.4,1.45,.45],1,null,helKern],[1625.5,42,1104,24,[.3,1.2,2.1],.7,[1625,40,1101]],[1649.5,42,1104,24,[.3,1.2,2.1],.7,[1649,40,1101]],
 [1637.5,38,1103,26,[2.1,1.0,.35],.5,null,helKern],[1669,36,1082,18,[1.6,.95,.45],.4,null],[1700,81,1060,34,[1.8,.25,.12],.6,null]]};
MOODS.glas={h:[.80,.50,.29],z:[.27,.28,.36],s:[2.2,1.25,.58],a:[.17,.13,.11],b:[.33,.32,.39],g:[1,.55,.2],f:430,d:[-.62,.40,.42]};
MOODS.helios={h:[.44,.37,.36],z:[.10,.14,.23],s:[1.15,.80,.58],a:[.12,.105,.11],b:[.25,.29,.38],g:[1,.55,.25],f:560,d:[-.62,.40,.42]};
const cfRelais=()=>V[idx(1100,26,1542)]===NEON?.8+.2*Math.sin(performance.now()*.006):0;
const CF={x:1092,z:1550,y:22,r0:52,r1:125,mood:'kueste',dunst:[.27,.32,.36,.0040],hof:.10,nass:0,k:0,t:0,licht0:[
 [1101,26.5,1544.5,22,[2.6,.22,.12],1,null,cfRelais],[1075.5,31.6,1550,22,[2.0,1.15,.42],.7,[1080,34,1550]],[1086.5,31.6,1550,22,[2.0,1.15,.42],.7,[1080,34,1550]],
 [1112.5,31,1566.4,21,[2.0,1.1,.38],.8,[1112,24,1569]],[1113,31,1539.6,20,[1.8,1.0,.36],.6,[1112,24,1537]],[1059.5,26.4,1546,17,[1.7,1.0,.42],.6,[1059,23,1529]],
 [1101,49.5,1541,30,[2.0,.2,.1],.8,[1100,44,1540]],[1081,24,1529,14,[.35,.8,1.0],.3,null],[1186.5,29.5,1573,13,[1.9,1.1,.45],.4,[1186,24,1573]]]};
MOODS.kueste={h:[.40,.45,.48],z:[.12,.17,.24],s:[1.0,.80,.62],a:[.10,.115,.13],b:[.24,.29,.36],g:[1,.62,.34],f:380,d:[-.62,.40,.42]};
const oTeil=(m,x,y,z,r,at,weit,gross)=>{nhTeil(m,x,y,z,r,at,weit);NH.teile[NH.teile.length-1].gross=gross||12};
const oHM=(x,z)=>HM[(z|0)*W+(x|0)];
function gwBau(){
  const X=GW.x,Z=GW.z,y=GW.y,LAUB=new Set([LEAF,LEAF2,LEAF3,LEAF4]),STAMM=new Set([WOOD,BIRCH]);
  // Bäume im Umkreis verschwinden ganz, auch wenn die Krone über den Rand ragt
  const R=86,st=[];
  for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){const x=X+a,z=Z+b,h=oHM(x,z);if(STAMM.has(V[idx(x,h+2,z)])&&STAMM.has(V[idx(x,h+5,z)]))st.push([x,z,Math.hypot(a,b)<72])}
  for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){const r=Math.hypot(a,b);if(r>R)continue;const x=X+a,z=Z+b,h=oHM(x,z);
    let weg=r<62,n=1e9;if(!weg&&r<R)for(const s of st){const d=(s[0]-x)**2+(s[1]-z)**2;if(d<n){n=d;weg=s[2]&&d<150}}
    if(weg)for(let q=h;q<Math.min(H,h+52);q++){const i=idx(x,q,z);if(LAUB.has(V[i])||r<73&&STAMM.has(V[i]))V[i]=0}}
  // Sand und Asche laufen nach außen aus
  for(let a=-76;a<=76;a++)for(let b=-76;b<=76;b++){const r=Math.hypot(a,b);if(r<=35||r>76||hash(X+a,Z+b)<sstep(56,76,r))continue;
    const x=X+a,z=Z+b,i=idx(x,oHM(x,z)-1,z),m=V[i];if(m!==GRASS&&m!==HEATH&&m!==FIELD&&m!==DIRT)continue;const q=noise(x/9,z/9);V[i]=q>.66?ASH:hash(z,x)<.02?DGLASS:SAND}
  // Krater: geschmolzener Boden mit Sprüngen, der Rand steigt zum Gelände an
  const ze=(i,j)=>[(i+.15+.7*hash(i+31,j))*7,(j+.15+.7*hash(j+77,i))*7];
  for(let a=-37;a<=37;a++)for(let b=-35;b<=35;b++){
    const r=Math.hypot(a,b),x=X+a,z=Z+b;if(r>35)continue;
    const j=z*W+x,h=HM[j],v=Math.round(y+(h-y)*clamp((r-24)/11,0,1));let d1=1e9,d2=1e9;const I=Math.floor(x/7),J=Math.floor(z/7);
    for(let p=-1;p<2;p++)for(let q=-1;q<2;q++){const c=ze(I+p,J+q),d=Math.hypot(c[0]-x,c[1]-z);if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d}
    const riss=d2-d1<.95,glas=r<23+5*noise(x/5,z/5);
    box(x,Math.min(v,h)-2,z,x,v-1,z,glas?riss?ASH:DGLASS:hash(x,z)<.10?DGLASS:noise(x/8,z/8)>.5?ASH:SAND);
    box(x,v,z,x,Math.max(h+15,v+14),z,0);HM[j]=v;
  }
  // Wrack. Die tragenden Voxel stecken in den Wänden der Modelle
  for(const x of [1780,1792])box(x,y,759,x,y+3,787,STEEL);
  oTeil('gw_rumpf',1786.5,y,774,0,[1780,y+1,770],420,20);
  for(const x of [1792,1804])box(x,y,754,x,y+2,759,STEEL);box(1795,y,753,1801,y+2,753,DUNKEL);oTeil('gw_cockpit',1798.5,y,760.5,0,[1798,y+1,753],420,16);
  for(const [x,z] of [[1766,759],[1762,756],[1758,753]])box(x,y-1,z,x+2,y,z+2,ASH);oTeil('gw_fluegel',1769.5,y,762,2.5,null,420,32);
  box(1776,y+1,751,1777,y+4,753,DUNKEL);oTeil('gw_triebwerk',1777,y,752.8,-.5,[1776,y+3,752],300);
  {const h=oHM(1763,793);box(1762,h,792,1764,h+3,794,STEEL);oTeil('gw_leitwerk',1763.5,h-.3,793.5,.7,[1763,h+1,793],600,28)}
  oTeil('gw_sitz',1794.5,y,793,Math.PI-.35,null,160);oTeil('gw_koffer',1779.5,y,794.5,.4,null,160);oTeil('gw_koffer',1801.5,y,778,2.3,null,160);
  for(const [x,z] of [[1786,780],[1772,768],[1798,762]]){box(x-3,y+12,z,x-3,y+13,z,NEON);oTeil('gw_bake',x-2.5,y,z+.5,0,[x-3,y+13,z],420,20)}
  // Kristalle am Kraterrand, tote Bäume mit Glas an den Ästen dahinter
  for(let j=0;j<22;j++){const a=j*2.39996+.4,r=20+(j*5%13),x=Math.round(X+Math.cos(a)*r),z=Math.round(Z+Math.sin(a)*r);
    if(Math.abs(x-X)<11&&z>Z-18||Math.hypot(x-1772,z-768)<8||Math.hypot(x-1798,z-756)<12||Math.hypot(x-1777,z-753)<8||Math.hypot(x-1763,z-793)<9||Math.hypot(x-1794,z-793)<8)continue;
    const h=oHM(x,z);box(x,h,z,x,h+3,z,DGLASS);oTeil('gw_kristall'+(j%3?2:1),x+.5,h,z+.5,j*1.3,[x,h+1,z],340,16)}
  for(let j=0;j<20;j++){const a=j*2.39996+1.1,r=37+(j*7%33),x=Math.round(X+Math.cos(a)*r),z=Math.round(Z+Math.sin(a)*r),h=oHM(x,z);if(Math.hypot(x-1763,z-793)<10||V[idx(x,h+1,z)])continue;
    box(x,h,z,x,h+4,z,CHAR);oTeil('gw_baum'+(1+j%2),x+.5,h,z+.5,j*2.1,[x,h+2,z],420,20)}
}
function hlBau(y){
  box(1621,y,1084,1654,y+53,1116,0);
  // Vorfeld aus Beton, Rand ausgefranst, Plattform mit Warnkante
  for(let a=-34;a<=34;a++)for(let b=-34;b<=34;b++){const r=Math.hypot(a,b),x=HL.x+a,z=1100+b,i=idx(x,oHM(x,z)-1,z);if(r<34&&V[i]&&V[i]<=TERR&&hash(x,z)>sstep(24,34,r)*.95)V[i]=noise(x/6,z/6)>.62?GRAVEL:CONC}
  box(1621,y-2,1084,1654,y-1,1116,STEEL);
  for(let i=0;i<34;i++){const m=(i>>1)%2?GELB:DUNKEL;for(const z of [1084,1116])V[idx(1621+i,y-1,z)]=m;if(i<33)for(const x of [1621,1654])V[idx(x,y-1,1084+i)]=m}
  // Ringmaschine. Kern aus Voxeln, sichtbar ist das Modell
  for(let i=0;i<128;i++){const a=i*Math.PI/64,x=1637+Math.round(15*Math.cos(a)),h=y+21+Math.round(15*Math.sin(a));box(x-1,h-1,1095,x+1,h+1,1099,i%16===4?GLUT:RUSSB)}
  oTeil('hl_ring',1637.5,y,1097.5,'s',[1637,y+6,1097],1200,24);HL.ring=NH.teile[NH.teile.length-1];
  for(const x of [1625,1649]){
    box(x-1,y,1095,x+1,y+21,1099,CONC);box(x,y+2,1101,x,y+20,1101,NEONB);
    oTeil('hl_pfeiler',x+.5,y,1097.5,'s',[x,y+3,1097],1200,24);
  }
  for(const x of [1628,1645]){box(x,y,1087,x+3,y+4,1088,DUNKEL);oTeil('hl_trafo',x+2,y,1088,'n',[x+1,y+2,1088],420)}
  // Kühltürme und Rohrbrücke im Osten
  for(const [x,z] of [[1700,1060],[1735,1078]]){const h=oHM(x,z);rund(x,z,13,h,h+2,CONC,true);oTeil('hl_kuehlturm',x+.5,h,z+.5,x===1700?0:1,[x+13,h+1,z],1400,40)}
  for(const x of [1665,1681]){const h=oHM(x,1081);for(const q of [-6,6])box(x+q,h,1079,x+q,h+3,1079,STEEL);oTeil('hl_rohre',x+.5,h,1081.5,0,null,500,14)}
  oTeil('hl_bogen',1653.5,y,1081.5,Math.PI,null,500);
  {const h=oHM(1676,1050);box(1674,h,1049,1677,h+4,1050,DUNKEL);oTeil('hl_trafo',1676,h,1050,'w',[1675,h+2,1050],420)}
}
/* Kai 9: Halle, Peilmast, die stumme Fähre, Küstenwache. Decks und Rümpfe sind innen Voxel, damit man darauf stehen kann */
function cfBau(){
  const y=WL+4;
  box(1067,y-4,1535,1116,y-1,1572,CONC);box(1068,y-1,1536,1121,y-1,1571,PLANK);
  for(const z of [1536,1571])box(1068,y,z,1114,y,z,DUNKEL);
  for(let i=0;i<4;i++){const x=1073.87+i*11.75;oTeil('cf_kante',x,y,1536.5,'n',[x|0,y,1536],320);oTeil('cf_kante',x,y,1571.5,'s',[x|0,y,1571],320)}
  for(const x of [1069,1091])for(const z of [1538,1559])box(x,y,z,x+1,y+11,z+1,STEEL);
  box(1068,y+12,1537,1094,y+12,1562,DUNKEL);oTeil('cf_halle',1081.5,y,1550,0,[1080,y+12,1550],700,22);
  tafel(1081.5,y+12.6,1563.36,'s',19,1.5,'COSTA FERRUM   /   KAI 9',{bg:'#2a1410',fg:vsFarb[1],weit:140,px:64,e:.9,at:idx(1080,y+12,1562)});
  box(1073,y,1541,1089,y+7,1542,DUNKEL);oTeil('cf_funkwand',1081.5,y,1542,'s',[1081,y+4,1541],220);
  box(1100,y,1540,1101,y+25,1541,DUNKEL);for(let j=0;j<3;j++)box(1100,y+3+j,1542,1101,y+3+j,1542,NEON);
  oTeil('cf_mast',1101,y,1541,0,[1100,y+2,1540],1000,36);
  // Geschütz, Container, Pumpe, Laternen
  box(1073,y,1565,1077,y+3,1569,DUNKEL);oTeil('cf_geschuetz',1075.5,y,1567.5,'w',[1075,y+2,1567],420,16);
  for(const [n,x,h] of [[1,1088.5,0],[2,1089.3,5],[2,1103.5,0]]){box(Math.round(x)-5,y+h,1566,Math.round(x)+4,y+h+4,1569,DUNKEL);oTeil('cf_container'+n,x,y+h+.03,1568,'n',[Math.round(x),y+h+2,1567],420)}
  box(1111,y,1539,1112,y+4,1539,DUNKEL);oTeil('cf_pumpe',1112,y,1539.5,'s',[1111,y+2,1539],200);
  for(const [x,z,r] of [[1112,1569,0],[1112,1537,'s'],[1068,1563,-Math.PI/2]]){box(x,y,z,x,y+3,z,DUNKEL);oTeil('cf_laterne',x+.5,y,z+.5,r,[x,y+2,z],300)}
  for(const [x,z] of [[1068.7,1540],[1068.7,1551],[1068.7,1558]])oTeil('cf_poller',x,y,z,0,null,140);
  // Fähre mit Steg, Deck liegt eine Stufe tiefer als der Kai
  box(1057,WL-1,1523,1061,WL+2,1525,DUNKEL);box(1056,WL-1,1526,1062,WL+2,1554,DUNKEL);box(1057,WL+3,1526,1061,WL+9,1533,DUNKEL);
  box(1062,WL+2,1543,1067,WL+2,1546,PLANK);oTeil('cf_faehre',1059.5,WL,1538,0,[1059,WL+1,1540],700,24);
  box(1072,WL-1,1525,1092,WL+1,1528,DUNKEL);oTeil('cf_patrouille',1081,WL,1527,'w',[1082,WL,1527],500,18);
  for(const [x,z] of [[1036,1546],[1026,1524],[1034,1504]])oTeil('cf_boje',x,WL,z,0,null,500);
}
/* Schwebender Kern, Dampf, Funken und Klang */
function orteBild(){
  postenBild();
  const d=HABE.vesper||{},t=performance.now()*.001;
  if(Math.hypot(1101-cx0,1541-cz0)<700&&V[idx(1100,46,1540)]&&nhSicht([1101,49,1541],8)){
    if(cfRelais()>0&&d.kurs!=='still')CF.dreh=(CF.dreh||0)+Math.min(.05,t-(CF.zt||t))*.9;CF.zt=t;
    CF.b=riTeil(CF.b,'cf_radar',[1101,49.2,1541],qy(CF.dreh||0),1)}
  {const m=d.kern?'hl_ringaus':MAGNET.an?'hl_ringblau':'hl_ring';if(HL.ring&&HL.ring.m!==m){HL.ring.m=m;HL.ring.b=null}}
  if(!d.kern&&Math.hypot(1637-cx0,1097-cz0)<900&&nhSicht([1637.5,52,1097.5],14)&&V[idx(1637,37,1097)])
    HL.b=riTeil(HL.b,'hl_kern',[1637.5,NEU.stahlwerk.h+21+.25*Math.sin(t*1.4),1097.5],qmul(qz(t*(d.kastor?.9:.25)),qy(t*.6)),1);
}
function orteStep(dt){
  const R=Math.random;
  if((HL.t-=dt)<0){HL.t=.22;const D=Math.hypot(pl.x-1700,pl.z-1060);
    if(D<430&&!GF.an)for(const [x,z] of [[1700,1060],[1735,1078]])if(V[idx(x+13,oHM(x+13,z)>0?NEU.stahlwerk.h+1:1,z)]&&R()<.7)puff(x+(R()-.5)*10,NEU.stahlwerk.h+48,z+(R()-.5)*10,2,9+R()*5,1,7,5,6,[.72,.70,.70],.17);
    if(HL.k>.4&&!HABE.vesper?.kern&&R()<.25){const s=R()<.5?1625:1649;if(V[idx(s,40,1101)])funken(s+.5,59,1098,3,9)}
    if(HL.k>.4)puff(1656+R()*2,NEU.stahlwerk.h+.5,1081,.5,3+R()*2,.4,1.4,1.8,2.6,[.6,.58,.56],.14)}
  if((GW.t-=dt)<0&&GW.k>.4){GW.t=.3;
    const a=R()*6.28,r=R()*30;puff(GW.x+Math.cos(a)*r,34+R()*3,GW.z+Math.sin(a)*r,5+R()*3,.3,1.5,2.4,2.2,3.4,[.60,.42,.27],.05);
    if(R()<.4)puff(1777,37,755,.6,3,.4,1.6,2.2,3.5,[.10,.09,.09],.22)}
  if((CF.t-=dt)<0&&CF.k>.4){CF.t=.45;const a=R()*6.28,r=18+R()*34;
    puff(CF.x+Math.cos(a)*r,WL+1.5,CF.z+Math.sin(a)*r,6,.2,1.6,2.8,3.4,4.2,[.46,.51,.55],.055);
    if(R()<.25)puff(1059.5,32,1533.4,.4,2.4,.3,1.1,1.8,3.2,[.16,.16,.17],.16)}
  if(CF.k>.3){klang('cfWind','l_wind',undefined,0,0,.16*CF.k,.55,{bus:TA});klang('cfDiesel','l_brumm',1059,22,1532,.22,.6,{bus:TA,ref:12})}
  if(GW.k>.3)klang('gwWind','l_wind',undefined,0,0,.34*GW.k,.72,{bus:TA});
}
