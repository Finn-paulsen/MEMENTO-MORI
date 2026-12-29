'use strict';
/* Thorns Eitelkeit: Statue vor der Zentrale, Lautsprecher und Plakate im Tal, Funkmast auf dem Turm.
   Modelle aus blender/denkmal.py. Der Zustand steckt in den Voxeln, gezählt wird nur, was fehlt.
   Der Turm speist die Lautsprecher: Fällt er, sind alle still */
const EITEL={l:[],n:0,start:-1,t:40,stand:0,mast:null,fall:false};
const DKZ=[800,826]; // Mitte der Statue
const EITEL_TAL=['Guten Morgen. Hier spricht Direktor Thorn. Ihr Licht brennt, weil ich es will.','Direktor Thorn erinnert: Türen verriegeln, Fenster zählen, Kinder zählen.','Es gibt ihn nicht. Wer ihn sieht, meldet sich bitte trotzdem.','Der neue Zaun ist nicht wegen jemandem. Der neue Zaun ist einfach schön.','Heute ist ein ruhiger Tag. Gestern war auch ruhig. Bitte fragen Sie nicht nach vorgestern.'];
const EITEL_FUNK=[[1,'„Das war nur Blech. Davon habe ich mehr als Sie Nächte.“'],[4,'„Sie machen das mit Absicht. Ich habe Leute, die das zählen.“'],[9,'„Wissen Sie, was ein Plakat kostet? Nein. Sie wissen ja nicht einmal, was ein Haus kostet.“'],[15,'„Lassen Sie eins hängen. Nur eins.“']];
const EITEL_SPRUCH=['ER SORGT\nFÜR LICHT','TÜR ZU,\nLICHT AN','KEINE ANGST.\nTHORN.','ER SIEHT\nALLES ZUERST'];
function eitelPlakat(g,w,h,k){g.fillStyle=['#7e1712','#1d2a30','#8a6a1f','#3a1613'][k%4];g.fillRect(0,0,w,h);g.fillStyle='#e8dcc0';g.beginPath();g.arc(w/2,h*.36,w*.40,0,7);g.fill();
  // Brustbild: Mantel, Kragen, Kopf, Seitenscheitel
  g.fillStyle='#17130f';g.beginPath();g.moveTo(w*.08,h*.72);g.quadraticCurveTo(w*.16,h*.50,w*.40,h*.48);g.lineTo(w*.60,h*.48);g.quadraticCurveTo(w*.84,h*.50,w*.92,h*.72);g.fill();g.fillStyle='#b99a7a';g.beginPath();g.ellipse(w/2,h*.33,w*.15,h*.135,0,0,7);g.fill();g.fillStyle='#17130f';g.beginPath();g.ellipse(w*.48,h*.235,w*.17,h*.06,-.15,0,7);g.fill();g.fillRect(w*.35,h*.24,w*.05,h*.09);g.fillRect(w*.60,h*.24,w*.05,h*.09);
  g.fillRect(w*.41,h*.315,w*.06,h*.012);g.fillRect(w*.53,h*.315,w*.06,h*.012);g.fillRect(w*.44,h*.40,w*.12,h*.012);g.fillStyle='#e8dcc0';g.beginPath();g.moveTo(w*.43,h*.47);g.lineTo(w*.57,h*.47);g.lineTo(w*.5,h*.6);g.fill();g.fillStyle='#96221f';g.fillRect(w*.485,h*.49,w*.03,h*.1);
  g.fillStyle='#f3ead2';g.textAlign='center';g.textBaseline='middle';const L=EITEL_SPRUCH[k%4].split('\n');g.font='700 '+h*.09+'px Bahnschrift,sans-serif';L.forEach((t,i)=>g.fillText(t,w/2,h*(.80+i*.1),w*.9))}
/* -------------------------------------------------------------------- Bauen */
function bauDenkmal(){const G=SITE.city.h,[X,Z]=DKZ;
  // Platz räumen, der alte Brunnen weicht der Statue
  box(790,G,814,810,G+46,836,0);
  for(let z=814;z<=838;z++)for(let x=788;x<=812;x++)if(V[idx(x,G-1,z)]&&V[idx(x,G-1,z)]<=TERR)V[idx(x,G-1,z)]=(x+z)%6<1?GRAVEL:PATH;
  hautSetzen('statue',X-9,G,Z-9,2);EITEL.st=[X-9,G,Z-9];
  EITEL.l.push({art:'statue',x:X+.5,y:G+30,z:Z+.5,fuss:G+10});
  // Funkmast und Schüsseln auf dem Turmdach
  const T=SITE.tower,y=T.h+54;box(T.x-6,y,T.z-6,T.x-6,y+12,T.z-6,0);hautSetzen('funkmast',T.x-9,y,T.z-9,0);hautSetzen('schuessel',T.x-19,y,T.z-19,0);hautSetzen('schuessel',T.x-19,y,T.z+5,3);
  EITEL.mast=[T.x,y,T.z];for(const[a,b]of[[-2,-2],[2,2],[-2,2],[2,-2]])EITEL.mast.push(idx(T.x+a,y+20,T.z+b));
  // Lautsprecher an den Wegen: freie Stelle neben der Straße
  const frei=(x,z)=>{const g=HM[z*W+x];if(shore(x,z)<8||g>70)return 0;const d=roadDist(x,z);if(d<14||d>24)return 0;for(let a=-3;a<=3;a++)for(let c=-4;c<=4;c++){if(Math.abs(HM[(z+c)*W+x+a]-g)>1)return 0;for(let q=g;q<g+23;q++)if(V[idx(x+a,q,z+c)])return 0}return g};
  for(const[x0,z0]of[[352,800],[600,690],[505,700],[470,800],[690,470],[735,480],[395,330],[640,800],[690,640],[455,540]]){let ok=false;for(let r=0;r<44&&!ok;r+=2)for(let a=0;a<16&&!ok;a++){const x=Math.round(x0+Math.cos(a*.3927)*r),z=Math.round(z0+Math.sin(a*.3927)*r),g=frei(x,z);if(!g)continue;ok=true;hautSetzen('sprecher',x-4,g,z-4,a&1);EITEL.l.push({art:'laut',x:x+.5,y:g+18,z:z+.5,at:idx(x,g+18,z)})}}
  // Plakate an glatten Hauswänden zwischen den Fenstern
  let k=0;for(const[x0,z0,w,d,h,g]of HAEUSER){if(k>25||h<12||x0>1000||z0>1000||Math.hypot(x0-SITE.home.x,z0-SITE.home.z)<60)continue;const x1=x0+w-1,z1=z0+d-1;let n=0;
    const an=(x,y,z,N)=>{const quer=N[0]===0;for(let a=-2;a<=2;a++)for(let b=-3;b<=3;b++){const X=x+(quer?a:0),Y=y+b,Z=z+(quer?0:a);if(!V[idx(X,Y,Z)]||V[idx(X,Y,Z)]===GLASS)return false;for(let t=1;t<4;t++)if(V[idx(X+N[0]*t,Y,Z+N[2]*t)])return false}return true};
    for(const[n0,f]of[['s',i=>[x0+i,z1]],['e',i=>[x1,z0+i]],['n',i=>[x0+i,z0]],['w',i=>[x0,z0+i]]]){if(n>1)break;const L=n0==='s'||n0==='n'?w:d;for(let i=4+(k*5)%7;i<L-3;i++){const[x,z]=f(i),N=PN[n0];if(!an(x,g+7,z,N))continue;const K=k;tafel(x+.5+N[0]*.52,g+7.5,z+.5+N[2]*.52,n0,4.4,6.4,(c,a,b)=>eitelPlakat(c,a,b,K),{px:44,weit:120});EITEL.l.push({art:'plakat',x:x+.5,y:g+7,z:z+.5,at:idx(x,g+7,z)});n++;k++;break}}}
}
const eitelHeil=e=>{if(e.art!=='statue')return!!V[e.at];let n=0;const[x,y,z]=EITEL.st;for(let q=y+10;q<y+14;q++)for(let c=0;c<24;c++)for(let a=0;a<19;a++)if(V[idx(x+a,q,z+c)]===FAHRW)n++;return n>22};
// Das Seil hängt an der Statue: Sie bricht im Ganzen über dem Sockel ab. Füllt Q und liefert die Anzahl
function eitelSeil(c){const s=EITEL.st;if(!s||c[0]<s[0]-1||c[0]>s[0]+19||c[2]<s[2]-1||c[2]>s[2]+24||c[1]<s[1]+9||c[1]>s[1]+47)return 0;let n=0;for(let y=s[1]+10;y<s[1]+46;y++)for(let z=s[2];z<s[2]+24;z++)for(let x=s[0];x<s[0]+19;x++){const i=idx(x,y,z);if(V[i]===FAHRW)Q[n++]=i}return n>300?n:0}
// Kippt um die Fußkante in Zugrichtung
function eitelKipp(b,x,z){const l=Math.hypot(x,z)||1,w=.95,h=b.p[1]-EITEL.st[1]-10;x/=l;z/=l;b.rb.setTranslation({x:b.p[0],y:b.p[1]+.6,z:b.p[2]},true);b.rb.setAngvel({x:z*w,y:0,z:-x*w},true);b.rb.setLinvel({x:x*w*h,y:1,z:z*w*h},true);ton('bruch_metall',...b.p,{v:1.2,r:.5,ref:120})}
const eitelMast=()=>{const m=EITEL.mast;if(!m)return false;let n=0;for(let i=3;i<7;i++)if(V[m[i]]===FAHRW)n++;return n>1};
const eitelTon=()=>mission<9&&eitelMast();
// Wer spricht gerade als Thorn? Erst er selbst, später seine Stimme in der Maschine
const thornDa=()=>krahl&&krahl.hp>0&&mission<9&&!HABE.krahlweg||typeof geistWach==='function'&&geistWach();
/* -------------------------------------------------------------------- Ablauf */
function eitelWeg(e){EITEL.n++;if(EITEL.start<0)return;RUF.angst+=e.art==='statue'?8:.5;const nah=Math.hypot(e.x-pl.x,e.z-pl.z)<220;
  if(e.art==='statue'){ton('glocke',e.x,e.y,e.z,{v:1.4,r:.6,ref:160});HABE.statue=true;merke();merk('Thorn in Bronze','Er liegt jetzt. Er zeigt immer noch auf jemanden.');spaeter(2.6,()=>thornDa()?funk('„Der Bildhauer hat zwei Jahre gebraucht. Sie hatten wohl gerade nichts vor.“',6):say('Thorn liegt auf dem Gesicht. Endlich hört er jemandem zu.',5));return}
  if(e.art==='laut'&&nah){ton('energie_aus',e.x,e.y,e.z,{v:.6,ref:60});for(let i=0;i<8;i++)puff(e.x,e.y,e.z,(R()-.5)*22,R()*14,(R()-.5)*22,.4,0,.4,[.6,.8,1],1)}
  const k=EITEL.n,z=EITEL_FUNK.find(q=>q[0]===k);if(z&&thornDa())spaeter(1.6,()=>funk(z[1],5));if(k===1)merk('Thorns Gesicht','Es hängt überall. Er wird nervös, wenn es fehlt.')}
// Der Turm ist gefallen: Überall im Tal knackt es noch einmal, dann ist Ruhe
function eitelStill(){if(HABE.still)return;HABE.still=true;merke();spaeter(1.2,()=>funk('„Hier spricht Direktor Th…“',2.4));spaeter(4.2,()=>{ton('energie_aus',undefined,0,0,{v:.8,str:0});talk(['Im ganzen Tal verstummen die Lautsprecher. Man hört wieder den Wind.',5])});merk('Funkstille','Der Turm ist weg. Seitdem redet Thorn nicht mehr aus jedem Mast.')}
let eitT=0;function eitelStep(dt){if((eitT+=dt)<.5)return;const q=eitT;eitT=0;
  for(const e of EITEL.l)if(!e.weg&&!eitelHeil(e)){e.weg=true;eitelWeg(e)}if(EITEL.start<0)EITEL.start=EITEL.n;
  if(KRYO.in||!running)return;EITEL.t-=q;
  const s=EITEL.l[0];if(s&&!s.weg&&!EITEL.sag&&sayT<=0&&!DLG&&!drive&&mission>3&&Math.hypot(pl.x-s.x,pl.z-s.z)<52){EITEL.sag=true;say('Thorn in Bronze, zehn Meter hoch. Dein Truck hat ein Seil.',5)}
  if(EITEL.t>0||!eitelTon()||SPR.jetzt||SPR.plausch||funkT>0||sayT>0||DLG||KAM.an)return;let b=null,d=150;for(const e of EITEL.l)if(e.art==='laut'&&!e.weg){const l=Math.hypot(e.x-pl.x,e.z-pl.z);if(l<d){d=l;b=e}}
  if(!b||pl.y<HM[(pl.z|0)*W+(pl.x|0)]-6){EITEL.t=4;return}EITEL.t=75+R()*50;const t=EITEL_TAL[EITEL.stand++%EITEL_TAL.length];ton('gong',b.x,b.y,b.z,{v:.6,ref:70,r:.9});spaeter(1,()=>{if(!SPR.jetzt&&eitelTon())sprich([sprKey('',t)],{ort:()=>[b.x,b.y,b.z],ref:46,v:.85})})}
/* -------------------------------------------------------------------- Bilder */
function eitelBild(){const m=EITEL.mast;if(!m||Math.hypot(m[0]-cx0,m[2]-cz0)>1100)return;const t=performance.now()*.001,an=t%1.6<.55;if(!an)return;for(const[h,s]of[[61,1.5],[47,.9],[32,.9],[17,.9]]){if(V[idx(m[0],m[1]+(h>50?60:h-2),m[2])]!==FAHRW)continue;if(h>50)cube(m[0]+.5,m[1]+h+.4,m[2]+.5,s,s,s,QT,[1,.06,.03],5);else for(const a of[-1,1]){const r=h===17?4.9:h===32?4.3:3.3;cube(m[0]+.5+a*r,m[1]+h+1,m[2]+.5+a*r,s,s,s,QT,[1,.06,.03],4)}}}
