'use strict';
/* Ein Physikschritt (60 pro Sekunde) */
function wake(o){return o.rb.isEnabled()&&!o.rb.isSleeping()}
function sync(o){o.pp=o.p;o.pq=o.q;if(o.rb.isSleeping())return;const t=o.rb.translation(),r=o.rb.rotation(),v=o.rb.linvel();o.p=[t.x,t.y,t.z];o.q=[r.x,r.y,r.z,r.w];o.v=[v.x,v.y,v.z]}
let plHit=0;
function physStep(){
  const t0=performance.now();
  // Etwas Großes hängt in der Luft und wartet auf den Boden darunter: der geht vor
  for(const b of bodies)if(b.wait&&b.n>4000&&!b.br){let z=true;umher(b,ci=>{if(pdirty.has(ci)&&z){pbuild(ci);z=performance.now()-t0<9}});break}
  for(const ci of pdirty){pbuild(ci);if(performance.now()-t0>2)break}
  {let n=0;for(const ci of kdirty){kbuild(ci);if(++n>1)break}}
  for(const b of bodies){if(!b.wait)continue;let ok=true;umher(b,ci=>{if(b.br){if(!kch.has(ci)){if(performance.now()-t0<5)kbuild(ci);else ok=false}}else if(pdirty.has(ci)||!pch.has(ci))ok=false});if(ok){b.wait=false;b.rb.setEnabled(true);if(b.nap)b.rb.sleep()}}
  for(const b of bodies)if(b.rb&&wake(b))around([b.p[0]+b.v[0]*.04,b.p[1]+b.v[1]*.04,b.p[2]+b.v[2]*.04],b.rad+1.5,ci=>{if(b.br){if(!kch.has(ci))kbuild(ci)}else if(!pch.has(ci))pbuild(ci)});
  // Fällt etwas Großes, wird der Boden darunter schon vorbereitet
  for(const b of bodies)if(b.n>1500&&!b.br&&!b.keep&&b.rb&&wake(b)){let ok=false;around([b.p[0],b.p[1]-b.rad*.5,b.p[2]],b.rad+10,ci=>{if(!ok&&!kch.has(ci)){kbuild(ci);ok=true}});if(ok)break}
  for(const g of rags)if(wake(g.parts[0]))around(g.parts[0].p,7,ci=>{if(!pch.has(ci))pbuild(ci)});
  const c=MMHost.spielPosition(),o=PB.translation();if(Math.hypot(c.x-o.x,c.y-o.y,c.z-o.z)>10)PB.setTranslation(c,true);PB.setNextKinematicTranslation(c);
  MMHost.spielAntrieb();{const t=performance.now();PW.step();const d=performance.now()-t;pwT=Math.max(d,pwT*.97);const n=pwT>9?1:pwT>4?2:4;if(n!==pwN){pwN=n;PW.numSolverIterations=n}}plHit-=HZ;
  for(const g of rags){g.age+=HZ;for(const p of g.parts)sync(p)}
  for(const b of bodies.slice()){if(!b.rb||b.wait)continue;if(b.rb.isSleeping()){b.pp=b.p;b.pq=b.q;b.v=[0,0,0];continue}const v0=b.v;sync(b);mat(b);b.age+=HZ;b.own-=HZ;if(b.p[1]<-30){kill(b);continue}if(pwT>6&&!b.keep&&b.age>1&&!(grab&&grab.b===b)){b.ruhe=Math.hypot(...b.v)<3.2?(b.ruhe||0)+1:0;if(b.ruhe>10){b.ruhe=0;b.rb.sleep();continue}}
    const dv=Math.hypot(b.v[0]-v0[0],b.v[1]-v0[1]+1,b.v[2]-v0[2]),sp=Math.hypot(...v0);
    if(dv>10&&b.n>900&&!b.keep&&b.age-(b.fxT||-9)>1.2){b.fxT=b.age;fxPlay('einsturz',b.p[0],b.p[1]-b.h*.35,b.p[2],clamp(b.rad*.7,6,16))}
    if(dv>8&&b.mass>25){const m=Math.min(7,1+b.n/450);for(let i=0;i<m;i++)puff(b.p[0]+(R()-.5)*b.gw*.7,b.p[1]-b.h*.4+1,b.p[2]+(R()-.5)*b.d*.7,(R()-.5)*22,3+R()*7,(R()-.5)*22,3+Math.min(8,b.n/200)*R(),6,1.2+R()*1.4,DUST,.34);MMHost.aufprall(b,dv)}else if(dv>4&&b.mass>8&&live)MMHost.aufprall(b,dv)
    MMHost.spielTreffer(b,sp,v0);
    if(dv>12&&b.n>450&&b.gen<3&&!b.keep&&!(b.radfrei&&b.t0<26))crack.push(b)}
  if(crack.length){let w=0;for(const b of bodies)if(b.rb&&!b.wait&&wake(b))w++;const c=crack.shift();if(w<34||c.n>5000)fracture(c)}
  if(bodies.length>150){let w=null;for(const b of bodies)if(b.rb&&!b.keep&&b.rb.isSleeping()&&Math.hypot(b.p[0]-MMHost.pl.x,b.p[2]-MMHost.pl.z)>30&&(!w||b.n<w.n))w=b;if(w){const m=Math.min(30,w.n);crumble(w,0,w.X,w.Y,w.Z,w.M,m);kill(w)}}}
// Wird ein Schritt teuer, läuft die Physik kurz langsamer, statt das Bild anzuhalten
let live=false,physMs=0,physN=0;
function stepPhys(dt){pacc+=dt;while(pacc>=HZ-1e-6){if(live&&physN&&physMs>7){pacc=0;break}pacc-=HZ;const t=performance.now();physStep();physMs+=performance.now()-t;physN++}}
