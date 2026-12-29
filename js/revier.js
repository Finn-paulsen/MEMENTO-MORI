'use strict';
// Gebietsdaten halten nur kleine Zustände im Spielstand, nie Referenzen auf Körper.
const REVIER=[
 {k:'saw',name:'Sägewerk',f:1,weg:[[490,672],[505,686],[540,692],[580,689]],br:[3,4]},
 {k:'quarry',name:'Steinbruch',f:2,weg:[[724,469],[760,481],[802,469],[824,433]],br:[2,1]},
 {k:'tower',name:'Turm',f:2,weg:[[323,293],[369,313],[423,303],[445,270]],br:[1,2]}
];
const REVT={t:0,br:[],text:'',zeit:0};
const revD=g=>HABE.gebiete?.[g.k];
const revL=e=>e.hp>0&&!e.frei&&!e.auf&&!e.ko;
const revFarbe=['#953b25','#24637c','#277052'];
const revSeite=g=>revD(g)?.frei?g.f:0;
const revOffen=i=>!REVT.br[i]?.zu;
const revWeg=g=>g.br.find(revOffen);
function revInit(){
 for(const g of REVIER){
  g.wache=foes.filter(e=>e.k===g.k&&!e.ziv&&!e.art&&!e.boss);
  g.wache.forEach((e,i)=>{e.bezirk=g.k;e.posten=i;e.ursprung={x:e.x,y:e.y,z:e.z}});
  g.weg=g.weg.map(([x,z])=>{
   for(let r=0;r<26;r+=2)for(let j=0;j<12;j++){
    const X=Math.round(x+r*Math.cos(j*.524)),Z=Math.round(z+r*Math.sin(j*.524)),Y=HM[Z*W+X]+.06;
    if(Y>WL&&!hitBox(X,Y,Z,1.7,9,bodies))return [X,Z,Y]
   }
   return [x,z,HM[z*W+x]+.1]
  });
  const [x,z,y]=g.weg[0];
  for(const f of [0,g.f])for(const n of ['n','s'])tafel(x,y+7,z+(n==='n'?-.21:.21),n,10,1.8,g.name.toUpperCase()+'   /   '+TALRAT[f],{at:-1,weit:155,bg:revFarbe[f],fg:'#fff3df',e:.46,nur:()=>revSeite(g)===f});
 }
 // Mittellinie der tatsächlichen Brückenbohlen, nicht die Breite der Sperrzonen.
 REVT.br=BRUECKEN.map(([a,b])=>{
  const deck=[];
  for(let z=a;z<=b;z++){const x=Math.round(RX[z]);if(roadDist(x,z)<13.4&&shore(x,z)<0)deck.push([x,z])}
  return {deck,zu:false}
 });
 revReset()
}
function revReset(){
 wachReset();
 edenRuhe();vsReset();
 for(let i=foes.length-1;i>=0;i--)if(foes[i].streife)foes.splice(i,1);
 for(const g of REVIER){
  if(g.anlage){lieferStand(g);continue}
  const d=revD(g);g.lokal=false;g.leute=[];g.bote=null;g.wache.forEach((e,i)=>{
   e.hp=d?.frei||d?.aus&(1<<i)?0:100;e.abgemeldet=!e.hp;e.route=i%4;e.warte=0;e.alert=e.sus=0;e.see=false;e.lk=e.way=null;e.frei=e.auf=e.ko=false;e.k=g.k;
   Object.assign(e,e.ursprung,{tx:e.ursprung.x,tz:e.ursprung.z,wait:2,vx:0,vy:0,vz:0})
  })
 }
 REVT.t=0;REVT.zeit=0;$('#revinfo').hidden=true;revBruecken()
}
function revBruecken(){
 REVT.gleis=lieferBahn();
 let anders=false;
 for(const b of REVT.br){
  let l=0,loch=0;
  for(const [x,z] of b.deck){
   let ok=false;
   for(let i=-2;i<=2;i++){const m=V[idx(x+i,WL+1,z)];if(m){ok=true;break}}
   l=ok?0:l+1;loch=Math.max(loch,l)
  }
  if(b.zu!==(loch>=5)){b.zu=loch>=5;anders=true}
 }
 if(anders){KT.fill(-1e9);if(VERK.plan){
   // Wie spStand: Alte KI-Routen verweisen auf die bisherige Engstellentabelle.
   for(const F of WAGEN.slice())if(F.ki?.art==='verkehr'&&F.b.rb&&!(F===akt&&drive))kill(F.b);
   VERK.R=[];VERK.plan=false
  }revInfo('Brückenlage geändert · Lieferwege neu geplant')}
}
function revInfo(t){
 const e=$('#revinfo');if(!e)return;e.textContent=t;e.hidden=false;REVT.zeit=5
}
function revGruppe(g,freund,maske){
 const f=g.f;
 for(let i=0;i<4;i++)if(maske&(1<<i)){
  const [x,z,y]=g.weg[freund?i%2:3-i%2],c=f===1?[.08,.38,.55]:[.12,.43,.24];
  const e=neuerFoe(freund?'bund':g.k,x+i*2,z,12,{...(g.anlage?{y}:{}),streife:true,bezirk:g.k,posten:i,freund,ziv:freund,
    ves:freund?c:[.44,.13,.06],coat:[.12,.16,.19],route:freund?i:2,warte:0,hp:freund?115:90});
  g.leute.push(e)
 }
}
function revBestand(g){
 const d=revD(g);
 if(g.lokal||!d)return;
 g.lokal=true;revGruppe(g,true,d.hilfe);revGruppe(g,false,d.sturm)
}
function revSach(g){
 const l=HABE.gebiete||(HABE.gebiete={});
 return l[g.k]||(l[g.k]={aus:0,hilfe:0,sturm:0,frei:false,angriff:-1})
}
function revVerlust(e){
 if(!e.bezirk||e.abgemeldet)return;
 e.abgemeldet=true;
 if(e.bote){revSach(REVIER.find(a=>a.k===e.bezirk)).boteTot=fdSchicht();merke();return}
 const g=REVIER.find(a=>a.k===e.bezirk),d=revSach(g),bit=1<<e.posten;
 if(e.streife){
  if(e.freund)d.hilfe&=~bit;
  else {d.sturm&=~bit;if(!d.sturm&&d.frei&&d.hilfe)revInfo(g.name+' · Angriff abgewehrt. Die Schicht hält den Posten.')}
 }
 else d.aus|=bit;
 merke()
}
function revBefreit(g,d){
 filmMoment('sieg');
 d.frei=true;d.angriff=fdSchicht();d.gewonnen=true;
 const s=talStand();d.hilfe|=s.r[g.f]>=3&&s.p['12']>=2?7:3;
 const da=g.leute.reduce((m,e)=>e.freund&&revL(e)?m|1<<e.posten:m,0);
 revGruppe(g,true,d.hilfe&~da);
 d.lager=d.lieferung!==fdSchicht();d.lieferung=fdSchicht();merke();revInfo(g.name+' · '+TALRAT[g.f]+' übernimmt.'+(d.lager?' Vorräte am Schild.':''));
 merk('Wachwechsel · '+g.name,'Am Schild am Rand des Geländes gibt es Nachschub. Offene Brücken ermöglichen Gegenangriffe.')
}
function revLage(g){
 const d=revSach(g);revBestand(g);
 for(const e of [...g.wache,...g.leute])if(e.frei||e.auf||e.hp<=0){
  const bit=1<<e.posten;
  if(e.streife?(e.freund?d.hilfe:d.sturm)&bit:!(d.aus&bit))revVerlust(e)
 }
 // Tote nicht noch einmal mit dem gleichen Posten der nächsten Schicht verrechnen.
 g.leute=g.leute.filter(e=>!e.abgemeldet);
 const frei=d.aus===(1<<g.wache.length)-1;
 if(!d.frei&&frei&&!d.sturm){revBefreit(g,d);return}
 if(!d.frei)return;
 if(!d.sturm&&fdSchicht()>d.lieferung&&!d.lager&&revWeg(g)!==undefined&&d.boteTot!==fdSchicht()&&!g.bote){
  const [x,z]=g.weg[revWeg(g)===g.br[0]?2:3];
  g.bote=neuerFoe('ziv',x,z,9,{ziv:true,bote:true,streife:true,bezirk:g.k,coat:[.73,.41,.09],ves:[.38,.21,.08]})
 }
 if(d.sturm){
  if(!d.hilfe){d.frei=false;d.lager=false;merke();revInfo(g.name+' · Die Direktion hat den Posten zurückerobert.')}
  return
 }
 if(!d.hilfe){d.frei=false;d.lager=false;d.sturm=3;revGruppe(g,false,3);merke();revInfo(g.name+' · Die letzte Streife ist gefallen.');return}
 if(fdSchicht()<=d.angriff||mission>=10||revWeg(g)===undefined)return;
 const s=talStand();
 if(s.p['0'+g.f]>=2||s.r[0]>=3)return;
 d.angriff=fdSchicht();
 const n=HABE.still?1:s.p['03']>=2?3:2;
 d.sturm=(1<<n)-1;revGruppe(g,false,d.sturm);merke();
 if(!HABE.still||HABE.warnnetz)revInfo(g.name+' · '+n+' Angreifer auf der Zufahrt!')
}
function revSchritt(e,dt){
 const g=REVIER.find(a=>a.k===e.bezirk);
 if(!g)return false;if(Math.hypot(e.x-pl.x,e.z-pl.z)>395)return true;
 if(e.bote)return revBote(e,g,dt);
 const a=e.freund;
 let ziel=null,dist=115;
 for(const f of g.leute.concat(g.wache)){
  if(!revL(f)||!!f.freund===!!a)continue;
  const l=Math.hypot(f.x-e.x,f.z-e.z,f.y-e.y);
  if(l<dist){dist=l;ziel=f}
 }
 if(!a&&!ziel){
  // Die Nahwache bleibt bei den Zielen. Die ersten beiden sichern die Zufahrt.
  if(!e.streife&&(e.posten>1||e.sus>0||e.wait>6||mission<1))return false;
  if(Math.hypot(e.x-pl.x,e.z-pl.z)<85)return false
 }
 if(!a&&e.alert>0&&e.see&&Math.hypot(pl.x-e.x,pl.z-e.z)<dist)return false;
 if(!a&&!ziel&&e.alert>0)return false;
 let [x,z,y]=g.weg[e.route||0],halt=false;
 if(ziel){
  const dx=ziel.x-e.x,dz=ziel.z-e.z,dy=ziel.y-e.y,l=dist||1;
  x=ziel.x;z=ziel.z;y=ziel.y;
  if(dist<85&&!ray(e.x,e.y+5.6,e.z,dx/l,dy/l,dz/l,l-.5)){
   halt=true;e.yaw=Math.atan2(-dx,-dz);e.cool-=dt;
   if(e.cool<0){
    e.cool=.85+R()*.85;ton('gewehr',e.x,e.y+5,e.z,{v:.68,ref:50});
    flash(e.x+dx/l*3,e.y+5,e.z+dz/l*3,[2.5,1.7,.8],24,.04);
    if(R()<.64){ziel.hp-=19+R()*11;if(ziel.hp<=0){ragdoll(ziel,[dx/l*3,1,dz/l*3]);revVerlust(ziel)}}
   }
  }
 }else{
  e.warte+=dt;
  if(Math.hypot(x-e.x,z-e.z)<4||e.warte>18){e.route=((e.route||0)+1)%4;e.warte=0;e.way=null}
 }
 e.alert=halt?1:0;e.see=false;
 if(halt){e.vx=e.vz=0}else{
  walkTo(e,x,y,z,ziel?13:7,dt);e.walk+=dt*6;
  if(e.vx||e.vz)e.yaw=Math.atan2(-e.vx,-e.vz)
 }
 e.vy-=60*dt;e.near=nearOf(e,4);move(e,dt,1.2,7);return true
}
function revStep(dt){
 if(REVT.zeit>0&&(REVT.zeit-=dt)<=0)$('#revinfo').hidden=true;
 if((REVT.t-=dt)>0||KRYO.in||!HABE.wach&&mission===0)return;
 REVT.t=.65;revBruecken();
 for(const g of REVIER){
  const s=g.anlage||SITE[g.k],l=Math.hypot(pl.x-s.x,pl.z-s.z);
  if(l<260){if(g.anlage)lieferLage(g);else revLage(g)}
  if(g.bote&&(g.bote.hp<=0||g.bote.fertig)){
   const i=foes.indexOf(g.bote);if(i>=0)foes.splice(i,1);g.bote=null
  }
 }
}
function revNah(){
 return REVIER.find(g=>{const [x,z,y]=g.weg[0];return Math.hypot(pl.x-x,pl.z-z,pl.y-y)<10})
}
function revAktion(g,aus){
 if(g.anlage)return lieferAktion(g,aus);
 const d=revSach(g),s=talStand();
 let text,aktion;
 if(HABE.still&&!HABE.warnnetz&&(HABE.ilseHilfe||HABE.akku)){
  text='Lokales Warnnetz anschließen';aktion=()=>{HABE.warnnetz=true;revInfo('Die Kapseltechnik überträgt wieder Warnungen für alle drei Posten.')}
 }else if(!d.frei&&!d.hilfe&&!d.ruf&&s.r[g.f]>=2){
  text=TALRAT[g.f]+' zur Unterstützung rufen';
  aktion=()=>{revBestand(g);d.ruf=true;d.hilfe=s.p['12']>=2?7:3;revGruppe(g,true,d.hilfe);revInfo(g.name+' · Unterstützung rückt aus.')}
 }else if(d.frei&&!d.sturm&&d.lager&&revWeg(g)!==undefined){
  text='Lieferung abholen · 35 Mark und Erste Hilfe';
  aktion=()=>{d.lager=false;GELD.n+=35;pl.hp=Math.min(100,pl.hp+40);revInfo(g.name+' · 35 Mark erhalten. Wunden versorgt.')}
 }else text=revZeile(g);
 if(aus){if(aktion){aktion();merke();ton('gong',undefined,0,0,{v:.5})}else revInfo(text)}
 return text
}
function revZeile(g){
 const d=revD(g),w=revWeg(g);
 return g.name+' · '+(d?.sturm&&d?.hilfe?'umkämpft':TALRAT[revSeite(g)])+' · '+(w===undefined?'Lieferung blockiert':(w!==g.br[0]?'Umweg ':'Brücke ')+BRUECKEN[w][2])
}
function revBote(e,g,dt){
 const d=revD(g);
 if(e.fertig)return true;
 if(!d||!d.frei){e.fertig=true;return true}
 const halt=d.sturm||(g.anlage?!lieferRoute(g)[0]:revWeg(g)===undefined);
 const [x,z,y]=g.weg[halt?2:0];
 if(!halt&&Math.hypot(x-e.x,z-e.z)<5){
   d.lager=true;d.lieferung=fdSchicht();e.fertig=true;
   if(g.anlage&&d.hilfe&&d.hilfe!==3){
     const ersatz=3&~d.hilfe;d.hilfe|=ersatz;revGruppe(g,true,ersatz)
   }
   merke();
   revInfo(g.name+' · Der Bote hat die Kiste am Schild abgestellt.');return true
 }
 if(Math.hypot(x-e.x,z-e.z)>3){
   walkTo(e,x,y,z,8,dt);e.walk+=dt*6;
   if(e.vx||e.vz)e.yaw=Math.atan2(-e.vx,-e.vz)
 }else e.vx=e.vz=0;
 e.vy-=60*dt;e.near=nearOf(e,4);move(e,dt,1.2,7);return true
}
function revBild(){
 for(const g of REVIER){
  const [x,z,y]=g.weg[0];if(Math.hypot(x-cx0,z-cz0)>200)continue;
  if(g.bote?.hp>0){
   const b=g.bote;
   cube(b.x-Math.sin(b.yaw)*1.6,b.y+3.3,b.z-Math.cos(b.yaw)*1.6,2.5,1.8,1.7,qy(b.yaw),[.47,.26,.12])
  }
  const c=[[.54,.12,.05],[.05,.34,.65],[.07,.54,.24]][revSeite(g)];
  cube(x,y+4,z,.31,8,.31,QT,[.2,.23,.22]);
  cube(x,y+7,z,10.2,2,.36,QT,c);
  cube(x,y+8.22,z,1.3,.22,.46,QT,c,2);
  if(revD(g)?.lager&&(g.anlage||revWeg(g)!==undefined)){
   cube(x+2,y+1,z,3.2,2,2.4,QT,[.32,.22,.12]);
   for(const a of [1,3])cube(x+a,y+1,z,.17,2.12,2.52,QT,c)
  }
 }
}
function revBuch(T){
 for(const g of REVIER){
  const d=revD(g),[x,z]=g.weg[0];
  if(g.anlage){T(g.name+' · '+lieferStatus(g),'hell');T(x+' / '+z+' · '+lieferText(g));continue}
  T(revZeile(g),'hell');T('Schild bei '+x+' / '+z+' · '+(d?.frei?d.sturm?'Gegenangriff':d.lager?'Vorräte am Posten':g.bote?'Bote unterwegs':'Lieferung abgeholt':d?.hilfe?'Unterstützung im Einsatz':d?.ruf?'Streife gefallen':TALRAT[g.f]+' ab Ruf +2'));
 }
 T('Brücken','hell');
 REVT.br.slice(1).forEach((b,i)=>T('Fluss bei '+BRUECKEN[i+1][2]+' · '+(b.zu?'unterbrochen':'passierbar'),b.zu?'rot':'gut'));
 T(HABE.still?HABE.warnnetz?'Lokales Warnnetz aktiv':'Mast ausgefallen. Mit Ilses Hilfe oder Behns Akku am Schild Ersatz anschließen.':'Mast aktiv · Die Direktion kann Verstärkung koordinieren.','hinweis');
 T('E am Schild für Hilfe oder Vorräte. Nach dem Kapitelwechsel können bei deiner Rückkehr Angreifer anrücken.')
}
