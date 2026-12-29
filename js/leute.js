'use strict';
/* Leute, Gespräche, Handel, Bruder-Befehle */
let DLG=null,NPC={};
function mensch(id,name,x,y,z,ves,coat,o){const e={x,y,z,vx:0,vy:0,vz:0,yaw:0,hp:60,k:'ziv',ziv:true,id,name,alert:0,sus:0,cool:1,walk:0,tx:x,tz:z,wait:9,see:false,ground:true,side:1,ves,coat,hx:x,hz:z,...o};let t=0;while(hitBox(e.x,e.y+.02,e.z,1.4,7.4,bodies)&&t++<80){const a=t*2.4,q=1+t*.35;e.x=x+Math.cos(a)*q;e.z=z+Math.sin(a)*q;if(!o||!o.fest)e.y=HM[(e.z|0)*W+(e.x|0)]+.02}e.hx=e.x;e.hz=e.z;foes.push(e);NPC[id]=e;return e}
function initLeute(){const g=(x,z)=>HM[z*W+x]+.02;mensch('jule','Jule, Mechanikerin',324,g(324,800),800,[.20,.34,.44],[.50,.20,.08]);mensch('anselm','Pfarrer Anselm',742,g(742,846),846,[.05,.05,.06],[.55,.55,.55]);mensch('kant','Kant, Händler',842,g(842,784),784,[.24,.05,.10],[.06,.06,.07]);mensch('thees','Bürgermeister Thees',790,g(790,824),824,[.30,.30,.36],[.60,.58,.54]);mensch('hinnerk','Hinnerk, Fischer',524,g(524,893),893,[.62,.50,.12],[.70,.70,.68]);mensch('voss','Dr. Selma Voss, Reaktoringenieurin',737,WK.g+13.02,918,[.78,.78,.76],[.12,.09,.07],{fest:true});
  const G=WK.g+.02;for(const[x,z,r,y]of[[740,901,14],[716,900,12],[765,902,10],[754,962,10],[788,924,8],[730,945,5],[708,955,3],[768,930,5],[752,925,3],[712,922,5],[726,918,8,WK.g+13.02],[714,918,5,WK.g+13.02],[694,940,3],[692,953,6]]){const e={x,y:y||G,z,vx:0,vy:0,vz:0,yaw:rnd()*6,hp:100,k:'werk',alert:0,sus:0,cool:1,walk:0,tx:x,tz:z,wait:rnd()*4,see:false,ground:true,side:1,home:{x,z,r},ves:[.12,.20,.30],coat:[.75,.62,.10]};if(!hitBox(x,e.y,z,1.4,7.4,bodies))foes.push(e)}}
const geh=id=>{const e=NPC[id];if(e){e.alert=30;e.fz=null}},weg=id=>!NPC[id]||NPC[id].hp<=0,gibt=(wp,id)=>{HABE[id]=true;pl.has[wp]=true;pl.wp=wp;weap();ton('leder',undefined,0,0);merke()},kauf=(n,p)=>{if(GELD.n<p)return false;GELD.n-=p;HABE[n]=true;ton('muenze',undefined,0,0,{v:.8});merke();return true};
const D_={
jule:{s:()=>RUF.ehre<-24?'kalt':HABE.jule?'wieder':'neu',n:{
  neu:{t:'Mach die Tür zu. Dein Bruder war eben auf dem Kanal. Er hat sie vor dir gewarnt. Jetzt zählt da einer die Wachen durch.',o:[['Wer hat Thorn gesagt, wann ich weg bin?','krahl'],['Hast du etwas gefunden?','fund'],['Wie viele Wachen?','frueher']]},
  frueher:{t:'Bei vierundzwanzig hab ich aufgehört. Einer hat gefragt, ob es dich wirklich gibt. Danach hat keiner mehr etwas gesagt. Meine Großmutter hat Baba Jaga gesagt und das Licht angelassen.',o:[['Lass den Funk an. Ich will hören, wann sie wieder zählen.','fund',()=>{RUF.angst+=2}],['Und du? Lässt du das Licht an?','fund',()=>{RUF.angst+=1;RUF.ehre+=2}]]},
  krahl:{t:'Er wusste, dass du an dem Abend nicht im Haus bist. Das hat ihm jemand gesagt. Jemand, der dich kennt. Ich war’s nicht. Aber denk darüber nach.',o:[['Wer?','wer'],['Hast du etwas gefunden?','fund']]},
  wer:{t:'Frag im Dorf den Pfarrer. Bei dem reden sie alle.',o:[['Hast du etwas gefunden?','fund']]},
  fund:{t:'Deine Pistole. Die Blechdose unter der Diele hat den Brand überstanden. Dein Bruder hat alle paar Monate nachgesehen, ob sie noch da liegt. Er hat schlecht geschlafen, wenn du nachts draußen warst.',f:()=>{if(!HABE.pistole)gibt(3,'pistole');else vor[3]+=45;HABE.jule=true;merke()},o:[['Mit Recht.','rat'],['Danke, Jule.','rat',()=>{RUF.ehre+=1}]]},
  rat:{t:'Im Sägewerk stehen Benzinkanister. Und wenn du im Steinbruch bist: Im Schweißerlager liegt eine Brennerdüse. Bring sie mir, dann baue ich dir etwas, das man von Weitem riecht. Und nimm dein kleines Gerät mit, das mit den Klemmen. Thorn hat vier Türen mit Zahlenfeld. Eine davon kennst du von innen.',o:[['Verstanden.',null]]},
  wieder:{t:()=>HABE.duese&&!HABE.flamme?'Ist das die Düse? Her damit.':HABE.flamme?'Er läuft auf Benzin. Du füllst ihn am Truck oder hier am Hof auf. Und halt ihn nie gegen den Wind.':'Und? Hast du die Brennerdüse aus dem Steinbruch?',o:[['Hier ist die Düse.','flamme',()=>gibt(6,'flamme'),()=>HABE.duese&&!HABE.flamme],['Wer hat mich verraten?','wer'],['Ich muss weiter.',null]]},
  flamme:{t:'Zwei Schläuche, ein alter Tank, eine schlechte Idee. Ein Flammenwerfer. Holz brennt, Dächer brennen, Gras auch. Steh nicht drin.',o:[['Perfekt.',null]]},
  kalt:{t:'Ich hab gehört, was du getan hast. Das waren keine von Thorns Leuten. Geh.',o:[['Ich habe getan, was nötig war.',null],['Es tut mir leid.','sorry',()=>{RUF.ehre+=6}]]},sorry:{t:'Sag das denen, nicht mir. … Komm wieder, wenn du es ernst meinst.',o:[['(Gehen)',null]]}}},
anselm:{s:()=>HABE.karte?'nach':'neu',n:{
  neu:{t:'Ein Mann mit so viel Asche am Mantel kommt entweder zur Beichte oder zur Beerdigung.',o:[['Wer hat mich an Thorn verkauft?','wer'],['Ich will beichten.','beichte'],['Wie komme ich ins Seewerk?','werk']]},
  wer:{t:'Er hat mich gefragt, ob es Sünde ist, den schwarzen Mann zu verraten. Er hatte sein Leben lang Angst vor ihm. Er hat im Zimmer nebenan geschlafen. Ihr habt dieselben Augen.',o:[['Mein Bruder.','bruder'],['Du lügst.','luege']]},
  bruder:{t:'Sie haben ihn trotzdem eingesperrt. Verrat zahlt sich bei Thorn für niemanden aus. Was du daraus machst, liegt bei dir.',f:()=>{HABE.verrat=true;merke()},o:[['Wie komme ich ins Seewerk?','werk'],['Ich entscheide, wenn ich ihn sehe.',null]]},
  luege:{t:'Ich wünschte, es wäre so.',f:()=>{HABE.verrat=true;merke()},o:[['Wie komme ich ins Seewerk?','werk'],['(Gehen)',null]]},
  beichte:{t:'Ich höre.',o:[['Hollenbach. Ich war wegen zwölf Männern da. Siebzehn Häuser standen im Weg.','holl',()=>{RUF.ehre+=8}],['Ich bereue nichts. Ich zähle nur.','stolz',()=>{RUF.angst+=5;RUF.ehre-=4}]]},
  holl:{t:'Im Winter siebenundachtzig. Ich habe danach die Kerzen aufgestellt. Eine brennt heute noch, für eine Frau am Küchenfenster. Bitte blas sie nicht aus.',o:[['Wie komme ich ins Seewerk?','werk'],['Amen.',null]]},stolz:{t:'Dann bete ich für die, die dir im Weg stehen.',o:[['Tu das.',null],['Wie komme ich ins Seewerk?','werk']]},
  werk:{t:'Meine Schwester arbeitet dort in der Warte, Selma Voss. Nimm ihre Karte. Die Stahltür an der Westseite, zum See hin. Und bitte: Sie kann nichts dafür.',f:()=>{HABE.karte=true;ton('papier',undefined,0,0);merke()},o:[['Ihr passiert nichts.',null,()=>{RUF.ehre+=2}],['Wir werden sehen.',null]]},
  nach:{t:()=>WS.tot?'Der Himmel ist gelb. Warst du das?':'Die Karte öffnet die Westtür. Pass auf meine Schwester auf.',o:[['Wer hat mich verraten?','wer'],['(Gehen)',null]]}}},
kant:{s:()=>'neu',n:{
  neu:{t:()=>'Im Laden wird nicht geschossen, das ist die einzige Regel. Du hast '+GELD.n+' Mark. '+(RUF.angst>15?'Und einen Namen, bei dem meine Kunden die Straßenseite wechseln.':'Was darf es sein?'),o:[['Anzug mit Panzereinlage, 300 Mark','ok',()=>kauf('anzug',300),()=>!HABE.anzug&&GELD.n>=300],['Große Magazine, 200 Mark','ok',()=>{if(kauf('magazin',200))magazin()},()=>!HABE.magazin&&GELD.n>=200],['Strahlenschutz fürs Werk, 120 Mark','ok',()=>kauf('schutz',120),()=>!HABE.schutz&&GELD.n>=120],['Was kostet alles so?','preis',null,()=>GELD.n<300],['Erzähl mir von Thorn.','krahl'],['Später.',null]]},
  ok:{t:'Sitzt wie angegossen. Noch etwas?',o:[['Zeig noch einmal her.','neu'],['Das war alles.',null]]},
  preis:{t:'Anzug 300, damit steckst du doppelt so viel ein. Große Magazine 200. Strahlenschutz 120. Geld tragen Thorns Leute bei sich, und die brauchen es ja bald nicht mehr.',o:[['Verstanden.','neu'],['Später.',null]]},
  krahl:{t:'Neunter Stock. Im siebten ist der Schaltraum: Musik, Licht, Fahrstuhl, Durchsagen. Und ein roter Knopf, über den hier niemand gern spricht. Unter manchen Häusern liegt mehr als ein Keller.',o:[['Interessant.','neu'],['Später.',null]]}}},
thees:{s:()=>HABE.thees?'nach':'neu',n:{
  neu:{t:'Bitte. Ich habe Familie. Ich habe nur gestempelt, was Thorn mir hingelegt hat. Ein Totenschein, eine Unterschrift. Du standest schon auf der Liste, bevor es gebrannt hat.',o:[['Du hast mich für tot erklärt.','tot'],['Wer hat noch unterschrieben?','wer']]},
  wer:{t:'Dein Bruder. Als Erbe. Er hat gezittert. Ich glaube, er wusste nicht, was danach kommt.',f:()=>{HABE.verrat=true;merke()},o:[['Du hast mich für tot erklärt.','tot']]},
  tot:{t:'Was willst du? Ich gebe dir alles, was in der Gemeindekasse liegt.',o:[['Geh zum Rathaus und mach es rückgängig. Öffentlich.','gut',()=>{HABE.thees=1;RUF.ehre+=12;merke()}],['Gib mir das Geld. Und dann verschwinde aus der Stadt.','geld',()=>{HABE.thees=2;GELD.n+=400;RUF.angst+=6;RUF.ehre-=5;merke()}],['Ab heute arbeitest du für mich.','mein',()=>{HABE.thees=3;GELD.n+=150;RUF.angst+=10;merke()}]]},
  gut:{t:'Das … ja. Ja, das mache ich. Danke. Danke.',o:[['Geh.',null]]},geld:{t:'Hier. Vierhundert. Sie sehen mich nie wieder.',o:[['Lauf.',null,()=>geh('thees')]]},mein:{t:'Für dich. Natürlich. So wie vorher für ihn.',o:[['Genau so.',null]]},
  nach:{t:()=>HABE.thees===3?'Die Stempel liegen bereit. Sag nur, wessen Haus.':'Im Rathaus hängt es jetzt aus: Du lebst.',o:[['Gut.',null]]}}},
hinnerk:{s:()=>'neu',n:{neu:{t:'Pscht. Du verscheuchst mir die Hechte. Seit das Seewerk läuft, ist der See warm, da beißen sie auch im Winter.',o:[['Wie komme ich ungesehen ins Seewerk?','werk'],['Was passiert, wenn dem Werk das Wasser fehlt?','wasser'],['Petri Heil.',null]]},werk:{t:()=>mission<7?'Im Moment gar nicht. Thorn hat eine Stahlwand quer durchs Wasser gezogen. Sogar die Hechte müssen außen herum. Das Tor will seine Karte.':'Vom Wasser. Die Stahlwand im See ist wieder weg, wer schwimmt schon rüber. Am Pumpenhaus vorbei, dann bist du an der Westtür. Nachts sehen die gar nichts.',o:[['Was passiert, wenn dem Werk das Wasser fehlt?','wasser'],['Danke, Hinnerk.',null,()=>{if(!HABE.hinnerkDank){HABE.hinnerkDank=true;RUF.ehre++}}]]},wasser:{t:'Dann wird’s heiß, dann wird’s heller, dann wird’s dunkel. Zwei Pumpen, mein Freund. Fällt eine aus, geht es noch. Fallen beide aus, geh angeln, und zwar weit weg.',o:[['Wie komme ich hinein?','werk'],['Gut zu wissen.',null]]}}},
voss:{s:()=>WS.tot?'tot':WS.mein?'mein':'neu',n:{
  neu:{t:'Nicht schießen! Wenn hier eine Kugel ins falsche Pult geht, hat das ganze Tal ein Problem. Das ist ein Kernkraftwerk und keine Kneipe.',o:[['Wie übernehme ich die Anlage?','wie'],['Dein Bruder Anselm schickt mich.','bruder',()=>{RUF.ehre+=2},()=>HABE.karte],['Du tust, was ich sage.','droh',()=>{RUF.angst+=3}]]},
  bruder:{t:'Anselm? Dann hör mir zu. Zwei Schlüssel, zwei Räume. Einer hier an der Westwand, der andere in der Turbinenhalle. Danach sperrt sich das Pult nicht mehr.',o:[['Erklär mir das Pult.','pult'],['Verstanden.',null]]},wie:{t:'Zwei Schlüsselschalter. A ist hier an der Westwand, B unten in der Turbinenhalle an der Nordwand. Stehen beide, gehört die Anlage dir.',o:[['Erklär mir das Pult.','pult'],['Gut.',null]]},droh:{t:'Schon gut. Schlüsselschalter A hier an der Westwand, B in der Turbinenhalle. Und dann fass bitte nichts an.',o:[['Erklär mir das Pult.','pult'],['Wir werden sehen.',null]]},
  pult:{t:'Drei Regeln. Erstens: Stäbe hoch heißt mehr Leistung. Zweitens: Leistung ohne Wasser heißt Hitze. Drittens: Der Dampf muss weg, also Ventil auf, sonst platzt etwas. Unter 400 Grad schläft das Tal ruhig.',o:[['Und wenn ich es übertreibe?','ueber'],['Verstanden.',null]]},
  ueber:{t:'Generator vom Netz und Stäbe hoch: Die Turbine dreht durch und verlässt das Gebäude. Pumpen aus: Der Kern kocht. Über 800 Grad schmilzt er. Drück vorher den roten Knopf.',o:[['Klingt gut.',null,()=>{RUF.angst+=1}],['Das werde ich vermeiden.',null]]},
  mein:{t:()=>WS.auto?'Ich halte den Kern bei 100 Prozent. Was brauchst du?':'Du hast jetzt den Schalter für das ganze Tal in der Hand. Thorn hat genau so angefangen.',o:[['Halt du den Kern stabil.','auto',()=>{WS.auto=true;WS.scram=0},()=>!WS.auto],['Ich übernehme die Stäbe selbst.',null,()=>{WS.auto=false},()=>!!WS.auto],['Billiger Strom für alle.','gut',()=>{HABE.strom=1;RUF.ehre+=12;merke()},()=>!HABE.strom],['Wer Licht will, zahlt an mich.','boese',()=>{HABE.strom=2;HABE.steuer=true;RUF.angst+=12;RUF.ehre-=8;merke()},()=>!HABE.strom],['Erklär mir das Pult.','pult'],['Weitermachen.',null]]},
  auto:{t:'Einverstanden. Ich fahre die Stäbe nach. Pumpen und Ventil lässt du bitte an.',o:[['Danke.',null]]},gut:{t:'Das hat hier noch nie jemand gesagt. Ich schreibe es an die Tafel, bevor du es dir anders überlegst.',o:[['Tu das.',null]]},boese:{t:'Dann ändert sich also nur der Name am Tor.',o:[['Genau.',null,()=>{HABE.steuer=true}]]},
  tot:{t:'Ich habe es dir gesagt. Ich habe es dir doch gesagt.',o:[['Verschwinde von hier.',null,()=>geh('voss')]]}}},
bruder:{s:()=>HABE.bruder===2?'kalt':HABE.bruder?'los':HABE.verrat?'verrat':'los',n:{
  verrat:{t:'Du hast die zweite Unterschrift gesehen, oder? … Ich wusste immer, was du bist. Ich dachte, Thorn sperrt dich ein, und dann kann ich schlafen. Vom Feuer hat keiner etwas gesagt.',o:[['Du bist mein Bruder. Steh auf.','gut',()=>{HABE.bruder=1;RUF.ehre+=10;merke()}],['Du schuldest mir etwas. Und du zahlst es ab.','schuld',()=>{HABE.bruder=3;RUF.angst+=5;merke()}],['Geh. Bevor ich es mir anders überlege.','geh',()=>{HABE.bruder=2;RUF.ehre-=8;merke()}]]},
  gut:{t:'… Ich mache das wieder gut. Was brauchst du?','o':[['Komm mit ins Seewerk.','mit',()=>{bro.stay=false;WS.duo=true}],['Bleib hier und pass auf den Hof auf.',null]]},schuld:{t:'Sag mir nur, wo ich stehen soll.',o:[['Neben mir. Wir holen das Seewerk.','mit',()=>{bro.stay=false;WS.duo=true}],['Hier. Bis ich dich hole.',null]]},
  geh:{t:'Ich wollte nie … Leb wohl.',o:[['(Schweigen)',null,()=>{bro.act=false;say('Er geht den Weg hinunter und dreht sich nicht um.',5)}]]},
  los:{t:()=>bro.stay?'Was steht an?':'Ich bin bei dir.',o:[['Komm mit.','mit',()=>{bro.stay=false;WS.duo=true},()=>bro.stay],['Bleib hier am Hof.',null,()=>{bro.stay=true},()=>!bro.stay],['Nichts.',null]]},
  mit:{t:'B ruft mich oder lässt mich warten. N, und ich gebe dir Deckung. Sieh einen Schalter an und drück B, dann bediene ich ihn.',o:[['Los.',null]]},kalt:{t:'…',o:[['(Gehen)',null]]}}}};
function magazin(){for(const w of WA)if(w.mag&&!w.gross){w.mag=Math.ceil(w.mag*1.6);w.gross=true}}
function rede(id){const d=D_[id];if(!d||!['krahl','nachttor','geist','elic'].includes(id)&&!(id==='hirte'&&ED.frist>0)&&foes.some(e=>e.hp>0&&!e.ziv&&!e.auf&&e.alert>0&&e.see&&Math.hypot(e.x-pl.x,e.z-pl.z)<150)){say('Nicht jetzt. Hier wird geschossen.',2);return}DLG={id};mouse=false;if(FO.an)FO.an=false;knoten(d.s())}
// Nur abgeschlossene Gesprächsthemen ausblenden. Aktionen und Aufträge bleiben verfügbar.
const THEMEN={
 hinnerk:{werk:'Weg ins Seewerk',wasser:'Kühlwasser'},
 kant:{preis:'Preise',krahl:'Thorns Turm'},
 anselm:{wer:'Verrat',beichte:'Beichte'},jule:{wer:'Pfarrer',krahl:'Der Brand'},
 voss:{wie:'Schlüsselschalter',bruder:'Anselm',droh:'Drohung',pult:'Reaktor',ueber:'Überlastung'},
 kapitaen:{rein:'Einstieg',cockpit:'Cockpit',warum:'Fahrwerk'},
 schalterin:{b:'Flugziel',kurier:'Begleitung'},mechaniker:{b:'Flugzeug'},
 w_ilse:{dir:'Nachtdienst',thorn:'Thorn'},w_behn:{stimme:'Stromleitung',salz:'Kaltsalz'},
 kap_ilse:{wer:'Akte',wach:'Leitung'},kap_behn:{bau:'Kapseln'},kap_leser:{kind:'Geschichten'}
};
function themaKey(id,k){
 if(id==='hinnerk'&&k==='werk')return k+(mission>=7?'Offen':'Zu');
 if(id==='w_behn'&&k==='stimme')return k+(HABE.geist?'Aus':'An');
 return k
}
function bekannteZeile(id,k){
 if(id==='kant')return 'Wieder da? Du hast '+GELD.n+' Mark. Was brauchst du?';
 if(id==='hinnerk')return mission>=7?'Die Hechte sind heute drüben am Pumpenhaus.':'Leise. Da beißt gerade einer.';
 if(id==='anselm')return 'Was liegt dir noch auf dem Herzen?';
 if(id==='voss')return 'Ich muss die Anzeigen im Auge behalten. Was gibt’s?';
 if(id==='kapitaen')return 'Noch eine Frage vor dem Start?';
 if(id==='w_behn')return 'Ich habe kurz Zeit. Was gibt’s?';
 return 'Noch etwas?'
}
function dialogBild(t,optionen,sprechen=true){
 const {id}=DLG;
 DLG.o=optionen;
 $('#dlg b').textContent=NAMEN[id]||NPC[id].name;
 $('#dlg p').textContent=t;
 DLG.satz=t;DLG.aufnahme=false;DLG.beginn=performance.now()*.001;DLG.bis=DLG.beginn+clamp(t.length/15,1.35,12);
 const l=$('#dlg div');l.textContent='';
 optionen.forEach((o,i)=>{const e=document.createElement('span');e.textContent=(i+1)+'  '+o[0];l.append(e)});
 $('#dlg').style.display='block';$('#msg').style.opacity=0;
 ton('papier',undefined,0,0,{v:.35});
 if(sprechen||t===bekannteZeile(id,DLG.k))sprRede(id,id==='kant'&&!sprechen?'Wieder da? Was brauchst du?':t);else sprStopp()
}
function knoten(k){
 if(!k){DLG=null;sprStopp();$('#dlg').style.display='none';pl.cool=.4;return}
 const {id}=DLG,d=D_[id],n=d.n[k],themen=THEMEN[id];

 DLG.k=k;
 if(n.f)n.f();
 let t=typeof n.t==='function'?n.t():n.t;
 const buch=HABE.gespraeche?.[id]||{};
 const bekannt=themen&&buch.start===k&&['neu','a'].includes(k);
 if(bekannt)t=bekannteZeile(id,k);
 const o=n.o.filter(a=>!a[3]||a[3]()).filter(a=>!themen?.[a[1]]||!buch[themaKey(id,a[1])]);
 // Auch übersprungene Folgefragen nach dem Abschließen des Hauptthemas anbieten.
 if(themen&&k===d.s()){
   for(const [vor,folge] of (['a','neu','mein'].includes(k)&&({kapitaen:[['cockpit','warum']],voss:[['wie','pult'],['bruder','pult'],['pult','ueber']],schalterin:[['b','kurier']],kap_ilse:[['wer','wach']]}[id])||[])){
     if(!buch[vor]||buch[folge]||o.some(a=>a[1]===folge))continue;
     const a=d.n[vor].o.find(a=>a[1]===folge);
     if(a&&(!a[3]||a[3]()))o.push([themen[folge]+' …',...a.slice(1)])
   }
 }
 if(!o.length)o.push(['(Gehen)',null]);
 if(themen&&k===d.s()){
   const alt=Object.keys(themen).filter(z=>buch[themaKey(id,z)]&&d.n[z]);
   if(alt.length){
     // Nur Text und Stimme wiedergeben. Keine Knotenfunktionen oder Wahlaktionen.
     const zurueck=['Zurück',null,null,null,()=>dialogBild(t,o,!bekannt)];
     const liste=()=>dialogBild('Woran möchtest du dich erinnern?',[
       ...alt.map(z=>[themen[z],null,null,null,()=>{
         const a=d.n[z].t;dialogBild(typeof a==='function'?a():a,[['Weitere Themen',null,null,null,liste],zurueck,['(Gehen)',null]])
       }]),zurueck],false);
     o.push(['Noch einmal nachfragen …',null,null,null,liste])
   }
 }
 dialogBild(t,o,!bekannt)
}
function waehle(i){
 const o=DLG&&DLG.o[i];if(!o)return;
 ton('klick',undefined,0,0,{v:.5});
 if(o[4]){o[4]();return}
 const {id,k}=DLG,d=D_[id],themen=THEMEN[id];
 if(themen){
   const buch=((HABE.gespraeche??={})[id]??={});
   if(k===d.s())buch.start=k;
   if(themen[k])buch[themaKey(id,k)]=true;
   if(o[2]&&themen[o[1]])buch[themaKey(id,o[1])]=true
 }
 if(o[2])o[2]();
 knoten(o[1]);
 if(themen)merke()
}
/* E, Q und Hinweise */
const nahe=()=>{const nm=naheMehr();if(nm)return nm;let b=null,d=9;for(const id in NPC){const e=NPC[id],l=Math.hypot(e.x-pl.x,e.z-pl.z);if(e.hp>0&&!e.eis&&!(e.alert>0)&&l<d&&Math.abs(e.y-pl.y)<5){b=id;d=l}}if(!b&&bro.act&&!bro.cell&&!bro.ride&&mission>=7&&Math.hypot(bro.x-pl.x,bro.z-pl.z)<8&&Math.abs(bro.y-pl.y)<5)b='bruder';return b};
const aufg=()=>foes.find(e=>e.auf&&e.hp>0&&!e.frei&&Math.hypot(e.x-pl.x,e.z-pl.z)<8&&Math.abs(e.y-pl.y)<5);
const tuerK=()=>!DLG&&Math.hypot(pl.x-702,pl.z-918.5)<8&&Math.abs(pl.y-WK.g)<4&&V[idx(704,WK.g+3,918)]===STEEL;
function useTip(){if(KRYO.in)return KRYO.t>1.4?'E: gegen das Eis schlagen':'';if(DLG||KAM.an||FLIEG.an||MASCH.an)return'';if(pz)return ptip(pz)+(bro.act&&!bro.cell&&!bro.stay&&mission>4?'   ·   B Bruder':'');if(!drive){if(tuerK())return HABE.karte?'E: Westtür mit Karte öffnen':'Westtür. Braucht eine Karte. Oder Gewalt.';const a=aufg();if(a)return(a.weiss&&!HABE['pin_'+a.weiss]?'E: nach dem Code fragen':a.gefangen?'E: laufen lassen   ·   Umschalt + E: austauschen':'E: gefangen nehmen')+(a.gefangen?'':'   ·   V: nicht');const n=nahe();if(n)return'E: '+(n==='bruder'?'mit deinem Bruder reden':n==='wand'?'die Wand ansehen':nameVon(n)+' ansprechen');const g=revNah();if(g)return 'E · '+revAktion(g,false)}const mt=maschTip();if(mt)return mt;return useTip0()}
function use(){if(KRYO.in){kryoSchlag();return}if(DLG){waehle(0);return}if(KAM.an){kamera(KAM.l);return}if((FLIEG.an||MASCH.an)&&maschUse())return;if(!drive){if(!pz)pz=pzSuche();if(pz){bedien(pz,1);return}if(tuerK()&&HABE.karte){box(704,WK.g,916,704,WK.g+8,921,0);markBox(704,WK.g,916,704,WK.g+8,921);ton('tuer',704,WK.g+4,918);return}const a=aufg();if(a){
  if(verhoer(a))return;
  if(!a.gefangen){
    a.gefangen=true;a.alert=0;a.sus=0;a.flieht=0;a.lk=null;a.way=null;
    HABE.gefangene=(HABE.gefangene||0)+1;merke();
    say('Gefangen genommen. E: freilassen. Umschalt + E: austauschen.',5);
    return
  }
  if(keys.ShiftLeft){
    a.gefangen=false;a.frei=true;a.auf=false;a.flieht=12;a.k='frei';
    HABE.gefangeneAustausch=(HABE.gefangeneAustausch||0)+1;
    GELD.n+=25;RUF.ehre+=1;merke();
    broUrteil(2,'„Ein Gefangener weniger. Dafür gibt es keinen Preis.“');
    funk('„Wer gibt eine Wache her, bekommt fünfundzwanzig Mark.“',4);
  }else{
    a.gefangen=false;a.frei=true;a.auf=false;a.flieht=12;a.k='frei';
    RUF.ehre+=2;merke();broUrteil(3,'„Gut. Das war richtig.“');
    funk('„Danke. Danke! Ich war nie hier.“',4)
  }
  return
}const n=nahe();if(n){rede(n);return}const g=revNah();if(g){revAktion(g,true);return}}if(maschUse())return;use0()}
/* Bruder: B kommt oder wartet, N gibt Deckung, B auf einen Schalter lässt ihn bedienen */
bro.order='komm';function befehl(n){if(!bro.act||bro.cell||bro.stay){if(mission>=4&&!bro.cell&&bro.act)say('Dein Bruder ist am Hof. Sprich dort mit ihm.',2.5);return}if(n){bro.order=bro.order==='deckung'?'komm':'deckung';say(bro.order==='deckung'?'„Ich geb dir Deckung!“':'„Ich bleib dicht bei dir.“',2);return}if(pz&&pz.typ!=='zeiger'){bro.tu={c:pz,t:0};say('„Mach ich.“',1.8);return}bro.tu=null;bro.order=bro.order==='warte'?'komm':'warte';say(bro.order==='warte'?'„Ich warte hier.“':'„Bin unterwegs.“',2)}
function broZiel(){const b=bro;if(b.tu){const c=b.tu.c,N=PN[c.n],a=N[1]?[0,-4.5]:[N[0]*4.5,N[2]*4.5];return{x:c.x+a[0],y:c.y-6,z:c.z+a[1],tu:true}}return pl}
function broMehr(dt){const b=bro;if(b.tu){const q=broZiel(),d=Math.hypot(q.x-b.x,q.z-b.z);b.tu.t+=dt;if(b.tu.t>9&&d>3){b.x=q.x;b.z=q.z;b.y=q.y+1;b.way=null}if(d<5&&Math.abs(b.y-q.y)<6){bedien(b.tu.c,1);b.tu=null}}
  if(b.order==='deckung'&&!b.ride){b.cool=(b.cool||0)-dt;if(b.cool<0){b.cool=.5;let t=null,td=170;for(const e of foes)if(e.hp>0&&!e.ziv&&!e.auf&&(e.alert>0||e.taumel>0)){const l=Math.hypot(e.x-b.x,e.z-b.z);if(l<td){const dy=e.y-b.y,L=Math.hypot(l,dy);if(!ray(b.x,b.y+6,b.z,(e.x-b.x)/L,dy/L,(e.z-b.z)/L,L-1)){t=e;td=l}}}if(t){b.cool=.75+R()*.4;b.zielT=.5;b.yaw=Math.atan2(-(t.x-b.x),-(t.z-b.z));ton('pistole',b.x,b.y+5,b.z,{v:.8});flash(b.x,b.y+5.5,b.z,[2.5,1.7,.8],24,.05);if(R()<.7)hurtFoe(t,34,[0,3,0],'bruder')}}}b.zielT=(b.zielT||0)-dt}
/* Folgen */
let stT=0;function leuteStep(dt){if(WS.auto&&!WS.tot&&WS.mein){const z=clamp(.5+(100-WS.P)*.0012-(WS.T>330?.12:0),.1,.62),v=WS.r+(z-WS.r)*dt*1.5;for(const i of['sa','sb','sc'])setz(i,v);WS.r=v}
  if(HABE.steuer&&!WS.tot&&(stT+=dt)>60){stT=0;ratAbrechnung()}
  if(mission===7){if(tick%30===3){$('#goal span').textContent=WS.mein?'':WS.ka?'Schlüsselschalter B: Turbinenhalle, Nordwand.':WS.kb?'Schlüsselschalter A: oben in der Schaltwarte, Westwand.':'Zwei Schlüsselschalter, zwei Räume. Rein kommst du durchs Tor, vom See, mit Karte im Westen oder durch jede Wand.'}if(WS.mein||WS.tot){talk([WS.tot?'Das Werk gehört jetzt niemandem mehr. Auch das ist eine Antwort.':'Vom Pult aus kannst du Thorns Zentrale den Strom nehmen. Oder ihr viel zu viel davon geben.',6]);advance(8)}}}
