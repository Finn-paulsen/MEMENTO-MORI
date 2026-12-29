'use strict';
// In Weltvoxeln, vier pro Meter. Nur Laufzeitdaten, keine Speicherung mitten im Griff.
const GRIFF={zug:null,hand:null,sprung:false,land:0,kante:null,leitern:[]};
function leiternBau(){
  // x, Boden, Vorderkante, Dachhöhe. Sprossen gehören zur zerstörbaren Welt.
  for(const [x,y,z,oben] of [[1142,34,1007,119],[1209,34,1007,89],[1449,42,149,70],[1679,30,1480,64]]){
    // Dachkante am Ausstieg von �berstehenden Fensterb�ndern befreien.
    box(x-1,oben,z-4,x+2,oben+7,z,0);
    for(const a of [-2,2])box(x+a,y,z,x+a,oben-1,z,STEEL);
    for(let i=y+1;i<oben;i+=2)box(x-1,i,z,x+1,i,z,GELB);
    for(let i=y+2;i<oben;i+=8)for(const a of [-2,2])box(x+a,i,z-2,x+a,i,z,STEEL);
    GRIFF.leitern.push({x,y,z,oben})
  }
}
function griffFrei(){
  return !drive&&!fly&&!FLIEG.an&&!MASCH.an&&!KRYO.in&&!PANZER.an&&!FALL.an&&!FALL.frei&&!grab&&!DLG&&!KAM.an&&!fin&&!EN.film&&!GF.an&&pl.hp>0
}
function griffBoden(x,y,z){
  const a=Math.floor(x),b=Math.floor(y-.1),c=Math.floor(z);
  return firm(a,b,c)&&!panzer(a,b,c)
}
function griffLeiter(){
  if(!griffFrei()||!pl.ground)return;
  for(const l of GRIFF.leitern){
    if(Math.abs(pl.x-l.x-.5)>2.6)continue;
    const oben=Math.abs(pl.y-l.oben)<.35;
    if(oben?pl.z<l.z-4||pl.z>l.z+.2:Math.abs(pl.y-l.y)>.35||pl.z<l.z+2||pl.z>l.z+5)continue;
    if(firm(l.x,oben?l.y+1+2*Math.floor((l.oben-l.y-2)/2):l.y+1,l.z))return l
  }
}
function griffTipp(){
  if(GRIFF.zug)return GRIFF.zug.l?'W hoch · S abwärts · E loslassen':'S · Griff lösen';
  if(griffLeiter())return 'E · Leiter greifen';
  if(keys.KeyW&&GRIFF.kante&&griffFrei()&&pl.ground)return 'W + Leertaste · '+(GRIFF.kante.sprung?'Übersetzen':'Hochziehen');
  return ''
}
function griffZiel(){
  const dx=-Math.sin(pl.yaw),dz=-Math.cos(pl.yaw),y=Math.floor(pl.y+.1);
  if(!pl.ground||pl.on||!griffFrei()||lade>0||pl.swing>0||pl.pitch<-.95)return;
  const near=nearOf(pl,13);
  for(let d=1.2;d<=4.2;d+=.25){
    const x=pl.x+d*dx,z=pl.z+d*dz,a=Math.floor(x),b=Math.floor(z);
    if(!firm(a,y+2,b))continue;
    let h=y+3;
    while(h<=y+9&&firm(a,h,b))h++;
    if(h>y+9||panzer(a,h-1,b))return;
    // Eine tragfähige Kante und Platz für Arme, Kopf und den gesamten Weg sind nötig.
    const boden=t=>griffBoden(pl.x+t*dx,h,pl.z+t*dz);
    if(!boden(d)||!boden(d+.4))return;
    const sprung=h-y<=5&&!boden(d+2.6)&&keys.ShiftLeft;
    const dist=d+(sprung?4.1:1.55);
    if(!sprung&&!boden(dist))return;
    const zielX=pl.x+dist*dx,zielZ=pl.z+dist*dz;
    if(sprung&&!hitBox(zielX,y-.3,zielZ,1,1,near))return;
    for(let t=pl.y;t<h+.2;t+=.4)if(hitBox(pl.x,t,pl.z,1.1,6.9,near))return;
    for(let t=0;t<=dist+.35;t+=.35)if(hitBox(pl.x+dx*Math.min(t,dist),h+.06,pl.z+dz*Math.min(t,dist),1.1,7.3,near))return;
    return {x:pl.x,y:pl.y,z:pl.z,h,dx,dz,d,dist,sprung,t:0,dauer:sprung?.49:.43+(h-y)*.058}
  }
}
function griffLos(){
  GRIFF.zug=null;GRIFF.kante=null;pl.on=null;pl.ground=false;pl.vy=Math.min(0,pl.vy)
}
function griffBedien(c,richtung){
  if(GRIFF.zug||GRIFF.hand)return;
  if(!griffFrei()||lade>0||c.typ==='zeiger'){bedien(c,richtung);return}
  GRIFF.hand={c,t:0,aktiv:false,richtung};
}
function griffTaste(){
  if(GRIFF.zug){if(GRIFF.zug.l)griffLos();return}
  if(GRIFF.hand)return;
  if(griffFrei()){
    const c=pz=pzSuche();
    if(c&&c.typ!=='zeiger'&&!PINF.an&&lade<=0){
      griffBedien(c,1);return
    }
    const l=griffLeiter();
    if(l){
      GRIFF.zug={l,t:0,x:pl.x,y:pl.y,z:pl.z,oben:pl.y>l.y+1,phase:0};
      GRIFF.sprung=true;return
    }
  }
  use()
}
function griffAktion(dt){
  const g=GRIFF,a=g.hand;
  if(!keys.Space)g.sprung=false;
  g.land*=Math.exp(-dt*11);
  if(a){
    a.t+=dt;
    if(!griffFrei()||a.t>.41||a.c.weg){g.hand=null;return}
    if(!a.aktiv&&a.t>=.18){
      if(a.c!==pzSuche()||!V[a.c.at]){g.hand=null;return}
      a.aktiv=true;bedien(a.c,a.richtung);
      if(Math.hypot(pl.x-a.c.x,pl.z-a.c.z)>16)g.hand=null
    }
  }
}
const griffS=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
function griffSchritt(dt){
  const g=GRIFF;
  if(!griffFrei()){g.zug=null;g.kante=null;return false}
  if(!g.zug){
    if(tick%12===0)g.kante=pl.ground&&keys.KeyW?griffZiel():null;
    if(g.hand||g.sprung||!keys.KeyW||!keys.Space||!pl.ground)return false;
    g.zug=griffZiel();
    if(!g.zug)return false;
    g.sprung=true;zoom=false;ton('leder',undefined,0,0,{v:.38})
  }
  const a=g.zug,l=a.l;
  if((!l&&keys.KeyS)||a.alt&&Math.hypot(pl.x-a.alt[0],pl.y-a.alt[1],pl.z-a.alt[2])>.5){griffLos();return false}
  a.t+=dt;
  let x,y,z,fertig=false;
  if(l){
    const oben=l.oben,unten=l.y,X=l.x+.5,Z=l.z+3.15;
    if(a.phase===0){
      const f=griffS(a.t/.32);
      x=a.x+(X-a.x)*f;y=a.y;z=a.z+(Z-a.z)*f;
      if(f===1)a.phase=1
    }else if(a.phase===1){
      x=X;z=Z;
      const dir=Number(!!keys.KeyW)-Number(!!keys.KeyS);
      y=clamp(pl.y+dir*dt*(dir>0?7:9),unten+.01,oben+.01);
      const rung=clamp(Math.floor((y+3-unten)/2),0,Math.floor((oben-unten-2)/2));
      if(!firm(l.x,unten+1+rung*2,l.z)){griffLos();return false}
      if(a.rung!==rung){a.rung=rung;ton('leder',undefined,0,0,{v:.31,min:.15})}
      if(dir>0&&y>=oben&&griffBoden(X,oben,l.z-2.55)){a.phase=2;a.t=0}
      if(dir<0&&y<=unten+.02)fertig=true
    }else{
      x=X;y=oben+.01;z=Z-5.7*griffS(a.t/.43);fertig=a.t>=.43
    }
  }else{
    if(!griffBoden(a.x+a.dx*a.d,a.h,a.z+a.dz*a.d)){griffLos();return false}
    const t=Math.min(1,a.t/a.dauer),f=griffS((t-.12)/.49),w=griffS((t-.61)/.39);
    x=a.x+a.dx*a.dist*w;z=a.z+a.dz*a.dist*w;
    y=a.y+(a.h+.06-a.y)*f+.32*Math.sin(w*Math.PI);
    fertig=t>=1
  }
  if(hitBox(x,y,z,1.1,6.9,nearOf(pl,8))){griffLos();return false}
  pl.x=x;pl.y=y;pl.z=z;a.alt=[x,y,z];pl.on=null;pl.ground=false;pl.vx=pl.vy=pl.vz=0;
  const neigung=l?.07*Math.sin(y*1.57):.58*Math.sin(Math.PI*Math.min(1,a.t/a.dauer));
  pl.eye+=(y+6.3-neigung-pl.eye)*(1-Math.exp(-27*dt));
  if(fertig){
    griffLos();pl.ground=hitBox(x,y-.15,z,1.1,6.9);
    if(a.sprung){pl.vx=a.dx*12;pl.vz=a.dz*12}
    g.land=.14;ton('leder',undefined,0,0,{v:.52})
  }
  return true
}
// Griffpunkte in Kamerakoordinaten. Vorhandene Hände und Unterarme aus dem Waffenmodell.
function griffPose(base){
  const g=GRIFF,a=g.zug,b=g.hand;
  if(!a&&!b)return null;
  const inv=[-base[0],-base[1],-base[2],base[3]];
  function hand(s){
    const li=s<0;
    let x=.83*s,y=-1.52,z=-1.35,roll=s*.36,typ=li?'stuetz':'stuetzR';
    if(b){
      const t=b.t,f=griffS(t/.18)*(1-griffS((t-.23)/.18)),c=b.c;
      if(li){y-=.16*f;x-=.35*f}
      else{
        const p=qrot(inv,c.x-pl.x,c.y-pl.eye,c.z-pl.z);
        const hebel=c.typ==='hebel',rad=c.typ==='rad'||c.typ==='regler';
        const k=griffS((t-.14)/.13);
        x+=(clamp(p[0],-.75,1)-x)*f;
        y+=(clamp(p[1],-.65,.4)-y+(hebel?.47*(.5-k):0))*f;
        z+=(clamp(p[2]+.38,-2.68,-1.23)-z)*f;
        roll-=f*(rad?1.65*k*b.richtung:hebel?.78:.32);typ=rad||hebel?'faust':'abzug'
      }
    }else if(a.l){
      const phase=(pl.y-a.l.y)*Math.PI/2+s*Math.PI/2;
      const f=a.phase===2?1-griffS(a.t/.43):griffS(a.t/.22);
      x=s*.86;y=-1.65+(1.24+.56*Math.sin(phase))*f;z=-1.66-.34*Math.cos(phase);
      typ=li?'faustL':'faust';roll=s*.91
    }else{
      const t=a.t/a.dauer,f=griffS((t-(li?0:.055))/.19)*(1-griffS((t-.68)/.29));
      const p=qrot(inv,a.x+a.dx*a.d-pl.x,a.h-pl.eye,a.z+a.dz*a.d-pl.z);
      x+=f*(clamp(p[0],-.55,.55)+s*.1);
      y+=(clamp(p[1],-.8,.46)-y)*f;
      z+=(clamp(p[2],-2.45,-1.38)-z)*f;
      roll+=s*f*.76
    }
    return [typ,[x/WE,y/WE,z/WE],roll]
  }
  return {re:hand(1),li:hand(-1)}
}
