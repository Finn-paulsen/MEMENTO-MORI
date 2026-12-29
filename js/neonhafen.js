'use strict';
/* Neonhafen: Ausbau der Gasse, Einrichtung aus Blender (blender/neon.py), Ortslicht, Dunst und Nässe.
   Dazu die Zielanzeige: Es steht immer nur ein Auftrag auf dem Bildschirm, der alte oder der am Ort. */
const NH={x:1274,z:1507,y:22,r0:95,r1:210,mood:'neon',dunst:[.085,.06,.12,.0042],hof:.13,nass:0,teile:[],pulte:[],k:0,licht:new Float32Array(32),farbe:new Float32Array(24),n:0,t:0};
const nhModelle=()=>({...orteModelle(),nh_bar:NH_BAR_MESH,nh_klinik:NH_KLINIK_MESH,nh_z404:NH_Z404_MESH,nh_pfand:NH_PFAND_MESH,nh_zero:NH_ZERO_MESH,nh_klima:NH_KLIMA_MESH,nh_fenster1:NH_FENSTER1_MESH,nh_fenster2:NH_FENSTER2_MESH,nh_fenster3:NH_FENSTER3_MESH,
  nh_balkon:NH_BALKON_MESH,nh_rohre:NH_ROHRE_MESH,nh_markise:NH_MARKISE_MESH,nh_kabel:NH_KABEL_MESH,nh_automat:NH_AUTOMAT_MESH,nh_stand:NH_STAND_MESH,nh_muell:NH_MUELL_MESH,nh_tresen:NH_TRESEN_MESH,nh_tablet:NH_TABLET_MESH,nh_regal:NH_REGAL_MESH,
  nh_hocker:NH_HOCKER_MESH,nh_nische:NH_NISCHE_MESH,nh_spiegel:NH_SPIEGEL_MESH,nh_bett:NH_BETT_MESH,nh_esstisch:NH_ESSTISCH_MESH,nh_bilder:NH_BILDER_MESH,nh_lampe:NH_LAMPE_MESH,nh_liege:NH_LIEGE_MESH,nh_pult:NH_PULT_MESH,nh_schrank:NH_SCHRANK_MESH,
  nh_theke:NH_THEKE_MESH,nh_glaeser:NH_GLAESER_MESH,nh_konsole:NH_KONSOLE_MESH,
  vp_zero:VP_ZERO_MESH,vp_hirte:VP_HIRTE_MESH,vp_nela:VP_NELA_MESH,vp_lotse:VP_LOTSE_MESH,vp_lio:VP_LIO_MESH,vp_archivar:VP_ARCHIVAR_MESH});
/* ---- Aufstellen: Modell, Ort, Blickrichtung (n nach Norden, dorthin zeigt die Vorderseite im Modell). at: tragender Voxel, fällt er, fällt das Teil weg */
const NH_DREH={n:0,s:Math.PI,w:Math.PI/2,e:-Math.PI/2};
function nhTeil(m,x,y,z,r,at,weit=230){NH.teile.push({m:m.includes('_')?m:'nh_'+m,p:[x,y,z],q:qy(typeof r==='number'?r:NH_DREH[r]),at:at?idx(...at):-1,weit})}
function nhBau(){
  const y=NH.y,Z=[1487,1508];NH.teile.length=0;NH.pulte.length=0;
  box(1251,y,1486,1296,80,1528,0);box(1251,y-2,1486,1296,y-1,1528,DUNKEL);
  box(1268,y-1,1486,1279,y-1,1528,ASPH);
  for(const x of [1268,1279])box(x,y-1,1486,x,y-1,1528,CONC);
  box(1269,y-1,1507,1278,y-1,1507,STEEL);
  // Je zwei Läden links und rechts, darüber gestapelte Wohncontainer
  for(const a of [-1,1])for(let j=0;j<2;j++){
    const x=a<0?1252:1280,z=Z[j],oben=3+j+(a>0?1:0),w=a<0?x+15:x,wand=a<0?w+1:w;
    for(let n=0;n<oben;n++){
      const h=y+11*n,m=n?[RUSSB,BLUE2,ROST,STEEL][(n+j+(a>0?1:0))%4]:DUNKEL;
      box(x,h,z,x+15,h+10,z+16,m);box(x+1,h,z+1,x+14,h+9,z+15,0);
      if(n)box(x+1,h,z+1,x+14,h,z+15,STEEL);
      for(const k of [1,14])box(x+k,h,z+16,x+k,h+10,z+16,STEEL);
      box(x,h+10,z,x+15,h+10,z,STEEL);
      if(!n){box(w,h,z+5,w,h+8,z+11,0);continue}
      // Fenster: überwiegend warm, einzelne kalt oder rosa, manche dunkel
      for(let r=0;r<3;r++){
        const s=(n*5+r*3+j*7+(a>0?4:0))%11;if(s===2||s===7)continue;
        const f=s===4?2:s===9?3:1;nhTeil('fenster'+f,wand,h+2.6,z+3.5+r*5,a<0?'e':'w',[w,h+4,z+3+r*5]);
        if(f===1&&r===1)box(w,h+8,z+3+r*5,w,h+8,z+4+r*5,GLASS);
      }
      if(j&&(a>0||n>1))for(const r of [4,11]){const s=(n*3+r+(a>0?5:0))%7;if(s===1)continue;nhTeil('fenster'+(s===3?2:1),x+r+.5,h+2.6,z+17,'s',[x+r,h+4,z+16])}
    }
  }
  // Stege mit Geländer
  for(const z of [1492,1515]){
    box(1268,y+13,z,1279,y+13,z+4,STEEL);
    for(const k of [z,z+4]){box(1268,y+15,k,1279,y+15,k,DUNKEL);for(const x of [1268,1272,1276,1279])box(x,y+14,k,x,y+14,k,DUNKEL)}
  }
  box(1269,y+14,1519,1278,y+14,1519,DUNKEL);vsSchild(1274,y+14.6,1520.05,'NEONHAFEN',9);
  // Leuchtschriften quer zur Gasse, dahinter kleine Leuchtvoxel für das Streulicht
  nhTeil('z404',1268,y+10.5,1490.5,0,[1267,y+14,1490],420);nhTeil('bar',1268,y+10.5,1511.5,0,[1267,y+14,1511],420);
  nhTeil('pfand',1280,y+11,1499.5,Math.PI,[1280,y+14,1499],420);nhTeil('klinik',1280,y+11,1521,Math.PI,[1280,y+16,1521],420);
  nhTeil('zero',1268,y+9.2,1516.5,'e',[1267,y+10,1516],420);
  box(1267,y+12,1490,1267,y+15,1490,NEONB);box(1267,y+12,1511,1267,y+15,1511,NEON);box(1280,y+13,1499,1280,y+15,1499,GLASS);box(1280,y+14,1521,1280,y+19,1521,NEONG);
  box(1267,y+9,1514,1267,y+9,1518,NEON);
  nhTeil('markise',1280,y+8.3,1495.5,'w',[1280,y+9,1495]);
  // Fassade: Balkone, Klimageräte, Steigleitungen
  nhTeil('balkon',1268,y+22.2,1516.5,'e',[1267,y+22,1516]);nhTeil('balkon',1280,y+22.2,1495.5,'w',[1280,y+22,1495]);nhTeil('balkon',1280,y+33.2,1516.5,'w',[1280,y+33,1516]);nhTeil('balkon',1268,y+22.2,1495.5,'e',[1267,y+22,1495]);
  for(const [x,h,z,r] of [[1268,18.3,1503,'e'],[1268,11.4,1522.5,'e'],[1280,17,1490,'w'],[1280,25,1511,'w'],[1280,11.3,1489.4,'w'],[1268,28.5,1510,'e'],[1290,18.4,1525,'s']])nhTeil('klima',x,y+h,z,r);
  for(const [x,z,r,n] of [[1268,1488.6,'e',3],[1268,1521.4,'e',4],[1280,1502.5,'w',3],[1280,1510.2,'w',4],[1294,1525,'s',5]])for(let i=0;i<n;i++)nhTeil('rohre',x,y+11*i,z,r);
  for(const z of [1500,1506,1511.5,1523.5])nhTeil('kabel',1274,y+13+(z%3)*.4,z,0);
  // Gasse: Garküche als warmer Endpunkt, Automat und Müll in den Lücken
  nhTeil('stand',1274,y,1490,'s');box(1271,y,1490,1276,y+2,1490,WOOD);box(1273,y+10,1486,1274,y+10,1486,GLASS);
  box(1252,y,1505,1267,y+9,1505,BRICK);box(1280,y,1506,1295,y+9,1506,BRICK);
  nhTeil('automat',1269.6,y,1505.6,'e');box(1268,y,1505,1269,y+6,1505,BLUE2);
  nhTeil('muell',1281.6,y,1504.7,'w');nhTeil('muell',1270.2,y,1525,.7);
  // Vorplatz: nasser Asphalt statt Wiese, Südfassade mit Leben im Erdgeschoss
  for(let z=1529;z<1547;z++)for(let x=1251;x<1297;x++)if(V[idx(x,y-1,z)]&&V[idx(x,y-1,z)]<=TERR&&!V[idx(x,y,z)])V[idx(x,y-1,z)]=ASPH;
  nhTeil('zero',1259.7,y+5.6,1525,'s',[1259,y+7,1524],420);box(1257,y+7,1524,1262,y+7,1524,NEON);
  tafel(1257,y+2.9,1525.07,'s',3.6,4.2,(g,w,h)=>nhPlakat(g,w,h,0),{px:70,e:.32,weit:110});tafel(1262.6,y+2.9,1525.07,'s',3.6,4.2,(g,w,h)=>nhPlakat(g,w,h,1),{px:70,e:.32,weit:110});
  tafel(1288,y+4.4,1525.07,'s',8.4,5.4,(g,w,h)=>nhPlakat(g,w,h,2),{px:70,e:.85,weit:160});
  box(1286,y+4,1524,1289,y+4,1524,NEONG);nhTeil('markise',1288,y+8,1525,'s',[1288,y+9,1524]);
  nhTeil('automat',1294,y,1526.4,'s',[1294,y+3,1524]);
  nhRaeume(y);
}
// Plakate: 0 Konzert, 1 vermisstes Kind mit überklebtem Namen, 2 Klinikwerbung
function nhPlakat(g,w,h,i){
  const F=['#3a0f24','#cfc6ad','#062420'][i];g.fillStyle=F;g.fillRect(0,0,w,h);g.textAlign='center';const T=(t,y,s,c)=>{g.fillStyle=c;g.font=`600 ${s*h}px Bahnschrift,sans-serif`;g.fillText(t,w/2,y*h,w*.9)};
  if(i===0){g.strokeStyle='#ff5aa5';g.lineWidth=w*.05;g.beginPath();g.ellipse(w/2,h*.4,w*.24,h*.24,0,0,6.29);g.stroke();T('NULL UHR',.8,.13,'#ffd7e6');T('jede Nacht dieselbe',.92,.07,'#e895b6')}
  else if(i===1){T('VERMISST',.17,.14,'#7a1c14');g.fillStyle='#8d8674';g.fillRect(w*.25,h*.24,w*.5,h*.42);g.fillStyle='#3c382f';g.beginPath();g.arc(w/2,h*.4,h*.075,0,6.29);g.fill();g.fillRect(w*.38,h*.49,w*.24,h*.17);g.fillStyle='#17130f';g.fillRect(w*.12,h*.72,w*.76,h*.1);T('zuletzt gesehen: morgen',.93,.066,'#3c382f')}
  else{T('KLINIK NEURAL',.27,.17,'#7dffc4');T('Schmerz ist auch nur Besitz.',.5,.105,'#e2fff3');T('Wir nehmen ihn in Zahlung.',.65,.105,'#e2fff3');T('Erster Name kostenlos',.88,.08,'#3fbf8b')}}
function nhRaeume(y){
  const S=Math.PI,innen=70;
  /* Wohnung 404: drei Gedecke, ein Kinderbett, Bilder ohne das Kind */
  box(1252,y-1,1487,1267,y-1,1503,PLANK);box(1253,y,1488,1253,y+9,1502,CRATE);box(1253,y,1502,1266,y+9,1502,CRATE);box(1253,y,1488,1266,y+9,1488,CRATE);
  box(1254,y-1,1489,1258,y-1,1501,CARPET);
  for(let i=0;i<3;i++){
    const x=1255+i*5;box(x-1,y+1,1488,x+1,y+7,1488,DGLASS);
    nhTeil('spiegel',x+.5,y,1489,'s',[x,y+4,1488],innen);
    tafel(x+.5,y+4.4,1489.1,'s',2.93,6.1,(g,w,h)=>vsGlasbild(i,g,w,h),{px:64,neu:350,e:.57,weit:40});
    vsPult('spiegel'+i,'Spiegel '+(i+1),x,y,1488,()=>vsSpiegel(i)).zahlen=1;
    tafel(x+.5,y+9.15,1489.06,'s',3.2,.9,['VORHER','NACHHER','PREIS'][i],{bg:'#1a120c',fg:'#d9b777',weit:40,px:64,e:.35});
  }
  nhTeil('bett',1256.4,y,1501.7,0,[1256,y-1,1500],innen);box(1255,y,1495,1257,y,1500,WHITE);
  nhTeil('esstisch',1262.6,y,1498.2,0,[1262,y-1,1498],innen);box(1261,y,1498,1263,y+1,1498,NUSS);
  nhTeil('bilder',1254,y+1.6,1493.2,'e',[1253,y+5,1493],innen);nhTeil('lampe',1262.6,y+10,1498.2,0,[1262,y+10,1498],innen);
  box(1262,y+10,1498,1262,y+10,1498,GLASS);
  /* Nachtbar: Zero steht zwischen Tresen und Flaschenwand */
  box(1252,y-1,1508,1267,y-1,1524,NUSS);box(1253,y,1509,1253,y+9,1523,NUSS);box(1254,y,1509,1266,y+9,1509,NUSS);
  nhTeil('regal',1260,y,1510,S,[1260,y+4,1509],innen);
  nhTeil('tresen',1259.9,y,1514.5,S,null,innen);box(1255,y,1514,1264,y+3,1514,NUSS);box(1261,y+4,1514,1261,y+4,1514,DUNKEL);
  nhTeil('tablet',1261.5,y+4.3,1515.35,S,[1261,y+4,1514],innen);tafel(1261.5,y+5.22,1515.5,'s',1.9,1.12,'AUFTRAG 207\n6 Tickets\n7 Stimmen',{bg:'#04141b',fg:'#7ff1ff',px:150,e:.95,weit:30,at:idx(1261,y+4,1514)});vsPult('vertrag','Auftrag 207',1261,y,1514,vsStart,0).zahlen=1;
  for(const x of [1255.8,1258.4,1264.2])nhTeil('hocker',x,y,1517.1,0,null,innen);
  nhTeil('nische',1258.4,y,1523.9,0,[1258,y+3,1524],innen);box(1255,y,1522,1261,y,1523,DUNKEL);
  box(1256,y+10,1511,1262,y+10,1511,NEON);box(1258,y+10,1520,1259,y+10,1520,GLASS);
  /* Pfandhaus der Erben: Namen im Glas */
  box(1280,y-1,1487,1295,y-1,1503,WOOD);box(1281,y,1488,1294,y+9,1488,NUSS);box(1294,y,1488,1294,y+9,1502,NUSS);
  nhTeil('glaeser',1287.8,y,1489,S,[1287,y+4,1488],innen);nhTeil('theke',1287.5,y,1493.5,S,null,innen);box(1283,y,1493,1291,y+2,1493,NUSS);box(1287,y+3,1493,1287,y+3,1493,DUNKEL);
  {const c=vsPult('pfand','Pfandbüro',1287,y-.9,1493,vsPfand,1);c.z=1494.36}
  tafel(1287.5,y+9.35,1489.06,'s',9,1.1,'WIR BEWAHREN, WER DU WARST',{bg:'#160d08',fg:'#e3b767',weit:45,px:60,e:.5});
  box(1286,y+10,1497,1288,y+10,1497,GLASS);
  /* Klinik: weiß, kalt, eine Liege mit Ring */
  box(1280,y-1,1508,1295,y-1,1524,WHITE);box(1281,y,1509,1294,y+9,1509,WHITE);box(1294,y,1509,1294,y+9,1523,WHITE);box(1281,y,1523,1294,y+9,1523,WHITE);
  nhTeil('pult',1287.5,y,1510,S,[1287,y+4,1509],innen);box(1285,y,1510,1289,y+2,1510,WHITE);box(1287,y+3,1510,1287,y+3,1510,DUNKEL);
  {const c=vsPult('konto','Konto 404',1287,y-.7,1510,vsKonto,4);c.z=1511.5}
  tafel(1287.5,y+6.7,1510.36,'s',5.8,2.4,nhKontobild,{px:80,neu:500,e:.8,weit:45});
  nhTeil('liege',1289.6,y,1517.2,'w',null,innen);box(1288,y,1516,1290,y+1,1517,WHITE);
  nhTeil('schrank',1284.2,y,1523,0,[1284,y+5,1523],innen);nhTeil('schrank',1291,y,1523,0,[1291,y+5,1523],innen);
  box(1284,y+10,1516,1291,y+10,1516,NEONB);box(1287,y+10,1512,1288,y+10,1512,GLASS);
}
function nhKontobild(g,w,h){
  const d=HABE.vesper||{};g.fillStyle='#03110f';g.fillRect(0,0,w,h);g.fillStyle='#6dffb9';g.textAlign='center';
  g.font=`600 ${h*.17}px Consolas,monospace`;g.fillText(d.code?'KONTO 714':'KONTO GESPERRT',w/2,h*.28);
  g.font=`${h*.12}px Consolas,monospace`;g.fillStyle='#b9efe0';
  const z=d.kai?['Eigentum: ein Name','Versand: Kai 9, Costa Ferrum']:d.code?['Pfand: ein Name','Saldo: ein Kind']:['Schlüssel aus drei Spiegeln','Wohnung 404'];
  z.forEach((t,i)=>g.fillText(t,w/2,h*(.52+i*.19)));
  g.fillStyle='#3df09c';const t=performance.now()/500|0;for(let i=0;i<22;i++)g.fillRect(w*(.06+i*.04),h*.95,w*.028,-h*.09*(.3+((i*7+t*3)%5)/5))}
/* ---- Bedienpult anderer Orte: Konsole aus Blender statt Leuchtblock */
function nhKonsole(x,y,z,name,i){
  box(x,y,z,x,y+3,z,DUNKEL);NH.pulte.push({p:[x+.5,y,z+.5],q:qy(Math.PI),at:idx(x,y+3,z)});
  tafel(x+.5,y+4.75,z+1.5,'s',2.2,1.15,name,{bg:'#07131b',fg:vsFarb[i],weit:60,px:110,e:.8,at:idx(x,y+3,z)});
}
/* ---- Zeichnen */
function nhBild(){
  for(const a of NH.pulte){const d=Math.hypot(a.p[0]-cx0,a.p[2]-cz0);if(d<170&&V[a.at])a.b=riTeil(a.b,'nh_konsole',a.p,a.q,1)}
  for(const a of NH.teile){
    if(Math.hypot(a.p[0]-cx0,a.p[2]-cz0)>a.weit||a.at>=0&&!V[a.at]||!nhSicht(a.p,a.gross||9))continue;
    a.b=riTeil(a.b,a.m,a.p,a.q,1);a.b.ohne=a.weit<100||a.m==='nh_kabel'||a.m.startsWith('nh_fenster');
  }
}
/* ---- Licht: Ort, Reichweite, Farbe, Anteil am Dunst, tragender Voxel */
const NH_LICHT=[
 [1270.4,36.3,1511.5,26,[2.3,.32,1.1],1,[1267,36,1511]],[1270,33,1516.5,24,[2.1,.26,1.0],.8,[1267,32,1516]],[1270.4,36.3,1490.5,26,[.22,1.6,2.0],1,[1267,36,1490]],[1277.4,39.5,1521,30,[.3,1.9,1.05],1,[1280,38,1521]],
 [1277.6,37.5,1499.5,24,[2.0,1.4,.35],.8,[1280,36,1499]],[1274,29,1488.8,30,[2.4,1.3,.5],1,[1273,24,1490]],[1274,32.4,1506,24,[1.9,.85,.34],.8,null],[1260,42.5,1528,30,[.25,.75,1.1],.6,null],
 [1259.5,27.6,1513,17,[1.1,.3,.55],0,[1259,25,1514]],[1258.4,27.2,1520,15,[1.2,.72,.36],0,null],[1262.6,27.4,1498.2,19,[1.45,.92,.48],0,[1262,32,1498]],[1288,29,1515.5,20,[.62,1.05,1.0],0,null],[1287.6,28.5,1497,19,[1.15,.75,.5],0,null]];
// Drei Orte teilen sich Licht, Dunst und Stimmung: Neonhafen, Gläserne Wüste, Helios (js/orte-neu.js). Es wirkt immer nur der nächste
let NHO=NH;const nhOrte=()=>[NH,GW,HL,CF];
// Wo zwei Orte ineinander übergehen, blenden Lampen und Dunst an der Grenze aus. rein ist dort 0
let nhRein=1,nhDunstF=NH.dunst;
function nhSicht(p,r){for(let i=0;i<24;i+=4)if(planes[i]*p[0]+planes[i+1]*p[1]+planes[i+2]*p[2]+planes[i+3]<-r*Math.hypot(planes[i],planes[i+1],planes[i+2]))return false;return true}
const nhAn=l=>l[7]?l[7]():1;
function nhLampen(q){
  const o=NHO;if(o.k<.02||q>=8)return q;
  const L=[];for(const l of o.licht0)if(!l[6]||V[idx(...l[6])])L.push([Math.hypot(l[0]-cx0,l[1]-cy0,l[2]-cz0),l]);
  L.sort((a,b)=>a[0]-b[0]);const frei=8-q,grenze=L[frei]?L[frei][0]:1e9;
  for(const[d,l]of L.slice(0,frei)){const k=o.k*nhRein*nhAn(l)*clamp((grenze-d)/7,0,1);plA.set([l[0],l[1],l[2],l[3]],q*4);pcA.set(l[4].map(c=>c*k),q*3);q++}
  return q}
function nhDunst(P){
  const u=P.u,o=NHO;if(!u.uNh)return;let n=0;
  if(o.k>.02&&!GF.an)for(const l of o.licht0){if(!l[5]||n>7||l[6]&&!V[idx(...l[6])])continue;
    const t=performance.now()*.001,f=l[0]===1270.4&&l[2]===1511.5?(Math.sin(t*37)*Math.sin(t*1.7)>.93?.45:1):1;
    NH.licht.set([l[0],l[1],l[2],l[5]*f*nhAn(l)],n*4);NH.farbe.set(l[4],n*3);n++}
  gl.uniform4f(u.uNh,o.hof*nhRein,0,n?o.k:0,n);if(u.uNf)gl.uniform4f(u.uNf,...nhDunstF);if(n){gl.uniform4fv(u.uNp,NH.licht);gl.uniform3fv(u.uNc,NH.farbe)}
}
NH.licht0=NH_LICHT;
/* Stimmung am Ort. Der Übergang hängt am Abstand, die Tageszeit der Welt bleibt unberührt */
MOODS.neon={h:[.23,.13,.27],z:[.03,.04,.115],s:[.32,.30,.50],a:[.075,.065,.10],b:[.13,.14,.27],g:[.5,.28,.5],f:520,d:[.45,.55,.50]};
function nhStimmung(m){
  const aus=KRYO.in||GF.an||moodTo==='asche';NHO=NH;
  for(const o of nhOrte()){o.k=aus?0:1-sstep(o.r0,o.r1,Math.hypot(pl.x-o.x,pl.z-o.z));if(o.k>NHO.k)NHO=o}
  let S=0,z=0;for(const o of nhOrte()){S+=o.k;if(o!==NHO)z=Math.max(z,o.k)}nhRein=sstep(0,.3,NHO.k-z);
  if(S>0)nhDunstF=[0,1,2,3].map(i=>nhOrte().reduce((a,o)=>a+o.dunst[i]*o.k,0)/S);
  const K=NHO.k*(NHO.staerke||1);if(K<.004)return m;const o={},n={},M=nhOrte().filter(a=>a.k>0).map(a=>[MOODS[a.mood],a.k/S]);
  for(const k in m)if(k!=='d')n[k]=Array.isArray(m[k])?m[k].map((v,i)=>M.reduce((s,[a,w])=>s+a[k][i]*w,0)):M.reduce((s,[a,w])=>s+a[k]*w,0);
  for(const k in m)o[k]=k==='d'?m.d:Array.isArray(m[k])?m[k].map((v,i)=>v+(n[k][i]-v)*K):m[k]+(n[k]-m[k])*K;return o}
function nhStep(dt){
  orteStep(dt);
  if((NH.t-=dt)>0||NH.k<.5)return;NH.t=.16;
  const [x,z]=[[1271.5,1497],[1276.5,1509],[1272,1522],[1274,1490]][Math.random()*4|0];
  puff(x+Math.random(),z===1490?27:22.2,z,.4,2.6+Math.random()*2,.3,1.3,1.5,2.8,z===1490?[.62,.5,.42]:[.34,.30,.42],.10);
  klang('nhKueche','l_dampf',1274,27,1490,.12,1.3,{bus:TA,ref:14});
  if(Math.hypot(pl.x-1268,pl.z-1511)<30)klang('nhRoehre','l_brumm',1270,34,1511,.10,2.1,{bus:TA,ref:9});
}
/* ---- Eine Zielanzeige. OZ.folgt merkt sich, ob du gerade der Spur aus Vesper nachgehst */
const OZ={folgt:false,m:-1,jetzt:null,el:null,t:0};
const ozNah=(x,z,r)=>Math.hypot(pl.x-x,pl.z-z)<r;
// In den neuen Regionen schweigen die alten Funksprüche
function ozFremd(){if(KRYO.in||GF.an)return false;return edenHier()||vsOrt.some(([x,z],i)=>ozNah(x,z,i===4?60:130))}
function ozWahl(){
  if(KRYO.in||!HABE.wach&&mission===0||KAM.an)return null;
  const e=HABE.eden||{},d=HABE.vesper||{};
  if(ED.heat)return{t:'Fahndung · '+ED_STUFE[ED.heat],s:'Sichtkontakt lösen oder das Tal verlassen.',at:null};
  if(edenHier()&&!e.ende&&!(d.strom&&!d.ende)||e.flug&&!e.ende){const[n,x,z]=edenZiel(e);return{t:'Eden Valley',s:n,at:[x,z]}}
  if(d.ende||!d.start&&!ozNah(1270,1510,130)&&!(VS07.karte))return null;
  const[n,x,z,i]=vsZiel(d);
  if(OZ.m!==mission){OZ.m=mission;OZ.folgt=d.start&&ozFremd()}
  if(VS07.karte||ozFremd()&&!edenHier()||edenHier()&&i===5)OZ.folgt=true;
  else{const g=GOAL[mission].at();if(g&&ozNah(g.x,g.z,45))OZ.folgt=false}
  return OZ.folgt?{t:'Der siebte Passagier',s:n+'   ·   F8 Regionen',at:[x,z],y:i===0?25:i===4&&pl.y<24?14:i===5?25:0}:null}
function ozInit(){
  const g=$('#goal'),el=g.cloneNode(true);el.id='ziel2';el.hidden=true;
  el.style.cssText='position:absolute;left:32px;top:28px;max-width:420px;text-shadow:0 1px 3px #000,0 0 12px #000c';
  el.innerHTML='<b style="display:block;font-size:22px;font-weight:600;line-height:1.2"></b><span style="font-size:15px;opacity:.85"></span>';g.after(el);OZ.el=el}
function ozStep(dt){
  if(!OZ.el||(OZ.t-=dt)>0)return;OZ.t=.2;const o=OZ.jetzt=ozWahl();OZ.el.hidden=!o;$('#goal').style.visibility=o?'hidden':'';
  if(o){const[b,s]=OZ.el.children;if(b.textContent!==o.t)b.textContent=o.t;if(s.textContent!==o.s)s.textContent=o.s}}
// Wegmarke: undefined heißt alter Auftrag, null heißt keine
function ozMarke(){const o=OZ.jetzt;if(!o)return undefined;if(!o.at)return null;const[x,z]=o.at;return{x,y:o.y||(HM[(z|0)*W+(x|0)]||20)+3,z}}
