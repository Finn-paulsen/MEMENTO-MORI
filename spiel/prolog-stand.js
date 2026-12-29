'use strict';
/* Speichern im Bunker. Der Fortschritt steht ohnehin in HABE, hier kommen die Stelle und das Weiterspielen dazu.
   HABE.pr {p:[x,y,z,yaw], wp, hp} ist die letzte Stelle, an der du sicher standest */
const PR={lad:null,t:0,m:0};
const prDrin=()=>mission===0&&!HABE.wach&&!KRYO.in&&!!HABE.kap_1&&!wiese;
// Gibt es einen angefangenen Bunker?
const prStand=w=>!!(w&&w.habe&&w.habe.kap_1&&!w.habe.wach);
function prSicher(){
  if(!pl.ground||pl.hp<30||KALT.fahrt||KALT.tor>0&&KALT.tor<10||DLG||KAM.an)return false;
  if(enPumpe(pl.x,pl.z)&&!HABE.bv_trenn||EL.gas>0||WEST07.alarm>0)return false;
  for(const e of foes)if(e.hp>0&&!e.ziv&&(e.see||e.m==='jagt')&&Math.hypot(e.x-pl.x,e.z-pl.z)<60)return false;
  return !hitBox(pl.x,pl.y+.1,pl.z,1.1,6.9);
}
function prStep(dt){
  if((PR.t-=dt)>0)return;PR.t=1;if(!prDrin()||!running||!prSicher())return;
  const r=v=>Math.round(v*100)/100;HABE.pr={p:[pl.x,pl.y,pl.z,pl.yaw].map(r),wp:pl.wp,hp:Math.round(pl.hp)};
  if(++PR.m>=10){PR.m=0;merke()}
}
// Vor kryoStand: Ausrüstung und Stelle zurückholen, damit Korb und Tore dazu passen
function prHole(){
  hole();const w=PR.lad,p=HABE.pr?.p,k=KAPS[0];(w.has||[]).forEach((v,i)=>{pl.has[i]=!!v});if(HABE.kryo)pl.has[0]=true;if(HABE.bv_waffe)pl.has[3]=true;
  const gut=p&&p.length===4&&p.every(Number.isFinite)&&p[1]>1&&!hitBox(p[0],p[1]+.1,p[2],1.1,6.9);
  const [x,y,z,yaw]=gut?p:[k.x+5.2,KY+.08,k.z+.5,-Math.PI/2];Object.assign(pl,{x,y:y+.03,z,yaw,pitch:0,vx:0,vy:0,vz:0,hp:Math.max(60,HABE.pr?.hp||100)});pl.eye=pl.y+6.3;
}
// Nach kryoStand: angefangene Ereignisse zu Ende bringen
function prWeiter(){
  PR.lad=null;PR.m=0;const wp=HABE.pr?.wp;pl.wp=wp>=0&&pl.has[wp]?wp:pl.has[3]?3:pl.has[0]?0:-1;lines=[];blend=1.4;blendC=[.75,.9,1];if(HABE.bv_lampe)LAMPE.an=true;
  const nur=(t,f)=>{const n=FD.nr;spaeter(t,()=>{if(n===FD.nr&&bwHier()&&!KRYO.in)f()})};
  if(HABE.kryo){BW.start=true;if(!HABE.bv_los)nur(5,()=>{if(enSecu())bwLos();else{BW.gesagt.schlaf=1;bwSag('WACHEINHEIT 07-D OHNE STROM. STROMKREIS SICHERHEIT ERFORDERLICH.',5)}})}
  if(HABE.tief?.band&&!BUCH['Die Sieben'])nur(4,wwEcho);
  say('Weiter im Bunker. Alles ist so, wie du es verlassen hast.',4);
}
addEventListener('pagehide',()=>{if(start.did&&prDrin())merke()});
