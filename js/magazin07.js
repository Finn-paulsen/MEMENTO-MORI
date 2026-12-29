'use strict';
// UG 1, Nordende. Die zweite Tür zum Materialgang ist rein mechanisch.
const MAG07={x:TIEF_X,y:TIEF_Y[0],z:tiefZ(0),teile:{}};
function mag07Bau(){
  const {x,y,z}=MAG07;
  const b=(a,h,c,u,v,w,m)=>box(x+a,y+h,z+c,x+u,y+v,z+w,m);
  b(-46,-1,-50,5,11,-25,CONC);
  b(-44,0,-48,-7,9,-26,0);
  b(-5,0,-48,4,9,-24,0);
  b(-44,-1,-48,4,-1,-24,DUNKEL);
  b(-6,0,-48,-6,9,-25,STEEL);
  b(-6,3,-45,-6,7,-39,GLASS);
  b(-6,0,-36,-6,8,-30,STEEL);
  b(-44,0,-26,-40,7,-24,0);
  b(-39,0,-42,-39,9,-26,STEEL);
  b(-38,0,-48,-10,1,-46,STEEL);
  b(-30,0,-27,-14,6,-26,DUNKEL);
  for(const a of [-33,-25,-17,-1]){
    b(a,9,-44,a+1,9,-32,STEEL);
    b(a,9,-42,a+1,9,-41,NEONB);
  }
  for(const a of [-35,-11])b(a,0,-35,a+2,3,-32,RUSSB);
  const schild=(u,v,w,n,label,width)=>tafel(x+u,y+v,z+w,n,width,1.35,label,{at:-1,weit:42,bg:'#1c2526',fg:'#ffc266',e:.78,px:48});
  schild(0,8.5,-23.9,'s','↑  MAGAZIN 07',8);
  schild(-4.94,8,-28,'e','ZUGANG',4);
  schild(-42,8.7,-23.9,'s','SERVICE',4);
  schild(-23,7,-45.9,'s','07   /   AUSGABE   ·   SABLE',19);
  schild(-22,5.7,-27.1,'n','ECHO   /   ÜBERGABELISTE',14);
  const p=(u,w,n,key,l,f)=>pult('knopf','mag07_'+key,l,x+u,y+4.5,z+w,n,{schild:{},f});
  p(-4.72,-28,'e','tor','Magazin · Dienstausweis / Notentriegelung',()=>{
    const d=tiefDaten();
    if(d.tor)return say('Das Schott ist offen.');
    if(d.still)return mag07Auf('hand');
    if(!HABE.kryo)return say('Kein Strom. Der westliche Wartungsgang ist mechanisch gesichert.');
    if(!d.karte)return say('Ausweis in der Kontrolle im Südosten. Alternativ das Westnetz in UG 3 trennen.');
    mag07Auf('karte');
  });
  p(-6.29,-28,'w','innen','Riegel von innen lösen',()=>mag07Auf('service'));
  b(-26,2,-47,-20,5,-46,DUNKEL);
  p(-22.5,-44.7,'s','fach','Reserve für SABLE entnehmen',()=>{
    const d=tiefDaten();
    if(d.mun)return say('Leeres Fach. Auf der Rückwand steht ECHO / 12.');
    if(!HABE.bv_waffe)return say('Für SABLEs Dienstpistole. Suche den Wachmann in der Wartungsnische.');
    d.mun=true;vor[3]+=12;pisMerk();merke();weap();
    say('12 Patronen · Auf dem Boden des Fachs steht ECHO / 12.');
  });
  p(-22.5,-27.3,'n','liste','Übergabeliste und WRAITHs Aufnahme',()=>{
    const d=tiefDaten();d.liste=true;merke();
    merk('Übergabeliste 07','Zwölf unterschreibt für die Körper. Neunzehn verwaltet die Stimmen. Speicher 03 kann beides trennen.');
    say('„Ich habe die Tür selbst versiegelt. Nicht wegen der Waffen. Wegen der Liste im Schrank.“',7);
  });
}
function mag07Tor(offen){
  const {x,y,z}=MAG07,a=[x-6,y,z-36,x-6,y+8,z-30];
  if(!!V[idx(x-6,y+4,z-33)]===!offen)return;
  box(...a,offen?0:STEEL);markBox(...a);
}
function mag07Auf(weg){
  const d=tiefDaten();if(d.tor)return;
  d.tor=weg;mag07Tor(true);merke();ton('west_schott',MAG07.x-6,19,MAG07.z-33,{v:.72});
  say(weg==='karte'?'Freigabe 07-A bestätigt.':'Der mechanische Riegel rastet ein.');
}
function mag07Bild(){
  const {x,y,z,teile}=MAG07;
  if(!RI.vao||Math.abs(cx0-x+21)>38||Math.abs(cz0-z+36)>27||cy0>32)return;
  const m=(k,name,u,h,w,q,s)=>{if(RI.m[name])teile[k]=riTeil(teile[k],name,[x+u,y+h,z+w],q,s)};
  for(const u of [-34,-15]){
    m('g'+u,'waffengitter',u,2,-46,RIQ.s,.74);
    for(let i=0;i<3;i++)m(u+'g'+i,'gewehr',u-2+i*2,4.5,-45.5,qz(1.48),.6);
    m('k'+u,'kiste',u,0,-37,RIQ.s,.62);
  }
  if(!HABE.tief?.mun)for(let i=0;i<2;i++)cube(x-25+i*1.1,y+2.42,z-44,.91,.84,1.6,QT,[.51,.39,.18]);
  m('akten','aktenschrank',-29,0,-27.4,RIQ.n,.8);
  m('helm','dienstpistole',-10,4.18,-33.5,qz(1.57),.65);
}
function echo07Lesen(d){
  if(!d.liste)return say('Speicher 03 · Zweite Spur gesperrt. Übergabeliste im Magazin, nördlich von UG 1.');
  if(!d.stimme){
    d.stimme=true;merke();
    merk('Stimme 12','Veyrs Kopie trägt ein älteres Datum als sein Einfrieren. Kapsel 19 enthält den Schlüssel zur Trennung.');
    return say('„Die Stimme hier ist meine. Aber ich liege noch in Kapsel zwölf. Wer von uns darf entscheiden?“',7);
  }
  if(!HABE.el_19)return say('Spur 19 fehlt. Lies die Innenseite von Kapsel 19 in der Ostnische.');
  if(!d.rettung)return say('Für eine unabhängige Versorgung zuerst Kryo B stabilisieren.');
  if(!d.reserve)return say('Unabhängige Versorgung benötigt die Turbinenreserve in UG 3.');
  if(d.ende)return say('Der Kern hat den Auftrag bereits ausgeführt.');
  d.insel=true;d.trennen=false;delete d.frage;merke();
  merk('ECHO · Inselbetrieb','Am Kern bestätigen. Das Pumpenwerk versorgt vier Menschen, ECHO darf keine weiteren Kopien anlegen. Das Drohnenlabor widerruft die Vorwahl.');
  say('„Auftrag bestätigt. Bewusstsein sichern. Körper nachrangig.“',5);
}
