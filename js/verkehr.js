'use strict';
/* Autos mit Fahrer: Wegsuche auf einem 4er-Raster, Verkehr auf Rundkursen, Verfolger von Thorn.
   F.ki am Fahrzeug heißt: jemand anderes fährt. Fahren selbst rechnet js/fahrwerk.js, die KI liefert nur Gas, Bremse und Lenkung */
let KW,KD,KH,KU,KT,KA,KB,KM;let kLauf=0;
/* Höhe der Zelle, -1 heißt nicht befahrbar. Alle 30 Sekunden neu gelesen, damit Zerstörung ankommt */
function kHoch(x,z){if(x<2||z<2||x>=KW-2||z>=KD-2)return-1;const i=z*KW+x;if(tick-KT[i]<1800)return KH[i];KT[i]=tick;let lo=999,hi=-1,g=0;
  for(let c=0;c<4;c++)for(let a=0;a<4;a++){const X=x*4+a,Z=z*4+c;const o=HM[Z*W+X],na=o<=WL&&wet(X,o+.5,Z);fwTop(X,Z,(na?WL:o)+7);const h=FWT[0];if(h<0||na&&h<=WL){KU[i]=0;return KH[i]=-1}if(h<lo)lo=h;if(h>hi)hi=h;const m=FWT[1];if(m===ASPH||m===PATH||m===GRAVEL||m===PLANK)g++}
  KU[i]=g;return KH[i]=hi-lo>2?-1:lo}
// Wie viele Nachbarn versperrt sind, bis zwei gilt als eng (Brücken), mehr als zu
function kEng(x,z){const h=kHoch(x,z);if(h<0)return 9;let n=0;for(let c=-1;c<2;c++)for(let a=-1;a<2;a++){const k=kHoch(x+a,z+c);if(k<0||Math.abs(k-h)>3)n++}return n}
const kGeh=(x,z)=>kEng(x,z)<3;
function kNah(x,z,r){x=x>>2;z=z>>2;let b=null,d=1e9;for(let c=-r;c<=r;c++)for(let a=-r;a<=r;a++){const q=a*a+c*c;if(q<d&&kGeh(x+a,z+c)){d=q;b=[x+a,z+c]}}return b}
/* A* von Punkt zu Punkt. Straße ist billig, die Straßenmitte am billigsten. sperr: Zellen, auf denen etwas steht */
function kWeg(x0,z0,x1,z1,max,sperr){const s=kNah(x0|0,z0|0,3),e=kNah(x1|0,z1|0,7);if(!s||!e)return null;const L=++kLauf,H=[],F=[],ziel=e[1]*KW+e[0],est=i=>{const a=Math.abs(i%KW-e[0]),b=Math.abs((i/KW|0)-e[1]);return Math.max(a,b)+.414*Math.min(a,b)};
  const rein=(i,f)=>{let n=H.length;H.push(i);F.push(f);while(n){const p=n-1>>1;if(F[p]<=f)break;H[n]=H[p];F[n]=F[p];n=p}H[n]=i;F[n]=f},raus=()=>{const r=H[0],i=H.pop(),f=F.pop(),n=H.length;if(n){let k=0;for(;;){let c=k*2+1;if(c>=n)break;if(c+1<n&&F[c+1]<F[c])c++;if(F[c]>=f)break;H[k]=H[c];F[k]=F[c];k=c}H[k]=i;F[k]=f}return r};
  const a=s[1]*KW+s[0];KA[a]=0;KB[a]=-1;KM[a]=L;rein(a,est(a));let n=0;
  while(H.length){const i=raus();if(i===ziel){const P=[];for(let k=i;k>=0;k=KB[k])P.push([(k%KW)*4+2,(k/KW|0)*4+2]);return P.reverse()}if(++n>max)return null;const x=i%KW,z=i/KW|0,h=KH[i],g=KA[i];if(KM[i]===-L)continue;KM[i]=-L;
    for(let c=-1;c<2;c++)for(let b=-1;b<2;b++){if(!b&&!c)continue;const X=x+b,Z=z+c,j=Z*KW+X;if(KM[j]===-L||sperr&&sperr.has(j))continue;const eng=kEng(X,Z);if(eng>2)continue;const st=(KU[j]*2+(kHoch(X+2,Z)<0?0:KU[j+2])+(kHoch(X-2,Z)<0?0:KU[j-2])+(kHoch(X,Z+2)<0?0:KU[j+KW*2])+(kHoch(X,Z-2)<0?0:KU[j-KW*2]))/96,k=g+(b&&c?1.414:1)*(1+1.6*(1-st))+Math.abs(KH[j]-h)*.6+eng*1.8;
      if(KM[j]!==L||k<KA[j]){KM[j]=L;KA[j]=k;KB[j]=i;rein(j,k+est(j))}}}return null}
const kFreiP=(x,z)=>kGeh(x>>2,z>>2);
// Ecken runden, ohne in Hindernisse zu geraten
function kGlatt(P,zu,n){const N=P.length;for(let k=0;k<n;k++){const Q=P.map((p,i)=>{if(!zu&&(i<1||i>N-2))return p;const a=P[(i-1+N)%N],b=P[(i+1)%N],q=[p[0]*.4+(a[0]+b[0])*.3,p[1]*.4+(a[1]+b[1])*.3];return kEng(q[0]>>2,q[1]>>2)<=Math.max(0,kEng(p[0]>>2,p[1]>>2))?q:p});P=Q}return P}
function kTeil(P,zu,d){const Q=[P[0]];let r=d;const N=P.length;for(let i=0;i<(zu?N:N-1);i++){let a=P[i];const b=P[(i+1)%N];let l=Math.hypot(b[0]-a[0],b[1]-a[1]);while(l>=r){const t=r/l;a=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];Q.push(a);l-=r;r=d}r-=l}if(zu&&Math.hypot(Q[Q.length-1][0]-Q[0][0],Q[Q.length-1][1]-Q[0][1])<d*.6)Q.pop();return Q}
// Tempo je Punkt aus der Krümmung
function kTempo(P,zu,quer){const N=P.length,g=i=>P[zu?(i+N*2)%N:clamp(i,0,N-1)];P.forEach((p,i)=>{const a=g(i-2),b=g(i+2),w=Math.abs(winkelD(Math.atan2(b[0]-p[0],b[1]-p[1])-Math.atan2(p[0]-a[0],p[1]-a[1]))),l=Math.hypot(b[0]-a[0],b[1]-a[1])/2||1;p[2]=clamp(Math.sqrt(quer*l/Math.max(w,.01)),9,160)});return P}
/* Rechte Spur: so weit nach rechts, wie dort noch Weg ist */
function kSpur(P){const N=P.length,o=P.map((p,i)=>{const a=P[(i-2+N)%N],b=P[(i+2)%N],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l,(b[0]-a[0])/l],h=kHoch(p[0]>>2,p[1]>>2);let k=4.7;for(;k>0;k-=.6){let ok=true;for(const e of[k,k+2.4,k+4.6]){const c=kHoch(p[0]+n[0]*e>>2,p[1]+n[1]*e>>2);if(c<0||Math.abs(c-h)>2)ok=false}if(ok&&kEng(p[0]+n[0]*k>>2,p[1]+n[1]*k>>2)<=kEng(p[0]>>2,p[1]>>2))break}
    {const c=P[(i-5+N)%N],d=P[(i+5)%N],w=winkelD(Math.atan2(d[0]-p[0],d[1]-p[1])-Math.atan2(p[0]-c[0],p[1]-c[1]));if(w<-.05)k=Math.min(k,Math.max(0,25/-w-21))}return[n,Math.max(0,k)]});
  let w=o.map(e=>e[1]);w=w.map((v,i)=>{let m=v;for(let k=-3;k<4;k++)m=Math.min(m,w[(i+k+N)%N]);return m});for(let k=0;k<4;k++)w=w.map((v,i)=>(v*2+w[(i+1)%N]+w[(i-1+N)%N])/4);return P.map((p,i)=>[p[0]+o[i][0][0]*w[i],p[1]+o[i][0][1]*w[i]])}
/* Rundkurse. Straßenpunkte kommen aus ROADS samt Schlenkern, in der Stadt geht es im Uhrzeigersinn um den Platz */
function strPunkt(r,u){const[a,b]=ROADS[r],L=Math.hypot(b.x-a.x,b.z-a.z),dx=(b.x-a.x)/L,dz=(b.z-a.z)/L,s=Math.min(1,Math.min(u,1-u)*6);let n=0;for(let i=0;i<14;i++){const x=a.x+dx*u*L+dz*n,z=a.z+dz*u*L-dx*n;n+=(-(noise(x/38,z/38)-.5)*26*s-n)*.7}return[a.x+dx*u*L+dz*n,a.z+dz*u*L-dx*n]}
const VERK={R:[],an:2,t:0,n:[0,3,5,8]},VERKN=['aus','wenig','normal','viel'];try{const v=localStorage.getItem('schutt-verkehr');if(v!==null)VERK.an=clamp(+v|0,0,3)}catch(e){}
function verkehrInit(){KW=W>>2;KD=D>>2;const kn=KW*KD;KH=new Int16Array(kn);KU=new Uint8Array(kn);KT=new Int32Array(kn).fill(-1e9);KA=new Float32Array(kn);KB=new Int32Array(kn);KM=new Int32Array(kn)}
// Läuft beim ersten Spielschritt, dann stehen auch Bagger und Wracks an ihrem Platz
function verkehrPlan(){VERK.plan=true;const kn=KW*KD,t0=performance.now(),S=(r,...u)=>u.map(k=>strPunkt(r,k)),NW=[[716,743],[745,760]],
  HO=[[505,686],[540,692],[580,689]],HW=[[590,677],[568,681],[546,659],[530,655],[500,657]],
  L={sued:[...NW,[766,790],[766,825],[765,864],[735,872],[706,840],[702,806],...S(4,.76,.7,.64,.55,.4,.25,.14),...S(0,.18,.35,.55,.72),...HO,...S(5,.25,.35,.48,.54,.6,.66)],
    sued2:[[722,796],[712,770],...S(5,.66,.6,.54,.48,.35,.25),...HW,...S(0,.72,.55,.35,.18),...S(4,.14,.25,.4,.55,.64,.7,.76)],
    nord:[...NW,[768,740],...S(6,.8,.65,.5,.35,.2),...S(1,.8,.68,.62,.56,.5,.44,.25),[520,606],[489,638],[490,672],...HO,...S(5,.25,.35,.48,.54,.6,.66)],
    platz:[...NW,[766,790],[766,825],[765,864],[735,872],[706,840],[706,800]]};
  // Was schon steht (Bagger, Wracks, geparkte Autos), gilt beim Planen als Wand
  const fest=[];for(const o of bodies)if(o.n>40&&!o.rag&&Math.hypot(...o.v)<1){const X=(o.gw||0)*.5+2,Z=(o.d||0)*.5+2,x=qrot(o.q,1,0,0),z=qrot(o.q,0,0,1);for(let c=-Z;c<=Z;c+=2)for(let a=-X;a<=X;a+=2){const i=(o.p[2]+x[2]*a+z[2]*c>>2)*KW+(o.p[0]+x[0]*a+z[0]*c>>2);if(i>=0&&i<kn){KH[i]=-1;KU[i]=0;KT[i]=1e9;fest.push(i)}}}
  VERK.fest=fest.length;
  for(const n in L){const V=L[n];let P=[],ok=true;for(let i=0;i<V.length&&ok;i++){const a=V[i],b=V[(i+1)%V.length],w=kWeg(a[0],a[1],b[0],b[1],9000);if(!w){ok=false;(VERK.f=VERK.f||[]).push([n,i,a.map(v=>v|0).join(),b.map(v=>v|0).join()])}else P.push(...w.slice(0,-1))}
    if(!ok)continue;P=kTeil(kGlatt(P,true,14),true,5);P=kTeil(kGlatt(kSpur(P),true,5),true,5);P=kTempo(P,true,15);P.name=n;VERK.R.push(P)}
  for(const i of fest)KT[i]=-1e9;kEngen();VERK.ms=performance.now()-t0}
/* Engstellen: Wo neben der Spur kein Platz für Gegenverkehr ist, darf nur eine Richtung hinein.
   p[3] ist die Nummer der Engstelle, VERK.E[n] merkt sich, wer gerade durch will */
function kEngen(){const L=[];VERK.E=[];
  for(const P of VERK.R){const N=P.length,e=P.map((p,i)=>{const a=P[(i-2+N)%N],b=P[(i+2)%N],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/l,nz=-(b[0]-a[0])/l,h=kHoch(p[0]>>2,p[1]>>2);for(const k of[8,12]){const c=kHoch(p[0]+nx*k>>2,p[1]+nz*k>>2);if(c<0||Math.abs(c-h)>3)return true}return false});
    // Kurze Lücken schließen, einzelne Pfosten vergessen
    const f=e.map((v,i)=>{if(v)return true;let a=false,b=false;for(let k=1;k<5;k++){a=a||e[(i-k+N)%N];b=b||e[(i+k)%N]}return a&&b});P.forEach((p,i)=>{let n=0;for(let k=-3;k<4;k++)if(f[(i+k+N)%N])n++;p[3]=-1;if(f[i]&&n>2)L.push(p)})}
  for(const s of L){if(s[3]>=0)continue;const n=VERK.E.length,Q=[s];s[3]=n;while(Q.length){const p=Q.pop();for(const q of L)if(q[3]<0&&(q[0]-p[0])**2+(q[1]-p[1])**2<196){q[3]=n;Q.push(q)}}VERK.E.push([])}}
// Tempo bis zum Halt vor einer Engstelle, durch die gerade jemand entgegenkommt
function kiEnge(F,P,i,v){const K=F.ki;let z=-1,k=0;const n=Math.ceil((v*v/34+F.T.L/2+14)/5);for(;k<=n;k++){z=kiAn(P,i+k)[3];if(z>=0)break}
  if(K.eng>=0&&K.eng!==z){VERK.E[K.eng]=VERK.E[K.eng].filter(e=>e.F!==F);K.eng=-1}if(!(z>=0))return 1e9;
  const E=VERK.E[z]=VERK.E[z].filter(e=>e.F.b.rb&&e.F.ki&&e.F.ki.eng===z&&e.F.ki.fest<5),a=kiAn(P,i+k+1),b=kiAn(P,i+k+4),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;
  if(E.some(e=>e.F===F))return 1e9;
  // Entgegen heißt: der andere fährt auf seiner Strecke an dieser Stelle in die andere Richtung
  const gegen=E.some(e=>{let m=1e9,q=0;const R=e.P;for(let j=0;j<R.length;j++)if(R[j][3]===z){const s=(R[j][0]-a[0])**2+(R[j][1]-a[1])**2;if(s<m){m=s;q=j}}const c=kiAn(R,q+3);return m<900&&(c[0]-R[q][0])*dx+(c[1]-R[q][1])*dz<0});
  if(!gegen||k===0){K.eng=z;E.push({F,P});return 1e9}
  const s=k*5-F.T.L/2-8;return s<=0?0:Math.sqrt(34*s)*.9}
/* Fahrer. Punkte P mit Tempo, i ist der nächste Punkt */
const FIGUREN=[['arbeiter',[.16,.17,.12]],['meister',[.10,.13,.2]],['jule',[.2,.1,.06]],['wirtin',[.2,.17,.12]],['arbeiter',[.2,.06,.04]]];
function kiNeu(F,art,o){const f=art==='jagd'?['stadt',[.03,.03,.035]]:FIGUREN[R()*FIGUREN.length|0];F.ki={art,i:0,ein:{gas:0,brems:0,lenk:0,hand:false,frei:false,schlaf:false,wasser:false,genau:true},v:1e9,blk:0,fest:0,steh:0,zur:0,um:null,angst:0,kipp:0,m:100,nr:R()*99|0,takt:R()*6|0,mut:.85+R()*.3,wer:f[0],fi:figurNeu(f[0],f[1]),...o};F.ki.fi.figur=f[0];if(art==='jagd'){F.ki.bei=figurNeu('stadt',f[1]);F.ki.bei.figur='stadt';F.ki.bei.neben=true}return F.ki}
const kiAn=(P,i)=>P[P.name?i%P.length:Math.min(i,P.length-1)];
/* Lenkt F auf die Punkte P ab i, liefert den neuen Index und setzt Lenkung. zv ist das erlaubte Tempo */
function kiFolge(F,P,i,vmax,brems){
  if(F.ki.art==='verkehr')return spurFolgen(F,P,i,vmax);
const b=F.b,K=F.ki,T=F.T,p=b.p,v=Math.abs(vf),q=k=>{const a=kiAn(P,k);return(a[0]-p[0])**2+(a[1]-p[2])**2};let d=q(i);for(let k=1;k<9;k++){const e=q(i+k);if(e<d){d=e;i+=k;k=0}}
  const vor=8+v*.36,n=Math.ceil(vor/5);let z=kiAn(P,i+n);const dx=z[0]-p[0],dz=z[1]-p[2],a=winkelD(Math.atan2(-dx,-dz)-tYaw()),l=Math.max(6,Math.hypot(dx,dz)),s=clamp((v-12)/16,0,1),del=Math.atan(2*T.stand*Math.sin(clamp(a,-1.5,1.5))/l);K.ein.lenk=clamp(del/(T.lenk*(1-s)+T.winkel*1.15*s),-1,1);K.a=a;K.ab=Math.sqrt(d);
  let zv=vmax;for(let k=0;k<4+v*.32;k++)zv=Math.min(zv,Math.sqrt(kiAn(P,i+k)[2]**2*K.mut**2+2*brems*k*5));K.zv=Math.abs(a)>1.1?Math.min(zv,13):zv;return i}
function kiPedal(K,z,v){const E=K.ein,d=z-v;E.hand=false;if(z<1.5&&v<5){E.gas=E.brems=0;E.hand=true;return}E.gas=d>0?clamp(d*.1+z*.004,.12,1):0;E.brems=d<-2&&v>5?clamp(-d*.07,.05,1):0}
const kiSicht=(x,z)=>{const f=fwd(),dx=x-pl.x,dz=z-pl.z,d=Math.hypot(dx,dz)||1;return(dx*f[0]+dz*f[2])/d>.35};
// Was steht oder fährt vor mir auf meinen nächsten Punkten? Liefert das Tempo, mit dem es noch passt
function kiHind(F,P,i){const K=F.ki,p=F.b.p,v=Math.abs(vf),n=Math.min(16,5+v*v/36/5|0),hl=F.T.L/2,f=qrot(F.b.q,0,0,-1);let zv=1e9;K.wer0=null;
  const da=(x,z,r,vx,vz,wer)=>{const ax=x-p[0],az=z-p[2];if(ax*ax+az*az>14400||ax*f[0]+az*f[2]<hl*.5)return;for(let k=1;k<=n;k++){const a=kiAn(P,i+k);if((a[0]-x)**2+(a[1]-z)**2<r*r){const g=Math.hypot(ax,az)-hl-r+2.4,w=Math.max(0,vx*f[0]+vz*f[2]),s=g<=0?0:Math.sqrt(w*w+2*17*g)*.9;if(s<zv){zv=s;K.wer0=wer}return}}};
  for(const O of WAGEN){if(O===F||!O.b.rb||Math.abs(O.b.p[1]-p[1])>9)continue;const o=O.b,h=qrot(o.q,0,0,-1),l=O.T.L*.33;if(Math.abs(o.p[0]-p[0])+Math.abs(o.p[2]-p[2])>170)continue;for(const k of[-l,0,l])da(o.p[0]+h[0]*k,o.p[2]+h[2]*k,7.1,o.v[0],o.v[2],O)}
  for(const o of bodies)if(o.n>40&&!o.wagen&&o.rb&&Math.abs(o.p[1]-p[1])<o.h*.5+6&&Math.abs(o.p[0]-p[0])+Math.abs(o.p[2]-p[2])<150){const l=o.gw>o.d,h=qrot(o.q,l?1:0,0,l?0:1),q=Math.max(0,(l?o.gw-o.d:o.d-o.gw)*.5),r=Math.min(o.gw,o.d)*.5+4;for(let k=-q;k<=q;k+=6)da(o.p[0]+h[0]*k,o.p[2]+h[2]*k,r,o.v[0],o.v[2],{b:o})}
  if(!drive&&Math.abs(pl.y-p[1])<9)da(pl.x,pl.z,6,pl.vx,pl.vz,'du');for(const e of foes)if(e.hp>0&&Math.abs(e.x-p[0])+Math.abs(e.z-p[2])<110&&Math.abs(e.y-p[1])<9)da(e.x,e.z,5.4,0,0,e);return zv}
function kiSperr(F){const s=new Set();for(const O of WAGEN)if(O!==F&&O.b.rb&&Math.hypot(O.b.p[0]-F.b.p[0],O.b.p[2]-F.b.p[2])<150&&Math.hypot(O.b.v[0],O.b.v[2])<3){const h=qrot(O.b.q,0,0,-1),l=O.T.L/2+3;for(let k=-l;k<=l;k+=3)for(let c=-8;c<=8;c+=4)s.add((O.b.p[2]+h[2]*k+h[0]*c>>2)*KW+(O.b.p[0]+h[0]*k-h[2]*c>>2))}
  const m=(x,z)=>{for(let c=-6;c<=6;c+=4)for(let a=-6;a<=6;a+=4)s.add((z+c>>2)*KW+(x+a>>2))};for(const e of foes)if(e.hp>0&&Math.abs(e.x-F.b.p[0])+Math.abs(e.z-F.b.p[2])<130)m(e.x,e.z);if(!drive)m(pl.x,pl.z);
  for(const o of bodies)if(o.n>40&&!o.wagen&&o.rb&&Math.hypot(o.p[0]-F.b.p[0],o.p[2]-F.b.p[2])<130){const X=o.gw*.5+4,Z=o.d*.5+4,x=qrot(o.q,1,0,0),z=qrot(o.q,0,0,1);for(let c=-Z;c<=Z;c+=3)for(let a=-X;a<=X;a+=3)s.add((o.p[2]+x[2]*a+z[2]*c>>2)*KW+(o.p[0]+x[0]*a+z[0]*c>>2))}return s}
function kiWeg(F,x,z,max){let w=kWeg(F.b.p[0],F.b.p[2],x,z,max,kiSperr(F));if(!w&&F.ki.art==='jagd')w=kWeg(F.b.p[0],F.b.p[2],x,z,max);if(!w||w.length<2)return null;return kTempo(kTeil(kGlatt(w,false,5),false,5),false,F.ki.art==='jagd'?42:15)}
// Ein Schritt am Steuer, läuft aus wagenSchritt vor dem Fahrwerk
function kiSchritt(){const F=wg,K=F.ki,b=F.b,v=vf,E=K.ein;if(AU.wrack||AU.motor<=0){kiRaus(F,true);return}
  if(qrot(b.q,0,1,0)[1]<.4){if((K.kipp+=HZ)>1.6){kiRaus(F);return}}else K.kipp=0;
  if(AU.motor<K.m-3){if(K.art==='verkehr'){if(!K.angst)autoHupe(F);K.angst=14}K.m=AU.motor;if(AU.motor<30&&K.art==='verkehr'){K.halt=true}}if(K.angst>0)K.angst=Math.max(0,K.angst-HZ);
  if(wet(b.p[0],b.p[1]-1.5,b.p[2])){if((K.nass=(K.nass||0)+HZ)>2.5){kiRaus(F);return}}else K.nass=0;
  // Festgefahren: Der Fahrer gibt auf, das Auto verschwindet später außer Sicht
  if(K.art==='verkehr'&&K.fest>8){F.auf=true;kiRaus(F);return}
  if(K.halt){kiPedal(K,0,Math.abs(v));if(Math.abs(v)<4)kiRaus(F);return}
  if(K.art==='verkehr'){
    K.pause=Math.max(0,(K.pause||0)-HZ);
    if(K.zur>0&&K.zur<=HZ){K.zur=0;K.rangierHalt=.55}
    if(K.rangierHalt>0){K.rangierHalt-=HZ;E.gas=E.brems=0;E.lenk*=Math.exp(-HZ*7);E.hand=true;return}
  }
  if(K.zur>0){K.zur-=HZ;
    // Nicht rückwärts in den Bach oder über eine Kante
    if((tick+K.takt)%4===0){const h=kHoch(b.p[0]>>2,b.p[2]>>2),r=qrot(b.q,0,0,1),q=qrot(b.q,1,0,0);for(const s of[-3,3]){const l=F.T.L/2+5,c=kHoch(b.p[0]+r[0]*l+q[0]*s>>2,b.p[2]+r[2]*l+q[2]*s>>2);if(c<0||h>0&&h-c>3){K.zur=0;break}}if(K.zur<=0){E.gas=0;E.brems=0;E.hand=true;return}}
    E.gas=0;E.hand=false;E.brems=v>3?1:K.art==='verkehr'?(v<-5?0:.42):v<-11?0:.75;E.lenk=K.art==='verkehr'?E.lenk+clamp(K.zl-E.lenk,-3*HZ,3*HZ):K.zl;return}
  if(K.art==='jagd'){jagdFahrer(F);return}
  let P=K.R,i=K.i,um=K.um;if(um){P=um.P;i=um.i}const stadt=KU[(b.p[2]>>2)*KW+(b.p[0]>>2)]&&Math.hypot(b.p[0]-800,b.p[2]-795)<75;
  const j=kiFolge(F,P,i,(stadt?22:36)*K.mut*(K.angst?1.2:1),20);if(um){um.i=j;if(j>=um.P.length-3){K.um=null;K.i=um.ziel}}else K.i=j%P.length;
  if((tick+K.takt)%5===0){K.v=kiHind(F,P,j);K.vor=um?1e9:kiEnge(F,P,j,Math.abs(v))}const z=Math.min(K.zv,K.v,K.vor===undefined?1e9:K.vor);kiPedal(K,z,Math.abs(v));
  // Hupen, dann drumherum, dann zurück
  if(K.v<3&&Math.abs(v)<3){K.blk+=HZ;const o=K.wer0;if(K.blk>1.8&&!K.hup&&(o==='du'||o&&o===akt&&drive)){K.hup=true;autoHupe(F)}if(K.blk>1.5&&o&&o.hp&&!o.ziv&&o.alert<=0&&o.platz!==tick>>8){o.platz=tick>>8;autoHupe(F);const s=R()<.5?1:-1,f=qrot(b.q,1,0,0);o.tx=o.x+f[0]*13*s;o.tz=o.z+f[2]*13*s;o.wait=0;o.way=null}const steht=o&&!o.ki&&(o.b?Math.hypot(o.b.v[0],o.b.v[2])<2:o!=='du');if(K.blk>(o==='du'?7:o&&o.b&&!o.ki&&o!==akt?.5:3.5+K.takt*.4)&&!um&&wayK<1&&(steht||o==='du')){wayK++;K.blk=1;K.hup=false;const t=K.i+16,a=kiAn(K.R,t),P=kiWeg(F,a[0],a[1],2500);if(P&&P.length<60)K.um={P,i:0,ziel:t%K.R.length};else if(++K.fest%2===0)kiZur(K,1.2)}else if(um&&K.blk>5){K.um=null;K.blk=0;K.fest++}}else{K.blk=Math.max(0,K.blk-HZ*2);if(!K.blk)K.hup=false}
  if(!K.pause&&Math.abs(K.a)>1.6&&Math.abs(v)<5){if((K.dreh=(K.dreh||0)+HZ)>.9){K.dreh=0;K.fest+=.4;kiZur(K,1.5);K.zl=-Math.sign(K.a)}}else K.dreh=0;
  if(!K.pause&&z>6&&Math.abs(v)<1.6){if((K.steh+=HZ)>1.6){K.steh=0;K.fest++;kiZur(K,1.1+R()*.6)}}else{K.steh=0;if(v>15)K.fest=Math.max(0,K.fest-HZ*.2)}
  // Von der Strecke geschoben
  if(K.ab>16&&!um&&wayK<1&&(tick+K.takt)%90===0){wayK++;const a=kiAn(K.R,K.i+6),P=kiWeg(F,a[0],a[1],3000);if(P)K.um={P,i:0,ziel:(K.i+6)%K.R.length};else K.fest++}}
let wayK=0;const kiZur=(K,t)=>{if(K.art==='verkehr'){if(K.pause||K.wer0?.ki)return;K.pause=6;t=Math.min(.95,t);K.steh=0}K.zur=t;K.zl=-Math.sign(K.ein.lenk||R()-.5)*(.6+R()*.4)};
function autoHupe(F){const p=F.b.p,d=Math.hypot(p[0]-pl.x,p[2]-pl.z);if(d<130){const w=wg;nimmAuto(F);hupe(1/(1+d*.05));nimmAuto(w)}}
/* Aussteigen: Figur neben die Tür stellen. Danach gehört das Auto dir, wenn du willst */
function kiRaus(F,brennt){const K=F.ki;if(!K)return;F.ki=null;F.fremd=true;const vor=wg;nimmAuto(F);const T=F.T,L=K.art==='jagd'?[-3,T.B+3]:[-3],P=L.map(x=>tLoc(x,1,T.aus));nimmAuto(vor);
  P.forEach((p,n)=>{const e={x:p[0],y:0,z:p[2],vx:0,vy:0,vz:0,yaw:Math.atan2(-(pl.x-p[0]),-(pl.z-p[2])),alert:0,sus:0,cool:1+R(),walk:0,tx:p[0],tz:p[2],wait:3,see:false,ground:true,side:n?1:-1,gast:true};fwTop(p[0]|0,p[2]|0,F.b.p[1]+5);e.y=(FWT[0]>0?FWT[0]:F.b.p[1]-F.T.hoch)+.05;let t=0;while(hitBox(e.x,e.y,e.z,1.3,7.2,bodies)&&t++<14){e.y+=t%5===0?1:0;const a=t*2.1;e.x=p[0]+Math.cos(a)*t*.45;e.z=p[2]+Math.sin(a)*t*.45}
    if(K.art==='jagd')Object.assign(e,{hp:100,k:'jagd',modell:'stadt',alert:9,lk:[pl.x,pl.y,pl.z],home:{x:e.x,z:e.z,r:22}});else Object.assign(e,{hp:60,k:'ziv',ziv:true,modell:K.wer,flieht:brennt||K.angst||K.raub?22:9,ves:[.2,.2,.18],coat:[.2,.2,.18],name:'Fahrer'});foes.push(e)});ton('tuer',...F.b.p,{v:.8})}
// Der Spieler zieht den Fahrer raus
function kiRaub(F){const K=F.ki;if(!K)return;K.raub=true;kiRaus(F);if(K.art==='verkehr'){RUF.ehre-=1;RUF.angst+=1;funk(['„He! Mein Auto!“','„Nehmen Sie es! Nehmen Sie es!“','„Das ist nicht mal abbezahlt!“'][R()*3|0],2.4)}}
/* Verkehr nachfüllen und wegräumen, alles außer Sicht */
function verkehrStep(dt){wayK=0;if(!VERK.plan)verkehrPlan();if(!VERK.R.length)return;
  if(tick%30===0){for(const F of WAGEN.slice()){if(!F.b.rb||F===akt&&drive||F===truck.wagen||!(F.ki||F.fremd))continue;const d=Math.hypot(F.b.p[0]-pl.x,F.b.p[2]-pl.z),s=kiSicht(F.b.p[0],F.b.p[2]);if(d>(F.ki&&F.ki.art==='jagd'?620:s?520:360)||!s&&d>70&&(F.auf||F.ki&&F.ki.art==='verkehr'&&F.ki.fest>4)||(F.auf||F.ki&&F.ki.art==='verkehr'&&F.ki.fest>4)&&d>45&&kiDeck(F.b.p[0],F.b.p[2],d)||F.b.p[1]<5)kill(F.b)}
    for(let i=foes.length-1;i>=0;i--){const e=foes[i];if(e.gast&&e.hp>0&&Math.hypot(e.x-pl.x,e.z-pl.z)>300)foes.splice(i,1)}}
  if((VERK.t-=dt)<0){VERK.t=.8;const n=WAGEN.filter(F=>F.ki&&F.ki.art==='verkehr'&&F.b.rb).length;if(n<VERK.n[VERK.an]&&!JAGD.an&&WAGEN.length<30)for(let k=0;k<8;k++){const r=VERK.R[R()*VERK.R.length|0],i=R()*r.length|0,F=kiSetz(r,i,130,470);if(F){F.ki.R=r;F.ki.i=i;break}}}
  let n=0;for(const F of WAGEN){const K=F.ki;if(!K||!F.b.rb)continue;const p=F.b.p,d=Math.hypot(p[0]-pl.x,p[2]-pl.z);if(d<110&&n++<4)klang('verk'+K.nr,'l_brumm',p[0],p[1],p[2],clamp(.5-d*.003,.1,.45),.75+F.S.n*1.1);
    if(!drive&&d<16&&Math.hypot(F.b.v[0],F.b.v[2])>13&&!(K.hau>tick)&&boxBody(F.b,pl.x,pl.y,pl.z,1.7,7)){K.hau=tick+50;const v=Math.hypot(F.b.v[0],F.b.v[2]);hurt(Math.min(55,v*.8));pl.vx+=F.b.v[0]*1.1;pl.vz+=F.b.v[2]*1.1;pl.vy=12;ruck+=.3;ton('schlag_metall',...p,{v:.8,r:.6})}}
  jagdStep(dt)}
// Verdeckt ein Haus oder Hügel die Stelle?
function kiDeck(x,z,d){const o=[pl.x,pl.eye+3,pl.z],y=HM[(z|0)*W+(x|0)]+7-o[1],l=Math.hypot(x-o[0],y,z-o[2]);return!!ray(...o,(x-o[0])/l,y/l,(z-o[2])/l,l-3)}
function kiSetz(r,i,min,max,typ,art){const a=r[i],b=r[(i+3)%r.length],d=Math.hypot(a[0]-pl.x,a[1]-pl.z);if(d<min||d>max||d<300&&kiSicht(a[0],a[1])&&!kiDeck(a[0],a[1],d)||wet(a[0],HM[(a[1]|0)*W+(a[0]|0)]+.5,a[1]))return null;for(const O of WAGEN)if(O.b.rb&&Math.hypot(O.b.p[0]-a[0],O.b.p[2]-a[1])<34)return null;for(const e of foes)if(e.hp>0&&Math.hypot(e.x-a[0],e.z-a[1])<14)return null;if(hitBox(a[0],HM[(a[1]|0)*W+(a[0]|0)]+1.5,a[1],4,5,bodies))return null;
  const t=typ||['kleinwagen','kleinwagen','kombi','kombi','lieferwagen'][R()*5|0],F=wagenNeu(t,a[0],a[1],Math.atan2(-(b[0]-a[0]),-(b[1]-a[1])),typ==='einsatz'?EINSATZ:null);if(F)kiNeu(F,art||'verkehr');return F}
/* ------------------------------------------------------------- Verfolgung
   Beginnt, wenn du ein Auto von Thorn nimmst. Endet, wenn du sie abhängst oder keiner mehr fährt. Keine Uhr auf dem Schirm */
const EINSATZ=[.013,.014,.017],JAGD={an:false,nach:0,t:0,weg:0,alt:null,zahl:0,kaputt:0};
const jagdL=()=>WAGEN.filter(F=>F.ki&&F.ki.art==='jagd'&&F.b.rb);
function jagdStart(t){if(JAGD.an||BENCH)return;JAGD.an=true;JAGD.nach=6;JAGD.t=1.2;JAGD.weg=0;JAGD.alt=null;JAGD.kaputt=0;JAGD.zahl=0;funk(t||'„Zentrale! Da sitzt einer im Wagen vom Chef! Alle Mann hinterher!“',4.5);RUF.angst+=2}
function jagdEnde(a){if(!JAGD.an)return;JAGD.an=false;for(const F of jagdL()){F.ki.ruht=true;F.blau=false}
  if(a==='weg'){funk('„Zentrale, wir haben ihn verloren. Wiederhole: verloren.“',4);RUF.angst+=2;merk('Abgehängt','Thorns Leute suchen noch. Sie suchen in der falschen Richtung.')}
  if(a==='platt'){funk('„Zentrale? Hier fährt keiner mehr. Schickt einen Abschlepper. Schickt fünf.“',4.5);RUF.angst+=5;merk('Fuhrpark Thorn','Sechs Wagen, null zurückgegeben.')}merke()}
function jagdStep(dt){const J=JAGD;if(!J.an)return;const p=[pl.x,pl.y,pl.z];if(J.alt&&Math.hypot(p[0]-J.alt[0],p[2]-J.alt[2])>26||won){J.alt=null;jagdEnde('aus');return}J.alt=p;const L=jagdL();let nah=1e9,sieht=false,N=null;
  for(const F of L){const d=Math.hypot(F.b.p[0]-p[0],F.b.p[2]-p[2]);if(F.ki.sieht)sieht=true;if(d<nah){nah=d;N=F}}
  if(N&&nah<330)klang('sirene','l_sirene',...N.b.p,clamp(.62-nah*.0016,.06,.55),1.02);
  for(const F of WAGEN)if(F.blau&&F.b.rb&&(tick+F.nr*9)%34===0&&Math.hypot(F.b.p[0]-p[0],F.b.p[2]-p[2])<150)flash(F.b.p[0],F.b.p[1]+6,F.b.p[2],[2.2,1,.15],24,.16);
  // Nachschub aus der Umgebung, höchstens drei gleichzeitig
  J.t-=dt;if(J.t<0&&J.nach>0&&L.length<3){J.t=.4;const v=drive?akt.b.v:[0,0,0];for(let k=0;k<26;k++){const r=VERK.R[R()*VERK.R.length|0],i=R()*r.length|0;if(k<18&&(r[i][0]-p[0])*v[0]+(r[i][1]-p[2])*v[2]<Math.hypot(v[0],v[2])*40)continue;const F=kiSetz(r,i,85,k<18?210:260,'einsatz','jagd');if(!F)continue;F.blau=true;F.nr=J.zahl++;F.kr=true;F.ki.P=null;if(!kiWeg(F,p[0],p[2],7000)){J.zahl--;kill(F.b);continue}J.nach--;J.t=J.zahl<2?1.5:7;if(J.zahl===3)funk('„Wagen drei ist dran. Schneidet ihm den Weg ab!“',3);break}if(J.t<=.4)thWagen(J)}
  if(!L.length&&!J.nach){jagdEnde('platt');return}
  if(sieht&&nah<260||nah<140||J.zahl<2)J.weg=0;else if((!J.nach||L.length>1)&&(J.weg+=dt)>18)jagdEnde('weg')}
// Freie Bahn auf dem Raster?
function kLinie(x0,z0,x1,z1){const d=Math.hypot(x1-x0,z1-z0),n=Math.ceil(d/4);for(let i=0;i<=n;i++)if(!kFreiP(x0+(x1-x0)*i/n|0,z0+(z1-z0)*i/n|0))return false;return true}
function jagdFahrer(F){const K=F.ki,b=F.b,p=b.p,v=vf,E=K.ein,Z=drive&&akt.b.rb?akt.b:null,zx=Z?Z.p[0]:pl.x,zz=Z?Z.p[2]:pl.z,vx=Z?Z.v[0]:0,vz=Z?Z.v[2]:0,d=Math.hypot(zx-p[0],zz-p[2]),zt=Math.hypot(vx,vz);
  if(K.ruht){kiPedal(K,0,Math.abs(v));E.lenk=0;if(Math.abs(v)<4&&(K.aus=(K.aus||0)+HZ)>1)kiRaus(F);return}
  if((tick+K.takt)%12===0){const o=[p[0],p[1]+5,p[2]],y=pl.eye-1,l=Math.hypot(zx-o[0],y-o[1],zz-o[2])||1;K.sieht=l<300&&!ray(...o,(zx-o[0])/l,(y-o[1])/l,(zz-o[2])/l,l);K.frei=d<75&&kLinie(p[0],p[2],zx,zz)}
  // Steht das Ziel, steigen sie aus
  const steht=zt<7,halt=steht&&d<(Z?26:46)&&K.sieht;if(halt){kiPedal(K,0,Math.abs(v));if(Math.abs(v)<4){if((K.aus=(K.aus||0)+HZ)>.8)kiRaus(F)}return}K.aus=0;
  TS.stark=clamp(AU.motor/45,.35,1)*(d>150?1.35:d>70?1.12:1);
  if(K.frei){const t=clamp(d/Math.max(45,Math.abs(v)),0,.9),x=zx+vx*t,z=zz+vz*t,dx=x-p[0],dz=z-p[2],a=winkelD(Math.atan2(-dx,-dz)-tYaw()),s=clamp((Math.abs(v)-12)/16,0,1);E.lenk=clamp(Math.atan(2*F.T.stand*Math.sin(clamp(a,-1.5,1.5))/Math.max(9,Math.hypot(dx,dz)))/(F.T.lenk*(1-s)+F.T.winkel*1.15*s),-1,1);K.P=null;
    K.zv=Math.abs(a)>1?15:Math.abs(a)>.5?30:zt+(d>26?26:17)}
  else{if((!K.P||K.pi>=K.P.length-4||(tick+K.takt*11)%80===0)&&wayK<1){wayK++;const P=kiWeg(F,zx+vx*.5,zz+vz*.5,6000);if(P){K.P=P;K.pi=0;K.ohne=0}else K.ohne=(K.ohne||0)+1}
    if(!K.P){kiPedal(K,0,Math.abs(v));if(K.ohne>5)K.steh+=HZ;if(K.steh>3){K.steh=0;K.fest++;kiZur(K,1.2)}if(K.fest>4&&!kiSicht(p[0],p[2]))kill(b);return}
    K.pi=kiFolge(F,K.P,K.pi,126,34)}
  if((tick+K.takt)%6===0){K.v=1e9;if(!K.frei)K.v=Math.max(10,kiHind(F,K.P||[[zx,zz,99]],K.P?K.pi:0));if(K.wer0===akt)K.v=1e9}
  const z=Math.min(K.zv,K.v);kiPedal(K,z,Math.abs(v));if(K.frei&&d<30)E.gas=Math.max(E.gas,.8);
  if(Math.abs(v)<2){if((K.steh+=HZ)>1.1){K.steh=0;K.fest++;K.P=null;kiZur(K,.9+R()*.6)}}else if(Math.abs(v)>14){K.steh=0;K.fest=0}if((K.fest>3&&d>70||d>320)&&(!kiSicht(p[0],p[2])||kiDeck(p[0],p[2],d))){JAGD.nach++;kill(b);return}
  // Der Beifahrer schießt
  if((K.sch=(K.sch??1.5)-HZ)<0&&K.sieht&&d<125&&d>9){K.sch=.8+R()*1.1;const o=[p[0],p[1]+3.4,p[2]],y=pl.eye-1.5,l=Math.hypot(zx-o[0],y-o[1],zz-o[2]),u=[(zx-o[0])/l,(y-o[1])/l,(zz-o[2])/l];ton('gewehr',...o,{v:.9,ref:60,min:.02});flash(o[0]+u[0]*8,o[1]+u[1]*8,o[2]+u[2]*8,[2.5,1.7,.8],26,.05);for(let k=1;k<7;k++)puff(o[0]+u[0]*l*k/7,o[1]+u[1]*l*k/7,o[2]+u[2]*l*k/7,0,0,0,.35,0,.09,FIRE,.9);
    const tr=clamp(.6-d/260,.1,.5);if(Z&&R()<tr){const w=wg,T=akt.T;nimmAuto(akt);const h=qrot(akt.b.q,0,0,-1),hint=h[0]*u[0]+h[2]*u[2]>0,q=tLoc(1+R()*(T.B-2),R()<.4?T.yb+1.2:1.6+R()*1.6,hint?T.L-.1:.1);autoSchuss(akt.b,...q,u);nimmAuto(w);ton('schlag_metall',...akt.b.p,{v:.45,r:1.7});if(R()<.35)hurt(5)}else if(!Z&&R()<tr*.6)hurt(8)}}
function verkehrMenue(){const b=$('#bild');if(!b)return;const l=document.createElement('label'),s=document.createElement('select');VERKN.forEach((n,i)=>s.append(new Option(n,i,false,i===VERK.an)));s.onchange=()=>{VERK.an=+s.value;try{localStorage.setItem('schutt-verkehr',s.value)}catch(e){}if(!VERK.an)for(const F of WAGEN.slice())if(F.ki&&F.ki.art==='verkehr')kill(F.b)};l.append('Verkehr ',s);b.append(l)}
 
// Zivilverkehr folgt der Straßenlinie kontinuierlich statt dem nächsten Rasterpunkt.
function spurFolgen(F,P,i,vmax){
  const K=F.ki,T=F.T,p=F.b.p,v=Math.abs(vf);
  let best=Infinity,j=i,u=0;
  for(let k=i;k<=i+5;k++){
    const a=kiAn(P,k),b=kiAn(P,k+1),x=b[0]-a[0],z=b[1]-a[1];
    const f=clamp(((p[0]-a[0])*x+(p[2]-a[1])*z)/(x*x+z*z||1),0,1);
    const d=(a[0]+x*f-p[0])**2+(a[1]+z*f-p[2])**2;
    if(d<best){best=d;j=k;u=f}
  }
  const ziel=dist=>{
    const f=j+u+dist/5,k=Math.floor(f),a=kiAn(P,k),b=kiAn(P,k+1);
    return [a[0]+(b[0]-a[0])*(f-k),a[1]+(b[1]-a[1])*(f-k)]
  };
  const nah=ziel(10+v*.39),weit=ziel(19+v*.53);
  const x=nah[0]-p[0],z=nah[1]-p[2],yaw=tYaw();
  const a=winkelD(Math.atan2(-x,-z)-yaw),b=winkelD(Math.atan2(p[0]-weit[0],p[2]-weit[1])-yaw);
  const s=clamp((v-12)/16,0,1),winkel=T.lenk*(1-s)+T.winkel*(FWK.hilfe===2?1.7:1.12)*s;
  const delta=Math.atan(2*T.stand*Math.sin(clamp(a,-1.45,1.45))/Math.max(8,Math.hypot(x,z)));
  const lenk=clamp(delta/winkel,-1,1);
  K.ein.lenk+=clamp((lenk-K.ein.lenk)*(1-Math.exp(-HZ*9)),-3.8*HZ,3.8*HZ);
  K.a=a;K.ab=Math.sqrt(best);
  let tempo=vmax;
  for(let t=0;t<14;t++){
    const lim=kiAn(P,j+t)[2]*.86*K.mut;
    tempo=Math.min(tempo,Math.sqrt(lim*lim+22*Math.max(0,(t-u)*5-3)));
  }
  if(K.ab>8)tempo=Math.min(tempo,Math.max(7,22-K.ab*.72));
  K.zv=Math.min(tempo,36/(1+Math.abs(a)*1.8+Math.abs(winkelD(b-a))*1.65));
  return j
}
