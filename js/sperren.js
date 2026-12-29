'use strict';
/* Sichtbare Sperren im Tal: Brücken und Fluss, Stadt, Grenze auf dem Kamm. Was offen ist, bleibt offen */
const sperrNeu=n=>({n,i:[],m:[],o:[],tor:[],r:[],zu:null,hart:false}),SPERR={fluss:sperrNeu('fluss'),stadt:sperrNeu('stadt'),grenze:sperrNeu('grenze'),turm:sperrNeu('turm'),minen:[],warn:0,schuss:0,sag:{},t:0};
const STZ=[697,707,880,885],GRZ=1021,BRUECKEN=[[1,14,0],[298,392,340],[474,556,514],[692,748,722],[768,814,790]];
const spFrei=()=>kryoTest()||BENCH||wiese||WS.mein||WS.tot;
const spZu={fluss:()=>mission<2&&!spFrei(),stadt:()=>mission<4&&!spFrei(),grenze:()=>mission<8&&!spFrei(),turm:()=>mission<4&&!spFrei()};
// Die Turmtore bleiben stehen, bis man sie sprengt. Ohne Sprengkiste halten sie allem stand
const spHart=k=>spZu[k]()&&(k!=='turm'||mission<3),TZ=[322,192,439,309];
function bauSperren(){const holz=m=>SOFT[m]||m===WOOD||m===BIRCH;
  // Bäume auf der Linie weichen der Mauer und kommen beim Öffnen zurück
  const zelle=(S,x,y,z,m,tor)=>{const i=idx(x,y,z),o=V[i];if(o&&!holz(o))return;S.i.push(i);S.m.push(m);S.o.push(o);S.tor.push(tor?1:0);V[i]=m};
  const saeule=(S,x,z,top,q,tor,art)=>{for(let y=HM[z*W+x]+1;y<=top;y++)zelle(S,x,y,z,y>top-2?((q+99)%6<3?GELB:BLACK):q%16===0?DUNKEL:art,tor)};
  const hoch=(x,z,r)=>{let h=0;for(let a=-r;a<=r;a+=r)for(let b=-r;b<=r;b+=r)h=Math.max(h,HM[clamp(z+b,1,D-2)*W+clamp(x+a,1,W-2)]);return h};
  // Stahlwände quer durch den Fluss, dort wo die Brücken stehen
  for(const[z0,z1]of BRUECKEN)for(let z=z0;z<=z1;z++){const a=Math.round(RX[z]),b=Math.round(RX[z+1]);for(let x=Math.min(a,b);x<=Math.max(a,b);x++)saeule(SPERR.fluss,x,z,z<15?Math.max(48,hoch(x,z,6)+14):48,z,true,STEEL)}
  // Dazwischen treiben Minen
  for(let z=5;z<GRZ;z+=6)if(!BRUECKEN.some(b=>z>b[0]-3&&z<b[1]+3))SPERR.minen.push({x:RX[z]+(z%4-1.5)*.7,z:z+.5,t:0,p:z*1.7,b:null});
  const[x0,z0,x1,z1]=STZ;for(let x=x0;x<=x1;x++)for(const z of[z0,z1])saeule(SPERR.stadt,x,z,Math.max(50,hoch(x,z,6)+16),x,true,CONC);for(let z=z0+1;z<z1;z++)for(const x of[x0,x1])saeule(SPERR.stadt,x,z,Math.max(50,hoch(x,z,6)+16),z,true,CONC);
  // Grenzmauer auf dem Kamm. Nur die zwei Pässe gehen später auf
  const g=(x,z,q)=>{const h=hoch(x,z,6),tor=HM[z*W+x]<40;saeule(SPERR.grenze,x,z,Math.min(H-6,tor?66:Math.max(h+14,q%48<4?h+20:0)),q,tor,q%48<4?DUNKEL:CONC)};
  for(let z=1;z<=GRZ;z++)g(GRZ,z,z);for(let x=1;x<GRZ;x++)g(x,GRZ,x);
  // Thorns Turm: Zaun wird Mauer, die vier Lücken werden Tore
  {const s=SITE.tower,T=SPERR.turm,sp=(x,z,i)=>{const tor=Math.abs(i)<9;for(let y=Math.min(HM[z*W+x]+1,s.h);y<=s.h+(tor?16:20);y++)zelle(T,x,y,z,y>s.h+(tor?14:18)?((i+99)%6<3?GELB:BLACK):tor?(i%4===0||y===s.h+7?DUNKEL:ROST):Math.abs(i)%16===10?DUNKEL:CONC,tor)};
    for(let i=-58;i<=59;i++){for(const k of[-58,59])sp(s.x+i,s.z+k,i);if(i>-58&&i<59)for(const k of[-58,59])sp(s.x+k,s.z+i,i)}}
  const rot={at:-1,bg:'#7e1712',fg:'#f3eee0',weit:260};
  for(const[,,z]of BRUECKEN)if(z){let x=1e9;for(let k=-7;k<=7;k++)x=Math.min(x,Math.round(RX[z+k]));tafel(x-.6,37,z+.5,'w',13,4,'BRÜCKE GESPERRT\nNUR WERKSVERKEHR',{...rot,nur:()=>SPERR.fluss.zu})}
  for(const[x,z,n]of[[x0-.6,806,'w'],[745,z0-.6,'n'],[x1+1.6,795,'e'],[790,z1+1.6,'s']])tafel(x,40,z,n,18,4.4,'STADT GESPERRT\nAUSGANG NUR MIT AUFTRAG',{...rot,nur:()=>SPERR.stadt.zu});
  for(const[x,z,n]of[[SITE.tower.x+.5,TZ[1]-.6,'n'],[SITE.tower.x+.5,TZ[3]+1.6,'s'],[TZ[0]-.6,SITE.tower.z+.5,'w'],[TZ[2]+1.6,SITE.tower.z+.5,'e']])tafel(x,SITE.tower.h+11,z,n,13,3.4,'TURM 1 · FUNKLEITUNG\nTORE BLEIBEN ZU',{...rot,nur:()=>SPERR.turm.hart});
  tafel(GRZ-.6,44,795,'w',26,6,'GRENZE DES TALS\nTHORN BERGBAU · KEIN DURCHGANG',{...rot,nur:()=>SPERR.grenze.zu})}
function spSetzen(S,an){const B=new Map();for(let k=0;k<S.i.length;k++){const i=S.i[k],v=V[i],m=S.m[k];if(an){if(v===m||v&&v!==S.o[k]&&!SOFT[v])continue;V[i]=m}else{if(!S.tor[k]||v!==m)continue;V[i]=S.o[k]}
    const x=i&XM,z=voxelZ(i),y=voxelY(i),q=(x>>5)+','+(z>>5),b=B.get(q);if(!b)B.set(q,[x,y,z,x,y,z]);else{b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.min(b[2],z);b[3]=Math.max(b[3],x);b[4]=Math.max(b[4],y);b[5]=Math.max(b[5],z)}}for(const b of B.values())markBox(...b);return B.size}
function spPanzer(S,an){for(const r of S.r)PZ.splice(PZ.indexOf(r),1);S.r=[];if(!an)return;const L=S.n==='fluss'?BRUECKEN.map(([a,b])=>{let x0=1e9,x1=0;for(let z=a;z<=b+1;z++){x0=Math.min(x0,Math.round(RX[z]));x1=Math.max(x1,Math.round(RX[z]))}return[x0,4,a,x1,a<15?120:50,b]}):S.n==='stadt'?[[STZ[0],4,STZ[1],STZ[2],70,STZ[1]],[STZ[0],4,STZ[3],STZ[2],70,STZ[3]],[STZ[0],4,STZ[1],STZ[0],70,STZ[3]],[STZ[2],4,STZ[1],STZ[2],70,STZ[3]]]:S.n==='turm'?[[TZ[0],20,TZ[1],TZ[2],56,TZ[1]+1],[TZ[0],20,TZ[3]-1,TZ[2],56,TZ[3]],[TZ[0],20,TZ[1],TZ[0]+1,56,TZ[3]],[TZ[2]-1,20,TZ[1],TZ[2],56,TZ[3]]]:[[GRZ,4,1,GRZ,H-3,GRZ],[1,4,GRZ,GRZ,H-3,GRZ]];
  for(const b of L){const r=pzNeu(...b);r.werk=true;S.r.push(r)}
  for(let k=0;k<S.i.length;k++){const i=S.i[k];if(V[i]<=TERR)continue;const x=i&XM,z=voxelZ(i),y=voxelY(i);for(const r of S.r)pzMark(r,x,y,z,x,y,z)}
  if(S.n==='turm')for(const r of S.r)for(let y=r.y0;y<=r.y1;y++)for(let z=r.z0;z<=r.z1;z++)for(let x=r.x0;x<=r.x1;x++)if(V[idx(x,y,z)]>TERR)pzMark(r,x,y,z,x,y,z);
  // Brückenbohlen unter dem Tor halten auch
  if(S.n==='fluss')for(const r of S.r)for(let z=r.z0;z<=r.z1;z++)for(let x=Math.min(Math.round(RX[z]),Math.round(RX[z+1]));x<=Math.max(Math.round(RX[z]),Math.round(RX[z+1]));x++)for(let y=HM[z*W+x]+1;y<=48;y++)if(V[idx(x,y,z)]>TERR)pzMark(r,x,y,z,x,y,z)}
// Nach jedem Kapitelwechsel und nach dem Laden
function spStand(){let neu=false;for(const k of['fluss','stadt','grenze','turm']){const S=SPERR[k],zu=spZu[k](),hart=spHart(k);if(S.zu===zu&&S.hart===hart)continue;
    // Ein selbst gesprengtes Loch bleibt beim Laden offen
    if(!zu||hart||S.zu===false)spSetzen(S,zu);if(S.zu!==zu)neu=true;S.zu=zu;if(S.hart!==hart||hart)spPanzer(S,hart);S.hart=hart}
  // Der Verkehr plant neu, damit niemand gegen ein geschlossenes Tor fährt
  if(neu&&VERK.plan){for(const F of WAGEN.slice())if(F.ki&&F.ki.art==='verkehr'&&F.b.rb&&!(F===akt&&drive))kill(F.b);VERK.plan=false;VERK.R=[];KT.fill(-1e9)}}
function spMelden(n){if(spFrei()&&n<8)return;const auf=(x,y,z)=>{ton('bunkertuer',x,y,z,{v:1.6,r:.7,ref:220})};
  if(n===2){auf(663,30,512);talk(['Im Handschuhfach liegt ein Sender für Werksverkehr. Irgendwo am Fluss quietscht Stahl.',5]);spaeter(3,()=>funk('„Die Brücken gehen auf. Wer sitzt da im Truck?“',4))}
  if(n===3){talk(['Damit bekommst du auch die Tore an Thorns Turm auf. Vier Stück, such dir eins aus.',5]);spaeter(5,()=>funk('„Er hat die Sprengkiste. Macht die Tore am Turm zu! – Die sind zu. – Dann macht sie dicker!“',5))}
  if(n===4){eitelStill();auf(700,30,720);talk(['Über den Turm liefen alle Befehle. Jetzt weiß in der Stadt keiner mehr, warum die Sperre zu ist. Also machen sie auf.',6]);spaeter(4,()=>funk('„Die Stadtsperre ist weg. Wer hat das befohlen? Hallo?“',4))}
  if(n===8){auf(1000,40,795);talk(['Die Grenztore hängen am Seewerk. Ohne Thorns Strom stehen beide offen: am Bahnpass und unten am Fluss.',6]);spaeter(4,()=>funk('„Grenztore offen. Der geht jetzt überallhin.“',4))}}
/* Wer die Sperre umgeht, wird trotzdem bemerkt */
function spOrt(x,z){if(SPERR.grenze.zu&&(x>GRZ+1||z>GRZ+1))return'grenze';if(SPERR.stadt.zu&&x>STZ[0]+1&&x<STZ[2]&&z>STZ[1]+1&&z<STZ[3])return'stadt';if(SPERR.turm.hart&&x>TZ[0]+2&&x<TZ[2]-1&&z>TZ[1]+2&&z<TZ[3]-1)return'turm';if(SPERR.fluss.zu&&z<GRZ&&x>RX[clamp(z|0,0,GRZ)]+12)return'fluss';return''}
const SPTX={turm:'Vom Turm aus sehen sie jeden Schritt. Raus aus dem Gelände!',grenze:'Hinter der Mauer schießen sie auf alles. Zurück ins Tal!',stadt:'Scharfschützen auf den Dächern. Raus aus der Stadt!',fluss:'Am Ostufer liegen Schützen. Zurück über den Fluss!'};
function spAbwehr(dt){const p=FLIEG.an&&FLIEG.an.p?FLIEG.an.p:[pl.x,pl.y,pl.z],o=GF.an||KRYO.in?'':spOrt(p[0],p[2]);if(!o){SPERR.warn=0;return}if(!SPERR.warn){ton('hupe',undefined,0,0,{v:.8});say(SPTX[o],4)}SPERR.warn+=dt;SPERR.schuss-=dt;if(SPERR.warn<2.4||SPERR.schuss>0)return;SPERR.schuss=.55;ton('gewehr',p[0]+40,p[1]+20,p[2]-30,{v:1,ref:120,r:.7});funken(p[0]+(R()-.5)*5,p[1]+R()*5,p[2]+(R()-.5)*5,8,24);hurt(13)}
function spMinen(){const z=pl.z|0;if(z<2||z>=GRZ||pl.y>WL+5||BRUECKEN.some(b=>z>=b[0]&&z<=b[1]))return;const d=pl.x-RX[z];if(d<-4.5||d>9)return;
  let m=null,q=1e9;for(const e of SPERR.minen){const l=Math.abs(e.z-pl.z);if(l<q){q=l;m=e}}m.t=4;knall(m.x,WL,m.z,6);ton('explosion',m.x,WL,m.z,{v:1.3,ref:110});for(let i=0;i<16;i++)puff(m.x+(R()-.5)*4,WL,m.z+(R()-.5)*4,(R()-.5)*14,16+R()*22,(R()-.5)*14,2.4,4,3,[.85,.92,.96],.7);
  if(drive&&wg&&wg.b.rb)wg.b.rb.setLinvel({x:-24,y:12,z:0},true);else{pl.x=RX[z]-5.5;pl.vx=-30;pl.vy=17;pl.ground=false}hurt(45);merk('Treibmine','Der Fluss will dich noch nicht drüben haben.')}
function spStep(dt){if(SPERR.fluss.zu){for(const m of SPERR.minen)if(m.t>0)m.t-=dt;if(!KRYO.in)spMinen()}
  if((SPERR.t+=dt)<.2)return;const q=SPERR.t;SPERR.t=0;spAbwehr(q);
  // Beim ersten Näherkommen ein Satz, was hier los ist
  const S=SPERR.sag,nah=(k,d,t)=>{if(d&&!S[k]&&sayT<=0&&!DLG){S[k]=1;say(t,5)}};if(KRYO.in||pl.hp<=0)return;const z=clamp(pl.z|0,0,GRZ);
  nah('fluss',SPERR.fluss.zu&&pl.x<RX[z]&&RX[z]-pl.x<34,'Tore auf den Brücken, Minen im Wasser. Durch kommt nur Thorns eigener Verkehr. Dein Truck fuhr früher für ihn.');
  nah('stadt',SPERR.stadt.zu&&pl.x>STZ[0]-34&&pl.x<STZ[2]+34&&pl.z>STZ[1]-34&&pl.z<STZ[3],'Die Stadt ist zu. Der Befehl dafür kommt über den Turm im Nordwesten.');
  nah('turm',SPERR.turm.hart&&pl.x>TZ[0]-34&&pl.x<TZ[2]+34&&pl.z>TZ[1]-34&&pl.z<TZ[3]+34,'Thorns Turm. Die Tore lachen über deinen Hammer. Drüben im Steinbruch lagert Sprengstoff.');
  nah('grenze',SPERR.grenze.zu&&(pl.x>GRZ-60||pl.z>GRZ-60),'Thorns Grenzmauer. Die Tore hängen am Strom vom Seewerk.')}
function spBild(){if(!RI.vao||!SPERR.fluss.zu)return;for(const m of SPERR.minen){const dx=m.x-cx0,dz=m.z-cz0;if(m.t>0||dx*dx+dz*dz>32400)continue;const t=performance.now()*.001+m.p,a=m.p,b=Math.sin(t*.9)*.09;m.b=riTeil(m.b,'mine',[m.x,WL-.55+Math.sin(t*1.3)*.22,m.z],qmul([0,Math.sin(a/2),0,Math.cos(a/2)],[b,0,0,1]),1.15)}}
