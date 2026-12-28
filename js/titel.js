'use strict';
/* Startbildschirm: Kamerafahrt durch den Kryosaal, solange noch nicht gespielt wurde, dazu der Ladebalken.
   Beim Laden steht ein Standbild (bild/start.jpg) dahinter, danach blendet die echte Szene ein */
const TITEL={an:false,t:0,i:0,pos:[0,0,0],k:null,d:{hp:1,m:'streife',sus:0,x:0,y:0,z:0,yaw:0,vx:0,vz:0,a:0},ruhig:matchMedia('(prefers-reduced-motion: reduce)').matches};
// Einstellungen: Dauer, Anfang und Ende der Fahrt, Blickpunkt am Anfang und Ende. Das Motiv sitzt rechts, links steht das Menü
const TITEL_FAHRT=[
 {s:17,a:[-69,4.6,1.9],b:[-61,5.2,1.2],u:[-30,4.7,5.6],v:[-26,4.9,5.2]},
 {s:12,a:[-57.5,5.9,.2],b:[-55.8,5.5,.9],u:[-47.6,5.1,11],v:[-47.2,5.1,11]},
 {s:13,a:[-9,3.4,5.2],b:[-4,4.2,4.4],u:[19,4.8,-6.4],v:[20,4.8,-5.8]}];
function titelLaden(p,t){const b=document.getElementById('ladebalken');if(!b)return;b.firstElementChild.style.width=p*100+'%';document.getElementById('ladetext').textContent=t;document.getElementById('ladezahl').textContent=Math.round(p*100)+' %'}
function titelFertig(){const g=document.getElementById('go');g.disabled=false;g.textContent=hatStand()?'Weiterspielen':'Aufwachen';document.body.classList.remove('laedt')}
// Vor jedem Bild. Gibt zurück, ob die Titelszene gezeigt wird
function titelStep(ms){const an=ready&&!running&&!start.did&&!BENCH;if(an!==TITEL.an){TITEL.an=an;document.body.classList.toggle('titel',an);if(!an){parts.length=0;const e=document.getElementById('blende');if(e)e.style.opacity=0}}if(!an)return false;
  const T=TITEL,dt=Math.min(.05,ms/1000);T.t+=dt;let F=TITEL_FAHRT[T.i];if(T.t>F.s){T.t=0;T.i=(T.i+1)%TITEL_FAHRT.length;F=TITEL_FAHRT[T.i];parts.length=0}
  const k=T.ruhig?.5:T.t/F.s,m=(a,b)=>a.map((v,i)=>v+(b[i]-v)*k),p=m(F.a,F.b),z=m(F.u,F.v),t=performance.now()*.001;
  T.pos=[KX+p[0],KY+p[1]+(T.ruhig?0:Math.sin(t*.7)*.05),KZ+.5+p[2]];const x=z[0]-p[0],y=z[1]-p[1],w=z[2]-p[2],l=Math.hypot(x,y,w),f=[x/l,y/l,w/l],h=Math.hypot(f[0],f[2]),r=[-f[2]/h,0,f[0]/h];
  T.k={f,r,u:[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]]};
  const e=document.getElementById('blende');if(e)e.style.opacity=Math.max(clamp(1-T.t/1.1,0,1),clamp((T.t-F.s+1.1)/1.1,0,1));
  // Die Wachdrohne kommt langsam den Saal herauf
  const d=T.d,q=T.ruhig?.6:clamp(T.t/17,0,1);d.x=KX-6-q*41;d.z=KZ+1.4+Math.sin(t*.5)*.5;d.y=KY+1.75+Math.sin(t*2.1)*.14;d.yaw=Math.PI/2+Math.sin(t*.8)*.5;d.vx=-3;
  const L=KRYO.licht;if(L){L[0]=clamp(T.pos[0],KWEST+14,KX);L[2]=clamp(T.pos[2],KZ-25,KZ+40);bwSaallicht(L,t)}
  if(R()<dt*9)puff(T.pos[0]+f[0]*22+(R()-.5)*40,KY+.4,KZ+(R()-.5)*22,(R()-.5)*2.4,.12,(R()-.5)*2,3.4,1.6,5,[.34,.42,.46],.11);
  stepFx(dt);return true}
function titelBild(){if(!TITEL.an)return draw();const alt=BW.d;BW.d=TITEL.i===0?TITEL.d:null;draw();BW.d=alt}
