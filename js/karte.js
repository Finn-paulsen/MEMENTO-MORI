'use strict';
/* Die Karte vom Tal. Sie hängt in der Ausweiskontrolle des Westflügels, danach öffnet M sie. Das Spiel hält an, solange sie offen ist.
   HABE.talkarte = {z: 192 Zahlen mit je 32 Feldern zu 32 Voxeln, m: Marke [x,z] oder 0}. HABE.karte ist die Zugangskarte vom Seewerk. */
const KRT={an:false,reise:null,x:1024,z:1024,s:1,c:[0,0],zieh:null,zeile:-1,bild:null,g:null,daten:null,neb:null,nebN:-1,el:null,cv:null,t:0,frei:0,tasten:{},alt:0,filter:new Set(),importantOnly:false,selected:null,markers:[]};
const KRT_N=64,KRT_Z=96,KRT_F=32;
const KRT_KAT=[
 ['militaer','Militär','Militäranlagen und Verteidigungsstellungen'],
 ['aussenposten','Außenposten','Kontrollierte oder umkämpfte Außenstellen'],
 ['bunker','Bunker','Unterirdische Anlagen und Schutzräume'],
 ['forschung','Forschung','Labor-, Speicher- und Forschungsanlagen'],
 ['industrie','Industrie','Werke, Häfen und technische Anlagen'],
 ['siedlung','Städte & Siedlungen','Besiedelte und bewohnte Orte'],
 ['versorgung','Versorgung','Liefer-, Energie- und Versorgungseinrichtungen'],
 ['energie','Energie','Kraftwerke, Relais und Stromversorgung'],
 ['mission','Missionen','Aktuelle Missionsorte'],
 ['unbekannt','Unbekannt','Noch nicht vollständig erkundet']
];
const KRT_WICHTIG=new Set(['Kryoanlage 07','Sägewerk','Stadt','Seewerk','Eden Valley','Nordstellung','Kernkraftwerk','Thorns Villa','Schichtarchiv','Kranich','Insel 09','Neonhafen','Helios']);
const KRT_TYP={
 'Kryoanlage 07':['bunker','Unterirdische Kryo- und Sicherheitsanlage'],
 'Sägewerk':['industrie','Holzverarbeitung und Werkschutz'],
 'Steinbruch':['industrie','Rohstoffgewinnung und Steintransport'],
 'Funkturm':['versorgung','Funk-, Warn- und Relaisanlage'],
 'Stadt':['siedlung','Zentraler Siedlungsraum'],
 'Seewerk':['industrie','Energie-, Industrie- und Werftbetrieb'],
 'Eden Valley':['siedlung','Klinik, Markt und Gemeinde am Ufer'],
 'Wäscherei Süd':['industrie','Sortierung, Reinigung und Trocknung'],
 'Kühlinsel':['versorgung','Kühl- und Wassertechnik'],
 'Passwerk':['industrie','Maschinenhaus und Spannbrücke'],
 'Hörgrat':['forschung','Akustische Empfangsanlage'],
 'Rückguss':['industrie','Gleishof und Presshalle'],
 'Hohlstadt':['unbekannt','Versunkene Stadt mit unerkundeten Bereichen'],
 'Nordstellung':['militaer','Raketen- und Verteidigungsanlage'],
 'Bergbahn':['versorgung','Schienenverbindung und Bergstation'],
 'Kernkraftwerk':['energie','Kernkraftwerk und Kühlanlagen'],
 'Thorns Villa':['militaer','Villa, Galerie und Zugang zum Bunker'],
 'Wrack':['unbekannt','Rest eines Schiffs am Westkai'],
 'Archiv':['bunker','Schicht- und Erinnerungsarchiv'],
 'Altgrund':['siedlung','Versunkene Stadt und Glockenturm'],
 'Westdamm':['versorgung','Staudamm und Turbinenhalle'],
 'Kranich':['militaer','Flugzeugträger und Marineanlage'],
 'Insel 09':['militaer','Gefängnisinsel'],
 'Werftkai':['industrie','Güterbahn und Werftzugang'],
 'Schichtarchiv':['forschung','Archiv der Schicht und Verwaltung'],
 'Westwaage':['versorgung','Waage und Verkehrsverbindung'],
 'Salzschleuse':['industrie','See- und Schleusenanlage'],
 'Spindelgrund':['unbekannt','Abgelegener technischer Außenort'],
 'Wolkenbruch':['unbekannt','Küsten- und Berggebiet'],
 'Werft':['industrie','Schiffbau und Reparatur'],
 'Bahnhof':['versorgung','Güterbahnhof und Stellwerk'],
 'Flugfeld':['militaer','Flugfeld und Funkhaus'],
 'Flughafen Thorn':['militaer','Flughafen und Passagierbetrieb'],
 'Stahlwerk':['industrie','Hochofen, Guss und Umspannwerk'],
 'Freizeitpark':['siedlung','Freizeitpark und Anlagen'],
 'Neonhafen':['siedlung','Hafenviertel und Unterkünfte'],
 'Gläserne Wüste':['unbekannt','Verglaste Ruinen und Forschungsspuren'],
 'Helios':['forschung','Ringbeschleuniger und Energieanlage']
};
// Name, x, z, Handschrift. Die Notizen stehen von Anfang an auf dem Papier
const KRT_ORTE=[['Kryoanlage 07',KX,KZ,'hier wachst du auf'],['Sägewerk',540,640],['Steinbruch',770,420],['Funkturm',380,250],['Stadt',800,800],['Seewerk',742,930],['Eden Valley',310,740],
 ['Wäscherei Süd',345,1780],['Kühlinsel',975,1500],['Passwerk',1095,733],['Hörgrat',820,205],['Rückguss',1600,945],['Hohlstadt',1163,1084],['Nordstellung',1515,170],['Bergbahn',1120,535],['Kernkraftwerk',1710,1390],['Thorns Villa',1877,430],['Wrack',650,2360],['Archiv',243,615],['Altgrund',171,1451],['Westdamm',143,1580],['Kranich',915,2840],['Insel 09',240,2770],['Werftkai',1844,2420],['Schichtarchiv',1080,305],['Westwaage',773,1450],['Salzschleuse',900,2170,'zur See'],['Spindelgrund',520,2680],['Wolkenbruch',1210,2780],['Werft',1660,2370],['Bahnhof',1330,830],['Flugfeld',1560,470],['Flughafen Thorn',1500,1590],['Stahlwerk',1720,1180],['Freizeitpark',420,1480],['Neonhafen',1272,1500,'wer wohnt in 404?'],['Gläserne Wüste',1786,772,'sechs Sitze. zähl nach'],['Helios',1637,1100,'nicht anfassen, wenn es summt']];
const KRT_DETAILS={
 'Hohlstadt':['Verlassene Hochhäuser und U-Bahn',[1129,1060,'U 3 West'],[1198,1060,'U 3 Ost']],
 'Nordstellung':['Raketenbasis · Zugang im Nordhof',[1515,119,'Abstieg']],
 'Bergbahn':['Schichtarchiv – Passwerk',[1120,420,'Bergstation'],[1120,665,'Talstation']],
 'Kernkraftwerk':['Kühltürme und Maschinenhallen',[1640,1450,'Turbinen'],[1770,1450,'Reaktor']],
 'Thorns Villa':['Galerie mit Zugang zum Bunker',[1943,476,'Heliport']],
 'Wrack':['Boot am Westkai der Salzschleuse',[661,2455,'Rückfahrt']],
 'Altgrund':['Versunkene Stadt · Glockenturm',[141,1350,'Marktstraße']],
 'Westdamm':['Zur Parkstraße über die Dammkrone',[145,1635,'Turbinenhalle']],
 'Kranich':['Flugzeugträger · Schiff ab Werft',[928,2890,'Hangar'],[913,2984,'Rückfahrt']],
 'Insel 09':['Gefängnis · Schiff ab Werft',[181,2750,'Block A'],[299,2750,'Block B'],[240,2928,'Anleger']],
 'Werftkai':['Güterbahn über Stahlwerk zum Bahnhof'],
 'Wäscherei Süd':['Sortierhof und Wäschebrücke',[275,1735,'Waschstraße'],[415,1735,'Trocknung'],[407,1832,'Lesesaal']],
 'Kühlinsel':['Seetreppen an beiden Flanken',[975,1534,'Wartungssteg']],
 'Passwerk':['Maschinenhaus über der Passstraße',[1095,797,'Spannbrücke']],
 'Hörgrat':['Schalltrichter über dem Steinbruch',[836,232,'Horchfeld']],
 'Rückguss':['Gleishof und Presshalle',[1560,980,'Gleise'],[1628,977,'Pressen']]
};
const krtLeer=()=>({z:Array(KRT_N*KRT_Z/32).fill(0),m:0});
let KRT_VOR=krtLeer(); // merkt sich Wege, bevor die Karte gefunden ist
const krtD=()=>HABE.talkarte||KRT_VOR;
const krtKat=n=>KRT_TYP[n]?.[0]||'unbekannt';
const krtTyp=n=>KRT_KAT.find(k=>k[0]===krtKat(n))?.[1]||'Unbekannt';
const krtDescription=n=>KRT_TYP[n]?.[1]||KRT_DETAILS[n]?.[0]||'Noch nicht vollständig erkundet.';
const krtEntdeckt=n=>krtKennt(...KRT_ORTE.find(o=>o[0]===n)?.slice(1,3)||[0,0])?'Erkundet':'Unbekannt';
const krtWichtig=n=>KRT_WICHTIG.has(n);
const krtFilter=n=>(!KRT.importantOnly||krtWichtig(n))&&(KRT.filter.size===0||!KRT.filter.has(krtKat(n)));
const krtBit=(a,b)=>{const i=b*KRT_N+a;return krtD().z[i>>5]>>>(i&31)&1};
const krtKennt=(x,z)=>!!krtBit(clamp(x/KRT_F|0,0,KRT_N-1),clamp(z/KRT_F|0,0,KRT_Z-1));
function krtAuf(x,z,r){
  const d=krtD();let neu=false;
  for(let b=Math.max(0,(z-r)/KRT_F|0);b<=Math.min(KRT_Z-1,(z+r)/KRT_F|0);b++)for(let a=Math.max(0,(x-r)/KRT_F|0);a<=Math.min(KRT_N-1,(x+r)/KRT_F|0);a++){
    if(Math.hypot((a+.5)*KRT_F-x,(b+.5)*KRT_F-z)>r)continue;const i=b*KRT_N+a;if(!(d.z[i>>5]>>>(i&31)&1)){d.z[i>>5]=(d.z[i>>5]|1<<(i&31))>>>0;neu=true}}
  if(neu)KRT.nebN=-1;return neu}
function karteFund(still){
  if(HABE.talkarte)return;HABE.talkarte=KRT_VOR;KRT_VOR=krtLeer();krtAuf(KX,KZ,130);KRT.nebN=-1;KRT.zeile=0;
  merk('Karte vom Tal','Deine Handschrift. M öffnet sie, ein Klick setzt eine Marke. Was du gesehen hast, bleibt eingezeichnet.');
  if(!still)say('Eine gefaltete Karte vom Tal. Deine Handschrift. M öffnet sie.',6);merke()}
function karteStep(dt){
  if(KRT.pult)KRT.pult.weg=!!HABE.talkarte;
  if((KRT.t-=dt)>0)return krtZeilen(2);KRT.t=.5;
  if(KRYO.in||GF.an&&GF.drin||BENCH)return;
  const oben=pl.y>HM[clamp(pl.z|0,0,D-1)*W+clamp(pl.x|0,0,W-1)]-3;
  if(oben&&(HABE.wach||mission>0)){krtAuf(pl.x,pl.z,pl.y>90?190:110);if(!HABE.talkarte&&(KRT.frei+=.5)>6){karteFund(true);say('In deiner Jacke steckt eine gefaltete Karte vom Tal. Deine Handschrift. M öffnet sie.',6)}}
  const m=HABE.talkarte?.m;if(m&&Math.hypot(m[0]-pl.x,m[1]-pl.z)<14){HABE.talkarte.m=0;ton('papier',undefined,0,0,{v:.5});say('Marke erreicht.',2);merke()}
}
/* Papierbild des Geländes, ein Punkt je zwei Voxel, zeilenweise neben dem Spiel berechnet */
function krtZeilen(n){
  if(KRT.zeile<0||KRT.zeile>=D/2)return;
  if(!KRT.bild){KRT.bild=document.createElement('canvas');KRT.bild.width=W/2;KRT.bild.height=D/2;KRT.g=KRT.bild.getContext('2d');KRT.g.fillStyle='#d8c7a0';KRT.g.fillRect(0,0,W/2,D/2);KRT.daten=KRT.g.createImageData(W/2,1)}
  const o=KRT.daten.data,L=new Set([LEAF,LEAF2,LEAF3,LEAF4]),S=new Set([WOOD,BIRCH]);
  for(;n-->0&&KRT.zeile<D/2;KRT.zeile++){const z=KRT.zeile*2;
    for(let a=0;a<W/2;a++){const x=a*2,j=z*W+x,h=HM[j],hr=HM[x<W-2?j+2:j],hu=HM[z<D-2?j+2*W:j],k=hash(x,z)*9-4;let r,g,b;
      if(GM[j]){const ufer=!GM[x>7?j-8:j]||!GM[x<W-8?j+8:j]||!GM[z>7?j-8*W:j]||!GM[z<D-8?j+8*W:j];[r,g,b]=ufer?[112,138,140]:[150,172,170];if((z+(noise(x/14,z/40)*8|0))%14===0){r-=12;g-=10;b-=8}}
      else{const m=V[idx(x,Math.max(0,h-1),z)],l=clamp((h-hr)*7+(h-hu)*7,-34,34);[r,g,b]=[216,199,160];if(h>60){r-=8;g-=6;b+=6}
        if(m===ASPH||m===GRAVEL){r=164;g=138;b=106}
        let wald=false,haus=false;for(const q of[3,8,13]){const v=h+q<H?V[idx(x,h+q,z)]:0;if(!v)continue;if(L.has(v))wald=true;else if(!S.has(v))haus=true}
        if(haus){r=104;g=76;b=58}else if(wald){r=172;g=174;b=126;if((a+KRT.zeile*3)%7===0){r-=34;g-=30;b-=26}}
        r+=l;g+=l;b+=l;if(!haus&&((h/6|0)!==(hr/6|0)||(h/6|0)!==(hu/6|0))){r-=30;g-=34;b-=34}}
      const i=a*4;o[i]=r+k;o[i+1]=g+k;o[i+2]=b+k;o[i+3]=255}
    KRT.g.putImageData(KRT.daten,0,KRT.zeile)}
}
function krtNebel(){
  if(!KRT.neb){KRT.neb=document.createElement('canvas');KRT.neb.width=KRT_N+2;KRT.neb.height=KRT_Z+2}
  if(KRT.nebN>=0)return;KRT.nebN=1;const g=KRT.neb.getContext('2d'),d=g.createImageData(KRT_N+2,KRT_Z+2);
  for(let b=0;b<KRT_Z+2;b++)for(let a=0;a<KRT_N+2;a++){const i=(b*(KRT_N+2)+a)*4;d.data[i]=214;d.data[i+1]=197;d.data[i+2]=158;d.data[i+3]=krtBit(clamp(a-1,0,KRT_N-1),clamp(b-1,0,KRT_Z-1))?0:238}
  g.putImageData(d,0,0)}
/* Öffnen, Schließen, Bedienen */
const krtFrei=()=>running&&HABE.talkarte&&!DLG&&!KAM.an&&!KRYO.in&&!FOTO.an&&!REP.an&&!EN.film&&!PINF.an&&!FLIEG.an&&!fin;
function krtGrenzen(){const B=KRT.cv.width,Hh=KRT.cv.height,min=Math.min(B/W,Hh/D)*.94;KRT.s=clamp(KRT.s,min,2.4*B/1700);KRT.x=clamp(KRT.x,0,W);KRT.z=clamp(KRT.z,0,D)}
function karteAuf(reise){
  if(KRT.an||!krtFrei())return;
  if(!KRT.el){const e=KRT.el=document.createElement('div');e.id='talkarte';e.style.cssText='position:fixed;inset:0;z-index:20;background:#1b1712;cursor:none';KRT.cv=document.createElement('canvas');KRT.cv.style.cssText='width:100%;height:100%;display:block';e.append(KRT.cv);document.body.append(e)}
  if(!KRT.ui){
    KRT.ui=document.createElement('div');KRT.ui.id='talkarte-ui';KRT.ui.style.cssText='position:absolute;inset:0;pointer-events:none;font:600 14px Bahnschrift,sans-serif;color:#eadcb8';
    KRT.ui.innerHTML='<div id="krt-filter" style="position:absolute;left:24px;top:calc(8vw + 8px);width:250px;padding:14px 16px;background:#17130ff2;border:1px solid #66513b;pointer-events:auto"></div><div id="krt-info" style="position:absolute;right:24px;top:24px;width:min(360px,34vw);padding:16px 18px;background:#17130ff2;border-left:3px solid #e6ac55;pointer-events:auto;display:none"></div><div id="krt-actions" style="position:absolute;right:24px;bottom:64px;display:flex;flex-direction:column;width:170px;gap:4px;pointer-events:auto"><button type="button" data-krt="reset">Ansicht zurücksetzen</button><button type="button" data-krt="all">Alle</button><button type="button" data-krt="none">Keine</button><button type="button" data-krt="important">Wichtig</button></div>';
    KRT.zeiger=document.createElement('div');KRT.zeiger.style.cssText='position:absolute;left:-7px;top:-7px;width:10px;height:10px;border:2px solid #ffd79a;border-radius:50%;pointer-events:none;z-index:1';
    KRT.el.append(KRT.ui,KRT.zeiger);
    const filter=KRT.ui.querySelector('#krt-filter');
    filter.innerHTML='<b style="display:block;margin-bottom:10px;color:#ffd79a">KARTENFILTER</b>';
    for(const[k,t,d]of KRT_KAT){
      const b=document.createElement('button');b.type='button';b.dataset.cat=k;b.textContent=t;b.title=d;b.style.cssText='display:block;width:100%;margin:3px 0;text-align:left;padding:6px 8px;background:#2b241b;color:#eadcb8;border:1px solid #574431';b.onclick=e=>{e.stopPropagation();if(KRT.filter.has(k))KRT.filter.delete(k);else KRT.filter.add(k);b.style.background=KRT.filter.has(k)?'#8f2d1c':'#2b241b'};filter.append(b)
    }
    KRT.ui.querySelectorAll('[data-krt]').forEach(b=>b.style.cssText='margin:0;padding:6px 8px;font:inherit;text-align:left;background:#2b241b;color:#eadcb8;border:1px solid #574431');
    KRT.ui.querySelectorAll('[data-krt]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(b.dataset.krt==='reset'){KRT.x=W/2;KRT.z=D/2;KRT.s=0;krtGrenzen()}else if(b.dataset.krt==='all'){KRT.filter.clear();KRT.importantOnly=false}else if(b.dataset.krt==='none'){KRT.filter=new Set(KRT_KAT.map(k=>k[0]));KRT.importantOnly=false}else{KRT.filter.clear();KRT.importantOnly=true}filter.querySelectorAll('[data-cat]').forEach(x=>x.style.background=KRT.filter.has(x.dataset.cat)?'#8f2d1c':'#2b241b')});
  }
  KRT.ui.style.display='block';
  KRT.el.style.display='block';KRT.cv.width=innerWidth*(devicePixelRatio||1);KRT.cv.height=innerHeight*(devicePixelRatio||1);
  if(KRT.zeile<0)KRT.zeile=0;krtZeilen(D/2);
  KRT.an=true;KRT.reise=reise||null;KRT.x=W/2;KRT.z=D/2;KRT.s=0;KRT.c=[KRT.cv.width/2,KRT.cv.height/2];KRT.zieh=null;KRT.tasten={};
  if(reise){KRT.x=880;KRT.z=1150;KRT.s=0}krtGrenzen();
  for(const k in keys)keys[k]=false;mouse=false;ton('papier',undefined,0,0,{v:.8});karteMal()}
function karteZu(){if(!KRT.an)return;KRT.an=false;KRT.reise=null;KRT.el.style.display='none';ton('papier',undefined,0,0,{v:.5,r:1.2});merke();
  // Nach dem Schließen zeichnet sie sich im Hintergrund neu, damit Zerstörtes verschwindet
  if(performance.now()-KRT.alt>60000){KRT.alt=performance.now();KRT.zeile=0}}
const krtWelt=(px,py)=>[KRT.x+(px-KRT.cv.width/2)/KRT.s,KRT.z+(py-KRT.cv.height/2)/KRT.s],krtBildP=(x,z)=>[KRT.cv.width/2+(x-KRT.x)*KRT.s,KRT.cv.height/2+(z-KRT.z)*KRT.s];
function krtZoom(f){const a=krtWelt(...KRT.c);KRT.s*=f;krtGrenzen();const b=krtWelt(...KRT.c);KRT.x+=a[0]-b[0];KRT.z+=a[1]-b[1];krtGrenzen()}
function krtInfo(n,x,z){
  const e=KRT.ui?.querySelector('#krt-info');if(!e)return;
  KRT.selected={n,x,z};
  e.innerHTML=`<b style="display:block;font-size:20px;color:#ffd79a">${n}</b><div style="margin:8px 0;color:#cdb98c">${krtTyp(n)} · ${krtEntdeckt(n)}</div><p style="line-height:1.45">${krtDescription(n)}</p><div style="font-size:13px;color:#a99c87">X ${Math.round(x)} · Z ${Math.round(z)} · ${Math.round(Math.hypot(pl.x-x,pl.z-z)/4)} m entfernt</div><button type="button" id="krt-set" style="margin-top:12px">Als Navigationsziel setzen</button>`;
  e.style.display='block';
  e.querySelector('#krt-set').onclick=ev=>{ev.stopPropagation();krtMark(x,z,n);e.style.display='none'};
}
function krtMark(x,z,n){
  const d=krtD();d.m=[Math.round(x),Math.round(z)];
  d.markers=d.markers||[];d.markers=d.markers.filter(a=>a.n!==n);
  d.markers.push({n,x:Math.round(x),z:Math.round(z)});
  ton('klick',undefined,0,0,{v:.7});merke();
}
function krtOrtTreffer(p){
  let best=null,bd=24*KRT.cv.width/1700;
  for(const[n,x,z]of KRT_ORTE){
    if(!krtFilter(n)||!krtKennt(x,z))continue;
    const q=krtBildP(x,z),d=Math.hypot(q[0]-p[0],q[1]-p[1]);
    if(d<bd){bd=d;best=[n,x,z]}
  }
  return best
}
function krtKlick(){
  const p=krtWelt(...KRT.c),k=KRT.cv.width/1700;
  if(KRT.reise){const s=poStege().find(s=>{const q=krtBildP(s.x,s.z);return Math.hypot(q[0]-KRT.c[0],q[1]-KRT.c[1])<30*k});if(s)poReise(s);return}
  const hit=krtOrtTreffer(KRT.c);if(hit){krtInfo(...hit);return}
  const m=HABE.talkarte.m;if(m){const q=krtBildP(...m);if(Math.hypot(q[0]-KRT.c[0],q[1]-KRT.c[1])<20*k){HABE.talkarte.m=0;ton('klick',undefined,0,0,{v:.5});return}}
  if(p[0]>2&&p[1]>2&&p[0]<W-2&&p[1]<D-2){HABE.talkarte.m=p.map(Math.round);ton('klick',undefined,0,0,{v:.7})}}
// Im Spiel ist der Mauszeiger gefangen. Dann zählt der gezeichnete Zeiger, nicht das Ziel des Klicks
function krtUi(e){const k=devicePixelRatio||1,el=document.pointerLockElement||!e?document.elementFromPoint(KRT.c[0]/k,KRT.c[1]/k):e.target;return el?.closest?.('#krt-filter,#krt-info,#krt-actions')?el:null}
const krtHalt=e=>{e.stopImmediatePropagation();e.preventDefault()};
document.addEventListener('keydown',e=>{
  if(!KRT.an){if(e.code==='KeyM'&&!e.shiftKey&&!e.repeat&&!buchAn&&!ratSeite&&krtFrei()){krtHalt(e);karteAuf()}return}
  if(e.code==='F3'||e.code==='F11'||e.code==='F12')return;krtHalt(e);KRT.tasten[e.code]=true;if(e.repeat)return;
  if(e.code==='KeyM'||e.code==='Escape'){karteZu();if(e.shiftKey)ratBuch()}
  else if(e.code==='KeyN'&&!KRT.reise){karteZu();notizbuch()}
  else if(e.code==='Space'||e.code==='KeyE'){const u=krtUi();if(u)u.closest('button')?.click();else krtKlick()}
  else if(e.code==='KeyC'){KRT.x=pl.x;KRT.z=pl.z}
},true);
document.addEventListener('keyup',e=>{delete KRT.tasten[e.code]},true);
document.addEventListener('mousemove',e=>{if(!KRT.an)return;krtHalt(e);const k=devicePixelRatio||1,dx=e.movementX*k,dy=e.movementY*k;
  if(KRT.zieh){KRT.zieh+=Math.abs(dx)+Math.abs(dy);KRT.x-=dx/KRT.s;KRT.z-=dy/KRT.s;krtGrenzen();return}
  if(document.pointerLockElement!==cv){KRT.c=[e.clientX*k,e.clientY*k];return}
  const x=KRT.c[0]+dx,y=KRT.c[1]+dy;KRT.c=[clamp(x,0,KRT.cv.width),clamp(y,0,KRT.cv.height)];KRT.x+=(x-KRT.c[0])/KRT.s;KRT.z+=(y-KRT.c[1])/KRT.s;krtGrenzen()},true);
document.addEventListener('mousedown',e=>{if(!KRT.an)return;const u=krtUi(e);if(u){if(document.pointerLockElement){krtHalt(e);if(e.button===0)u.closest('button')?.click()}return}krtHalt(e);if(e.button===0)KRT.zieh=1;else if(e.button===2&&HABE.talkarte){const d=krtD(),p=krtWelt(...KRT.c),mark=d.markers?.find(a=>Math.hypot(a.x-p[0],a.z-p[1])<18/KRT.s);if(mark){d.markers=d.markers.filter(a=>a!==mark);if(d.m&&Math.hypot(d.m[0]-mark.x,d.m[1]-mark.z)<2)d.m=0;merke()}else d.m=0}},true);
document.addEventListener('mouseup',e=>{if(!KRT.an||e.button)return;krtHalt(e);const k=KRT.zieh;KRT.zieh=null;if(k&&k<9)krtKlick()},true);
document.addEventListener('wheel',e=>{if(!KRT.an)return;e.stopImmediatePropagation();krtZoom(e.deltaY<0?1.18:1/1.18)},{capture:true,passive:true});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&!Qs.has('test'))karteZu()},true);
/* Zeichnen, solange sie offen ist */
function karteMal(){
  if(!KRT.an)return;requestAnimationFrame(karteMal);
  // Über den Bedienfeldern läge der Zeiger der Karte verdeckt
  if(KRT.zeiger){const p=devicePixelRatio||1;KRT.zeiger.style.display=krtUi()?'block':'none';KRT.zeiger.style.transform=`translate(${KRT.c[0]/p}px,${KRT.c[1]/p}px)`}
  const T=KRT.tasten,v=14*KRT.cv.width/1700/KRT.s;if(T.KeyA)KRT.x-=v;if(T.KeyD)KRT.x+=v;if(T.KeyW)KRT.z-=v;if(T.KeyS)KRT.z+=v;krtGrenzen();
  const c=KRT.cv,g=c.getContext('2d'),B=c.width,h=c.height,k=B/1700,s=KRT.s,[x0,y0]=krtBildP(0,0),puls=.5+.5*Math.sin(performance.now()*.005);
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#1b1712';g.fillRect(0,0,B,h);
  g.save();g.shadowColor='#000c';g.shadowBlur=50*k;g.fillStyle='#cdb98c';g.fillRect(x0-26*k,y0-26*k,W*s+52*k,D*s+52*k);g.restore();
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(KRT.bild,x0,y0,W*s,D*s);
  krtNebel();{const f=KRT_F*s;g.save();g.beginPath();g.rect(x0,y0,W*s,D*s);g.clip();g.drawImage(KRT.neb,x0-f,y0-f,W*s+2*f,D*s+2*f);g.restore()}
  if(!KRT.reise){
    g.save();g.strokeStyle='#48392b';g.lineWidth=2*k;g.setLineDash([6*k,3*k]);
    for(const spur of GLEIS){
      let offen=false;g.beginPath();
      for(let i=0;i<spur.length;i+=4){
        const [x,,z]=spur[i];
        if(!krtKennt(x,z)){offen=false;continue}
        const p=krtBildP(x,z);if(offen)g.lineTo(...p);else g.moveTo(...p);offen=true
      }
      g.stroke()
    }
    g.restore()
  }
  // Falze
  for(let i=1;i<4;i++){for(const[a,b]of[[i/4,0],[0,i/4]]){const p=a?[x0+W*s*a,y0,3*k,D*s]:[x0,y0+D*s*b,W*s,3*k];g.fillStyle='#5b432020';g.fillRect(...p);g.fillStyle='#fff3';g.fillRect(p[0]+(a?3*k:0),p[1]+(a?0:3*k),a?1.5*k:p[2],a?p[3]:1.5*k)}}
  const hell=(t,x,y,f,col,r)=>{g.font=f;g.textAlign='center';g.lineJoin='round';g.lineWidth=(r||4)*k;g.strokeStyle='#e6d8b4e0';g.strokeText(t,x,y);g.fillStyle=col;g.fillText(t,x,y)};
  let tip=null;const nah=(p,r)=>Math.hypot(p[0]-KRT.c[0],p[1]-KRT.c[1])<r*k;
  const kompakt=s<.78*k,dist=(x,z)=>Math.round(Math.hypot(pl.x-x,pl.z-z)/4)+' m';
  const posten=poListe().filter(o=>o.notiz||krtKennt(o.x,o.z));
  if(!KRT.reise)for(const[n,x,z,notiz]of KRT_ORTE){if(!krtFilter(n))continue;const p=krtBildP(x,z),da=krtKennt(x,z);
    if(da&&nah(p,18))tip=[n,dist(x,z)+'   ·   X '+x+'   Z '+z,KRT_DETAILS[n]?.[0]||notiz];
    if(da&&s>1.3*k&&KRT_DETAILS[n])for(const [a,b,t] of KRT_DETAILS[n].slice(1)){
      if(!krtKennt(a,b))continue;
      const [u,v]=krtBildP(a,b);hell(t,u,v,`600 ${13*k}px Bahnschrift,sans-serif`,'#22595b')
    }
    if(da&&!(kompakt&&posten.some(o=>Math.hypot(o.x-x,o.z-z)*s<74*k))){g.fillStyle='#4a2f1c';g.beginPath();g.arc(...p,4.5*k,0,7);g.fill();hell(n.toUpperCase(),p[0],p[1]+(kompakt&&n==="Eden Valley"?23:-11)*k,`600 ${14*k}px Bahnschrift,sans-serif`,'#3a2415')}
    if(notiz&&(!kompakt||!da)){g.save();g.translate(p[0],p[1]+28*k);g.rotate(-.05);hell(notiz,0,0,`${15*k}px "Segoe Print","Ink Free",cursive`,'#8f2d1c',3);if(!da){g.strokeStyle='#8f2d1c';g.lineWidth=2*k;g.beginPath();g.ellipse(0,-28*k,15*k,11*k,.3,.2,6.2);g.stroke()}g.restore()}}
  if(!KRT.reise)for(const [n,x,z,typ] of WEGE_ORTE){
    if(!krtKennt(x,z))continue;
    const see=typ==='Boot'||typ==='Helikopter',p=krtBildP(x,z);
    if(kompakt&&!see)continue;
    g.fillStyle=see?'#12606b':'#6b4127';g.fillRect(p[0]-5*k,p[1]-5*k,10*k,10*k);
    if(s>1.3*k)hell(n,p[0],p[1]-10*k,`600 ${14*k}px Bahnschrift,sans-serif`,g.fillStyle);
    if(nah(p,16))tip=[n,typ+' · '+dist(x,z),'X '+x+'   Z '+z]
  }
  if(!KRT.reise)ECHO47.orte.forEach(({x,z},i)=>{
    const d=echo47Stand();if(i>d.n||(!d.n&&!krtKennt(x,z)))return;
    const p=krtBildP(x,z),an=i===Math.min(d.n,2)&&!d.wahl;
    g.fillStyle=an?'#066b73':'#574e42';g.beginPath();g.arc(...p,10*k,0,7);g.fill();
    g.fillStyle='#ffedc8';g.font=`bold ${15*k}px sans-serif`;g.textAlign='center';g.fillText('E',p[0],p[1]+5*k);
    if(nah(p,18))tip=['Echo 0'+(i+1)+' · '+ECHO47.titel[i],echo47Weg(i),an?(d.n===3?'Fach 47 öffnen':'Schichtkarte lesen'):'Wiederholen']
  });
  // Außenposten
  if(!KRT.reise)for(const o of posten){const p=krtBildP(o.x,o.z);
    const col={feind:'#a5281b',dein:'#1c6f73',ruine:'#77705f'}[o.stand];g.fillStyle='#eadcb8';g.strokeStyle=col;g.lineWidth=3.5*k;g.beginPath();g.arc(...p,14*k,0,7);g.fill();g.stroke();g.fillStyle=col;
    if(o.stand==='ruine'){g.beginPath();g.moveTo(p[0]-6*k,p[1]-6*k);g.lineTo(p[0]+6*k,p[1]+6*k);g.moveTo(p[0]+6*k,p[1]-6*k);g.lineTo(p[0]-6*k,p[1]+6*k);g.stroke()}
    else{g.fillRect(p[0]-5*k,p[1]-8*k,2*k,16*k);g.beginPath();g.moveTo(p[0]-3*k,p[1]-8*k);g.lineTo(p[0]+8*k,p[1]-4*k);g.lineTo(p[0]-3*k,p[1]);g.fill()}
    hell(o.name.toUpperCase(),p[0],p[1]+(o.notiz?-21:29)*k,`600 ${14*k}px Bahnschrift,sans-serif`,col);if(!kompakt&&o.notiz&&o.stand==='feind')hell(o.notiz,p[0],p[1]+33*k,`${15*k}px "Segoe Print","Ink Free",cursive`,'#8f2d1c',3);
    if(nah(p,20))tip=[o.name+' · '+dist(o.x,o.z),...o.zeilen]}
  if(poStand()==='dein')for(const q of poStege()){const p=krtBildP(q.x,q.z),an=KRT.reise&&!q.zu;g.fillStyle=an?'#1c6f73':'#50605f';g.beginPath();g.arc(p[0],p[1],(an?9+3*puls:7)*k,0,7);g.fill();g.fillStyle='#eadcb8';g.font=`700 ${11*k}px Bahnschrift,sans-serif`;g.textAlign='center';g.fillText('F',p[0],p[1]+4*k);if(nah(p,24))tip=['Fähre · '+q.name,q.zu||(KRT.reise?q.hier?'Hier bist du.':'Klick · Ivo setzt dich über.':'An der Glocke rufst du Ivo.')]}
  for(const e of poRadar()){const p=krtBildP(e.x,e.z);g.fillStyle=e.alert>0?'#ff3a1c':'#a5281b';g.beginPath();g.arc(...p,3.6*k,0,7);g.fill()}
  // Auftrag, Marke, Spieler
  const z=ozMarke(),q=z===undefined?GOAL[mission].at():z;
  if(q){const p=krtBildP(q.x,q.z),r=(9+3*puls)*k;g.fillStyle='#e08a1e';g.strokeStyle='#4a2508';g.lineWidth=2*k;g.beginPath();g.moveTo(p[0],p[1]-r);g.lineTo(p[0]+r,p[1]);g.lineTo(p[0],p[1]+r);g.lineTo(p[0]-r,p[1]);g.closePath();g.fill();g.stroke();if(nah(p,18))tip=[OZ.jetzt?.t||GOAL[mission].t,OZ.jetzt?.s||GOAL[mission].s]}
  const m=HABE.talkarte?.m;if(m){const p=krtBildP(...m);g.fillStyle='#1f5fa8';g.strokeStyle='#eaf2ff';g.lineWidth=2*k;g.beginPath();g.moveTo(...p);g.bezierCurveTo(p[0]-13*k,p[1]-16*k,p[0]-9*k,p[1]-30*k,p[0],p[1]-30*k);g.bezierCurveTo(p[0]+9*k,p[1]-30*k,p[0]+13*k,p[1]-16*k,...p);g.fill();g.stroke();if(nah([p[0],p[1]-14*k],18))tip=['Deine Marke',Math.round(Math.hypot(m[0]-pl.x,m[1]-pl.z)/4)+' m · Klick entfernt sie']}
  for(const mark of HABE.talkarte?.markers||[])if(krtFilter(mark.n)){const p=krtBildP(mark.x,mark.z);g.fillStyle='#1f5fa8';g.strokeStyle='#eaf2ff';g.lineWidth=2*k;g.beginPath();g.arc(...p,7*k,0,7);g.fill();g.stroke();if(nah(p,16))tip=[mark.n||'Eigener Wegpunkt',Math.round(Math.hypot(mark.x-pl.x,mark.z-pl.z)/4)+' m · Rechtsklick entfernt']}
  {const p=krtBildP(pl.x,pl.z);g.save();g.translate(...p);g.rotate(-pl.yaw);g.fillStyle='#10212b';g.strokeStyle='#f4ead0';g.lineWidth=2.5*k;g.beginPath();g.moveTo(0,-14*k);g.lineTo(9*k,10*k);g.lineTo(0,5*k);g.lineTo(-9*k,10*k);g.closePath();g.stroke();g.fill();g.restore()}
  // Rand, Legende, Zeiger
  const gr=g.createRadialGradient(B/2,h/2,h*.45,B/2,h/2,B*.68);gr.addColorStop(0,'#0000');gr.addColorStop(1,'#0b0704b8');g.fillStyle=gr;g.fillRect(0,0,B,h);
  g.textAlign='left';g.fillStyle='#14100ce8';g.fillRect(0,h-46*k,B,46*k);g.fillStyle='#e9d9b4';g.font=`${15*k}px Bahnschrift,sans-serif`;
  g.fillText(KRT.reise?'Fähre · Ziel anklicken      M  bleiben':'M  schließen      Klick  Marke setzen      Rechtsklick  Marke weg      Mausrad  Zoom      Ziehen oder W A S D  verschieben      C  zu dir      N  Notizbuch      Umschalt + M  Fraktionen',28*k,h-17*k);
  if(!KRT.reise){
    const len=[100,50,25,10].find(m=>4*m*s<=180*k)||10;
    g.save();g.scale(k,k);g.fillStyle='#19160ff2';g.fillRect(22,22,295,113);
    g.font='600 18px Bahnschrift,sans-serif';g.fillStyle='#ffd79a';
    g.fillText('TALÜBERSICHT',38,49);
    g.font='16px Bahnschrift,sans-serif';g.fillStyle='#eadcb8';
    g.fillText('C   Standort                  ↑ N',38,75);
    const l=4*len*s/k;
    g.fillRect(38,109,l,2);for(const x of [38,38+l])g.fillRect(x,103,2,10);
    g.fillText(len+' m',50+l,114);g.restore()
  }
  if(tip){g.font=`600 ${16*k}px Bahnschrift,sans-serif`;const z=tip.filter(Boolean),b=Math.max(...z.map((t,i)=>{g.font=`${i?'':'600 '}${(i?14:17)*k}px Bahnschrift,sans-serif`;return g.measureText(t).width}))+28*k,hh=(z.length*21+18)*k,X=Math.min(KRT.c[0]+20*k,B-b-10*k),Y=Math.min(KRT.c[1]+18*k,h-hh-56*k);g.fillStyle='#17120cf0';g.fillRect(X,Y,b,hh);g.fillStyle='#e6ac55';g.fillRect(X,Y,3*k,hh);
    z.forEach((t,i)=>{g.font=`${i?'':'600 '}${(i?14:17)*k}px Bahnschrift,sans-serif`;g.fillStyle=i?'#d9ccb0':'#ffd79a';g.fillText(t,X+15*k,Y+(25+i*21)*k)})}
  g.strokeStyle='#1c120a';g.lineWidth=4*k;const K=(l)=>{g.beginPath();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){g.moveTo(KRT.c[0]+a*5*k,KRT.c[1]+b*5*k);g.lineTo(KRT.c[0]+a*14*k,KRT.c[1]+b*14*k)}g.stroke()};K();g.strokeStyle='#fff4d6';g.lineWidth=2*k;K();
}
/* Blaue Wegmarke im Bild */
function karteHud(){
  const m=HABE.talkarte?.m;let e=KRT.hud;
  if(!e){if(!m)return;e=KRT.hud=$('#mark').cloneNode(true);e.id='mark2';e.style.color='#8cc4ff';e.style.filter='hue-rotate(180deg)';$('#mark').after(e)}
  const VP=krVP||window_VP();if(!m||KAM.an){e.style.display='none';return}
  const X=m[0]+.5,Z=m[1]+.5,Y=(HM[m[1]*W+m[0]]||20)+9,w=VP[3]*X+VP[7]*Y+VP[11]*Z+VP[15];if(w<=0){e.style.display='none';return}
  const x=VP[0]*X+VP[4]*Y+VP[8]*Z+VP[12],y=VP[1]*X+VP[5]*Y+VP[9]*Z+VP[13];
  e.style.cssText=$('#mark').style.cssText;Object.assign(e.style,{display:'block',color:'#8cc4ff',filter:'hue-rotate(180deg)',left:clamp((x/w*.5+.5)*100,4,96)+'%',top:clamp((.5-y/w*.5)*100,8,88)+'%'});e.firstElementChild.textContent=Math.round(Math.hypot(pl.x-X,pl.z-Z)/4)+' m'}
