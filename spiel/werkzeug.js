'use strict';
/* Sprengpult, Statikblick, Kabeltrommel, Fernsteuer-Koffer, Trittplatten, Spielwiese, Speichern */
const ORD=['wie gesetzt','von unten nach oben','von links nach rechts','von innen nach außen','Mitte zuletzt'];let ordN=0;
function ladungOrdnen(){const l=LADG.filter(a=>!a.weg),f=[Math.cos(pl.yaw),-Math.sin(pl.yaw)];let mx=0,mz=0;for(const a of l){mx+=a.x/l.length;mz+=a.z/l.length}const k=a=>[0,a.y,a.x*f[0]+a.z*f[1],Math.hypot(a.x-mx,a.z-mz),-Math.hypot(a.x-mx,a.z-mz)][ordN];if(ordN)l.sort((a,b)=>k(a)-k(b));return l}
function sprengTaste(c){if(c==='KeyJ'){ordN=(ordN+1)%ORD.length;ton('klick',undefined,0,0,{v:.6})}else{ZUEND.abst=clamp(+(ZUEND.abst+(c==='KeyL'?.05:-.05)).toFixed(2),.02,1.2);ton('klick',undefined,0,0,{v:.5,r:.8+ZUEND.abst*.5,str:0})}}
/* Statikblick: rot heißt, diese Schicht trägt fast mehr, als sie kann */
const STATIK={an:false,l:[],t:0,q:0};
function statikRechnen(){const S0=STATIK,f=fwd(),h=ray(pl.x,pl.eye,pl.z,...f,170);S0.l=[];S0.q=0;if(!h||h.m<=TERR)return;const s=idx(Math.floor(h.x-h.nx*.5),Math.floor(h.y-h.ny*.5),Math.floor(h.z-h.nz*.5)),S=new Set([s]),q=[s],A=new Int32Array(H),L=new Int32Array(H);while(q.length&&S.size<90000){const i=q.pop(),y=voxelY(i);A[y]++;if(V[i]!==GLASS&&V[i]!==GLUT)L[y]++;for(const d of NB){const j=i+d;if(j<0||j>=V.length||V[j]<=TERR||S.has(j))continue;S.add(j);q.push(j)}}
  let up=S.size,worst=0;const K=new Float32Array(H);for(let y=0;y<H;y++){if(!A[y])continue;up-=A[y];if(up>300)K[y]=up/(L[y]+1)/LOAD_MAX;if(K[y]>worst){worst=K[y];S0.y=y}}S0.q=worst;const o=[];for(const i of S){const y=voxelY(i),k=K[y];if(k<.16&&Math.abs(y-S0.y)>1)continue;if(V[i]===GLASS)continue;const x=i&XM,z=voxelZ(i);if(V[i+1]&&V[i-1]&&V[i+W]&&V[i-W])continue;const d=Math.hypot(x-pl.x,z-pl.z);if(d<150)o.push([d,x,y,z,k])}o.sort((a,b)=>b[4]-a[4]);S0.l=o.slice(0,3600)}
function statikBild(){if(!STATIK.an)return;for(const[,x,y,z,k]of STATIK.l){const t=clamp(k*1.3,0,1);cube(x+.5,y+.5,z+.5,1.06,1.06,1.06,QT,[.1+t*.9,.75-t*.7,.12],.55+t*1.1)}}
/* Kabeltrommel: jeder Schalter an jedes Gerät. Am Boden legt sie eine Trittplatte */
const KABEL=[],PLATTE=[],FERNL=[];let kabelA=null;
const kPos=o=>[o.x,o.y,o.z],kGeht=o=>o.typ?!o.weg:o.platte?!o.weg:LADG.includes(o);
function kabelZiel(){if(pz)return pz;const d=fwd();let b=null,bs=.975;for(const o of[...LADG,...PLATTE]){const v=[o.x-pl.x,o.y-pl.eye,o.z-pl.z],l=Math.hypot(...v);if(l>30)continue;const c=(v[0]*d[0]+v[1]*d[1]+v[2]*d[2])/l;if(c>bs){b=o;bs=c}}return b}
function kabel(){if(drive||DLG||FLIEG.an)return;const z=kabelZiel();if(!z){const h=ray(pl.x,pl.eye,pl.z,...fwd(),16);if(h&&h.ny>0){PLATTE.push({platte:true,x:h.x,y:h.y,z:h.z,an:0});if(PLATTE.length>12)PLATTE.shift();ton('relais',h.x,h.y,h.z,{v:.8});say('Trittplatte liegt. K auf die Platte, dann K auf ein Gerät oder eine Ladung.',3)}return}
  if(!kabelA){kabelA=z;ton('leder',undefined,0,0,{v:.6});say('Kabel hängt. Sieh das Gegenstück an und drück noch einmal K.',2.5);return}if(kabelA===z){kabelA=null;for(let i=KABEL.length-1;i>=0;i--)if(KABEL[i].a===z||KABEL[i].b===z)KABEL.splice(i,1);say('Kabel gelöst.',1.5);return}KABEL.push({a:kabelA,b:z});if(KABEL.length>40)KABEL.shift();kabelA=null;ton('relais',z.x,z.y,z.z,{v:1});say('Verbunden.',1.3);merk('Kabel + irgendetwas','Alles kann alles auslösen.')}
let kTief=0;function kabelImpuls(o){if(kTief>5)return;kTief++;for(const k of KABEL)if(k.a===o&&kGeht(k.b)){k.f=.5;const b=k.b;spaeter(.08,()=>{if(b.typ)bedien(b,b.v>=1&&b.typ!=='hebel'&&b.typ!=='knopf'?-1:1,true);else if(b.platte)kabelImpuls(b);else if(LADG.includes(b)&&!b.weg)b.weg=.02})}kTief--}
function fernMerken(c){if(c.typ==='zeiger')return;const i=FERNL.indexOf(c);if(i>=0)FERNL.splice(i,1);FERNL.unshift(c);if(FERNL.length>10)FERNL.pop()}
let koffer=false;function kofferAuf(){koffer=!koffer;const e=$('#koffer');if(!koffer){e.style.display='none';return}if(!FERNL.length){koffer=false;say('Der Koffer kennt noch nichts. Bediene erst eine Maschine oder einen Schalter.',2.5);return}ton('tuer',undefined,0,0,{v:.4,r:1.5});kofferBild()}
function kofferBild(){const e=$('#koffer');e.innerHTML='<b>Fernsteuer-Koffer</b>';FERNL.forEach((c,i)=>{const d=document.createElement('span');d.textContent=((i+1)%10)+'  '+c.l.split('.')[0]+(pwert(c)?': '+pwert(c):'')+(c.weg?'  (zerstört)':'');e.append(d)});const d=document.createElement('span');d.textContent='Zahl schaltet, mit Umschalt rückwärts, O klappt zu';d.style.opacity=.6;e.append(d);e.style.display='block'}
function kofferTaste(n){const c=FERNL[n];if(!c||c.weg)return;const v=c.typ==='regler'||c.typ==='rad'?(keys.ShiftLeft?-1:c.v>=1?-1:1):1;const f=FERNL.slice();bedien(c,v);FERNL.length=0;FERNL.push(...f);kofferBild()}
function werkzeugStep(dt){for(const k of KABEL)if(k.f)k.f=Math.max(0,k.f-dt);if(STATIK.an&&(STATIK.t-=dt)<0){STATIK.t=.6;statikRechnen()}
  if(tick%6===4){for(const p of PLATTE){if(!V[idx(clamp(p.x|0,0,W-1),clamp(p.y-1|0,0,H-1),clamp(p.z|0,0,D-1))]){p.weg=true;continue}const n=o=>Math.hypot(o.x-p.x,o.z-p.z)<2.6&&Math.abs(o.y-p.y)<2.5,an=n(pl)&&!drive||foes.some(e=>e.hp>0&&n(e))||n(bro)||bodies.some(b=>b.rb&&!b.keep&&Math.hypot(b.p[0]-p.x,b.p[2]-p.z)<b.rad*.7+1&&Math.abs(b.p[1]-p.y)<b.rad+1);if(an&&!p.an){ton('knopf',p.x,p.y,p.z,{v:1});kabelImpuls(p)}p.an=an}
    const w=pl.wp===7&&!drive&&LADG.length?`J  Reihenfolge: ${ORD[ordN]}\nK / L  Abstand: ${ZUEND.abst.toFixed(2).replace('.',',')} s\nG  zündet ${LADG.length}`:STATIK.an?(STATIK.q?`Statik: schwächste Schicht trägt ${Math.min(999,Math.round(STATIK.q*100))} %\nBei 100 % bricht sie`:'Statik: sieh ein Gebäude an'):'';if(w!==werkzeugStep.w){werkzeugStep.w=w;$('#wz').innerText=w}}}
function werkzeugBild(){statikBild();for(const p of PLATTE)if(!p.weg&&Math.abs(p.x-cx0)+Math.abs(p.z-cz0)<200){cube(p.x,p.y+.12,p.z,3.4,.24,3.4,QT,PAL[STEEL],-.4);cube(p.x,p.y+(p.an?.2:.34),p.z,2.4,.22,2.4,QT,p.an?[.2,1,.3]:PAL[GELB],p.an?1.4:0)}
  const seil=(A,B,f)=>{const n=6,L=Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]);let o=A;for(let i=1;i<=n;i++){const t=i/n,c=[0,1,2].map(a=>A[a]+(B[a]-A[a])*t);c[1]-=Math.sin(t*Math.PI)*Math.min(5,L*.08);const d=[c[0]-o[0],c[1]-o[1],c[2]-o[2]],l=Math.hypot(...d);cube((o[0]+c[0])/2,(o[1]+c[1])/2,(o[2]+c[2])/2,.16,.16,l,qmul(qy(Math.atan2(d[0],d[2])),qx(-Math.asin(clamp(d[1]/(l||1),-1,1)))),f?[1,.8,.2]:[.55,.09,.06],f?3:0);o=c}};
  for(const k of KABEL)if(kGeht(k.a)&&kGeht(k.b))seil(kPos(k.a),kPos(k.b),k.f>0);if(kabelA&&kGeht(kabelA)){const f=fwd();seil(kPos(kabelA),[pl.x+f[0]*2.5,pl.eye-1.2,pl.z+f[2]*2.5],false)}}
/* ------------------------------------------------------- Spielstand der Welt */
const WELTBAU=8; // hochzählen, wenn sich die gebaute Welt ändert: alte Weltstände passen dann nicht mehr
// Hochzählen, wenn sich Kryoanlage 07 ändert: nur dort werden alte Weltstücke dann verworfen, der Rest des Tals bleibt
const KRYOBAU=7,imKryo=ci=>{const c=chunks[ci];return c.y<32&&c.x+31>=KWEST-20&&c.x<=KX+62&&c.z+31>=KZ-40&&c.z<=KZ+80};
// Ebenso für Eden mit dem See um den schwarzen Turm
const EDENBAU=2,imEden=ci=>{const c=chunks[ci];return c.x+31>=130&&c.x<=356&&c.z+31>=530&&c.z<=756||c.y<32&&c.x+31>=1242&&c.x<=1284&&c.z+31>=785&&c.z<=821};
const GEAEND=new Set(),BASIS={turm:0,stadt:0};let spDB=null,spLauf=null,spT=0;
const spOpen=()=>new Promise(ok=>{try{const r=indexedDB.open('schutt',1);r.onupgradeneeded=()=>r.result.createObjectStore('welt');r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)}catch(e){ok(null)}});
const spTx=(m,f)=>new Promise(ok=>{if(!spDB)return ok(null);const t=spDB.transaction('welt',m),r=f(t.objectStore('welt'));t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>ok(null)});
function rle(ci){const c=chunks[ci],o=[];let m=-1,n=0;for(let y=0;y<32;y++)for(let z=0;z<32;z++){let i=idx(c.x,c.y+y,c.z+z);for(let x=0;x<32;x++,i++){const v=V[i];if(v===m&&n<255)n++;else{if(n)o.push(m,n);m=v;n=1}}}o.push(m,n);return Uint8Array.from(o)}
function unrle(ci,a){const c=chunks[ci];let k=0,n=a[1],m=a[0];for(let y=0;y<32;y++)for(let z=0;z<32;z++){let i=idx(c.x,c.y+y,c.z+z);for(let x=0;x<32;x++,i++){if(!n){k+=2;m=a[k];n=a[k+1]}V[i]=m;n--}}}
// Alte Schlüssel behalten 64 Zeilen je Schicht. Die Küste folgt hinter allen Talschichten.
function spNummer(ci){
  const z=Math.floor(ci/CW)%CD,y=Math.floor(ci/(CW*CD));
  return ci%CW+CW*(z<64?y*64+z:64*CH+y*(CD-64)+z-64)
}
function spChunk(k){
  const r=Math.floor(k/CW),t=r-64*CH;
  return k%CW+CW*(t<0?Math.floor(r/64)*CD+r%64:Math.floor(t/(CD-64))*CD+64+t%(CD-64))
}
async function weltLaden(){BASIS.turm=towerCount();BASIS.stadt=hqCount();if(BENCH||Qs.has('test')&&!Qs.has('welt'))return;spDB=await spOpen();if(Qs.has('neu')||localStorage.getItem('schutt-reset')){localStorage.removeItem('schutt-reset');await spTx('readwrite',s=>s.clear());return}const k=await spTx('readonly',s=>s.getAllKeys()),v=await spTx('readonly',s=>s.getAll());if(!k||!v)return;const st=v[k.indexOf('stand')];if(k.length&&(!st||st.bau!==WELTBAU)){await spTx('readwrite',s=>s.clear());return}const weg=[];k.forEach((ci,i)=>{if(typeof ci==='number'&&ci<chunks.length){const key=ci;ci=spChunk(key);if(st.flug!==FLUGBAU&&imFlughafen(ci)||st.kryo!==KRYOBAU&&imKryo(ci)||st.eden!==EDENBAU&&imEden(ci)){weg.push(key);return}unrle(ci,v[i]);GEAEND.add(ci)}else if(ci==='stand')weltLaden.s=v[i]});if(st&&(st.flug!==FLUGBAU||st.kryo!==KRYOBAU||st.eden!==EDENBAU))await spTx('readwrite',s=>{for(const c of weg)s.delete(c);s.put({...st,flug:FLUGBAU,kryo:KRYOBAU,eden:EDENBAU},'stand')});if(weltLaden.s&&weltLaden.s.down)cityDown=true}
let spNeu=new Set();function*weltSpeichern(){const l=[...spNeu];spNeu=new Set();const o=[];for(const ci of l){o.push([spNummer(ci),rle(ci)]);yield}spTx('readwrite',s=>{for(const[k,a]of o)s.put(a,k);s.put({down:cityDown,bau:WELTBAU,flug:FLUGBAU,kryo:KRYOBAU,eden:EDENBAU,flz:gfStand()},'stand')})}
function speicherStep(dt){if(!spDB||GF.an||GF.fertig)return;if(!spLauf&&(spT+=dt)>45&&spNeu.size&&!job){spT=0;spLauf=weltSpeichern()}if(spLauf&&pwT<6&&spLauf.next().done)spLauf=null}
function speicherJetzt(){if(!spDB||!ready||GF.an||GF.fertig)return;for(const _ of weltSpeichern());}
function zuruecksetzen(){try{localStorage.setItem('schutt-reset','1')}catch(e){}location.reload()}
/* Neues Spiel: Geschichte, Ausrüstung, Notizen und Tal von vorn, Einstellungen bleiben. Der alte Fortschritt (ohne Tal) liegt danach in schutt-vorher */
const STANDK=['mm-kapitel','schutt-kapitel','schutt-welt','schutt-buch'];
function hatStand(){try{const w=JSON.parse(localStorage.getItem('schutt-welt')||'null');return loadS()>0||!!(w&&w.habe&&w.habe.wach)||prStand(w)}catch(e){return false}}
function neuesSpiel(b){if(!b.sicher){b.sicher=true;b.textContent='Wirklich? Alter Stand geht verloren';setTimeout(()=>{b.sicher=false;b.textContent='Neues Spiel'},5000);return}
  try{const o={};for(const k of STANDK)o[k]=localStorage.getItem(k);localStorage.setItem('schutt-vorher',JSON.stringify(o));neuesSpiel.an=true;for(const k of STANDK)localStorage.removeItem(k)}catch(e){}zuruecksetzen()}
/* Spielwiese: alles frei, nichts drängt */
let wiese=false;function spielwiese(){chapter(11);HABE.rucksack=HABE.schirm=HABE.uniform=true;wiese=true;for(let i=0;i<20;i++)pl.has[i]=true;for(const k of['pistole','feuerzeug','kanister','duese','flamme','ladung','schrot','handschuh','tesla','anzug','schutz','karte'])HABE[k]=true;for(const o of ITEMS)o.weg=true;WS.mein=true;PANZER.da={x:pl.x+14,y:pl.y-1,z:pl.z+6,yaw:2};PANZER.hp=PANZER.max;for(const e of foes)if(!e.ziv&&!e.boss)e.sus=0;weap();setGoal();say('Spielwiese. Alles ist frei, nichts zählt. Im Menü setzt du das Tal zurück.',6);start()}
