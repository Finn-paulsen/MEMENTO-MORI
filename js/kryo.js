'use strict';
/* Der Anfang: Kapselhalle neben dem Stollenbunker, Ausbruch, die anderen Kapseln. Dazu die Sperre um das Seewerk.
   Kapsel, Tür und Splitterkranz kommen aus blender/bunker.py. Merker in HABE: kryo (Notstrom an), wach (draußen), heim (Hof gesehen),
   kap_n (Kapsel n offen), kapl_n (ausgeräumt), seekarte, seetor */
const KX=BUNKER.stollen.x-41,KZ=BUNKER.stollen.z-22,KY=BUNKER.stollen.h-18;
const KRYO={in:false,n:0,t:0,licht:null,lampen:[],eigen:{},bl:0,warn:0,schuss:0};
// Westende des Kryosaals und Abstand eines Punkts zur Halle
const KWEST=KX-83,kryoFern=(x,z)=>Math.hypot(Math.max(KWEST-x,0,x-KX-19),Math.max(Math.abs(z-KZ)-(z>KZ&&x>KX-3?40:14),0));
// Rundes Tor. Das Loch ist etwas größer als die sichtbare Öffnung, den Rand deckt der Stahlrahmen ab
const KTUER=[KX+20,KY,KZ-5,KX+20,KY+9,KZ+5];
function kTorLoch(x0,x1,f){for(let y=0;y<=9;y++)for(let z=-5;z<=5;z++){const a=Math.max(0,Math.abs(y-4)-.5),b=Math.max(0,Math.abs(z)-.5);if(a*a+b*b<20.7)for(let x=x0;x<=x1;x++)f(x,KY+y,KZ+z)}}
const kTorSetz=m=>{kTorLoch(KTUER[0],KTUER[3],(x,y,z)=>{V[idx(x,y,z)]=m});markBox(...KTUER)};
const kapNeu=(n,x,z,s,o)=>({n,x,z,s,t:0,...o});
// s: Blickrichtung. Kapsel 1 ist die eigene
const KAPS=[
 kapNeu(1,KX-16,KZ,'e',{name:'KEIN NAME'}),
 kapNeu(2,KX-12,KZ-11,'s',{id:'kap_reuter',name:'Wachmann Reuter',tot:true,ves:[.13,.15,.17],coat:[.10,.11,.13],fund:'Eine Pistole mit Dämpfer und ein Zettel: „Es sind neun Kapseln. Fragt nicht.“ Er hat gefragt.',geb:()=>{HABE.pistole=true;pl.has[3]=true;pl.wp=3;weap()}}),
 kapNeu(3,KX-4,KZ-11,'s',{id:'kap_ilse',name:'Schwester Ilse',ves:[.80,.82,.80],coat:[.62,.70,.72],fund:'Verbandszeug. Du bist wieder ganz.',geb:()=>{pl.hp=100}}),
 kapNeu(4,KX+4,KZ-11,'s',{id:'kap_lohse',name:'Buchhalter Lohse',tot:true,ves:[.30,.26,.20],coat:[.16,.14,.12],fund:'120 Mark und eine Rechnung: „Strom für neun Kapseln, ein Winter.“',geb:()=>{GELD.n+=120}}),
 kapNeu(5,KX+12,KZ-11,'s',{id:'kap_kamp',name:'Vorarbeiter Kamp',tot:true,ves:[.55,.38,.10],coat:[.20,.18,.15],fund:'Ein Zettel im Handschuh: „Bunker 2. 2406. NICHT AUFSCHREIBEN!“',geb:()=>pinFund('silo')}),
 kapNeu(6,KX-12,KZ+11,'n',{id:'kap_behn',name:'Elektriker Behn',ves:[.12,.22,.36],coat:[.10,.14,.20],fund:'Ein frischer Akku für dein kleines Gerät. Es knackt Codes jetzt fast doppelt so schnell.',geb:()=>{HABE.akku=true}}),
 kapNeu(7,KX-4,KZ+11,'n',{name:'KEINE AKTE',leer:true}),
 kapNeu(8,KX+4,KZ+11,'n',{id:'kap_alt',name:'Direktor Thorn senior',tot:true,ves:[.70,.68,.64],coat:[.10,.10,.12],fund:'Ein Siegelring, 150 Mark wert. Innen graviert: „3. April“. Das ist Thorns Vater. Offiziell ist er auf Kur.',geb:()=>{GELD.n+=150;merk('Thorns Vater','Offiziell auf Kur. Seit Jahren. Es war eine kalte Kur.')}}),
 kapNeu(9,KX+12,KZ+11,'n',{id:'kap_leser',name:'Der Vorleser',ves:[.42,.20,.16],coat:[.28,.22,.16],fund:'Ein Märchenbuch. Bei einer Seite ist die Ecke umgeknickt. Es ist deine.',geb:()=>{RUF.angst+=6;merk('Der Vorleser','Er hat den Kindern von dir erzählt. Thorn fand das zu genau.')}})];
const kapN=id=>KAPS.find(k=>k.id===id);
/* -------------------------------------------------------------------- Bauen */
function bauKryo(){const r=PZ.find(r=>r.x0===BUNKER.stollen.x-21&&r.z0===BUNKER.stollen.z-39);if(!r)return;const Y=KY;
  // Die Panzerung des Bunkers wächst um die Halle nach Westen
  const q=pzNeu(KWEST-3,Y-2,KZ-16,r.x0-1,Y+13,KZ+16),A=[KWEST-2,Y-2,KZ-16,r.x0-1,Y+13,KZ+16],W0=[KX-22,Y+13,KZ+16],I=[KWEST,Y,KZ-14,KX+19,Y+10,KZ+14];q.kryo=true;
  // Der lange Westteil liegt flacher unter der Wiese: dünnere Decke, Erde darüber
  kryoHuegel();box(A[0],A[1],A[2],W0[0],Y+12,W0[2],CONC);box(KX-21,A[1],A[2],A[3],A[4],A[5],CONC);box(...I,0);box(I[0],Y-1,I[2],I[3],Y-1,I[5],DUNKEL);
  pzMark(q,...A);pzMark(q,...I,0);kTorLoch(KX+20,KX+22,(x,y,z)=>{V[idx(x,y,z)]=x===KX+20?STEEL:0;pzMark(r,x,y,z,x,y,z,0)});
  // Träger, Rohre, Eis auf dem Boden, Lampen. Hell werden sie erst mit dem Notstrom
  for(let x=-80;x<=16;x+=8)box(KX+x,Y+10,KZ-14,KX+x,Y+10,KZ+14,STEEL);for(const z of[-14,14])box(KWEST,Y+9,KZ+z,KX+19,Y+10,KZ+z,RUSSB);
  for(let x=-76;x<=12;x+=8)for(const z of[-5,5]){KRYO.lampen.push([KX+x-2,Y+10,KZ+z,KX+x+2,Y+10,KZ+z]);box(...KRYO.lampen[KRYO.lampen.length-1],DGLASS)}
  for(let x=-83;x<=19;x++)for(let z=-14;z<=14;z++){const n=Math.sin(x*.7+z*.3)+Math.sin(z*.9-x*.4)+Math.sin(x*.23+4);if(n>(x<-60?.2:1.15))V[idx(KX+x,Y-1,KZ+z)]=EIS}
  // Räume zuerst, sonst löscht ihr Luftraum die Sockel der Ostnische
  const fertig=bvAfterBauKryo(q);
  // Sockel tragen die Kapseln, das Pult daneben öffnet sie
  for(const k of KAPS){const N=PN[k.s],a=N[0]?2:3,b=N[0]?3:2;box(k.x-b+(N[0]?0:0),Y,k.z-(N[0]?a+1:2),k.x+b-(N[0]?1:0),Y,k.z+(N[0]?a:2),DUNKEL);if(k.n===1)continue;
    const quer=!!N[0],px=quer?k.x+N[0]*3:k.x+4,z=quer?k.z+4:k.z+N[2]*3;box(px,Y,z,px,Y+4,z,STEEL);const vor=(a,n)=>n>0?a+1.02:a-.02;
    k.pult=pult('knopf','kap'+k.n,'Kapsel '+k.n+': '+k.name,quer?vor(px,N[0]):px+.5,Y+4.4,quer?z+.5:vor(z,N[2]),k.s,{kurz:'Kapsel '+k.n,c:[.3,.8,1],schild:{},sperr:()=>k.t>0&&k.t<1?'Sie taut noch.':'',f:()=>kapDruck(k)});
    tafel(k.x+.5+N[0]*3.02,quer?Y+9.3:Y+10.3,k.z+.5+N[2]*3.02,k.s,3.6,.5,k.n+' · '+k.name,{at:-1,bg:'#0c1418',fg:'#9fe4ff',weit:60,e:.8})}
  tiefBau(q);
  tafel(KWEST+.02,Y+5,KZ-8,'e',7,2.4,'SUBJEKT 07-A\nNICHT WECKEN.\nFREIGABE NUR DURCH THE SEVEN.',{bg:'#7e1712',fg:'#f3eee0',weit:70});
  pult('knopf','kryoinnen','Kryosaal öffnen',KX+23.02,Y+5.4,KZ-8,'e',{kurz:'Kryosaal',c:[.3,.8,1],sperr:()=>bvTorAuf()?'Der Kryosaal ist offen.':'',f:()=>{HABE.bv_frei=true;notstrom();bvTor()}});
  pult('hebel','bunkerraus','Außenschott · Druckausgleich starten',BUNKER.stollen.x+5,BUNKER.stollen.h+5.4,BUNKER.stollen.z+12.98,'n',{kurz:'Druckausgleich',c:[1,.49,.09],sperr:()=>HABE.auf_stollen?'Die Tür ist offen.':KALT.schleuse?'Druckausgleich läuft.':'',f:kaltAussenStart});
  kaltBau();fertig();
  KRYO.licht=[KX,Y+8,KZ,46,.2,.3,.4];LICHTM.push(KRYO.licht);
  q.v=new Uint8Array(q.m.length);for(let y=q.y0,i=0;y<=q.y1;y++)for(let z=q.z0;z<=q.z1;z++)for(let x=q.x0;x<=q.x1;x++,i++)q.v[i]=V[idx(x,y,z)];
  for(let y=r.y0,i=0;y<=r.y1;y++)for(let z=r.z0;z<=r.z1;z++)for(let x=r.x0;x<=r.x1;x++,i++)r.v[i]=V[idx(x,y,z)]}
// Deckt die Halle im Westen mit Erde ab. Nur die obersten Lagen, Ränder laufen flach aus
function kryoHuegel(){const top=KY+14;for(let z=KZ-30;z<=KZ+30;z++)for(let x=KWEST-16;x<=KX-22;x++){const i=z*W+x,h=HM[i],d=Math.max(KWEST-2-x,0,Math.abs(z-KZ)-16),n=Math.min(top,Math.round(top-d*.45));if(h>=n)continue;const m=V[idx(x,h-1,z)]||V[idx(x,h,z)];for(let y=h-1;y<n;y++)if(y<h||!V[idx(x,y,z)])V[idx(x,y,z)]=m;HM[i]=n}}
/* --------------------------------------------------------------- Aufstellen */
function initKryo(){Object.assign(D_,{
  kap_ilse:{s:()=>'a',n:{a:{t:'Kalt. So kalt. … Moment. Ich kenne Ihre Akte. Da stand kein Name, nur ein Strich.',o:[['Wer hat mich hier eingesperrt?','wer'],['Geh nach Hause.','gut',()=>{RUF.ehre+=3}],['Gib mir, was du hast.','angst',()=>{RUF.angst+=4}]]},
    wer:{t:'Thorn. Sterben wollten Sie ja nicht. Er hat es zweimal versucht. Dann hat er gesagt: Stellt ihn kalt und macht nie das Licht aus.',o:[['Und warum bin ich wach?','wach'],['Geh nach Hause.','gut',()=>{RUF.ehre+=3}]]},
    wach:{t:'Jemand hat Ihre Leitung gekappt. Von außen. Nur Ihre. Das war kein Unfall.',f:()=>{HABE.leitung=true;merk('Kapsel 1','Jemand hat die Leitung gekappt. Nur deine.')},o:[['Geh nach Hause.','gut',()=>{RUF.ehre+=3}]]},
    gut:{t:'Nehmen Sie das Verbandszeug. Sie werden es brauchen. Die anderen da draußen mehr.',f:()=>{HABE.ilseHilfe=true;kapGeben(kapN('kap_ilse'))},o:[['(Gehen)',null]]},angst:{t:'Nehmen Sie alles. Nur nicht so gucken.',f:()=>{HABE.ilseHilfe=true;kapGeben(kapN('kap_ilse'))},o:[['(Gehen)',null]]}}},
  kap_behn:{s:()=>'a',n:{a:{t:'Ist Feierabend? Ich sollte nur die Sicherung wechseln. Dann hat einer die Tür zugemacht.',o:[['Du hast die Kapseln gebaut.','bau'],['Verschwinde, bevor sie kommen.','gut',()=>{RUF.ehre+=3}],['Leer deine Taschen.','angst',()=>{RUF.angst+=4}]]},
    bau:{t:'Angeschlossen, nicht gebaut. Der Strom kommt aus dem Seewerk. Die haben es zugesperrt, Thorns Karte öffnet das Tor. Und auf alles, was fliegt, wird geschossen.',o:[['Verschwinde, bevor sie kommen.','gut',()=>{RUF.ehre+=3}],['Leer deine Taschen.','angst',()=>{RUF.angst+=4}]]},
    gut:{t:'Hier, der Akku passt in Ihr Gerät. Ich brauche ihn nicht mehr. Ich werde Gärtner.',f:()=>kapGeben(kapN('kap_behn')),o:[['(Gehen)',null]]},angst:{t:'Ein Akku. Mehr habe ich nicht. Ehrlich.',f:()=>kapGeben(kapN('kap_behn')),o:[['(Gehen)',null]]}}},
  kap_leser:{s:()=>'a',n:{a:{t:'Und wenn sie nicht gestorben sind … Oh. Sie sind es. Ich habe Sie mir größer vorgestellt.',o:[['Du erzählst Kindern von mir.','kind'],['Lies weiter vor.','gut',()=>{RUF.angst+=4}],['Hör auf damit.','still',()=>{RUF.ehre+=3}]]},
    kind:{t:'Jeden Abend. Sie wollten immer wissen, wie er in die Häuser kommt. Ich habe gesagt: Er war schon drin.',o:[['Lies weiter vor.','gut',()=>{RUF.angst+=4}],['Hör auf damit.','still',()=>{RUF.ehre+=3}]]},
    gut:{t:'Dann nehmen Sie das Buch. Ich kann es auswendig. Das Ende schreibe ich morgen um.',f:()=>kapGeben(kapN('kap_leser')),o:[['(Gehen)',null]]},still:{t:'Aufhören? Die Kinder schlafen schon seit Jahren nicht mehr ohne Sie. Nehmen Sie das Buch.',f:()=>kapGeben(kapN('kap_leser')),o:[['(Gehen)',null]]}}}});
  if(typeof bvAfterInitKryo==='function')bvAfterInitKryo()}
// Stellt Halle, Insassen und Sperre passend zum Spielstand her
function kryoStand(){kaltReset();for(let i=foes.length-1;i>=0;i--)if(foes[i].kap)foes.splice(i,1);
  for(const k of KAPS){if(k.id)delete NPC[k.id];k.t=k.leer||k.n===1&&HABE.kap_1?1:0;k.mensch=null;if(!k.id||k.t)continue;const N=PN[k.s],e=mensch(k.id,k.name,k.x+.5,KY+1.02,k.z+.5,k.ves,k.coat,{fest:true,kap:k.n,eis:true,yaw:Math.atan2(-N[0],-N[2])});e.x=e.hx=k.x+.5;e.z=e.hz=k.z+.5;e.y=KY-.2;k.mensch=e}
  if(bvTorAuf()===!!V[idx(KTUER[0],KY+4,KZ)])kTorSetz(bvTorAuf()?0:STEEL);setz('notstrom',HABE.kryo?1:0);bwStand();enStand();elStand();tkStand();tiefReset();kryoLampen(HABE.kryo);seeStand();if(D_.geist)geistStand();if(D_.nachttor)nachtStand()}
function kryoLampen(an){const voll=HABE.bv_frei||HABE.wach;for(const[i,l]of KRYO.lampen.entries()){const m=an&&!(HABE.bv_sich==='nische'&&i>=24&&i<27)&&(voll||(HABE.bv_licht?i>=24||!(i>>1&1):i===28||i===31))?NEONB:DGLASS;if(V[idx(l[0],l[1],l[2])]===m)continue;for(let x=l[0];x<=l[3];x++){const i=idx(x,l[1],l[2]);if(V[i]===NEONB||V[i]===DGLASS)V[i]=m}markBox(...l)}}
/* ----------------------------------------------------- Aufwachen, Ausbruch */
const kryoTest=()=>Qs.has('test')&&!Qs.has('kryo');
// Vom ersten Kapitel aufgerufen. Wer schon draußen war, fängt am Hof an
function kryoStart(){if(KRYO.in)return;let w=null;try{w=JSON.parse(localStorage.getItem('schutt-welt')||'null')}catch(e){}
  if(kryoTest()||w&&w.habe&&w.habe.wach){hole();revReset();HABE.wach=HABE.heim=true;for(const o of ITEMS)if(HABE[o.id])o.weg=true;schlossStand();kryoStand();setGoal();weap();say('Folge dem Weg nach Osten. Rauch über dem Sägewerk.',6);return}chapter(0)}
function kryoLos(){if(kryoTest()){HABE.wach=HABE.heim=true;setGoal();return}
  if(typeof bvKryoLos==='function'&&bvKryoLos())return
  const k=KAPS[0];Object.assign(KRYO,{in:true,n:0,t:0});Object.assign(pl,{x:k.x+.6,y:KY+1.02,z:k.z+.5,yaw:-Math.PI/2,pitch:0,vx:0,vy:0,vz:0,hp:100});pl.eye=pl.y+6.3;
  // Zwei der vier Wachen sind schon unten und sehen nach
  const L=foes.filter(e=>e.bunker==='stollen'&&!e.weiss&&e.hp>0);L.slice(0,2).forEach((e,i)=>{e.x=e.tx=BUNKER.stollen.x+(i?9:-5);e.z=e.tz=BUNKER.stollen.z-(i?25:18);e.y=KY+.05;e.home={x:BUNKER.stollen.x,z:BUNKER.stollen.z-21,r:9};e.alert=e.sus=0;e.way=null});
  setGoal();blend=1.6;blendC=[.75,.9,1];kryoFrost();klang('kryoherz','l_herz',k.x,KY+3,k.z,.38,1.2,{ref:20});spaeter(.9,()=>{if(KRYO.in)klang('kryoherz2','l_herz',k.x,KY+3,k.z,.28,1.2,{ref:20})});spaeter(1.2,()=>{if(KRYO.in){ton('energie_aus',undefined,0,0,{v:1});funk('„Die Eins lebt noch.“',2.2)}});spaeter(3.35,()=>{if(KRYO.in)funk('„Dann sag das Thorn.“',2.4)});spaeter(6.5,()=>{if(KRYO.in)say('E oder Klick: gegen das Eis schlagen.',5)})}
function kryoFrost(){let e=document.getElementById('frost');if(!e){e=document.createElement('div');e.id='frost';e.style.cssText='position:absolute;inset:0;pointer-events:none;transition:opacity 1.4s';document.body.insertBefore(e,document.getElementById('hud'))}
  // Eisrand und Sprünge, je Schlag kommen neue dazu
  let s='';const rn=(i=>()=>(i=(i*16807)%2147483647)/2147483647)(77);for(let h=0;h<KRYO.n;h++){const x=36+rn()*28,y=34+rn()*28;for(let a=0;a<9;a++){let w=a*.7+rn()*.5,X=x,Y=y,d='M'+x+' '+y;for(let j=0;j<5;j++){const l=2+rn()*7;w+=(rn()-.5)*.7;X+=Math.cos(w)*l;Y+=Math.sin(w)*l;d+='L'+X.toFixed(1)+' '+Y.toFixed(1)}s+='<path d="'+d+'" fill="none" stroke="#eefaff" stroke-opacity=".8" stroke-width="'+(.12+rn()*.16).toFixed(2)+'"/>'}}
  e.innerHTML='<svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><radialGradient id="fg"><stop offset="'+(28+KRYO.n*6)+'%" stop-color="#bfe6f5" stop-opacity=".10"/><stop offset="78%" stop-color="#cfeefa" stop-opacity=".62"/><stop offset="100%" stop-color="#f1fbff" stop-opacity=".95"/></radialGradient></defs><rect width="100" height="100" fill="url(#fg)"/>'+s+'</svg>';e.style.opacity=1;e.style.backdropFilter='blur('+Math.max(0,3-KRYO.n)+ 'px)';e.style.animation='kaltAtem 4s infinite ease-in-out';if(KRYO.n>=5)e.style.animation='none'}
function kryoSchlag(){if(!KRYO.in||KRYO.t<1.4||KRYO.t-(KRYO.tz||0)<.42)return;KRYO.tz=KRYO.t;KRYO.n++;ruck=Math.max(ruck,.12+KRYO.n*.05);ton('schlag_stein',undefined,0,0,{v:.7,r:1.2+KRYO.n*.06});ton(TB.eisriss?'eisriss':'bruch_glas',undefined,0,0,{v:.5+KRYO.n*.1});kryoFrost();
  if(KRYO.n===1)kaltKlopfen();if(KRYO.n<5)return;const k=KAPS[0];Object.assign(KRYO,{in:false,tz:0});document.getElementById('frost').style.opacity=0;ruck=.6;ton('bruch_glas',undefined,0,0,{v:1.3,r:.8});ton('zischen',undefined,0,0,{v:1});for(let i=0;i<46;i++)debris(k.x+3,KY+2+R()*6,k.z-2+R()*5,8+R()*22,R()*10,(R()-.5)*14,.3+R()*.4,i%3?EIS:GLASS);
  for(let i=0;i<16;i++)puff(k.x+3,KY+1+R()*3,k.z-2+R()*5,5+R()*9,R()*2,(R()-.5)*8,2,5,2.4,[.34,.38,.41],.2);pl.x=k.x+5.2;pl.y=KY+.05;pl.vx=6;HABE.kap_1=true;k.t=1;setGoal();weap();
if(typeof bvAfterKryoSchlag==='function')bvAfterKryoSchlag()}
function notstrom(){if(HABE.kryo)return;HABE.kryo=true;setz('notstrom',1);enVorgabe();merke();kryoLampen(true);ton('energie',undefined,0,0,{v:1});
  // Ohne Werkzeug käme man draußen nicht weiter
  if(!pl.has[0]){pl.has[0]=true;if(pl.wp<0)pl.wp=0;weap();talk(['Neben dem Hebel hängt ein Wartungshammer. Schwer genug.',4])}
  bwErwacht();
  if(!HABE.wach){for(const e of foes)if(e.bunker==='stollen'&&e.hp>0&&e.y<KY+4){e.sus=20;e.tx=KX+26;e.tz=KZ+(R()-.5)*4;e.wait=0;e.way=null}setGoal()}}
/* ------------------------------------------------------- Die anderen Kapseln */
function kapDruck(k){if(typeof bvKapDruck==='function'&&bvKapDruck(k))return;if(k.t<=0){k.t=.001;HABE['kap_'+k.n]=true;merke();ton('zischen',k.x,KY+5,k.z,{v:1.1,ref:30});ton('schlag_metall',k.x,KY+5,k.z,{v:.6,r:.7});for(let i=0;i<18;i++)puff(k.x+(R()-.5)*4,KY+1+R()*2,k.z+PN[k.s][2]*3,(R()-.5)*5,R()*1.5,PN[k.s][2]*(3+R()*7),2,4.5,2.6,[.34,.38,.41],.2);
    if(k.leer)spaeter(1.6,()=>{HABE['kapl_'+k.n]=true;merke();say('Leer. Von innen zerkratzt. Fünf Finger, dann keine mehr.',5);merk('Kapsel 7','Jemand war vor dir wach.')});return}
  if(k.leer)return say('Leer. Die Kratzer reichen bis zum Boden.',3);if(HABE['kapl_'+k.n])return say('Hier ist nichts mehr zu holen.',2);
  if(k.tot)kapGeben(k);else if(NPC[k.id]&&NPC[k.id].hp>0)rede(k.id);else kapGeben(k)}
function kapGeben(k){if(HABE['kapl_'+k.n])return;HABE['kapl_'+k.n]=true;ton('leder',undefined,0,0,{v:.8});ton('gong',undefined,0,0,{v:.35,r:1.4});k.geb();if(k.tot||!DLG)say(k.name+'. '+k.fund,6);else talk([k.fund,5]);merke();const l=KAPS.filter(q=>q.n>1);if(l.every(q=>HABE['kapl_'+q.n]))merk('Alle Kapseln offen','Neun Plätze im Eis. Du hast sie geleert.')}
function kapAuf(k){const e=k.mensch;k.mensch=null;if(!e||e.hp<=0)return;const N=PN[k.s];e.eis=false;if(k.tot){e.hp=0;ragdoll(e,[N[0]*5,1,N[2]*5]);spaeter(.8,()=>say(k.name+'. Zu lange im Eis. In den Taschen steckt noch etwas.',4))}
  else{e.y=KY+.05;e.x=e.hx=e.tx=k.x+.5+N[0]*4.6;e.z=e.hz=e.tz=k.z+.5+N[2]*4.6;ton('leder',e.x,e.y,e.z,{v:.6});spaeter(.7,()=>{if(e.hp>0&&!DLG&&Math.hypot(e.x-pl.x,e.z-pl.z)<16)rede(k.id)})}}
/* ---------------------------------------------------- Das Seewerk ist zu */
const RING={i:[],m:[],tor:[],tm:[],r:null},SEEZ=[676,892,814,984];
const strom=()=>WS.mein||mission>7||wiese?'':'Kein Strom. Der Zündkreis hängt am Seewerk.';
const seeZu=()=>mission<7&&!wiese&&!WS.mein,seeTorZu=()=>mission<8&&!HABE.seetor&&!wiese&&!WS.mein;
function bauSeeSperre(){const g=WK.g,[x0,z0,x1,z1]=SEEZ,neu=(x,y,z,m,t)=>{const i=idx(x,y,z);if(V[i])return;(t?RING.tor:RING.i).push(i);(t?RING.tm:RING.m).push(m);V[i]=m};
  const spalte=(x,z,quer)=>{let h=0;for(let a=-7;a<=7;a+=7)for(let b=-7;b<=7;b+=7)h=Math.max(h,Math.min(HM[clamp(z+b,1,D-2)*W+clamp(x+a,1,W-2)],g+40));const top=Math.min(H-6,Math.max(g+22,h+13)),tor=z===z0&&x>728&&x<752;
    for(let y=12;y<=top;y++)neu(x,y,z,y>top-2?(quer+99)%6<3?GELB:BLACK:quer%8===0?DUNKEL:STEEL,tor&&y<g+14)};
  for(let x=x0;x<=x1;x++){spalte(x,z0,x);spalte(x,z1,x)}for(let z=z0+1;z<z1;z++){spalte(x0,z,z);spalte(x1,z,z)}
  box(724,g,888,726,g+6,889,STEEL);pult('knopf','seetor','Seewerk: Karte vorhalten',725.5,g+4.6,887.98,'n',{kurz:'Karte',c:[1,.1,.05],sperr:()=>!seeTorZu()?'Das Tor ist offen.':HABE.seekarte||mission>5?'':'Rot. Das Tor will Thorns Karte. Die liegt in seinem Büro, ganz oben in der Zentrale.',f:seeAuf});
  tafel(740.5,g+10,891.4,'n',18,4,'SEEWERK GESPERRT\nWER FLIEGT, WIRD ABGESCHOSSEN',{at:-1,bg:'#7e1712',fg:'#f3eee0',weit:260,nur:seeTorZu})}
function ringSetzen(L,M,an){let n=0;const c=[1e9,1e9,1e9,0,0,0],B=new Map();for(let k=0;k<L.length;k++){const i=L[k];if(an?V[i]:V[i]!==M[k])continue;V[i]=an?M[k]:0;n++;const x=i&XM,z=voxelZ(i),y=voxelY(i),q=(x>>5)+','+(z>>5);const b=B.get(q);if(!b)B.set(q,[x,y,z,x,y,z]);else{b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.min(b[2],z);b[3]=Math.max(b[3],x);b[4]=Math.max(b[4],y);b[5]=Math.max(b[5],z)}}for(const b of B.values())markBox(...b);return n}
function seeStand(){spStand();const zu=seeZu(),r=RING.r;ringSetzen(RING.i,RING.m,zu);ringSetzen(RING.tor,RING.tm,seeTorZu());
  // Solange gesperrt ist, hält alles hinter dem Wall jeder Sprengung stand
  if(!zu&&r){PZ.splice(PZ.indexOf(r),1);RING.r=null}else if(zu&&!r){const q=RING.r=pzNeu(SEEZ[0]-1,8,SEEZ[1]-5,SEEZ[2]+1,H-3,SEEZ[3]+1);q.werk=true;for(let y=q.y0,i=0;y<=q.y1;y++)for(let z=q.z0;z<=q.z1;z++){const o=idx(q.x0,y,z);for(let x=0;x<q.w;x++,i++)q.m[i]=V[o+x]>TERR?1:0}}}
function seeAuf(){HABE.seetor=true;HABE.seekarte=true;merke();ton('pin_auf',725,WK.g+5,888,{v:1,str:0});ton('bunkertuer',740,WK.g+6,892,{v:1.6,r:.8,ref:90});for(let k=0;k<14;k++)spaeter(.3+k*.13,()=>{for(let j=0;j<RING.tor.length;j++){const i=RING.tor[j];if((voxelY(i))===WK.g+k&&V[i]===RING.tm[j])V[i]=0}markBox(729,WK.g+k,892,751,WK.g+k,892)});
  spaeter(2.4,()=>ringSetzen(RING.tor,RING.tm,false));funk('„Das Tor geht auf. Hat hier jemand Thorn erwartet?“',4);merk('Seewerk','Thorns Karte öffnet das Tor. Thorn braucht sie nicht mehr.')}
// Wer trotzdem hineinfliegt, wird beschossen
function seeAbwehr(dt){const p=FLIEG.an&&FLIEG.an.p?FLIEG.an.p:[pl.x,pl.y,pl.z],drin=seeZu()&&!GF.an&&p[0]>SEEZ[0]-2&&p[0]<SEEZ[2]+2&&p[2]>SEEZ[1]-1&&p[2]<SEEZ[3]+2&&p[1]<WK.g+170;if(!drin){KRYO.warn=0;return}
  if(!KRYO.warn){ton('hupe',740,WK.g+20,930,{v:1.3,ref:160,str:0});say('Das Seewerk schießt auf alles, was keine Karte hat. Raus hier!',4)}KRYO.warn+=dt;KRYO.schuss-=dt;if(KRYO.warn<1.6||KRYO.schuss>0)return;KRYO.schuss=.32;ton('gewehr',740,WK.g+40,930,{v:1,ref:120,r:.6});funken(p[0]+(R()-.5)*5,p[1]+R()*5,p[2]+(R()-.5)*5,9,26);hurt(13)}
/* -------------------------------------------------------------------- Ablauf */
{const G=GOAL[0],a={t:G.t,s:G.s,at:G.at},w=()=>!HABE.wach,h=()=>!HABE.heim;Object.defineProperties(G,{t:{get:()=>w()?bvTorAuf()?'Raus aus dem Bunker':HABE.kryo?HABE.bv_frei?'Das TITAN-Gate öffnen':'Protokoll 07 aufheben':KRYO.in?'Erwachen':bvSuche()?'Den Kryosaal untersuchen':bvSchritt()[0]:h()?'Geh nach Hause':a.t},s:{get:()=>w()?bvTorAuf()?pl.y<KY+12?'Der Förderkorb hinten rechts bringt dich nach oben.':'Der grüne Knopf öffnet die Bunkertür.':HABE.kryo?HABE.bv_frei?'Das Tor ist frei. Der Knopf der Druckschleuse sitzt links daneben.':HABE.el_schott==='zu'?tkHyd()?'Dem Schott fehlt der Druck. Geh hin und stemm es hoch.':HABE.bv_secu?'ELIC hat das Schott zum Sicherheitsraum geschlossen. Rede an der Sprechstelle rechts daneben, oder nimm dem Schott den Strom.':'Das Schott hat keinen Strom mehr. Stemm es hoch, dann kannst du Sicherheit wieder einschalten.':!HABE.bv_secu?'Der Hebel dafür hängt im Sicherheitsraum, aber der hat keinen Strom. Leg an der Lastverteilung im Generatorraum um. Vorher kannst du dich in Ruhe umsehen.':bwLebt()?'Die Anlage hält das Tor zu. Der Hebel dafür hängt im Sicherheitsraum. Komm an der Drohne vorbei, oder schalte sie aus.':'Die Anlage hält das Tor zu. Der Hebel dafür hängt im Sicherheitsraum.':KRYO.in?'Das Kryoglas hat einen Sprung. E oder Linksklick.':bvSuche()?'Das ASCENSION-Terminal weiß, wer hier liegt. Aus Kapsel 12 klopft es.':bvSchritt()[1]:h()?'Dein Hof liegt gleich im Norden, hinter dem Bunker.':a.s}});
 G.at=()=>w()?bvTorAuf()?pl.y<KY+12?{x:KFX,y:KY+5,z:KFZ-3}:{x:BUNKER.stollen.x+5,y:BUNKER.stollen.h+4,z:BUNKER.stollen.z+12}:!KRYO.in&&bvSuche()?bvZiel():HABE.kryo?HABE.bv_frei?{x:KX+19,y:KY+5,z:KZ-8}:HABE.el_schott==='zu'?{x:HABE.bv_secu?KX+14.1:KX+9,y:KY+5,z:KZ-14}:HABE.bv_secu?{x:KX+1.75,y:KY+5,z:KZ-33}:{x:KX+2.75,y:KY+5,z:KZ+17.5}:bvSchritt()[2]:h()?{x:300,y:30,z:792}:a.at()}
// Hält vor den Kapseln auf. Reihen wirken wie eine Wand: Wer in eine Lücke gerät, kommt immer nach vorn auf den Gang zurück
const kapIn=(k,x,z)=>{const N=PN[k.s],dx=x-k.x-.5,dz=z-k.z-.5;return[dx*N[0]+dz*N[2],dx*N[3]+dz*N[5]]};
function kapWeg(){const V0=k=>k.n===1?4.6:4.85,S=4.25;for(const k of KAPS){const[a,l]=kapIn(k,pl.x,pl.z),N=PN[k.s];if(a>=V0(k)||a<-5||Math.abs(l)>=S)continue;
  const s=S-Math.abs(l),q=l<0?-1:1,x=pl.x+N[3]*s*q,z=pl.z+N[5]*s*q;
  if(s<V0(k)-a&&!hitBox(x,pl.y+.1,z,1.1,6.9)&&!KAPS.some(o=>{if(o===k)return false;const[b,m]=kapIn(o,x,z);return b<V0(o)&&b>-5&&Math.abs(m)<S})){pl.x=x;pl.z=z}else{pl.x+=N[0]*(V0(k)-a);pl.z+=N[2]*(V0(k)-a)}}}
let kryoT=0;
function kryoStep(dt){kaltStep(dt);bvStep(dt);tiefStep(dt);const k0=KAPS[0];KRYO.bl=0;
  if(KRYO.in){KRYO.t+=dt;pl.x=k0.x+.6;pl.y=KY+1.02;pl.z=k0.z+.5;pl.vx=pl.vy=pl.vz=0;const erwachen=clamp(KRYO.t/2.4,0,1);pl.eye=pl.y+6.3+Math.sin(KRYO.t*13)*.035*(1-erwachen);pl.pitch=clamp(pl.pitch+.028*(1-erwachen)*Math.sin(KRYO.t*5.7)*dt,-.45,.45);pl.cool=.4;ruck=Math.max(ruck,(1-erwachen)*.085);if(mouse){mouse=false;kryoSchlag()}klang('kryo','l_bunker',undefined,0,0,.5,1.3);if(KRYO.t%3.4<dt)puff(pl.x+1.4,pl.eye-.5,pl.z,1.5,.4,0,.5,1.4,1.3,[.9,.96,1],.35)}
  const nah=kryoFern(pl.x,pl.z)<41&&pl.y<BUNKER.stollen.h;if(nah){const t=performance.now()*.001,l=KRYO.licht;l[0]=clamp(pl.x,KWEST+14,KX);l[2]=clamp(pl.z,KZ-25,KZ+40);bwSaallicht(l,t);if(BW.alarm)klang('kryoalarm','l_alarm',KX,KY+9,KZ,.5,1,{ref:40});
    // Kapseln sind nur Bild, deshalb hier von Hand undurchlässig
    if(!KRYO.in&&pl.y<KY+9)kapWeg();
    if(R()<dt*5&&!HABE.wach)puff(KWEST+3+R()*98,KY+.3,KZ-12+R()*24,(R()-.5)*2,.1,(R()-.5)*2,3,2,3,[.4,.45,.5],.10)}
  for(const k of KAPS)if(k.t>0&&k.t<1){k.t=Math.min(1,k.t+dt/1.5);if(k.t>=1)kapAuf(k)}
  if((kryoT+=dt)<.2)return;kryoT=0;seeAbwehr(.2);
  if(mission===0&&!HABE.wach&&!KRYO.in&&pl.y>BUNKER.stollen.h-2&&pl.z>BUNKER.stollen.z+15){HABE.wach=true;WEST07.himmel=(AC?.currentTime||0)+16;merke();setGoal();ton('gong',undefined,0,0,{v:.6});say('Luft. Kalt, aber richtige. Dein Hof liegt gleich im Norden, hinter dem Bunker.',5);spaeter(2,()=>{if(!DLG&&HABE.wach)funk('„Wir haben euch eine Zukunft geschenkt. … Vergesst niemals, was sie uns gekostet hat.“',8)})}
  if(mission===0&&HABE.wach&&!HABE.heim&&Math.hypot(pl.x-300,pl.z-785)<38){HABE.heim=true;merke();setGoal();talk(['Hier stand dein Haus. Sie haben es angezündet, als du im Eis lagst. Zur Sicherheit.',5],['Im Osten steigt Rauch über Thorns Sägewerk. Dort hängt Vaters Gewehr.',5])}
  if(mission===6&&!HABE.seekarte){HABE.seekarte=true;merke();talk(['Im Tresor lag noch etwas: Thorns Karte für das Tor am Seewerk.',5])}}
const kryoTot=()=>{if(!bwTotStelle()){pl.x=KX;pl.z=KZ}pl.y=KY+.1;pl.vx=pl.vy=pl.vz=0;say('Du wachst auf dem kalten Boden wieder auf. Das kennst du ja.',4)};
/* -------------------------------------------------------------------- Bilder */
function kryoBild(){kaltBild();bvBild();westBild();mag07Bild();if(!RI.vao||kryoFern(cx0,cz0)>76||cy0>BUNKER.stollen.h+4)return;for(const k of KAPS){if(V[idx(k.x,KY,k.z)]!==DUNKEL)continue;const q=RIQ[k.s],p=[k.x+.5,KY,k.z+.5];k.b1=riTeil(k.b1,'kapsel',p,q,1.12);
    // Scharnier links vorn, schwingt nach außen
    const w=k.n===1?0:-(k.t*k.t*(3-2*k.t))*1.9,o=qrot(q,-3.14,0,-2.58),d=qmul(q,qy(-w));if(k.n===1&&KRYO.in)continue;k.b2=riTeil(k.b2,k.n===1?'kapselkaputt':'kapseltuer',[p[0]+o[0],p[1]+o[1],p[2]+o[2]],d,1.12)}}
