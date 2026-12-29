'use strict';
// Alarmkasten, Bodenhöhe, Sammelpunkt der Reserve. Kein Nachspawnen.
const WACHNETZ=[
 ['archiv','Schichtarchiv',1111,82,340,1045,347],
 ['nord','Nordstellung',1464,42,183,1575,162],
 ['kern','Kernkraftwerk',1711,30,1407,1817,1481],
 ['villa','Thorns Villa',1827,48,448,1938,493],
 ['insel','Insel 09',250,31,2820,238,2700],
 ['deck','Kranich',914,53,2830,904,2726]
].map(([id,name,x,y,z,rx,rz])=>({id,name,x,y,z,rx,rz,team:[]}));
const wachAktiv=e=>e&&e.hp>0&&!e.auf&&!e.ko&&!e.frei&&!e.freund&&!e.ziv&&!e.eis&&!(e.flieht>0||e.taumel>0||e.burn>0);
const wachBereit=a=>!(a.gebiet&&revD(a.gebiet)?.frei)&&!HABE.alarmAus?.[a.id]&&V[a.pult.at]===RED&&!a.pult.weg;
const wachNormal=e=>!e.art&&!e.boss&&!e.freund&&!e.ziv&&!e.frei&&!e.ko&&!e.streife&&!e.hg&&!e.eden&&!e.kap&&(!!e.wache||['saw','tower','quarry','bahn','stahl','hafen','flug'].includes(e.k));
const SICHER_ZUSTAND=['normal','verdacht','suche','alarm','kampf'];
function sicherZustand(e){return SICHER_ZUSTAND[e.sicherZustand||0]}
function sicherSicht(e,l){
  if(!wachNormal(e))return l<240;
  const breite=e.sicherZustand>=3?.82:.61;
  const dx=-Math.sin(e.yaw)*(pl.x-e.x)-Math.cos(e.yaw)*(pl.z-e.z);
  return dx/(l||1)>breite;
}
function sicherAkustik(e,r,stark){
  if(!wachNormal(e)||e.auf||e.ko||e.frei)return;
  const d=Math.hypot(e.x-pl.x,e.z-pl.z);
  if(d>r||Math.abs(e.y-pl.y)>(r>100?17:12))return;
  e.lk=[pl.x,pl.y,pl.z];e.tx=pl.x;e.tz=pl.z;e.wait=stark?7:4;e.sus=Math.max(e.sus||0,stark?32:18);
  e.sicherZustand=stark?3:1;
  if(stark)e.alert=Math.max(e.alert||0,8);
}
function sicherStep(e,dt,dist){
  if(!wachNormal(e))return;
  if(e.see){
    e.sicherZustand=e.alert>0&&dist<55?4:3;
    e.sicherVerschwunden=0;
    return;
  }
  if(e.lk&&e.sicherZustand>=3){
    e.sicherVerschwunden=(e.sicherVerschwunden||0)+dt;
    if(e.sicherVerschwunden>10){e.sicherZustand=2;e.lk=null;e.sicherVerschwunden=0;e.sus=Math.max(e.sus||0,12)}
  }else if(e.sicherZustand===2&&(e.sus||0)<8){
    e.sicherZustand=1;e.sus=8;
  }else if(e.sicherZustand===1&&(e.sus||0)<2){
    e.sicherZustand=0;e.sus=0;e.alert=0;e.tx=e.x;e.tz=e.z
  }
}
function sicherSensor(){
  if(!enSecu()||HABE.bv_kameraAus||KRYO.in||pl.y>KY+9||kryoFern(pl.x,pl.z)>45)return;
  if(Math.hypot(pl.vx,pl.vz)<5)return;
  if(!BW.d||BW.d.m==='zu')return;
  const p=[pl.x,pl.eye-1,pl.z],d=[BW.d.x-pl.x,BW.d.y+3.8-pl.eye+1,BW.d.z-pl.z],l=Math.hypot(...d);
  if(l<55&&!ray(BW.d.x,BW.d.y+3.8,BW.d.z,d[0]/l,d[1]/l,d[2]/l,l-1)){
    BW.d.lk=p;BW.d.sus=22;BW.d.alert=6;BW.d.sicherZustand=3;bwModus(BW.d,'sucht')
  }
}
function wachBau(){
 for(const a of WACHNETZ){
   const {x,y,z}=a;
   box(x-1,y,z,x+1,y+8,z,STEEL);box(x-1,y+3,z+1,x+1,y+6,z+1,RED);
   box(x-2,y+7,z,x+2,y+8,z+1,DUNKEL);
   tafelB(x+.5,y+7.98,z+2.06,'s',5,1.5,'ALARM',{fg:'#ffe79a',bg:'#7c241a',weit:100});
   a.pult=pult('knopf','alarm_'+a.id,'Alarmleitung trennen',x+.5,y+4.8,z+2.05,'s',{c:[1,.14,.04],schild:{},f:()=>{
     if(!wachBereit(a))return say('Leitung unterbrochen.',2);
     (HABE.alarmAus??={})[a.id]=true;
     wachStumm(a);merke();say(a.name+' · Leitung getrennt.'+(a.gerufen?' Die Reserve ist schon unterwegs.':''),4)
   }})
 }
}
function wachStumm(a){
 a.lauf=null;a.zeit=0;a.sirene=0;a.druck=0;
 if(a.pult)a.pult.l=wachBereit(a)?'Alarmleitung trennen':'Alarmleitung getrennt'
}
function wachReset(){
 for(const a of WACHNETZ){
   if(!a.pult)continue;
   wachStumm(a);a.gerufen=false;a.pause=0;
   for(const e of a.team){
     const [x,y,z]=e.dienst;
     Object.assign(e,{x,y,z,tx:x,tz:z,hp:100,k:'wache_'+a.id,auf:false,frei:false,ko:false,alert:0,sus:0,see:false,
       burn:0,taumel:0,flieht:0,mut:1,lk:null,way:null,vx:0,vy:0,vz:0,hink:false,takt:null,funkPause:0,cool:.85,ground:true})
   }
 }
 for(const e of foes)if(e.takt)e.takt=null
}
function wachInit(){
 for(const a of WACHNETZ){
   for(const [i,[x,z]] of [[a.x-8,a.z+9],[a.x+12,a.z+11],[a.x-5,a.z-14],[a.rx,a.rz],[a.rx+9,a.rz+3]].entries()){
     let frei=false,X,Z;
     for(let r=0;r<=24&&!frei;r+=3)for(let k=0;k<8;k++){
       X=x+Math.round(r*Math.sin(k*.785));Z=z+Math.round(r*Math.cos(k*.785));
       if(!firm(X,a.y-1,Z)||hitBox(X,a.y+.05,Z,1.6,8,bodies)||a.team.some(f=>Math.hypot(f.x-X,f.z-Z)<4))continue;
       frei=true;break
     }
     if(!frei)continue;
     const e=neuerFoe('wache_'+a.id,X,Z,i<3?13:5,{y:a.y,mut:1,ves:[.3,.16,.08],coat:[.12,.17,.19]});
     e.wache=a.id;e.reserve=i>=3;e.dienst=[X,a.y+.05,Z];a.team.push(e)
   }
 }
 wachReset()
}
function wachBild(){
 for(const a of WACHNETZ){
   if(Math.hypot(cx0-a.x,cz0-a.z)>280||!V[a.pult.at])continue;
   const an=wachBereit(a),rot=a.sirene>0||a.lauf,hell=an&&(!rot||tick%54<27);
   kugel(a.x+.5,a.y+9.6,a.z+.5,1.5,1.3,1.5,QT,!hell?[.13,.11,.08]:rot?[1,.03,.01]:[.94,.52,.06],hell?2:0)
 }
}
function wachRuf(a,e){
 a.sirene=14;a.lauf=null;a.gerufen=true;
 let n=0;
 for(const f of a.team){
   if(!wachAktiv(f)||f===e)continue;
   if(!f.see||f.alert<=0){f.lk=e.lk.slice();f.way=null}
   f.alert=Math.max(f.alert,14);f.sus=23;
   if(f.reserve){n++}
 }
 say(a.name+' · Alarm! '+(n?n+' Wachen rücken nach.':'Keine Reserve mehr.'),4)
}
function wachNetzStep(dt){
 sicherSensor();
 for(const a of WACHNETZ){
   if(!wachBereit(a)){if(a.lauf||a.sirene>0)wachStumm(a);continue}
   if(a.sirene>0){
     if(Math.floor(a.sirene*2)!==Math.floor((a.sirene-dt)*2))wachTon(a);
     a.sirene=Math.max(0,a.sirene-dt)
   }
   if(a.gerufen||Math.hypot(pl.x-a.x,pl.z-a.z)>380)continue;
   if(a.lauf){
     const e=a.lauf;
     if(!wachAktiv(e)||!e.lk||e.alert<=0||(a.zeit-=dt)<=0){e.funkPause=tick+1200;a.lauf=null;a.pause=1.5;continue}
     const d=Math.hypot(e.x-a.x-.5,e.z-a.z-4);
     if(d<2.6&&Math.abs(e.y-a.y)<2&&e.z>a.z+2&&wachKontakt(e,a)){
       if((a.druck+=dt)>.78)wachRuf(a,e)
     }else a.druck=0;
   }else if((a.pause-=dt)<=0){
     a.pause=.32;
     let dist=90;
     for(const e of a.team){
       if(!wachAktiv(e)||e.funkPause>tick||e.reserve||!e.see||!e.lk||e.alert<=0||e.hp<35)continue;
       const d=Math.hypot(e.x-a.x,e.z-a.z);
       if(d<dist){dist=d;a.lauf=e}
     }
     if(a.lauf){a.zeit=6;a.druck=0;a.lauf.way=null;say(a.name+' · Eine Wache läuft zum Alarmkasten.',3)}
   }
 }
}
// Blick vom Schützen zur zuletzt gesehenen Position. Auch lose Trümmer halten Schüsse auf.
function wachLinie(x,y,z,p,dynamisch=false){
 const u=p[0]-x,v=p[1]+5.3-y,w=p[2]-z,l=Math.hypot(u,v,w);
 if(l<1)return true;
 const dir=[u/l,v/l,w/l];
 if(ray(x,y,z,...dir,l-.4))return false;
 if(dynamisch){const h=dynRay([x,y,z],dir,l-.4);if(h&&!(drive&&h.b===akt.b))return false}
 return true
}
function wachDeckung(e,p){
 const dx=p[0]-e.x,dz=p[2]-e.z,l=Math.hypot(dx,dz)||1;
 const u=dx/l,v=dz/l;
 for(const r of [6,12,19,26])for(const s of [e.side,-e.side])for(const tief of [0,-5,5]){
   const x=e.x+v*r*s+u*tief,z=e.z-u*r*s+v*tief;
   if(!firm(Math.floor(x),Math.floor(e.y-.2),Math.floor(z))||hitBox(x,e.y+.05,z,1.4,7))continue;
   if(wachLinie(x,e.y+6.5,z,p)||wachLinie(x,e.y+3,z,p))continue;
   // Nur an eine Kante, an der ein freier Schusswinkel erreichbar ist.
   for(const d of [-4,4,-8,8]){
     const a=x+v*d,b=z-u*d;
     if(hitBox(a,e.y+.05,b,1.3,7)||!firm(Math.floor(a),Math.floor(e.y-.2),Math.floor(b))||!wachLinie(a,e.y+5.5,b,p))continue;
     let frei=true;
     for(let j=1;j<=4;j++)if(hitBox(x+v*d*j/4,e.y+.05,z-u*d*j/4,1.2,7)){frei=false;break}
     if(frei)return {x,z,a,b,phase:'hin',t:2.6}
   }
 }
}
function wachTakt(e,dt,dist){
 if(e.alert<=0&&!e.takt)return false;
 const t=e.takt??={neu:0,angst:0,deck:null};
 const a=e.wache&&WACHNETZ.find(q=>q.id===e.wache);

 if(e.alert<=0||!e.lk){t.deck=null;t.angst=0;return false}
 const p=e.lk;
 if(e.see&&dist<44&&pl.wp>0&&!drive&&e.hp<48){
   const f=fwd(),l=Math.hypot(e.x-pl.x,e.y+5-pl.eye,e.z-pl.z);
   const blick=((e.x-pl.x)*f[0]+(e.y+5-pl.eye)*f[1]+(e.z-pl.z)*f[2])/(l||1);
   if(blick>.977&&wachLinie(e.x,e.y+5.5,e.z,[pl.x,pl.y,pl.z],true)){
     const hilfe=foes.some(o=>o!==e&&o.k===e.k&&wachAktiv(o)&&Math.hypot(o.x-e.x,o.z-e.z)<38&&Math.abs(o.y-e.y)<9);
     t.angst+=dt*(hilfe?(e.hp<20?.45:0):1);
     if(t.angst>.65+e.hp*.012){
       e.auf=true;if(e.wache)lieferVerlust(e);e.alert=0;e.see=false;e.lk=e.way=t.deck=null;e.vx=e.vz=0;
       ton('schlag_metall',e.x,e.y,e.z,{v:.65});say('Eine Wache ergibt sich. E in der Nähe zum Ansprechen.',3);
       return true
     }
   }else t.angst=0
 }else t.angst=0;
 if(a?.lauf===e){
   t.deck=null;wachLauf(e,a.x+.5,a.y,a.z+4,dt,18);return true
 }
 if(!t.deck&&e.see&&dist>12&&dist<125&&e.ground&&(t.neu-=dt)<=0&&wachBudget>0){
   wachBudget--;t.neu=1.4+R()*.8;t.deck=wachDeckung(e,p)
 }
 const q=t.deck;if(!q)return false;
 q.t-=dt;
 const nah=Math.hypot(e.x-q.x,e.z-q.z)<2;
 if(dist<9||Math.hypot(e.x-q.x,e.z-q.z)>35||!firm(Math.floor(q.x),Math.floor(e.y-.2),Math.floor(q.z))||wachLinie(q.x,e.y+6.5,q.z,p)||q.t<=0&&q.phase==='hin'){
   t.deck=null;return false
 }
 if(q.phase==='hin'&&nah){q.phase='warten';q.t=.45+R()*.55}
 if(q.phase==='warten'&&q.t<=0){q.phase='zeigen';q.t=1.6}
 if(q.phase==='zeigen'&&q.t<=0){q.phase='hin';q.t=2}
 if(q.phase==='zeigen'&&e.see&&wachLinie(e.x,e.y+5.5,e.z,p,true)){
   e.vx=e.vz=0;return false
 }
 if(q.phase==='warten')e.vx=e.vz=0;
 else wachLauf(e,q.phase==='zeigen'?q.a:q.x,e.y,q.phase==='zeigen'?q.b:q.z,dt,16);
 return true
}
let wachBudget=0;
function wachLauf(e,x,y,z,dt,speed){
 if(Math.hypot(e.x-x,e.z-z)<1.6||!walkTo(e,x,y,z,speed,dt))e.vx=e.vz=0;
 if(e.vx||e.vz)e.yaw=Math.atan2(-e.vx,-e.vz)
}


// Kurzer lokaler Sirenenimpuls über den Effektbus, inklusive Entfernung und Wänden.
function wachTon(a){
 if(!AC)return;
 if(!TB.wachruf){
   const b=AC.createBuffer(1,Math.floor(AC.sampleRate*.46),AC.sampleRate),d=b.getChannelData(0);
   let phase=0;
   for(let i=0;i<d.length;i++){
     const t=i/d.length;
     phase+=6.283*(485+290*t)/AC.sampleRate;
     d[i]=.21*Math.min(1,t*20,(1-t)*10)*(Math.sin(phase)+.23*Math.sin(phase*3))
   }
   TB.wachruf=[b]
 }
 ton('wachruf',a.x,a.y+8,a.z,{id:a.id,ref:72,str:0,roh:true})
}
function wachKontakt(e,a){
 const x=a.pult.x-e.x,z=a.pult.z-e.z,l=Math.hypot(x,z);
 return l<4.2&&(l<.5||!ray(e.x,e.y+5,e.z,x/l,0,z/l,l-.2))
}

// Schüsse am Wachplatz verraten eine Richtung. Die Reserve verlässt den Platz
// erst nach bestätigtem Alarm, eigenem Sichtkontakt oder einem direkten Treffer.
function wachGeraeusch(e){
 if(!e.wache||!e.reserve||e.alert>0)return false;
 e.sus=12;
 e.yaw=Math.atan2(e.x-pl.x,e.z-pl.z);
 return true
}
function wachSchuss(e){
 const p=[pl.x,pl.y,pl.z];
 if(!wachLinie(e.x,e.y+5.5,e.z,p,true))return false;
 const x=pl.x-e.x,z=pl.z-e.z,d=x*x+z*z;
 for(const f of foes){
   if(f===e||f.hp<=0||Math.abs(f.x-e.x)>92||Math.abs(f.z-e.z)>92)continue;
   const t=((f.x-e.x)*x+(f.z-e.z)*z)/d;
   if(t<=0||t>=1)continue;
   const y=e.y+5.5+(pl.eye-1-e.y-5.5)*t;
   if(y>=f.y&&y<=f.y+(f.auf?4:7)&&Math.hypot(e.x+t*x-f.x,e.z+t*z-f.z)<1.55)return false
 }
 return true
}
