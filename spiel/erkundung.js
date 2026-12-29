'use strict';
/* Optionaler Erkundungsabschnitt im Westflügel.
   Drei Hinweise ergeben einen Code. Er öffnet ein Wandfach mit Vorräten, für die
   Geschichte wird es nicht gebraucht. */
const ERK={hinweise:{},code:'',offen:false};
const erkD=()=>HABE.erkundung||(HABE.erkundung={hinweise:{},code:null,offen:false,belohnung:false});
const erkCode=()=>Object.keys(ERK.hinweise).filter(k=>ERK.hinweise[k]).length===3?'741':'';
function erkStart(){
  const d=erkD();
  ERK.hinweise={...d.hinweise};ERK.code=d.code||'';ERK.offen=!!d.offen;erkFach(ERK.offen);
}
function erkHinweis(k,t){
  const d=erkD();if(d.hinweise[k])return say('Du kennst diese Notiz bereits.',2);
  d.hinweise[k]=1;ERK.hinweise[k]=1;merke();
  merk('Westflügel · Hinweis '+k.toUpperCase(),t);
  say(t,6);
}
function erkBelohnung(){
  const d=erkD();if(d.belohnung)return say('Das Fach ist leer.',2);
  d.belohnung=true;vor[3]=Math.min(VORR[3],vor[3]+12);HABE.akku=true;
  if(HABE.talkarte)HABE.talkarte.m=[TIEF_X+21,tiefZ(1)+18];
  merke();weap();merk('Verborgene Werkbank','Zwölf Patronen, ein Akku und eine Kartenmarkierung für den Wartungsweg.');
  say('Verborgener Werkkasten · 12 Patronen, Akku und Kartenmarkierung.',6);
}
function erkCodePruef(){
  const d=erkD(),code=erkCode();
  if(d.offen)return say('Die Sicherung ist bereits gelöst.',2);
  if(code.length<3)return say('Die drei Hinweise fehlen noch.',3);
  if(code==='741'){d.code=code;d.offen=true;erkBelohnung();merke();say('Sicherung gelöst. Das Wandfach springt auf: 12 Patronen, ein Akku und eine Kartenmarkierung.',6);ton('pin_auf',TIEF_X-29,TIEF_Y[1]+5,tiefZ(1)+18,{v:.9});return}
  say('Falscher Code. Die Ziffern müssen aus den drei Hinweisen stammen.',4);
}
function erkAktion(id){
  const d=erkD();
  if(id==='hinweis-a')return erkHinweis('a','Am Bett: „Erstes Licht nach dem Eis. Ziffer eins: 7.“');
  if(id==='hinweis-b')return erkHinweis('b','Im Kühlarchiv: „Sicherung zwei liegt unter dem zweiten Balken. Ziffer 4.“');
  if(id==='hinweis-c')return erkHinweis('c','Auf dem Wartungsplan: „Letzte Kontrolle, westlicher Gang. Ziffer 1.“');
  if(id==='code')return erkCodePruef();
  if(id==='fach')return d.offen?erkBelohnung():say('Das Fach bleibt verriegelt. Drei Ziffern fehlen.',3);
}
// Notizen hängen an den Außenwänden von OP, Kühlarchiv und Quarantäne. Das Fach sitzt in der Südwand der Quarantäne
const ERK_FACH=()=>[TIEF_X-31,TIEF_Y[1]+3,tiefZ(1)+23,TIEF_X-28,TIEF_Y[1]+6,tiefZ(1)+23];
function erkFach(auf){const b=ERK_FACH();box(...b,auf?0:STEEL);if(ready)markBox(...b)}
function erkBau(){
  const y=TIEF_Y[1]+5.2,z=tiefZ(1);
  for(const[id,l,x,Z,n,t]of[
    ['hinweis-a','Notiz am Bett',38.92,-2.4,'w','ERSTES LICHT\nNACH DEM EIS\n7'],
    ['hinweis-b','Zettel im Kühlarchiv',38.92,14.86,'w','SICHERUNG 2\nBALKEN 2\n4'],
    ['hinweis-c','Wartungsplan',-37.92,20.6,'e','KONTROLLE\nGANG WEST\n1']
  ]){
    pult('knopf','erk_'+id,l,TIEF_X+x,y,z+Z,n,{schild:{},zahlen:1,f:()=>erkAktion(id)});
    tafel(TIEF_X+x,y,z+Z,n,1.7,1.5,t,{at:-1,weit:40,px:90,bg:'#ddd3ac',fg:'#2a2118',e:.3});
  }
  erkFach(erkD().offen);
  const w=(id,l,x,o)=>pult('knopf','erk_'+id,l,TIEF_X+x,y,z+22.92,'n',{c:[.55,.75,.9],f:()=>erkAktion(id),...o});
  w('code','Sicherung · Code prüfen',-25,{kurz:'Code'});
  // Verankert neben der Klappe, damit das Pult beim Öffnen nicht mit abfällt
  w('fach','Wandfach',-29,{zahlen:1,schild:{}}).at=idx(TIEF_X-26,TIEF_Y[1]+5,z+23);
}
function erkStep(dt){
  const d=erkD();
  if(d.offen&&!ERK.offen){ERK.offen=true;erkFach(true)}
  if(!d.offen&&tick%240===17&&Math.hypot(pl.x-(TIEF_X-28),pl.z-(tiefZ(1)+18))<18&&R()<.03)ton('grollen',TIEF_X-28,TIEF_Y[1]+5,tiefZ(1)+18,{v:.18,r:.7,ref:25});
}
