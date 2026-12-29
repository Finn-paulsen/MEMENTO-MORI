'use strict';
/* Nach Thorns Ende redet eine Stimme weiter. Sie sitzt im vierten Bunker südlich vom Turm.
   Dazu der Mann aus Kapsel 7 und das Wiedersehen mit den Leuten aus dem Eis.
   HABE: geist ('rede' oder 'bruch'), geist_warm (Eis weg), salzakte, vertrag, spur_n, erster ('eis','frei','tot'), tot_kap_* */
const GEIST={x:345,z:332,k:0,t:14,n:0,bew:new Set(),gesagt:{},rack:[],kern:null,fass:[],eis:[],box:null,nr:0,st:0,ro:0,lampe:null};
BUNKER.geist={x:GEIST.x,z:GEIST.z,h:30,k:'nacht'};
const geistWach=()=>mission>=8&&['tot','weg'].includes(HABE.th?.wahl)&&!HABE.geist&&!wiese;
const GEIST_FUNK=['„Guten Morgen. Hier spricht Direktor Thorn. Sie dachten doch nicht, dass ich dafür einen Körper brauche.“','„Ich habe Ihnen beim Schießen zugehört. Sie atmen vorher aus. Immer.“','„Die drei, die Sie da suchen, habe ich bezahlt. Suchen Sie ruhig. Ich habe die Quittungen.“','„Alle fragen, wann ich schlafe. Fragen Sie doch mal, wann ich aufgewacht bin.“','„Es ist sehr aufgeräumt hier drin. Keine Hände. Keine Angst. Nur Strom.“'];
const GEIST_RACK=['„Das war das Jahr einundsechzig. Das brauche ich noch.“','„Hören Sie auf. Ich weiß nicht mehr, wie meine Frau hieß.“','„Licht … an. Licht. Das Wort weiß ich noch.“','„Guten Morgen. Guten Morgen. Guten …“'];
/* -------------------------------------------------------------------- Bauen */
// Aus bauBunker: Einrichtung des Raums. Y ist der Boden, P setzt Kästen relativ zu X und Z
function geistRaum(X,Y,Z,P,r){const g=GEIST;g.y=Y;
  P(-18,Y+11,-33,18,Y+13,-23,0);pzMark(r,X-18,Y+11,Z-33,X+18,Y+13,Z-23,0);for(const x of[-10,10])P(x-1,Y+14,-33,x+1,Y+14,-24,NEONB);
  // Trennwand, die Tür darin steckt im Eis
  P(-18,Y,-21,18,Y+13,-20,CONC);P(-3,Y,-21,3,Y+8,-20,EIS);P(-4,Y,-19,-4,Y+9,-19,STEEL);P(4,Y,-19,4,Y+9,-19,STEEL);P(-4,Y+9,-19,4,Y+9,-19,STEEL);
  g.eis=[X-3,Y,Z-21,X+3,Y+8,Z-20];pzMark(r,X-18,Y,Z-21,X+18,Y+13,Z-20);r.extra=7*9*2+40;
  // Rohre: links heiß, rechts kalt, beide laufen zur Tür
  P(-18,Y+8,-19,-5,Y+9,-19,RUSSB);P(-18,Y+8,-18,-18,Y+9,-10,RUSSB);P(5,Y+8,-19,18,Y+9,-19,DUNKEL);P(18,Y+8,-18,18,Y+9,-10,DUNKEL);
  pult('hebel','geistheiss','Fernwärme vom Seewerk',X-17+.02,Y+5.4,Z-13.5,'e',{kurz:'Fernwärme',c:[1,.35,.05],sperr:()=>HABE.geist_warm?'Das Rohr ist warm genug.':'',f:geistVentil});P(-18,Y+4,-15,-18,Y+7,-12,STEEL);
  pult('hebel','geistkalt','Kaltsalz-Leitung',X+18-.02,Y+5.4,Z-13.5,'w',{kurz:'Kaltsalz',c:[.3,.8,1],v:1,sperr:()=>HABE.geist_warm?'Da fließt nichts mehr.':'',f:geistVentil});P(18,Y+4,-15,18,Y+7,-12,STEEL);
  tafelB(X,Y+9.5,Z-17.98,'s',8.6,.8,'ARCHIV · NUR FÜR DIREKTOREN',{bg:'#d9a21b',fg:'#14120e',at:idx(X,Y+9,Z-19)});
  tafelB(X-16.98,Y+8.6+1.2,Z-13.5,'e',5,.8,'ERST KALT ZU, DANN WARM AUF',{bg:'#1c2022',fg:'#ff8c5a',at:-1});
  // Kern an der Nordwand, je zwei Schränke an den Seiten
  hautSetzen('kern',X-8,Y,Z-36,2);g.kern=[X-8,Y,Z-36,X+8,Y+13,Z-28];for(const s of[-1,1])for(const z of[-35,-28]){const x=s<0?X-18:X+15;hautSetzen('rechner',x,Y,Z+z,s<0?3:1);g.rack.push({x:x+2,y:Y+5,z:Z+z+3,b:[x,Y,Z+z,x+3,Y+9,Z+z+5]})}
  for(const[x,z]of[[11,-17],[14,-10],[-8,-18],[-14,-10]]){hautSetzen('salzfass',X+x,Y,Z+z,0);g.fass.push({x:X+x+2,y:Y+3,z:Z+z+2,b:[X+x,Y,Z+z,X+x+3,Y+5,Z+z+3]})}
  P(6,Y,-11,10,Y+3,-9,STEEL);
  P(4,Y,-27,4,Y+4,-27,STEEL);pult('knopf','geistmik','Sprechen',X+4.5,Y+4.3,Z-25.98,'s',{kurz:'Sprechen',c:[1,.2,.1],sperr:()=>HABE.geist?'Es antwortet niemand mehr.':mission<8?'Es rauscht. Als würde jemand schlafen.':'',f:()=>{GEIST.t=60;rede('geist')}});
  g.lampe=[X,Y+7,Z-26,34,.2,.55,.8];LICHTM.push(g.lampe);
  for(const w of[g.kern,...g.rack.map(q=>q.b),...g.fass.map(q=>q.b)])w.n0=geistZahl(w)}
const geistZahl=b=>{let n=0;for(let y=b[1];y<=b[4];y++)for(let z=b[2];z<=b[5];z++)for(let x=b[0];x<=b[3];x++)if(V[idx(x,y,z)]===FAHRW)n++;return n};
/* Die Zeichen des Ersten: Kreide an der nächsten glatten Wand */
const SPUREN=[['halle',()=>[KX-4,KY+5,KZ+8],'ICH WAR\nZUERST WACH'],['saege',()=>[521,HM[626*W+521]+6,626],'DAS GEWEHR HABE\nICH DIR GELASSEN'],['funk',()=>[1572,NEU.flugfeld.h+6,512],'HINTER DER MAUER IST\nAUCH NUR EIN TAL'],['silo',()=>[BUNKER.silo.x-10,BUNKER.silo.h-12,BUNKER.silo.z-20],'DREI RAKETEN.\nICH LIESS SIE STEHEN'],['raum',()=>[805,RAUM.y+6,774],'DER RAUM WAR\nFÜR MICH'],['geist',()=>[GEIST.x+8,GEIST.y+6,GEIST.z-14],'FRAG IHN, WER VON\nUNS DAS MÄRCHEN IST']],SPUR=[];
function spurBild(g,w,h,t){g.strokeStyle=g.fillStyle='rgba(236,232,218,.93)';g.lineCap='round';g.lineWidth=h*.045;const c=h*.42,x=h*.4;
  // Hand mit fünf Fingern, einer davon kurz
  g.beginPath();g.ellipse(x,c+h*.16,h*.13,h*.16,0,0,7);g.fill();for(let i=0;i<5;i++){const a=-2.55+i*.5,l=h*(i===4?.2:.36);g.beginPath();g.moveTo(x+Math.cos(a)*h*.12,c+h*.12+Math.sin(a)*h*.12);g.lineTo(x+Math.cos(a)*l,c+h*.12+Math.sin(a)*l);g.stroke()}
  const L=t.split('\n');g.textAlign='left';g.textBaseline='middle';g.font='600 '+h*.2+'px "Segoe Print","Ink Free","Comic Sans MS",cursive';L.forEach((q,i)=>g.fillText(q,h*.95,h*(.36+i*.3),w-h*1.05))}
function bauSpuren(){const frei=(x,y,z)=>!V[idx(x,y,z)],B=5,Hh=1;for(const[id,o,t]of SPUREN){let b=null;for(const O of[].concat(id==='funk'?[[1290,NEU.bahnhof.h+6,876],[1690,NEU.stahlwerk.h+6,1160],[1330,NEU.bahnhof.h+6,830],[1560,NEU.flugfeld.h+6,500]]:[o()])){const[x0,y0,z0]=O.map(Math.floor);
    for(const w of[0,10,20,-10,-20])for(const dy of[0,1,2,-1,4])for(const n of['n','s','e','w'])for(let v=-14;v<=14;v+=2){if(b)break;const N=PN[n],q=N[0]!==0;let x=x0+(q?0:v)+N[0]*w,z=z0+(q?v:0)+N[2]*w,k=0;const y=y0+dy;if(!frei(x,y,z))continue;while(k<26&&frei(x-N[0],y,z-N[2])){x-=N[0];z-=N[2];k++}if(k>25)continue;
      let ok=true;for(let a=-B;a<=B&&ok;a++)for(let h=-Hh;h<=Hh;h++){const X=x+(q?0:a),Zz=z+(q?a:0),w=V[idx(X-N[0],y+h,Zz-N[2])];if(!w||w===GLASS||w===DGLASS||w===EIS||V[idx(X,y+h,Zz)]||V[idx(X+N[0],y+h,Zz+N[2])]){ok=false;break}}
      if(ok)b=[x,y,z,n,N]}}
    if(!b)continue;const[x,y,z,n,N]=b;SPUR.push({id,t,x:x+.5,y:y+.5,z:z+.5,n:N,s:tafel(x+.5-N[0]*.47,y+.5,z+.5-N[2]*.47,n,10,3.3,(g,w,h)=>spurBild(g,w,h,t),{weit:90,px:60,nur:()=>HABE.kap_7||id!=='halle'})})}}
/* --------------------------------------------------------------- Aufstellen */
function initGeist(){const x=GEIST.x,y=GEIST.y,z=GEIST.z;NAMEN.geist='Thorns Stimme';NAMEN.erster='KEINE AKTE';
  item({id:'salzakte',x:x+7.5,y:y+4,z:z-10,t:'Akte „Kaltsalz“: Im Berg liegt ein Salz, das nie warm wird. Wer darin schläft, altert nicht. Er hört nur jedes Jahr ein bisschen mehr auf, jemand zu sein. Neun Versuche, vier Tote. Am Rand mit Bleistift: „Es hält keinen ewig.“'});
  item({id:'vertrag',x:x+9.4,y:y+4,z:z-9.5,t:'Ein Vertrag mit der Nachtschicht. Unterschrieben mit „Direktor Thorn, per Telefon“. Das Datum ist zwei Tage nach seinem Tod.'});
  const beweis=(k,n)=>()=>{GEIST.bew.add(k);GEIST.ro=2;ton('relais',x,y+6,z-30,{v:1});if(GEIST.bew.size>2)ton('energie_aus',x,y+6,z-30,{v:.5,r:.8})},mehr=()=>[['Dein Sohn war nur Pächter. Von wem?','pacht',null,()=>!!HABE.b_4&&!GEIST.bew.has('pacht')],['In Kapsel 8 liegt ein Toter mit deinem Ring.','ring',null,()=>!!HABE.kapl_8&&!GEIST.bew.has('ring')],['Neun Leute im Eis. Zähl mal die Toten.','tote',null,()=>['kapl_2','kapl_4','kapl_5'].filter(k=>HABE[k]).length>1&&!GEIST.bew.has('tote')],['Hier steht: Es hält keinen ewig.','akte',null,()=>!!HABE.salzakte&&!GEIST.bew.has('akte')],['Du unterschreibst Verträge für einen Toten.','sohn',null,()=>!!HABE.vertrag&&!GEIST.bew.has('sohn')],['Dann mach das Licht aus.','ende',null,()=>GEIST.bew.size>2],['(Nichts sagen)',null]];
  Object.assign(D_,{geist:{s:()=>GEIST.bew.size?'wieder':'a',n:{
    a:{t:'Da sind Sie ja. Ich habe die Schritte gezählt. Setzen Sie sich, es gibt keinen Stuhl. Mein Sohn hat Stühle geliebt.',o:[['Dein Sohn? Wer bist du?','wer'],...mehr()]},
    wieder:{t:'Sie sind noch da. Oder schon wieder. Das unterscheide ich nicht mehr so gut.',o:mehr()},
    wer:{t:'Thorn. Der echte. Der Junge hatte das Gesicht, ich hatte die Stimme. Er durfte unterschreiben, was ich ihm vorgelesen habe.',o:mehr()},
    pacht:{t:'Von mir. Alles, was er hatte, war gemietet. Der Turm, die Leute, sogar der Name. … Er hat nie gefragt, bis wann.',f:beweis('pacht'),o:mehr()},
    ring:{t:'Das ist mein Buchhalter. Einer musste ja darin liegen. Mein Sohn hat ihn jeden Sonntag besucht und mit ihm geredet. Ich habe ihn gelassen.',f:beweis('ring'),o:mehr()},
    tote:{t:'Reuter. Lohse. Kamp. Und … da war noch einer. Ich hatte eine Liste. Wer hat die Liste? Ich vergesse nichts. Ich vergesse nie etwas.',f:beweis('tote'),o:mehr()},
    akte:{t:'Das ist meine Schrift. Das habe ich geschrieben, als ich noch Hände hatte. Dann wusste ich es also. Von Anfang an.',f:beweis('akte'),o:mehr()},
    sohn:{t:'Er ist nicht tot. Er meldet sich nur nicht. Ich rufe ihn jeden Abend an. … Seit wann meldet er sich nicht?',f:beweis('sohn'),o:mehr()},
    ende:{t:'Es wird also dunkel. Wissen Sie, was komisch ist? Ich habe dem ganzen Tal beigebracht, davor Angst zu haben. Und selbst habe ich keine. Gute Nacht.',o:[['Gute Nacht.',null,()=>geistEnde('rede')]]}}},
   erster:{s:()=>'a',n:{
    a:{t:'Setz dich. Ich habe lange keinen gesehen, der so geht wie ich. Du hast alle Zeichen gelesen?',o:[['Wer bist du?','wer'],['Du warst immer schon da.','da']]},
    wer:{t:'Der Erste. Bevor es dich gab, hatten sie Angst vor mir. Dann haben sie mich eingefroren und gemerkt, dass die Angst bleibt. Also brauchten sie einen Neuen.',o:[['Ich habe mir das nicht ausgesucht.','wahl'],['Du warst immer schon da.','da']]},
    da:{t:'Einen Schritt voraus, ja. Ich hätte dir helfen können. Ich wollte wissen, ob du es genauso machst wie ich.',o:[['Und?','und'],['Ich habe mir das nicht ausgesucht.','wahl']]},
    wahl:{t:'Doch. Jede Nacht. Ich auch. Das ist das Einzige, was uns gehört.',o:[['Und jetzt?','und']]},
    und:{t:'Du bist schlimmer. Und gründlicher. Zwei von uns sind für ein Tal zu viel. Sag du, wie es weitergeht.',o:[['Leg dich wieder hin. Drinnen ist es ruhig.','eis'],['Geh. Such dir ein anderes Tal.','frei'],['Es gibt nur einen schwarzen Mann.','kampf']]},
    eis:{t:'Daran habe ich auch gedacht. Mach diesmal das Licht aus, wenn du gehst. Das hat mich am meisten gestört.',o:[['Schlaf gut.',null,()=>ersterEnde('eis')]]},
    frei:{t:'Ein anderes Tal. Irgendwo zählen sie abends noch keine Türen. Schade eigentlich.',o:[['(Zur Seite gehen)',null,()=>ersterEnde('frei')]]},
    kampf:{t:'Endlich sagt es mal einer.',o:[['(Den Hammer heben)',null,()=>ersterEnde('kampf')]]}}},
   w_ilse:{s:()=>'a',n:{a:{t:()=>HABE.ilseHilfe?'Sie haben mich damals aus dem Eis geholt. Das vergesse ich Ihnen nicht.':'Sie! Ich habe wieder Dienst. Nachts. Sie glauben gar nicht, wie viele Leute hier nicht schlafen können.',o:[['Wegen mir?','dir'],['Fehlt ihnen Thorn?','thorn'],['(Gehen)',null]]},
    dir:{t:'Früher wegen Ihnen. Jetzt, weil es so still ist. Ich sage ihnen immer: Wenn er käme, hätten Sie es nicht gehört.',o:[['Fehlt ihnen Thorn?','thorn'],['(Gehen)',null]]},
    thorn:{t:'Manchen schon. Unter ihm war es ruhig. Licht, Lohn, keiner bricht ein. Dass dafür neun Leute im Eis lagen, wollen sie nicht hören.',f:()=>merk('Unter ihm war es ruhig','Manche vermissen Thorn. Sie meinen das Licht.'),o:[['Geh nach Hause, Ilse.','gut']]},
    gut:{t:'Ich bin hier zu Hause. Kommen Sie her, Sie bluten ja schon wieder.',f:()=>{pl.hp=100},o:[['(Gehen)',null]]}}},
   w_behn:{s:()=>'a',n:{a:{t:'Gärtner wollte ich werden. Jetzt gieße ich Transformatoren. Das Seewerk braucht einen, der weiß, welches Kabel was tut.',o:[['Da redet eine Stimme aus den Lautsprechern.','stimme',null,()=>mission>=8],['Gibt es hier noch Kaltsalz?','salz'],['(Gehen)',null]]},
    stimme:{t:()=>HABE.geist?'Redete. Seit gestern zieht der Bunker am Turm keinen Strom mehr. Ich frage nicht.':'Der tote Thorn, ja. Von hier geht ein Kabel zum Turm. Nicht zum Turm. Daneben. Südlich, unter die Erde. Es zieht so viel wie die halbe Stadt.',f:()=>{if(!HABE.geist)geistSpur()},o:[['Gibt es hier noch Kaltsalz?','salz'],['(Gehen)',null]]},
    salz:{t:'Fässer, ja. Wenn eins aufgeht, friert alles in der Nähe fest. Auch Leute. Ich sage das nur, damit Sie Abstand halten.',f:()=>merk('Kaltsalz','Platzt ein Fass, friert alles in der Nähe fest. Auch Leute.'),o:[['(Gehen)',null]]}}}});
  geistStand()}
const geistSpur=()=>merk('Die Stimme','Das Kabel läuft zum Turm und dann daneben: südlich davon, unter die Erde.');
function geistStand(){const g=GEIST,r=PZ.find(r=>r.x0===g.x-21&&r.z0===g.z-39);g.bew.clear();g.k=0;g.n=0;if(r)pzMark(r,...g.eis,HABE.geist_warm?0:1);if(HABE.geist_warm&&V[idx(g.eis[0]+3,g.eis[1]+3,g.eis[2])]){box(...g.eis,0);markBox(...g.eis)}setz('geistkalt',HABE.geist_warm?0:1);setz('geistheiss',HABE.geist_warm?1:0);
  for(const q of[...g.rack,...g.fass])q.weg=geistZahl(q.b)<q.b.n0*.6;
  // Wer aus dem Eis kam, steht später im Tal
  for(const id of['w_ilse','w_behn','erster']){const i=foes.indexOf(NPC[id]);if(i>=0)foes.splice(i,1);delete NPC[id]}geistLeute()}
function geistLeute(){const da=(id,k,n,x,z,o)=>{if(NPC[id]||HABE['tot_kap_'+id.slice(2)]||!HABE['kapl_'+k])return;const a=NPC['kap_'+id.slice(2)],q=KAPS[k-1];if(a){const i=foes.indexOf(a);if(i>=0)foes.splice(i,1);delete NPC['kap_'+id.slice(2)]}mensch(id,n,x,HM[z*W+x]+.02,z,q.ves,q.coat,o)};
  if(Math.hypot(pl.x-KX,pl.z-KZ)>60||!running){if(mission>=5&&!cityDown||mission>=8)da('w_ilse',3,'Schwester Ilse',752,852);if(mission>=8)da('w_behn',6,'Elektriker Behn',733,886)}
  if(!NPC.erster&&!HABE.erster&&mission>=8&&spurN()>=4&&HABE.kap_7){const e=mensch('erster','KEINE AKTE',KX+.5,KY+.05,KZ+5,[.2,.2,.2],[.1,.1,.1],{fest:true,modell:'erster',yaw:Math.PI/2});e.erster=true}}
const spurN=()=>SPUREN.filter(s=>HABE['spur_'+s[0]]).length;
/* ----------------------------------------------------------- Kälte und Eis */
const geistDrin=()=>Math.abs(pl.x-GEIST.x)<19&&pl.z<GEIST.z-8&&pl.z>GEIST.z-37&&pl.y<GEIST.y+9;
function geistVentil(){if(HABE.geist_warm)return;const g=GEIST,kalt=pv('geistkalt'),heiss=pv('geistheiss'),x=g.x,y=g.y,z=g.z;
  if(!heiss){ton('zischen',kalt?x+12:x-12,y+8,z-18,{v:.5,r:kalt?.7:1.2});if(!kalt)say('Rechts wird es still. Das Eis knackt, aber es hält.',3);return}
  if(kalt){// Heiß trifft kalt: Das Rohr reißt, und mit ihm die halbe Eiswand
    ton('explosion',x,y+8,z-19,{v:1.1,ref:40,r:1.3});ton('zischen',x,y+8,z-19,{v:1.4});ruck=Math.max(ruck,.6);for(let i=0;i<40;i++)puff(x-8+R()*16,y+3+R()*6,z-18,(R()-.5)*20,R()*6,6+R()*18,3,6,2.4,[.8,.86,.9],.5);if(Math.hypot(pl.x-x,pl.z-z+17)<14){hurt(26);pl.vz+=16}
    for(let a=5;a<18;a++)for(const h of[8,9]){const i=idx(x+a,y+h,z-19);if(V[i]&&R()<.6)V[i]=0}markBox(x+5,y+8,z-19,x+18,y+9,z-19);say('Heiß trifft auf eiskalt. Das Rohr platzt, und die Eiswand gleich mit.',4)}
  else say('Das Rohr knackt, tropft, dampft. Die Eiswand gibt nach.',4);
  HABE.geist_warm=true;merke();const r=PZ.find(r=>r.x0===x-21&&r.z0===z-39),E=g.eis;if(r)pzMark(r,...E,0);
  for(let k=0;k<9;k++)spaeter(.3+k*(kalt?.05:.22),()=>{if(!HABE.geist_warm)return;box(E[0],E[4]-k,E[2],E[3],E[4]-k,E[5],0);markBox(E[0],E[4]-k,E[2],E[3],E[4]-k,E[5]);ton('eisriss',x,E[4]-k,z-20,{v:.5,r:.9+k*.05});for(let i=0;i<4;i++)debris(E[0]+R()*7,E[4]-k,z-19,(R()-.5)*8,2,6+R()*8,.3+R()*.4,EIS)});
  if(geistWach())spaeter(3,()=>funk('„Sie haben mir gerade die Heizung wieder angestellt. Das war nicht als Einladung gedacht.“',5))}
function geistKaelte(q){const g=GEIST,an=geistDrin()&&geistWach();let e=document.getElementById('kaelte');if(!an&&g.k<=0){if(e)e.style.opacity=0;return}
  let warm=HABE.geist_warm;for(const[,c]of FE)if(Math.hypot(c.x-pl.x,c.y-pl.y,c.z-pl.z)<14){warm=true;break}
  g.k=clamp(g.k+(an&&!warm?q*.022:-q*.12),0,1);if(!e){e=document.createElement('div');e.id='kaelte';e.style.cssText='position:absolute;inset:0;pointer-events:none;transition:opacity .8s;background:radial-gradient(ellipse at center,rgba(200,235,250,0) 46%,rgba(205,238,250,.35) 74%,rgba(238,250,255,.9) 100%)';document.body.insertBefore(e,document.getElementById('hud'))}e.style.opacity=g.k*.85;
  if(!an)return;if(R()<q*1.2*g.k)puff(pl.x+fwd()[0]*2,pl.eye-.6,pl.z+fwd()[2]*2,fwd()[0]*2,.5,fwd()[2]*2,.5,1.6,1.4,[.9,.96,1],.3);
  if(g.k>.35&&!warm&&pl.hp>40){pl.hp=Math.max(40,pl.hp-q*2.2);pl.hurtT=0}
  // Das Eis wächst über den Boden
  if(!warm&&g.k>.1){const x=g.x-17+R()*34|0,z=g.z-19+R()*10|0;let n=0;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(a*a+b*b<5+R()*2){const X=clamp(x+a,g.x-18,g.x+18),Zz=clamp(z+b,g.z-19,g.z-9),i=idx(X,g.y-1,Zz);if(V[i]===DUNKEL){V[i]=EIS;n++}}if(n){markBox(x-2,g.y-1,z-2,x+2,g.y-1,z+2);if(R()<.3)ton('eisriss',x,g.y,z,{v:.25,r:1.3})}}
  if(!g.gesagt.kalt){g.gesagt.kalt=1;spaeter(1.5,()=>funk('„Ihnen ist kalt? Ich habe die Heizung abgestellt. Mir macht das nichts. Mir macht gar nichts mehr etwas.“',6));spaeter(9,()=>{if(!HABE.geist_warm&&geistDrin())say('Zwei Leitungen, zwei Hebel. Ein Feuer hilft gegen die Kälte.',5)})}}
/* -------------------------------------------------------------------- Enden */
function geistEnde(wie){if(HABE.geist)return;HABE.geist=wie;merke();const g=GEIST;ton('energie_aus',g.x,g.y+5,g.z-30,{v:1.4,r:.6});RUF.angst+=wie==='rede'?14:9;for(let k=0;k<3;k++)spaeter(.6+k*.7,()=>{ton('relais',g.x-14+k*14,g.y+6,g.z-30,{v:1,r:.6})});
  for(const x of[-10,10]){const a=[g.x+x-1,g.y+14,g.z-33,g.x+x+1,g.y+14,g.z-24];for(let zz=a[2];zz<=a[5];zz++)for(let xx=a[0];xx<=a[3];xx++){const i=idx(xx,a[1],zz);if(V[i]===NEONB)V[i]=DGLASS}markBox(...a)}
  spaeter(4,()=>say(wie==='rede'?'Du hast ihn totgeredet. Den alten Thorn. Den echten.':'Die Spulen laufen aus. Dann hört man nur noch dich atmen.',6));merk('Der alte Thorn',wie==='rede'?'Er hat das Licht selbst ausgemacht. Du hast ihm nur gesagt, warum.':'Die Stimme hing an ein paar Spulen und einem Glas Salz. Jetzt nicht mehr.')}
function ersterEnde(w){const e=NPC.erster;if(w==='kampf'){HABE.erster='tot';merke();delete NPC.erster;Object.assign(e,{ziv:false,k:'bunker',fest:false,hp:460,alert:20,see:true,sus:25,cool:.8,home:{x:KX,z:KZ,r:14}});ton('energie_aus',undefined,0,0,{v:1});if(HABE.kryo){kryoLampen(false);spaeter(14,()=>kryoLampen(true))}merk('Kapsel 7','Es gibt nur einen schwarzen Mann.');RUF.angst+=12;return}
  HABE.erster=w;merke();RUF.angst+=w==='eis'?6:3;blend=1;blendC=[0,0,0];ton('energie_aus',undefined,0,0,{v:.8});const i=foes.indexOf(e);if(i>=0)foes.splice(i,1);delete NPC.erster;if(w==='eis'){const k=KAPS[6];k.t=0;ton('zischen',k.x,KY+5,k.z,{v:1});say('Kapsel 7 ist wieder zu. Diesmal liegt jemand darin.',5)}else say('Als das Licht wiederkommt, ist er weg. Die Tür war die ganze Zeit zu.',5);merk('Kapsel 7',w==='eis'?'Er hat sich wieder hingelegt. Freiwillig.':'Irgendwo in einem anderen Tal fangen sie an, die Türen zu zählen.')}
function salzPlatz(f){f.weg=true;ton('zischen',f.x,f.y,f.z,{v:1.4,ref:40});ton('eisriss',f.x,f.y,f.z,{v:1});for(let i=0;i<34;i++){const a=R()*6.28,v=6+R()*16;puff(f.x,f.y,f.z,Math.cos(a)*v,R()*7,Math.sin(a)*v,2,6,2.6,[.72,.9,.98],.4)}for(const e of foes)if(e.hp>0&&!e.fest&&Math.hypot(e.x-f.x,e.z-f.z)<17&&Math.abs(e.y-f.y)<9)e.eis=Math.max(+e.eis||0,14);if(Math.hypot(pl.x-f.x,pl.z-f.z)<11)hurt(16);
  for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++)if(a*a+b*b<30+R()*8){const x=f.x+a|0,z=f.z+b|0;for(let y=f.y-5|0;y<f.y+2;y++){const i=idx(x,y,z);if(V[i]&&!V[i+WD]&&V[i]!==FAHRW&&V[i]!==STEEL){V[i]=EIS;break}}}markBox(f.x-7,f.y-6,f.z-7,f.x+7,f.y+2,f.z+7)}
/* -------------------------------------------------------------------- Ablauf */
let geT=0;function geistStep(dt){if((geT+=dt)<.25)return;const q=geT,g=GEIST;geT=0;if(!running||KRYO.in)return;geistKaelte(q);
  if(g.lampe){const an=geistWach()||mission<8&&!HABE.geist,p=an?.75+.25*Math.sin(performance.now()*.002):0;g.lampe[4]=.18*p;g.lampe[5]=.5*p;g.lampe[6]=.75*p}
  for(const f of g.fass)if(!f.weg&&geistZahl(f.b)<f.b.n0*.8)salzPlatz(f);
  if(Math.abs(pl.x-g.x)<60&&Math.abs(pl.z-g.z)<60&&!HABE.geist){let n=0;for(const r of g.rack){if(!r.weg&&geistZahl(r.b)<r.b.n0*.6){r.weg=true;for(let i=0;i<12;i++)puff(r.x,r.y,r.z,(R()-.5)*24,R()*14,(R()-.5)*24,.4,0,.4,[.6,.8,1],1);ton('energie_aus',r.x,r.y,r.z,{v:.7,r:1-g.n*.12});if(geistWach())funk(GEIST_RACK[Math.min(3,g.n)],5);g.n++}if(r.weg)n++}
    if(geistZahl(g.kern)<g.kern.n0*.62||n===4){if(mission<8){}else geistEnde('bruch')}}
  // Feuer taut die Wand auch. Ist die Tür frei, gilt das als offen
  if(!HABE.geist_warm&&geistDrin()&&mission>=8){const E=g.eis;let n=0;for(let y=E[1];y<=E[4];y++)for(let x=E[0];x<=E[3];x++)if(V[idx(x,y,E[2])]||V[idx(x,y,E[5])])n++;if(n<22){HABE.geist_warm=true;merke();const r=PZ.find(r=>r.x0===g.x-21&&r.z0===g.z-39);if(r)pzMark(r,...E,0);say('Das Feuer hat ein Loch ins Eis gefressen. Es reicht für dich.',4)}}
  if((g.st+=q)<1)return;const s=g.st;g.st=0;
  for(const id of['ilse','behn','leser'])for(const p of['kap_','w_']){const e=NPC[p+id];if(e&&e.hp<=0&&!HABE['tot_kap_'+id]){HABE['tot_kap_'+id]=true;merke()}}
  geistLeute();
  for(const p of SPUR)if(!HABE['spur_'+p.id]&&!p.s.weg&&Math.hypot(p.x-pl.x,p.z-pl.z)<13&&Math.abs(p.y-pl.y-5)<9&&(p.x-pl.x)*p.n[0]+(p.z-pl.z)*p.n[2]<0&&(p.id!=='halle'||HABE.kap_7)&&!ray(pl.x,pl.eye,pl.z,...(l=>[(p.x-pl.x)/l,(p.y-pl.eye)/l,(p.z-pl.z)/l,l-1.5])(Math.hypot(p.x-pl.x,p.y-pl.eye,p.z-pl.z)))){HABE['spur_'+p.id]=true;merke();const n=spurN();merk('Zeichen '+n,'„'+p.t.replace(/\n/g,' ')+'“');if(sayT<=0)say(n===1?'Kreide. Eine Hand mit einem kurzen Finger. Jemand war vor dir hier.':n===4?'Vier Zeichen. Wer so schreibt, will gefunden werden. Vielleicht dort, wo er aufgewacht ist.':'Wieder die Hand. Wieder war er zuerst da.',5)}
  if(HABE.kapl_8&&mission>=8&&!HABE.pin_geist&&!HABE.geist){pinFund('geist',true);merk('Der Ring','Innen graviert: 3. April. Vier Ziffern, wenn man es richtig schreibt.')}
  if(!geistWach()||(g.t-=s)>0||SPR.jetzt||SPR.plausch||funkT>0||sayT>0||DLG||KAM.an)return;if(geistDrin()){g.t=20;return}g.t=g.nr<GEIST_FUNK.length?80+R()*50:160+R()*80;const i=g.nr++%GEIST_FUNK.length;
  // Aus dem nächsten Lautsprecher, sonst aus dem Funkgerät
  let b=null,d=120;for(const e of EITEL.l)if(e.art==='laut'&&!e.weg){const l=Math.hypot(e.x-pl.x,e.z-pl.z);if(l<d){d=l;b=e}}ton('gong',b?b.x:undefined,b?b.y:0,b?b.z:0,{v:.5,r:.7,ref:70});spaeter(1,()=>funk(GEIST_FUNK[i],6));
  if(!i)spaeter(9,()=>{say('Das ist Thorn. Thorn ist weg. Also wer redet da?',5);merk('Die Stimme','Thorn redet wieder. Lautsprecher haben Kabel, und Kabel führen irgendwohin. Zuletzt liefen alle zum Turm.')});else if(i===2)spaeter(9,geistSpurSag);
  if(HABE.kapl_9&&!HABE.tot_kap_leser&&i===1&&!g.gesagt.leser){g.gesagt.leser=1;spaeter(24,()=>{if(!DLG)funk('„Hier liest der Vorleser. Heute: Der Mann, der zweimal aufwachte. Das Ende habe ich umgeschrieben. Er gewinnt.“',8)})}}
function geistSpurSag(){if(BUCH['Bunker 4'])return;say('Neben dem Turm brummt etwas unter der Erde. Südlich vom Tor.',5);merk('Bunker 4','Südlich vom Turm steht noch ein Betonhaus. Kein Schild, aber warmer Strom.')}
