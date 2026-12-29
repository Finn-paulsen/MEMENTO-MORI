'use strict';
/* Eden Valley als Ort: Kapelle, Klinik, Friedhof, Markt und Dorfplatz mit den Modellen aus blender/eden.py.
   Was du mit der Liste gemacht hast, verändert das Dorf. Dazu der Film, wenn ein Licht am Turm blau wird. */
const edenModelle=()=>({ed_kapelle:ED_KAPELLE_MESH,ed_altar:ED_ALTAR_MESH,ed_bank:ED_BANK_MESH,ed_archiv:ED_ARCHIV_MESH,ed_klinik:ED_KLINIK_MESH,ed_bett:ED_BETT_MESH,ed_bettleer:ED_BETTLEER_MESH,ed_geraet:ED_GERAET_MESH,
 ed_grab1:ED_GRAB1_MESH,ed_grab2:ED_GRAB2_MESH,ed_grab3:ED_GRAB3_MESH,ed_grube:ED_GRUBE_MESH,ed_grabzu:ED_GRABZU_MESH,ed_tor:ED_TOR_MESH,ed_baum:ED_BAUM_MESH,ed_tisch:ED_TISCH_MESH,ed_tafel:ED_TAFEL_MESH,ed_namen:ED_NAMEN_MESH,ed_kisten:ED_KISTEN_MESH,
 ed_markt:ED_MARKT_MESH,ed_theke:ED_THEKE_MESH,ed_mast:ED_MAST_MESH,ed_kasten:ED_KASTEN_MESH});
const edStand=()=>HABE.eden?.ende||'';
const edStrom=()=>EF.dunkel?0:edStand()==='hirte'?1.35:1;
const ED_O={x:302,z:736,y:27,r0:46,r1:96,get mood(){return'eden'+(edStand()?'_'+edStand():'')},staerke:.7,dunst:[.40,.44,.38,.0026],hof:.085,nass:0,k:0,t:0,stand:null,licht0:[
 [333.5,34.5,738,21,[2.3,1.2,.42],.5,[333,28,734],edStrom],[333.5,34,752,17,[1.9,1.0,.38],.6,[333,42,741],edStrom],
 [273.5,34,739.5,21,[.55,1.15,1.25],.4,[273,37,739],edStrom],[273.5,34.8,749.5,17,[1.25,1.1,.8],.5,[273,36,749],edStrom],
 [301,35,744,21,[2.1,1.15,.45],.7,[300,37,735],edStrom],[288,36.6,727.5,18,[1.9,.95,.35],.8,[285,30,727],edStrom],
 [264.9,43,749.4,15,[.2,1.4,.75],.5,[273,39,740],edStrom],[315.5,55,712.5,24,[2,.2,.1],.6,[315,54,712],()=>edenNetz()?edStrom():0],
 [322.5,30,753,15,[2.3,1.0,.3],.7,[322,30,750],()=>edStand()==='funk'?1:0],[301,36.4,753.5,23,[2.4,1.35,.55],.8,[301,28,753],()=>edStand()==='flug'?1:0]]};
// Vorher blasser Dunst. Hirte: zu schön. Funk: klar und kalt. Flug: warmer Abend
MOODS.eden={h:[.55,.58,.47],z:[.25,.34,.36],s:[1.25,1.15,.82],a:[.135,.15,.13],b:[.28,.33,.32],g:[.9,.85,.5],f:420,d:[-.62,.40,.42]};
MOODS.eden_hirte={h:[.95,.74,.45],z:[.42,.45,.50],s:[2.1,1.5,.78],a:[.19,.16,.12],b:[.38,.34,.30],g:[1,.75,.35],f:380,d:[-.62,.40,.42]};
MOODS.eden_funk={h:[.44,.50,.56],z:[.16,.24,.34],s:[1.0,1.03,1.08],a:[.11,.13,.155],b:[.25,.31,.38],g:[.7,.8,1],f:640,d:[-.62,.40,.42]};
MOODS.eden_flug={h:[.72,.52,.40],z:[.22,.30,.42],s:[1.7,1.12,.62],a:[.14,.13,.13],b:[.30,.31,.35],g:[1,.6,.3],f:620,d:[-.62,.40,.42]};
const ED_GRUBE=[288,292,296,300,304,308].map(x=>[x,717]);
function edenOrtBau(){
  const T=(m,x,y,z,r,at,weit,gross,wenn)=>{oTeil(m,x,y,z,r,at,weit,gross);NH.teile[NH.teile.length-1].wenn=wenn},y=27;
  // Kapelle: Bänke, Altar, Regale voller Bänder, Turm über dem Eingang
  for(const x of [326,337])for(const z of [739,742,745]){box(x,y,z,x+3,y+1,z+1,WOOD);box(x,y+2,z+1,x+3,y+3,z+1,WOOD);T('ed_bank',x+2,y,z+1,'n',[x+1,y+1,z],110)}
  box(331,y,734,335,y+2,735,WOOD);T('ed_altar',333.5,y,735,'s',[333,y+1,734],130);
  for(const x of [325,337]){box(x,y,734,x+4,y+9,734,DUNKEL);T('ed_archiv',x+2.5,y,734.6,'s',[x+2,y+4,734],130)}
  box(331,44,744,335,60,748,PLANK);box(332,61,745,334,66,747,PLANK);
  T('ed_kapelle',333.5,y,741,'s',[333,42,741],900,40);
  // Klinik: zwei Betten, dazwischen das Gerät
  T('ed_klinik',273.5,y,739,'s',[273,39,740],700,22);T('ed_geraet',273.5,y,739.5,'s',[273,37,739],150);
  T('ed_bett',266.5,y,737,'n',[266,28,736],150,9,()=>edStand()!=='funk');T('ed_bettleer',266.5,y,737,'n',[266,28,736],150,9,()=>edStand()==='funk');
  T('ed_bett',280.5,y,737,'n',[280,28,736],150,9,()=>!edStand()||edStand()==='hirte');T('ed_bettleer',280.5,y,737,'n',[280,28,736],150,9,()=>['funk','flug'].includes(edStand()));
  T('ed_markt',301,y,735,'s',[300,37,735],420,16);T('ed_theke',300.5,y,733.5,'s',[300,28,733],200);
  T('ed_kasten',318.5,y,713.5,'s',[318,30,713],330);T('ed_mast',315.5,35,712.5,0,[315,40,712],800,26);
  // Friedhof am Hang, davor sechs neue Gräber ohne Tote
  for(const x of [285,290])box(x,y-2,727,x,y+7,727,DUNKEL);T('ed_tor',288,y,727.5,'s',[285,30,727],330,16);
  let n=0;for(const z of [703,709,715,721])for(let x=255;x<309;x+=5){
    if(x>276&&(z>703&&x<291||z>709))continue;const u=x+Math.round(hash(x,z)*2),w=z+Math.round(hash(z,x)*2),h=oHM(u,w);if(h<WL+1||V[idx(u,h+1,w)])continue;
    box(u,h,w,u,h+1,w,DUNKEL);T('ed_grab'+(1+(n++*7%5)%3),u+.5,h,w+.5,Math.PI+(hash(u,w)-.5)*.35,[u,h+1,w],190,5)}
  for(const [x,z] of ED_GRUBE){const h=oHM(x,z+2);
    T('ed_grube',x+1,h,z+2.5,'s',null,210,7,()=>!V[idx(x,h-1,z+2)]);T('ed_grabzu',x+1,h,z+2.5,0,[x,h-1,z+2],210,7,()=>['funk','flug'].includes(edStand()))}
  // Dorfplatz
  box(312,24,751,313,38,752,WOOD);T('ed_baum',313,y,752,.6,[312,31,751],520,24);
  box(286,y,753,289,y+2,755,WOOD);T('ed_tisch',288,y,754.5,'s',[287,28,754],200);
  T('ed_namen',322.5,y,751.1,'s',[322,30,750],260,9,()=>edStand()==='funk');T('ed_tafel',301.5,y,753,'s',[301,28,753],300,14,()=>edStand()==='flug');
  T('ed_kisten',278.5,y,754,'s',[278,28,753],200,7,()=>edStand()==='hirte');T('ed_kisten',328,y,753.5,2.7,[327,28,753],200,7,()=>edStand()==='hirte');
  edGruben(true);
}
function edGruben(offen){for(const [x,z] of ED_GRUBE){const h=oHM(x,z+2);box(x,h-5,z,x+1,h+1,z+4,0);if(!offen)box(x,h-5,z,x+1,h-1,z+4,DIRT)}}
/* Das Dorf nach der Entscheidung. Passiert während der Erinnerung oder wenn du nicht in der Nähe bist */
const ED_PLATZ={
 '':{vater:[292,752],ines:[322,755],tomas:[304,724]},
 funk:{vater:[317.5,754.5],ines:[327.5,755],tomas:[300,724]},
 hirte:{vater:[297,752],ines:[302,752],tomas:[307,752]},
 flug:{vater:[296,748.5],ines:[301,748.5],tomas:[306,748.5]}};
function edFolge(){
  const s=edStand();ED_O.stand=s;
  const B={funk:[[319,27,750,325,34,750,WOOD]],flug:[[294,27,752,308,29,753,WOOD]],hirte:[[276,27,753,280,29,754,DUNKEL],[326,27,753,329,29,754,DUNKEL]]};
  for(const k in B)for(const b of B[k])box(...b.slice(0,6),0);
  if(B[s])for(const b of B[s])box(...b);
  edGruben(!['funk','flug'].includes(s));markBox(276,20,715,330,36,756);
  for(const k in ED_PLATZ[s]){const e=NPC['ed_'+k];if(!e||e.hp<=0)continue;const [x,z]=ED_PLATZ[s][k];Object.assign(e,{x,z,y:oHM(x,z)+.05,hx:x,hz:z,tx:x,tz:z,vx:0,vz:0,alert:0})}
}
const ED_REDE={
 vater:{'':'Setz dich nicht, da sitzt schon jemand. Ich komme nur gerade nicht auf den Namen.',funk:'Emil. Mein Sohn heißt Emil. Ich habe ihn selbst zum Hirten gebracht.',hirte:'Guten Morgen. Es geht uns gut. Drei Teller? Wir waren doch immer nur zwei.',flug:'Heute fliegt keiner. Ich habe den Koffer ausgepackt. Es lag ein Kinderschuh darin.'},
 ines:{'':'Ich habe etwas abgegeben und dafür Brot bekommen. Was es war? Dann hätte ich es ja noch.',funk:'Meine Tochter war vier. Seit heute früh weiß ich das wieder. Frag mich morgen, ob ich dir danke.',hirte:'Guten Morgen. Es geht uns gut. Es geht uns allen gut.',flug:'Nimm dir Suppe. Wir sind sechs mehr als gedacht.'},
 tomas:{'':'Sechs Gräber hat der Hirte bestellt. Gestorben ist keiner. Ich grabe, ich frage nicht.',funk:'Ich habe sie wieder zugeschüttet. Auf einem Schild stand mein Name.',hirte:'Guten Morgen. Es geht uns gut. Welche Gräber?',flug:'Sechs Löcher, alle wieder zu. Das war die beste Arbeit meines Lebens.'}};
function edenOrtInit(){
  mensch('ed_vater','Nelas Vater',293,27.05,757,[.30,.27,.20],[.55,.50,.40],{fest:true,modell:'meister'});
  mensch('ed_ines','Ines',322,27.05,755,[.42,.24,.20],[.60,.52,.40],{fest:true,modell:'wirtin'});
  mensch('ed_tomas','Tomas, Totengräber',304,oHM(304,724)+.05,724,[.22,.24,.20],[.35,.30,.22],{fest:true,modell:'arbeiter'});
  for(const k in ED_REDE)D_['ed_'+k]={s:()=>'a',n:{a:{t:()=>ED_REDE[k][edStand()],o:[['(Gehen)',null]]}}};
  edFolge();
}
function edenOrtStep(dt){
  if((ED_O.t-=dt)>0)return;ED_O.t=.3;
  if(ED_O.stand!==edStand()&&(FD.film>0&&FD.film<12.4||Math.hypot(pl.x-302,pl.z-748)>70||mission!==8))edFolge();
  // Beim Hirten sehen alle zum Turm, sonst dich an, wenn du nah bist
  for(const k in ED_REDE){const e=NPC['ed_'+k];if(!e||e.hp<=0||e.alert>0)continue;const nah=Math.hypot(pl.x-e.x,pl.z-e.z)<14,[x,z]=edStand()==='hirte'||!nah&&edStand()!=='flug'?[243,634]:nah?[pl.x,pl.z]:[301,753];e.yaw=Math.atan2(-(x-e.x),-(z-e.z))}
  if(ED_O.k>.4&&V[idx(312,31,751)]&&Math.random()<.22)ton('papier',313,42,752,{v:.22,r:.6,ref:16});
  if(ED_O.k>.4&&Math.random()<.5){const a=Math.random()*6.28,r=12+Math.random()*40;puff(270+Math.cos(a)*r,oHM(270+Math.cos(a)*r,712+Math.sin(a)*r)+1.5,712+Math.sin(a)*r,3,.2,1,2.6,3,4,[.62,.68,.62],.06)}
  // Warten, bis der Film passt
  if(EF.halt<0||EF.an)return;
  if(fdKap()-2!==EF.halt){edLicht();return}
  if((EF.wart-=.3)>0||lines.length||sayT>0)return;
  if(edFilmLos())return;
  if(EF.wart<-90){edLicht();talk(['Am schwarzen Turm ist ein Licht blau geworden.',4]);edDanach()}
}
/* ------------------------------------------------------------ Ein Licht wird blau */
const EF={an:false,t:0,i:0,halt:-1,wart:0,dunkel:false,punkt:0,zeit:0,danach:null,ring:-1,hp:0};
const EF_WO=i=>[243.5,i?20.5+i*19:33,646-i];
function edFilmPlan(k,danach){EF.halt=k-1;EF.i=k-1;EF.wart=8;EF.danach=danach}
function edLicht(){EF.halt=-1;EF.dunkel=false;vsSignal()}
function edDanach(){const f=EF.danach;EF.danach=null;f&&f()}
function edFilmLos(){
  if(KAM.an||drive||DLG||FLIEG.an||GF.an||MASCH.an||!pl.ground||!fdRuhe())return false;
  const lang=EF.i===0;Object.assign(EF,{an:true,t:lang?0:5.4,punkt:lang?0:8,zeit:performance.now(),ring:-1,hp:pl.hp});
  KAM.y=[pl.yaw,pl.pitch];KAM.l=[[300,40,744,243,85,634,'Ein Licht']];KAM.i=0;KAM.an=true;edHud(true);EF.l=KAM.l;edFilmKam();return true;
}
// Im Film bleibt nur der Text stehen
function edHud(aus){for(const c of $('#hud').children)if(c.id!=='msg')c.style.visibility=aus?'hidden':''}
function edFilmKam(){
  const k=EF.l[0],t=EF.t,L=EF_WO(EF.i),e=(a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)};let p,z;
  if(t<7.3){const u=e(0,7.3);p=[281-16*u,37-u,731-20*u];z=[243,72+14*u,634]}
  else if(t<13.4){const u=e(7.3,13.4);p=[L[0]+(EF.i?16:20)+16*u,L[1]+3+(EF.i?6:24)*u,L[2]+(EF.i?24:30)+36*u];z=[243.5,L[1]+(EF.i?4:34)*u,L[2]-6*u]}
  else{const u=e(13.4,18);p=[660+22*u,120-6*u,850-10*u];z=[800,118,785]}
  k[0]=p[0];k[1]=p[1];k[2]=p[2];k[3]=z[0];k[4]=z[1];k[5]=z[2];
  pl.yaw=Math.atan2(-(z[0]-p[0]),-(z[2]-p[2]));pl.pitch=Math.atan2(z[1]-p[1],Math.hypot(z[0]-p[0],z[2]-p[2]));
}
function edFilmEnde(){
  if(!EF.an)return;EF.an=false;edHud(false);cv.style.filter='';if(EF.halt>=0)edLicht();if(KAM.an&&KAM.l===EF.l)kamAus();edDanach();
}
// Läuft je Bild, damit die Kamera ruhig fährt
function edFilmBild(){
  if(!EF.an)return;const j=performance.now(),dt=running?Math.min(.05,(j-EF.zeit)/1000):0;EF.zeit=j;
  if(!KAM.an||KAM.l!==EF.l||pl.hp<EF.hp-2){edFilmEnde();return}
  EF.t+=dt;const t=EF.t,L=EF_WO(EF.i),lang=EF.i===0,P=()=>EF.punkt++;
  // Sieben Schläge, von oben nach unten
  if(lang&&EF.punkt<7&&t>1.3+EF.punkt*.58){const i=6-P(),q=EF_WO(i);ton('gong',undefined,0,0,{v:.35+.07*(6-i),r:1.5-.14*(6-i)});flash(q[0],q[1],q[2]+4,[3,.3,.1],60,.5);ruck=Math.max(ruck,.12);if(i===6)say('Der Wind hört auf.',3)}
  if(lang&&EF.punkt===7&&t>5.7){P();EF.dunkel=true;ton('relais',undefined,0,0,{v:1,r:.5});ton('schub',undefined,0,0,{v:.4,r:.4});say('In Eden geht das Licht aus.',2.6)}
  if(EF.punkt===8&&t>8.1){P();EF.dunkel=false;edLicht();EF.ring=0;blend=1.2;blendC=[.55,.8,1];ruck=lang?1.1:.6;ton('energie',undefined,0,0,{v:1,r:.45});ton('gong',undefined,0,0,{v:1,r:.42});if(lang)ton('explosion',undefined,0,0,{v:.45,r:.35});
    flash(L[0],L[1],L[2]+6,[.6,1.8,4],150,2.2);funken(L[0],L[1],L[2]+1,lang?70:35,34,[.5,.8,1],1.6);
    say('Das '+['erste','zweite','dritte','vierte','fünfte','sechste'][EF.i]+' Licht ist blau.',4)}
  if(EF.punkt===9&&t>9.2){P();for(let n=0;n<(lang?5:2);n++)spaeter(n*.55,()=>{if(!EF.an)return;const a=6.28*Math.random();blitz([L[0],L[1],L[2]],[243+Math.cos(a)*12,Math.min(150,L[1]+30+Math.random()*50),640+Math.sin(a)*8]);ton('eisriss',undefined,0,0,{v:.3})})}
  if(!lang&&t>12.6||t>18.2){edFilmEnde();return}
  if(EF.punkt===10&&t>13.6){P();ton('hupe',undefined,0,0,{v:.55,r:.6});say('Thorns Turm antwortet.',4)}
  edFilmKam();
  cv.style.filter=EF.dunkel?`brightness(${(1-.5*clamp((t-5.7)*3,0,1)).toFixed(2)}) saturate(.6)`:'';
}
function edenOrtBild(){
  edFilmBild();if(!EF.an)return;
  const t=EF.t,L=EF_WO(EF.i),n=EF.punkt;
  if(EF.i===0&&n>0&&n<8){const i=7-n,q=EF_WO(i),a=1.3+(n-1)*.58,s=Math.max(0,1-(t-a)*1.6);cube(q[0],q[1],q[2]+.1,1.3+s*1.4,i?9.2:4.4,.4,QT,[1,.14,.05],.5+s*3.5)}
  if(EF.halt>=0&&t>5.7)cube(L[0],L[1],L[2]+.12,1.12,EF.i?9.1:4.2,.2,QT,[.012,.012,.015],0);
  if(EF.ring>=0&&t<13.4){
    const u=t-8.1,r=6+u*46,k=Math.max(0,1-u/4.6),N=72;
    for(let j=0;j<N&&k>.02;j++){const a=j/N*6.2832,x=243.5+Math.cos(a)*r,z=634+Math.sin(a)*r;const y0=GM[(z|0)*W+(x|0)]?WL:oHM(x,z);if(y0>WL+16)continue;cube(x,y0+.25+.5*k,z,r*6.4/N,.35+1.5*k,.8,qy(-a+Math.PI/2),[.35,.72,1],2.6*k)}
    // Säule vom Licht bis in die Wolken
    const w=(EF.i?1.1:2.0)*Math.min(1,u*5)*(.75+.25*Math.sin(u*31))*k;if(w>.03){cube(L[0],L[1]+170,L[2]+.4,w,340,w,QT,[.55,.84,1],3.4*k+.4);cube(L[0],L[1]+170,L[2]+.4,w*.4,340,w*1.6,QT,[.9,.97,1],4*k)}
    cube(L[0],L[1],L[2]+.12,1.4+k,EF.i?9.4:4.6,.4,QT,[.4,.75,1],1+3*k);
  }
  if(t>=13.4){const s=Math.sin(t*9)>0;for(let j=0;j<4;j++){const a=j*1.5708+.785;kugel(800+Math.cos(a)*30,HQ.g+HQ.n*HQ.f+3,785+Math.sin(a)*30,2.4,2.4,2.4,QT,[1,.1,.04],s?3:.3)}
    for(let j=0;j<3;j++){const a=Math.sin(t*.7+j*2.1)*.55;cube(800+j*8-8+Math.sin(a)*70,HQ.g+HQ.n*HQ.f+Math.cos(a)*70,785,1.1,140,1.1,qz(-a),[1,.32,.2],1.1)}}
}
