'use strict';
/* Der rote Faden nach dem Bunker. Sieben Lichter am schwarzen Turm, sieben Personen, sieben Orte.
   Jeder hält ein Stück deiner Erinnerung. Was du dort erfährst, sagt dir, warum du zum nächsten musst.
   Der Stand ergibt sich immer aus HABE.eden und HABE.vesper, hier wird nichts doppelt gezählt.
   mission: 0 Bunker, 8 Hauptgeschichte, 11 freies Tal */
const FD={k:-1,t:0,szene:null,wand:{},stuhl:null,film:0,nr:0};
const FD_LEUTE=[
 {name:'Father Malach',ort:'Eden',titel:'Der Hirte',bild:[.66,.53,.27]},
 {name:'Evelyn Cross',ort:'Neonhafen',titel:'Konto 714',bild:[.62,.08,.32]},
 {name:'Marcus Voss',ort:'Costa Ferrum',titel:'Die stumme Fähre',bild:[.16,.26,.36]},
 {name:'Viktor Rane',ort:'Gläserne Wüste',titel:'Flug 207',bild:[.45,.33,.16]},
 {name:'Helena Ward',ort:'Helios',titel:'Eine von uns bleibt am Netz',bild:[.74,.76,.72]},
 {name:'Elias Kane',ort:'Unterstadt',titel:'Der Mann ohne Namen',bild:[.11,.45,.35]},
 {name:'Director Hollow',ort:'Obelisk',titel:'Der siebte Stuhl',bild:[.08,.08,.1]}];
const KAP=['Der Bunker',...FD_LEUTE.map(p=>p.ort+' · '+p.name),'Freies Tal'];
const FD_LICHT=['morgen','morgen','tag','gold','tag','gold','abend','nacht','gold'];
function fdKap(){
  if(!HABE.wach)return 0;const e=HABE.eden||{},v=HABE.vesper||{};
  return!e.ende?1:!v.kai?2:!v.brief?3:!v.band?4:!v.kern?5:!v.strom?6:!v.ende?7:8;
}
// Zähler für Lieferungen und Schichten im Tal
const fdSchicht=()=>mission<8?mission:2+fdKap();
/* ------------------------------------------------------------- Aufträge
   Oben steht, zu wem es geht, darunter warum und was als Nächstes zu tun ist */
const FD_WARUM=['',
 'Er war dabei, als sie dich hingelegt haben. Er wohnt am nächsten.',
 'Flug 207 wurde über ein Konto in Neonhafen bezahlt. Zero kennt die Nummer.',
 'Die Fracht von Konto 714 ging zum Westkai. Voss hat sie angenommen.',
 'Flug 207 ist nie angekommen. Rane saß an Bord, und die Blackbox lief mit.',
 'Das Signal, das ihn vom Himmel geholt hat, kam aus Helios. Dort sitzt Ward.',
 'Der Kern aus Helios versorgt die Unterstadt. An ihr hängt das Tor zum Obelisken.',
 'Alle sechs zeigen auf denselben Stuhl. Der Obelisk ist offen.'];
function fdSchritt(){
  const k=fdKap(),e=HABE.eden||{},v=HABE.vesper||{},T=thSchritt(k);if(T)return[T[2],T[3],T[4],T[5]];
  if(k===1){if(!HABE.heim)return['Unten am Hang steht ein Hof. An der Tür klebt ein Zettel in deiner Handschrift.',SITE.home.x-1,SITE.home.z+2,SITE.home.h+5];const[t,x,z]=edenZiel(e);return[t,x,z]}
  if(k===7&&v.vor===undefined&&!HABE.hollow)return['Über den Steg bei Eden zum Archiv.',243,640,25];
  if(k===7)return['Entscheide am Pult. Oder setz dich.',243,632,25];
  const[t,x,z,i]=vsZiel(v);return[t,x,z,i===0?25:i===4&&pl.y<24?14:0];
}
const FD_ZIEL={
  get t(){const k=fdKap();return mission===11||k>7||k<1?'Freies Tal':k===1&&!HABE.heim?'Der Zettel an der Tür':thSchritt(k)?k+' · '+thSchritt(k)[0]:k+' · '+FD_LEUTE[k-1].name+', '+FD_LEUTE[k-1].ort},
  get s(){const k=fdKap();return mission===11||k>7||k<1?'Die sieben Lichter sind beantwortet. Alles andere im Tal wartet noch auf dich. M öffnet Karte und Notizen.':k===1&&!HABE.heim?fdSchritt()[0]:(thSchritt(k)?.[1]||FD_WARUM[k])+'\n► '+fdSchritt()[0]},
  at(){const k=fdKap();if(mission===11||k>7||k<1)return null;const[,x,z,y]=fdSchritt();return{x,y:y||(HM[(z|0)*W+(x|0)]||20)+3,z}}};
/* ----------------------------------------------------------- Aus dem Bunker */
function fdRaus(still){
  HABE.wach=true;mission=8;bro.act=false;bro.weg=true;thD();thStand();WEST07.himmel=(AC?.currentTime||0)+16;
  spStand();seeStand();saveS(1);merke();FD.k=1;
  if(still)return;
  rebuildHome();putTruck(332,822,-.9);setMood('morgen');setGoal();ton('gong',undefined,0,0,{v:.6});
  talk(['Luft. Kalt, aber richtige.',4],['Im See im Norden steht ein schwarzer Turm. Sieben rote Lichter, eins über dem anderen.',6],['Sieben Stühle, sieben Lichter. Sie wissen, dass du wach bist.',5],['Unten am Hang steht ein Hof. Im Fenster brennt Licht.',5]);
  spaeter(1.2,()=>fdTurmblick(6));
}
// Kurzer Blick auf den Turm. Läuft von allein zurück
function fdTurmblick(s){
  if(KAM.an||drive||DLG||FLIEG.an||GF.an)return false;
  KAM.y=[pl.yaw,pl.pitch];KAM.l=[[296,86,812,243,82,634,'Der schwarze Turm']];KAM.i=0;KAM.an=true;const k=KAM.l[0];
  pl.yaw=Math.atan2(-(k[3]-k[0]),-(k[5]-k[2]));pl.pitch=Math.atan2(k[4]-k[1],Math.hypot(k[3]-k[0],k[5]-k[2]));
  const nr=++FD.nr;spaeter(s,()=>{if(nr===FD.nr&&KAM.an&&KAM.l[0][6]==='Der schwarze Turm')kamAus()});return true;
}
/* ------------------------------------------------------------- Erinnerungen
   [wer das war], [Erinnerung], [warum weiter], Belohnung */
const FD_SZENE=[null,
 {wer:()=>({hirte:'Er zählt die Ampullen und nickt.',funk:'Über alle Empfänger laufen jetzt die Namen.',flug:'Sechs Plätze bleiben leer.'})[HABE.eden?.ende]+' Der Hirte heißt nicht Silvan. Auf der Liste unterschreibt er als Father Malach.',
  bild:'Eine Kapelle. Sieben Menschen legen die Hand auf denselben Tisch. Malach segnet sie der Reihe nach. Deine Hand kommt zuletzt.',
  weiter:'Auf der Liste steht auch, wer den Flug bezahlt: ein Konto in Neonhafen. Die Nummer kennt nur die Frau in der Nachtbar, Madame Zero. Aber Neonhafen liegt hinter der Grenze, und die hat Thorn zugemacht.',
  gabe:'mantel'},
 {wer:'Das Konto hat zwei Inhaber. Evelyn Cross, die sich Zero nennt. Und dich.',
  bild:'Cross schiebt dir einen Vertrag hin. Du bezahlst mit allem, was du über den Schwarzen Tag weißt. Du lächelst dabei.',
  weiter:'Bezahlt wurde eine Fracht. Sie ging zum Westkai nach Costa Ferrum, zu Händen von Marcus Voss. Der Lotse dort heißt Ivo.',
  gabe:'konto'},
 {wer:'Unterschrift auf dem Frachtbrief: M. Voss, Küstenwache. Gesehen hat ihn hier keiner. Seine Befehle kommen seit Jahren vom Tonband.',
  bild:'Voss fragt, was er tun soll, wenn die Maschine umkehrt. Du sagst: Dann lass sie nicht landen.',
  weiter:'Flug 207 kam nie an. Die Maschine liegt weit im Osten in der Gläsernen Wüste. Viktor Rane saß an Bord.',
  gabe:'schirm'},
 {wer:'Im Cockpit hängt noch Ranes Jacke. Unter derselben Flugnummer fliegen sie bis heute. Diese Maschine war die erste.',
  bild:'Rane brüllt ins Funkgerät, ihr hättet versprochen, alle mitzunehmen. Deine Stimme antwortet ruhig: Es waren nie alle gemeint.',
  weiter:'Das Signal, das ihn vom Himmel geholt hat, kam aus Helios. Der Ring steht am Stahlwerk. Dort sitzt Helena Ward am Netz.',
  gabe:'rucksack'},
 {wer:'KASTOR hatte ihre Stimme. Helena Ward liegt in Kapsel 22. Wach ist sie hier, im Strom.',
  bild:'Ward weint nicht. Sie sagt: Einer von uns muss am Netz bleiben, sonst sterben die vierundzwanzig. Du hältst sie nicht auf.',
  weiter:'Der Kern gehört in den Verteiler der Unterstadt. An dieser Leitung hängt das Tor zum Obelisken. Elias Kane lebt dort, unter den Namenlosen.',
  gabe:'magazin'},
 {wer:'Lio war Elias Kane. Er hat die Akten der Sieben gelöscht, seine eigene zuerst.',
  bild:'Kane hält dir ein Formular hin. „Und wenn du wiederkommst?“ Du unterschreibst. „Dann sag mir nicht, wer ich war.“',
  weiter:'Der Obelisk ist offen. Der Steg beginnt am Ufer bei Eden. Oben steht der siebte Stuhl.',
  gabe:'granat'}];
// Waffen liegen auf Thorns Geländen. Die Sieben geben, was zu ihnen passt
const FD_GABE={
  mantel:['anzug',-1,'Nela gibt dir den gepanzerten Mantel ihres Bruders. Er fängt die Hälfte ab.'],
  konto:[null,-1,'Zero zahlt dir deinen Anteil von Konto 714 aus. 300 Mark.',300],
  schirm:['schirm',-1,'In der Frachtkiste liegt ein Fallschirm. Er öffnet sich, wenn du tief fällst.'],
  rucksack:['rucksack',-1,'Ranes Raketenrucksack funktioniert noch. Halt in der Luft die Leertaste.'],
  magazin:['magazin',-1,'Wards Werkbank steht noch. Deine Magazine fassen jetzt mehr.'],
  granat:[null,2,'Die Namenlosen geben dir ihren Granatwerfer. Sie brauchen ihn nicht mehr.']};
function fdGabe(k,still){
  const g=FD_GABE[k];if(!g)return;const[id,wp,t,mark]=g,neu=wp>=0?!pl.has[wp]:!id||!HABE[id];
  if(wp>=0){pl.has[wp]=true;vor[wp]=VORR[wp]}if(id){if(id==='magazin'&&!HABE.magazin)magazin();HABE[id]=true;for(const o of ITEMS)if(o.id===id)o.weg=true}
  if(still)return;if(neu){GELD.n+=mark||0;talk([t,6]);if(wp>=0&&!drive)pl.wp=wp}else{GELD.n+=100;talk(['Dazu 100 Mark für den Weg.',3])}weap();
}
function fdSzene(k){
  const S=FD_SZENE[k];if(!S)return;const p=FD_LEUTE[k-1],wer=typeof S.wer==='function'?S.wer():S.wer;
  FD.film=13;blend=1.4;blendC=[1,.94,.82];ton('gong',undefined,0,0,{v:.55});ton('energie',undefined,0,0,{v:.5,r:.5});
  talk([wer,7],['Erinnerung   ·   '+S.bild,9]);
  merk('Erinnerung '+k+' · '+p.name,S.bild+' '+S.weiter);
  spaeter(.6,vsSignal);
  spaeter(17,()=>{if(!fdRuhe())return;talk(['Am schwarzen Turm wird das '+['erste','zweite','dritte','vierte','fünfte','sechste'][k-1]+' Licht blau.',4]);fdTurmblick(4.2)});
  talk([S.weiter,9]);fdGabe(S.gabe);
  }
const fdRuhe=()=>pl.hp>0&&!fin&&!foes.some(e=>e.hp>0&&!e.ziv&&e.alert>0&&e.see);
function fdStep(dt){
  if(FD.film>0){FD.film-=dt;const a=clamp(Math.min((13-FD.film)*.8,FD.film*.5),0,1);cv.style.filter=FD.film>0?`sepia(${(.75*a).toFixed(2)}) saturate(${(1-.35*a).toFixed(2)}) contrast(${(1+.12*a).toFixed(2)})`:''}
  if((FD.t-=dt)>0)return;FD.t=.3;if(mission!==8||wiese)return;
  const s=FD_ZIEL.t+FD_ZIEL.s;if(s!==FD.text){FD.text=s;setGoal()}
  const k=fdKap();
  // Oben im Archiv: der Stuhl
  if(k===7&&!HABE.hollow&&pl.y>18&&pl.y<34&&Math.hypot(pl.x-243,pl.z-636)<8.5){HABE.hollow=true;merke();FD.film=13;blend=1;blendC=[1,.94,.82];ton('gong',undefined,0,0,{v:.7,r:.7});
    talk(['In der Mitte steht der siebte Stuhl. DIRECTOR HOLLOW. Das Leder ist abgewetzt. Es passt dir.',7],['Erinnerung   ·   Sechs Stimmen haben ASCENSION freigegeben. Alle sehen dich an. Du sagst Ja.',8],['Hollow war kein siebter Mann. Hollow war dein Titel.',6],['Drei Pulte. Und der Stuhl.',4]);
    merk('Erinnerung 7 · Director Hollow','Du warst der siebte. Deine Stimme hat den Schwarzen Tag ausgelöst. Danach hast du dich löschen lassen.')}
  if(k<=FD.k||DLG||drive||KAM.an||lines.length||sayT>0&&FD.k>0)return;
  const alt=FD.k;FD.k=k;saveS(k);merke();setGoal();if(alt>0&&k>1&&k<8)fdSzene(k-1);
}
/* ------------------------------------------------------------------ Das Ende */
const FD_ENDE={
  namen:['REDEMPTION','Alle bekommen ihre Erinnerung zurück. Auch die Sieben. Auch du.'],
  verkauf:['ASCENSION','Die Erben haben jetzt alles. Sie wissen, wo du wohnst, und bald auch, wer du morgen bist.'],
  aus:['BLACK VEIL','Die Leitung ist tot. Niemand wird je erfahren, was du getan hast. Du auch nicht.'],
  stuhl:['VENGEANCE','Der Stuhl erinnert sich an dein Gewicht. Sechs Lichter werden rot. Diesmal gehorchen sie.']};
function fdEnde(k){
  const d=HABE.vesper,e=HABE.eden||{},Z=[],q=(t,s=6)=>Z.push([t,s]),m=Math.max(1,Math.round((performance.now()-t0Game)/60000));
  q(FD_ENDE[k][1],8);
  q({funk:'In Eden hängt die Liste an jeder Tür. Nelas Vater deckt wieder für drei.',hirte:'Eden schläft gut. Die Klinik hat Insulin für zwei Winter.',flug:'Flug 207 startet noch jeden Donnerstag. Er ist leer.'}[e.ende]||'Eden wartet.',7);
  q(d.kern==='ganz'?'Helios brennt ruhig. Manchmal flackert der Ring, als würde jemand grüßen.':'Helios steht still. Aus den Lautsprechern kommt kein Wort mehr.',6);
  q({wasser:'In der Unterstadt läuft Wasser. Zwölf Kapseln bleiben kalt.',schlaf:'Zwölf Namenlose sind wach. Sie holen das Wasser von oben, zu Fuß.',beide:'In der Unterstadt läuft Wasser, und zwölf Betten sind leer.'}[d.strom],6);
  if(thSchluss(k))q(thSchluss(k),6);const r=ratEnde();if(r)q(r,6);
  q(HABE.tief?.ende==='aus'?'Im Bunker antwortet niemand mehr.':'Im Bunker zählt ELIC weiter Herzschläge. Deiner fehlt ihr.',6);
  q('MEMENTO MORI   ·   '+FD_ENDE[k][0]+'   ·   '+m+' Minuten',8);q('Du kannst weiterspielen. Das ganze Tal steht offen.',5);
  ended=true;lines=[];mission=11;FD.k=8;saveS(8);setMood(k==='namen'?'morgen':k==='aus'?'nacht':k==='stuhl'?'abend':'gold');setGoal();merke();
  ton('gong',undefined,0,0,{v:1,r:.6});vsSignal();FD.film=0;cv.style.filter='';spaeter(1,()=>{fdTurmblick(9)});talk(...Z);
}
// Farbe der Lichter am Turm: rot offen, blau beantwortet
function fdLichtMat(i){const v=HABE.vesper||{},n=fdKap();if(v.ende==='aus')return DGLASS;if(v.ende==='stuhl')return NEON;return v.ende||i<n-1?NEONB:NEON}
/* ------------------------------------------------------------- Die Wand im Hof */
D_.wand={s:()=>HABE.heim?'a':'neu',n:{
  neu:{t:'Sieben Fotos, mit rotem Faden verbunden. Deine Handschrift, aber älter. „Wenn du das liest, bist du wieder wach. Sie haben sich dein Gedächtnis geteilt. Hol es dir oder lass es. Ich habe mich nie einigen können.“ Darunter liegt eine Pistole.',f:()=>{if(HABE.heim)return;HABE.heim=true;if(!HABE.pistole)gibt(3,'pistole');merke();setGoal();merk('Die Wand im Hof','Malach in Eden, Cross in Neonhafen, Voss in Costa Ferrum, Rane in der Gläsernen Wüste, Ward in Helios, Kane in der Unterstadt. Unter dem siebten Foto steht Hollow. Es ist leer.')},
    o:[['Wer sind die auf den Fotos?','wer'],['Wo fange ich an?','an']]},
  wer:{t:'Father Malach. Evelyn Cross. Marcus Voss. Viktor Rane. Helena Ward. Elias Kane. Auf dem siebten Bild ist niemand. Darunter steht: Director Hollow.',o:[['Und der Zeitungsausschnitt daneben?','thorn'],['Wo fange ich an?','an'],['(Gehen)',null]]},
  thorn:{t:'Thorn, Bergbau. Er steht vor seinem Turm und lacht nicht. Am Rand in deiner Schrift: „Der Wärter. Ihm gehört hier nichts. Er behält das Tal, solange ich schlafe. Wenn das erste Licht blau wird, schickt er seine Leute.“',o:[['Wo fange ich an?','an'],['(Gehen)',null]]},
  an:{t:'Beim ersten Foto steckt eine Nadel im Kartenrand. Eden, gleich nördlich am Ufer. „Malach war als Erster dabei. Er redet gern. Frag zuerst Nela in der Klinik.“ Vor dem Haus steht ein Truck. Der Schlüssel hängt an der Wand.',o:[['(Gehen)',null]]},
  a:{t:()=>{const k=fdKap();return k>7?'Alle sieben Fäden sind gelöst. Unter dem leeren Foto steht jetzt dein Name.':(k>1?FD_LEUTE.slice(0,k-1).map(p=>p.name.split(' ').pop()).join(', ')+(k>2?' sind':' ist')+' durchgestrichen. ':'')+'Der nächste Faden führt nach '+FD_LEUTE[k-1].ort+'. '+FD_WARUM[k]},o:[['Wer sind die auf den Fotos?','wer'],['(Gehen)',null]]}}};
function fdWand(){
  const s=SITE.home;if(mission<8||Math.abs(s.x-cx0)+Math.abs(s.z-cz0)>200)return;
  const z=s.z-11.6,y=s.h+6,x0=s.x-8,n=fdKap(),w=(x,h,a,b,c,e,q,t=0)=>cube(x0+x,y+h,z+t,a,b,.12,q||QT,c,e||0),P=[[1,1.7],[5,2.3],[9,2.3],[13,1.7],[3,-1.4],[11,-1.4],[7,-.3]];
  w(7,.1,21.5,8.8,PAL[WOOD]);
  for(let i=0;i<7;i++){const[x,h]=P[i],p=FD_LEUTE[i],leer=i===6;w(x,h,2.2,2.6,[.86,.82,.7],.12,null,.15);w(x,h+.2,1.8,1.8,leer?[.12,.12,.13]:[.32,.36,.36],0,null,.21);
    if(!leer||n>7){w(x,h-.25,1.25,.8,p.bild,0,null,.25);w(x,h+.45,.62,.68,[.62,.42,.30],0,null,.25);w(x,h+.85,.7,.2,[.12,.09,.07],0,null,.27)}
    w(x,h+1.25,.2,.2,[.9,.1,.08],.3,null,.3);
    if(i<n-1)for(const a of[.785,-.785])w(x,h,.2,3.2,[1,.08,.05],1,qz(a),.34);
    if(i<6){const[u,v]=P[6],dx=u-x,dy=v+1.25-h-1.25,l=Math.hypot(dx,dy);cube(x0+x+dx/2,y+h+1.25+dy/2,z+.32,.09,l,.05,qz(-Math.atan2(dx,dy)),i===n-1?[1,.62,.1]:[.8,.05,.04],i===n-1?1.4:.3)}}
}
/* --------------------------------------------- Sie wissen, wer sie waren */
function fdInit(){
  const zu=['(Gehen)',null],da=(id,von,frage,text)=>{const D=D_[id];if(!D)return;D.n.faden={t:text,o:[zu]};for(const k in D.n)if(k!=='faden'&&(k==='s0'||k===D.s()||['a','weg','fertig'].includes(k)))D.n[k].o.unshift([frage,'faden',null,von])};
  da('hirte',()=>fdKap()>1,'Father Malach.','So hat mich seit hundert Jahren niemand genannt. Du hast mir das Tal geschenkt, damit ich schweige. Ich habe geschwiegen. Frag Cross, was sie dafür bekommen hat.');
  da('zero',()=>fdKap()>2,'Evelyn Cross.','Leise. Cross ist tot, das steht in den Büchern. Ich habe dein Gedächtnis nicht gestohlen. Du hast es eingezahlt.');
  da('lotse',()=>fdKap()>2,'Wer ist Marcus Voss?','Eine Stimme auf einem Band. Mein Vater hat ihn noch fluchen hören. Seitdem sagt er jeden Morgen denselben Satz: Nichts landet ohne meine Erlaubnis.');
  da('lio',()=>fdKap()>6,'Elias Kane.','Kann sein. Ich habe ihn weggegeben, zusammen mit eurem. Sag dem, der oben auf dem Stuhl sitzt, es tut mir nicht leid. … Ach so. Du bist das.');
  da('archivar',()=>fdKap()>6,'Wer ist Hollow?','Ein Titel. Wer auf dem Stuhl sitzt, heißt so. Der letzte ist vor hundertfünfzehn Jahren aufgestanden und hat sich schlafen gelegt.');
  // Der Stuhl im Obelisken ist die vierte Wahl
  const c=pult('knopf','vs_stuhl','Der siebte Stuhl',243.5,23.6,636,'s',{schild:{},c:[1,.16,.08],f:()=>vsEnde(3)});c.at=idx(243,20,636);
}
function fdBild(){
  fdWand();
  if(!RI.vao||Math.hypot(cx0-243,cz0-634)>60||cy0>60)return;
  FD.stuhl=riTeil(FD.stuhl,'stuhl07',[243.5,21,634.2],RIQ.s,.72);
}
/* ----------------------------------------------- Kapitelwahl und Weiterspielen */
function fdStand(n){
  // Beim Weiterspielen passt der Stand schon. Bei der Kapitelwahl wird er so gesetzt, wie er dort gewesen wäre
  if(!HABE.wach||!HABE.tief?.ende){HABE.kryo=HABE.bv_frei=HABE.bv_west=HABE.bv_tor=HABE.auf_kryogen=HABE.auf_stollen=true;const d=HABE.tief||(HABE.tief={wege:[0,0,0,0],wort:0});Object.assign(d,{karte:1,op:1,probe:1,code:1,auf4:1,band:1,kalt:1,rettung:1});d.ende=d.ende||'wache'}
  HABE.wach=true;if(fdKap()===n){if(n>1)HABE.heim=true;return}
  const e=HABE.eden=n>1?{start:true,grab:true,liste:true,...HABE.eden}:{},v=HABE.vesper=n>2?{...HABE.vesper}:{};delete HABE.hollow;
  if(n>1){HABE.heim=true;e.ende=e.ende||'funk'}else delete HABE.heim;
  if(n>2){v.start=v.code=v.kai=true}if(n>3){v.kurs=v.kurs||'umweg';v.brief=true}else{delete v.brief;delete v.kurs}
  if(n>4)v.band=true;else{delete v.band;delete v.bake}if(n>5){v.kastor=true;v.kern=v.kern||'ganz'}else{delete v.kastor;delete v.sieg;delete v.kern}
  if(n>6)v.strom=v.strom||'beide';else{delete v.strom;delete v.wahl}if(n>7)v.ende=v.ende||'namen';else{delete v.ende;delete v.vor}
}
// Freie, ebene Stelle in der Nähe
function fdPlatz(x,z,r,ab=0){
  for(let q=ab;q<70;q+=2)for(let i=0;i<Math.max(1,q);i++){const a=i/Math.max(1,q)*6.2832,u=Math.round(x+Math.cos(a)*q),w=Math.round(z+Math.sin(a)*q),h=HM[w*W+u];if(h<WL)continue;let ok=true;
    for(let c=-r;c<=r&&ok;c+=2)for(let b=-r;b<=r&&ok;b+=2){const j=(w+c)*W+u+b;if(Math.abs(HM[j]-h)>1||V[idx(u+b,HM[j]+2,w+c)]||V[idx(u+b,HM[j]+6,w+c)])ok=false}
    if(ok)return[u+.5,w+.5,h]}
  return[x,z,HM[(z|0)*W+(x|0)]];
}
const FD_START=[null,[306,808],[336,806],[1262,1530],[1100,1560],[1770,800],[1628,1120],[1266,748],[250,735]];
function fdJournal(add){
  add('Die Sieben','b');const n=mission===11&&HABE.vesper?.ende?8:fdKap();
  FD_LEUTE.forEach((p,i)=>add((i<n-1?'✓  ':i===n-1&&n<8?'►  ':'     ')+(i===6&&n<7&&!HABE.tief?.band?'?':p.name+' · '+p.ort)));
  if(n>0)thJournal(add);
  if(n>0&&n<8){add('Warum jetzt '+FD_LEUTE[n-1].ort,'b');add(FD_WARUM[n]);if(thSchritt(n))add(thSchritt(n)[1])}
}
