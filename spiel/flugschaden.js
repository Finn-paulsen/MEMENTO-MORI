'use strict';
/* Schäden im Flug: Löcher und Druck, Sog, rutschende Ladung, Tragflächen, Hydraulik, Bordstrom.
   Alles wird am Voxelgerüst abgelesen. Wer nichts kaputt macht, merkt davon nichts. Keine Uhr */
const FLS={druck:1,loch:0,neu:null,kraft:0,masken:false,dicht:false,lage:[0,0,0],vs:null,aw:[0,0,0],fl:[1,1],heck:1,hyd:true,strom:true,sag:{},rohr:null,wunde:null,lad:[],stT:0,n0:{},licht:1};
// Technik im Frachtraum: Lage im Gerüst, was dort steht
const FTECH={hyd:[80,11,110,83,15,113],bat:[80,11,44,83,14,47]};
// Nur ins Leere bauen, sonst wäre der Rumpf an der Rundung offen
function flugTechnikBau(){if(!FLO)return;for(const k in FTECH){const[a,b,c,d,e,f]=FTECH[k],m=k==='hyd'?RED:OLIV;for(let y=b-1;y<=e;y++)for(let z=c;z<=f;z++)for(let x=a;x<=d;x++){const j=idx(FLO.x+x,FLO.y+y,FLO.z+z);if(!V[j])V[j]=y<b?STEEL:m}}}
function flugSchadenInit(){if(!FLO)return;const P=(a,b,c)=>[FLO.x+a,FLO.y+b,FLO.z+c];tafel(...P(84.04,13.4,112),'e',3.2,1.1,'HYDRAULIK',{bg:'#d9a21b',fg:'#14120e',weit:40});tafel(...P(84.04,13,46),'e',3.2,1.1,'BORDSTROM',{bg:'#d9a21b',fg:'#14120e',weit:40})}
const fsWelt=(a,b,c)=>gfPunkt(gfLuft(),a,b,c),fsDa=(a,b,c)=>{const p=fsWelt(a,b,c);return V[idx(p[0]|0,p[1]|0,p[2]|0)]};
// Einmal ermitteln, welche Zellen den Druck halten und welche tragen
function fsListen(){if(FLS.rohr)return;const G=hautRaster(FLO.T,0),rohr=[],fl=[[],[]],heck=[];let i=0;for(let b=0;b<G.h;b++)for(let c=0;c<G.d;c++)for(let a=0;a<G.w;a++,i++){const m=G.g[i];if(!m)continue;const q=a-86.5;if((m===RUMPF||m===FGLAS)&&Math.abs(q)<13&&b>7&&b<33&&c>13&&c<172)rohr.push(a,b,c);else if((m===RUMPF||m===HOLM)&&Math.abs(q)>14&&c>48&&c<124&&(a+b*3+c)%3===0)fl[q<0?0:1].push(a,b,c);else if(c>=174&&(a+b+c)%2===0)heck.push(a,b,c)}FLS.rohr=rohr;FLS.trag=fl;FLS.heckL=heck}
const fsAnteil=(L,w)=>{let n=0,s=0;for(let i=0;i<L.length;i+=3){const k=w?w(L[i]):1;s+=k;if(fsDa(L[i]+.5,L[i+1]+.5,L[i+2]+.5))n+=k}return s?n/s:1};
function fsTechnik(k){const[a,b,c,d,e,f]=FTECH[k];let n=0;for(let y=b;y<=e;y++)for(let z=c;z<=f;z++)for(let x=a;x<=d;x++)if(fsDa(x+.5,y+.5,z+.5))n++;if(FLS.n0[k]===undefined)FLS.n0[k]=n;return FLS.n0[k]<20||n>FLS.n0[k]*.55}
function fsRuf(k,t,s){if(FLS.sag[k])return;FLS.sag[k]=true;ton('gong',undefined,0,0,{v:.5,str:0});if(GF.drin)funk(t,s||4)}
/* Ladung: Servierwagen auf Rollen im Gang, Kisten im Frachtraum */
function fsKasten(a,b,c,w,h,d,m,rolle){const X=[],Y=[],Z=[],M=[],o=fsWelt(a,b,c).map(Math.floor);for(let y=0;y<h;y++)for(let z=0;z<d;z++)for(let x=0;x<w;x++){if(V[idx(o[0]+x,o[1]+y,o[2]+z)])return null;X.push(o[0]+x);Y.push(o[1]+y);Z.push(o[2]+z);M.push(m(x,y,z))}
  const k=mkBody(Int16Array.from(X),Int16Array.from(Y),Int16Array.from(Z),Uint8Array.from(M),X.length);place(k,k.com,[0,0,0,1],[0,0,0],[0,0,0]);k.ladung=true;if(rolle){k.rollt=true;for(let i=0;i<k.rb.numColliders();i++){const q=k.rb.collider(i);q.setFriction(.03);q.setFrictionCombineRule&&q.setFrictionCombineRule(RP.CoefficientCombineRule.Min)}}return k}
function fsLaden(){FLS.lad=FLS.lad.filter(b=>b.rb&&!b.dead&&gfInnen(gfLuft(),...b.p));if(FLS.lad.length)return;const wagen=(x,y,z)=>y===4?WHITE:y===0?DUNKEL:z===0||z===3?BLUE:STEEL,kiste=(x,y,z)=>(x===0||x===4)&&(y===0||y===3)?PLANK:CRATE;
  for(const c of[34,86,122]){const k=fsKasten(85,19,c,3,5,4,wagen,true);if(k)FLS.lad.push(k)}for(const[a,c]of[[82,74],[87,74],[82,88],[87,88]]){const k=fsKasten(a,11,c,5,4,5,kiste);if(k)FLS.lad.push(k)}}
function fsLeeren(){for(const b of FLS.lad)if(b.rb&&!b.dead&&gfInnen(gfLuft(),...b.p))kill(b);FLS.lad=[]}
function fsNeu(){Object.assign(FLS,{druck:1,loch:0,neu:null,kraft:0,masken:false,dicht:false,vs:null,aw:[0,0,0],lage:[0,0,0],fl:[1,1],heck:1,hyd:true,strom:true,sag:{},n0:{},wunde:null,stT:0});fsListen();fsLaden()}
// Werte für das Flugmodell
const fsRuder=()=>({auf:.3+.7*(FLS.fl[0]+FLS.fl[1])/2,kipp:clamp((FLS.fl[1]-FLS.fl[0])*1.3,-.8,.8),steuer:(FLS.hyd?1:.35)*(.35+.65*FLS.heck)});
function fsMessen(){const L=FLS.rohr;let n=0;const s=new Set(),neu=[0,0,0];let m=0;for(let i=0;i<L.length;i+=3)if(!fsDa(L[i]+.5,L[i+1]+.5,L[i+2]+.5)){n++;s.add(i);if(!FLS.wunde||!FLS.wunde.has(i)){neu[0]+=L[i];neu[1]+=L[i+1];neu[2]+=L[i+2];m++}}
  if(m&&(m>1||n<4)){const p=neu.map(v=>v/m+.5);FLS.neu=p;FLS.dicht=false}FLS.wunde=s;FLS.loch=n;const w=a=>.4+Math.abs(a-86.5)/60;FLS.fl=[fsAnteil(FLS.trag[0],w),fsAnteil(FLS.trag[1],w)];FLS.heck=fsAnteil(FLS.heckL);const h=fsTechnik('hyd');if(FLS.hyd&&!h){FLS.hyd=false;const p=fsWelt(82,13,112);ton(TB.zischen?'zischen':'schub',...p,{v:1,ref:40});for(let i=0;i<14;i++)puff(p[0],p[1],p[2],(R()-.5)*20,R()*12,(R()-.5)*20,2,5,2,[.5,.1,.08],.6);fsRuf('hyd','„Hydraulik ausgefallen. Bitte keine hastigen Bewegungen.“');merk('Flugzeug ohne Hydraulik','Man kann ihm Vorschläge machen.')}
  for(let i=0;i<2;i++)if(FLS.fl[i]<.86)fsRuf('fl'+i,'„Tragfläche beschädigt. Bitte sehen Sie jetzt nicht aus dem Fenster.“',5);
  const tw=FLO.tw.map(t=>!t||t.tot||t.ab);if(tw[0]&&tw[1])fsRuf('beide','„Beide Triebwerke ausgefallen. Vielen Dank, dass Sie mit Thorn Air geflogen sind.“',6);else if(tw[0])fsRuf('tw0','„Triebwerk links ausgefallen.“',3);else if(tw[1])fsRuf('tw1','„Triebwerk rechts ausgefallen.“',3)}
function fsStrom(an){if(an===FLS.strom)return;FLS.strom=an;const k=pu('kabine');ton(an?'energie':'energie_aus',undefined,0,0,{v:1});if(k){if(!an){FLS.licht=k.v;k.v=0;k.f(0)}else if(FLS.licht){k.v=1;k.f(1)}}if(!an&&GF.drin){say('Der Strom ist weg. Nur das Notlicht brennt noch.',3);merk('Flugzeug ohne Strom','Nachts sieht man wenigstens nicht, wohin es geht.')}}
const fsHalt=()=>keys.KeyE&&!pz&&!DLG;
function flugSchadenStep(dt){const g=GF;if(!FLO||!g.an||g.fertig||g.doppelt||g.phase==='schieben'||g.phase==='steht'){if(FLS.war&&!g.an){FLS.war=false;FLS.kraft=0;FLS.masken=false;if(!FLS.strom)fsStrom(true);fsLeeren()}return}
  if(!FLS.war){FLS.war=true;fsNeu()}
  if(tick%24===3)fsMessen();
  // Sprit läuft aus und daneben brennt es: dann brennt die ganze Fläche
  if(tick%24===9&&LECK.length)for(const t of FLO.tw)if(t&&t.feuer&&FLO.tank[t.i]>.05){const l=LECK.find(l=>l.s===t.i);if(l&&R()<.12){fsRuf('brand'+t.i,'„Die Tragfläche brennt. Bitte bewahren Sie Haltung.“',5);merk('Leck + Feuer','Erst tropft es, dann brennt es, dann fehlt etwas.');twTreffer(l.x,l.y,l.z,6.5);break}}
  // Bordstrom kommt aus den Triebwerken, die Batterie hält ihn beim Gleiten
  if(tick%24===15){const bat=fsTechnik('bat'),dreht=FLO.tw.some(t=>t&&!t.tot&&!t.ab&&t.n>.06);fsStrom(bat&&(dreht||g.boden||FLO.tw.some(t=>t&&!t.tot&&!t.ab)))}
  // Was man an Bord spürt: Schwerkraft in der Schräglage minus eigene Beschleunigung
  {const v=g.v;if(FLS.vs)for(let i=0;i<3;i++)FLS.aw[i]+=(clamp((v[i]-FLS.vs[i])/dt,-90,90)-FLS.aw[i])*Math.min(1,dt*5);FLS.vs=v.slice();const r=qrot(qconj(g.q),-FLS.aw[0],-60-FLS.aw[1],-FLS.aw[2]);FLS.lage=[r[0],clamp(r[1]+60,-30,75),r[2]]}
  const[lx0,ly0,lz0]=FLS.lage,quer=Math.hypot(lx0,lz0),O=gfLuft();
  if(quer>5||ly0>12)for(const b of bodies)if(b.rb&&!b.keep&&!b.flug&&gfInnen(O,b.p[0],b.p[1]-1,b.p[2])){const m=b.rb.mass()*dt;b.rb.applyImpulse({x:lx0*m,y:ly0*m,z:lz0*m},true);if(b.rollt&&Math.hypot(...b.v)>9)klang('rollt'+FLS.lad.indexOf(b),'l_brumm',...b.p,.35,1.7,{ref:14})}
  if(quer>12&&g.drin&&!g.pilot&&pl.ground&&!fsHalt()){pl.vx+=lx0*dt*.55;pl.vz+=lz0*dt*.55}
  if(quer>24){for(const e of foes)if(e.hp>0&&!(e.taumel>0)&&gfInnen(O,e.x,e.y+1,e.z)&&R()<dt*1.5)e.taumel=.9;if(!g.boden&&(FLS.wackel=(FLS.wackel||0)+dt)>1.2)fsRuf('wackel','„Wir durchfliegen leichte Turbulenzen. Bitte bleiben Sie angeschnallt.“',5)}
  // Druck und Sog. Kleine Löcher pfeifen lange, große leeren die Kabine schnell
  const hoch=!g.boden&&!g.wasser&&g.hoehe>70;if(g.boden&&!FLS.loch)FLS.druck=1;let k=0;
  if(hoch&&FLS.loch>1&&FLS.neu&&!FLS.dicht&&FLS.druck>.02){k=FLS.druck*Math.min(1,FLS.loch/26);FLS.druck=Math.max(0,FLS.druck-dt*Math.min(.3,FLS.loch*.0042))}FLS.kraft=k;
  const L=FLS.neu&&fsWelt(...FLS.neu);if(L&&hoch&&FLS.loch)klang('fsloch','l_wind',...L,.35+Math.min(1,FLS.loch/30)*.6+k*.6,FLS.loch<12?2.6-FLS.loch*.06:1.1+k*.6,{ref:26});
  if(k>.015){ruck=Math.max(ruck,k*.05);const zieh=(x,y,z)=>{const d=[L[0]-x,L[1]-y,L[2]-z],l=Math.hypot(...d)||1,a=430*k/(1+(l/17)**2);return[d[0]/l*a,d[1]/l*a,d[2]/l*a,l]};
    if(g.drin&&!g.pilot){const f=zieh(pl.x,pl.y+3,pl.z),h=fsHalt()?.06:1;pl.vx+=f[0]*dt*h;pl.vz+=f[2]*dt*h;{const n=Math.hypot(pl.vx,pl.vz);if(n>42){pl.vx*=42/n;pl.vz*=42/n}}if(f[3]<14&&FLS.loch>18){pl.vy+=Math.max(0,f[1]*dt*h);if(h===1)fsRufHalt()}else if(k>.25)fsRufHalt()}
    for(const e of foes){if(!(e.hp>0)||!gfInnen(O,e.x,e.y+1,e.z))continue;const f=zieh(e.x,e.y+3,e.z);if(f[3]<7&&FLS.loch>15&&k>.12){hurtFoe(e,999,[f[0]*.16,Math.max(4,f[1]*.16),f[2]*.16],'sog');merk('Loch + Gegner','Er wollte sowieso ans Fenster.');continue}const X=e.x+f[0]*dt*.09,Z=e.z+f[2]*dt*.09;if(!hitBox(X,e.y+.1,Z,1.4,7)){e.x=X;e.z=Z}if(k>.3)e.taumel=Math.max(e.taumel||0,.4)}
    const zug=(rb,p,s)=>{const f=zieh(...p),m=rb.mass()*dt*s;rb.applyImpulse({x:f[0]*m,y:f[1]*m+m*14*k,z:f[2]*m},true);return f[3]};
    for(const b of bodies)if(b.rb&&!b.keep&&gfInnen(O,...b.p)){const l=zug(b.rb,b.p,1);if(FLS.loch<=14&&b.n>30&&l<5.5){FLS.dicht=true;ton('schlag_metall',...L,{v:1,ref:40});if(g.drin)say('Etwas klemmt im Loch. Es ist wieder still.',3);merk('Loch + Ladung','Der Servierwagen dient jetzt als Fenster.')}}for(const r of rags)for(const q of r.parts)if(q.rb&&gfInnen(O,...q.p))zug(q.rb,q.p,1);
    if(R()<k*1.4){const p=fsWelt(80+R()*13,20+R()*8,30+R()*98),f=zieh(...p),n=Math.hypot(f[0],f[1],f[2])||1;puff(p[0],p[1],p[2],f[0]/n*34,f[1]/n*20,f[2]/n*34,2,6,.8,[.92,.95,.97],.35)}
    if(R()<k*.5)debris(...fsWelt(79+R()*15,20+R()*5,30+R()*98),(R()-.5)*8,6,(R()-.5)*8,.35,WHITE)}
  if(!FLS.masken&&hoch&&FLS.loch>5&&FLS.druck<.86){FLS.masken=true;ton(TB.masken?'masken':'schlag_holz',undefined,0,0,{v:.8});fsRuf('druck','„Kabinendruck fällt. Masken aufsetzen. Rauchen einstellen.“',5);merk('Loch im Flugzeug','Alles, was nicht festgeschraubt ist, steigt vorher aus.')}
  if(FLS.masken&&FLS.druck>.05)klang('fsalarm','l_alarm',undefined,0,0,.16,1.2)}
let fsHaltT=-99;function fsRufHalt(){const t=performance.now()*.001;if(t-fsHaltT>9&&sayT<=0){fsHaltT=t;say('E gedrückt halten: festklammern.',2.5)}}
/* Masken baumeln an der Decke, das Notlicht läuft am Boden entlang */
function flugSchadenBild(){if(!GF.an||GF.doppelt||GF.fertig||!GF.drin)return;const t=performance.now()*.001;if(FLS.masken)for(let c=34;c<128;c+=7)for(const a of[80.5,92.5]){const[x,y,z]=fsWelt(a,27,c),w=Math.sin(t*2.3+c)*.25+FLS.kraft*.8*Math.sign((FLS.neu?FLS.neu[2]:c)-c),q=qx(w);const o=qrot(q,0,-1.3,0),m=qrot(q,0,-2.8,0);cube(x+o[0],y+o[1],z+o[2],.06,2.6,.06,q,[.85,.85,.8],.1);cube(x+m[0],y+m[1],z+m[2],.62,.55,.62,q,[1,.78,.08],.35)}
  if(!FLS.strom)for(let c=30;c<130;c+=8)for(const a of[84.15,89.85]){const[x,y,z]=fsWelt(a,19.12,c),h=((t*30+130-c)%60)<10?3:1;cube(x,y,z,.18,.14,1.1,QT,[1,.12,.05],h)}}
