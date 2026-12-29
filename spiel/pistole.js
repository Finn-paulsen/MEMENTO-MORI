'use strict';
/* Die Pistole (Waffe 3): Verschluss, Rückstoß, Nachladen, Ansehen, Zielen, Stoß und Schlag aus der Nähe.
   Modell aus blender/waffen.py -- 4, gezeichnet in js/waffenbild.js über pisBild().
   k zählt beim Nachladen von 0 bis 1, -1 heißt: es wird nicht nachgeladen */
const PIS={zeit:9,offen:false,k:-1,leer:false,dauer:1,mags:[],wunsch:0,war:false,klick:false,auf:0,ab:0,quer:0,hitze:0,schlag:null,nochmal:false,kette:0,kt:0,ziel:null,schau:0,st:0,abz:0,tod:0,zielt:false,lage:null,rauch:0};
const pisEinzeln=()=>pl.wp===3&&!modN[3]&&!grab&&!PANZER.an;
const pisMerk=()=>{if(bwHier()&&HABE.bv_waffe)HABE.bv_mun=[mg[3],vor[3]]};
/* ------------------------------------------------------------- Eingabe
   Ein Klick, ein Schuss. Ein etwas zu früher Klick geht nicht verloren */
document.addEventListener('mousedown',e=>{if(!running||FOTO.an||document.pointerLockElement!==cv)return;if(e.button===0)PIS.klick=true;if(e.button===2&&pl.wp===3&&!grab&&!drive)PIS.zielt=true});
document.addEventListener('mouseup',e=>{if(e.button===2)PIS.zielt=false});
function pisWunsch(dt){const p=PIS,neu=p.klick||mouse&&!p.war;p.klick=false;p.war=mouse;if(!pisEinzeln()){p.wunsch=0;return false}if(neu)p.wunsch=.24;if(p.wunsch<=0)return false;p.wunsch-=dt;if(pl.cool>0||lade>0||p.schlag)return false;p.wunsch=0;return true}
/* --------------------------------------------------------------- Schuss */
// Punkt an der Waffe in der Welt, sonst ein Punkt vor dem Auge
function pisOrt(x,y,z){const l=PIS.lage;if(!l){const d=fwd();return[pl.x+d[0]*2,pl.eye-.5+d[1]*2,pl.z+d[2]*2]}const r=qrot(l.q,x*WE,y*WE,z*WE);return[pl.x+l.P[0]+r[0],pl.eye+l.P[1]+r[1],pl.z+l.P[2]+r[2]]}
function pisSchuss(o,d,w){const p=PIS,s=Math.hypot(pl.vx,pl.vz)/36,m=pisOrt(0,3,-36);pl.cool=modN[3]?.075:.115;p.zeit=0;p.rauch=.5;p.st=0;
  VW.rv+=1.5+R()*.3;VW.rpv+=1.35+R()*.35;p.auf+=zoom?.017:.022;p.quer+=(R()-.42)*.009;
  const c=Math.cos(pl.yaw),n=Math.sin(pl.yaw),a=pisOrt(1.5,4.2,-5);debris(...a,c*(11+R()*5)+pl.vx,8+R()*5,-n*(11+R()*5)+pl.vz,.13,MESSING,4);
  puff(...m,d[0]*12,1.5,d[2]*12,.35,2.6,.5,[.62,.62,.62],.3);puff(...a,c*3,2,-n*3,.18,1.4,.35,[.6,.6,.6],.25);flash(...m,[1.5,.95,.5],13,.035);
  ton(w.ton,undefined,0,0,{v:.3,r:1.18+R()*.1});ton('p_mech',undefined,0,0,{v:.5,r:.95+R()*.1});laerm(w.laut);
  treffer(streu(d,FO.an||zoom?.003:(modN[3]?.022:.007)+p.hitze*.026+s*.005),600,w.dmg,w.kopf,1.5,26);p.hitze=Math.min(1,p.hitze+.3);pisMerk()}
// Aus treffer: Funken oder Stoff, kurzes Zucken. Wer gerade gestoßen wurde, steht offen und nimmt mehr Schaden
function pisTreffer(e,dmg,d,t){const x=pl.x+d[0]*t,y=pl.eye+d[1]*t,z=pl.z+d[2]*t,offen=PIS.ziel&&PIS.ziel.e===e;if(offen){dmg*=1.5;ton('p_offen',undefined,0,0,{v:.4})}
  if(e.art==='drohne'){funken(x,y,z,offen?16:9,24);debris(x,y,z,-d[0]*9+(R()-.5)*8,5+R()*5,-d[2]*9+(R()-.5)*8,.14,DUNKEL,4);puff(x,y,z,-d[0]*4,3,-d[2]*4,.5,2,.6,[.2,.2,.22],.4);if(!e.boss){e.stoss=Math.max(e.stoss||0,.16);e.vx+=d[0]*9;e.vz+=d[2]*9;e.cool=Math.max(e.cool||0,.32)}}
  else{for(let i=0;i<3;i++)puff(x,y,z,d[0]*6+(R()-.5)*5,R()*4,d[2]*6+(R()-.5)*5,.35,2,.4,[.28,.05,.04],.5);if(!e.boss&&!e.ziv&&!e.auf){e.taumel=Math.max(e.taumel||0,.17);e.vx+=d[0]*9;e.vz+=d[2]*9}}
  ton('p_treff',undefined,0,0,{v:.5,r:.9+R()*.2});return dmg}
/* ------------------------------------------------------------- Nachladen */
function pisNachladen(){const p=PIS;p.leer=mg[3]<=0;p.dauer=p.leer?1.5:1.2;lade=p.dauer;p.k=0;p.st=0;ton('leder',undefined,0,0,{v:.3})}
const pisVoll=()=>{const n=Math.min(vor[3],WA[3].mag-mg[3]);mg[3]+=n;vor[3]-=n;pisMerk()};
function pisAblauf(){const p=PIS;if(p.k<0)return;if(pl.wp!==3){p.k=-1;return}
  const a=p.k,b=lade>0?clamp(1-lade/p.dauer,0,1):1,da=t=>a<t&&b>=t,s=(n,v,r)=>ton(n,undefined,0,0,{v,r});p.k=b;
  if(p.leer){
    if(da(.07)){s('p_aus',.6);VW.rpv+=.35;const l=p.lage;if(l){const f=fwd();p.mags.push({p:pisOrt(0,-3,.5),q:l.q.slice(),v:[pl.vx*.6-f[0]*2,-5,pl.vz*.6-f[2]*2],w:(R()-.5)*7,t:0,rest:false});if(p.mags.length>5)p.mags.shift()}}
    if(da(.5)){s('p_ein',.8);VW.rpv+=1.1;VW.rv-=.6}
    if(da(.72)){s('p_vor',.85);p.offen=false;p.zeit=.05;VW.rpv-=1.3;VW.rv-=1;pisVoll()}}
  else{if(da(.16)){s('p_aus',.5);VW.rpv-=.3}if(da(.58)){s('p_ein',.8);VW.rpv+=1.1;VW.rv-=.6;pisVoll()}}
  if(lade<=0)p.k=-1}
/* ------------------------------------------------------ Stoß und Schlag (V)
   Erst der Stoß mit der freien Hand, dann der Schlag mit der Waffe. Dazwischen steht der Gegner offen */
function pisNah(){const p=PIS;if(grab)return false;if(p.schlag){p.nochmal=true;return true}if(pl.cool>.3)return false;
  let b=null,bd=p.kt>0?16.5:13.5;const c=-Math.sin(pl.yaw),s=-Math.cos(pl.yaw);for(const e of foes){if(e.hp<=0||e.eis)continue;const x=e.x-pl.x,z=e.z-pl.z,l=Math.hypot(x,z)||1;if(l<bd&&Math.abs(e.y-pl.y)<(e.art==='drohne'?9:6)&&(x*c+z*s)/l>.5){const h=ray(pl.x,pl.eye,pl.z,x/l||.001,.001,z/l||.001,l);if(h&&h.t<l-1.5)continue;b=e;bd=l}}
  if(!b||b.ziv)return false;
  // Angeschlagene und ahnungslose Menschen werden wie bisher ausgeschaltet. Beim ersten Stoß zählt das Taumeln noch nicht
  if(b.art!=='drohne'&&(b.hp<48||b.auf||!b.boss&&(b.alert<=0||p.kette>1))){fin={e:b,t:0,art:R()*3|0,hit:false};p.kette=p.kt=0;if(lade>0){lade=0;p.k=-1}ton('schwung',undefined,0,0,{v:.6});return true}
  enttarnt();if(lade>0){lade=0;p.k=-1}p.schlag={art:p.kt>0?p.kette%2:0,t:0,e:b,hit:false};p.st=0;ton('schwung',undefined,0,0,{v:.5,r:p.schlag.art?1:1.35});if(bd>5){const v=Math.min(62,(bd-4)*7);pl.vx+=(b.x-pl.x)/bd*v;pl.vz+=(b.z-pl.z)/bd*v}return true}
function pisSchlagStep(dt){const p=PIS,g=p.schlag;if(!g)return;g.t+=dt;const e=g.e,T=g.art?.42:.34,H=g.art?.15:.1;pl.cool=Math.max(pl.cool,.04);
  if(!g.hit){const dx=e.x-pl.x,dz=e.z-pl.z,l=Math.hypot(dx,dz)||1;pl.yaw+=(((Math.atan2(-dx,-dz)-pl.yaw+9.42478+62.8318)%6.28319)-3.14159)*Math.min(1,dt*14);
    if(g.t>=H){g.hit=true;if(l<14&&e.hp>0){const D=e.art==='drohne',nx=dx/l,nz=dz/l,x=e.x-nx*1.4,y=e.y+(D?3.8:5),z=e.z-nz*1.4;
      if(!e.boss){if(D)e.stoss=g.art?1:.85;else{e.taumel=g.art?1.2:1;e.vy=5}const v=D?g.art?26:38:g.art?20:22;e.vx=nx*v;e.vz=nz*v;e.cool=Math.max(e.cool||0,.9)}
      hurtFoe(e,g.art?(D?24:34):(D?8:12),[nx*46,12,nz*46]);p.ziel=e.hp>0?{e,t:1.15}:null;p.kette++;p.kt=1.3;FO.ts=Math.min(FO.ts,.3);ruck=Math.max(ruck,g.art?.16:.09);p.quer+=g.art?.012:-.005;
      if(D){funken(x,y,z,g.art?11:5,15);ton('schlag_metall',x,y,z,{v:.9,r:g.art?.85:1.2,ref:25})}ton('hieb',undefined,0,0,{v:g.art?1:.75,r:g.art?.8:1.15})}}}
  if(g.t>=T){p.schlag=null;if(p.nochmal){p.nochmal=false;treten()}}}
/* ---------------------------------------------------------------- Schritt */
function pisStep(dt){const p=PIS;pisAblauf();pisSchlagStep(dt);p.tod-=dt;p.hitze=Math.max(0,p.hitze-dt*2.1);if(p.kt>0&&(p.kt-=dt)<=0)p.kette=0;if(p.ziel&&((p.ziel.t-=dt)<=0||p.ziel.e.hp<=0))p.ziel=null;
  // Der Blick springt hoch und kommt fast ganz zurück
  {const h=p.auf*Math.min(1,dt*32);p.auf-=h;const r=p.ab*(1-Math.exp(-dt*7));p.ab+=h*.8-r;pl.pitch=clamp(pl.pitch+h-r,-1.55,1.55);const q=p.quer*Math.min(1,dt*24);p.quer-=q;pl.yaw+=q}
  if(p.rauch>0&&pl.wp===3){p.rauch-=dt;if(p.hitze>.5&&R()<dt*26)puff(...pisOrt(0,3.6,-36),(R()-.5)*.6,2.2,(R()-.5)*.6,.12,1.1,.9,[.7,.7,.7],.22)}
  if(pl.wp===3){zoom=p.zielt&&!grab&&lade<=0&&!p.schlag&&!drive&&!DLG&&!fin?1:0;if(lade<=0&&mg[3]<=0)p.offen=true;else if(mg[3]>0&&p.k<0)p.offen=false}
  const x=pl.wp===3&&VW.ziel>.5;if(x!==pisStep.x){pisStep.x=x;$('#cross').style.opacity=x?0:''}
  for(let i=p.mags.length-1;i>=0;i--){const m=p.mags[i];if((m.t+=dt)>45){p.mags.splice(i,1);continue}if(m.rest)continue;m.v[1]-=60*dt;const h=ray(...m.p,.001,-1,.001,Math.max(.2,-m.v[1]*dt+.1));
    if(h&&m.v[1]<0){m.p[1]=h.y+.05;ton('p_boden',...m.p,{v:Math.min(.8,-m.v[1]*.03),ref:14});if(m.v[1]<-12){m.v[1]*=-.25;m.v[0]*=.5;m.v[2]*=.5;m.w*=-1.6}else{m.rest=true;m.q=qmul(qy(R()*6.28),qz(Math.PI/2))}}
    else{for(let a=0;a<3;a++)m.p[a]+=m.v[a]*dt;m.q=qmul(m.q,qx(m.w*dt));if(m.t>8)p.mags.splice(i,1)}}}
/* ---------------------------------------------------------------- Haltung */
// Wegpunkte [Zeit, Werte...], dazwischen weich
function pisBahn(K,t){let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],s=wbS(a[0],b[0],t);return a.slice(1).map((v,j)=>v+(b[j+1]-v)*s)}
const pisM=y=>[-.3,-10+y,3.2-y*.17];
const PIS_R=[-.9,-2.7,1.2],PIS_HL=[[0,...PIS_R],[.13,...pisM(-13)],[.24,...pisM(-26)],[.38,...pisM(-9)],[.45,...pisM(-5)],[.5,...pisM(0)],[.56,...pisM(0)],[.67,-2.4,2.2,.2],[.74,-2.4,2.2,.2],[.9,...PIS_R],[1,...PIS_R]],
  PIS_HT=[[0,...PIS_R],[.12,...pisM(0)],[.16,...pisM(0)],[.3,...pisM(-22)],[.38,...pisM(-26)],[.5,...pisM(-5)],[.58,...pisM(0)],[.64,...pisM(0)],[.82,...PIS_R],[1,...PIS_R]],
  PIS_ML=[[0,0],[.24,-26],[.38,-9],[.45,-5],[.5,0],[1,0]],PIS_MT=[[0,0],[.16,0],[.3,-22],[.38,-26],[.5,-5],[.58,0],[1,0]];
// Ansehen (I halten): linke Seite, rechte Seite mit halb geöffnetem Verschluss, zurück
const PIS_S=[[0,0,0,0,0],[.5,.95,.05,-.12,0],[1.7,1.0,.12,-.2,0],[2.4,-.72,.1,.42,0],[2.8,-.72,.12,.42,.42],[3.6,-.75,.14,.45,.42],[3.9,-.75,.14,.45,0],[4.6,.25,.3,-.5,0],[5.6,.3,.35,-.6,0],[6.2,.95,.05,-.12,0]];
/* Aus waffenDraw, nach der allgemeinen Haltung. O ist der Ort vor dem Auge, q die Lage dort */
function pisHaltung(v,O,q,dt){const p=PIS,k=p.k,zi=v.ziel,t=performance.now()*.001;p.zeit+=dt*FO.ts;p.abz+=((mouse&&!grab?1:0)-p.abz)*Math.min(1,dt*30);
  const an=keys.KeyI&&!mouse&&!zoom&&lade<=0&&pl.cool<=0&&!DLG&&!p.schlag&&v.la<.08;p.st=an?p.st+dt:p.schau<.02?0:p.st;if(p.st>6.2)p.st-=5.7;p.schau+=((an?1:0)-p.schau)*(1-Math.exp(-dt*(an?8:12)));
  if(zi>.002){const w=zi*zi*(3-2*zi);O[0]+=(0-O[0])*w;O[1]+=(-6.02*WE+v.rp*.10-O[1])*w;O[2]+=(-1.62+v.rz-O[2])*w;q=qslerpP(q,qx(v.rp*.55),w)}
  if(k>=0){const f=wbS(0,.12,k)*(1-wbS(p.leer?.8:.68,1,k));O[0]-=.17*f;O[1]+=.24*f;O[2]-=.12*f;q=qmul(q,qmul(qx(.34*f),qz(-.42*f)))}
  if(p.schau>.01){const a=pisBahn(PIS_S,p.st),f=p.schau;O[0]-=.30*f;O[1]+=.24*f;O[2]-=.22*f;q=qmul(qmul(qy(a[0]*f),qx(a[1]*f)),qmul(q,qz((a[2]+.02*Math.sin(t*1.6))*f)))}
  const g=p.schlag;if(g){if(g.art){const a=pisBahn([[0,0,0,0,0,0],[.09,.28,.16,.25,.75,.5],[.17,-.5,.05,-.5,-.95,-.5],[.24,-.56,-.02,-.4,-1.05,-.6],[.42,0,0,0,0,0]],g.t);O[0]+=a[0];O[1]+=a[1];O[2]+=a[2];q=qmul(qy(a[3]),qmul(q,qz(a[4])))}
    else{const a=pisBahn([[0,0],[.1,1],[.17,1],[.34,0]],g.t)[0];O[0]+=.10*a;O[1]-=.05*a;O[2]+=.22*a;q=qmul(q,qz(.3*a))}}
  return q}
const qslerpP=(a,b,t)=>{const s=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-1:1,q=a.map((v,i)=>v+(b[i]*s-v)*t),l=Math.hypot(...q);return q.map(v=>v/l)};
/* Stellung aller Teile für wbDraw: null heißt nicht zeichnen */
function pisBild(){const p=PIS,z=p.zeit,k=p.k;let s=z<.026?z/.026:z<.046?1:Math.max(0,1-(z-.046)/.062);if(p.offen&&z>.026)s=.96;
  if(p.schau>.01)s=Math.max(s,pisBahn(PIS_S,p.st)[3]*p.schau);
  const my=k<0?0:pisBahn(p.leer?PIS_ML:PIS_MT,k)[0],m=[my*.02,my,-my*.17],weg=p.leer&&k>=.07&&k<.24,c=Math.min(1,s*4),neu=k>=0&&(p.leer?k>=.24:true);
  const T={'':[[0,0,0]],schlitten:[[0,0,s*5]],lauf:[[0,-.06*c,.45*c],qx(.006*c)],hahn:[[0,0,0],qx(z<.012?-.05:Math.max(.5,s*.95))],abz:[[0,0,0],qx(.3*p.abz)],fang:[[0,0,0],qx(p.offen?-.13:0)],mag:weg?null:[m],patrone:weg||!(mg[3]>0||neu)?null:[m]};
  let li=k>=0?pisBahn(p.leer?PIS_HL:PIS_HT,k):PIS_R.slice(),rz=0;const g=p.schlag;
  if(p.schau>.01){const f=p.schau;li=li.map((v,i)=>v+([-7,-24,9][i]-v)*f)}
  if(g){const a=pisBahn(g.art?[[0,0],[.1,1],[.3,1],[.42,0]]:[[0,0],[.03,-.15],[.1,1],[.16,1],[.34,0]],g.t)[0],Z=g.art?[-13,-15,9]:[-13,3.5,-26];li=li.map((v,i)=>v+(Z[i]-v)*a);if(!g.art)rz=-1.1*clamp(a,0,1)}
  return{T,li,rz}}
/* Magazine am Boden und das Reservemagazin im Waffenschrank. Eigener Durchgang mit echter Tiefe */
function pisWelt(){const l=PIS.mags,r=bwHier()&&HABE.kryo&&!HABE.bv_magazin&&Math.hypot(pl.x-KX,pl.z-KZ)<60;if(!WB.ok||!WB.w[3]||!l.length&&!r)return;const u=WB.p.u,T=WB.w[3],mal=(n,p,q,s)=>{const t=T.find(a=>a.an===n);if(!t)return;gl.uniform1f(u.uSk,WE*s);gl.uniform3f(u.uP,...p);gl.uniform4fv(u.uQ,q);gl.bindVertexArray(t.vao);gl.drawElements(gl.TRIANGLES,t.n,gl.UNSIGNED_SHORT,t.a*2)};
  gl.useProgram(WB.p.p);common(WB.p);gl.uniform1f(u.uZeit,0);for(const m of l)mal('mag',m.p,m.q,1);if(r){const q=qmul(RIQ.w,qy(2.2));mal('mag',PIS_MAG,q,1.9);mal('patrone',PIS_MAG,q,1.9)}}
const PIS_MAG=[KX+16.9,KY+7.62,KZ-28.3];
function pisFund(){HABE.bv_magazin=true;vor[3]+=8;pisMerk();merke();ton('p_ein',undefined,0,0,{v:.7});say('Ein Magazin, hinten im Schrank vergessen. Acht Schuss. R lädt nach.',5)}
/* ------------------------------------------------------------------ Klang */
function pisKlang(B,n){const W=()=>R()*2-1,klack=(a,z,f,d,g)=>{const s=z*n|0;let l=0;for(let i=0;i<n*.12&&s+i<a.length;i++){const t=i/n,w=W();l+=(w-l)*.5;a[s+i]+=((w-l*.5)*Math.exp(-t*d*2.2)*.8+(Math.sin(6.283*f*t)+.6*Math.sin(6.283*f*2.31*t)+.35*Math.sin(6.283*f*3.87*t))*Math.exp(-t*d)*.5)*g}};
  B('p_mech',.16,a=>{klack(a,.002,2100,150,.7);klack(a,.055,1500,110,1)});
  B('p_aus',.2,a=>{klack(a,.002,2600,190,.6);for(let i=n*.02|0;i<n*.13;i++){const t=i/n-.02;a[i]+=W()*.16*Math.sin(3.14*t/.11)}});
  B('p_ein',.22,a=>{for(let i=0;i<n*.05;i++)a[i]+=W()*.12*i/(n*.05);klack(a,.05,820,62,1);klack(a,.062,2300,120,.6)});
  B('p_vor',.24,a=>{klack(a,.002,2700,200,.4);klack(a,.034,1250,60,1);klack(a,.04,3100,130,.5)});
  B('p_boden',.3,a=>{klack(a,.002,1150,42,1);klack(a,.09,1500,60,.4);klack(a,.15,1700,80,.2)});
  B('p_treff',.12,a=>{let p=0;for(let i=0;i<a.length;i++){const t=i/n;p+=6.283*(70+240*Math.exp(-t*60))/n;a[i]=Math.tanh(Math.sin(p)*2)*Math.exp(-t*34)+W()*.5*Math.exp(-t*170)}});
  B('p_offen',.18,a=>{for(let i=0;i<a.length;i++){const t=i/n;a[i]=(Math.sin(6.283*1870*t)+.5*Math.sin(6.283*2810*t))*Math.exp(-t*26)}})}
