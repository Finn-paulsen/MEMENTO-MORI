'use strict';
/* Optionaler Erkundungsabschnitt im Westflügel.
   Drei Hinweise ergeben einen Code. Der Zugang bleibt ohne Code über den
   Wartungsschacht möglich, damit keine Sackgasse entsteht. */
const ERK={hinweise:{},code:'',offen:false};
const erkD=()=>HABE.erkundung||(HABE.erkundung={hinweise:{},code:null,offen:false,belohnung:false});
const erkCode=()=>Object.keys(ERK.hinweise).filter(k=>ERK.hinweise[k]).length===3?'741':'';
function erkStart(){
  const d=erkD();
  ERK.hinweise={...d.hinweise};ERK.code=d.code||'';ERK.offen=!!d.offen;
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
  if(code==='741'){d.code=code;d.offen=true;erkBelohnung();merke();say('Sicherung gelöst. Hinter der Wand öffnet sich ein Wartungsraum.',5);ton('pin_auf',TIEF_X-26,TIEF_Y[1]+5,tiefZ(1)+18,{v:.9});return}
  say('Falscher Code. Die Ziffern müssen aus den drei Hinweisen stammen.',4);
}
function erkAktion(id){
  const d=erkD();
  if(id==='hinweis-a')return erkHinweis('a','Am Bett: „Erstes Licht nach dem Eis. Ziffer eins: 7.“');
  if(id==='hinweis-b')return erkHinweis('b','Im Kühlarchiv: „Sicherung zwei liegt unter dem zweiten Balken. Ziffer 4.“');
  if(id==='hinweis-c')return erkHinweis('c','Auf dem Wartungsplan: „Letzte Kontrolle, westlicher Gang. Ziffer 1.“');
  if(id==='code')return erkCodePruef();
  if(id==='fach')return d.offen?erkBelohnung():say('Das Fach bleibt verriegelt. Drei Ziffern fehlen.',3);
  if(id==='schacht')return say(d.offen?'Der Wartungsraum liegt hinter dem rechten Schrank.':'Der Schacht führt nur in einen verschütteten Wartungsraum.',3);
}
function erkBau(){
  const x=TIEF_X-28,y=TIEF_Y[1]+4,z=tiefZ(1)+18;
  for(const[id,l,dx,dz]of[
    ['hinweis-a','Bett · Notiz lesen',-4,-3],
    ['hinweis-b','Kühlarchiv · Zettel lesen',-1,3],
    ['hinweis-c','Wartungsplan · Notiz lesen',4,-1],
    ['code','Sicherungskasten · Code prüfen',2,5],
    ['fach','Verborgenes Fach',-3,5],
    ['schacht','Wartungsschacht',6,2]
  ])pult('knopf','erk_'+id,l,x+dx,y,z+dz,'s',{schild:{},c:[.55,.75,.9],zahlen:1,f:()=>erkAktion(id)}).at=idx(Math.floor(x+dx),y-1,Math.floor(z+dz));
  if(erkD().offen){
    box(TIEF_X-33,TIEF_Y[1]-1,tiefZ(1)+24,TIEF_X-23,TIEF_Y[1]+7,tiefZ(1)+26,0);
    markBox(TIEF_X-33,TIEF_Y[1]-1,tiefZ(1)+24,TIEF_X-23,TIEF_Y[1]+7,tiefZ(1)+26);
  }
}
function erkStep(dt){
  const d=erkD();
  if(d.offen&&!ERK.offen){ERK.offen=true;box(TIEF_X-33,TIEF_Y[1]-1,tiefZ(1)+24,TIEF_X-23,TIEF_Y[1]+7,tiefZ(1)+26,0);markBox(TIEF_X-33,TIEF_Y[1]-1,tiefZ(1)+24,TIEF_X-23,TIEF_Y[1]+7,tiefZ(1)+26)}
  if(!d.offen&&tick%240===17&&Math.hypot(pl.x-(TIEF_X-28),pl.z-(tiefZ(1)+18))<18&&R()<.03)ton('grollen',TIEF_X-28,TIEF_Y[1]+5,tiefZ(1)+18,{v:.18,r:.7,ref:25});
}
