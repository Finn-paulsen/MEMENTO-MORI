'use strict';
/* Geschichte, Bruder, Thorn, Kapitel, Spielstand */
const bro={act:false,bro:true,cell:true,ride:false,hp:100,x:785,y:80,z:800,vx:0,vy:0,vz:0,yaw:-1.5,walk:0,alert:0,side:1,way:null,far:0,ground:true};
const BROC=[.34,.40,.22],BROH=[.16,.12,.10];let krahl=null,cityDown=false,tcity0=0,homeB=null,lines=[],lineT=0,ended=false,t0Game=0;
const talk=(...l)=>{lines.push(...l)};
const tp=()=>truck&&truck.rb?{x:truck.p[0],y:truck.p[1]+4,z:truck.p[2]}:null;
// Kapitel, Personen und Aufträge nach dem Bunker stehen in js/faden.js, die Ziele im Bunker in js/kryo.js
const GOAL=Array.from({length:12},()=>({get t(){return FD_ZIEL.t},get s(){return FD_ZIEL.s},at:()=>FD_ZIEL.at()}));GOAL[0]={t:'Freies Tal',s:'',at:()=>null};
const loadS=()=>{try{return+localStorage.getItem('mm-kapitel')||0}catch(e){return 0}},saveS=n=>{try{if(!wiese&&n>loadS())localStorage.setItem('mm-kapitel',Math.min(n,8))}catch(e){}};
function countBox(x0,y0,z0,x1,y1,z1,s){let n=0;for(let y=y0;y<y1;y+=s)for(let z=z0;z<=z1;z+=2)for(let x=x0;x<=x1;x+=2)if(V[idx(x,y,z)])n++;return n}
const hqCount=()=>countBox(HQ.x0,HQ.g+20,HQ.z0,HQ.x1,HQ.g+118,HQ.z1,3);
function initStory(){makeTruck();makeLift();tcity0=BASIS.stadt;bro.act=false;bro.weg=true;bro.y=hqY(4);
  const g=(f,x,z,r,o)=>{const e={x,y:hqY(f)+.02,z,vx:0,vy:0,vz:0,yaw:rnd()*6,hp:100,k:'city',alert:0,sus:0,cool:1,walk:0,tx:x,tz:z,wait:rnd()*4,see:false,ground:true,side:1,home:{x,z,r},...o};foes.push(e);return e};
  g(0,788,803,6);g(0,812,802,6);g(4,802,800,7);g(4,814,786,6);g(2,786,790,6);g(6,814,788,6);g(8,786,800,6);g(8,802,801,6);krahl=g(8,813,801,4,{hp:340,boss:true,ves:[.70,.68,.64],coat:[.12,.12,.15]});
  const G=SITE.city.h;for(const[x,z]of[[800,836],[764,800],[836,790],[800,752]])g(0,x,z,22,{y:G+.02});
  if(document.getElementById('kap')){const m=loadS();KAP.forEach((k,i)=>{const b=document.createElement('button');b.textContent=(i?i+' ':'')+k;if(i===m)b.className='an';b.onclick=()=>{chapter(i);start()};document.getElementById('kap').append(b)});{const w=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;b.style.background='#7fb8ff33';document.getElementById('kap').append(b)};const frei=document.createElement('button');frei.textContent='Spielwiese';frei.disabled=true;frei.onclick=spielwiese;frei.id='sandboxStart';document.getElementById('aktionen').append(frei);w('Tal zurücksetzen',zuruecksetzen);if(hatStand()){const n=document.createElement('button');n.id='neuesSpiel';n.textContent='Neues Spiel';n.onclick=()=>neuesSpiel(n);document.getElementById('aktionen').append(n)}}if(m>0){document.getElementById('go').onclick=()=>{if(!start.did){hole();chapter(clamp(fdKap(),1,8))}start()}}}}
function chapter(n){const frei=n===11,k=frei?8:n;sprungEnde();if(wiese)for(const k in HABE)delete HABE[k];wiese=false;if(FLO&&(GF.an||GF.fertig)){MASCH.an=null;gfNeu()}if(FLIEG.an)flugRaus();MASCH.an=null;if(drive)drive=false;const at=(x,y,z,yaw)=>{pl.x=x;pl.y=y;pl.z=z;pl.yaw=yaw;pl.pitch=0;pl.vx=pl.vy=pl.vz=0;pl.eye=y+6.3;pl.hp=100},gy=(x,z)=>HM[z*W+x]+.1;lines=[];rope=null;pl.has=[true,...Array(19).fill(false)];vor.splice(0,20,...VORR);mg=WA.map(w=>w.mag||0);PANZER.an=false;if(n===0){for(const k in HABE)delete HABE[k];GELD.n=RUF.ehre=0;RUF.angst=12;if(PR.lad)prHole();initItems();for(const o of ITEMS)if(HABE[o.id])o.weg=true}else{if(!frei)hole();fdStand(Math.min(n,8));thNach(Math.min(n,8));initItems();if(HABE.magazin)magazin();pl.has[3]=HABE.pistole=true;for(let i=1;i<Math.min(n,7);i++)fdGabe(FD_SZENE[i].gabe,true);for(const o of ITEMS)if(HABE[o.id])o.weg=true}if(DLG)knoten(null);kamAus();FE.clear();BZ.clear();pl.wp=pl.has[1]?1:n>0?3:0;
  if(PR.lad)pl.eye=pl.y+6.3;else if(k===0)at(300.5,gy(300,805)+1,805.5,-.5);
  else{rebuildHome(true);if(k===1&&!HABE.heim){const b=BUNKER.stollen;at(b.x+5.5,b.h+.1,b.z+19.5,Math.PI);putTruck(332,822,-.9)}
    else{const[a,b]=FD_START[k],[x,z,h]=fdPlatz(a,b,3),[tx,tz]=fdPlatz(x,z,10,28);putTruck(tx|0,tz|0,-.9);at(x,h+1,z,0);const g=FD_ZIEL.at();if(g)pl.yaw=Math.atan2(-(g.x-x),-(g.z-z))}}
  tatenStand();schlossStand();mission=k===0?0:k>7?11:8;bro.act=false;KRYO.in=false;FD.k=k;thStand();FD.film=0;FD.text='';FD.nr++;cv.style.filter='';
  spStand();kryoStand();vsReset();revReset();if(n===0)PR.lad?prWeiter():kryoLos();{const f=document.getElementById('frost');if(f&&!KRYO.in)f.style.opacity=0}setGoal();weap();setMood(FD_LICHT[k],true);t0Game=performance.now();if(k&&!frei){saveS(k);merke()}for(let i=0;i<30;i++)physStep();if(typeof bvAfterChapter==='function')bvAfterChapter(n)}
let enterLater=0;
function broStep(dt){const b=bro;if(!b.act||b.ride||b.weg)return;if(b.ko){b.vx=b.vz=0;b.vy-=60*dt;b.near=nearOf(b,4);move(b,dt,1.2,7);return}if(!b.cell&&!b.stay)broMehr(dt);const pl=broZiel(),halt=b.order==='warte'&&!b.tu;if(!b.cell&&!b.stay){const d=Math.hypot(pl.x-b.x,pl.z-b.z),dy=Math.abs(pl.y-b.y),li=lift&&inLift(b);
    if(li&&lift.v){b.vx=b.vz=0}else if(!halt&&(d>(pl.tu?2:9)||dy>5&&!drive))walkTo(b,pl.x,pl.y,pl.z,d>26?33:19,dt);else{b.vx=b.vz=0;b.way=null}
    b.far=!halt&&!pl.tu&&(dy>11||d>75)&&!drive&&pl.ground&&!lift.v?b.far+dt:0;if(b.far>2.5){b.far=0;for(let i=0;i<14;i++){const a=R()*6.28,q=4+R()*6,x=pl.x+Math.cos(a)*q,z=pl.z+Math.sin(a)*q;if(!hitBox(x,pl.y+.1,z,1.2,7,bodies)&&hitBox(x,pl.y-1.5,z,1.2,1)){b.x=x;b.y=pl.y+.1;b.z=z;b.way=null;break}}}
    const a=Math.hypot(b.vx,b.vz)>1?Math.atan2(-b.vx,-b.vz):Math.atan2(-(pl.x-b.x),-(pl.z-b.z)),da=((a-b.yaw+9.42478+62.8318)%6.28319)-3.14159;b.yaw+=clamp(da,-6*dt,6*dt)}
  else{b.vx=b.vz=0;if(b.cell&&!cityDown)b.yaw=Math.atan2(-(pl.x-b.x),-(pl.z-b.z))}
  b.walk+=dt*Math.min(1.4,Math.hypot(b.vx,b.vz)/14)*9;b.vy-=60*dt;b.near=nearOf(b,4);move(b,dt,1.2,7);if(b.y<3){b.y=HM[(b.z|0)*W+(b.x|0)]+2;b.vy=0}}
function rebuildHome(now){const s=SITE.home,g=s.h,x0=s.x-21,x1=s.x+21,z0=s.z-17,z1=s.z+18,y0=g-5,y1=g+34,w=x1-x0+1,d=z1-z0+1,old=new Uint8Array(w*d*(y1-y0+1)),cp=(a,put)=>{let i=0;for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){const o=idx(x0,y,z);for(let x=0;x<w;x++,i++)put?V[o+x]=a[i]:a[i]=V[o+x]}};cp(old);
  box(x0,y0,z0,x1,g-2,z1,DIRT);box(x0,g-1,z0,x1,g-1,z1,GRASS);box(x0,g,z0,x1,y1,z1,0);box(s.x-5,g-1,s.z+12,s.x+5,g-1,z1,PATH);house(s.x-17,s.z-13,34,26,13,g,PLANK,ROOF,1,'s');box(s.x+9,g,s.z-9,s.x+12,g+27,s.z-6,BRICK);box(s.x-15,g+3,s.z-11,s.x-10,g+3,s.z-6,WOOD);box(s.x-15,g,s.z-11,s.x-15,g+2,s.z-11,WOOD);box(s.x-10,g,s.z-6,s.x-10,g+2,s.z-6,WOOD);for(const x of[s.x-19,s.x+19])box(x,g,s.z+14,x,g+5,s.z+14,WOOD);box(s.x-19,g+6,s.z+13,s.x+19,g+6,s.z+15,ROOF);
  const neu=new Uint8Array(old.length);cp(neu);cp(old,true);for(const b of bodies.slice())if(b.rb&&!b.keep&&b.p[0]>x0-4&&b.p[0]<x1+4&&b.p[2]>z0-4&&b.p[2]<z1+4)kill(b);
  for(const o of[pl,bro])if(o.x>x0-3&&o.x<x1+3&&o.z>z0-3&&o.z<z1+3){o.z=z1+8;o.y=HM[(o.z|0)*W+(o.x|0)]+1}if(truck.p[0]>x0-14&&truck.p[0]<x1+14&&truck.p[2]>z0-14&&truck.p[2]<z1+14)putTruck(s.x+34,s.z+46,-.6);
  homeB={x0,x1,y0,y1,z0,z1,w,d,neu,y:y0,t:0};if(now)while(homeB)homeLayer()}
function homeLayer(){const h=homeB;for(let z=h.z0;z<=h.z1;z++){const o=idx(h.x0,h.y,z),a=((h.y-h.y0)*h.d+z-h.z0)*h.w;for(let x=0;x<h.w;x++)V[o+x]=h.neu[a+x]}markBox(h.x0,h.y,h.z0,h.x1,h.y,h.z1);if(++h.y>h.y1)homeB=null}
function useTip0(){if(drive)return'';if(lift&&inLift(pl))return`Stockwerk ${lift.to+1} von 9   ·   E hoch, Q runter`;if(lift&&!lift.dead&&atDoor())return'E: Fahrstuhl rufen';const F=wagenNah();if(F)return F.ki?'E: Fahrer rauswerfen, '+F.T.name+' nehmen':'E: '+F.T.name+' nehmen';if(truck&&truck.rb&&Math.hypot(pl.x-truck.p[0],pl.z-truck.p[2])<17&&Math.abs(pl.y-truck.p[1])<11)return'E: einsteigen';return''}
const atDoor=()=>Math.abs(pl.x-HQ.sx)<9&&pl.z>HQ.sz+4&&pl.z<HQ.sz+17&&pl.y>HQ.g-2&&pl.y<HQ.g+118;
function use0(){if(drive){leaveTruck();hushTruck();return}if(lift&&inLift(pl)){liftGo(1);return}if(lift&&!lift.dead&&atDoor()){lift.to=clamp(Math.round((pl.y-HQ.g)/HQ.f),0,8);ton('knopf',undefined,0,0,{v:.7});return}const F=wagenNah();if(F){enterTruck(F);return}if(useTip0()==='E: einsteigen'){enterTruck();if(mission===8&&!HABE.truckdein){HABE.truckdein=true;merke();talk(['Der Motor springt sofort an. Jemand hat ihn gepflegt.',4],['Q schießt das Seil ab, Umschalt zieht es ein. Mit Tempo brechen auch Wände.',6])}}}
// Bei Feuer kommen dauernd kleine Prüfungen nach, darauf darf die Geschichte nicht warten
const ruhig=()=>FE.size?checks.length<4:!job&&!checks.length;
let smT=0;
function stepMission(dt){
  revStep(dt);elfStep();edenStep(dt);vsStep(dt);postenStep(dt);karteStep(dt);missStep(dt);fdStep(dt);thStep(dt);
  if(enterLater&&--enterLater===0)enterTruck();geschMehr(dt);stepMood(dt);nhStep(dt);ozStep(dt);broStep(dt);
  if(homeB&&(homeB.t-=dt)<0){homeB.t=.11;homeLayer();if(homeB&&homeB.y%4===0){ton('schlag_holz',300,30,770,{v:.9,ref:50});for(let i=0;i<4;i++)puff(homeB.x0+R()*homeB.w,homeB.y,homeB.z0+R()*homeB.d,0,3,0,3,5,.8,DUST,.3)}}
  // Rauch aus dem Schornstein vom Sägewerk
  if(mission>7&&(smT-=dt)<0){smT=.22;if(V[idx(591,73,612)]){puff(594+(R()-.5)*3,75,615+(R()-.5)*3,2,0,1,4,3,6,[.23,.19,.19],.34);parts[parts.length-1].up=13}}
  if(!DLG&&(sayT-=dt)<0){if(lines.length){const l=lines.shift();say(l[0],l[1])}else if(sayT>-1)$('#msg').style.opacity=0}
  if(!cityDown&&tick%40===7&&ruhig()&&hqCount()<tcity0*.45&&bodies.every(b=>b.keep||b.n<400||!b.rb||b.age>4||b.rb.isSleeping())){cityDown=true;if(krahl&&foes.includes(krahl))krahl.hp=0;pinFund('raum');talk(['Neun Stockwerke Thorn Bergbau. Jetzt nur noch Schutt.',5],['Zwischen den Trümmern liegt ein Pachtvertrag. Verpächter: Director Hollow.',6])}}
