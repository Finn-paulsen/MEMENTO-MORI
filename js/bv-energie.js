'use strict';
/* MEMENTO MORI - Prolog, Energie: Diagnose, Sicherung aus einem anderen System, Pumpenraum, Lastverteilung, Veyr und WRAITHs Aufzeichnung.
   Merker in HABE: bv_diag (Steuerpult gelesen), bv_spind (Spind geöffnet), bv_sich ('falle' | 'nische', woher die Sicherung stammt), bv_drin (eingesetzt),
   bv_trenn (Wasser stromlos), bv_pumpe (Pumpe frei), bv_kuehl (Kühlventil offen), bv_licht/bv_med/bv_secu (Stromkreise), bv_veyr (Name bekannt), bv_video (gesehen)
   Räume zusätzlich zu bv-wacht.js: Pumpenraum x 0..17, z 54..77. Wasser ab z 59, trocken sind nur die drei Sockel an der Ostwand */
BV_RAUM.pumpe=[0,54,17,77];BV_TUER.push([12,52,16,53]);
const EN={hieb:0,bar:3,film:null,knack:12},EN_W=KZ+59,EN_P=[KX+5,KY,KZ+70],EN_KREIS=[['bv_licht','LICHT','Licht'],['bv_med','MEDIZIN','Medizinische Versorgung'],['bv_secu','SICHERHEIT','Sicherheitssystem']];
const enLast=()=>EN_KREIS.filter(k=>HABE[k[0]]).length,enSecu=()=>!!(HABE.kryo&&HABE.bv_secu),enMed=()=>!!(HABE.kryo&&HABE.bv_med),enSoll=()=>Math.round(pv('bv_druck')*8);
const enPumpe=(x,z)=>x>KX-2&&x<KX+19&&z>KZ+52.6&&z<KZ+79;
/* -------------------------------------------------------------------- Bauen */
function enBau(){const Y=KY,an=(c,x,y,z)=>{c.at=idx(x,y,z);return c},still={zahlen:1,schild:{}};
  // Sockel im Wasser, zwei Voxel hoch
  for(const[a,b]of[[60,64],[67,71],[74,77]])box(KX+13,Y,KZ+a,KX+17,Y+1,KZ+b,CONC);
  an(pult('knopf','bv_diag','Steuerpult N-07',KX+1.1,Y+6.2,KZ+22.8,'e',{...still,f:enDiag}),KX-1,Y+5,KZ+22);
  // Zwei Systeme haben noch eine passende Sicherung
  const spender=(id,l,x,z,n,art,at)=>an(pult('knopf',id,l,x,Y+4.8,z,n,{...still,sperr:()=>HABE.bv_sich===art?'Der Halter ist leer. Das warst du.':HABE.bv_sich||HABE.bv_drin?'Eine Sicherung reicht. Die hier bleibt, wo sie ist.':'',f:()=>enNimm(art)}),...at);
  spender('bv_spend1','Sicherung der Entladeschleuse',KX-12.7,KZ+13,'e','falle',[KX-14,Y+4,KZ+13]);
  spender('bv_spend2','Sicherung der Ostnische, Kapseln 17–24',KX-14.5,KZ+51.6,'n','nische',[KX-15,Y+4,KZ+52]);
  tafel(KX-14.5,Y+6.95,KZ+51.97,'n',4.6,.6,'S-2 KAPSELN 17–24',{at:-1,bg:'#0c1c25',fg:'#9fe4ff',weit:45,e:.8});
  // Lastverteilung an der Nordwand des Generatorraums
  EN_KREIS.forEach(([id,,l],i)=>{pult('hebel',id,l,KX+1.2+i*1.55,Y+4.9,KZ+17.52,'s',{...still,zahlen:0,c:[[1,.8,.3],[.35,.9,1],[1,.25,.15]][i],sperr:()=>HABE.bv_frei?'Seit Protokoll 07 aufgehoben ist, reicht der Strom für alles.':id==='bv_licht'&&tkLichtSperre()?tkLichtSperre():!HABE[id]&&enLast()>1?'Zu viel Last. Das Aggregat trägt nur zwei Stromkreise. Erst einen anderen abschalten.':'',f:v=>enKreis(id,!!v)}).at=idx(KX+1,Y+4,KZ+16)});
  tafel(KX+2.75,Y+6.68,KZ+17.5,'s',4.55,.46,(g,w,h)=>{g.fillStyle='#c9d2d2';g.fillRect(0,0,w,h);g.fillStyle='#14181a';g.textAlign='center';g.textBaseline='middle';g.font=`600 ${h*.62}px Bahnschrift,sans-serif`;EN_KREIS.forEach((k,i)=>g.fillText(k[1],w*(.17+i*.33),h*.54))},{at:-1,weit:35,e:.45,px:110});
  tafel(KX+14.5,Y+9.2,KZ+51.97,'n',5,.85,'PUMPENRAUM P-07',{at:-1,bg:'#182226',fg:'#ffda7a',e:.9,weit:60});
  tafel(KX+10.9,Y+5.6,KZ+53.98,'s',1.9,1.5,'NICHT INS\nWASSER',{at:-1,bg:'#d7a11c',fg:'#14181a',weit:30,e:.4});
  // Trennschalter am Ende der Sockel, Pumpe und Manometer
  pult('hebel','bv_trenn','Trennschalter der Notbatterie',KX+15,Y+7,KZ+77.78,'n',{kurz:'',c:[1,.75,.1],txt:v=>v?'getrennt':'unter Strom',sperr:()=>HABE.bv_trenn?'Getrennt. Das Wasser ist nur noch kalt.':Math.hypot(pl.x-KX-15,pl.z-KZ-77)>6?'Zu weit weg.':'',f:()=>{HABE.bv_trenn=true;merke();ton('energie_aus',KX+6,KY+4,KZ+66,{v:1,ref:30});say('Das Knistern hört auf. Jetzt kannst du ins Wasser.',4);setGoal()}});
  an(pult('knopf','bv_pumpe','Kühlwasserpumpe P-07',EN_P[0],Y+2.7,EN_P[2]-1.9,'n',{...still,sperr:()=>HABE.bv_pumpe?'Sie ist frei. Im Rohr steht wieder Wasser.':!pl.has[0]?'Im Ansaugkorb klemmt etwas. Mit bloßen Händen geht das nicht raus. Im Spind im Sicherheitsraum müsste Werkzeug sein.':'',f:enHieb}),KX+5,Y-1,KZ+70);
  tafel(EN_P[0],Y+6.4,EN_P[2]-1.4,'n',1.9,1.9,enUhr,{at:-1,weit:40,e:.75,px:110,neu:150});
  tafel(KX+1.05,Y+6.6,KZ+22.8,'e',5.6,3.2,enSchirm,{at:-1,weit:60,e:1.15,px:90,neu:350});
  an(pult('knopf','bv_video','Bildschirm 5',KX+9,Y+5.5,KZ-33.4,'s',{...still,sperr:()=>enSecu()?'':'Kein Signal. Dieser Bildschirm hängt am Stromkreis Sicherheit.',f:enFilm}),KX+9,Y-1,KZ-33);
  LICHTM.push(EN.licht=[KX+8,KY+7,KZ+67,22,.2,.3,.36])}
// Aus kryoStand
function enStand(){Object.assign(EN,{hieb:HABE.bv_pumpe?3:0,knack:12});enFilmAus();for(const[id]of EN_KREIS)setz(id,HABE[id]?1:0);setz('bv_trenn',HABE.bv_trenn?1:0);setz('bv_druck',HABE.kryo?EN.bar/8:.75)}
/* ------------------------------------------------- Diagnose und Reparatur */
function enDiag(){const neu=!HABE.bv_diag;HABE.bv_diag=true;merke();setGoal();if(HABE.kryo)return say('N-07 läuft. Zwei Stromkreise, mehr gibt es nicht her.',4);
  if(neu)talk(['Drei Fehler. Die Sicherung ist durch, das Kühlwasser steht, die Steuerung ist gesperrt.',5],['Ganz unten steht: Messwerte zuletzt aktualisiert 2081.',4]);else say(bvSchritt()[1],5)}
function enNimm(art){HABE.bv_sich=art;merke();setGoal();ton('energie_aus',undefined,0,0,{v:.7});ton('schlag_metall',undefined,0,0,{v:.4,r:1.5});
  if(art==='falle')say('Die Sicherung ist noch warm. Die Entladeschleuse am Durchgang ist damit tot.',5);
  else{kryoLampen(false);talk(['Hinter dir gehen acht Anzeigen auf Gelb. Die Kapseln 17 bis 24 laufen auf Notkühlung.',5]);merk('Die Ostnische','Du hast acht Schlafenden die Sicherung genommen. Sie haben noch Reserve. Wie viel, steht nirgends.')}}
function enHieb(){EN.hieb++;ruck=Math.max(ruck,.12);ton('schlag_metall',EN_P[0],KY+3,EN_P[2]-2,{v:1,r:.6+EN.hieb*.08});funken(EN_P[0],KY+2.7,EN_P[2]-2,4,10);for(let i=0;i<8;i++)puff(EN_P[0]+(R()-.5)*2,KY+1.5+R()*2,EN_P[2]-2.4,(R()-.5)*5,3+R()*4,-3-R()*4,.4,1.4,.8,[.45,.55,.58],.4);
  if(EN.hieb<3)return say(EN.hieb<2?'Es bewegt sich. Noch mal.':'Fast.',2);
  HABE.bv_pumpe=true;merke();setGoal();ton('zischen',EN_P[0],KY+4,EN_P[2],{v:1,r:.6,ref:30});talk(['Ein Arbeitshandschuh. Darin ein Namensschild: KODEX-04.',5],['Auf dem Manometer steigt der Zeiger und bleibt bei 3 bar stehen.',5]);merk('KODEX-04','Sein Handschuh steckte in der Pumpe. Laut Terminal liegt er in Kapsel 4. „Stasis: unbestätigt.“')}
// Warum der Start verweigert wird
function enSperre(){return HABE.kryo?'Der Notstrom läuft.':!HABE.bv_drin?'Nichts. Links fehlt die Hauptsicherung.':!HABE.bv_kuehl?'Eine rote Lampe: KEIN KÜHLWASSER. Dabei zeigt das Steuerpult 6 bar.':enSoll()!==EN.bar?enSoll()===6?'GESPERRT. Dabei sind es genau die 6 bar von der Anzeige. Dann stimmt die Anzeige nicht.':'GESPERRT. '+enSoll()+' bar passen nicht zur Leitung. Der echte Druck steht am Manometer der Pumpe.':enLast()<2?'Kein Verbraucher. An der Lastverteilung neben der Tür zwei Stromkreise einschalten.':''}
/* --------------------------------------------------------- Lastverteilung */
function enKreis(id,an){HABE[id]=an;merke();setGoal();if(!HABE.kryo)return;kryoLampen(true);ton('energie',undefined,0,0,{v:.5,r:an?1.2:.7});
  if(id==='bv_med')spaeter(.6,()=>say(an?'Irgendwo hinter der Wand laufen Pumpen an. In Kapsel 12 wird das Licht ruhig.':'Aus Kapsel 12 kommt ein Warnton. Dann nichts mehr.',4));
  if(id==='bv_secu'){if(an&&!BW.d&&!HABE.bv_los&&BW.gesagt.schlaf){bwSag('SICHERHEITSSYSTEM VERSORGT. WACHEINHEIT 07-D STARTET.',5,()=>spaeter(2.6,bwLos))}if(!an)say(bwLebt()?'Die Tafel im Sicherheitsraum wird dunkel. Die Drohne fliegt mit Akku weiter.':'Die Tafel im Sicherheitsraum wird dunkel.',4)}}
// Ohne eigene Wahl (Tests, Öffnen von außen) laufen Licht und Sicherheit
function enVorgabe(){if(enLast()<2&&!HABE.bv_frei){HABE.bv_licht=HABE.bv_secu=true;HABE.bv_med=false}setz('bv_druck',EN.bar/8);enHebel()}
function enAlle(){for(const[id]of EN_KREIS)HABE[id]=true;enHebel()}
function enHebel(){for(const[id]of EN_KREIS)setz(id,HABE[id]?1:0)}
/* -------------------------------------------------------- Anzeigen im Raum */
function enSchirm(g,w,h){const t=performance.now()*.001,an=HABE.kryo;g.fillStyle='#0b1408';g.fillRect(0,0,w,h);g.textBaseline='middle';const Z=(t,y,f,r,a)=>{g.font=`600 ${h*.088}px Consolas,monospace`;g.fillStyle='#c5b98a';g.textAlign='left';g.fillText(t,w*.05,h*y);g.fillStyle=f;g.textAlign='right';if(!a||t%1)g.fillText(r,w*.95,h*y)},R_='#ff5b4a',G_='#8fe07a',Y_='#ffbf57';
  g.font=`600 ${h*.11}px Bahnschrift,sans-serif`;g.fillStyle='#f1e7c0';g.textAlign='left';g.fillText('N-07 DIAGNOSE',w*.05,h*.11);g.fillRect(w*.05,h*.19,w*.9,2);
  Z('HAUPTSICHERUNG',.3,HABE.bv_drin||an?G_:R_,HABE.bv_drin||an?'IN ORDNUNG':'DEFEKT');Z('DURCHFLUSS',.42,HABE.bv_kuehl||an?G_:R_,HABE.bv_kuehl||an?'IN ORDNUNG':'KEINER');Z('LEITUNGSDRUCK',.54,G_,'6 bar');
  const ok=an||enSoll()===EN.bar&&HABE.bv_pumpe;Z('STEUERUNG',.66,ok?G_:R_,ok?'FREI':'GESPERRT');Z('STROMKREISE',.78,enLast()>1?G_:Y_,HABE.bv_frei?'ALLE':enLast()+' VON 2');
  g.font=`600 ${h*.06}px Consolas,monospace`;g.fillStyle='#8d8459';g.textAlign='left';if(t%2<1.6)g.fillText('MESSWERTE ZULETZT AKTUALISIERT: 2081',w*.05,h*.92)}
function enUhr(g,w,h){const v=HABE.bv_pumpe||HABE.kryo?EN.bar:0,m=w/2,t=performance.now()*.001;EN.zeig=(EN.zeig??v)+(v-(EN.zeig??v))*.25;g.fillStyle='#1d2428';g.fillRect(0,0,w,h);g.fillStyle='#e6e0c8';g.beginPath();g.arc(m,m,w*.45,0,7);g.fill();g.fillStyle=g.strokeStyle='#14181a';g.textAlign='center';g.textBaseline='middle';g.font=`700 ${h*.13}px Bahnschrift,sans-serif`;
  const W_=b=>(-225+b*33.75)*Math.PI/180;for(let b=0;b<=8;b++){const a=W_(b),c=Math.cos(a),s=Math.sin(a);g.lineWidth=w*.02;g.beginPath();g.moveTo(m+c*w*.43,m+s*w*.43);g.lineTo(m+c*w*.36,m+s*w*.36);g.stroke();g.fillText(b,m+c*w*.27,m+s*w*.27)}g.font=`600 ${h*.1}px Bahnschrift,sans-serif`;g.fillText('bar',m,h*.78);
  const a=W_(EN.zeig+(v?Math.sin(t*9)*.04:0));g.strokeStyle='#b3221a';g.lineWidth=w*.035;g.beginPath();g.moveTo(m-Math.cos(a)*w*.08,m-Math.sin(a)*w*.08);g.lineTo(m+Math.cos(a)*w*.34,m+Math.sin(a)*w*.34);g.stroke();g.fillStyle='#14181a';g.beginPath();g.arc(m,m,w*.05,0,7);g.fill()}
/* ------------------------------------------------------------------- Ablauf */
function enStep(dt){if(!bwHier()||KRYO.in||pl.y>KY+9)return;
  // Kaltes Metall arbeitet: ab und zu knackt es irgendwo weiter weg
  if((EN.knack-=dt)<0&&kryoFern(pl.x,pl.z)<5){EN.knack=14+R()*26;const a=R()*6.28,d=16+R()*22;ton(R()<.6?'schlag_metall':'grollen',pl.x+Math.cos(a)*d,KY+8,pl.z+Math.sin(a)*d,{v:.22+R()*.2,r:.35+R()*.3,ref:26,min:.03})}
  if(!enPumpe(pl.x,pl.z))return;
  bvWeg(EN_P[0]-3.1,EN_P[2]-1.8,EN_P[0]+3.1,EN_P[2]+3.4);
  if(!HABE.bv_trenn&&!HABE.kryo){klang('wasserstrom','l_bunker',KX+6,KY+3,KZ+65,.55,2.7,{ref:16});
    if(R()<dt*6){const x=KX+5+(R()-.5)*7,z=KZ+63+R()*9;BLITZ.push({p:[[KX+5,KY+3.4,KZ+62.5],[KX+5+(R()-.5),KY+1.8,KZ+62.5+(R()-.5)],[x,KY+.55,z]],t:.06,c:[.35,.55,.8]});flash(KX+5,KY+1.5,KZ+63,[.5,.9,1.4],16,.07)}
    if(pl.z>EN_W+.5&&pl.y<KY+1.2)enSchlag()}
  else if(pl.z>EN_W+.5&&pl.y<KY+1.2&&Math.hypot(pl.vx,pl.vz)>4&&R()<dt*7)puff(pl.x,KY+.6,pl.z,(R()-.5)*6,4,(R()-.5)*6,.4,1.6,.5,[.5,.6,.64],.4)}
// Der Stromschlag wirft dich zurück auf den trockenen Rand
function enSchlag(){blitz([KX+5,KY+3,KZ+62.5],[pl.x,KY+1,pl.z]);ton('energie',undefined,0,0,{v:1.1,r:1.3});hurt(16);ruck=Math.max(ruck,.6);blend=.7;blendC=[.7,.9,1];Object.assign(pl,{x:KX+14,y:KY+.08,z:KZ+56.5,vx:0,vy:0,vz:0});pl.eye=pl.y+6.3;say(EN.warn?'Nicht ins Wasser. Über die Sockel an der Wand springen.':'Das ganze Wasser steht unter Strom. An der Wand ragen Sockel heraus.',4);EN.warn=1}
function enBild(){const Y=KY,t=performance.now()*.001,live=!HABE.bv_trenn&&!HABE.kryo;
  if(cx0<KX+3&&cz0<KZ+20){bvTeil('sk1','sicherkasten',[KX-13,Y+4.8,KZ+13],RIQ.e);if(HABE.bv_sich!=='falle')bvTeil('pa1','patrone',[KX-12.62,Y+4.8,KZ+13],RIQ.e)}
  if(cx0<KX&&cz0>KZ+13){bvTeil('sk2','sicherkasten',[KX-14.5,Y+4.8,KZ+52],RIQ.n);if(HABE.bv_sich!=='nische')bvTeil('pa2','patrone',[KX-14.5,Y+4.8,KZ+51.62],RIQ.n)}
  if(!HABE.auf_kryogen&&cz0<KZ+15)return;
  bvTeil('steu','steuerung',[KX,Y,KZ+22.8],RIQ.e);bvTeil('last','lasttafel',[KX+2.75,Y,KZ+17],RIQ.s);
  EN_KREIS.forEach(([id],i)=>{const an=HABE[id],voll=!an&&enLast()>1&&!HABE.bv_frei;kugel(KX+1.2+i*1.55,Y+3.2,KZ+17.56,.34,.34,.22,QT,an?[.25,1,.4]:voll?[.3,.3,.28]:[1,.65,.15],an?HABE.kryo?2.2:1.1:voll?0:.7)});
  // Kühlleitung vom Ventil an der Wand entlang in den Pumpenraum. Ihr kann man folgen
  const bl=[.09,.22,.3],r=(x,y,z,a,b,c)=>kugel(KX+x,Y+y,KZ+z,a,b,c,QT,bl,.04);r(.75,.62,46.4,.8,.8,7.8);r(.75,5.4,50.4,.8,10,.8);r(7.8,9.9,50.6,14.6,.8,.8);r(14.8,9.9,51.2,.8,.8,1.8);
  if(cz0>KZ+26){r(14.8,7.6,53,.5,.5,3.5);r(14.8,9.9,55.5,.8,.8,3.6);r(8.8,9.9,57,12.4,.8,.8);r(2.7,9.9,63.4,.8,.8,13.4);
    bvTeil('pumpe','pumpe',EN_P,RIQ.n);bvTeil('trenn','trennschalter',[KX+15,Y+7,KZ+78],RIQ.n);
    // Was im Ansaugkorb klemmt
    if(!HABE.bv_pumpe){const w=EN.hieb*.16;kugel(EN_P[0]-.1,Y+2.6-w,EN_P[2]-1.95-w,.55,.8,.4,qz(.4+w),[.42,.27,.08]);for(let i=0;i<4;i++)kugel(EN_P[0]-.34+i*.17,Y+3.05-w,EN_P[2]-2-w,.15,.45,.16,qz(.15-i*.12),[.42,.27,.08])}
    // Wasser: zwei ruhige Lagen, unter Strom zuckt Licht darüber
    const g=live?.05+.12*Math.max(0,Math.sin(t*31)*Math.sin(t*7.3)):.02;cube(KX+9,Y+.24,KZ+68.5,18,.48,19,QT,[.035,.085,.10],g);for(let i=0;i<7;i++)cube(KX+2+i*2.3%14,Y+.49,KZ+61+i*5.3%16,2.6+Math.sin(t*.7+i)*.5,.01,.05,qy(i*.8+Math.sin(t*.3+i)*.2),[.3,.48,.52],live?.5:.12);
    // Abgerissenes Kabel der Notbatterie
    for(let i=0;i<9;i++)kugel(KX+5+Math.sin(i*.5+t*(live?1.3:.4))*.12*i*.4,Y+10.4-i*.86,KZ+62.5+Math.cos(i*.4+t*.8)*.05*i,.24,.98,.24,QT,[.05,.05,.055]);
    if(live)kugel(KX+5,Y+3,KZ+62.5,.3,.3,.3,QT,[.6,.9,1],1.5+2*Math.max(0,Math.sin(t*43)));
    Object.assign(EN.licht,HABE.kryo?{4:.6,5:.72,6:.74}:live?{4:.2+.1*Math.sin(t*37),5:.32+.12*Math.sin(t*37),6:.42+.16*Math.sin(t*37)}:{4:.16,5:.2,6:.23})}}
/* ---------------------------------------------------------- Dr. Adrian Veyr */
const EN_VEYR=[12,'DR. ADRIAN VEYR','SYSTEMARCHITEKT','STATUS: LEBEND'];
function enAkte12(){if(enMed()&&!HABE.bv_veyr){HABE.bv_veyr=true;merke();merk('Kapsel 12','Dr. Adrian Veyr hat die Anlage entworfen. Seine letzte Anweisung: Du darfst hier nicht raus.')}
  return HABE.bv_veyr?['Sicherheitsfreigabe: OMEGA. Alter bei Einfrierung: 52. Mitentwickler von ASCENSION.','Letzte Anweisung: <mark>Subjekt 07-A darf die Anlage nicht verlassen.</mark>',enMed()?'Lebenszeichen stabil, solange der Stromkreis Medizin läuft.':'Lebenszeichen schwach. Der Stromkreis Medizin ist abgeschaltet.']:HABE.kryo?['Akte unlesbar. Die Kapsel meldet sich erst wieder, wenn der Stromkreis Medizin läuft.']:null}
function enRede(){D_.bv_k12.s=()=>HABE.kryo?enMed()?(NPC.bv_k12&&(NPC.bv_k12.name='Dr. Adrian Veyr'),'v'):'kalt':BV.state.capsule12==='rescue'?'aus':'a';Object.assign(D_.bv_k12.n,{
  kalt:{t:'(Hinter dem Glas bewegt sich ein Mund. Man hört nichts. Der Stromkreis Medizin ist aus.)',o:[['(Zurücktreten)',null]]},
  v:{t:'Es wird wärmer. Danke. Jetzt weiß ich auch wieder, wie ich heiße. Veyr. Adrian Veyr.',f:()=>{HABE.bv_veyr=true;if(!BV.state.capsule12)BV.state.capsule12='delay';bvSave()},o:[['Du hast das hier gebaut.','v_bau'],['Warum darf ich nicht raus?','v_raus'],['Kennst du mich?','v_ich'],['(Zurücktreten)',null]]},
  v_bau:{t:'Die Kapseln, ja. Und den Verstand, der auf sie aufpasst. Er ist älter geworden als wir alle. Glauben Sie ihm nicht jedes Wort.',o:[['Warum darf ich nicht raus?','v_raus'],['Kennst du mich?','v_ich'],['(Zurücktreten)',null]]},
  v_raus:{t:'Die Anweisung trägt meinen Namen. Das heißt nicht, dass sie von mir kam. Der Hebel für Protokoll 07 hängt im Sicherheitsraum.',o:[['Von wem dann?','v_wem'],['(Zurücktreten)',null]]},
  v_wem:{t:'Fragen Sie mich das, wenn Glas und Eis nicht mehr zwischen uns sind.',o:[['(Zurücktreten)',null]]},
  v_ich:{t:'Ich kannte jemanden, der so aussah. Er hat nie so lange gezögert, bevor er etwas fragt.',o:[['Du hast das hier gebaut.','v_bau'],['(Zurücktreten)',null]]}})}
/* ------------------------------------------------------ WRAITHs Aufzeichnung
   Läuft als Vollbild über dem Spiel, die Zeit im Spiel steht so lange. b: Haltung, m: Mundbewegung, sagt: Text mit Stimme */
const EN_FILM=[{b:'unten',s:2.2},{b:'hoch1',s:.35},{b:'hoch2',s:.35},{b:'kam',s:1},
 {b:'kam',m:['kam_a','kam_b'],sagt:'Wenn du das hier siehst, hat die Kryostase funktioniert.'},{b:'kam',s:1.6},{b:'kam',m:['kam_a','kam_b'],sagt:'Du erinnerst dich wahrscheinlich an nichts.'},
 {b:'tuer1',s:.3},{b:'tuer2',s:.3},{b:'tuer3',s:1.3},{b:'tuer2',s:.25},{b:'tuer1',s:.25},{b:'kam',m:['kam_a','kam_b'],sagt:'Das war der Plan.'},{b:'tuer2',s:1.5,schuss:5},
 {b:'kam',m:['kam_a','kam_b'],schuss:3,sagt:'Hör mir genau zu. Was immer sie dir über den Schwarzen Tag erzählen, glaub es nicht einfach.'},
 {b:'tuer1',rot:1,alarm:1,s:1.4},{b:'kam',rot:1,m:['kam_a','kam_b'],sagt:'Und wenn du jemanden namens Veyr findest …'},{b:'kam',rot:1,stoer:1,s:1.9},
 {b:'kam',rot:1,m:['kam_a','kam_b'],stoer:.25,sagt:'… dann frag ihn, warum wir die anderen zurückgelassen haben.'},{b:'tuer3',rot:1,knall:1,s:1.7},{b:'leid',rot:1,s:1.1},{b:'leid',rot:1,m:['leid_a'],sagt:'Es tut mir leid.'},{b:'leid',rot:1,s:1.2},{b:'',s:1.3}],EN_JPG={};
const enJpg=n=>EN_JPG[n]||(EN_JPG[n]=Object.assign(new Image(),{src:'data:image/jpeg;base64,'+BV_FILMBILD[n]}));
function enFilm(){for(const n in BV_FILMBILD)enJpg(n);let e=document.getElementById('bv-film');if(!e){e=document.createElement('div');e.id='bv-film';e.innerHTML='<style>#bv-film{position:fixed;inset:0;background:#030506;display:none;place-items:center;font:600 clamp(18px,1.7vw,32px)/1.4 Bahnschrift,"Segoe UI",sans-serif;color:#eef4f4}#bv-film canvas{position:static;width:min(100vw,177.78vh);height:auto;aspect-ratio:16/9}#bv-film p{position:absolute;left:50%;bottom:7%;transform:translateX(-50%);margin:0;max-width:min(76vw,30em);text-align:center;text-wrap:balance;text-shadow:0 2px 8px #000,0 0 3px #000}#bv-film small{position:absolute;right:2.5vw;bottom:2.5vh;font-size:15px;font-weight:400;color:#b9c6c8}</style><canvas width="960" height="540"></canvas><p></p><small>E überspringt</small>';document.body.insertBefore(e,document.getElementById('menu'))}
  e.style.display='grid';for(const k in keys)keys[k]=false;mouse=false;sprStopp();ton('relais',undefined,0,0,{v:.8});EN.film={e,g:e.querySelector('canvas').getContext('2d'),i:-1,t:0,s:0,u:0,ruck:0};enFilmNext()}
function enFilmNext(){const F=EN.film;if(++F.i>=EN_FILM.length)return enFilmAus(true);const q=EN_FILM[F.i];F.t=0;F.s=q.s||1+q.sagt.length*.066;F.e.querySelector('p').textContent=q.sagt?'„'+q.sagt+'“':'';
  if(q.sagt){const k=sprKey('',q.sagt);if(SPR.ton[k])sprich([k],{da:d=>{if(EN.film===F&&EN_FILM[F.i]===q)F.s=d+.35}})}
  for(let i=0;i<(q.schuss||0);i++)setTimeout(()=>{if(EN.film===F)ton('gewehr_fern',undefined,0,0,{v:.5,r:.9+R()*.2})},250+i*(130+R()*190));
  if(q.alarm)ton('hupe',undefined,0,0,{v:.45,r:.8});if(q.knall){ton('explosion',undefined,0,0,{v:1,r:.6});F.ruck=1}if(q.stoer)ton('funk',undefined,0,0,{v:.6})}
function enFilmAus(fertig){const F=EN.film;if(!F)return;EN.film=null;F.e.style.display='none';sprStopp();if(fertig){const neu=!HABE.bv_video;HABE.bv_video=true;merke();if(neu){merk('Die Aufzeichnung',HABE.bv_veyr?'Das war ich. Ich habe mir gesagt, ich soll Veyr nach den anderen fragen. Er liegt in Kapsel 12.':'Das war ich. Ich kenne die Stimme, aber nicht den Mann. Er nennt einen Namen: Veyr.');say(HABE.bv_veyr?'Das warst du. Und Veyr liegt zwanzig Schritte von hier im Eis.':'Das warst du.',5)}}}
// Statt der Spielzeit, siehe frame() in memento-mori.html
function enFilmBild(ms){const F=EN.film,dt=Math.min(.1,ms/1000);F.t+=dt;F.u+=dt;if(F.t>F.s){enFilmNext();if(!EN.film)return}const q=EN_FILM[F.i],g=F.g,W0=960,H0=540;F.ruck=Math.max(0,F.ruck-dt*1.1);
  g.globalAlpha=1;g.fillStyle='#050809';g.fillRect(0,0,W0,H0);const laut=q.m&&F.t<F.s-.4,n=Math.floor(F.t*8.5),b=laut?[q.b,...q.m][(n*7+F.i+(n>>2))%(q.m.length+1)]:q.b,st=q.stoer||(R()<.012?.3:0),rot=q.rot&&Math.sin(F.u*7)>-.1?1:0;
  if(b){const im=enJpg(b+rot),k=1.04,dx=(R()-.5)*40*F.ruck,dy=(R()-.5)*46*F.ruck;if(im.complete&&im.width){g.filter=rot?'saturate(.75) contrast(1.15)':'saturate(.35) contrast(1.15) brightness(1.05)';g.drawImage(im,-W0*.02+dx,-H0*.02+dy,W0*k,H0*k);g.filter='none';
    if(st)for(let i=0;i<14*st+2;i++){const y=R()*H0,h=4+R()*34;g.drawImage(F.g.canvas,0,y,W0,h,(R()-.5)*170*st,y,W0,h)}}}
  g.globalAlpha=b?.1+st*.4:.8;for(let i=0;i<(b?500:1400);i++){const v=R()*230|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(R()*W0,R()*H0,b?3:9,b?2:3)}
  g.globalAlpha=.2;g.fillStyle='#000';for(let y=0;y<H0;y+=4)g.fillRect(0,y,W0,2);g.globalAlpha=.06;g.fillStyle='#fff';g.fillRect(0,(F.u*.22%1.2-.2)*H0,W0,70);g.globalAlpha=1;
  g.font='600 20px Consolas,monospace';g.textBaseline='top';g.fillStyle='#e8f0f0';g.textAlign='left';g.fillText('KAM 05  LEITSTAND',28,24);g.textAlign='right';g.fillText('03.11.2079  04:'+(17+Math.floor(F.u/60))+':'+String(Math.floor(F.u%60)).padStart(2,'0'),W0-28,24);if(F.u%1.2<.7){g.fillStyle='#ff4a3a';g.beginPath();g.arc(35,62,7,0,7);g.fill()}}
document.addEventListener('keydown',e=>{if(!EN.film||!running)return;if(e.code==='Escape')return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&e.code==='KeyE'&&EN.film.u>.6)enFilmAus(true)},true);
