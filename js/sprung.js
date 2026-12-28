'use strict';
// Höhen einschließlich Anzeige immer relativ zum höchsten festen Untergrund oder Wasser.
function sprungHoehe(){
  const boden=bodenY(pl.x,pl.y-1,pl.z,H);
  return Math.max(0,pl.y-Math.max(boden,WL))
}
function sprungStart(){
  Object.assign(FALL,{an:false,frei:true,reserve:false,auf:0,zeit:0,neigung:0});
  if(sprungHoehe()<75)schirmAuf();
  else ichSag('fall',1.3)
}
function schirmAuf(){
  FALL.frei=false;FALL.an=true;FALL.auf=0;
  pl.vy=Math.max(pl.vy,-30);
  ruck+=.08;ton('leder',undefined,0,0,{v:1,r:.8})
}
function sprungTaste(){
  if(FALL.frei){schirmAuf();return true}
  if(!FALL.an)return false;
  if(sprungHoehe()>82&&!FALL.reserve){
    FALL.an=false;FALL.frei=true;FALL.reserve=true;FALL.auf=0;
    ton('leder',undefined,0,0,{v:.75})
  }
  return true
}
function sprungEnde(){
  Object.assign(FALL,{an:false,frei:false,auf:0,reserve:false,zeit:0});
  $('#sprung').hidden=true
}
function sprungStep(dt){
  const s=FALL;
  if(pl.ground||drive||FLIEG.an||MASCH.an||pl.hp<=0||fly||wet(pl.x,pl.y+2,pl.z)){
    if(s.an||s.frei||s.zeit)sprungEnde();
    return
  }
  if(!s.an&&!s.frei){
    if(HABE.schirm&&pl.vy<-58&&sprungHoehe()>24)schirmAuf();
    else return
  }
  const h=sprungHoehe();
  s.zeit=(s.zeit||0)+dt;
  if(s.frei&&h<Math.max(39,-pl.vy*.46))schirmAuf();
  if(s.an){
    s.auf=Math.min(1,(s.auf||0)+dt*2.15);
    pl.vy=Math.max(pl.vy,-(h<10?9:15)-15*(1-s.auf)**2);
  }else pl.vy=Math.max(pl.vy,-112);
  klang('sprungwind','l_wind',undefined,0,0,s.an?.24:.74,s.an?1.12:1.75);
  const el=$('#sprung'),hinweis=s.frei?'C  ·  Schirm öffnen':s.reserve?'Reserveschirm':h>82?'C  ·  Schirm kappen':'WASD  ·  Steuern';
  const text=Math.round(h*.25)+' m   /   '+Math.max(0,-pl.vy*.25).toFixed(1)+' m/s    '+hinweis;
  if(el.textContent!==text)el.textContent=text;
  el.hidden=false
}
function sprungLenken(dt){
  const f=FALL,vor=(keys.KeyW?1:0)-(keys.KeyS?1:0),quer=(keys.KeyD?1:0)-(keys.KeyA?1:0);
  const cos=Math.cos(pl.yaw),sin=Math.sin(pl.yaw),wind=3+Math.sin(f.zeit*.9)*1.3;
  const z=f.an?10+10*vor:vor*22,x=quer*(f.an?12:19);
  const k=1-Math.exp(-dt*(f.an?2.45:.73));
  pl.vx+=(cos*x-sin*z+wind-pl.vx)*k;
  pl.vz+=(-sin*x-cos*z+1.4-pl.vz)*k;
  f.neigung=(f.neigung||0)+(quer*.17+.032*Math.sin(f.zeit*2)-(f.neigung||0))*(1-Math.exp(-dt*5))
}
function schirmBild(){
  const s=FALL;if(!s.an||!s.auf)return;
  const k=s.auf*(2-s.auf),q=qmul(qy(pl.yaw),qz(s.neigung||0));
  const punkt=(x,y,z)=>{const a=qrot(q,x,y,z);return [pl.x+a[0],pl.eye+a[1],pl.z+a[2]]};
  const leine=(A,B,d=.014,c=[.36,.34,.29])=>{
    const x=B[0]-A[0],y=B[1]-A[1],z=B[2]-A[2],l=Math.hypot(x,y,z);
    cube(A[0]+x/2,A[1]+y/2,A[2]+z/2,d,d,l,qmul(qy(Math.atan2(x,z)),qx(-Math.asin(y/l))),c,0)
  };
  const griff=seite=>{
    const r=qrot(qmul(qy(pl.yaw),qx(pl.pitch)),seite*(1.46-.31*k),-.91+.58*k-.86*(s.neigung||0)*seite*k,-1.62);
    return [pl.x+r[0],pl.eye+r[1],pl.z+r[2]]
  };
  const halten=WB.ok&&!mouse&&!zoom&&lade<=0&&pl.cool<=0;
  const ring=seite=>punkt(seite*2.7,3.8,-1.7);
  for(const seite of [-1,1]){
    const a=halten?griff(seite):punkt(seite*1.35,-1,-.8),b=ring(seite);
    leine(a,b,.085,[.058,.064,.073]);
    leine(a,[a[0]*.78+b[0]*.22,a[1]*.78+b[1]*.22,a[2]*.78+b[2]*.22],.115,[.83,.21,.045]);
    cube(...b,.16,.28,.16,q,[.42,.4,.36],-.6)
  }
  for(let i=-8;i<=8;i++){
    const a=i*.131,X=Math.sin(a)*16*k,Y=4+Math.cos(a)*13*k;
    const c=Math.abs(i)>=6||Math.abs(i)<=1?[.67,.074,.026]:[.86,.8,.65];
    const r=qmul(q,qz(-a));
    for(let j=-1;j<=1;j++){
      const p=punkt(X,Y-.41*j*j,j*3.47);
      cube(...p,2.24*k,.64*k,3.64,qmul(r,qx(j*.22)),c,0)
    }
    const p=punkt(X,Y-.75,-4.76);
    cube(...p,1.63*k,.52*k,.14,r,[.11,.073,.042],0);
    if(i%2===0)for(const z of [-3.8,3.8])leine(ring(i<0?-1:1),punkt(X,Y-.75,z))
  }
}
