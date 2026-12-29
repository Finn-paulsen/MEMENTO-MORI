'use strict';
/* MEMENTO MORI - Prolog, der Bunker wacht auf.
   Fund in der Wartungsnische (Pistole, Taschenlampe, Ausweis), Sicherheitszustände, Durchsagen und die Wachdrohne 07-D.
   Merker in HABE: bv_platte (Wandplatte weg), bv_waffe/bv_lampe/bv_ausweis (Fund bei SABLE), bv_kuehl (Kühlventil offen),
   bv_frei (Protokoll 07 aufgehoben), bv_los ('schuss' | 'falle' | 'konsole', wie die Drohne ausgeschaltet wurde)
   Zustände: aus -> not -> alarm (kommt und geht) -> kontrolle -> evak */
const BW={d:null,luke:0,platte:0,rad:0,falle:0,wrack:null,q:[],pause:0,alarm:false,gesagt:{},start:false,extra:[]};
// Deckenluke im Vorraum, Mitte. Nische hinter der Nordwand. Pfosten der Entladeschleuse am Durchgang zum Saal
const BW_LX=KX-3.5,BW_LZ=KZ+.5,BW_NX=KX-8.5,BW_NZ=KZ-24.6,BW_PX=KX-12.1,BW_WAND=KX-14;
BV_RAUM.wartung=[-13,-27,-5,-17];BV_TUER.push([-11,-16,-7,-15]);
const bwHier=()=>mission===0&&!HABE.wach,bwLebt=()=>!!BW.d&&BW.d.hp>0&&BW.d.m!=='zu';
const bvStufe=()=>!HABE.kryo?'aus':HABE.wach?'frei':BW.alarm?'alarm':bvTorAuf()?'evak':HABE.bv_frei?'kontrolle':'not';
/* ------------------------------------------------------------- Taschenlampe */
const LAMPE={an:false,u:new Float32Array(4)};
// Richtung und Stärke für den Weltshader. Das Licht sitzt am Auge, deshalb braucht es keine Schatten
function lampeU(){const d=fwd(),u=LAMPE.u;u[0]=d[0];u[1]=d[1];u[2]=d[2];u[3]=LAMPE.an&&HABE.bv_lampe&&!KAM.an&&!drive&&!KRYO.in&&!FLIEG.an&&!MASCH.an?1:0;return u}
document.addEventListener('keydown',e=>{if(e.code!=='KeyL'||e.repeat||!running||BV.open||DLG||PINF.an||!HABE.bv_lampe||pl.wp===7&&LADG.length)return;LAMPE.an=!LAMPE.an;ton('klick',undefined,0,0,{v:.7,r:1.4})});
/* --------------------------------------------------------------- Durchsagen
   Eine nach der anderen, mit Pausen. dann läuft, sobald die Durchsage beginnt */
// Durchsagen der Anlage gehen vor, ELICs Bemerkungen warten
function bwSag(t,s=4.5,dann){const i=BW.q.findIndex(q=>q.el),q={t:'„'+t+'“',s,dann};if(i<0)BW.q.push(q);else BW.q.splice(i,0,q)}
function bwRuf(dt){if(!BW.q.length||funkT>0||DLG||(BW.pause-=dt)>0)return;const q=BW.q.shift();BW.pause=1.1;BW.jetztEl=!!q.el;if(q.el)ton('geraet',undefined,0,0,{v:.3,r:1.9});else ton('gong',KX+3,KY+9,KZ,{v:.35,r:.62,ref:60,str:0});funk(q.t,q.s);q.dann&&q.dann()}
/* -------------------------------------------------------------------- Bauen
   Läuft in bvAfterBauKryo, nachdem die Räume stehen. q ist die Panzerung der Halle */
function bwBau(q){const Y=KY;
  pult('knopf','bv_magazin','Waffenschrank',KX+16.9,Y+7.2,KZ-28.3,'w',{zahlen:1,schild:{},sperr:()=>HABE.bv_magazin?'Der Schrank ist leer.':'',f:pisFund}).at=idx(KX+19,Y+6,KZ-28);
  // Schacht über der Deckenluke
  box(KX-8,Y+11,KZ-5,KX,Y+14,KZ+5,CONC);box(KX-7,Y+11,KZ-4,KX-1,Y+13,KZ+4,0);pzMark(q,KX-7,Y+11,KZ-4,KX-1,Y+13,KZ+4,0);
  const an=(c,x,y,z)=>{c.at=idx(x,y,z);return c};
  an(pult('knopf','bv_platte','Lose Wandplatte',BW_NX,Y+3.4,KZ-13.8,'s',{zahlen:1,schild:{},sperr:()=>HABE.bv_platte?'Dahinter geht es in die Nische.':'',f:bwPlatte}),KX-12,Y+3,KZ-15);
  an(pult('knopf','bv_fund','Der Mann in Uniform',BW_NX,Y+3.1,KZ-24.2,'s',{zahlen:1,schild:{},sperr:()=>HABE.bv_waffe?'Er hat nichts mehr. Nur die Kapsel, die auf keinem Plan steht.':'',f:bwFund}),KX-8,Y+3,KZ-28);
  pult('knopf','bv_kuehl','Kühlventil',KX+1.7,Y+4.8,KZ+42.5,'e',{zahlen:1,schild:{},sperr:()=>HABE.kryo||HABE.bv_kuehl?'Offen. Kaltes Wasser läuft durch die Leitung.':HABE.bv_pumpe?'':'Das Rad dreht sich viel zu leicht. Hier kommt kein Wasser an. Die blaue Leitung führt nach hinten in den Pumpenraum.',f:()=>{HABE.bv_kuehl=true;BW.rad=.001;merke();ton('schlag_metall',KX+1,KY+5,KZ+42,{v:.5,r:.6});ton('zischen',KX+1,KY+5,KZ+42,{v:.8,r:.7,ref:25});say('Das Rad klemmt, dann gibt es nach. In der Wand rauscht Wasser.',4);setGoal()}}).at=idx(KX-1,Y+4,KZ+42);
  pult('hebel','bv_protokoll','Protokoll 07',KX+1.75,Y+5,KZ-33.78,'s',{kurz:'',c:[1,.18,.1],txt:v=>v?'aufgehoben':'aktiv',sperr:()=>!enSecu()?HABE.kryo?'Die Tafel ist dunkel. Der Stromkreis Sicherheit ist an der Lastverteilung abgeschaltet.':'Ohne Strom bleibt die Tafel dunkel.':HABE.bv_frei?'Aufgehoben. Das Tor gehorcht dir wieder.':'',f:bwFrei}).at=idx(KX+1,Y+5,KZ-35);
  pult('hebel','bv_falle','Entladeschleuse',KX-12.98,Y+4.8,KZ+10.5,'e',{kurz:'',c:[.35,.75,1],txt:v=>v?'geladen':'leer',sperr:()=>HABE.bv_sich==='falle'?'Tot. Ihre Sicherung steckt jetzt im Generator.':enSecu()?'':'Kein Strom. Die Spulen am Durchgang sind tot.',f:v=>{BW.falle=v?1:0;if(v){ton('energie',BW_PX,KY+5,KZ,{v:.8,r:1.5,ref:30});if(!BW.gesagt.falle){BW.gesagt.falle=1;say('Zwischen den Pfosten knistert es. Da sollte jetzt niemand durchgehen.',5)}}else ton('energie_aus',BW_PX,KY+5,KZ,{v:.6,ref:30})}});
  tafel(KX-12.98,Y+7,KZ+9.9,'e',3.9,1,'ENTLADESCHLEUSE\nDURCHGANG FREIHALTEN',{at:-1,bg:'#d7a11c',fg:'#14181a',weit:45,e:.5});
}
// Aus kryoStand: nach Laden oder Kapitelwechsel alles auf Anfang
function bwStand(){for(let i=foes.length-1;i>=0;i--)if(foes[i].typ==='wache07')foes.splice(i,1);
  Object.assign(BW,{d:null,luke:0,platte:HABE.bv_platte?1:0,rad:HABE.bv_kuehl||HABE.kryo?1:0,falle:0,wrack:null,q:[],pause:0,alarm:false,gesagt:{},start:false});Object.assign(PIS,{k:-1,mags:[],schlag:null,ziel:null});if(HABE.bv_waffe&&bwHier()){const m=HABE.bv_mun||[6,0];mg[3]=m[0];vor[3]=m[1]}setz('bv_falle',0);setz('bv_protokoll',HABE.bv_frei?1:0);LAMPE.an=false}
/* ------------------------------------------------------- Fund in der Nische */
function bwPlatte(){HABE.bv_platte=true;BW.platte=.001;merke();ton('schlag_metall',BW_NX,KY+4,KZ-14,{v:.9,r:.55,ref:30});setGoal()}
function bwFund(){Object.assign(HABE,{bv_waffe:true,bv_lampe:true,bv_ausweis:true});pl.has[3]=true;pl.wp=3;mg[3]=6;vor[3]=0;lade=0;LAMPE.an=true;merke();weap();setGoal();
  ton('leder',undefined,0,0,{v:.8});ton('laden_p',undefined,0,0,{v:.6});
  talk(['Eine alte Dienstpistole mit Dämpfer. Sechs Schuss, mehr hat er nicht dabei.',5],['V stößt zu, danach schlägst du mit der Waffe. Wer taumelt, steht offen.',5],['Seine Taschenlampe brennt noch. L schaltet sie an und aus.',5],['Auf dem Ausweis steht SABLE. Der Mann, der laut System nicht fehlt.',5]);
  merk('Kapsel 25','SABLE liegt in einer Kapsel, die auf keinem Plan steht. Auf der Rückseite seines Ausweises: „Falls 07-A aufwacht: Die Anlage lügt nicht. Sie lässt weg.“')}
/* ----------------------------------------------------- Notstrom als Wendepunkt */
function bwErwacht(){if(!bwHier()||BW.start)return;BW.start=true;const T=(t,f)=>spaeter(t,()=>{if(HABE.kryo&&bwHier())f()}),l=()=>ton('relais',undefined,0,0,{v:.7,r:.7});
  for(const[t,an]of[[.35,0],[.62,1],[.95,0],[1.75,1]])T(t,()=>{kryoLampen(!!an);l()});
  T(1.1,()=>{ton('grollen',undefined,0,0,{v:1.1,r:.7});ruck=Math.max(ruck,.4);for(let i=0;i<22;i++)puff(pl.x+(R()-.5)*22,KY+9,pl.z+(R()-.5)*22,0,-3-R()*3,0,.7,2,2.4,[.45,.45,.42],.3)});
  T(2.4,()=>{BW.pause=0;bwSag('NOTSTROMVERSORGUNG AKTIVIERT.',4);bwSag('SICHERHEITSPROTOKOLL 07 REAKTIVIERT.',4.5);bwSag('NICHT AUTORISIERTE BIOLOGISCHE EINHEIT ERKANNT.',5,()=>spaeter(3.4,()=>{if(enSecu())return bwLos();BW.gesagt.schlaf=1;bwSag('WACHEINHEIT 07-D OHNE STROM. STROMKREIS SICHERHEIT ERFORDERLICH.',5);setGoal()}))})}
function bwFrei(){HABE.bv_frei=true;enAlle();merke();kryoLampen(true);setGoal();ton('relais',undefined,0,0,{v:1});ton('energie',undefined,0,0,{v:.7,r:.8});BW.q=[];
  bwSag('PROTOKOLL 07 AUSGESETZT. TITAN-GATE FREIGEGEBEN.',5);if(!HABE.bv_los)bwSag('WACHEINHEIT 07-D VERWEIGERT DEN BEFEHL.',5,()=>{if(!BW.d)bwLos()});
  merk('Protokoll 07','Die Anlage sperrt das Tor nicht gegen Eindringlinge. Sie sperrt es gegen dich.')}
/* ------------------------------------------------------------ Wachdrohne 07-D
   m: raus (aus der Luke), streife, sucht (etwas gehört oder verloren), jagt, heim (zur Wartung gerufen), zu */
const BW_WEG=[[-5,0],[-30,0],[-70,0],[-45,0],[-5,0],[4,6.5],[10,0],[4,-6.5]];
function bwLos(){if(BW.d||HABE.bv_los||!HABE.kryo||!bwHier())return;BW.luke=Math.max(BW.luke,.001);ton('bunkertuer',BW_LX,KY+10,BW_LZ,{v:1.3,r:.72,ref:60,str:0});
  const e=neuerFoe('nacht',BW_LX,BW_LZ,0,{art:'drohne',typ:'wache07',hp:115,mut:1e9,modell:null,a:0,m:'raus',mt:0,wp:0,sus:0});Object.assign(e,{x:BW_LX,z:BW_LZ,y:KY+8.6,home:{x:BW_LX,z:BW_LZ,r:1},yaw:Math.PI/2,lk:[BW_LX,0,BW_LZ],teile:{sensor:0,antrieb:0,waffe:0}});BW.d=e;
  spaeter(2.2,()=>{if(BW.d===e){setGoal();if(!BW.gesagt.drohne){BW.gesagt.drohne=1;say('Da draußen fliegt etwas. In die Nebenräume passt es nicht.',5)}}})}
function bwDrohnenTreffer(e,d){
  if(e.typ!=='wache07'||!e.teile)return;
  // Nach 30, 60 und 80 Prozent der Lebenspunkte fällt je ein Teil aus
  const t=e.teile;
  if(t.sensor<1)t.sensor=Math.min(1,t.sensor+d/115/.3);
  else if(t.waffe<1)t.waffe=Math.min(1,t.waffe+d/115/.3);
  else t.antrieb=Math.min(1,t.antrieb+d/115/.2);
  if(t.sensor>=1&&!e.sensorGemeldet){e.sensorGemeldet=true;say('Der Sensor der Drohne flackert. Ihre Sicht wird schlechter.',3)}
  if(t.waffe>=1&&!e.waffeGemeldet){e.waffeGemeldet=true;say('Die Waffenhalterung der Drohne ist beschädigt.',3)}
  if(t.antrieb>=1&&!e.antriebGemeldet){e.antriebGemeldet=true;say('Die Drohne verliert Höhe. Der Antrieb ist beschädigt.',3)}
}
const bwSaal=x=>x<BW_WAND;
// Fliegt zum Punkt. Zwischen Saal und Vorraum führt der Weg durch die Mitte des Durchgangs
function bwFlug(e,x,z,v,dt){x=clamp(x,KWEST+12,KX+13);const s=bwSaal(x);z=clamp(z,KZ+.5-(s?2.4:9),KZ+.5+(s?2.4:9));
  if(s!==bwSaal(e.x)||Math.abs(e.x-BW_WAND)<4.5&&Math.abs(x-BW_WAND)>5){if(Math.abs(e.z-KZ-.5)>1.6&&!(Math.abs(e.x-BW_WAND)<4)){x=BW_WAND+(bwSaal(e.x)?-5:5)}z=KZ+.5}
  const dx=x-e.x,dz=z-e.z,L=Math.hypot(dx,dz)||1,k=1-Math.exp(-2.6*dt),w=Math.min(v,L*2.2);e.vx+=(dx/L*w-e.vx)*k;e.vz+=(dz/L*w-e.vz)*k;e.x+=e.vx*dt;e.z+=e.vz*dt;
  if(Math.abs(e.x-BW_WAND)<4)e.z=clamp(e.z,KZ-1.6,KZ+2.6);return L}
function bwDreh(e,zi,r,dt){e.yaw+=clamp(((zi-e.yaw+9.42478+62.8318)%6.28319)-3.14159,-r*dt,r*dt)}
function bwModus(e,m){if(e.m===m)return;const alt=e.m;e.m=m;e.mt=0;BW.alarm=m==='jagt'||m==='sucht'&&alt==='jagt';
  if(m==='jagt'){e.cool=.9;ton('hupe',e.x,e.y+4,e.z,{v:.7,r:1.5,ref:45});if(!BW.gesagt.alarm){BW.gesagt.alarm=1;bwSag('SICHERHEITSALARM. SUBJEKT 07-A, BLEIBEN SIE STEHEN.',4.5)}setGoal()}
  if(m==='streife'&&alt==='sucht'&&BW.gesagt.alarm&&!BW.gesagt.weg){BW.gesagt.weg=1;bwSag('KONTAKT VERLOREN. DIE SUCHE WIRD FORTGESETZT.',4.5)}}
// Sichtweite: im Dunkeln kurz, mit eingeschalteter Lampe weit
const bwWeite=()=>(LAMPE.u[3]>0?64:HABE.bv_licht?42:26)*elBlick();
function bwDrohne(e,dt){const dx=pl.x-e.x,dz=pl.z-e.z,l=Math.hypot(dx,dz),hoch=pl.eye-1-(e.y+3.8),unten=pl.y<KY+9;e.mt+=dt;e.a+=dt;e.cool-=dt;
  if((tick+3)%6===0){const L=Math.hypot(l,hoch)||1,c=(-Math.sin(e.yaw)*dx-Math.cos(e.yaw)*dz)/(l||1);
    const sensor=e.teile?.sensor>=1?.55:1;
    e.see=unten&&!KRYO.in&&L<(e.m==='jagt'?75:bwWeite())*sensor&&(c>(e.m==='jagt'?.1:.77)||L<6)&&!ray(e.x,e.y+3.8,e.z,dx/L,hoch/L,dz/L,L-1)&&!tkDampf(e.x,e.z,pl.x,pl.z);
    // Rennen und Schüsse hört sie auch von hinten
    if(e.m==='streife'&&unten&&(l<30&&Math.hypot(pl.vx,pl.vz)>24||e.alert>0)){e.alert=0;e.lk=[pl.x,0,pl.z];bwModus(e,'sucht');ton('geraet',e.x,e.y,e.z,{v:.8,r:1.2,ref:40})}}
  if(e.see){e.lk=[pl.x,0,pl.z];e.weg=0;e.sus+=dt*clamp(2.1-l/bwWeite()*1.5,.5,2);if((e.piep=(e.piep||0)-dt)<=0&&e.m!=='jagt'){e.piep=.42-Math.min(.3,e.sus*.3);ton('geraet',e.x,e.y+4,e.z,{v:.7,r:1.5+e.sus*.6,ref:40,min:.05})}}else{e.sus=Math.max(0,e.sus-dt*.4);e.weg=(e.weg||0)+dt}
  elHaelt(e);
  // Gestoßen oder getroffen: Sie wird zurückgeworfen und trudelt
  if(e.stoss>0){e.stoss-=dt;const w=bwSaal(e.x);e.vx*=Math.exp(-3.2*dt);e.vz*=Math.exp(-3.2*dt);let x=e.x+e.vx*dt;const frei=Math.abs(e.z-KZ-.5)<2.2;if(!frei)x=w?Math.min(x,BW_WAND-4):Math.max(x,BW_WAND+4);const s=bwSaal(x);e.x=clamp(x,KWEST+12,KX+13);e.z=clamp(e.z+e.vz*dt,KZ+.5-(s?2.4:9),KZ+.5+(s?2.4:9));if(Math.abs(e.x-BW_WAND)<4)e.z=clamp(e.z,KZ-1.6,KZ+2.6);e.yaw+=Math.sin(e.a*31)*dt*5;if(R()<dt*20)funken(e.x,e.y+3.8,e.z,1,14);if(e.m==='streife'||e.m==='sucht'){e.lk=[pl.x,0,pl.z];e.sus=1}bwSchleuse(e);return}
  const flug=(x,z,v)=>bwFlug(e,x,z,v,dt),nach=()=>Math.hypot(e.vx,e.vz)>1.5?Math.atan2(-e.vx,-e.vz):e.yaw;let hz=KY+1.75,s;
  if(e.m!=='jagt'&&e.m!=='heim'&&e.m!=='raus'&&e.sus>=1)bwModus(e,'jagt');
  switch(e.m){
  case'raus':{e.vx=e.vz=0;if(e.mt<1.6)hz=KY+8.6;bwDreh(e,Math.PI/2+Math.sin(e.mt*1.5)*1.4,2,dt);if(e.mt>4.2)bwModus(e,'streife');break}
  case'streife':{const p=BW_WEG[e.wp%BW_WEG.length];if(e.halt>0){e.halt-=dt;flug(e.x,e.z,1);bwDreh(e,e.hy+Math.sin((2.4-e.halt)*2.6)*1.25,2.4,dt)}else{if(flug(KX+p[0],KZ+.5+p[1],10)<2){e.wp++;e.halt=2.4;e.hy=e.yaw}bwDreh(e,nach(),2.2,dt)}break}
  case'sucht':{s=flug(e.lk[0],e.lk[2],13);if(s<9||Math.hypot(e.vx,e.vz)<1.5)bwDreh(e,Math.atan2(-(e.lk[0]-e.x),-(e.lk[2]-e.z))+Math.sin(e.mt*1.9)*1.1,2.4,dt);else bwDreh(e,nach(),3,dt);if(e.mt>8)bwModus(e,'streife');break}
  case'jagt':{const q=e.lk,D=Math.hypot(q[0]-e.x,q[2]-e.z),z=e.see&&D<15;if(z)flug(e.x+Math.cos(e.a*1.4)*5,e.z+Math.sin(e.a*1.4)*5,9);else flug(q[0],q[2],17);bwDreh(e,Math.atan2(-(q[0]-e.x),-(q[2]-e.z)),3.4,dt);
    if(e.see&&e.teile?.waffe>=1)e.cool=Math.max(e.cool,.8);
    if(e.see&&e.teile?.waffe<1&&e.cool<=0&&l<60){e.salve=(e.salve||0)+1;e.cool=e.salve%3?.17:1.7;const y=e.y+3.4,o=[e.x-Math.sin(e.yaw)*1.8,y,e.z-Math.cos(e.yaw)*1.8],hit=R()<clamp(.62-l/110-Math.hypot(pl.vx,pl.vz)*.008,.1,.55),b=[pl.x+(hit?0:(R()-.5)*7),pl.eye-1.2+(hit?0:R()*2-1),pl.z+(hit?0:(R()-.5)*7)];
      BLITZ.push({p:[o,b],t:.09,c:[1,.22,.1]});flash(...o,[2.6,.7,.4],26,.06);ton('energie',e.x,y,e.z,{v:.45,r:2.3,ref:40,min:.05});if(hit)hurt(8);else funken(...b,3,14)}
    if((e.weg||0)>2.6)bwModus(e,'sucht');break}
  case'heim':{s=flug(BW_LX,BW_LZ,12);bwDreh(e,nach(),2.4,dt);if(s<1.2){e.auf=(e.auf||0)+dt;hz=KY+9.4;if(e.auf>2.6){e.m='zu';e.hp=0;BW.alarm=false;BW.zu=true;ton('bunkertuer',BW_LX,KY+10,BW_LZ,{v:1.1,r:.8,ref:50,str:0});setGoal()}}break}}
  if(e.teile?.antrieb>=1){hz-=2.8+Math.sin(e.a*3.1)*.7;e.vx*=Math.exp(-.7*dt);e.vz*=Math.exp(-.7*dt)}
  e.y+=(hz+Math.sin(e.a*2.3)*.14-e.y)*(1-Math.exp(-1.7*dt));
  if(e.hp<60&&R()<dt*9)puff(e.x,e.y+4.4,e.z,(R()-.5)*2,3,(R()-.5)*2,.7,2.4,1.6,[.12,.12,.13],.4);
  if(l<110)klang('drohne07','l_wind',e.x,e.y+4,e.z,e.m==='jagt'?.8:.6,e.m==='jagt'?2.9:2.3,{ref:20});
  // Entladeschleuse
  bwSchleuse(e)}
function bwSchleuse(e){if(BW.falle&&e.m!=='heim'&&Math.abs(e.x-BW_PX)<1.5&&Math.abs(e.z-KZ-.5)<4){bwEntladen();BW.wie='falle';hurtFoe(e,999)}}
function bwEntladen(){BW.falle=0;setz('bv_falle',0);for(let i=0;i<5;i++){const y=KY+2+i*1.4;blitz([BW_PX,y,KZ-5.4],[BW_PX,y+R()-.5,KZ+6.4])}ton('energie',BW_PX,KY+5,KZ,{v:1.4,r:.9,ref:45});ton('explosion',BW_PX,KY+5,KZ,{v:.4,r:1.6,ref:30})}
// Aus drohneTot: keine Explosion, sie stürzt ab und bleibt liegen
function bwTot(e){const wie=BW.wie||'schuss';BW.wie=null;for(let i=0;i<12;i++)debris(e.x+(R()-.5)*2,e.y+3.8,e.z+(R()-.5)*2,(R()-.5)*20,R()*9,(R()-.5)*20,.2+R()*.35,i%3?DUNKEL:STEEL);funken(e.x,e.y+3.8,e.z,16,26);flash(e.x,e.y+4,e.z,[3,1.6,.8],34,.25);ton('bruch_metall',e.x,e.y,e.z,{v:1,r:1.2,ref:35});ton('energie_aus',e.x,e.y,e.z,{v:1,ref:35});
  BW.wrack={x:e.x,z:e.z,y:e.y+2,v:0,yaw:e.yaw,vx:e.vx*.4,vz:e.vz*.4,t:0};BW.alarm=false;HABE.bv_los=wie;merke();setGoal();BW.q=BW.q.filter(q=>q.dann);bwSag('WACHEINHEIT 07-D AUSGEFALLEN. DER VORFALL WIRD IHRER AKTE HINZUGEFÜGT.',5.5)}
// Abschalten am ASCENSION-Terminal, dafür braucht es SABLEs Ausweis
function bwRufen(){HABE.bv_los='konsole';merke();const e=BW.d;if(bwLebt()){bwModus(e,'heim');e.see=false;e.sus=0}BW.alarm=false;ton('relais',undefined,0,0,{v:.8});BW.q=BW.q.filter(q=>q.dann);bwSag('WARTUNG ANGEFORDERT DURCH: SABLE. … WILLKOMMEN ZURÜCK, SABLE.',6);setGoal()}
function bwKonsole(root){const w=root.querySelector('.wacht');if(!w)return;const da=HABE.kryo&&bwHier();w.style.display=da?'flex':'none';if(!da)return;const los=HABE.bv_los;
  w.innerHTML='<span>'+(los==='konsole'?'<b>Wacheinheit 07-D</b> in Wartung, angefordert durch SABLE.':los?'<b>Wacheinheit 07-D</b> antwortet nicht.':!BW.d?'<b>Wacheinheit 07-D</b> steht still.'+(HABE.bv_secu?'':' Der Stromkreis Sicherheit ist abgeschaltet.'):'<b>Wacheinheit 07-D</b> sucht im Saal und im Vorraum.'+(HABE.bv_ausweis?'':' Rückruf nur mit Ausweis der Sicherheit.'))+'</span>'+(!los&&HABE.bv_ausweis&&BW.d?'<button id="bw-ruf">Mit SABLEs Ausweis zur Wartung rufen</button>':'');
  const b=w.querySelector('#bw-ruf');if(b)b.onclick=()=>{bwRufen();bwKonsole(root)}}
/* ------------------------------------------------------------------- Ablauf */
function bwStep(dt){if(HABE.wach){if(BW.d){const i=foes.indexOf(BW.d);if(i>=0)foes.splice(i,1);BW.d=null}BW.alarm=false;BW.falle=0;return}
  bwRuf(dt);if(BW.luke>0)BW.luke=BW.zu?Math.max(.001,BW.luke-dt/1.6):Math.min(1,BW.luke+dt/1.5);if(BW.rad>0&&BW.rad<1)BW.rad=Math.min(1,BW.rad+dt/1.8);
  if(BW.platte>0&&BW.platte<1){const v=BW.platte;BW.platte=Math.min(1,v+dt*(.35+v*2.4));if(BW.platte===1){ton('schlag_metall',BW_NX,KY+1,KZ-10,{v:1.2,r:.5,ref:40});ruck=Math.max(ruck,.2);for(let i=0;i<14;i++)puff(BW_NX+(R()-.5)*6,KY+.4,KZ-14+R()*8,(R()-.5)*7,1+R(),(R()-.5)*7,.8,3,2,[.45,.45,.42],.35)}}
  const k=BW.wrack;if(k&&k.t<1){k.v-=42*dt;k.y+=k.v*dt;k.x+=k.vx*dt;k.z+=k.vz*dt;if(k.y<KY-.05){k.y=KY-.05;if(k.v<-8){k.v*=-.28;k.vx*=.5;k.vz*=.5;ton('schlag_metall',k.x,KY+1,k.z,{v:1,r:.7,ref:35})}else k.t=1}}
  if(KRYO.in||pl.y>KY+9||kryoFern(pl.x,pl.z)>45)return;
  if(BW.platte<.4)bvWeg(BW_NX-3.2,KZ-16.4,BW_NX+3.2,KZ-13.6);bvWeg(KX-13,KZ-28,KX-4,KZ-21.2);for(const s of[-1,1])bvWeg(BW_PX-.7,KZ+.5+s*6.6-.9,BW_PX+.7,KZ+.5+s*6.6+.9);
  if(BW.falle){klang('schleuse','l_bunker',BW_PX,KY+5,KZ,.6,2.6,{ref:18});if(R()<dt*7){const s=R()<.5?-1:1,y=KY+1.5+R()*6,z=KZ+.5+s*5.5;BLITZ.push({p:[[BW_PX,y,z],[BW_PX+(R()-.5),y+R()*1.4-.7,z-s*(1+R()*2)],[BW_PX+(R()-.5)*.6,y+R()-.5,z-s*(2.4+R()*3)]],t:.07})}
    if(Math.abs(pl.x-BW_PX)<1.3&&Math.abs(pl.z-KZ-.5)<5.6){bwEntladen();hurt(24);pl.vx=(pl.vx>0?-1:1)*22;say('Der Schlag geht durch bis in die Zähne. Die Spulen sind jetzt leer.',4)}}}
// Nach einem Tod: Der Bunker legt dich zurück vor deine Kapsel
function bwTotStelle(){if(!HABE.kryo||!bwHier())return false;pl.x=KWEST+13;pl.z=KZ+.5;pl.yaw=-Math.PI/2;const e=BW.d;if(bwLebt()&&e.m!=='heim'){Object.assign(e,{m:'streife',wp:5,halt:0,sus:0,see:false,alert:0,x:BW_LX,z:BW_LZ,vx:0,vz:0});BW.alarm=false}
  if(!BW.gesagt.tot){BW.gesagt.tot=1;bwSag('SUBJEKT 07-A WURDE AN SEINEN PLATZ ZURÜCKGEBRACHT.',5)}return true}
/* --------------------------------------------------------------------- Licht */
// Farbe und Helligkeit im Saal je nach Zustand, läuft in kryoStep
function bwSaallicht(l,t){const s=bvStufe(),set=(r,g,b)=>{l[4]=r;l[5]=g;l[6]=b};
  if(s==='aus'){const p=.25+.75*Math.max(0,Math.sin(t*3.2));set(.10+.13*p,.25+.03*p,.38+.03*p)}
  else if(s==='alarm'){const p=.5+.5*Math.sin(t*5.2);set(.35+.95*p,.10+.05*p,.10+.05*p)}
  else if(s==='evak'){const p=.5+.5*Math.sin(t*2.6);set(.85+.3*p,.62+.1*p,.36)}
  else if(s==='not'&&!HABE.bv_licht)set(.05,.07,.10);else if(s==='not')set(.44+.03*Math.sin(t*23)*Math.sin(t*7),.55,.66);else set(.75,.95,1.1)}
// Leuchtröhren: Feld i von Westen gezählt. Liefert Farbe und Helligkeit
const BW_ROT=[1,.12,.06],BW_GELB=[1,.62,.16];
function bwRoehre(i,licht){const s=bvStufe(),t=performance.now()*.001;if(s==='aus')return[licht,i%4===1?(Math.sin(t*37+i)*Math.sin(t*5.3)>.55?1.1:.12):.12];if(s==='alarm')return[BW_ROT,1+1.5*Math.max(0,Math.sin(t*5.2))];if(s==='evak')return i%2?[licht,1.7]:[BW_GELB,.9+1.4*Math.max(0,Math.sin(t*2.6-i*.7))];if(s==='not')return HABE.bv_licht?[licht,i%2?.14:2.1]:[BW_ROT,i%4?.06:.9];return[licht,2.3]}
// Zusätzliche Lichter neben dem nächsten festen Licht: Taschenlampe am Boden, Suchlicht der Drohne
function bwLicht(L){if(!bwHier()||cy0>KY+12||kryoFern(cx0,cz0)>50)return L;if(!HABE.bv_waffe){L.push([BW_NX-.6,KY+2.4,KZ-19.6,HABE.bv_platte?17:13,1.25,1.05,.76]);if(!HABE.bv_platte)L.push([BW_NX-1.9,KY+1.6,KZ-12.2,11,1.5+.12*Math.sin(performance.now()*.019),1.12,.66])}
  const e=BW.d;if(bwLebt()){const j=e.m==='jagt',d=Math.min(9,j?9:7);L.push([e.x-Math.sin(e.yaw)*d,KY+3,e.z-Math.cos(e.yaw)*d,20,j?2:1.15,j?.22:.36,j?.12:.2])}return L}
/* ---------------------------------------------------------------- Zeichnen */
function bwBild(){const Y=KY,t=performance.now()*.001,S1=kaltS;
  // Wartungsnische
  const f=S1(Math.min(1,BW.platte))*0+BW.platte;bvTeil('platte','platte',[BW_NX,Y+.02+f*.26,KZ-14],qmul(RIQ.s,qx(-f*1.555)));
  if(!HABE.bv_waffe&&BW.platte===0){const a=.9+.1*Math.sin(t*19);cube(BW_NX-1.95,Y+1.35,KZ-14.6,1.9,2.5,.05,QT,[1,.78,.45],1.25*a)}
  if(cx0<KX+2){BV.teil.k25=riTeil(BV.teil.k25,'kapsel',[BW_NX,Y,BW_NZ],RIQ.s,1.12);BV.teil.sable=riTeil(BV.teil.sable,'sable',[BW_NX,Y,BW_NZ],RIQ.s,1.12);
    {const q=RIQ.s,o=qrot(q,-3.14,0,-2.58);BV.teil.k25t=riTeil(BV.teil.k25t,'kapselkaputt',[BW_NX+o[0],Y+o[1],BW_NZ+o[2]],qmul(q,qy(1.95)),1.12)}
    if(!HABE.bv_waffe){bvTeil('dpist','dienstpistole',[BW_NX+.95,Y+2.35,BW_NZ+1.9],qmul(RIQ.s,qmul(qy(.5),qz(1.35))));bvTeil('tlampe','taschenlampe',[BW_NX-2.4,Y+.02,KZ-20.3],qy(-2.75))}}
  // Deckenluke
  if(cx0>KX-40||BW.luke>0){const w=S1(BW.luke)*1.62;bvTeil('luke','luke',[BW_LX,Y+11,BW_LZ],QT);bvTeil('lk1','lukenklappe',[BW_LX-3.3,Y+10.95,BW_LZ],qz(-w));bvTeil('lk2','lukenklappe',[BW_LX+3.3,Y+10.95,BW_LZ],qmul(qy(Math.PI),qz(-w)))}
  for(const s of[-1,1])bvTeil('fp'+s,'funkenpfosten',[BW_PX,Y,KZ+.5+s*6.6],s<0?RIQ.s:RIQ.n);
  if(BW.falle)for(const s of[-1,1])for(let i=0;i<7;i++)kugel(BW_PX,Y+1.33+i*1.02,KZ+.5+s*5.55,.26,.26,.26,QT,[.5,.8,1],1.6+Math.sin(t*31+i*2+s)*.8);
  if(cz0<KZ-13)bvTeil('schutz','schutzhebel',[KX+1.75,Y+5,KZ-33.98],RIQ.s);
  if(HABE.auf_kryogen||cz0>KZ+15){bvTeil('kv','kuehlventil',[KX,Y,KZ+42.5],RIQ.e);bvTeil('kvr','ventilrad',[KX+2.05,Y+4.8,KZ+42.5],qmul(RIQ.e,qz(S1(BW.rad)*9)))}
  // Drohne und Wrack. Der Suchkegel zeigt, wohin sie gerade sieht
  const e=BW.d,an=(o,x,y,z,q,dreh)=>{const s=.56,m=qrot(q,-6*s,-2.4*s,-6*s);o.dr=riTeil(o.dr,'drohne',[x+m[0],y+m[1],z+m[2]],q,s);for(const a of[-3.7,3.7])for(const c of[-3.7,3.7]){const w=qrot(q,a*s,.95*s,c*s);cube(x+w[0],y+w[1],z+w[2],3.5*s,.05,.24*s,qmul(q,qy(dreh?t*33+a+c:a*c)),[.05,.05,.06],0)}};
  if(bwLebt()){const q=qmul(qy(e.yaw),qx(clamp(-Math.hypot(e.vx,e.vz)*.014,-.24,0)));an(e,e.x,e.y+3.8,e.z,q,true);
    const j=e.m==='jagt',besch=e.teile?.waffe>=1,c=j||e.sus>.5?[1,.08,.04]:e.m==='sucht'?[1,.55,.1]:[1,.25,.12],p=qrot(q,0,-.42,-1.72);
    kugel(e.x+p[0],e.y+3.8+p[1],e.z+p[2],.42,.42,.3,q,besch?[.12,.12,.13]:c,besch?.25:j?3.2:2.2);
    if(e.teile?.sensor>=1){const p=qrot(q,.55,-.05,-1.3);kugel(e.x+p[0],e.y+3.8+p[1],e.z+p[2],.18,.18,.18,q,[.7,.12,.06],.7)}
    if(e.teile?.antrieb>=1){for(const s of[-1,1]){const p=qrot(q,s*1.8,-.7,-.3);kugel(e.x+p[0],e.y+3.8+p[1],e.z+p[2],.26,.26,.26,q,[.16,.16,.17],.35)}}
    if(e.m!=='raus'&&e.m!=='heim')for(let i=-3;i<=3;i++){const a=e.yaw+i*.19+Math.sin(t*2.2)*.05,dx=-Math.sin(a),dz=-Math.cos(a),h=ray(e.x,e.y+3.4,e.z,dx*.97,-.24,dz*.97,46),l=h?h.t:46,x=e.x+dx*.97*(1.8+l)/2,z=e.z+dz*.97*(1.8+l)/2;cube(x,e.y+3.4-.24*(1.8+l)/2,z,.035,.035,Math.max(.1,l-1.8),qmul(qy(a),qx(-.2424)),c,j?1.5:.8);if(h)cube(h.x+h.nx*.03,h.y+.03,h.z+h.nz*.03,.34,.05,.34,QT,c,1.6)}}
  const k=BW.wrack;if(k){an(k,k.x,k.y+1.35,k.z,qmul(qy(k.yaw),qmul(qz(.34*Math.min(1,(KY+6-k.y)/6)),qx(.12))),false);if(R()<.05&&k.t>=1)funken(k.x,KY+1.6,k.z,2,8)}}
