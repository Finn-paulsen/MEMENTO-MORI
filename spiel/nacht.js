'use strict';
/* Die Nachtschicht: Söldner, die Thorns Stimme nach seinem Ende bezahlt. Unterkunft südlich vom Turm an der Straße, Tür nach Osten.
   Dazu Drohnen, Sprengkragen, Verzerrer, Losung und die Falschmeldung.
   HABE: verzerrer, losung, nacht_zu ('beton','naht','weg'), kragen ('auf','bumm'), nacht_feind, nacht_zweifel */
const NACHT={x:406,z:382,g:22,auf:0,t:4,naht:0,ein:false,da:false,st:0,kt:0,sag:{},n0:0};
const NTUER=[NACHT.x+10,NACHT.g,NACHT.z-3,NACHT.x+11,NACHT.g+8,NACHT.z+3],FLATTER=[];
Object.assign(FS,{n_sehen:['„Kontakt. Eine Person. Kein Name.“','„Ziel bestätigt. Kein Funk von ihm. Nie.“','„Da ist er. Ruhig bleiben. Alle klingen ruhig.“'],n_tot:['„Einer weniger. Kragen drei ist dunkel.“','„Nicht hinsehen. Weiter.“'],n_still:['„Kragen vier antwortet nicht.“','„Wir sind doch die Nachtschicht. Wieso ist es so dunkel?“'],n_angst:['„Der Kragen lässt mich nicht weg. Er lässt mich nicht weg!“','„Steht in unserem Vertrag etwas von ihm?“']});
const nachtDa=()=>mission>=8&&!wiese&&!HABE.kragen&&!(HABE.geist&&HABE.nacht_zu),nachtL=()=>foes.filter(e=>e.k==='nacht'&&e.hp>0&&e.art!=='drohne');
/* -------------------------------------------------------------------- Bauen */
function bauNacht(){const{x,z,g}=NACHT,B=(a,b,c,d,e,f,m)=>box(x+a,g+b,z+c,x+d,g+e,z+f,m);
  for(let c=-13;c<=13;c++)for(let a=-14;a<=22;a++){const X=x+a,Z=z+c;for(let y=Math.min(g,HM[Z*W+X]);y<g+26;y++)if(y>=g||V[idx(X,y,Z)]>TERR)V[idx(X,y,Z)]=0;box(X,Math.min(g-1,HM[Z*W+X])-1,Z,X,g-2,Z,DIRT);V[idx(X,g-1,Z)]=GRAVEL;HM[Z*W+X]=g}
  // Bau aus Fertigteilen: Betonplatten, Stahlrahmen, Flachdach mit Rand
  B(-11,0,-9,11,11,9,CONC);B(-9,0,-7,9,10,7,0);B(-9,-1,-7,9,-1,7,DUNKEL);for(const a of[-11,0,11])for(const c of[-9,9])B(a,0,c,a,12,c,STEEL);B(-12,12,-10,12,12,10,DUNKEL);B(-11,13,-9,11,13,9,DUNKEL);B(-10,13,-8,10,13,8,0);
  for(let i=-12;i<=12;i++)for(const c of[-10,10])V[idx(x+i,g+12,z+c)]=(i+99)%4<2?GELB:BLACK;
  B(10,0,-4,12,9,4,STEEL);B(12,0,-3,12,8,3,0);B(10,0,-3,11,8,3,STEEL);for(const c of[-6,6])B(-11,6,c-1,-10,8,c+1,DGLASS);
  for(const a of[-5,5])B(a-1,11,-4,a+1,11,4,NEONB);LICHTM.push([x,g+8,z,30,.8,.95,1.1]);
  // Betten, Spinde
  for(const c of[-7,-2,3]){B(-9,0,c,-6,1,c+1,STEEL);B(-9,4,c,-6,5,c+1,STEEL);B(-9,0,c,-9,6,c,STEEL);B(-6,0,c,-6,6,c,STEEL)}B(1,0,-7,6,7,-6,DUNKEL);
  tisch(x-2,g,z+5,[['knopf','nkauf','Kragen öffnen',{kurz:'Kragen auf',c:[.3,.9,.4],sperr:nkSperr,f:()=>kragen('auf')}],['knopf','nkbumm','Kragen zünden',{kurz:'Kragen zünden',c:[1,.05,.03],sperr:nkSperr,f:()=>kragen('bumm')}],['knopf','nfalsch','Falschmeldung an den Werkschutz',{kurz:'Funkspruch',c:[1,.75,.1],sperr:()=>HABE.nacht_feind?'Sie glauben es schon.':mission<8?'Nur Rauschen.':HABE.verzerrer?'':'Mit deiner Stimme glaubt das keiner. Einer von denen trägt ein Gerät am Hals.',f:falschfunk}]]);
  pult('knopf','nlosung','Sprechanlage',x+13.02,g+5.2,z-5.5,'e',{kurz:'Losung',c:[1,.2,.1],sperr:()=>!nachtDa()?'Niemand meldet sich.':HABE.nacht_zu?'Dahinter klopft es.':NACHT.ein?'Die Tür ist offen.':'',f:()=>rede('nachttor')});B(12,3,-6,12,7,-5,STEEL);
  tafelB(x+12.02,g+10.6,z+.5,'e',12,1.7,'DIENSTSTELLE 4 · NACHTSCHICHT',{bg:'#14171a',fg:'#ff5a3c'});
  tafel(x+12.02,g+4.5,z+.5,'e',6.8,8.8,(c,w,h)=>{c.fillStyle='#24282c';c.fillRect(0,0,w,h);c.strokeStyle='#0c0e10';c.lineWidth=w*.02;for(let i=1;i<6;i++){c.beginPath();c.moveTo(0,h*i/6);c.lineTo(w,h*i/6);c.stroke()}c.fillStyle='#c9a227';for(let i=-2;i<9;i++){c.beginPath();c.moveTo(w*i/8,h);c.lineTo(w*(i+.5)/8,h);c.lineTo(w*(i+1.3)/8,h*.92);c.lineTo(w*(i+.8)/8,h*.92);c.fill()}c.fillStyle='#b8bcc0';c.font='700 '+h*.2+'px Bahnschrift,sans-serif';c.textAlign='center';c.fillText('4',w/2,h*.45);c.fillStyle='#6b7075';for(let i=0;i<6;i++)for(const a of[.05,.95]){c.beginPath();c.arc(w*a,h*(i+.5)/6,w*.018,0,7);c.fill()}},{at:idx(x+11,g+4,z),px:40,weit:150,nur:()=>NACHT.auf<.05&&!!V[idx(x+11,g+4,z)]});
  hautSetzen('schuessel',x-9,g+13,z-7,0);NACHT.n0=nachtBau()}
const nachtBau=()=>{let n=0;for(let y=NACHT.g;y<NACHT.g+13;y++)for(let z=NACHT.z-9;z<=NACHT.z+9;z++)for(let x=NACHT.x-11;x<=NACHT.x+11;x++)if(V[idx(x,y,z)])n++;return n};
const nkSperr=()=>HABE.kragen?'Der Sender hat nichts mehr zu senden.':mission<8?'Keine Kragen gemeldet.':'';
/* --------------------------------------------------------------- Aufstellen */
function initNacht(){NAMEN.nachttor='Sprechanlage';const falsch=()=>{NACHT.t=0;NACHT.ruf=8;for(const e of nachtL())if(Math.hypot(e.x-pl.x,e.z-pl.z)<120)e.alert=8};
  D_.nachttor={s:()=>'a',n:{a:{t:'Losung.',o:[['Kellerlicht.','kl'],['Milchglas.','nein'],['Baba Jaga.','ich'],['Euer Auftraggeber ist tot. Hier ist der Vertrag.','tot',null,()=>!!HABE.vertrag&&!HABE.nacht_zweifel],['(Gehen)',null]]},
    kl:{t:()=>HABE.verzerrer?'Passt. Klingst müde, Kollege. Klingen wir alle. Tür ist offen.':'Das Wort stimmt. Die Stimme nicht. Kontakt an der Tür!',o:[['(Weiter)',null,()=>HABE.verzerrer?nachtRein():falsch()]]},
    nein:{t:'Das war letzte Woche. Und letzte Woche waren wir noch gar nicht da. Kontakt an der Tür!',o:[['(Weiter)',null,falsch]]},
    ich:{t:'… Sehr witzig. … Das war nicht witzig, oder?',o:[['Nein.',null,()=>{RUF.angst+=2;for(const e of nachtL())if(R()<.4)e.flieht=9;falsch()}]]},
    tot:{t:'Zwei Tage nach seinem … Moment. Er hat gestern noch angerufen. Er hat nach meiner Mutter gefragt.',o:[['Das war eine Maschine.','geh']]},
    geh:{t:'Jungs? Wer von euch hat ihn mal gesehen? Irgendwer?',o:[['(Warten)',null,()=>{HABE.nacht_zweifel=true;merke();nachtL().forEach((e,i)=>{if(i%2===0){e.flieht=14;e.alert=0}});merk('Ein Toter bezahlt','Die Hälfte der Nachtschicht will ihr Geld nicht von einer Leiche.')}]]}}};
  nachtStand()}
function nachtRein(){NACHT.ein=true;NACHT.t=9;for(const e of nachtL()){e.alert=0;e.sus=0}ton('bunkertuer',NTUER[0],NACHT.g+4,NACHT.z,{v:.8,r:1.3});tuerNacht(1);merk('Die Losung','Kellerlicht. Sie lassen jeden rein, der müde genug klingt.')}
function nachtStand(){for(let i=foes.length-1;i>=0;i--)if(foes[i].k==='nacht')foes.splice(i,1);Object.assign(NACHT,{da:false,ein:false,auf:0,t:4,naht:0,ruf:0});if(!HABE.nacht_zu&&mission<8){box(...NTUER,STEEL);markBox(...NTUER)}}
const nachtMann=(x,z,r,o)=>neuerFoe('nacht',x,z,r,{hp:130,home:{x,z,r:Math.max(12,r)},...o});
function drohneNeu(typ,x,z){const y=HM[(z|0)*W+(x|0)]+16;const e=neuerFoe('nacht',x,z,2,{art:'drohne',typ,y,hp:{leicht:38,schwer:170,abwehr:80}[typ],mut:1e9,home:{x,z,r:30},modell:null,a:R()*6});e.y=y;return e}
function nachtLos(){NACHT.da=true;const{x,z}=NACHT;nachtMann(x+18,z-7,4);nachtMann(x+18,z+7,4);nachtMann(x+4,z+16,5);nachtMann(x-15,z-4,3);
  if(!HABE.geist){nachtMann(GEIST.x-6,GEIST.z+24,4);nachtMann(GEIST.x+7,GEIST.z+24,4)}
  drohneNeu('leicht',x+24,z);drohneNeu('leicht',GEIST.x,GEIST.z+30);drohneNeu('abwehr',x,z+4);drohneNeu('schwer',x-10,z-16)}
/* -------------------------------------------------------------------- Die Tür */
function tuerNacht(auf){const T=NTUER;if(HABE.nacht_zu)return;if(auf){for(let k=0;k<9;k++)spaeter(k*.05,()=>{for(let z=T[2];z<=T[5];z++)for(let x=T[0];x<=T[3];x++){const i=idx(x,T[1]+k,z);if(V[i]===STEEL)V[i]=0}markBox(T[0],T[1]+k,T[2],T[3],T[1]+k,T[5])});NACHT.auf=1}
  else{const n=foes.some(e=>e.hp>0&&e.x>T[0]-2&&e.x<T[3]+3&&Math.abs(e.z-NACHT.z)<5&&Math.abs(e.y-T[1])<6)||Math.abs(pl.x-T[0]-1)<3.5&&Math.abs(pl.z-NACHT.z)<5&&Math.abs(pl.y-T[1])<9;if(n)return false;for(let y=T[1];y<=T[4];y++)for(let z=T[2];z<=T[5];z++)for(let x=T[0];x<=T[3];x++){const i=idx(x,y,z);if(!V[i])V[i]=STEEL}markBox(...T);NACHT.auf=0;ton('schlag_metall',T[0],T[1]+4,NACHT.z,{v:.9,r:.5})}return true}
function tuerDicht(){// Liegt vor der Tür genug Festes, geht sie nicht mehr auf
  let n=0,t=0;const T=NTUER;for(let y=T[1];y<=T[4]-1;y++)for(let z=T[2];z<=T[5];z++){let v=false;for(let x=T[3]+1;x<=T[3]+5;x++)if(hard(idx(x,y,z)))v=true;if(v)n++;if(V[idx(T[3],y,z)])t++}
  if(nachtBau()<NACHT.n0*.55)return'weg';if(n>20)return'beton';if(NACHT.naht>25)return'naht';if(NACHT.auf<.05&&t<17)return'weg';return''}
// Aus dem Schneidbrenner im Schweißbetrieb
function nachtNaht(x,y,z){const T=NTUER;if(x>=T[3]-1&&x<=T[3]+3&&z>=T[2]-2&&z<=T[5]+2&&y>=T[1]-1&&y<=T[4]+2){NACHT.naht++;if(NACHT.naht===8)say('Die Naht hält. Noch ein Stück.',2)}}
function nachtZu(w){HABE.nacht_zu=w;merke();NACHT.auf=0;NACHT.ein=false;const{x,z,g}=NACHT;for(let i=0;i<5;i++)spaeter(1+i*.7,()=>ton('schlag_metall',x+10,g+4,z,{v:.8,r:.6+i*.05,ref:30}));
  spaeter(1.4,()=>funk(w==='weg'?'„Dienststelle vier antwortet nicht. Dienststelle vier ist jetzt ein Loch.“':'„Die Tür klemmt. Drück mal. – Ich drück doch. – Dann drück ruhiger.“',5));merk('Dienststelle 4',{beton:'Eine Ladung Beton vor der Tür, und die Nachtschicht hat Feierabend.',naht:'Zugeschweißt. Von außen. Sie klopfen sehr diszipliniert.',weg:'Wo nichts mehr steht, kommt auch keiner mehr raus.'}[w])}
/* ------------------------------------------------------- Kragen und Funk */
function kragen(w){const L=nachtL();HABE.kragen=w;merke();NACHT.ein=false;ton('relais',undefined,0,0,{v:1});
  if(w==='auf'){RUF.ehre+=8;L.forEach((e,i)=>spaeter(.3+i*.25,()=>{if(e.hp<=0)return;ton('klick',e.x,e.y+5,e.z,{v:1});e.alert=0;e.see=false;e.frei=true;e.flieht=16}));spaeter(1,()=>funk('„Er ist ab. Der Kragen ist ab. Hört ihr das? So klinge ich in echt!“',6));merk('Sprengkragen','Du hast sie aufgemacht. Sie sind gerannt, ohne sich umzusehen.')}
  else{RUF.angst+=14;RUF.ehre-=10;funk('„Wieso piept das? Wieso piept das bei allen?“',3);L.forEach((e,i)=>spaeter(1.6+i*.35,()=>{if(e.hp<=0)return;explode(e.x,e.y+6.4,e.z,2.6);if(e.hp>0)hurtFoe(e,999,[0,30,0],'kragen')}));merk('Sprengkragen','Ein Knopf für alle. Du hast ihn gedrückt.')}
  for(const e of foes)if(e.art==='drohne'&&e.hp>0)spaeter(1+R()*3,()=>{if(e.hp>0)hurtFoe(e,999)})}
function falschfunk(){HABE.nacht_feind=true;merke();funk('„Hier Dienststelle vier. Der Werkschutz ist gekauft. Feuer frei auf alles in Grau.“',6);merk('Falschmeldung','Alle mit derselben Stimme. Auch deine.');RUF.angst+=6;
  spaeter(7,()=>funk('„Zentrale, die Schwarzen schießen auf uns! – Dann schießt zurück!“',5));spaeter(4,()=>{for(let i=0;i<6;i++){const e=neuerFoe('tower',NACHT.x+56+(i%3)*5,NACHT.z-14+i*5,3,{home:{x:NACHT.x+34,z:NACHT.z,r:16},hp:120});e.tx=NACHT.x+34;e.tz=NACHT.z+(i-3)*4;e.sus=20;e.feindN=true}if(nachtDa()&&!HABE.nacht_zu)NACHT.ruf=20})}
// Beide Seiten beschießen sich, auch ohne dich
function nachtKampf(){const A=nachtL().filter(e=>!(e.flieht>0)&&!e.auf),B=foes.filter(e=>e.hp>0&&!e.ziv&&e.k!=='nacht'&&!e.auf&&!e.boss&&!(e.flieht>0)&&Math.hypot(e.x-pl.x,e.z-pl.z)<380);if(!A.length||!B.length)return;
  for(const[P,Q]of[[A,B],[B,A]])for(const e of P){if(R()>.55)continue;let t=null,d=95;for(const f of Q){const l=Math.hypot(e.x-f.x,e.z-f.z);if(f.hp>0&&l<d){d=l;t=f}}if(!t)continue;const dx=t.x-e.x,dy=t.y-e.y,dz=t.z-e.z,L=Math.hypot(dx,dy,dz)||1;if(ray(e.x,e.y+6,e.z,dx/L,dy/L,dz/L,L-1)){if(e.alert<=0){e.tx=t.x;e.tz=t.z;e.sus=Math.max(e.sus,6);e.wait=0}continue}
      e.yaw=Math.atan2(-dx,-dz);ton('gewehr',e.x,e.y+5,e.z,{v:.7,ref:60,min:.02});flash(e.x+dx/L*3,e.y+5.5,e.z+dz/L*3,[2.5,1.7,.8],24,.05);if(R()<.5){const m=RUF.angst,g=GELD.n,k=KO.n;hurtFoe(t,24+R()*16,[dx/L*14,3,dz/L*14],'fremd');if(t.hp<=0){RUF.angst=m;GELD.n=g;KO.n=k}}}}
/* ------------------------------------------------------------------ Drohnen */
function drohneStep(e,dt){if(e.typ==='wache07')return bwDrohne(e,dt);if(e.typ==='pfleger')return wwPfleger(e,dt);const dx=pl.x-e.x,dz=pl.z-e.z,l=Math.hypot(dx,dz);if(l>420)return;e.a+=dt*(e.typ==='schwer'?.35:.6);if(e.alert>0)e.alert-=dt;if(e.taumel>0)e.taumel-=dt;
  if((tick+(e.a*7|0))%12===0){const ty=pl.eye-e.y-4,L=Math.hypot(dx,ty,dz)||1;e.see=L<(e.typ==='leicht'?130:100)&&!getarnt(e,l)&&!ray(e.x,e.y+3,e.z,dx/L,ty/L,dz/L,L-1);if(e.see&&!NACHT.ein){if(e.alert<=0&&e.typ==='leicht'){ton('geraet',e.x,e.y,e.z,{v:1,r:1.6,ref:50});for(const f of nachtL())if(Math.hypot(f.x-e.x,f.z-e.z)<150){f.alert=8;f.lk=[pl.x,pl.y,pl.z]}}e.alert=5;e.lk=[pl.x,pl.y,pl.z]}}
  const an=e.alert>0,c=an&&e.lk?[e.lk[0],e.lk[2]]:[e.home.x,e.home.z],r=an?(e.typ==='schwer'?34:26):e.typ==='leicht'?30:14,zx=c[0]+Math.cos(e.a)*r,zz=c[1]+Math.sin(e.a)*r,X=clamp(e.x|0,2,W-3),Z=clamp(e.z|0,2,D-3);
  let b=HM[Z*W+X];for(const k of[4,10]){const L=Math.hypot(e.vx,e.vz)||1,q=clamp(e.x+e.vx/L*k|0,2,W-3),w=clamp(e.z+e.vz/L*k|0,2,D-3);b=Math.max(b,HM[w*W+q]);for(let y=e.y-4|0;y<e.y+8;y++)if(V[idx(q,clamp(y,0,H-1),w)]){b=e.y+4;break}}
  const v=an?(e.typ==='leicht'?34:20):12,L=Math.hypot(zx-e.x,zz-e.z)||1,k=1-Math.exp(-2*dt);e.vx+=((zx-e.x)/L*Math.min(v,L*2)-e.vx)*k;e.vz+=((zz-e.z)/L*Math.min(v,L*2)-e.vz)*k;e.vy+=(clamp((b+(e.typ==='schwer'?20:15)+Math.sin(e.a*3)*1.5-e.y)*1.6,-14,18)-e.vy)*k;
  const n=[e.x+e.vx*dt,e.y+e.vy*dt,e.z+e.vz*dt],voll=(x,y,z)=>!!V[idx(clamp(x|0,1,W-2),clamp(y+3.8|0,1,H-2),clamp(z|0,1,D-2))];if(!voll(n[0],e.y,e.z))e.x=n[0];else e.vx*=-.5;if(!voll(e.x,n[1],e.z))e.y=clamp(n[1],2,H-12);else e.vy*=-.5;if(!voll(e.x,e.y,n[2]))e.z=n[2];else e.vz*=-.5;
  const zi=e.see&&an?Math.atan2(-dx,-dz):Math.hypot(e.vx,e.vz)>1?Math.atan2(-e.vx,-e.vz):e.yaw;e.yaw+=clamp(((zi-e.yaw+9.42478+62.8318)%6.28319)-3.14159,-3*dt,3*dt);if(l<90)klang('drohne'+foes.indexOf(e)%4,'l_wind',e.x,e.y,e.z,e.typ==='schwer'?.55:.35,e.typ==='schwer'?1.5:2.4,{ref:16});
  e.cool-=dt;if(e.see&&an&&e.typ!=='leicht'&&e.cool<=0&&!(e.taumel>0)){e.salve=(e.salve||0)+1;e.cool=e.salve%(e.typ==='schwer'?6:2)?.11:1.8+R();const y=e.y+3,ty=pl.eye-1-y,D3=Math.hypot(dx,ty,dz)||1;ton('gewehr',e.x,y,e.z,{v:.6,r:1.4,ref:50,min:.03});flash(e.x,y,e.z,[2.5,1.5,.7],20,.04);for(let i=1;i<6;i++)puff(e.x+dx*i/6,y+ty*i/6,e.z+dz*i/6,0,0,0,.3,0,.08,FIRE,.9);if(R()<clamp(.5-D3/260-Math.hypot(pl.vx,pl.vz)*.006,.06,.45))hurt(5)}
  // Die Abwehrdrohne holt Granaten aus der Luft
  if(e.fang>0)e.fang-=dt;if(e.typ==="abwehr")for(let i=nades.length-1;i>=0;i--){const o=nades[i];if(o.life<5.85&&Math.hypot(o.x-e.x,o.y-e.y,o.z-e.z)<46&&!(e.fang>0)){e.fang=.7;BLITZ.push({p:[[e.x,e.y+3,e.z],[o.x,o.y,o.z]],t:.14,c:[1,.3,.15]});explode(o.x,o.y,o.z,2.2);ton('energie',e.x,e.y,e.z,{v:.7,r:2.2});nades.splice(i,1);if(!NACHT.sag.ab){NACHT.sag.ab=1;say('Die eine Drohne schießt Granaten ab. Hol sie zuerst runter. Ein Seil mag sie gar nicht.',5)}break}}}
function drohneTot(e){if(e.typ==='wache07')return bwTot(e);if(e.typ==='pfleger')return wwBotTot(e);for(let i=0;i<14;i++)debris(e.x+(R()-.5)*3,e.y+3.5,e.z+(R()-.5)*3,(R()-.5)*26,R()*12,(R()-.5)*26,.3+R()*.5,i%3?DUNKEL:STEEL);explode(e.x,e.y+3.5,e.z,e.typ==='schwer'?5:2.8);ton('bruch_metall',e.x,e.y,e.z,{v:.9,r:1.3});GELD.n+=20}
// Vom Seil getroffen wird sie ein loser Körper, der weiter wegfliegen will
function drohneSeil(e,p){e.hp=0;const i=foes.indexOf(e);if(i>=0)foes.splice(i,1);const X=[],Y=[],Z=[],M=[],o=[e.x|0,e.y+3|0,e.z|0];for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)if(!a||!c){X.push(o[0]+a);Y.push(o[1]);Z.push(o[2]+c);M.push(DUNKEL)}const b=mkBody(Int16Array.from(X),Int16Array.from(Y),Int16Array.from(Z),Uint8Array.from(M),X.length);b.mass=Math.max(b.mass,e.typ==='schwer'?160:90);b.drohne=e.typ;place(b,[e.x,e.y+3.5,e.z],qy(e.yaw),[e.vx,2,e.vz],[0,0,0],false);FLATTER.push({b,t:0,a:R()*6});if(!NACHT.sag.seil){NACHT.sag.seil=1;merk('Drohne am Seil','Sie zieht. Was am anderen Ende hängt, fliegt mit.')}return b}
function flatterStep(dt){for(let i=FLATTER.length-1;i>=0;i--){const f=FLATTER[i],b=f.b;f.t+=dt;if(!b.rb||b.dead){FLATTER.splice(i,1);continue}const v=b.rb.linvel(),s=SEILE.find(s=>s.a.b===b||s.b.b===b),o=s&&(s.a.b===b?s.b:s.a),m=o&&o.b?Math.min(2600,o.b.rag?o.b.rag.mass:o.b.mass):0,k=f.t>6?.2:1;
    // Der Motor hebt sich selbst und den größten Teil der Last
    b.rb.applyImpulse({x:Math.cos(f.a+f.t*1.7)*(b.mass+m*.3)*26*dt,y:clamp(16-v.y,0,30)*(b.mass+m)*6*dt*k,z:Math.sin(f.a+f.t*1.3)*(b.mass+m*.3)*26*dt},true);if(R()<dt*20)puff(...b.p,(R()-.5)*8,2,(R()-.5)*8,.7,2,.5,[.25,.25,.27],.5);
    // Zwei am selben Seil ziehen sich zusammen
    const z=o&&o.b&&o.b.drohne;if(z){s.zieh=1;{const p=o.b.p,L=Math.hypot(p[0]-b.p[0],p[1]-b.p[1],p[2]-b.p[2])||1,g=b.mass*90*dt/L;b.rb.applyImpulse({x:(p[0]-b.p[0])*g,y:(p[1]-b.p[1])*g,z:(p[2]-b.p[2])*g},true)}if(Math.hypot(o.b.p[0]-b.p[0],o.b.p[1]-b.p[1],o.b.p[2]-b.p[2])<7&&f.t>.4)f.t=99}
    if(f.t>9){explode(...b.p,z?7:4.5);kill(b);FLATTER.splice(i,1);if(z){for(const q of FLATTER)if(q.b===o.b)q.t=99;merk('Zwei Drohnen, ein Seil','Sie mochten sich nicht besonders.')}}}}
/* -------------------------------------------------------------------- Ablauf */
let naT=0;function nachtStep(dt){flatterStep(dt);if((naT+=dt)<.3)return;const q=naT;naT=0;if(!running||KRYO.in)return;
  if(mission<8||wiese){if(NACHT.da)nachtStand();return}if(!nachtDa())return;const N=NACHT,{x,z,g}=N,d=Math.hypot(pl.x-x,pl.z-z);
  if(!N.da)nachtLos();if(HABE.nacht_feind&&(N.kt+=q)>.6){N.kt=0;nachtKampf()}
  if(d<120&&!N.sag.da){N.sag.da=1;funk('„Dienststelle vier. Alles ruhig. Alle klingen gleich.“',5);spaeter(7,()=>say('Schwarze Rüstungen, eine Stimme für alle. Das ist nicht mehr der Werkschutz.',5))}
  // Wer einen erwischt, findet sein Gerät und irgendwann die Losung
  for(const e of foes)if(e.k==='nacht'&&e.hp<=0&&!e.leer&&e.art!=='drohne'){e.leer=true;const y=Math.min(e.y,HM[(e.z|0)*W+(e.x|0)]+1);if(!HABE.verzerrer&&!ITEMS.some(i=>i.id==='verzerrer'&&!i.weg))item({id:'verzerrer',x:e.x,y,z:e.z,t:'Ein Verzerrer vom Hals eines Toten. Du probierst ihn an. Jetzt klingst du wie alle.'});else if(!HABE.losung&&!ITEMS.some(i=>i.id==='losung'&&!i.weg))item({id:'losung',x:e.x,y,z:e.z,t:'Ein Dienstzettel: „Losung diese Woche: KELLERLICHT. Nächste Woche: auch.“'})}
  if(HABE.nacht_zu)return;const zu=tuerDicht();if(zu){nachtZu(zu);return}
  N.t-=q;N.ruf=Math.max(0,(N.ruf||0)-q);if(N.ein){if(!N.auf)tuerNacht(1);return}
  if(N.auf&&N.t<0){if(!tuerNacht(0))N.t=.6;else N.t=11;return}
  const alarm=N.ruf>0||d<230&&nachtL().some(e=>e.alert>0&&Math.hypot(e.x-x,e.z-z)<130);if(!N.auf&&N.t<0&&alarm&&nachtL().length<7){tuerNacht(1);N.t=4.5;ton('hupe',x+12,g+8,z,{v:.5,ref:60,r:1.4});for(let i=0;i<3;i++)spaeter(.7+i*.6,()=>{if(HABE.nacht_zu||mission<8)return;const e=nachtMann(x+5,z+(i-1)*2,0,{y:g});e.home={x:x+24,z,r:16};e.tx=x+22+i*3;e.tz=z+(i-1)*7;e.sus=20;e.wait=0;e.alert=N.ruf>0||d<120?7:0;if(e.alert)e.lk=[pl.x,pl.y,pl.z]})}}
/* -------------------------------------------------------------------- Bilder */
function nachtBild(){if(!RI.vao)return;const t=performance.now()*.001,an=(o,p,q,typ)=>{const s=typ==='schwer'?1.45:typ==='abwehr'?1.1:.8,m=qrot(q,-6*s,-2.4*s,-6*s);o.dr=riTeil(o.dr,'drohne',[p[0]+m[0],p[1]+m[1],p[2]+m[2]],q,s);for(const a of[-3.7,3.7])for(const c of[-3.7,3.7]){const w=qrot(q,a*s,.95*s,c*s);cube(p[0]+w[0],p[1]+w[1],p[2]+w[2],3.5*s,.06,.28*s,qmul(q,qy(t*31+a+c)),[.05,.05,.06],0)}
    const l=qrot(q,0,-.7*s,-2.95*s);cube(p[0]+l[0],p[1]+l[1],p[2]+l[2],.3*s,.3*s,.15*s,q,typ==='abwehr'?[.2,.6,1]:[1,.1,.05],o.alert>0?6:2.5)};
  for(const e of foes)if(e.art==='drohne'&&e.typ!=='wache07'&&e.typ!=='pfleger'&&e.hp>0&&Math.abs(e.x-cx0)+Math.abs(e.z-cz0)<420)an(e,[e.x,e.y+3.8,e.z],qmul(qy(e.yaw),qx(clamp(-Math.hypot(e.vx,e.vz)*.012,-.35,0))),e.typ);
  for(const f of FLATTER)if(f.b.rp)an(f,f.b.rp,f.b.rq,f.b.drohne)}
