'use strict';
/* Alle Autos außer dem Truck: Tafeln, Aufstellen, Motorschaden, Feuer, Hupe.
   Modelle und Maße kommen aus blender/wagen.py. Fahren in js/truck.js und js/fahrwerk.js, Schaden und Zeichnung in js/auto.js */
const WTYP={
  kleinwagen:{name:'Kleinwagen',masse:400,vmax:118,kraft:1000,antrieb:[.5,0],lenk:.62,winkel:.15,grip:[1,1.03],roll:1,luft:.9,ton:1.5,kam:.78},
  kombi:{name:'Kombi',masse:520,vmax:126,kraft:1050,antrieb:[.5,0],lenk:.6,winkel:.15,grip:[1,1.04],roll:1,luft:.85,ton:1.3,kam:.82},
  limousine:{name:'Thorns Limousine',masse:760,vmax:150,kraft:1650,antrieb:[0,.5],lenk:.58,winkel:.14,grip:[1.06,1.05],roll:.9,luft:.6,ton:.92,kam:.86,panzer:1.8},
  einsatz:{name:'Einsatzwagen',masse:720,vmax:140,kraft:1500,antrieb:[.25,.25],lenk:.6,winkel:.15,grip:[1.08,1.1],roll:1.05,luft:.8,ton:1.02,kam:.92,panzer:1.35},
  lieferwagen:{name:'Lieferwagen',masse:700,vmax:102,kraft:880,antrieb:[0,.5],lenk:.6,winkel:.16,grip:[.97,1],roll:1.25,luft:1.5,ton:1.1,kam:.98}};
function wagenModelle(){const L=[];
  const da={kleinwagen:typeof KLEINWAGEN_MESH!=='undefined'&&[KLEINWAGEN_MESH,KLEINWAGEN_MASS],kombi:typeof KOMBI_MESH!=='undefined'&&[KOMBI_MESH,KOMBI_MASS],limousine:typeof LIMOUSINE_MESH!=='undefined'&&[LIMOUSINE_MESH,LIMOUSINE_MASS],einsatz:typeof EINSATZ_MESH!=='undefined'&&[EINSATZ_MESH,EINSATZ_MASS],lieferwagen:typeof LIEFERWAGEN_MESH!=='undefined'&&[LIEFERWAGEN_MESH,LIEFERWAGEN_MASS]};
  for(const n in da)if(da[n])L.push([WTYP[n].T=wagenTafel(WTYP[n],da[n][1]),da[n][0]]);return L}
/* Aus wenigen Angaben die ganze Fahrzeugtafel. M sind die Maße des Modells, Boden bei y 0 */
function wagenTafel(E,M){const m=E.masse,{B,L}=M,w=1.5,sz=(M.za+M.zb)/2-(E.antrieb[0]?.7:.1),v=(M.zb-sz)/(M.zb-M.za),x=.45,g=E.vmax/.9,bus=M.yd>8,hf=M.yb-M.ys;
  const rad=[[x,M.za,1,E.antrieb[0],E.grip[0],0,.3,v*2],[B-x,M.za,1,E.antrieb[0],E.grip[0],0,.3,v*2],[x,M.zb,0,E.antrieb[1],E.grip[1],1,.2,2-v*2],[B-x,M.zb,0,E.antrieb[1],E.grip[1],1,.2,2-v*2]];
  const hu=[];for(const a of[.1,B*.35,B*.65,B-.1])for(let i=0;i<7;i++)for(const y of[1.3,M.yb-.2]){const z=L*i/6,e=a<1||a>B-1||i===0||i===6;if(y>2&&!e)continue;hu.push([a,y<2&&(i===0||i===6)?1.7:y,z])}for(const a of[.5,B/2,B-.5])for(const z of[M.zr0,(M.zr0+M.zr1)/2,M.zr1])hu.push([a,M.yd,z]);
  const S=M.H;
  return{typ:M.typ,name:E.name,masse:m,traeg:[m*(L*L+12)/12,m*(L*L+B*B)/12,m*(B*B+20)/12],mitteZ:sz,schwer:[0,0,0],rad,nabe:M.R+w/2,radius:M.R,weg:w,feder:20*m,druck:1.35*m,zug:2.5*m,heben:1.25*E.roll*(bus?.85:1),stand:M.zb-M.za,vorn:sz-M.za,
    lenk:E.lenk,winkel:E.winkel,bremse:64*m,kraft:E.kraft*m,gaenge:[.24,.4,.58,.79,1.06].map(k=>k*g),rueck:30,schalt:.18,leer:.2,luft:.00047*m*E.luft,gleit:.42,
    B,L,mitte:B/2,huelle:hu,ramm:{x:[-.4,B*.25,B*.5,B*.75,B+.4],y:[1.2,2.6,4,M.yd-.3],vor:-1,nach:L+1,ab:20,r:.74,bremst:2.4,weh:.85/(E.panzer||1)},kam:E.kam,ton:E.ton,aus:(M.t0+M.t1)/2,hart:E.panzer||1,
    hx:[B/2,M.yb+1.25,Math.max(M.zc-1.2,1.2)],auge:[S[0],S[1]+2.9,S[2]-.3],
    ort:M.ort,teile:{1:{hp:40,h:[B*.38,.12,M.zc*.42],c:[0,0,-M.zc*.42],m:9},2:{hp:40,h:[.2,hf*.5,(M.t1-M.t0)/2],c:[.1,.2,(M.t1-M.t0)/2],m:9},3:{hp:40,h:[.2,hf*.5,(M.t1-M.t0)/2],c:[-.1,.2,(M.t1-M.t0)/2],m:9},4:{hp:38,h:M.k4.h,c:M.k4.c,m:9},13:{hp:28,h:[B*.48,.35,.25],c:[0,0,-.1],m:7}},
    yb:M.yb,yu:1.1,haube:[M.zc,M.yb-1.4],stoss:2.1,tuer:[M.t0-.2,M.t1+.2,1.2],klappe:[L-1.3,2],lampe:[M.lx,M.ly,-.1],kab:[M.zc,bus?L-.2:M.zh,M.yb-.1,M.yd],bauch:M.yb*.6,scheibe:[[M.yb+1,(M.zc+M.zr0)/2],[M.yb+1,(M.zr1+M.zh)/2]],teiler:M.t1-.4,seite:[.4,M.yb+.9,M.t0+1.4,M.t1-.4],auspuff:[M.ax,.75,L+.1],schlag:.03/(E.panzer||1),
    innen:[.42,.8,M.zc+.05,B-.42,M.yd-.1,(bus?M.t1+.4:M.zh)-.1],form:[B/2,99,M.t1-.4,0],achse:[M.za+M.R+.5,M.zb+M.R+.5],schmutz:[2.7,.3,1.5,.7],
    sitz:{H:S,g:.8,fuss:[.5,-.62,-2.3],rad:.75,lehn:-.1},vox:wagenVox(M)}}
function wagenVox(M){const v=[],B=Math.round(M.B)-1,L=Math.round(M.L)-1,yb=Math.round(M.yb)-1,yd=Math.round(M.yd)-1,c0=Math.round((M.zc+M.zr0)/2),c1=Math.min(L,Math.round((M.zr1+M.zh)/2)),p=(a0,b0,k0,a1,b1,k1,m)=>{for(let y=b0;y<=b1;y++)for(let z=k0;z<=k1;z++)for(let x=a0;x<=a1;x++)v.push([x,y,z,m])};
  p(0,1,0,B,yb,L,STEEL);p(0,yb+1,c0,B,yd,c1,STEEL);return v}
// Lackfarben der Zeit als lineares RGB
const LACKE=[[.36,.05,.03],[.42,.33,.17],[.10,.19,.12],[.045,.12,.25],[.55,.53,.46],[.46,.20,.03],[.20,.22,.23],[.24,.34,.38]];
function wagenNeu(typ,x,z,yaw,lack,alt){const E=WTYP[typ],T=E.T;if(!T)return null;const b=bodyOf(T.vox);b.vis=false;T.hoch=b.com[1]+.1;T.schwer=[T.mitte-b.com[0],T.yb*.42-b.com[1],T.mitteZ-b.com[2]];
  const h=T.yb,k=T.kab,F=fahrzeug(T,b);place(b,[x,HM[(z|0)*W+(x|0)]+T.hoch+.15,z],qy(yaw),[0,0,0],[0,0,0],false);glatteForm(b,T,[[.1,.8,.1,T.B-.1,h,T.L-.1],[.4,h-.4,(k[0]+T.scheibe[0][1])/2,T.B-.4,k[3],Math.min(T.L-.1,T.scheibe[1][1])]]);
  const vor=wg;nimmAuto(F);autoNeu();AU.lack=lack||LACKE[R()*LACKE.length|0];AU.dreck=.1+R()*.25;b.eisen=true;if(typ==='limousine')b.limo=true;
  if(alt){F.schrott=true;AU.motor=30+R()*30;AU.dreck=.6+R()*.3;AU.glas=[R()*.7,R()*.9,R()*.9,R()*.9];AU.riss.set([T.mitte+1,...T.scheibe[0],T.mitte-1,...T.scheibe[1],T.seite[0],T.seite[1],T.seite[2],T.B-T.seite[0],T.seite[1],T.seite[2]]);AU.lampe=[R()<.5?0:1,R()<.5?0:1];for(let i=0;i<4;i++){const s=R()<.5;AU.beule.push({p:[s?.1:T.B-.1,1.5+R()*(h-1.6),R()*T.L],d:[s?1:-1,0,0],t:.1+R()*.25})}}
  nimmAuto(vor);return F}
/* Geparkte Autos. Stadt: Platz und Straßen, Thorns Limousine steht vor seinem Haus */
const PARK=[['kleinwagen',777,816,1.5708,3],['kombi',836,742,0,0],['lieferwagen',855,840,1.5708,4],['kleinwagen',815,825,0,1],['limousine',818,816,-1.5708,[.006,.006,.008]],['kombi',853,754,0,2]];
function wagenInit(){verkehrInit();for(const[t,x,z,a,c]of PARK)wagenNeu(t,x,z,a,typeof c==='number'?LACKE[c]:c)}
function wagenWeg(F){const i=WAGEN.indexOf(F);if(i>=0)WAGEN.splice(i,1);for(const l of F.A.lose||[])if(l&&l.rb)PW.removeRigidBody(l.rb);if(akt===F){if(drive){drive=false;hushTruck();if(bro.ride)bro.ride=false}akt=truck.wagen}if(wg===F)nimmAuto(akt)}
/* Nächstes Auto zum Einsteigen: Abstand zur Karosserie, nicht zur Mitte */
function wagenNah(){let b=null,d=5.5;const vor=wg;for(const F of WAGEN){if(F.b===truck||!F.b.rb||F.b.wait||F.A.wrack||F.A.motor<=0||Math.hypot(F.b.p[0]-pl.x,F.b.p[2]-pl.z)>22||Math.abs(F.b.p[1]-pl.y)>11)continue;nimmAuto(F);const l=autoWelt(pl.x,pl.y+3,pl.z),T=F.T,q=Math.hypot(l[0]-clamp(l[0],0,T.B),l[2]-clamp(l[2],0,T.L));if(q<d){d=q;b=F}}nimmAuto(vor);
  if(b&&b.ki&&Math.hypot(b.b.v[0],b.b.v[2])>16)return null;if(b&&truck&&truck.rb&&Math.hypot(pl.x-truck.p[0],pl.z-truck.p[2])-7<d)return null;return b}
// Motor: raucht, verliert Kraft, brennt, fliegt in die Luft
function wagenMotor(n){if(AU.wrack||AU.motor<=0||n<=0)return;AU.motor-=n/(wg.T.hart||1);TS.stark=clamp(AU.motor/45,.35,1);if(AU.motor<=0){AU.motor=0;AU.brennt=.01;ton('zuendung',...wg.b.p,{v:.9,ref:50});if(faehrt())say('Der Motor brennt. Raus hier!',2.5)}}
function wagenTick(){const A=AU,b=wg.b;if(A.wrack){if(A.brennt>21){const v=b.rb.linvel(),l=Math.hypot(v.x,v.z),k=Math.min(1,16/(l||1));if(v.y>30||k<1)b.rb.setLinvel({x:v.x*k,y:Math.min(30,v.y),z:v.z*k},true)}if(A.brennt>0){A.brennt-=HZ;if(A.brennt<=0)A.brennt=0;else if(tick%22===0)puff(...tLoc(wg.T.mitte,wg.T.yb+.5,wg.T.L*(.2+.4*R())),(R()-.5)*4,10+R()*5,(R()-.5)*4,1.8,6,1.9,[.16,.155,.15],.2)}return}
  if(A.brennt>0){A.brennt+=HZ;TS.stark=.2;if(tick%14===0)puff(...tLoc(wg.T.mitte,wg.T.yb+.8,2.4),(R()-.5)*4,12+R()*6,(R()-.5)*4,1.5,5.5,1.6,[.15,.145,.14],.24);if(A.brennt>5.5)wagenHoch(wg)}
  else if(A.motor<45&&faehrt()&&R()<.05+.25*(1-A.motor/45))puff(...tLoc(wg.T.mitte+(R()-.5)*2,wg.T.yb-.2,2),(R()-.5)*3+b.v[0]*.5,7+R()*4,(R()-.5)*3+b.v[2]*.5,1.4,6,1.3,A.motor<20?[.12,.12,.12]:[.6,.6,.62],.3)}
function wagenHoch(F){const A=F.A,b=F.b;if(A.wrack)return;A.wrack=true;A.brand=1;A.motor=0;A.glas=[1,1,1,1];A.lampe=[0,0];A.brennt=22;const p=b.p.slice();
  if(drive&&akt===F){leaveTruck();if(drive){drive=false;bro.ride=false;pl.y=p[1]+3;pl.eye=pl.y+6.3}hushTruck()}
  for(const i of[1,2,3,4,13])if(!A.lose[i]&&R()<.8)autoAb(i,[0,-1,0],50);
  spaeter(0,()=>{explode(p[0],p[1]-1,p[2],10,'benzin');if(b.rb){b.rb.wakeUp();b.rb.applyImpulse({x:(R()-.5)*F.T.masse*8,y:F.T.masse*13,z:(R()-.5)*F.T.masse*8},true);b.rb.applyTorqueImpulse({x:(R()-.5)*F.T.traeg[0]*3,y:0,z:(R()-.5)*F.T.traeg[2]*4},true)}});merk('Auto + Feuer','Erst raucht es, dann brennt es, dann fehlt das Auto.')}
// Flammen, gerechnet beim Zeichnen
function wagenFeuer(p,q){const T=wg.T,k=AU.wrack?clamp(AU.brennt/8,0,1)*.7:clamp(AU.brennt/2,.3,1);for(let i=0;i<5;i++){const w=tLoc(T.mitte+Math.sin(i*2.4)*T.B*.3,T.yb-.6,AU.wrack?T.L*(.15+.17*i):1+i*.7,p,q);flamme(w[0],w[1],w[2],3.2*k,(5+i%2*2)*k,i*3.7,.95)}}
function hupe(laut){if(!AC)return;const lt=.09*(laut||1);const t=AC.currentTime,g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(lt,t+.02);g.gain.setValueAtTime(lt,t+.32);g.gain.linearRampToValueAtTime(0,t+.4);g.connect(TF);for(const f of[392,494]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f/Math.max(.9,Math.min(1.25,1.9-wg.T.ton*.6));const l=AC.createBiquadFilter();l.type='lowpass';l.frequency.value=1700;o.connect(l);l.connect(g);o.start(t);o.stop(t+.45)}
  for(const e of foes)if(e.ziv&&e.hp>0&&Math.hypot(e.x-wg.b.p[0],e.z-wg.b.p[2])<40)e.yaw=Math.atan2(-(wg.b.p[0]-e.x),-(wg.b.p[2]-e.z))}
