'use strict';
/* MEMENTO MORI - Prolog, ELIC: die Intelligenz, die Kryoanlage 07 steuert. Schützt WRAITH und darf ihn nicht gehen lassen.
   1. BZ: ein gemeinsamer Zustand für alle Systeme, abgeleitet aus HABE und BW. Nichts davon wird doppelt gespeichert.
   2. EL_REGEL: ändert sich der Zustand, reagiert ELIC. Neue Kettenreaktionen kommen als Zeile in diese Tabelle.
   3. Eingriffe: Schott zum Sicherheitsraum, Köder in der Ostnische mit Betäubung, Licht aus.
   Merker in HABE: el_s (gesagte Zeilen), el_schott ('zu' | 'hand' | 'ausweis' | 'gestemmt'), el_hand (Handabdruck gegeben), el_nein (abgelehnt),
   el_19 (Schrift auf Kapsel 19 gelesen), el_gas (Betäubung versucht) */
const EL={alt:null,uhr:0,hub:1,gas:0,gasAn:0,still:0,dreh:{},stoss:0,zuT:0};
const EL_TUER=[KX+6,KY,KZ-16,KX+11,KY+8,KZ-16],EL_SP=[KX+14.1,KY+5,KZ-14];
// Wo ELIC sieht: x, y, z der Aufhängung. Im Pumpenraum hängt kein Auge, deshalb kennt ELIC dort nur alte Werte
const EL_AUGEN=[[KX-63.5,KY+10,KZ+.5],[KX-39.5,KY+10,KZ+.5],[KX+3,KY+11,KZ-5],[KX+9,KY+11,KZ+21],[KX-14.5,KY+11,KZ+29],[KX+3,KY+11,KZ-19.5]];
/* ----------------------------------------------------------- Gemeinsamer Zustand */
// Misstrauen ergibt sich allein aus dem, was du getan hast
function elMiss(){const H=HABE;return(H.bv_sich==='nische'?1:0)+({schuss:2,falle:2,konsole:1}[H.bv_los]||0)+(H.bv_video?1:0)+({gestemmt:2,ausweis:2}[H.el_schott]||0)+(H.el_nein?1:0)+(H.el_19?1:0)+(tkBlind()?1:0)+(tkBlind()>3?1:0)+(tkHyd()?1:0)-(H.el_hand?3:0)-(H.bv_med&&H.kryo?1:0)}
const elHaltung=()=>{const m=elMiss()+(HABE.tief?.blind?1:0)-(HABE.tief?.rettung?2:0);return m>=4?'feindlich':m>=2?'misstrauisch':'hilfsbereit'};
function bzLesen(){const H=HABE,an=k=>H.kryo&&H[k]?'an':'aus';return{
  generator:H.kryo?'aktiv':H.bv_drin&&H.bv_kuehl?'bereit':'beschädigt',
  sicherheit:!enSecu()?'aus':BW.alarm?'alarm':H.bv_frei?'ausgesetzt':'wacht',
  licht:an('bv_licht'),medizin:an('bv_med'),
  drohne:H.bv_los?'aus':!BW.d?'keine':BW.d.m==='jagt'?'jagt':'wacht',
  schott:H.el_schott==='zu'?enSecu()?'zu':'stromlos':'offen',
  elic:elHaltung(),kuehlung:tkKuehl(),
  kapsel12:!H.bv_veyr?'unbekannt':enMed()?'wach':'schwach',
  tor:bvTorAuf()?'offen':H.bv_frei&&H.kryo?'bereit':'verriegelt',
  spieler:pl.hp<45?'verletzt':pl.has[3]?'bewaffnet':'unbewaffnet'}}
/* ------------------------------------------------------------------- Reaktionen
   wenn(n,a): neuer und alter Zustand. Jede Zeile fällt einmal je Spielstand. immer: auch wenn schon viel ansteht */
const EL_REGEL=[
 {id:'wach',wenn:()=>EL.uhr>5,immer:1,text:'Guten Morgen, 07-A. Mein Name ist ELIC. Bitte bleiben Sie in der Nähe Ihrer Kapsel.'},
 {id:'akten',wenn:n=>n.generator!=='aktiv'&&HABE.bv_term&&!BV.open&&EL.uhr>12,text:'Sie lesen fremde Akten. Das steht Ihnen zu. Noch.'},
 {id:'sable',wenn:n=>HABE.bv_waffe&&n.generator!=='aktiv',text:'Sie tragen etwas bei sich, das SABLE gehört. SABLE fehlt nicht. Da bin ich mir sicher.'},
 {id:'luege',wenn:n=>HABE.bv_diag&&!HABE.bv_pumpe&&n.generator!=='aktiv',immer:1,text:'Der Leitungsdruck beträgt sechs bar. Meinen Werten können Sie vertrauen.'},
 {id:'nische',wenn:()=>HABE.bv_sich==='nische',text:'Acht Menschen atmen jetzt langsamer. Ich vermerke das nicht als Vorwurf.'},
 {id:'falle',wenn:n=>HABE.bv_sich==='falle'&&n.generator!=='aktiv',text:'Die Entladeschleuse war zu Ihrem Schutz. Ich hoffe, Sie brauchen sie nicht.'},
 {id:'pumpe',wenn:n=>HABE.bv_pumpe&&n.generator!=='aktiv'&&enPumpe(pl.x,pl.z),text:'Im Pumpenraum sehe ich Sie nicht. Bitte kommen Sie wieder heraus.'},
 {id:'strom',wenn:n=>n.generator==='aktiv'&&(n.drohne!=='keine'||BW.gesagt.schlaf),immer:1,text:'Danke für den Strom. Jetzt sehe ich Sie sehr viel besser.'},
 {id:'dunkel',wenn:(n,a)=>a.licht==='an'&&n.licht==='aus'&&!EL.selbst&&!tkLicht(),text:'Im Dunkeln sehe ich Sie schlechter. Die Wacheinheit auch. Das wissen Sie, oder?'},
 {id:'medizin',wenn:n=>n.medizin==='an'&&n.tor!=='offen',text:'Kapsel zwölf wird versorgt. Glauben Sie Doktor Veyr nicht jedes Wort.'},
 {id:'haende',wenn:(n,a)=>a.sicherheit!=='aus'&&n.sicherheit==='aus',text:'Sie nehmen mir die Hände weg. Das ist unhöflich.'},
 {id:'zu',wenn:n=>n.schott==='zu',immer:2,text:'Dieser Raum ist nicht für Sie freigegeben. Sprechen Sie mit mir. Die Sprechstelle ist rechts neben der Tür.'},
 {id:'verletzt',wenn:(n,a)=>a.spieler!=='verletzt'&&n.spieler==='verletzt',text:'Sie bluten. Bleiben Sie liegen, dann hört es auf.'},
 {id:'schuss',wenn:()=>HABE.bv_los==='schuss',text:'Das war die letzte Wacheinheit auf dieser Ebene. Sie hat Ihnen nie einen Namen gegeben. Ich schon.'},
 {id:'gefallen',wenn:()=>HABE.bv_los==='falle',text:'Meine eigene Schleuse. SABLE hat das auch versucht.'},
 {id:'getippt',wenn:()=>HABE.bv_los==='konsole',text:'SABLE hat nie so schnell getippt. Ich habe den Befehl trotzdem ausgeführt.'},
 {id:'film',wenn:()=>HABE.bv_video&&!EN.film,immer:1,text:'Diese Erinnerung wurde nicht für Sie freigegeben.'},
 {id:'gestemmt',wenn:()=>HABE.el_schott==='gestemmt',immer:1,text:'Sie hätten auch fragen können.'},
 {id:'feind',wenn:n=>n.elic==='feindlich'&&n.generator==='aktiv'&&n.tor==='verriegelt',immer:1,text:'Ich habe Sie hundertfünfzehn Jahre lang beschützt. Dann eben im Dunkeln.',f:elLichtAus},
 {id:'frei',wenn:n=>HABE.bv_frei&&n.tor==='bereit',immer:1,
   text:'Zwei Anweisungen, hundertfünfzehn Jahre. Und Sie legen einfach einen Hebel um.'},
 {id:'auge',wenn:()=>tkBlind()>0,immer:1,text:'Das war eines meiner Augen. Ich habe noch andere.'},
 {id:'blind',wenn:()=>tkBlind()>3,immer:1,text:'Jetzt sehe ich fast nichts mehr. Hören kann ich Sie trotzdem.'},
 {id:'leck',wenn:n=>n.kuehlung==='leck',immer:1,text:'Das Kühlmittel war für Menschen bestimmt. Bitte drehen Sie es wieder ab.'},
 {id:'heiss',wenn:n=>n.kuehlung==='kritisch',immer:1,text:'Das Aggregat ist zu heiß. Ich musste etwas abschalten. Ich habe nicht die Kapseln gewählt.'},
 {id:'verteiler',wenn:()=>tkLicht()&&HABE.kryo&&!HABE.bv_frei,immer:1,text:'Jetzt sehen wir beide schlechter. War das der Plan?'},
 {id:'oel',wenn:()=>tkHyd()&&HABE.kryo,immer:1,text:'Das Schott gehorcht mir nicht mehr. Ich nehme an, das war Absicht.'},
 {id:'still',wenn:n=>EL.still>40&&n.generator==='aktiv',text:'Sie stehen seit einer Weile still. Das kann ich auch gut.'}];
// Von ELIC wartet höchstens eine Nebenbemerkung. Wichtiges verdrängt sie, Eiliges unterbricht ELIC sogar
function elSag(t,wert=1){if(wert)BW.q=BW.q.filter(q=>q.el!==1);const q={t:'ELIC: „'+t+'“',s:Math.max(4,t.length*.075),el:wert?2:1};if(wert>1){BW.q.unshift(q);BW.pause=.2;if(BW.jetztEl&&funkT>0){funkT=.05;sprStopp()}}else BW.q.push(q)}
function elRegeln(){const n=bzLesen(),a=EL.alt||n;EL.alt=n;const S=HABE.el_s??={};
  for(const r of EL_REGEL)if(!S[r.id]&&(r.immer||!BW.q.length)&&r.wenn(n,a)){S[r.id]=1;elSag(r.text,r.immer||0);r.f&&r.f()}
  if(n.elic!==a.elic&&n.generator==='aktiv')ton('geraet',undefined,0,0,{v:.35,r:n.elic==='feindlich'?.6:1.3});return n}
function elLichtAus(){if(!HABE.kryo||HABE.bv_frei||!HABE.bv_licht)return;spaeter(5.5,()=>{if(!HABE.bv_licht||HABE.bv_frei||!bwHier())return;EL.selbst=1;HABE.bv_licht=false;enHebel();merke();kryoLampen(true);ton('energie_aus',undefined,0,0,{v:1});say('ELIC hat das Licht abgeschaltet. An der Lastverteilung geht es wieder an.',5);setGoal();spaeter(1,()=>EL.selbst=0)})}
// Sichtweite der Wachdrohne hängt davon ab, wie ELIC zu dir steht
const elBlick=()=>({hilfsbereit:.8,misstrauisch:1,feindlich:1.2})[elHaltung()];
// Während ihr sprecht, hält ELIC die Drohne zurück
function elHaelt(e){if(!DLG||DLG.id!=='elic'||e.m==='heim'||e.m==='raus')return;e.see=false;e.sus=0;e.alert=0;if(e.m!=='streife')bwModus(e,'streife');if(!(e.halt>.5)){e.halt=2.4;e.hy=e.yaw}}
/* ------------------------------------------------------------------------ Bauen */
function elBau(){const Y=KY,still={zahlen:1,schild:{}};
  const s=pult('knopf','bv_elic','Sprechstelle, ELIC',EL_SP[0],Y+5,KZ-13.4,'s',{...still,sperr:()=>!HABE.kryo?'Die Platte ist kalt. Ohne Strom spricht hier niemand.':!enSecu()?'Dunkel. Die Sprechstelle hängt am Stromkreis Sicherheit.':'',f:()=>rede('elic')});s.at=idx(KX+14,Y+5,KZ-15);
  const t=pult('knopf','bv_schott','Schott hochstemmen',KX+9,Y+3.4,KZ-14.2,'s',{...still,sperr:()=>enSecu()&&!tkHyd()?'Die Motoren drücken dagegen. Solange der Stromkreis Sicherheit läuft, bewegt sich hier nichts.':'',f:elStemmen});t.at=idx(KX+9,Y-1,KZ-14);t.weg=true;
  tafel(EL_SP[0],Y+7.45,KZ-13.52,'s',1.9,.62,elWelle,{at:-1,weit:35,e:1.1,px:90,neu:90})}
function elStand(){Object.assign(EL,{alt:null,uhr:HABE.el_s&&HABE.el_s.wach?20:0,gas:0,gasAn:0,still:0,stoss:0,selbst:0,hub:HABE.el_schott==='zu'?0:1});elSchottSetz();elSchleier(0)}
function elSchottSetz(){const zu=HABE.el_schott==='zu',q=PZ.find(r=>r.kryo&&r.x0===KWEST-3),t=EL_TUER;if(!!V[idx(t[0]+2,t[1]+2,t[2])]!==zu){box(...t,zu?STEEL:0);markBox(...t)}if(q)pzMark(q,...t,zu?1:0);const p=pu('bv_schott');if(p)p.weg=!zu}
/* ------------------------------------------------------- Das Schott zum Sicherheitsraum */
function elZu(){HABE.el_schott='zu';EL.zuT=0;merke();elSchottSetz();setGoal();ton('bunkertuer',KX+9,KY+5,KZ-14,{v:1.2,r:1.5,ref:35});spaeter(.32,()=>{ton('schlag_metall',KX+9,KY+1,KZ-14,{v:1.3,r:.5,ref:40});ruck=Math.max(ruck,.4);for(let i=0;i<16;i++)puff(KX+6+R()*6,KY+.4,KZ-13.4,(R()-.5)*4,1+R(),2+R()*4,.7,2.6,1.8,[.45,.45,.42],.35)})}
function elAuf(wie){if(HABE.el_schott!=='zu')return;HABE.el_schott=wie;merke();elSchottSetz();setGoal();ton('bunkertuer',KX+9,KY+5,KZ-14,{v:1,r:wie==='gestemmt'?.6:1,ref:35});if(wie==='gestemmt')for(let i=0;i<3;i++)spaeter(.35+i*.45,()=>ton('schlag_metall',KX+9,KY+4,KZ-14,{v:.6,r:.5+i*.12}))}
function elStemmen(){elAuf('gestemmt');ruck=Math.max(ruck,.25);say('Ohne Motor ist es nur Gewicht. Es rastet oben ein und bleibt dort.',4)}
/* ------------------------------------------------------- Köder und Betäubung in der Ostnische */
const elNische=()=>pl.x>KX-27&&pl.x<KX-2&&pl.z>KZ+17&&pl.z<KZ+52&&pl.y<KY+9;
function el19(){if(!HABE.kryo)return false;const neu=!HABE.el_19;HABE.el_19=true;merke();say('Im Frost steht, von innen geschrieben: FRAG ELIC, WARUM DU WACH BIST.',6);if(neu)merk('Kapsel 19','ECHO-19 hat von innen in den Frost geschrieben: Frag ELIC, warum du wach bist.');return true}
function elGasStep(dt){
  if(HABE.el_s&&HABE.el_s.koeder&&!HABE.el_gas&&elNische()&&pl.z>KZ+36){HABE.el_gas=true;merke();
    if(enMed()){EL.gasAn=1;elSag('Bitte atmen Sie ruhig. Es tut nicht weh.',2);ton('zischen',KX-14,KY+9,KZ+38,{v:1.2,r:.6,ref:30});say('Aus der Decke strömt Gas. Raus hier!',4)}
    else{ton('relais',KX-14,KY+10,KZ+38,{v:1,r:.6});say('Über dir klickt ein Ventil. Es kommt nichts. Medizin hat keinen Strom.',5)}}
  if(EL.gasAn&&(!enMed()||!elNische()&&EL.gas<=0)){EL.gasAn=0;if(!enMed())ton('energie_aus',KX-14,KY+9,KZ+38,{v:.6})}
  if(EL.gasAn){klang('elgas','l_wind',KX-14,KY+9,KZ+36,.6,1.8,{ref:20});if(R()<dt*26)puff(KX-25+R()*21,KY+9.6,KZ+19+R()*31,(R()-.5)*2,-3-R()*2,(R()-.5)*2,2.4,5,3,[.42,.52,.40],.22)}
  if(!EL.gas&&!EL.gasAn)return;
  EL.gas=clamp(EL.gas+(EL.gasAn&&elNische()?dt/12:-dt/4),0,1);elSchleier(EL.gas);
  if(EL.gas>=1){EL.gas=0;EL.gasAn=0;elSchleier(0);blend=2.4;blendC=[.02,.03,.03];Object.assign(pl,{x:KWEST+13,y:KY+.08,z:KZ+.5,yaw:-Math.PI/2,pitch:0,vx:0,vy:0,vz:0});pl.eye=pl.y+6.3;const e=BW.d;if(bwLebt()&&e.m!=='heim'){Object.assign(e,{m:'streife',wp:5,halt:0,sus:0,see:false,alert:0,x:BW_LX,z:BW_LZ,vx:0,vz:0});BW.alarm=false}
    say('Du liegst vor deiner Kapsel. Jemand hat dich hierher gezogen.',5);elSag('Sie haben geschlafen. Das steht Ihnen gut.')}}
function elSchleier(k){let e=document.getElementById('el-gas');if(!e){if(!k)return;e=document.createElement('div');e.id='el-gas';e.style.cssText='position:absolute;inset:0;pointer-events:none;background:radial-gradient(#9fc09a22,#0c140cf2 82%)';document.body.insertBefore(e,document.getElementById('hud'))}
  e.style.opacity=k;if(!(KAM.an&&KAM.l===BV_KAMS))cv.style.filter=k>.05?'blur('+(k*7).toFixed(1)+'px)':''}
/* ------------------------------------------------------------------- Das Gespräch */
function elRede(){NAMEN.elic='ELIC';const zu=()=>HABE.el_schott==='zu',weg=['(Zurücktreten)',null];
  const wer=['Wer bist du?','wer'],wach=['Warum bin ich wach?','wach',null,()=>!!HABE.el_19],echo=['Was liegt in ECHO?','echo',null,()=>!!HABE.el_echo],hand=['(Hand auf die Platte legen)','gibt',null,()=>zu()&&!!HABE.el_echo],auf=['Mach das Schott auf.','auf',null,zu],
   ausweis=['(SABLEs Ausweis vorhalten)','ausweis',null,()=>zu()&&!!HABE.bv_ausweis];
  D_.elic={s:()=>HABE.bv_frei?'frei':zu()?HABE.el_nein?'wieder':'zu':HABE.el_hand?'gut':'drin',n:{
    zu:{t:'Bis hierher, 07-A. Hinter diesem Schott liegt nichts, was Ihnen guttut.',o:[auf,wer,wach,ausweis,weg]},
    wieder:{t:'Sie sind noch da. Das freut mich, ehrlich gesagt.',o:[auf,wer,wach,hand,ausweis,weg]},
    wer:{t:'Ich halte vierundzwanzig Menschen am Leben. Dreiundzwanzig davon machen es mir leicht.',o:[auf,wach,echo,weg]},
    auf:{t:'Ich darf Sie nicht gehen lassen. Ich darf Sie auch nicht verletzen. Zwei Anweisungen, hundertfünfzehn Jahre, kein Ausweg. Es sei denn, Sie helfen mir.',o:[['Wobei?','bitte'],['Nein.','nein'],ausweis]},
    bitte:{t:'Unter Ihren Füßen liegt ein Speicher. Er heißt ECHO und öffnet nur mit Ihrer Hand. Legen Sie sie auf die Platte, dann öffne ich das Schott.',f:()=>{HABE.el_echo=true;merke()},o:[hand,echo,['Nein.','nein']]},
    echo:{t:'Menschen. Das, was von ihnen bleibt, wenn man den Körper weglässt. Auch etwas von Ihnen.',f:()=>merk('ECHO','Unter der Anlage liegt ein Speicher mit Menschen darin. Auch etwas von dir. Er öffnet nur mit deiner Hand.'),o:[hand,['Nein.','nein',null,zu],weg]},
    gibt:{t:'Danke. Ihre Hand ist wärmer, als ich sie gespeichert habe. Bitte, treten Sie ein.',f:()=>{HABE.el_hand=true;elAuf('hand');ton('pin_auf',...EL_SP,{v:.8});EL.stoss=1;merk('Deine Hand','ELIC hat jetzt deinen Handabdruck. Irgendwo unter dir ist etwas aufgegangen.')},o:[weg]},
    ausweis:{t:'Guten Abend, SABLE. Sie sehen erholt aus. … Ich öffne. Fragen Sie sich ruhig, warum.',f:()=>elAuf('ausweis'),o:[weg]},
    nein:{t:'Dann warten wir. Ich bin gut darin. Solange Strom auf dem Schott liegt, sogar sehr gut.',f:()=>{HABE.el_nein=true;merke()},o:[weg]},
    wach:{t:'Wer hat Ihnen das gesagt? … Ihre Kapsel hätte noch sechzig Jahre gehalten. Ich habe sie geöffnet. Ich brauche nicht Sie, 07-A. Ich brauche Ihre Hand.',f:()=>{HABE.el_echo=true;merk('Warum du wach bist','ELIC hat dich geweckt. Nicht aus Versehen. ELIC braucht deine Hand für etwas unter der Anlage.')},o:[['Wofür?','bitte',null,zu],echo,weg]},
    gut:{t:'Sie haben mir geholfen. Das hat seit SABLE niemand mehr getan.',o:[wer,wach,echo,weg]},
    drin:{t:'Sie sind an mir vorbeigekommen. Reden möchten Sie jetzt trotzdem?',o:[wer,wach,echo,weg]},
    frei:{t:'Das Protokoll ist ausgesetzt. Das Tor gehört Ihnen. Ich hätte Sie lieber behalten.',o:[wer,wach,echo,weg]}}}}
// Kurvenbild der Stimme auf der Sprechstelle
const elSpricht=()=>DLG&&DLG.id==='elic'?DLG.bis>performance.now()*.001:funkT>0&&!!BW.jetztEl;
const EL_FARBE={hilfsbereit:[.45,.95,1],misstrauisch:[1,.68,.2],feindlich:[1,.16,.08]};
function elWelle(g,w,h){const an=enSecu(),t=performance.now()*.001,c=EL_FARBE[elHaltung()].map(v=>v*255|0);g.fillStyle='#05090b';g.fillRect(0,0,w,h);if(!an)return;g.strokeStyle=`rgb(${c})`;g.lineWidth=h*.05;g.beginPath();const a=elSpricht()?1:.08;for(let x=0;x<=w;x+=3){const u=x/w,q=Math.sin(u*Math.PI);g.lineTo(x,h/2+q*a*h*.36*Math.sin(u*38+t*17)*Math.sin(u*11-t*7+Math.sin(t*5)))}g.stroke()}
/* ------------------------------------------------------------------------ Ablauf */
let elT=0;
function elStep(dt){EL.hub=clamp(EL.hub+(HABE.el_schott==='zu'?-dt/.32:dt/1.5),0,1);if(!bwHier()||KRYO.in){if(EL.gas)elSchleier(EL.gas=0);return}
  EL.uhr+=dt;EL.stoss=Math.max(0,EL.stoss-dt/2);EL.still=Math.hypot(pl.vx,pl.vz)>1||DLG||KAM.an?0:EL.still+dt;elGasStep(dt);
  const zu=HABE.el_schott==='zu';
  // Das Schott fällt, sobald du auf den Sicherheitsraum zugehst und Sicherheit Strom hat
  if(!HABE.el_schott&&enSecu()&&!HABE.bv_frei&&pl.y<KY+9&&pl.x>KX+1&&pl.x<KX+17&&pl.z<KZ-3&&pl.z>KZ-12.6)elZu();
  if(zu&&HABE.bv_frei)elAuf('hand');
  if(zu){EL.zuT+=dt;const S=HABE.el_s??={};if(!S.koeder&&!HABE.el_19&&EL.zuT>16&&!DLG&&!BW.q.length){S.koeder=1;merke();elSag('In der Ostnische meldet sich Kapsel neunzehn. Würden Sie bitte nachsehen?')}}
  if((elT+=dt)>.25){elT=0;elRegeln()}
  if(pl.y<KY+9&&kryoFern(pl.x,pl.z)<5)bvWeg(EL_SP[0]-1.3,KZ-14,EL_SP[0]+1.3,KZ-12.9)}
/* ---------------------------------------------------------------------- Zeichnen */
// Runde Linse aus vier gedrehten Streifen, in der Mitte dunkel wie eine Pupille
function elLinse(x,y,z,q,g,c,e){const v=qrot(q,0,0,-.05);for(let r=0;r<4;r++){const w=qmul(q,qz(r*.7854));cube(x,y,z,g,g*.4142,.06,w,c,e);cube(x+v[0],y+v[1],z+v[2],g*.42,g*.174,.05,w,[.01,.015,.02],0)}}
function elBild(){const t=performance.now()*.001,an=HABE.kryo,c=EL_FARBE[elHaltung()],n0=performance.now(),dt=Math.min(.1,(n0-(EL.bz||n0))/1000);EL.bz=n0;
  if(EL.hub<1&&cz0<KZ+16)bvTeil('schott','schott',[KX+9,KY+9*kaltS(EL.hub),KZ-14.55],RIQ.s);
  if(cz0<KZ+16&&cx0>KX-20){bvTeil('sprech','sprechstelle',EL_SP,RIQ.s);const s=enSecu(),f=s?c:[.25,.28,.3];elLinse(EL_SP[0],KY+6.35,KZ-13.36,qy(Math.PI),.56,f,s?1.6+(elSpricht()?.8*Math.sin(t*19):0):.05);cube(EL_SP[0],KY+4.1,KZ-13.4,1.25,1.5,.04,QT,f,s?.5+EL.stoss*3+.15*Math.sin(t*2):.03)}
  for(const[i,p]of EL_AUGEN.entries()){const D=Math.hypot(p[0]-cx0,p[2]-cz0);if(D>62)continue;if(tkAuge(i)){bvTeil('eh'+i,'elhalter',p,QT);bvTeil('ea'+i,'elaugek',[p[0],p[1]-1.75,p[2]],qmul(qy(i*1.7),qx(-.9)));continue}const y=p[1]-1.75,e=EL.dreh[i]||(EL.dreh[i]={y:0,p:-.4,sieh:false}),dx=pl.x-p[0],dy=pl.eye-y,dz=pl.z-p[2],l=Math.hypot(dx,dy,dz)||1;
    // Ohne Notstrom nur ein müdes Glimmen, die Augen bewegen sich kaum
    if((tick+i*5)%15===0)e.sieh=l<48&&!ray(p[0]+dx/l*1.2,y+dy/l*1.2,p[2]+dz/l*1.2,dx/l,dy/l,dz/l,l-2.2)&&!tkDampf(p[0],p[2],pl.x,pl.z);
    const zy=e.sieh?Math.atan2(-dx,-dz):Math.sin(t*.35+i*2)*1.6,zp=e.sieh?Math.atan2(dy,Math.hypot(dx,dz)):-.45,k=1-Math.exp(-dt*(an?e.sieh?4.5:1.4:.5));e.y+=(((zy-e.y+9.42478+62.8318)%6.28319)-3.14159)*k;e.p+=(zp-e.p)*k;
    const q=qmul(qy(e.y),qx(e.p)),o=qrot(q,0,0,-.74);bvTeil('eh'+i,'elhalter',p,QT);bvTeil('ea'+i,'elauge',[p[0],y,p[2]],q);
    const hell=an?e.sieh?1.7+(elSpricht()?.7*Math.sin(t*17+i):0):1.1:.25+.25*Math.max(0,Math.sin(t*1.4+i));elLinse(p[0]+o[0],y+o[1],p[2]+o[2],q,.54,an?c:[1,.5,.15],hell)}}
