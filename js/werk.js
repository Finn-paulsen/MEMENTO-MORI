'use strict';
/* Seewerk: Kernkraftwerk am See. Vereinfachtes Reaktormodell, alles Sichtbare hängt an den Zahlen */
const WK={x:742,z:930,g:26,kx:724,kz:946},WS={r:.5,P:100,H:7,T:290,w:1,p:70,n:100,ventil:1,sv:1,not:0,kuppl:1,netz:[1,1,1],turb:true,rohr:true,tot:false,mein:false,ka:0,kb:0,ueb:0,wind:0,rot:0,rotP:[0,0],voss:0,strom:1,duo:false,sag:{},f1:1,f2:1};
const WCAMS=[];let WV=null;
function kraftwerk(){const g=WK.g,B=box;
  // Hof, Zaun, Tor
  B(676,g-1,892,814,g-1,986,GRAVEL);for(let x=722;x<=756;x++)for(let z=892;z<=907;z++)V[idx(x,g-1,z)]=ASPH;
  for(const[a,b]of[[678,728],[752,814]])B(a,g,892,b,g+9,892,CONC);B(814,g,892,814,g+9,984,CONC);B(690,g,984,814,g+9,984,CONC);for(const x of[728,752])B(x-1,g,891,x+1,g+13,893,STEEL);B(728,g+14,892,752,g+15,892,RED);
  for(const[x,z]of[[682,896],[800,896],[800,972]]){
    watch(x,z,g);
    for(const a of [x,x+9])for(const b of [z,z+9])B(a,g-2,b,a+1,g+24,b+1,STEEL);
    B(x-2,g+25,z-2,x+12,g+26,z+12,STEEL);
    for(const a of [x-1,x+11])for(const b of [z-1,z+11])B(a,g+22,b,a,g+24,b,STEEL);
  }
  // Reaktorhalle
  B(704,g-3,928,744,g+40,964,CONC);B(706,g,930,742,g+37,962,0);B(706,g+38,930,742,g+40,962,0);B(704,g+38,928,744,g+39,964,STEEL);for(let x=708;x<742;x+=8)B(x,g+38,930,x+2,g+39,962,DGLASS);
  B(715,g,937,733,g+8,955,WHITE);B(717,g+1,939,731,g+8,953,0);B(711,g+8,933,737,g+8,959,STEEL);B(717,g+8,939,731,g+8,953,0);for(const[a,b]of[[711,933],[736,933],[711,958],[736,958],[723,933],[723,958]])B(a,g,b,a+1,g+7,b+1,STEEL);
  for(let i=0;i<18;i++)B(707,g+(i>>1)-(i>1?1:0),932+i,710,g+(i>>1),932+i,STEEL);B(707,g+8,950,711,g+8,956,STEEL);
  B(706,g+30,945,742,g+31,947,METAL);B(720,g+26,944,728,g+29,948,METAL); // Kran
  B(742,g,956,744,g+9,961,0);for(const z of[934,944,954])B(704,g+24,z,705,g+32,z+4,DGLASS);
  // Kontrollbau mit Büro unten und Schaltwarte oben
  B(704,g-2,908,744,g+26,928,CONC);B(706,g,910,742,g+11,926,0);B(706,g+13,910,742,g+24,926,0);B(706,g+12,910,742,g+12,926,PLANK);
  for(let i=0;i<26;i++)B(709+i,g+(i>>1)-(i>1?1:0),910,709+i,g+(i>>1),914,CONC);B(716,g+12,910,734,g+12,914,0);
  B(708,g+14,927,740,g+22,929,0);for(const x of[708,717,732,740])B(x,g+14,927,x,g+22,927,STEEL);B(736,g,908,741,g+9,909,0);B(730,g,927,736,g+9,929,0);
  B(708,g+13,921,740,g+14,925,STEEL);for(const[a,b]of[[709,716],[718,724],[726,732],[734,740]])B(a,g+14,921,b,g+14,925,PULTG);B(706,g+13,918,706,g+24,918,CONC);
  for(const x of[707,716,725,734])B(x,g+11,917,x+3,g+11,920,GLASS);for(const x of[710,724,736])B(x,g+24,917,x+3,g+24,920,GLASS);B(710,g+2,918,716,g+2,921,PLANK);B(711,g,919,715,g+1,920,WOOD);
  for(const x of[709,717,731])B(x,g+16,908,x+4,g+21,909,DGLASS);B(705,g,916,705,g+8,921,0);B(704,g,916,704,g+8,921,STEEL);
  // Turbinenhalle
  B(746,g-2,908,774,g+24,952,BRICK);B(748,g,910,772,g+22,950,0);B(743,g,915,747,g+9,920,0);B(772,g,926,774,g+13,938,0);for(const z of[912,924,936])B(748,g+23,z,772,g+24,z+4,DGLASS);for(const z of[914,942])B(773,g+12,z,774,g+18,z+5,DGLASS);
  for(const z of[916,942])B(757,g,z,763,g+4,z+1,CONC);B(755,g,945,765,g+10,949,BLUE2);B(753,g,946,753,g+3,948,STEEL);
  B(742,g+18,934,746,g+20,936,METAL);B(746,g+18,934,761,g+20,936,METAL);B(759,g+12,934,761,g+17,936,METAL);
  B(748,g+3,911,748,g+6,914,CHAR);
  // Pumpenhaus am See, Diesel, Umspannwerk, Kühlturm
  B(684,g-6,930,700,g+13,950,BRICK);B(686,g,932,698,g+11,948,0);B(699,g,937,700,g+8,943,0);B(684,g,936,685,g+7,939,0);for(const z of[935,945])B(690,g,z-1,694,g+2,z+1,BLUE);B(700,g+4,939,704,g+5,941,BLUE);B(676,g+1,934,684,g+2,935,BLUE);B(676,g+1,944,684,g+2,945,BLUE);
  B(684,g,956,700,g+12,970,PLANK);B(685,g,957,699,g+11,969,0);B(689,g,956,695,g+8,956,0);B(689,g,961,696,g+4,966,RED);
  for(const z of[958,966,974]){B(762,g,z,767,g+6,z+4,STEEL);for(const a of[763,766])B(a,g+7,z+2,a,g+11,z+2,WHITE);B(764,g+12,z+2,765,g+12,z+2,NEON)}B(756,g,956,774,g+3,956,METAL);B(756,g,980,774,g+3,980,METAL);
  {const X=795,Z=942;for(let y=-2;y<62;y++){const r=11.5+Math.pow((y-44)/46,2)*7;for(let a=-19;a<=19;a++)for(let b=-19;b<=19;b++){const d=Math.hypot(a,b);if(d<=r&&d>r-2.1&&!(y>=0&&y<7&&Math.abs(a)<4&&b<0))V[idx(X+a,g+y,Z+b)]=y>54&&y<59?RED:WHITE}}}
  // Lager, Fässer, Lampen
  for(const[x,z]of[[692,900],[697,903],[780,962],[784,966],[781,970]])LOOSE0.push([fass(x,g,z),RED]);crates(706,g*0+898,g);crates(776,920,g);
  for(const[x,z]of[[716,900],[760,900],[752,976]]){B(x,g,z,x,g+17,z,METAL);B(x-1,g+18,z-1,x+1,g+18,z+1,GLASS)}
  seeWald();
  B(683,39,929,701,40,951,STEEL);
  for(const z of [932,943])B(684,31,z,685,36,z+3,DGLASS);
  for(const z of [932,944])B(689,41,z,695,42,z+3,STEEL);
  for(const z of [958,965])B(684,31,z,684,35,z+3,DGLASS);
  for(const z of [911,921])B(704,42,z,705,47,z+3,DGLASS);
  B(683,38,956,683,38,970,STEEL);
  for(const z of [931,941,951,961])B(703,26,z,703,66,z,CONC);
  tafel(703.94,45,946.5,'w',8.4,6.6,'01',{bg:null,fg:'#f0ede0'});
  tafel(683.94,29.3,944,'w',6,1.4,'PUMPWERK',{bg:'#183b41',fg:'#e5e9d8'});

  // Stahlbetonrahmen und hochliegende Fenster. Auch Dachaufbauten sind echte Zellen.
  for(const x of [748,755,762,769])B(x,g+12,908,x+4,g+20,909,DGLASS);
  for(const x of [746,753,760,767,774])B(x,g,907,x,g+23,907,CONC);
  B(746,g+23,907,774,g+24,907,STEEL);
  for(const x of [706,718,730]){
    B(x,g+41,935,x+7,g+43,941,STEEL);
    B(x+1,g+44,936,x+6,g+44,940,METAL);
  }
  for(const z of [914,938]){
    B(751,g+25,z,769,g+27,z+3,STEEL);
    B(750,g+28,z-1,770,g+28,z+4,METAL);
  }
  B(735,g+10,904,742,g+10,907,STEEL);
  B(705,g+26,907,744,g+26,907,STEEL);
  for(const x of [708,716,726])B(x,g+3,908,x+5,g+8,909,DGLASS);
  for(const x of [710,718,726,734])B(x,g+31,928,x+4,g+36,929,DGLASS);
  for(const x of [684,700])B(x,g,955,x,g+12,955,STEEL);
  B(684,g+12,955,700,g+12,955,STEEL);
  B(689,g+13,963,690,g+20,964,STEEL);
  const schild=(x,y,z,w,h,t,bg='#19373c',fg='#eee9d9')=>
    tafel(x,g+y,z-.06,'n',w,h,t,{bg,fg,px:48,weit:245,e:.06});
  schild(718,12,908,21,3.8,'SEEWERK   /   BLOCK 01');
  schild(739,13.55,908,6,2,'LEITWARTE');
  schild(764,7.5,908,5.5,2,'TURBINE');
  schild(750,7,908,4,5,'01',null);
  schild(692,10.4,956,9,1.8,'DIESEL  /  D2');
  schild(733,4,908,2.4,3.2,'⚠\nZUTRITT\nVERBOTEN','#e8b643','#15181d');
  pulteWerk()}
function fass(x,y,z){const v=[];for(let b=0;b<5;b++)for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)v.push([x+a,y+b,z+c]);return v}
const T0=t=>Math.round(t)+' °C',gegner=()=>foes.some(e=>e.k==='werk'&&e.hp>0&&!e.auf&&e.alert>0),frei=()=>WS.mein?'':'Gesperrt. Erst müssen beide Schlüsselschalter stehen: hier und in der Turbinenhalle.';
function pulteWerk(){const g=WK.g,D=g+15.02,O={sperr:frei},w=(t,i,l,x,o)=>pult(t,i,l,x,D,924.3,'on',Object.assign({},t==='zeiger'?{}:O,o)),d=(t,i,l,x,o)=>pult(t,i,l,x,D,921.9,'on',Object.assign({},O,o));
  // Block 1: Kern
  const stab=()=>WS.r=(pv('sa')+pv('sb')+pv('sc'))/3;for(const[i,x,n]of[['sa',709.7,'links'],['sb',711.4,'mitte'],['sc',713.1,'rechts']])w('regler',i,'Steuerstäbe '+n+', herausgezogen',x,{v:.5,st:.05,c:[.25,.6,1],f:stab});w('zeiger','zP','Leistung',715.2,{w:()=>WS.P/200,txt:()=>Math.round(WS.P)+' %',gut:[.25,.65]});
  d('knopf','scram','SCHNELLABSCHALTUNG: alle Stäbe fallen',711,{c:[1,.05,.03],sperr:()=>'',f:()=>{WS.scram=1;WS.r=0;for(const i of['sa','sb','sc'])setz(i,0);ton('schlag_metall',WK.kx,WK.g+10,WK.kz,{v:1.4,r:.5,ref:60});funk('„Schnellabschaltung! Stäbe fallen!“')}});
  // Block 2: Wasser
  w('hebel','p1','Kühlpumpe 1',718.8,{v:1,c:[.2,.5,.8]});w('hebel','p2','Kühlpumpe 2',720.4,{v:1,c:[.2,.5,.8]});w('hebel','not','Notkühlung',722,{c:[.9,.8,.2],f:v=>WS.not=v});w('zeiger','zW','Wasser im Kern',723.9,{w:()=>WS.w,txt:()=>Math.round(WS.w*100)+' %',gut:[.6,1]});
  d('hebel','sv','Sicherheitsventil',721,{v:1,c:[.9,.3,.1],f:v=>WS.sv=v});
  // Block 3: Dampf und Turbine
  w('regler','ventil','Dampfventil zur Turbine',726.7,{v:1,st:.1,c:[.85,.85,.85],f:v=>WS.ventil=v*1.0});w('hebel','kuppl','Generator am Netz',728.4,{v:1,f:v=>WS.kuppl=v});w('zeiger','zT','Kerntemperatur',730.1,{w:()=>(WS.T-100)/800,txt:()=>T0(WS.T),gut:[.1,.4]});w('zeiger','zN','Turbine',731.9,{w:()=>WS.n/200,txt:()=>Math.round(WS.n*30)+' U/min',gut:[.3,.62]});
  d('hebel','diesel','Notstromdiesel',729,{v:1,c:[.7,.5,.1]});
  // Block 4: Netz
  [['Das Tal',0],['Die Stadt',1],['Thorns Zentrale',2]].forEach(([l,i])=>w('hebel','netz'+i,'Strom für: '+l,734.7+i*1.55,{v:1,c:[.95,.75,.2],f:v=>{WS.netz[i]=v;ton(v?'energie':'energie_aus',undefined,0,0,{v:.8});if(!v&&i===2)funk('„Hier Zentrale. Strom weg, Fahrstuhl steht. Wer hat das Werk?“',4);if(!v&&i===1)RUF.angst+=2}}));
  w('knopf','ueb','NETZ ÜBERLASTEN. Braucht mehr als 115 % Turbine',739.2,{c:[1,.1,.8],f:netzKnall});
  d('knopf','wkam','Werkskameras',735.5,{c:[.3,.9,.5],f:()=>kamera(WCAMS)});d('knopf','strahl','Strahlenkanone laden. Der Schalter ohne Beschriftung',732.5,{kurz:'???',c:[.3,.9,1],f:strahlLaden});d('hebel','wsir','Werkssirene',737.6,{c:[.9,.2,.1]});d('knopf','raeum','Durchsage: „Anlage räumen!“',739.3,{c:[.3,.6,.9],f:()=>{ton('gong',undefined,0,0,{v:.8});funk('„Achtung, Anlage sofort räumen. Das ist keine Übung.“',4);for(const e of foes)if(e.k==='werk'&&!e.ziv&&e.hp>0){e.auf=false;e.flieht=12}}});
  // Schlüsselschalter
  tafel(742.95,g+18.4,916.5,'w',11,6.8,fliessbild,{px:70,e:.9,neu:140,weit:90});tafel(724,g+12.9,892,'n',1,1,' ',{at:-1,nur:()=>false});tafel(740,g+14.9,891.93,'n',19,1.8,'SEEWERK   •   TOR 1',{bg:'#7a1410',fg:'#f5e6c8',e:.2});
  pult('hebel','ka','Schlüsselschalter A',706.02,g+17,918,'e',{c:[.95,.8,.2],f:v=>{if(!v){setz('ka',1);return}WS.ka=1;schluessel()}});pult('hebel','kb','Schlüsselschalter B',749.02,g+5,912.5,'e',{c:[.95,.8,.2],f:v=>{if(!v){setz('kb',1);return}WS.kb=1;schluessel()}});
  WCAMS.push([738,g+30,934,724,g+4,948,'Reaktorbecken'],[769,g+19,947,758,g+5,926,'Turbinenhalle'],[697,g+10,947,690,g+2,936,'Pumpenhaus'],[770,g+60,884,744,g+10,930,'Übersicht'],[742,86,870,800,60,800,'Stadt und Zentrale'])}
function schluessel(){ton('energie',undefined,0,0,{v:.6});if(WS.ka&&WS.kb&&!WS.mein){WS.mein=true;ichSag('schluessel',14);HABE.werk=true;RUF.angst+=6;merke();talk(['Beide Schlüssel stehen. Das Seewerk hört jetzt auf dich.',4],['Die Wachen legen die Waffen weg.',3]);ton('gong',undefined,0,0,{v:.8});for(const e of foes)if(e.k==='werk'&&e.hp>0&&!e.ziv){e.auf=true;e.alert=0}}else if(!WS.mein)say(WS.ka?'Schalter A steht. Schalter B ist in der Turbinenhalle, Nordwand.':'Schalter B steht. Schalter A ist in der Schaltwarte, oben an der Westwand.',5)}
function netzKnall(){if(!WS.turb||WS.n<115){ton('energie_aus',undefined,0,0,{v:.5});say('Zu wenig Druck auf der Leitung. Die Turbine muss über 3450 U/min: Stäbe höher, Generator vom Netz.',5);return}
  WS.ueb=3;RUF.angst+=5;ton('energie',undefined,0,0,{v:1.2,r:1.4});for(const z of[960,968,976])spaeter(.4+R(),()=>{explode(764,WK.g+8,z,7,'strom');blitz([764,WK.g+12,z],[764+(R()-.5)*30,WK.g+2,z+(R()-.5)*30])});
  let i=0;for(const[a,b]of WS.netz[1]?[[757,752],[757,790],[757,818],[843,752],[843,790],[843,818],[776,844],[800,844],[824,844]]:[])spaeter(1+i++*.22,()=>{const y=SITE.city.h+16;if(V[idx(a,y,b)]){carve(a,y,b,2.6,20);flash(a,y,b,[4,4,6],60,.25);ton('bruch_glas',a,y,b,{v:1.4,ref:80,min:0});blitz([a,y,b],[a+(R()-.5)*14,y-12,b+(R()-.5)*14])}});
  if(WS.netz[2]&&!cityDown){for(let f=1;f<9;f++)spaeter(1.6+f*.35,()=>{const x=HQ.x0+5+R()*34,z=R()<.5?HQ.z0:HQ.z1;explode(x,hqY(f)+5,z,5.5,'strom');for(let k=0;k<5;k++)anzuenden(HQ.x0+6+R()*30,hqY(f)-1,HQ.z0+6+R()*30)});for(const e of foes)if(inHQ(e)&&!e.ziv&&!e.boss&&R()<.5)e.taumel=6}
  if(!KAM.an)spaeter(.9,()=>kamera([WCAMS[4]]));spaeter(6,()=>{setz('netz1',0);setz('netz2',0);WS.netz[1]=WS.netz[2]=0})}
function turbineWeg(){WS.turb=false;const g=WK.g;ton('explosion',759,g+8,930,{v:1.5,ref:140,min:0});ton('bruch_metall',759,g+8,930,{v:1.5,ref:120});funk('„Die Turbine! Deckung!“',4);for(let k=0;k<3;k++){const X=[],Y=[],Z=[];for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++){const d=Math.hypot(a,b);if(d<=6.2&&(d>4.3||Math.abs(a)<1||Math.abs(b)<1))for(let c=0;c<2;c++){X.push(a+20);Y.push(b+20);Z.push(c)}}const n=X.length,b=mkBody(Int16Array.from(X),Int16Array.from(Y),Int16Array.from(Z),new Uint8Array(n).fill(STEEL),n);b.mass=1400;carve(759,g+13,922+k*8,8.5,30);place(b,[759,g+15,922+k*8],[0,0,0,1],[(k-1)*38-24,46+k*9,(k-1)*52],[3,9,24*(k&1?-1:1)],false);b.radx=true}explode(759,g+7,930,9)}
let wt=0;function werkStep(dt){const s=WS,g=WK.g,{kx,kz}=WK,near=Math.hypot(pl.x-742,pl.z-930);s.rot+=dt*s.n*.22;s.rotP[0]+=dt*(s.f1||0)*9;s.rotP[1]+=dt*(s.f2||0)*9;s.sicht=(s.sicht??s.r)+((s.tot?0:s.r)-(s.sicht??s.r))*Math.min(1,dt*(s.scram?5:1.4));
  for(const b of bodies)if(b.radx&&b.rb&&!b.wait){if(b.radt!==undefined&&(b.radt-=dt)<0){b.radx=false;continue}if(Math.hypot(...b.v)>26&&tick%3===0)ram(b.p[0]+b.v[0]*.03,b.p[1]+b.v[1]*.03,b.p[2]+b.v[2]*.03,b.radr||7,30)}
  if((wt+=dt)<.05)return;const h=wt;wt=0;const mal=near<260||s.T>330?1:.4;
  // Zustand der Teile hängt an ihren Voxeln
  if(s.still){
    if(near<95&&!s.gemeldet){s.gemeldet=true;funk('Seewerk außer Betrieb. Schäden aus dem letzten Spielstand.',5)}
    return
  }
  if((s.pruefzeit=(s.pruefzeit||0)-h)<=0){s.pruefzeit=.24;werkPruefen(false)}
  if(!s.tot){const diesel=pv('diesel')&&s.kd,eigen=s.turb&&s.gen!==false&&s.n>40&&s.kuppl,strom=eigen||diesel;s.f1+=(((pv('p1')&&s.k1&&strom)?1:0)-(s.f1||0))*h*.8||0;s.f2+=(((pv('p2')&&s.k2&&strom)?1:0)-(s.f2||0))*h*.8||0;if(!(s.f1>=0))s.f1=1;if(!(s.f2>=0))s.f2=1;const f=(s.f1+s.f2)/2,ven=s.rohr?s.ventil:.5;if(s.scram&&s.sicht<.03)s.scram=0;
    const blase=clamp((s.T-330)/250,0,1)+(1-s.w)*.8,rho=.5*(s.r-.5)-.0016*(s.T-290)+.42*blase;s.P=clamp(s.P*Math.exp(rho*h*1.6),.01,900);s.H+=(.07*s.P-s.H)/40*h;const ku=(f*.93+.07)*s.w*(s.T-200)*1.19*(s.T>200?1:0);s.T+=(s.P+s.H-ku)*h/9*1.6;const da=ku/107;s.p=Math.max(1,s.p+(da-ven*s.p/70)*h*4);const ab=s.sv&&s.p>95?(s.p-95)*.06:0;s.p-=ab*h*4;s.ab=ab;
    s.w=clamp(s.w-ab*.012*h-(s.T>420?.012*h:0)-(s.becken===false?.05*h:0)+((strom?.004:0)+(s.not&&strom?.03:0))*h,0,1);const last=s.kuppl&&s.gen!==false?1:1.65;s.n+=((s.turb&&s.rohr?clamp(ven*s.p/70*100*last*(s.rw?.35:1),0,230):0)-s.n)/9*h;if(s.n>175&&s.turb&&(s.ue=(s.ue||0)+h)>3)turbineWeg();else if(s.n<175)s.ue=0;
    if(s.p>150&&s.rohr){s.rohr=false;funk('„Rohrbruch! Heißdampf in der Halle!“',4);explode(746,g+19,935,8,'dampf');explode(738,g+20,935,7,'dampf')}
    const w=(k,b,t)=>{if(b&&!s.sag[k]&&near<130){s.sag[k]=1;funk(t,4)}else if(!b&&s.sag[k]&&s.T<330)s.sag[k]=0};w('heiss',s.T>400,'„Kern über 400 Grad! Mehr Wasser oder Stäbe runter!“');w('frei',s.w<.5,'„Der Kern liegt frei!“');w('dreh',s.n>150,'„Turbine über 4500! Die fliegt uns um die Ohren!“');w('kalt',s.P<8,'Der Kern ist fast aus. Zieh die Stäbe über 55 %, dann kommt er wieder.');if(s.T>800)kernschmelze()}
  else{s.n+=(0-s.n)*h*.3;s.f1=s.f2=0;const d=Math.hypot(pl.x-kx,pl.z-kz);if(d<90&&!KAM.an){if(R()<(1-d/90)*.8)ton('geiger',undefined,0,0,{v:.5,min:.01,str:.6});if(d<62&&!HABE.schutz&&(s.sd=(s.sd||0)-h)<0){s.sd=1;hurt(5+14*(1-d/62))}}if(R()<.5)puff(kx+(R()-.5)*20,g+14,kz+(R()-.5)*20,4,26+R()*14,0,8+R()*7,7,5,R()<.6?SMOKE:[.34,.26,.12],.45)}
  const z=s.tot?0:s.turb&&s.kuppl&&s.gen!==false?clamp(s.n/100,0,1.35):0;s.strom=s.ueb>0?1.2+Math.random()*1.6:z;if(s.ueb>0)s.ueb-=h;
  if(near<170){const v=s.n/100;if(v>.05&&s.turb)klang('turb','l_turbine',759,g+8,930,.8*Math.min(1.3,v),.35+v*.65,{ref:44});if(s.f1>.1)klang('pump1','l_pumpe',692,g+4,935,.6*s.f1,.5+s.f1*.5);if(s.f2>.1)klang('pump2','l_pumpe',692,g+4,945,.6*s.f2,.45+s.f2*.5);klang('kern','l_brumm',kx,g+6,kz,clamp(s.P/140,0,1.2),.8+s.P/500,{ref:26});if(s.ab||!s.rohr&&s.p>8)klang('dampf','l_dampf',742,g+30,935,1,1,{ref:50});if(!s.tot&&(s.T>400||s.w<.5||s.n>150))klang('alarm','l_alarm',724,g+20,920,.5,s.T>600?1.3:1,{ref:40});if(pv('wsir'))klang('wsir','l_sirene',742,g+40,900,1,1,{ref:120});if(!(s.n>40&&s.kuppl)&&pv('diesel')&&s.kd)klang('diesel','l_pumpe',692,g+3,963,.8,1.7)}
  if(near<420&&!s.tot&&s.P>4){if(R()<.35+s.P/400&&s.n>5&&parts.length<MAXP&&(V[idx(795,87,931)]===WHITE||V[idx(795,87,953)]===WHITE)){puff(795+(R()-.5)*14,g+62,942+(R()-.5)*14,3,12+R()*6,1,9+R()*5,5,6,[.82,.82,.84],.22);parts[parts.length-1].up=7}if(s.ab)for(let i=0;i<2;i++)puff(738+(R()-.5)*4,g+41,935,(R()-.5)*10,40,(R()-.5)*10,3,12,2,[.85,.85,.87],.4)}
  if(!s.rohr&&s.p>8&&near<200)for(let i=0;i<2;i++)puff(747+(R()-.5)*3,g+19,935,(R()-.3)*30,(R()-.4)*20,(R()-.5)*30,2,14,1.2,[.88,.88,.9],.4);if(!s.rohr)s.p=Math.max(1,s.p-h*2)}
function werkLicht(){const s=WS,l=kellerLicht();if(Math.hypot(cx0-WK.kx,cz0-WK.kz)<170&&!s.tot){const k=clamp(s.P/100,0,3);l.push([WK.kx,WK.g+11,WK.kz,46,.25*k*(s.T>450?6:1),.9*k,1.9*k])}if(s.tot)l.push([WK.kx,WK.g+12,WK.kz,80,3,1.3,.3]);return l}
function werkBild(){const s=WS,g=WK.g,{kx,kz}=WK;if(Math.abs(cx0-742)+Math.abs(cz0-930)>460)return;
  seeDetails();
  if(!s.tot&&!s.still){const k=clamp(s.P/100,0,3),wy=g+1+6.4*s.w,hot=clamp((s.T-420)/350,0,1),C=[.1+hot*.9,.45-hot*.2,1-hot*.9];cube(kx+.5,g+1.2,kz+.5,14.6,.3,14.6,QT,C,.4+k*1.5);if(s.w>.02){cube(kx+.5,wy,kz+.5,14.9,.12,14.9,QT,[.05+hot*.3,.22,.42],.15+k*.5);if(R()<k*.25)puff(kx+(R()-.5)*13,wy+.4,kz+(R()-.5)*13,0,3+k*3,0,1,2,.9,[.6,.8,.95],.25)}
    for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const x=kx+.5+a*4.4,z=kz+.5+b*4.4,q=s.scram?s.sicht:s.sicht+(pv(a<0?'sa':a?'sc':'sb')-s.r)*.8,y=q*12;cube(x+1.3,g+3.6,z+1.3,.7,5,.7,QT,C,.6+k*2);cube(x-1.3,g+3.6,z-1.3,.7,5,.7,QT,C,.6+k*2);cube(x,g+4+y,z,1,6.4,1,QT,[.07,.07,.08]);cube(x,g+7.6+y,z,1.4,.8,1.4,QT,[.95,.7,.1],.3);cube(x,(g+8+y+g+27)/2,z,.22,Math.max(.1,19-y),.22,QT,[.4,.4,.42])}}
  else if(s.tot)for(let i=0;i<7;i++){const a=i*2.1;cube(kx+Math.cos(a)*i,g+1.4,kz+Math.sin(a)*i,5,1.4+Math.sin(performance.now()*.002+i)*.3,5,qy(i),[1,.35,.05],3)}
  if(s.turb){for(let i=0;i<5;i++){const z=920+i*5,q=qz(s.rot);for(let j=0;j<3;j++)cube(760,g+7,z,1,8.6-i*.5,.9,qmul(q,qz(j*1.0472)),[.62,.64,.68]);cube(760,g+7,z,2.4,2.4,1.6,q,[.35,.36,.4])}cube(760,g+7,930,1.2,1.2,30,qz(s.rot),[.5,.5,.54])}
  for(const[z,i]of[[935,0],[945,1]])if(i?s.k2!==false:s.k1!==false){const q=qx(s.rotP[i]);for(let j=0;j<2;j++)cube(692,g+5,z,.7,4.6,.7,qmul(q,qx(j*1.5708)),[.2,.5,.85]);cube(692,g+5,z,1.6,1.4,1.4,q,[.7,.7,.72])}
  if(!s.tot&&(s.T>400||s.w<.5||s.n>150)&&performance.now()%700<350)for(const[x,y,z]of[[724,g+23,926],[740,g+36,946],[748.6,g+16,930]])cube(x,y,z,1.4,1,1.4,QT,[1,.1,.05],4)}

// Kleine Beschläge folgen ihren Trägerzellen. Keine separate, massive Modellhülle.
function seeDetails(){
  const anth=[.049,.066,.071],zink=[.29,.34,.35],gelb=[.82,.38,.034],rot=[.47,.062,.025];
  const da=(x,y,z,m)=>V[idx(Math.floor(x),Math.floor(y),Math.floor(z))]===m;
  const teil=(x,y,z,w,h,d,c=anth,q=QT,e=-.22)=>cube(x,y,z,w,h,d,q,c,e);
  const nah=Math.hypot(cx0-742,cz0-930)<160;
  function fenster(x,y,z,w,h){
    if(!da(x+w/2,y+h/2,z,DGLASS))return;
    for(const dy of [0,h*.68,h]){
      if(da(x+w/2,y+Math.min(h-.1,dy),z,DGLASS))
        teil(x+w/2,y+dy,z-.12,w+.35,.16,.29);
    }
    for(let i=0;i<=3;i++){
      const a=i*w/3;
      if(da(x+Math.min(w-.1,a),y+1,z,DGLASS))teil(x+a,y+h/2,z-.16,.14,h,.28);
    }
    teil(x+w/2,y-.12,z-.28,w+.6,.23,.64,zink);
  }
  for(const x of [748,755,762,769])fenster(x,38,908,5,9);
  for(const x of [709,717,731])fenster(x,42,908,5,6);
  for(const x of [708,716,726])fenster(x,29,908,6,6);
  for(const x of [710,718,726,734])fenster(x,57,928,5,6);
  // Seefassade
  function west(x,y,z,w,h){
    if(!da(x,y+1,z+1,DGLASS))return;
    for(const a of [0,w/2,w])teil(x-.13,y+h/2,z+a,.3,h,.17);
    for(const b of [0,h*.66,h])teil(x-.13,y+b,z+w/2,.27,.15,w+.24);
    teil(x-.28,y-.14,z+w/2,.69,.22,w+.45,zink);
  }
  for(const z of [934,944,954])west(704,50,z,5,9);
  for(const z of [911,921])west(704,42,z,4,6);
  for(const z of [932,943])west(684,31,z,4,6);
  for(const z of [958,965])west(684,31,z,4,5);
  for(const z of [932,944])if(da(689,41,z,STEEL)){
    teil(692.5,43.1,z+2,7.6,.24,4.55,zink);
    for(let i=0;i<5;i++)teil(688.92,41.28+.32*i,z+2,.38,.16,3.8,anth);
  }
  for(let i=0;i<19;i+=2){
    if(da(683,40,930+i,STEEL)){
      teil(682.8,41.1,931+i,.34,.3,2.1);
      teil(683.2,42.55,931+i,.14,3.14,.14,gelb);
      for(const h of [42.45,44.1])teil(683.2,h,931+i,.14,.14,2.09,gelb);
    }
  }
  for(const z of [934,944])for(let i=0;i<8;i+=2){
    if(da(676+i,28,z,BLUE)){
      teil(677+i,28,z+1,.32,2.32,2.32,anth);
      teil(677+i,29.17,z+1,.35,.15,.86,zink);
    }
  }
  for(const z of [932,961])for(let y=27;y<66;y+=2)if(da(704,y,z,CONC)){
    teil(702.54,y,z+.48,.53,2.02,.52,zink);
    if(y%6===3)teil(703.07,y,z+.48,1.68,.22,.71);
  }
  // Attiken, Handläufe, Geländer und Rohrschellen
  function dach(x,y,z,n,m){
    for(let i=0;i<n;i++){
      const a=x+i*4;
      if(!da(a+1,y-.5,z,m))continue;
      teil(a+2,y,z+.25,4,.27,1.1,anth);
      teil(a+.1,y+1.9,z+.35,.16,3.8,.16,gelb);
      for(const h of [2,3.8])teil(a+2,y+h,z+.35,4.14,.135,.135,gelb);
    }
  }
  dach(705,53,907,10,STEEL);dach(746,51,907,7,STEEL);dach(704,67,928,10,CONC);
  for(const [x,z,h,m] of [[705,908,26,CONC],[743,908,26,CONC],[727,908,26,CONC],[775,909,24,BRICK],[703,931,40,CONC]]){
    for(let i=0;i<h;i+=2){
      if(!da(x===775?774:x===703?704:x,26+i,z,m))continue;
      teil(x+.48,27+i,z-.43,.39,2.03,.39,zink);
      if(i%6===0)teil(x+.48,26.45+i,z-.39,.58,.21,.76,anth);
    }
  }
  for(const x of [706,718,730])if(da(x+3,68,935,STEEL)){
    teil(x+4,68.48,934.92,7.3,2.54,.18);
    for(let i=0;i<7;i++)teil(x+4,67.4+i*.35,934.74,7.2,.12,.43,zink,qx(.38));
  }
  for(const z of [914,938])for(let x=752;x<=768;x+=4)if(da(x,52,z,STEEL)){
    teil(x+1,52.4,z-.1,3.7,2.38,.25);
    for(let i=0;i<5;i++)teil(x+1,51.57+i*.42,z-.28,3.65,.12,.38,zink,qx(.42));
  }
  for(const z of [914,942])if(da(774,41,z+2,DGLASS)){
    for(let i=0;i<4;i++)teil(775.14,41.5,z+i*2,.24,7.3,.16);
    for(const y of [38,42.6,45])teil(775.13,y,z+3,.27,.15,6.3);
  }
  for(const x of [728,752])for(const h of [27,28.5,30,31.5]){
    if(da(x,h,891,STEEL))teil(x+.5,h,890.91,2.96,.68,.17,gelb);
  }
  // Außenkante der vorhandenen Wendeltreppe
  if(Math.hypot(cx0-795,cz0-942)<225){
    let a=-1.57;
    for(let i=0;i<62;i++){
      const r=12+7*((i-44)/46)**2;

      const b=a+2.4/(r+2),u=(a+b)/2;
      const X=t=>795.5+Math.cos(t)*(r+3.83),Z=t=>942.5+Math.sin(t)*(r+3.83);
      a=b;
      if(!da(X(b),26+i,Z(b),STEEL)&&!da(X(u),26+i,Z(u),STEEL))continue;
      const q=qmul(qy(-u-Math.PI/2),qz(.345));
      if(i%2===0)teil(X(b),28.9+i,Z(b),.18,4.2,.18,gelb);
      for(const dy of [1.75,3.67])teil(X(u),27+i+dy,Z(u),3.02,.16,.16,gelb,q);
    }
    for(let i=0;i<48;i++){
      const a=i*Math.PI/24,x=795.5+Math.cos(a)*11.48,z=942.5+Math.sin(a)*11.48;
      if(!da(x,87,z,WHITE))continue;
      teil(x,88,z,1.56,.36,2.23,zink,qy(-a-Math.PI/2));
      if(i%8===0)teil(x,88.55,z,.48,.86,.48,rot,QT,2);
    }
  }
  if(!nah)return;
  for(const x of [735.3,742.7])if(da(x,36,906,STEEL)){
    teil(x,37.04,906,.21,.22,4.3,zink);
    teil(x,38.52,906,.14,.14,5,zink,qx(-.65));
  }
  for(const x of [736.6,741.4])if(da(x,36,905,STEEL))
    teil(x,35.86,905.5,.58,.18,2.3,[1,.83,.57],QT,1.4);
  // Doppeltes Versorgungsrohr an der Maschinenhalle
  for(let i=0;i<28;i+=2){
    if(!da(746+i,36,908,BRICK)&&!da(746+i,36,907,CONC))continue;
    for(const y of [35.8,37]){
      teil(747+i,y,906.35,2.02,.5,.5,y===37?zink:rot);
      if(i%4===0)teil(747+i,y,906.35,.2,.74,.74,anth);
    }
    if(i%4===0)teil(747+i,36.4,906.86,.24,2.16,.43);
  }
  for(const x of [684,700])if(da(x,32,955,STEEL)){
    for(let i=0;i<7;i++)teil(x+.5,26.5+i,954.91,.92,.4,.15,i%2?anth:gelb);
  }
  if(da(692,30,962,RED)){
    teil(692.8,28.6,960.87,5.6,3.5,.24);
    for(let i=0;i<10;i++)teil(692.8,27.15+i*.32,960.6,5.4,.11,.42,zink,qx(.44));
  }
}

// Ein eigener Zufallsgenerator lässt die Platzierung der restlichen Welt unverändert.
function seeWald(){
  let seed=414;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<115;i++){
    const x=i<70?820+Math.floor(rand()*45):703+Math.floor(rand()*114);
    const z=i<70?889+Math.floor(rand()*110):992+Math.floor(rand()*21);
    const y=HM[z*W+x],h=16+Math.floor(rand()*19),mat=rand()<.77?LEAF:LEAF2;
    if(V[idx(x,y-1,z)]!==GRASS||V[idx(x,y,z)]||V[idx(x,y+7,z)])continue;
    let frei=true;
    for(let a=-4;a<=4;a+=2)for(let b=-4;b<=4;b+=2){
      if(V[idx(x+a,y+5,z+b)]||Math.abs(HM[(z+b)*W+x+a]-y)>5)frei=false;
    }
    if(!frei)continue;
    for(let j=5;j<h;j++){
      const radius=(1-j/h)*(4+1.9*((h-j)%4)/3)+.55;
      for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++){
        if(a*a+b*b>radius*radius*(.54+rand()*.84))continue;
        const k=idx(x+a,y+j,z+b);
        if(!V[k])V[k]=mat;
      }
    }
    baumForm(x,y,z,h-3,1,1);box(x,y-1,z,x,y+h-3,z,WOOD);
  }
}
