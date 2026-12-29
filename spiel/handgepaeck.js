'use strict';
/* „Handgepäck“: Thorns Kurier fliegt die Akten Hollenbach aus. Darin liegt das einzige Foto vom schwarzen Mann.
   An Bord kommt man mit Bordkarte, in Uniform oder versteckt im Frachtraum. Oben wird entschieden: den Piloten umdrehen lassen,
   selbst fliegen oder die Maschine herunterholen. Keine Uhr, die Runde dauert so lange wie nötig.
   Dazu gehören die Treibstoffhähne und das flackernde Kabinenlicht */
const HG={weg:'',ruhe:false,oben:false,sturz:false,k:null,c:null,still:0,zu:false,flack:0,da:false};
const hgOrt=(a,b,c)=>gfPunkt(GF.an?gfLuft():FLO,a,b,c),hgFertig=()=>!!HABE.handg,hgLebt=e=>!!e&&e.hp>0&&foes.includes(e);
const hgWachen=()=>foes.filter(e=>e.hg&&e.hp>0&&!e.auf&&!(e.flieht>0)&&gfBord(e));
// Bordkarte oder Kapitänswort: Niemand schaut zweimal hin, bis du anfängst
const hgRuhig=e=>HG.ruhe&&e.k==='flug'&&!(e.alert>0);
function hgLaut(){if(!HG.ruhe)return;HG.ruhe=false;for(const e of foes)if(e.hg&&e.hp>0){e.alert=9;e.lk=[pl.x,pl.y,pl.z]}if(GF.an&&GF.drin)funk('„Der mit der Bordkarte! ER sitzt auf Platz vierzehn!“',3)}
/* ------------------------------------------------------- Treibstoffhähne und Licht */
function hgHahn(i,v){const t=FLO.tw[i];if(!t)return;t.hahn=!v;t.hz=0;ton('relais',undefined,0,0,{v:.9,r:.6});if(t.hahn){t.soll=0;setz(i?'schubR':'schubL',0);say(t.tot||t.ab?'Hahn zu. Da kommt nichts mehr nach.':t.name+' bekommt keinen Treibstoff mehr. Es läuft aus.',3);if(t.feuer||LECK.some(l=>l.s===i))merk('Feuer ohne Treibstoff','Hahn zu, und die Flamme hat nichts mehr zu tun.')}else say('Hahn offen. Schub geben, dann läuft es wieder an.',3)}
function hgLicht(v){const k=pu('kabine');if(!k)return;const l=FLO.licht;k.f(v);FLO.licht=l}
function hgFlackern(n){if(HG.flack>0||!FLO||!GF.an||!FLS.strom)return;const k=pu('kabine');if(!k||!k.v)return;HG.flack=n*2;let t=0;for(let i=0;i<n*2;i++){t+=.07+R()*(i%2?.3:.12);spaeter(t,()=>{HG.flack--;const an=HG.flack%2===0;if(FLS.strom&&k.v&&GF.an){hgLicht(an?1:0);if(!an)ton('relais',k.x,k.y,k.z,{v:.35,r:1.6})}})}}
function hgTriebwerke(dt){let laeuft=0,aus=0;for(const t of FLO.tw){if(!t)continue;if(t.tot||t.ab||t.n<.08)aus++;else laeuft++;
    if(t.hahn){t.soll=0;for(let i=LECK.length-1;i>=0;i--)if(LECK[i].s===t.i)LECK.splice(i,1);if(t.feuer&&(t.hz=(t.hz||0)+dt)>2.5){t.feuer=0;t.hp=Math.max(t.hp,.2);say('Das Feuer geht aus. Es hat nichts mehr zu trinken.',3)}}}
  if(!GF.an||GF.boden||GF.phase){HG.aus=aus;return}if(HG.aus!==undefined&&aus>HG.aus&&laeuft)hgFlackern(4);else if(aus===1&&laeuft&&R()<dt*.07)hgFlackern(1+(R()*2|0));HG.aus=aus}
/* ------------------------------------------------------- Aufbau */
function hgBau(){if(!FLO)return;const P=(a,b,c)=>[FLO.x+a,FLO.y+b,FLO.z+c];
  for(const[i,id,n,a]of[[0,'hahnL','links',80.4],[1,'hahnR','rechts',92.6]])pult('hebel',id,'Treibstoffhahn '+n,...P(a,23,27.98),'n',{v:1,c:[.95,.75,.1],txt:v=>v?'offen':'zu',f:v=>hgHahn(i,v)});
  pult('knopf','hgplatz','Hinsetzen und anschnallen',...P(81,23,29.02),'s',{c:[.3,.8,.4],kurz:'Platz 14',sperr:()=>hgSperr(),f:()=>hgStart(HG.weg||(HABE.hgkarte?'karte':'selbst'))});
  pult('knopf','hgfracht','Hinter der Hydraulik verstecken',...P(84.02,11.9,111.5),'e',{c:[.8,.65,.2],kurz:'Versteck',sperr:()=>hgSperr(),f:()=>hgStart('fracht')});
  pult('knopf','hgkiste','Waffenkiste',...P(91.5,23,29.02),'s',{c:[.8,.2,.15],sperr:()=>HABE.handg==='dein'?'':'Verplombt. „Eigentum Werkschutz.“',f:()=>{for(let i=0;i<20;i++)if(pl.has[i]&&i!==17&&VORR[i])vor[i]=VORR[i];pl.hp=100;ton('leder',undefined,0,0,{v:.8});say('Alles nachgefüllt. Verbandszeug lag auch drin.',2.5)}})}
function hgSperr(){return hgFertig()&&HABE.handg!=='dein'?'Hier wartet niemand mehr auf den Abflug.':GF.an||GF.fertig?'Ihr seid schon unterwegs.':FLO.unten||GF.wrack?'Dieser Flug fällt aus.':FLO.r||Math.hypot(FLO.x-gfTor().x,FLO.z-gfTor().z)>4?'Der Pilot startet nur vom Flugsteig aus.':!hgLebt(NPC.kapitaen)?'Vorn sitzt niemand mehr. Du müsstest selbst fliegen.':''}
function hgLeute(){if(BENCH||hgFertig()||NPC.kurier)return;const o=hgOrt(87,19.05,62),e=mensch('kurier','Thorns Kurier',...o,[.20,.19,.17],[.10,.10,.12],{fest:true,hg:true});e.x=e.hx=e.tx=o[0];e.y=o[1];e.z=e.hz=e.tz=o[2];HG.k=e;
  const p=hgOrt(87,19.05,96);neuerFoe('flug',p[0]|0,p[2]|0,1,{y:p[1],hg:true,ves:[.16,.05,.05],coat:[.09,.09,.10],home:{x:p[0],z:p[2],r:3}});for(const f of foes)if(f.k==='flug'&&!f.ziv&&gfBord(f))f.hg=true}
function hgInit(){if(!FLO)return;NAMEN.akte='Der Koffer';hgBau();hgLeute();
  const K=D_.kapitaen,S=D_.schalterin;if(!K||!S)return;
  // Am Schalter
  S.n.a.o.splice(1,0,['Und wenn ich auch mitwill?','platz',null,()=>!hgFertig()&&!HABE.hgkarte&&!HABE.akte]);S.n.b.o.unshift(['Wer passt auf den Koffer auf?','kurier',null,()=>!hgFertig()&&!HABE.akte]);
  S.n.kurier={t:'Ein Kurier, zweite Kabine. Er lässt einen zweiten Koffer nicht los, einen kleinen. Akten Hollenbach steht drauf. Und ein Foto soll drin sein, sagt die Putzfrau. Eins von … Ihnen wissen schon.',f:()=>{HABE.hgweiss=true;merk('Handgepäck','Im Flieger nach Übersee sitzt ein Kurier mit den Akten Hollenbach. Darin das einzige Foto von mir.');merke()},o:[['Vom schwarzen Mann.','foto'],['Dann will ich mit.','platz',null,()=>!HABE.hgkarte]]};
  S.n.foto={t:'Ich habe nichts gesagt. Und Sie haben nicht gefragt.',o:[['Ich will mitfliegen.','platz',null,()=>!HABE.hgkarte],['(Gehen)',null]]};
  S.n.platz={t:'Es gibt genau einen freien Platz. Vierzehn. Der ist immer frei, weil dreizehn keiner haben wollte und wir uns verzählt haben.',o:[['Ich habe ein Ticket. Es lag in Herrn Thorns Koffer.','karte',null,()=>!!HABE.flugFracht],['200 Mark, und Sie haben mich nie gesehen.','karte',()=>{GELD.n-=200;ton('muenze',undefined,0,0,{v:.8})},()=>GELD.n>=200],['Du weißt, wer ich bin.','karte',()=>{RUF.angst+=3},()=>RUF.angst>30],['Ein andermal.',null]]};
  S.n.karte={t:'Platz vierzehn, am Gang. Bitte hinsetzen, bevor Sie jemandem Angst machen. Die Bordkarte zeigt keiner vor, der so aussieht wie Sie. Man lässt Sie durch.',f:()=>{HABE.hgkarte=true;HG.ruhe=true;merke()},o:[['Guten Flug.',null]]};
  // Kapitän
  const alt=K.s;K.s=()=>GF.an&&gfBord(NPC.kapitaen)?(HG.zu?'flug2':'flug'):alt();
  K.n.a.o.splice(1,0,['Ich gehöre zur Begleitung.','uni',null,()=>UNI.an&&UNI.art!=='kueste'&&!hgFertig()],['Flieg mich eine Runde.','runde',null,()=>HABE.handg==='dein'&&!hgSperr()]);
  K.n.uni={t:'Der Werkschutz schickt sonst immer Vorschriften und nie Leute. Gut. Platz vierzehn, vorn an der Wand. Anschnallen, dann rolle ich.',f:()=>{HG.ruhe=true;HG.weg='uniform'},o:[['Verstanden.',null]]};
  K.n.runde={t:'Es ist jetzt Ihre Maschine. Setzen Sie sich, wohin Sie wollen. Nur nicht auf die Landeklappen.',o:[['Los.',null,()=>spaeter(.3,()=>hgStart('chef'))],['Später.',null]]};
  K.n.flug={t:()=>HG.weg==='chef'?'Alles ruhig. Wohin?':'Sie dürften hier vorn nicht … oh. Oh nein. Meine Frau hat gesagt, ich soll bei der Bahn bleiben.',o:[['Dreh um. Zurück zum Flughafen.','um',null,()=>hgDarf()],['Steh auf. Ich fliege.','auf',null,()=>hgDarf()],['Dreh um.','nein',null,()=>!hgDarf()],['Weiter so.',null]]};
  K.n.flug2=K.n.flug;K.n.nein={t:'Hinter Ihnen sitzen zwei Männer mit Gewehren. Solange die da sitzen, fliege ich, wohin die wollen. Danach können wir reden.',o:[['Bleib genau so sitzen.',null]]};
  K.n.um={t:'Umdrehen. Sehr gern. Ich habe nie etwas lieber getan.',f:()=>{HG.zu=true;gfAuto(2)},o:[['Sauber landen. Den Flieger will ich behalten.',null]]};
  K.n.auf={t:'Die Hebel in der Mitte sind Schub. Rote Griffe löschen. Die Treibstoffhähne sitzen hinter Ihnen an der Wand. Und bitte: der orange Hebel.',f:()=>{HG.zu=true;HG.frei=true},o:[['Ich weiß.',null]]};
  Object.assign(D_,{kurier:{s:()=>HABE.akte?'leer':GF.an&&!GF.boden?'oben':'unten',n:{
      unten:{t:'Besetzt. Der Platz neben mir auch. Und der Koffer hat ein eigenes Ticket.',o:[['Was ist da drin?','was'],['(Gehen)',null]]},
      was:{t:'Akten Hollenbach. Siebzehn Häuser, zwölf Mann, ein Foto. Es gibt nur ein einziges Bild von ihm. Wer es in der Zeitung sieht, wird nie wieder das Licht anlassen. So sagt es Herr Thorn.',f:()=>{HABE.hgweiss=true;merke()},o:[['Und wie sieht er aus?','wie'],['(Gehen)',null]]},
      wie:{t:'Ganz normal. Das ist ja das … Drehen Sie sich mal ins Licht?',o:[['Lieber nicht.',null],['Gern.','er',()=>{RUF.angst+=3}]]},
      oben:{t:'Wir fliegen eine Runde, bis drüben jemand die Landung erlaubt. Kann dauern. Setzen Sie sich wieder.',o:[['Gib mir den Koffer.','gib'],['Und wie sieht er aus, der Mann auf dem Foto?','wie',null,()=>!HG.er],['(Zurück zum Platz)',null]]},
      er:{t:'Sie … Sie sind … Nehmen Sie ihn. Nehmen Sie den Koffer. Ich habe das Bild nie richtig angesehen.',f:()=>{HG.er=true;hgNehmen(false)},o:[['Braver Mann.',null]]},
      gib:{t:()=>hgWachen().length&&RUF.angst<=30?'Wache! WACHE! Der hier will an den Koffer!':'Ich … ja. Ja, natürlich. Hier. Er war mir sowieso zu schwer.',f:()=>{if(hgWachen().length&&RUF.angst<=30)HG.ruf=true;else hgNehmen(false)},o:[['(Aufstehen)',null]]},
      leer:{t:'Ich habe nichts mehr, was Sie wollen. Bitte lassen Sie das Fenster zu.',o:[['(Gehen)',null]]}}},
    akte:{s:()=>'a',n:{a:{t:'Vier Ordner und ein Umschlag. Die Akten Hollenbach. Im Umschlag steckt das einzige Foto: ein Mann im Schnee, hinter ihm brennt eine Mühle. Du hattest vergessen, dass du dabei gelächelt hast.',o:[['Verbrennen. Der schwarze Mann hat kein Gesicht.','brand',()=>hgAkte('verbrannt')],['Einstecken. Das gehört mir.','ein',()=>hgAkte('behalten')],['An jede Tür im Tal hängen.','tuer',()=>hgAkte('verteilt')]]},
      brand:{t:'Das Papier rollt sich zusammen, als hätte es Angst. Zuletzt brennt das Lächeln.',o:[['(Weiter)',null]]},ein:{t:'Auf der Rückseite steht in Thorns Schrift: „Er sah mich an und hat mich leben lassen. Warum?“',o:[['(Weiter)',null]]},
      tuer:{t:'Morgen früh wissen alle, wie du aussiehst. Und dass es dich gibt.',o:[['Gut.',null]]}}}})}
const hgDarf=()=>!hgWachen().length||RUF.angst>45;
/* ------------------------------------------------------- Ablauf */
function hgStart(weg){if(hgSperr())return;const k=NPC.kapitaen,p=hgOrt(90,19.05,21);HG.weg=weg;HG.oben=HG.sturz=HG.zu=HG.frei=HG.war=false;if(weg==='karte'||weg==='uniform')HG.ruhe=true;if(weg==='selbst')HG.ruhe=UNI.an&&UNI.art!=='kueste';Object.assign(k,{x:p[0],y:p[1],z:p[2],vx:0,vy:0,vz:0,alert:0,fz:null,yaw:0});GF.war=false;if(!gfHolen('schieben')){HG.weg='';return}
  funk(weg==='chef'?'„Hier spricht Ihr Kapitän. Es fliegt sich viel ruhiger, seit Sie der Chef sind.“':'„Hier spricht Ihr Kapitän. Flug eins nach Übersee, Rückflug nicht vorgesehen. Bitte anschnallen.“',6);if(weg==='fracht')say('Du liegst hinter der Hydraulik. Der Boden fängt an zu zittern.',4);if(!hgFertig()){HABE.hgweiss=true;merk('Handgepäck','Im Flieger nach Übersee sitzt ein Kurier mit den Akten Hollenbach. Darin das einzige Foto von mir.')}}
function hgNehmen(tot){if(HABE.akte)return;HABE.akte='haben';HG.still=0;ton('leder',undefined,0,0);say(tot?'Der Koffer. Er hat ihn bis zuletzt festgehalten.':'Du hast den Koffer.',3);merke()}
function hgAkte(w){HABE.akte=w;if(w==='verbrannt'){RUF.angst+=6;merk('Foto + Feuer','Niemand weiß, wie der schwarze Mann aussieht. Jeder hat ihn schon gesehen.');ton('zuendung',undefined,0,0,{v:.5})}else if(w==='behalten'){RUF.angst+=2;merk('Thorns Frage','„Er sah mich an und hat mich leben lassen. Warum?“ Ich weiß es selbst nicht mehr.')}else{RUF.angst+=12;RUF.ehre-=6;merk('Akten Hollenbach','Hängen jetzt an jeder Tür. Seitdem bleibt nachts überall das Licht an.')}merke();hgEnde()}
// Fertig, sobald die Akte entschieden oder verloren ist und die Maschine wieder unten steht
function hgEnde(){if(hgFertig()||GF.an&&!HG.sturz||!HABE.akte||HABE.akte==='haben')return;const heil=!HG.sturz&&!FLO.unten&&!GF.wrack;HABE.handg=heil&&HG.war?'dein':'unten';merke();
  if(HABE.handg==='dein'){merk('Eigenes Flugzeug','Thorn Air hat einen neuen Besitzer. Kapitän Brandt fliegt weiter, er fragt nur nicht mehr.');HG.sagt='Die Maschine gehört jetzt dir. In der Kabine hängt eine Waffenkiste, und der Kapitän fliegt dich, wenn du ihn fragst.'}else if(HABE.akte==='weg'){RUF.angst+=5;say('Der Koffer ist mit der Maschine verbrannt. Auch das Foto.',5);merk('Akten Hollenbach','Verbrannt, samt Kurier und Flugzeug. Gründlich.')}}
function hgAbsturz(){if(!HG.an)return;HG.sturz=true;HG.ruhe=false}
function hgStep(dt){if(!FLO||BENCH)return;hgTriebwerke(dt);const k=NPC.kapitaen,q=HG.k;
  if(!HG.da){HG.da=true;if(hgFertig()&&q){for(const e of foes.filter(e=>e.id==='kurier'))foes.splice(foes.indexOf(e),1);delete NPC.kurier;HG.k=null}if(HABE.hgkarte&&!hgFertig())HG.ruhe=true;if(HABE.akte==='haben')HG.still=0}
  if(q&&!HABE.akte){if(q.hp<=0){const ort=[q.x,q.y,q.z];HG.c=ort;if(!GF.pilot&&!drive&&Math.hypot(pl.x-ort[0],pl.y-ort[1],pl.z-ort[2])<7)hgNehmen(true)}else if(GF.an&&HG.weg){q.alert=Math.min(q.alert,1)}}
  if(HG.sagt&&!DLG){say(HG.sagt,7);HG.sagt=''}
  if(HG.ruf&&!DLG){HG.ruf=false;hgLaut();for(const e of hgWachen()){e.alert=9;e.lk=[pl.x,pl.y,pl.z]}}
  // Den Koffer öffnet man in Ruhe
  if(HABE.akte==='haben'){const b=foes.some(e=>e.hp>0&&!e.ziv&&e.alert>0&&e.see&&Math.hypot(e.x-pl.x,e.z-pl.z)<150)||GF.pilot||drive||MASCH.an||DLG||KAM.an||FLIEG.an||!pl.ground||GF.phase||pl.hp<=0||sayT>.2;HG.still=b?0:HG.still+dt;if(HG.still>2.5){HG.still=0;rede('akte')}}
  if(GF.an&&!GF.boden)HG.an=HG.war=true;
  if(HG.an&&!GF.an&&!GF.fertig){HG.an=false;HG.weg='';if(HG.sturz){HG.ruhe=false;if(!HABE.akte&&(!q||!foes.includes(q)||!GF.wrack))HABE.akte='weg'}else if(!hgFertig()&&HABE.akte!=='haben')say(HABE.akte?'Unten. Und die Maschine ist noch ganz.':'Unten. Der Kurier hat seinen Koffer noch.',4);if(k&&k.hp>0&&!HG.sturz){k.hx=k.tx=k.x;k.hz=k.tz=k.z}hgEnde()}
  if(tick%240===77)hgSchleppen();
  if(!GF.an||!HG.weg||GF.phase||!k)return;const lebt=hgLebt(k)&&gfBord(k);
  if(lebt){const p=hgOrt(90,19.05,21);if(HG.frei){p[0]+=1}k.alert=0;k.fz=null;if(Math.hypot(k.x-p[0],k.z-p[2])>2.5){k.x=p[0];k.z=p[2];k.y=p[1]}k.hx=k.tx=p[0];k.hz=k.tz=p[2]}
  if(GF.boden&&!HG.war&&!GF.pilot&&GF.ap!==3&&lebt){GF.ap=3;GF.brems=false;setz('gfap',1);say('Vollgas. Die Reifen rumpeln.',3)}
  if(HG.war&&!HG.oben&&GF.ap===1){HG.oben=true;say(HG.weg==='chef'?'Runde über dem Tal. Vorn sagst du, wann es heimgeht.':HG.weg==='fracht'?'Ihr seid oben. Hinten führt die Luke hinauf in die Kabine.':'Ihr seid oben. In der Kabine steht der Kurier mit dem Koffer.',5)}}
// Dein Flieger wird zum Flugsteig zurückgeschleppt, sobald du weit genug weg bist
function hgSchleppen(){if(HABE.handg!=='dein'||GF.an||GF.fertig||FLO.unten||GF.wrack||!GF.rad)return false;const A={x:FLO.x,y:FLO.y,z:FLO.z,r:FLO.r},B=gfTor(),d=Math.hypot(A.x-B.x,A.z-B.z);if(d<4&&!A.r||Math.hypot(pl.x-A.x-90,pl.z-A.z-90)<420||Math.hypot(pl.x-B.x-87,pl.z-B.z-100)<420)return false;
  const l=gfZellen(A);if(l.length<5*29000)return false;{const L=gfLuft();gfHin(l,L);gfUmzug(A,L);gfWeg(l,A);const m=gfZellen(L);gfHin(m,B);gfUmzug(L,B);gfWeg(m,L)}GF.geist=null;delete HABE.flieger;const k=NPC.kapitaen;if(k&&k.hp>0&&gfBord(k)){const p=[FP.x+58,FG+.02,FP.z+20];k.x=k.hx=k.tx=p[0];k.y=p[1];k.z=k.hz=k.tz=p[2]}return true}
// Der Kapitän sitzt am Steuer, bis er aufsteht oder liegt
const hgBesetzt=()=>GF.an&&!!HG.weg&&!HG.frei&&hgLebt(NPC.kapitaen)&&gfBord(NPC.kapitaen);
function hgBild(){if(HABE.akte||!FLO)return;const q=HG.k;if(!q||!foes.includes(q))return;const s=Math.sin(q.yaw),c=Math.cos(q.yaw),l=q.hp<=0,x=l?q.x+1.5:q.x+c*1.9,y=l?q.y+.5:q.y+1.4,z=l?q.z:q.z-s*1.9,r=qy(q.yaw+(l?.5:0));if(Math.hypot(x-cx0,z-cz0)>120)return;const b=(a,h,t,w,k,d,f,e)=>{const o=qrot(r,a,h,t);cube(x+o[0],y+o[1],z+o[2],w,k,d,r,f,e||0)};b(0,0,0,.55,1.3,1.9,[.16,.08,.04]);b(0,.72,0,.14,.14,.7,[.05,.05,.05]);for(const t of[-.6,.6])b(.29,.3,t,.05,.2,.22,[.8,.62,.2],.15);b(.29,-.1,0,.03,.35,.8,[.85,.8,.65],.1)}
