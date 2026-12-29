'use strict';
/* Außenposten. Einnehmen heißt: selbst an die Funkzentrale. Wer sie wegsprengt, bekommt eine Ruine ohne Nutzen.
   HABE.posten.costa = {stand:'feind'|'dein'|'ruine', aus:Bitmaske der ausgeschalteten Wachen, losung, fort, granaten} */
const PO={wache:[],leute:[],t:0,rede:null,schuss:null,fahne:null,steg:[],bl:null,da:false,gesagt:false};
const poD=()=>{HABE.posten||(HABE.posten={});return HABE.posten.costa||(HABE.posten.costa={stand:'feind',aus:0})};
const poStand=()=>HABE.posten?.costa?.stand||'feind';
const PO_Y=22,PO_HAUS=[1186,1576];
// x, z, Bewegungsradius. Die ersten zwei stehen am Aufgang und reden
const PO_WACHE=[[1168,1557,1.5],[1171,1560,1.5],[1118,1558,7],[1104,1546,5],[1072,1553,5],[1083,1552,6]];
const poGetarnt=(e,l)=>UNI.an&&UNI.art==='kueste'&&(e.k==='costa'||e.k==='hafen')&&!(e.alert>0)&&l>(HABE.posten?.costa?.losung?0:e.vor?34:4)&&!drive;
const poLebt=e=>e.hp>0&&!e.frei&&!e.auf&&!e.ko;
function postenBau(){
  KRT.pult=pult('knopf','talkarte','Karte vom Tal abnehmen',TIEF_X+23.5,17.3,TIEF_Z-48+22.9,'n',{c:[1,.72,.3],schild:{},f:()=>karteFund()});
  // Funkzentrale zwischen den beiden Pulten der Halle, Geschützpult am Hallenrand
  vsStation('posten','Funkzentrale',1082,PO_Y,1544,poNehmen,1);
  vsStation('geschuetz','Geschütz',1080,PO_Y,1561,poFeuer,1);
  // Wachhäuschen am Ufer
  const [x,z]=PO_HAUS,y=oHM(x,z);box(x-6,y,z-5,x+6,y+12,z+6,0);box(x-5,y-1,z-4,x+5,y-1,z+4,CONC);
  for(const a of [-5,4])box(x+a,y,z-3,x+a,y+8,z+3,DUNKEL);box(x-4,y,z-3,x+4,y+8,z-3,DUNKEL);box(x-5,y+9,z-4,x+5,y+9,z+4,DUNKEL);
  oTeil('cf_wache',x+.5,y,z+.5,'s',[x,y+3,z-3],420,14);oTeil('cf_telefon',x-1.7,y+3.2,z-1.2,'s',[x,y+3,z-3],90);
  pult('knopf','po_spind','Spind der Küstenwache',x+3.1,y+4.4,z-.75,'s',{c:[1,.55,.13],schild:{},f:poSpind}).at=idx(x,y+3,z-3);
  pult('knopf','po_telefon','Hafentelefon',x-3.4,y+4.6,z-1.9,'s',{c:[1,.55,.13],schild:{},f:poTelefon}).at=idx(x,y+3,z-3);
  tafel(x+.5,y+6,z-3.55,'n',7,2.4,'KÜSTENWACHE\nSpind · Telefon · Eingang Seeseite',{at:-1,weit:150,px:60,bg:'#16343c',fg:'#f3dfae',e:.35});
  box(1117,PO_Y,1551,1117,PO_Y+4,1551,DUNKEL);
  // Anleger der Fähre: Kai 9 und drei Ufer
  PO.steg=[{id:'kai',name:'Kai 9',x:1070,z:1545,y:PO_Y,yaw:-Math.PI/2}];
  for(const [id,name,x,z,sperr] of [['west','Westufer',842,1540],['schlucht','Südschlucht',549,1200],['saege','Sägewerksufer',682,660,true]]){
    let X=x;while(GM[z*W+X]&&X>x-20)X--;while(!GM[z*W+X+1]&&X<x+20)X++;
    const h=WL+1;box(X-6,h+1,z-3,X+9,h+13,z+3,0);box(X-5,h,z-2,X+8,h,z+2,PLANK);for(let q=0;q<3;q++)for(const s of [-2,2])box(X+3+q*2,WL-4,z+s,X+3+q*2,h-1,z+s,WOOD);
    for(let q=-11;q<-5;q++)for(let s=-2;s<=2;s++){const g=oHM(X+q,z+s);if(g>h+1)box(X+q,h+1+Math.min(g,-5-q),z+s,X+q,g+8,z+s,0)}
    box(X-2,h+1,z-2,X-2,h+6,z-2,WOOD);oTeil('cf_steg',X+.5,h,z+.5,'e',[X,h,z],420,14);
    PO.steg.push({id,name,x:X-3,z:z+.5,y:h+1,yaw:Math.PI/2,sperr});
    pult('knopf','po_steg_'+id,'Glocke · Fähre rufen',X-2.05,h+5.2,z-1.5,'w',{c:[1,.7,.25],schild:{},f:()=>poFaehre(id)});
  }
  vsPult('faehre','Ivo rufen · Fähre',1068,PO_Y-1,1548,()=>poFaehre('kai'),1);{const c=pu('vs_faehre');c.x=1069.6;c.z=1551.9;c.y=PO_Y+3.4;box(1069,PO_Y,1550,1069,PO_Y+3,1550,DUNKEL);c.at=idx(1069,PO_Y+3,1550)}
}
function postenInit(){
  PO_WACHE.forEach(([x,z,r],i)=>{const y=Math.max(oHM(x,z),x<1120?PO_Y:0)+.05,e={x,y,z,vx:0,vy:0,vz:0,yaw:i*1.7,hp:100,k:'costa',alert:0,sus:0,cool:1,walk:0,tx:x,tz:z,wait:i,see:false,ground:true,side:1,home:{x,z,r},ves:[.75,.42,.10],coat:[.10,.17,.24],po:i,ur:{x,y,z}};
    if(i===5)Object.assign(e,{vor:true,ves:[.62,.12,.08],coat:[.07,.08,.10]});foes.push(e);PO.wache.push(e)});
}
function postenReset(){
  const d=HABE.posten?.costa,frei=d&&d.stand!=='feind';
  for(let i=foes.length-1;i>=0;i--)if(foes[i].poLeute)foes.splice(i,1);PO.leute=[];
  PO.wache.forEach((e,i)=>{const [x,z,r]=PO_WACHE[i],fort=d?.fort&&i<3;Object.assign(e,e.ur,{hp:frei||d?.aus>>i&1?0:i===5?160:100,home:fort?{x:1250,z:1583,r:9}:{x,z,r},k:'costa',alert:0,sus:0,see:false,lk:null,way:null,frei:false,auf:false,ko:false,flieht:0,burn:0,taumel:0,vx:0,vy:0,vz:0,tx:x,tz:z,wait:i,weg:false});
    if(fort&&e.hp>0){e.x=1246+i*3;e.z=1583;e.y=oHM(e.x,e.z)+.1;e.tx=e.x;e.tz=e.z}});
  PO.rede=PO.schuss=null;PO.da=false;if(d?.stand==='dein')poLeute();
}
function poLeute(){for(const [x,z] of [[1096,1561],[1078,1555]]){const e=neuerFoe('ziv',x,z,9,{ziv:true,poLeute:true,coat:[.73,.41,.09],ves:[.38,.21,.08]});if(e){Object.assign(e,{x,z,y:PO_Y+.05,tx:x,tz:z,home:{x,z,r:9}});PO.leute.push(e)}}}
function poSpind(){
  if(HABE.kw_uniform)return say('Leer bis auf einen Kleiderbügel. U wechselt die Uniform.',4);
  HABE.kw_uniform=true;UNI.an=false;UNI.art=null;if(HABE.uniform){UNI.an=true;UNI.art='thorn'}uniform();
  merk('Mantel der Küstenwache','U zieht ihn an und aus. Hafenwachen lassen dich durch, solange du nicht schießt. Kommandant Rahn kennt jedes Gesicht, aber nicht jede Stimme.');merke()}
function poTelefon(){
  const d=poD();if(d.stand!=='feind')return say('Freizeichen. Niemand hebt mehr ab.',3);
  if(d.fort)return say('„Ablösung ist unterwegs. Nerven Sie nicht.“',3);
  if(!d.losung){funk('„Losung?“ … „Hallo? Losung!“ … Klick.',4);merk('Hafentelefon','Ohne Losung legt der Kai auf. Die zwei Wachen am Aufgang fragen sich gegenseitig danach. Leise zuhören.');return}
  d.fort=true;funk('„Regenpfeifer, verstanden. Drei Mann zum Kühllager.“',5);
  PO.wache.slice(0,3).forEach((e,i)=>{if(!poLebt(e))return;e.home={x:1250,z:1583,r:9};e.tx=1246+i*3;e.tz=1583;e.wait=6;e.way=null;e.sus=0});
  merk('Falscher Befehl','Drei Wachen laufen zum Kühllager in Neonhafen. Am Kai bleiben zwei Wachen und Rahn.');merke()}
function poNehmen(){
  const d=poD();if(d.stand==='dein')return say('Die Funkzentrale hört auf deine Stimme. Radar, Geschütz und Fähre gehören dir.',5);
  const nah=PO.wache.filter(e=>poLebt(e)&&Math.hypot(e.x-1090,e.z-1552)<95);
  if(nah.some(e=>e.alert>0))return say('Sie suchen dich. Erst muss es ruhig werden.',4);
  const stimme=UNI.an&&UNI.art==='kueste'&&d.losung;
  if(nah.some(e=>e.vor)&&!stimme)return say('Das Pult verlangt Rahns Freigabe. Schalte Rahn aus, oder komm mit Mantel und Losung.',6);
  d.stand='dein';d.granaten=3;
  for(const e of PO.wache)if(poLebt(e)){e.frei=true;e.auf=false;e.k='frei';e.flieht=nah.length?14:0;e.alert=0}
  krtAuf(1092,1550,460);poLeute();ton('west_schott',1082,PO_Y+4,1544,{v:.5});ton('gong',undefined,0,0,{v:.5});
  if(nah.length)funk('„Befehl von Nullsieben. Der Kai wird geräumt.“',5);
  merk('Außenposten · Costa Ferrum',(stimme&&nah.length?'Sie haben die Stimme erkannt und sind gegangen. Woher kennen sie dich? ':'')+'Das Radar zeigt Wachen auf der Karte. Das Geschütz schießt auf deine Marke. Ivo fährt dich mit der Fähre.');
  say('Costa Ferrum gehört dir.',5);RUF.angst+=2;merke();speicherJetzt()}
/* Geschütz: drei Granaten auf die Marke der Karte */
function poFeuer(){
  const d=poD();if(d.stand!=='dein')return say('Verriegelt. Die Freigabe kommt aus der Funkzentrale.',4);
  if(PO.schuss)return say('Rohr ist heiß.',2);
  const m=HABE.talkarte?.m;if(!m)return say('Kein Ziel. Setz auf der Karte (M) eine Marke.',4);
  const x=m[0]+.5,z=m[1]+.5,l=Math.hypot(x-1075.5,z-1567.5);
  if(l>520)return say('Zu weit. Das Geschütz reicht 130 Meter, die Marke liegt bei '+Math.round(l/4)+'.',4);
  if(l<90)return say('Zu nah. Das träfe den eigenen Kai.',3);
  if(Math.hypot(x-NH.x,z-NH.z)<120)return say('Ivo hält deine Hand fest. „Da wohnen Leute.“',4);
  if(!(d.granaten>0))return say('Keine Granaten. Ivo bringt neue, wenn du unterwegs bist.',4);
  d.granaten--;const g=PO.kanone??=NH.teile.find(t=>t.m==='cf_geschuetz'),a=Math.atan2(-(x-1075.5),-(z-1567.5));if(g)g.q=qy(a);
  const o=[1075.5-Math.sin(a)*14,PO_Y+5.6,1567.5-Math.cos(a)*14];PO.schuss={o,z:[x,oHM(x,z)+1,z],t:0,T:1.4+l/170,h:40+l*.22};
  flash(...o,[3,2,1],60,.12);for(let i=0;i<14;i++)puff(...o,-Math.sin(a)*(10+R()*18),R()*6,-Math.cos(a)*(10+R()*18),1.6,1,1.4,[.6,.58,.55],.6);
  ton('gewehr_fern',...o,{v:1,r:.35,ref:200});ton('schlag_metall',...o,{v:1,r:.4,ref:90});say('Granaten: '+d.granaten,2);merke()}
/* Fähre: schneller Weg zwischen den Anlegern */
function poStege(){const zu=typeof SPERR!=='undefined'&&SPERR.fluss.zu;return PO.steg.map(s=>({...s,zu:s.sperr&&zu?'Die Flusssperren sind noch zu.':'',hier:Math.hypot(pl.x-s.x,pl.z-s.z)<20}))}
function poFaehre(){
  if(poStand()==='ruine')return say('Niemand kommt. Ohne Funkzentrale hört Ivo die Glocke nicht.',4);
  if(poStand()!=='dein')return say(HABE.vesper?.start?'Niemand kommt. Solange die Küstenwache den Kai hält, fährt Ivo nicht.':'Niemand kommt.',4);
  if(foes.some(e=>e.hp>0&&!e.ziv&&e.alert>0&&Math.hypot(e.x-pl.x,e.z-pl.z)<90))return say('Nicht unter Beschuss.',3);
  if(!HABE.talkarte)karteFund(true);karteAuf('faehre')}
function poReise(s){
  if(s.zu||s.hier){say(s.zu||'Hier bist du schon.',3);return}
  karteZu();const b=PO.bl??=(()=>{const e=document.createElement('div');e.style.cssText='position:fixed;inset:0;z-index:19;background:#05090c;opacity:0;pointer-events:none;transition:opacity .45s;display:grid;place-items:center;color:#d9ccb0;font:500 22px Bahnschrift,sans-serif';document.body.append(e);return e})();
  b.textContent='Ivo setzt über · '+s.name;b.style.opacity=1;ton('schwung',undefined,0,0,{v:.6,r:.5});
  setTimeout(()=>{Object.assign(pl,{x:s.x,y:s.y+.1,z:s.z,eye:s.y+6.4,vx:0,vy:0,vz:0,yaw:s.yaw,pitch:0});setTimeout(()=>{b.style.opacity=0;say(s.name+'. Ivo legt wieder ab.',3)},900)},480)}
/* Karte: Liste aller Posten mit Stand und Hinweisen, dazu das Radar */
function poListe(){
  const d=HABE.posten?.costa||{},st=poStand(),l=[{name:'Costa Ferrum',x:1092,z:1550,stand:st,notiz:'Kai 9. frag Ivo',zeilen:st==='dein'?['Dein Außenposten','Radar · Geschütz ('+(d.granaten||0)+' Granaten) · Fähre']:st==='ruine'?['Funkzentrale zerstört. Hier ist nichts mehr zu holen.']:
    ['Küstenwache · Funkzentrale in der Halle übernehmen',(HABE.kw_uniform?'✓':'·')+' Mantel im Spind am Wachhäuschen',(d.losung?'✓':'·')+' Losung bei den Wachen am Aufgang belauschen',(d.fort?'✓':'·')+' Falscher Befehl am Hafentelefon','· oder mit Gewalt']}];
  for(const g of REVIER){const q=revD(g),[x,z]=g.weg[0];
    if(g.anlage){
      l.push({name:g.name,x,z,stand:q?.frei?'dein':'feind',zeilen:[lieferStatus(g),lieferText(g),'Schild · '+x+' / '+z+' · E zur Bedienung']});continue
    }
    l.push({name:g.name+' · Posten',x,z,stand:q?.frei?'dein':'feind',zeilen:[q?.frei?'Befreit · '+TALRAT[g.f]:'Besetzt · Wachen ausschalten','Am Schild gibt es Hilfe und Vorräte.']})}
  return l}
const poRadar=()=>poStand()==='dein'?foes.filter(e=>e.hp>0&&!e.ziv&&!e.frei&&Math.hypot(e.x-1092,e.z-1550)<460):[];
/* Ablauf */
const PO_REDE=['„Losung.“','„Im Ernst? Wir stehen hier seit vier Stunden.“','„Losung.“','„… Regenpfeifer.“','„Danke. Am Telefon fragt Rahn auch jedes Mal.“'];
function postenStep(dt){
  const s=PO.schuss;
  if(s){s.t+=dt;const k=Math.min(1,s.t/s.T),p=[0,1,2].map(i=>s.o[i]+(s.z[i]-s.o[i])*k);p[1]+=s.h*4*k*(1-k);s.p=p;if(tick%2)puff(...p,0,1,0,.9,2,.8,[.55,.54,.52],.4);
    if(k>=1){PO.schuss=null;explode(...s.z,14)}}
  if((PO.t-=dt)>0)return;PO.t=.25;
  const l=Math.hypot(pl.x-1092,pl.z-1550);if(l>420||KRYO.in)return;
  const d=HABE.posten?.costa,st=poStand();
  // Funkzentrale oder Mast weg: Ruine
  if(st!=='ruine'&&(!V[idx(1082,PO_Y+3,1544)]||!V[idx(1100,PO_Y+1,1540)])){poD().stand='ruine';PO.leute=[];merk('Außenposten verloren · Costa Ferrum','Funkzentrale zerstört. Kein Radar, kein Geschütz, keine Fähre.');say('Die Funkzentrale ist zerstört. Der Posten nützt niemandem mehr.',6);merke();return}
  if(st==='dein'){if(l>300&&d.granaten<3){d.granaten=3;merke()}return}
  if(st!=='feind')return;
  // Wer im Wasser gelandet ist und dich nicht mehr sucht, geht zurück auf seinen Platz
  for(const e of PO.wache)if(poLebt(e)&&e.y<WL&&e.alert<=0&&!e.see&&Math.hypot(e.x-pl.x,e.z-pl.z)>30){const [X,Z]=PO_WACHE[e.po];Object.assign(e,{x:X,z:Z,y:e.ur.y,vx:0,vy:0,vz:0,tx:X,tz:Z,way:null,sus:0,lk:null})}
  PO.wache.forEach((e,i)=>{if(!poLebt(e)&&!((d?.aus||0)>>i&1)){poD().aus|=1<<i;merke()}});
  if(l<150&&!PO.da){PO.da=true;merk('Außenposten · Costa Ferrum','Die Küstenwache hält Kai 9. Wer die Funkzentrale übernimmt, bekommt Radar, Geschütz und Fähre. Am Ufer steht ein Wachhäuschen mit Spind und Telefon.')}
  // Zwei Wachen reden, solange sie dich nicht bemerken
  const [a,b]=PO.wache,ruhig=poLebt(a)&&poLebt(b)&&a.alert<=0&&b.alert<=0&&!d?.fort,h=Math.hypot(pl.x-a.x,pl.z-a.z);
  if(!d?.losung&&ruhig&&h<48){const r=PO.rede??={i:0,t:0};a.yaw=Math.atan2(-(b.x-a.x),-(b.z-a.z));b.yaw=a.yaw+Math.PI;a.vx=a.vz=b.vx=b.vz=0;a.wait=b.wait=3;a.tx=a.x;a.tz=a.z;b.tx=b.x;b.tz=b.z;
    if((r.t-=.25)<=0){funk(PO_REDE[r.i],3.2);r.t=3.3;if(++r.i===4){poD().losung=true;merk('Losung · Regenpfeifer','Gilt am Hafentelefon und an der Funkzentrale von Costa Ferrum.');merke()}if(r.i>=PO_REDE.length)PO.rede=null}}
  else if(PO.rede)if(d?.losung&&ruhig&&h<60&&PO.rede.i<PO_REDE.length){if((PO.rede.t-=.25)<=0){funk(PO_REDE[PO.rede.i],3.2);PO.rede=null}}else PO.rede=null;
}
function postenBild(){
  if(Math.hypot(1117-cx0,1551-cz0)<460&&V[idx(1117,PO_Y+2,1551)]&&poStand()!=='ruine')PO.fahne=riTeil(PO.fahne&&PO.fahne.name===(poStand()==='dein'?'cf_fahne2':'cf_fahne1')?PO.fahne:null,poStand()==='dein'?'cf_fahne2':'cf_fahne1',[1117.5,PO_Y,1551.5],qy(-.5+.08*Math.sin(performance.now()*.0016)),1);
  if(!HABE.talkarte&&Math.hypot(KRT.pult.x-cx0,KRT.pult.z-cz0)<50&&V[KRT.pult.at])KRT.wand=riTeil(KRT.wand,'kt_karte',[KRT.pult.x,20.6,KRT.pult.z-.05],QT,1.75);
  if(PO.schuss?.p)kugel(...PO.schuss.p,.7,.7,.7,QT,[.2,.19,.18],.3);
}
