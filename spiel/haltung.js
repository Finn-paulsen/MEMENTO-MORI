'use strict';
// Bewegungen der Hände, unabhängig von Zielrichtung und Treffern.
function waffenHaltung(v,w,O,q,dt){
  const speed=Math.hypot(pl.vx,pl.vz),ease=1-Math.exp(-dt*10);
  const schritt=clamp(speed/22,0,1)*(pl.ground?1:0);
  v.gang=(v.gang||0)+(schritt-(v.gang||0))*ease;
  v.atem=(v.atem||0)+dt*(1.56+v.gang*.84);
  const seite=clamp((pl.vx*Math.cos(pl.yaw)-pl.vz*Math.sin(pl.yaw))/27,-1,1);
  v.neige=(v.neige||0)+(seite-(v.neige||0))*ease;
  if(pl.ground&&v.fall<-12)v.land=Math.min(.16,-v.fall*.004);
  v.fall=pl.vy;v.land=(v.land||0)*Math.exp(-dt*9);
  const ruhe=1-v.ziel*.92,amplitude=(1-v.gang*.7)*ruhe;
  const druck=v.rz*(w===4?.27:w===3?.22:.14);
  O[1]+=.014*Math.sin(v.atem)*amplitude-v.land;
  O[0]+=.009*Math.cos(v.atem*.5)*amplitude-v.neige*.037*ruhe;
  O[2]+=.018*v.gang*Math.sin(pl.bob*2)*ruhe;
  const roll=v.neige*.061*ruhe+druck+.013*Math.sin(pl.bob*.5)*v.gang*ruhe;
  // Kurzer Blick über die Seite des Modells. Die Hände folgen derselben Drehung.
  const lauf=keys.ShiftLeft&&pl.ground&&!zoom&&!mouse&&lade<=0&&speed>23&&pl.cool<=0;
  v.sprint=(v.sprint||0)+((lauf?1:0)-(v.sprint||0))*ease;
  const s=v.sprint;
  O[0]-=s*(.22+.09*Math.sin(pl.bob));O[1]-=s*(.18+.04*Math.cos(2*pl.bob));
  q=qmul(q,qmul(qy(.38*s),qz(-.28*s)));
  const ansehen=w!==3&&keys.KeyI&&!mouse&&!zoom&&lade<=0&&pl.cool<=0&&!DLG&&v.la<.08?1:0;
  v.blick=(v.blick||0)+(ansehen-(v.blick||0))*(1-Math.exp(-dt*(ansehen?6:15)));
  const f=v.blick;
  O[0]-=.12*f;O[1]+=.22*f;O[2]-=.26*f;
  const drehen=qmul(qy(.59*f),qx(.17*f));
  return qmul(drehen,qmul(q,qz(roll-f*(.52+.08*Math.sin(v.atem)))))
}
function magazinText(w){
  if(lade>0)return 'Nachladen  '+Math.round(100*clamp(1-lade/(pl.wp===3?PIS.dauer:w.rl),0,1))+' %';
  return mg[pl.wp]+' / '+vor[pl.wp]
}
