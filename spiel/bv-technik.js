'use strict';
/* MEMENTO MORI - Prolog, beschädigbare Technik: Kühlleitungen mit Verteiler, Lichtverteiler, Hydraulik am Schott, ELICs Augen.
   Alles reagiert auf Schüsse und Hammer und lässt sich von Hand beruhigen. Der Zustand liegt in HABE.tk:
   auge (Bits, welche Augen zerschlagen sind), leck (Bits, welche Druckstellen offen sind), zu (Bits, welche Handräder zugedreht sind), licht, hyd.
   Kühlung: Jedes offene Leck kostet Druck. Fällt er zu tief, wird das Aggregat heiß und wirft das Licht ab. Zudrehen genügt, dann erholt er sich.
   Das Rad wieder aufdrehen lässt an derselben Stelle erneut Dampf austreten */
const TK={druck:1,heiss:0,dampf:[0,0,0],rad:[0,0,0],seh:0,uhr:0,zeig:1};
// Druckstellen am Rohr unter der Decke: West und Mitte im Kryosaal, Ost im Vorraum. Reihenfolge wie die Handräder von rechts nach links
const TK_LECK=[[KX-59.5,KY+9.95,KZ+1.6],[KX-31.5,KY+9.95,KZ+1.6],[KX+7.5,KY+9.95,KZ+1.6]],TK_NAME=['West','Mitte','Ost'],TK_VX=KX-.4,TK_VZ=KZ+15,TK_RAD=[-2.3,0,2.3],TK_LI=[KX-1.5,KY,KZ-14],TK_HY=[KX+4,KY,KZ-14];
const tkS=()=>HABE.tk||(HABE.tk={auge:0,leck:0,zu:0}),tkBit=(k,i)=>!!(HABE.tk&&HABE.tk[k]>>i&1),tkAuge=i=>tkBit('auge',i),tkBlind=()=>EL_AUGEN.reduce((n,_,i)=>n+(tkAuge(i)?1:0),0);
const tkOffen=i=>tkBit('leck',i)&&!tkBit('zu',i),tkLeckt=()=>HABE.kryo&&bwHier()&&TK_LECK.some((_,i)=>tkOffen(i)),tkLicht=()=>!!(HABE.tk&&HABE.tk.licht),tkHyd=()=>!!(HABE.tk&&HABE.tk.hyd);
const tkKuehl=()=>tkLeckt()?TK.druck<.3?'kritisch':'leck':TK.heiss?'kritisch':'stabil';
/* ------------------------------------------------------------------- Bauen */
function tkBau(){const Y=KY,still={zahlen:1,schild:{}};
  TK_RAD.forEach((x,i)=>{pult('knopf','tk_rad'+i,'Handrad, Strang '+TK_NAME[i],TK_VX+x,Y+4.8,TK_VZ-1.9,'n',{...still,f:()=>tkDreh(i)}).at=idx(Math.floor(TK_VX+x),Y+4,KZ+15)});
  pult('knopf','tk_kabel','Lichtverteiler',TK_LI[0],Y+5,TK_LI[2]+.9,'s',{...still,sperr:()=>tkLicht()?'':'Der Verteiler für das Licht in Saal und Vorraum. Er brummt leise.',f:tkFlicken}).at=idx(Math.floor(TK_LI[0]),Y+4,KZ-15);
  tafel(TK_VX,Y+8,TK_VZ-.62,'n',1.72,1.72,tkUhr,{at:-1,weit:40,e:.7,px:100,neu:120})}
// Aus kryoStand, nach Laden oder Kapitelwechsel
function tkStand(){const an=HABE.tk||{zu:0};Object.assign(TK,{druck:1,heiss:0,dampf:[0,0,0],rad:[0,1,2].map(i=>an.zu>>i&1),seh:0,uhr:0,zeig:1,warn:0})}
/* ------------------------------------------------------------------ Treffer
   Alles, was sich beschädigen lässt: Mitte, Radius, Aktion. Liefert true, wenn der Schuss dort endet */
function tkZiele(){const Z=[];EL_AUGEN.forEach((p,i)=>{if(!tkAuge(i))Z.push([p[0],p[1]-1.75,p[2],1.05,()=>tkAugeWeg(i)])});TK_LECK.forEach((p,i)=>{if(!tkBit('leck',i))for(const x of[-.7,0,.7])Z.push([p[0]+x,p[1]-.1,p[2],.85,()=>tkBruch(i)])});
  if(!tkLicht())for(const y of[4.2,6.1])Z.push([TK_LI[0],TK_LI[1]+y,TK_LI[2]+.2,1.45,tkLichtWeg]);if(!tkHyd())for(const y of[1.6,3.2,4.8,6.4,8])Z.push([TK_HY[0],TK_HY[1]+y,TK_HY[2]+.7,.8,tkHydWeg]);return Z}
function tkTreffer(o,d,max){if(!bwHier()||KRYO.in||kryoFern(o[0],o[2])>45||o[1]>KY+12)return false;let b=null,bt=max;for(const z of tkZiele()){const x=z[0]-o[0],y=z[1]-o[1],w=z[2]-o[2],t=x*d[0]+y*d[1]+w*d[2];if(t<=0||t-z[3]>bt)continue;const q=x*x+y*y+w*w-t*t;if(q>z[3]*z[3])continue;const e=Math.max(.1,t-Math.sqrt(z[3]*z[3]-q));if(e<bt+.6){bt=Math.min(bt,e);b=z}}
  if(!b)return false;b[4]();merke();setGoal();return true}
// In den engen Räumen steht man nah davor, deshalb dünne Funken
const tkFein=(x,y,z,n,v)=>{const a=FUNKEN.length;funken(x,y,z,n,v);for(let i=a;i<FUNKEN.length;i++)FUNKEN[i].d=.045},tkFunken=(x,y,z,n)=>{tkFein(x,y,z,n,16);flash(x,y,z,[2,1.6,1],18,.08)};
/* ----------------------------------------------------------------- ELICs Augen */
function tkAugeWeg(i){const p=EL_AUGEN[i],y=p[1]-1.75;tkS().auge|=1<<i;tkFunken(p[0],y,p[2],14);ton('bruch_glas',p[0],y,p[2],{v:1,r:1.3});ton('energie_aus',p[0],y,p[2],{v:.6,r:1.7});for(let k=0;k<7;k++)debris(p[0],y,p[2],(R()-.5)*14,R()*5,(R()-.5)*14,.12+R()*.12,k%2?DUNKEL:GLASS,5);TK.seh=0;hitT=.2}
// Sieht dich ein Auge lange genug, ruft es die Wacheinheit. Nur wenn ELIC dir nicht mehr traut
function tkMelden(dt){const e=BW.d;TK.uhr-=dt;if(!enSecu()||HABE.bv_kameraAus||!bwLebt()||e.m!=='streife'||TK.uhr>0||HABE.bv_frei||DLG||elHaltung()==='hilfsbereit'){TK.seh=Math.max(0,TK.seh-dt);return}
  const i=EL_AUGEN.findIndex((p,k)=>!tkAuge(k)&&EL.dreh[k]&&EL.dreh[k].sieh&&Math.hypot(p[0]-pl.x,p[2]-pl.z)<48);if(i<0){TK.seh=Math.max(0,TK.seh-dt);return}
  TK.seh+=dt;const p=EL_AUGEN[i];if(TK.seh>2&&(TK.piep=(TK.piep||0)-dt)<0){TK.piep=.5;ton('geraet',...p,{v:.6,r:2.1,ref:30,min:.05})}
  if(TK.seh>4){TK.seh=0;TK.uhr=18;e.lk=[pl.x,0,pl.z];e.alert=0;bwModus(e,'sucht');ton('hupe',...p,{v:.4,r:2,ref:35});if(!BW.gesagt.auge){BW.gesagt.auge=1;say('Ein Auge an der Decke hat dich gemeldet. Die Drohne kommt.',5)}}}
/* ------------------------------------------------------------------- Kühlung */
function tkBruch(i){const p=TK_LECK[i],e=BW.d;tkS().leck|=1<<i;hitT=.2;tkFunken(...p,8);ton('schlag_metall',...p,{v:1.1,r:.7,ref:35});for(let k=0;k<5;k++)debris(p[0],p[1]-.4,p[2],(R()-.5)*10,-R()*4,(R()-.5)*10,.14,k%2?DUNKEL:STEEL,5);
  if(!HABE.kryo)return say('Ein paar Tropfen, mehr nicht. Ohne Notstrom steht die Leitung leer.',4);
  if(!tkOffen(i))return say('Es bleibt still. Dieser Strang ist zugedreht.',3);tkPlatzt(i);if(!BW.gesagt.dampf){BW.gesagt.dampf=1;say('Kühlmittel schießt heraus. Im Nebel sieht dich niemand. Am Kühlverteiler im Vorraum lässt es sich abdrehen.',6)}}
// Der erste Stoß lockt die Drohne an. Hängt sie direkt darunter, friert sie kurz ein
function tkPlatzt(i){const p=TK_LECK[i],e=BW.d;ton('zischen',...p,{v:1.4,r:.7,ref:45});ton('l_dampf',...p,{v:1,ref:45});ruck=Math.max(ruck,Math.hypot(pl.x-p[0],pl.z-p[2])<20?.25:.08);for(let k=0;k<26;k++)puff(p[0]+(R()-.5)*2,p[1]-.6,p[2],(R()-.5)*16,-10-R()*14,(R()-.5)*16,.8,6,1.6,[.78,.86,.9],.34);
  if(!bwLebt()||e.m==='raus'||e.m==='heim')return;const l=Math.hypot(e.x-p[0],e.z-p[2]);if(l<6.5){e.stoss=1.6;hurtFoe(e,25);ton('eisriss',e.x,e.y+4,e.z,{v:.9});for(let k=0;k<12;k++)puff(e.x+(R()-.5)*3,e.y+4,e.z+(R()-.5)*3,(R()-.5)*3,1,(R()-.5)*3,.5,1.5,1.4,[.8,.92,1],.5)}
  else if(l<60&&e.m!=='jagt'){e.alert=0;e.lk=[p[0],0,p[2]];bwModus(e,'sucht');e.mt=0}}
function tkDreh(i){const t=tkS(),p=TK_LECK[i],zu=!tkBit('zu',i);t.zu^=1<<i;merke();ton('knarren',TK_VX+TK_RAD[i],KY+5,TK_VZ-2,{v:.7,r:.8});ton('schlag_metall',TK_VX,KY+5,TK_VZ-2,{v:.25,r:.6});if(!HABE.kryo)return say(zu?'Zugedreht.':'Offen.',1.6);
  if(!tkBit('leck',i))return say(zu?`Strang ${TK_NAME[i]} ist zu.`:`Strang ${TK_NAME[i]} führt wieder Kühlmittel.`,2.5);
  if(zu)say(`Strang ${TK_NAME[i]} ist zu. Das Zischen hört auf.`,3);else spaeter(.7,()=>{if(tkOffen(i)&&bwHier())tkPlatzt(i)})}
// Liegt die Linie von a nach b im Dampf?
function tkDampf(ax,az,bx,bz){for(let i=0;i<3;i++){if(TK.dampf[i]<.45)continue;const p=TK_LECK[i],x=bx-ax,z=bz-az,l=x*x+z*z||1,t=clamp(((p[0]-ax)*x+(p[2]-az)*z)/l,0,1);if(Math.hypot(ax+x*t-p[0],az+z*t-p[2])<5.4)return true}return false}
function tkKuehlStep(dt){let n=0;for(let i=0;i<3;i++){const an=HABE.kryo&&tkOffen(i);if(an)n++;const z=an?Math.min(1,.12+TK.druck*2):0;TK.dampf[i]+=(z-TK.dampf[i])*(1-Math.exp(-dt*(an?1.6:1.1)));TK.rad[i]+=((tkBit('zu',i)?1:0)-TK.rad[i])*(1-Math.exp(-dt*3.5));
    const s=TK.dampf[i],p=TK_LECK[i];if(s<.05)continue;const l=Math.hypot(p[0]-cx0,p[2]-cz0);if(l>75)continue;klang('tkd'+i,'l_dampf',...p,.75*s,1.15,{ref:26});
    if(R()<dt*24*s)puff(p[0]+(R()-.5)*1.4,p[1]-.7,p[2],(R()-.5)*9,-13-R()*8,(R()-.5)*9,.6,5.5,1.5,[.78,.86,.9],.3);if(R()<dt*13*s){const a=R()*6.28,r=R()*4.6;puff(p[0]+Math.cos(a)*r,KY+1+R()*6.5,p[2]+Math.sin(a)*r,Math.cos(a)*2,.4+R(),Math.sin(a)*2,2.6,2.2,2.8,[.66,.75,.8],.3)}}
  TK.druck=clamp(TK.druck+(n?-n*dt/55:dt/14),0,1);if(!n&&TK.druck>.6)TK.heiss=0;
  if(n&&TK.druck<.62&&!TK.warn){TK.warn=1;bwSag('KÜHLDRUCK FÄLLT. STRANG AM KÜHLVERTEILER SCHLIESSEN.',5)}if(TK.druck>.95)TK.warn=0;
  if(n&&TK.druck<.25&&!TK.heiss&&!HABE.bv_frei){TK.heiss=1;if(HABE.bv_licht){EL.selbst=1;tkDunkel();spaeter(1,()=>EL.selbst=0);say('Das Aggregat läuft heiß und wirft das Licht ab. Dreh erst den offenen Strang zu.',6)}}}
/* ----------------------------------------------------------------- Licht, Hydraulik */
function tkDunkel(){HABE.bv_licht=false;enHebel();if(HABE.kryo)kryoLampen(true);ton('energie_aus',undefined,0,0,{v:1});merke();setGoal()}
const tkLichtSperre=()=>tkLicht()?'Kein Kontakt. Der Lichtverteiler im Vorraum ist zerschossen.':TK.heiss&&!HABE.bv_licht?'Das Aggregat ist zu heiß. Erst am Kühlverteiler im Vorraum abdrehen und kurz warten.':'';
function tkLichtWeg(){const p=TK_LI;tkS().licht=1;hitT=.2;tkFunken(p[0],p[1]+5,p[2]+1,22);ton('explosion',p[0],p[1]+5,p[2]+1,{v:.25,r:1.9});ton('energie',p[0],p[1]+5,p[2]+1,{v:1,r:.8});for(let k=0;k<3;k++)BLITZ.push({p:[[p[0],p[1]+5,p[2]+.7],[p[0]+(R()-.5)*3,p[1]+4+R()*3,p[2]+2],[p[0]+(R()-.5)*5,p[1]+R()*7,p[2]+3]],t:.14});
  if(HABE.bv_frei)return;if(HABE.bv_licht)tkDunkel();else if(HABE.kryo)return say('Der Lichtverteiler ist hin. Er lässt sich von Hand flicken.',4);say(HABE.kryo?'Saal und Vorraum werden dunkel. Der Verteiler lässt sich von Hand flicken.':'Der Lichtverteiler ist hin. Ohne ihn bleibt es nach dem Start dunkel. Er lässt sich von Hand flicken.',5)}
function tkFlicken(){const p=TK_LI;tkS().licht=0;merke();for(let i=0;i<3;i++)spaeter(i*.35,()=>{ton('klick',p[0],p[1]+5,p[2]+1,{v:.8,r:.8+i*.2});tkFein(p[0]+(R()-.5),p[1]+5,p[2]+1,4,8)});
  if(HABE.kryo&&!HABE.bv_licht&&enLast()<2&&!TK.heiss)spaeter(1.1,()=>{if(tkLicht()||enLast()>1||!bwHier())return;HABE.bv_licht=true;enHebel();kryoLampen(true);merke();setGoal();ton('energie',undefined,0,0,{v:.6,r:1.1});say('Zwei Kabel zusammengedreht. Das Licht ist wieder da.',3.5)});
  else say(HABE.kryo&&!HABE.bv_licht?'Geflickt. Das Licht schaltest du an der Lastverteilung ein.':'Zwei Kabel zusammengedreht. Das hält eine Weile.',4)}
function tkHydWeg(){const p=TK_HY;tkS().hyd=1;hitT=.2;tkFunken(p[0],p[1]+3,p[2]+1.4,8);ton('zischen',p[0],p[1]+3,p[2]+1,{v:1,r:.55});ton('schlag_metall',p[0],p[1]+3,p[2]+1,{v:1,r:.6});for(let k=0;k<16;k++)puff(p[0],p[1]+2.2,p[2]+1.5,(R()-.5)*8,2+R()*4,3+R()*8,.25,1,.8,[.07,.05,.03],.8);
  say(HABE.el_schott==='zu'?'Öl läuft die Wand hinunter. Das Schott hängt nur noch an seinem Gewicht. Stemm es hoch.':'Öl läuft die Wand hinunter. Die Motoren am Schott haben keine Kraft mehr.',5)}
/* ------------------------------------------------------------------- Ablauf */
function tkStep(dt){if(!bwHier()||KRYO.in){TK.dampf.fill(0);return}tkKuehlStep(dt);if(pl.y>KY+9||kryoFern(pl.x,pl.z)>5)return;tkMelden(dt);
  bvWeg(TK_VX-3.9,TK_VZ-1.5,TK_VX+3.9,TK_VZ);bvWeg(TK_HY[0]-.8,TK_HY[2],TK_HY[0]+.8,TK_HY[2]+.9);
  if(tkLicht()&&HABE.kryo&&R()<dt*1.6)tkFunken(TK_LI[0]+(R()-.5),TK_LI[1]+5.2,TK_LI[2]+1,4);
  if(HABE.kryo)EL_AUGEN.forEach((p,i)=>{if(tkAuge(i)&&R()<dt*.35)tkFein(p[0],p[1]-1.9,p[2],3,7)})}
/* ------------------------------------------------------------------ Zeichnen */
function tkUhr(g,w,h){const m=w/2,v=HABE.kryo?TK.druck*3:0,t=performance.now()*.001,W_=b=>(-225+b*67.5)*Math.PI/180;TK.zeig+=(v-TK.zeig)*.2;g.fillStyle='#14181a';g.fillRect(0,0,w,h);g.fillStyle='#e6e0c8';g.beginPath();g.arc(m,m,w*.48,0,7);g.fill();g.lineWidth=w*.07;g.strokeStyle='#c2281c';g.beginPath();g.arc(m,m,w*.4,W_(0),W_(.75));g.stroke();g.strokeStyle=g.fillStyle='#14181a';g.textAlign='center';g.textBaseline='middle';g.font=`700 ${h*.17}px Bahnschrift,sans-serif`;
  for(let b=0;b<=4;b++){const a=W_(b),c=Math.cos(a),s=Math.sin(a);g.lineWidth=w*.025;g.beginPath();g.moveTo(m+c*w*.46,m+s*w*.46);g.lineTo(m+c*w*.36,m+s*w*.36);g.stroke();g.fillText(b,m+c*w*.25,m+s*w*.25)}g.font=`600 ${h*.12}px Bahnschrift,sans-serif`;g.fillText('bar',m,h*.8);
  const a=W_(TK.zeig+(tkLeckt()?Math.sin(t*23)*.06:0));g.strokeStyle='#b3221a';g.lineWidth=w*.045;g.beginPath();g.moveTo(m,m);g.lineTo(m+Math.cos(a)*w*.36,m+Math.sin(a)*w*.36);g.stroke();g.fillStyle='#14181a';g.beginPath();g.arc(m,m,w*.06,0,7);g.fill()}
function tkBild(){TK_LECK.forEach((p,i)=>{if(Math.abs(p[0]-cx0)<75)bvTeil('tl'+i,tkBit('leck',i)?'druckstellek':'druckstelle',p,QT)});
  if(cx0<KX-55)return;
  bvTeil('tkv','kuehlrohre',[TK_VX,KY,TK_VZ],RIQ.n);TK_RAD.forEach((x,i)=>{bvTeil('tkr'+i,'ventilrad',[TK_VX+x,KY+4.8,TK_VZ-1.78],qmul(RIQ.n,qz(TK.rad[i]*7)));const an=HABE.kryo,l=an&&tkOffen(i);kugel(TK_VX+x,KY+6.35,TK_VZ-1.12,.3,.3,.2,QT,l?[1,.12,.05]:tkBit('zu',i)?[1,.65,.15]:[.25,1,.4],an?l?1.2+Math.sin(performance.now()*.012):1.1:.05)});
  bvTeil('tkl',tkLicht()?'lichtkastenk':'lichtkasten',TK_LI,RIQ.s);bvTeil('tkh',tkHyd()?'hydraulikk':'hydraulik',TK_HY,RIQ.s)}
