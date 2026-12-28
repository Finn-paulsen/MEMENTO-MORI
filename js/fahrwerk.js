'use strict';
/* Fahrwerk für alle Autos: Reifen mit Haftgrenze, Federung, Getriebe, Lenkung.
   Rechnet vier Teilschritte je Physikschritt direkt auf dem Rapier-Körper. Maße in Voxeln (4 = 1 m), Tempo in Voxel/s (0,9 = km/h).
   Eine Fahrzeugtafel T beschreibt das Auto, fwNeu(T) liefert den Zustand S, fwStep(b,T,S,ein) fährt. */
const FWK={hilfe:1,N:4};try{const h=localStorage.getItem('schutt-fahr');if(h!==null)FWK.hilfe=Math.max(0,Math.min(2,+h||0))}catch(e){}
// Fahrhilfe: Haftung, Gegenlenken, Schlupfbremse, Schleuderbremse
const FWH=[{n:'locker',mu:1.18,gegen:.75,tc:1,esp:2.6,max:.55},{n:'normal',mu:1,gegen:.45,tc:.6,esp:.9,max:.72},{n:'echt',mu:.95,gegen:0,tc:0,esp:0,max:0}];
// Untergrund: Haftung, Rollwiderstand, Farbe des Staubs
const FWB=[];function fwInit(){FWB[ASPH]=FWB[CONC]=[1.05,1,null];FWB[PATH]=[.86,1.5,[.45,.36,.25]];FWB[GRAVEL]=[.74,2,[.45,.42,.38]];FWB[GRASS]=FWB[HEATH]=[.74,2.2,[.30,.27,.14]];FWB[DIRT]=FWB[FIELD]=[.70,2.6,[.34,.24,.15]];FWB[SAND]=[.60,4,[.62,.52,.36]];FWB[ASH]=[.60,2.6,[.14,.13,.13]];FWB[SNOW]=[.42,2.4,[.85,.88,.92]];FWB[EIS]=[.2,1,null];FWB[METAL]=FWB[STEEL]=[.8,1,null];FWB[ROCK]=[.9,1.4,null];}
const FWB0=[.92,1.2,null];
const fwNeu=T=>({gang:1,n:.2,gas:0,brems:0,lenk:0,schalt:0,ruhe:0,vf:0,vs:0,quer:0,laengs:0,schlupf:0,ruettel:0,gleit:0,nass:0,r:T.rad.map(()=>({len:T.weg/2,rot:0,on:false,c:null,m:0,schlupf:0,p:[0,0,0],N:0,dreh:0}))});
const fwOrt=(b,x,y,z,P,q)=>{const r=qrot(q||b.q,x-b.com[0],y-b.com[1],z-b.com[2]),p=P||b.p;return[p[0]+r[0],p[1]+r[1],p[2]+r[2]]};
/* Boden: gewachsenes Gelände wird über 2,5 Voxel geglättet, damit seine Stufen nicht rütteln. Gebautes bleibt kantig */
const FWT=[0,0];
function fwTop(X,Z,y){FWT[0]=-1;if(X<2||Z<2||X>=W-2||Z>=D-2)return;y=Math.min(H-2,Math.floor(y));if(y<1)return;let i=idx(X,y,Z);if(hard(i)){FWT[0]=-2;return}const e=Math.max(1,y-9);while(y>=e&&!hard(i)){y--;i-=WD}if(y<e)return;FWT[0]=y+1;FWT[1]=V[i]}
function fwBoden(w,hx,hy,hz,fx,fz,R){
  fwTop(Math.floor(hx),Math.floor(hz),hy+.6);const m0=FWT[1],h0=FWT[0];let c=-1e9,gl=-1e9;w.m=h0>0?m0:0;
  if(h0>0&&m0<=TERR){let s=0,g=0;for(let Z=Math.floor(hz-2.5);Z<=hz+2.5;Z++)for(let X=Math.floor(hx-2.5);X<=hx+2.5;X++){const a=Math.max(0,1-Math.abs(X+.5-hx)/2.5)*Math.max(0,1-Math.abs(Z+.5-hz)/2.5);if(a<=0)continue;fwTop(X,Z,hy+.6);if(FWT[0]<0||FWT[1]>TERR||Math.abs(FWT[0]-h0)>2)continue;s+=FWT[0]*a;g+=a}
    gl=g>0?s/g:h0;c=gl+R}
  for(let k=-2;k<=2;k+=.5){if(Math.abs(k)>=R)continue;fwTop(Math.floor(hx+fx*k),Math.floor(hz+fz*k),hy+.6);if(FWT[0]<0||FWT[1]<=TERR&&FWT[0]<gl+1.7&&gl>-1e8)continue;c=Math.max(c,FWT[0]+Math.sqrt(R*R-k*k))}
  return c}
// Reifenkennlinie: Haftung wächst bis zum besten Winkel, danach rutscht er weich weg
const fwKurve=x=>x<1?x*(2-x):Math.max(.82,1-.18*(x-1)/2.6);
const fwMoment=n=>n>1.04?0:Math.max(.25,1-1.5*(n-.58)*(n-.58));
function fwGetriebe(T,S,ein,vR){
  const g=S.gang,rot=g<0?T.rueck:T.gaenge[g-1],n=Math.abs(vR)/rot;
  // Anfahren mit schleifender Kupplung: Drehzahl steigt schon, bevor der Wagen rollt
  const soll=S.schalt>0?S.n-.6*HZ:Math.max(T.leer,n,T.leer+S.gas*.38*Math.max(0,1-n*2));S.n+=(soll-S.n)*(S.schalt>0?.5:.22);
  if(S.schalt>0){S.schalt-=HZ;return 0}
  const satt=S.gas>.75;
  if(g>0&&g<T.gaenge.length&&n>(satt?.94:.62)&&S.r.some(w=>w.on)){S.gang++;S.schalt=T.schalt;S.ruck=1}
  else if(g>1&&n<(satt?.5:.34)&&Math.abs(vR)<T.gaenge[g-2]*.88){S.gang--;S.schalt=T.schalt*.6}
  const k=T.kraft/rot*(g<0?-1:1)*(S.stark??1);
  return S.gas>.02?k*fwMoment(Math.max(n,.3))*S.gas:-Math.sign(vR)*Math.min(1,Math.abs(vR)/8)*Math.abs(k)*.07*(1+n)}
function fwStep(b,T,S,ein){
  const hi=FWH[FWK.hilfe],q=b.q,qc=[-q[0],-q[1],-q[2],q[3]],o=qrot(q,...T.schwer),C=[b.p[0]+o[0],b.p[1]+o[1],b.p[2]+o[2]],up=qrot(q,0,1,0),F0=qrot(q,0,0,-1),R0=qrot(q,1,0,0);
  const inv=a=>{const l=qrot(qc,...a);return qrot(q,l[0]/T.traeg[0],l[1]/T.traeg[1],l[2]/T.traeg[2])},lv=b.rb.linvel(),av=b.rb.angvel(),v=[lv.x,lv.y,lv.z],w=[av.x,av.y,av.z],v0=[lv.x,lv.y,lv.z];
  const vf=DOT(v,F0),vr=DOT(v,R0),tempo=Math.abs(vf);
  /* Eingabe: Tasten werden weich, Trigger bleiben genau */
  const zu=(a,z,h,r)=>a+clamp(z-a,-r*HZ,h*HZ);let gas=ein.gas,br=ein.brems;
  if(S.gang<0){[gas,br]=[br,gas]}
  if(ein.frei){gas=0;br=1}
  if(S.gang>0&&ein.brems>.1&&ein.gas<.1&&vf<3.5&&!ein.frei){S.gang=-1;gas=ein.brems;br=0}else if(S.gang<0&&ein.gas>.1&&ein.brems<.1&&vf>-3.5){S.gang=1;gas=ein.gas;br=0}
  S.gas=zu(S.gas,gas,ein.genau?20:4.5,9);S.brems=zu(S.brems,br,ein.genau?20:5.5,12);
  /* Lenkung: In Fahrt lenkt man um die Richtung herum, in die sich die Vorderachse bewegt, gerade so weit, wie der Reifen noch greift.
     Rutscht das Heck, lenken die Räder dadurch von selbst gegen */
  const drift=tempo>14&&vf>0?Math.atan2(-vr,vf):0,gier=DOT(w,up),vorn=tempo>6&&vf>0?Math.atan2(gier*T.vorn-vr,vf):0,schnell=vf<0?0:clamp((tempo-12)/16,0,1),e1=Math.abs(ein.lenk);
  const fahrt=ein.lenk*T.winkel*(FWK.hilfe===2?1.7:1.12)+vorn*(e1+hi.gegen*(1-e1)),ziel=clamp(ein.lenk*T.lenk*(1-schnell)*(vf<0?clamp(1-tempo/70,.3,1):1)+fahrt*schnell,-T.lenk,T.lenk),rate=(Math.sign(ziel-S.lenk)!==Math.sign(S.lenk)?6.5:4.2)*(ein.genau?1.6:1)/(1+tempo*.004);S.lenk+=clamp(ziel-S.lenk,-rate*HZ,rate*HZ);
  /* Gleiten: Handbremse löst das Heck, Gas hält den Drift, vom Gas gehen fängt ihn */
  const quer=Math.abs(drift);if(ein.hand&&tempo>14)S.gleit=1;else S.gleit=Math.max(0,S.gleit-HZ*(S.gas>.6&&quer>.16&&tempo>18?.12:S.gas>.3?1.1:2.6));
  /* Antrieb */
  let vR=0,na=0;S.r.forEach((r,i)=>{if(T.rad[i][3]>0){vR+=r.on?r.vF||0:vf;na++}});vR/=na||1;let kraft=fwGetriebe(T,S,ein,vR);if(ein.wasser)kraft*=.6;
  /* Räder tasten den Boden einmal je Schritt ab */
  const st=S.r.map((r,i)=>{const t=T.rad[i],h=fwOrt(b,t[0],T.nabe,t[1]),a=t[2]?S.lenk*t[2]:0,f=qrot(q,-Math.sin(a),0,-Math.cos(a)),s=CROSS(f,up);let c=up[1]>.35?fwBoden(r,h[0],h[1],h[2],f[0],f[2],T.radius):-1e9;
    if(c>-1e8&&r.c!==null&&Math.abs(c-r.c)<3)c=r.c+(c-r.c)*.62;r.c=c>-1e8?c:null;const H0=[h[0]-C[0],h[1]-C[1],h[2]-C[2]],B=FWB[r.m]||FWB0;return{h,H0,f,s,c,B,dy:0,schl:0,N:0}});
  // Bodenebene aus den Aufstandspunkten: Federkraft wirkt senkrecht zum Boden, nicht zur schräg liegenden Karosserie
  let gn=up;if(st.length===4&&st.every(e=>e.c>-1e8)){const p=st.map(e=>[e.h[0],e.c,e.h[2]]),d=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];let n=CROSS(d(p[3],p[0]),d(p[1],p[2]));const l=Math.hypot(...n)||1;n=n.map(v=>v/l*Math.sign(n[1]||1));if(DOT(n,up)>.8)gn=n}
  S.gn=S.gn?S.gn.map((v,i)=>v+(gn[i]-v)*.35):gn;gn=S.gn;for(const e of st){const k=DOT(e.f,gn);e.f=e.f.map((v,i)=>v-gn[i]*k);const l=Math.hypot(...e.f)||1;e.f=e.f.map(v=>v/l);e.s=CROSS(e.f,gn)}
  const m=T.masse,h=HZ/FWK.N,push=(r,n,J)=>{for(let a=0;a<3;a++)v[a]+=n[a]*J/m;const k=inv(CROSS(r,n));for(let a=0;a<3;a++)w[a]+=k[a]*J},vel=r=>{const x=CROSS(w,r);return[v[0]+x[0],v[1]+x[1],v[2]+x[2]]};let on=0;
  for(let u=0;u<FWK.N;u++){on=0;v[1]-=60*h;
    for(let z=0;z<st.length;z++){const i=u&1?st.length-1-z:z,e=st[i],r=S.r[i],t=T.rad[i];e.dy+=vel(e.H0)[1]*h;const len=clamp((e.h[1]+e.dy-e.c)/Math.max(.35,up[1]),-.4,T.weg);r.on=e.c>-1e8&&(e.h[1]+e.dy-e.c)/up[1]<T.weg;r.l1=r.on?len:T.weg*.9;if(!r.on){e.N=0;continue}on++;
      const L=len+T.radius,R=[e.H0[0]-up[0]*L,e.H0[1]+e.dy-up[1]*L,e.H0[2]-up[2]*L],U=vel(R),vu=DOT(U,up);
      const N=clamp((T.weg-len)*T.feder*(t[7]||1)+(len<.35?(.35-len)*T.feder*4:0)-vu*(vu<0?T.druck:T.zug),0,m*90);push(R,gn,N*h);e.N+=N/FWK.N;
      const vF=DOT(U,e.f),vS=DOT(U,e.s),mu=e.B[0]*hi.mu*(1-.16*S.nass)*(t[4]||1)*(t[5]?1-T.gleit*S.gleit:1),halt=mu*N,X=[R[0]+up[0]*T.heben,R[1]+up[1]*T.heben,R[2]+up[2]*T.heben];r.vF=vF;
      const hand=ein.hand&&t[5],block=hand||S.brems>.97&&FWK.hilfe===2;let FX=0,FY=0;
      if(block||ein.frei){const l=Math.hypot(vF,vS);if(l>.001){const k=Math.min(halt*(hand?.6:.8),l*m/4*.7/h);FX=-vF/l*k;FY=-vS/l*k}r.dreh=0;e.schl+=clamp(Math.hypot(vS,vF)/14,0,1)/FWK.N}
      else{
        FX=kraft*t[3]-Math.sign(vF)*Math.min(S.brems*T.bremse*t[6],Math.abs(vF)*m/4*.8/h)-vF*Math.min(1,8/(Math.abs(vF)+.1))*N*.0022*e.B[1];
        let g=halt;if(Math.abs(FX)>g){const ant=S.brems<.1;e.schl+=clamp((Math.abs(FX)/g-1)*1.2,0,1)*(1-hi.tc*.6)/FWK.N;r.dreh=ant?Math.sign(FX)*clamp((Math.abs(FX)/g-1)*30,0,45)*(1-hi.tc*.7):0;FX=Math.sign(FX)*g*(ant?.88+.1*hi.tc:.97)}else r.dreh=0;
        const x=Math.atan2(Math.abs(vS),Math.max(7,Math.abs(vF)))/T.winkel,rest=Math.sqrt(Math.max(.1+.12*hi.tc,1-(FX/(g+1))**2));FY=-Math.sign(vS)*Math.min(halt*fwKurve(x)*rest,Math.abs(vS)*m/4*.62/h);if(x>1.25)e.schl+=clamp((x-1.25)*.5,0,1)*clamp(Math.abs(vS)/10,0,1)/FWK.N}
      push(X,e.f,FX*h);push(X,e.s,FY*h)}
    // Luftwiderstand, Schleuderhilfe
    const l=Math.hypot(...v),k=T.luft*l/m*h;for(let a=0;a<3;a++)v[a]-=v[a]*k;
    if(on>2&&hi.esp&&S.gleit<.3){const wy=DOT(w,up),so=vf*Math.tan(S.lenk)/T.stand,zu2=(wy-clamp(so,-1.5,1.5))*Math.min(1,hi.esp*h*clamp(Math.abs(drift)*3-.25,0,1));for(let a=0;a<3;a++)w[a]-=up[a]*zu2}}
  // Drifthilfe: ab einem Winkel dreht das Heck nicht weiter ein, sonst wird aus jedem Drift ein Kreisel
  if(hi.max&&S.gleit>0&&vf>0&&on>1){const wy=DOT(w,up);if(wy*drift<0){const k=Math.min(1,clamp((quer-hi.max+.22)/.3,0,1.4)*11*HZ);for(let a=0;a<3;a++)w[a]-=up[a]*wy*k}}
  v[1]+=60*HZ; // die Schwerkraft rechnet Rapier selbst noch einmal
  S.schlupf=0;let rt=0;S.r.forEach((r,i)=>{const e=st[i];r.rot-=((r.on?r.vF:vR)+r.dreh)*(ein.hand&&T.rad[i][5]||ein.frei?0:1)*HZ/T.radius;const d=r.l1-r.len;r.len+=d*.55;rt+=Math.abs(d);r.schlupf+=(e.schl-r.schlupf)*.35;r.N=e.N;r.p=[e.h[0]-up[0]*(r.len+T.radius),e.h[1]-up[1]*(r.len+T.radius),e.h[2]-up[2]*(r.len+T.radius)];S.schlupf=Math.max(S.schlupf,r.schlupf)});
  S.ruettel+=(clamp(rt*.5,0,1)-S.ruettel)*.2;const ax=[0,1,2].map(a=>(v[a]-v0[a])/HZ);S.laengs+=(clamp(DOT(ax,F0),-90,90)-S.laengs)*.12;S.quer+=(clamp(DOT(ax,R0),-90,90)-S.quer)*.12;S.vf=vf;S.vs=vr;S.drift=drift;S.on=on;
  if(ein.schlaf&&on>2&&Math.hypot(...v)<1.1&&Math.hypot(...w)<.12){if(++S.ruhe>40){b.rb.sleep();return}}else S.ruhe=0;
  b.rb.setLinvel({x:v[0],y:v[1],z:v[2]},true);b.rb.setAngvel({x:w[0],y:w[1],z:w[2]},true)}
// Staub, Reifenqualm und Dreck unter den Rädern
function fwSpur(b,T,S){for(let i=0;i<S.r.length;i++){const r=S.r[i];if(!r.on)continue;const B=FWB[r.m]||FWB0,t=Math.abs(S.vf);
    if(B[2]){const k=clamp((t-16)/90,0,.45)+r.schlupf*.6;if(R()<k*.55)puff(r.p[0]+(R()-.5)*1.6,r.p[1]+.4,r.p[2]+(R()-.5)*1.6,b.v[0]*.18+(R()-.5)*5,2+R()*4+r.schlupf*4,b.v[2]*.18+(R()-.5)*5,1.4+r.schlupf*1.4,5+t*.05,.8+R()*.7,B[2],.24+r.schlupf*.2)}
    else if(r.schlupf>.28&&R()<r.schlupf*.8)puff(r.p[0]+(R()-.5),r.p[1]+.3,r.p[2]+(R()-.5),b.v[0]*.12+(R()-.5)*3,2+R()*3,b.v[2]*.12+(R()-.5)*3,1.2,7,1.1+R()*.8,[.72,.72,.74],.16+r.schlupf*.2)}}
