'use strict';
/* Pulte: Knöpfe, Regler, Hebel, Räder und Anzeigen, die an Voxeln hängen. n = Blickrichtung der Fläche */
const PULT=[],KAM={an:false,i:0,l:[]};let pz=null;
const PN={n:[0,0,-1,1,0,0,0,1,0],s:[0,0,1,1,0,0,0,1,0],w:[-1,0,0,0,0,1,0,1,0],e:[1,0,0,0,0,1,0,1,0],os:[0,1,0,1,0,0,0,0,-1],on:[0,1,0,1,0,0,0,0,1]};
// typ: knopf, hebel (0/1), regler (0..1), rad (0..1), zeiger (nur Anzeige)
function pult(typ,id,l,x,y,z,n,o){const c=Object.assign({typ,id,l,x,y,z,n,v:0,st:typ==='regler'||typ==='rad'?.1:1,p:0},o);const N=PN[n];c.at=idx(Math.floor(x-N[0]*.6),Math.floor(y-N[1]*.6),Math.floor(z-N[2]*.6));PULT.push(c);return c}
const pu=id=>PULT.find(c=>c.id===id),pv=id=>{const c=pu(id);return c?c.v:0};
function setz(id,v){const c=pu(id);if(c)c.v=v}
function bedien(c,r,k){if(c.weg||c.typ==='zeiger')return;c.p=1;fernMerken(c);kabelImpuls(c);if(c.sperr){const s=c.sperr();if(s){ton('klick',c.x,c.y,c.z,{v:.8});say(s,3);return}}
  if(c.typ==='knopf'){ton('knopf',c.x,c.y,c.z,{v:.9});c.f&&c.f(1)}else if(c.typ==='hebel'){c.v=c.v?0:1;ton('schalter',c.x,c.y,c.z,{v:1});ton('relais',c.x,c.y,c.z,{v:.5});c.f&&c.f(c.v)}else{const v=clamp(+(c.v+r*c.st).toFixed(3),0,1);if(v===c.v)return;c.v=v;ton('klick',c.x,c.y,c.z,{v:.7,r:.8+v*.6,str:0});c.f&&c.f(v)}}
const pwert=c=>c.txt?c.txt(c.v):c.typ==='hebel'?(c.v?'an':'aus'):c.typ==='knopf'?'':Math.round(c.v*100)+' %';
const ptip=c=>c.typ==='zeiger'?c.l+': '+c.txt():c.l+(pwert(c)?': '+pwert(c):'')+'   ·   '+(c.typ==='knopf'?'E drückt':c.typ==='hebel'?'E legt um':'E hoch, Q runter');
function pzSuche(){if(drive||KAM.an)return null;const d=fwd();let b=null,bs=9;for(const c of PULT){if(c.weg)continue;const x=c.x-pl.x,y=c.y-pl.eye,z=c.z-pl.z,t=x*d[0]+y*d[1]+z*d[2];if(t<.5||t>15)continue;{const N=PN[c.n];if(N&&!N[1]&&x*N[0]+z*N[2]>.2)continue}const q=Math.hypot(x-d[0]*t,y-d[1]*t,z-d[2]*t);if(q<(c.typ==='regler'?1.15:.95)&&q+t*.02<bs){b=c;bs=q+t*.02}}if(b){const l=Math.hypot(b.x-pl.x,b.y-pl.eye,b.z-pl.z),h=ray(pl.x,pl.eye,pl.z,(b.x-pl.x)/l,(b.y-pl.eye)/l,(b.z-pl.z)/l,l-1.6);if(h)return null}return b}
function pultStep(dt){for(const c of PULT){if(c.p)c.p=Math.max(0,c.p-dt*4)}if(tick%6===3)pz=pzSuche();if(tick%20===9)for(const c of PULT)if(!c.weg&&!V[c.at]){c.weg=true;if(Math.hypot(c.x-pl.x,c.z-pl.z)<120){for(let i=0;i<5;i++)puff(c.x,c.y,c.z,(R()-.5)*24,R()*16,(R()-.5)*24,.4,0,.4,[.6,.8,1],1);ton('relais',c.x,c.y,c.z,{v:1,r:.6})}c.kaputt&&c.kaputt()}
  if(KAM.an&&!(EF.an&&EF.t<2.5)&&(keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||keys.Space))kamAus()}
function kamera(l){if(KAM.an&&KAM.l===l)KAM.i=(KAM.i+1)%l.length;else{KAM.l=l;KAM.i=0;KAM.y=[pl.yaw,pl.pitch];KAM.an=true}const k=l[KAM.i];pl.yaw=Math.atan2(-(k[3]-k[0]),-(k[5]-k[2]));pl.pitch=Math.atan2(k[4]-k[1],Math.hypot(k[3]-k[0],k[5]-k[2]));ton('relais',undefined,0,0,{v:.6});say('Kamera '+(KAM.i+1)+': '+k[6]+'   ·   E weiter, W zurück ans Pult',4)}
function kamAus(){if(!KAM.an)return;KAM.an=false;[pl.yaw,pl.pitch]=KAM.y}
function pultBild(){for(const c of PULT){if(c.weg||Math.abs(c.x-cx0)+Math.abs(c.z-cz0)+Math.abs(c.y-cy0)>110||c.zahlen)continue;const N=PN[c.n],b=(u,w,n,a,h,t,col,e,r)=>{const s=[Math.abs(N[3]*a+N[6]*h+N[0]*t),Math.abs(N[4]*a+N[7]*h+N[1]*t),Math.abs(N[5]*a+N[8]*h+N[2]*t)];cube(c.x+N[3]*u+N[6]*w+N[0]*n,c.y+N[4]*u+N[7]*w+N[1]*n,c.z+N[5]*u+N[8]*w+N[2]*n,s[0],s[1],s[2],r?(N[0]?qx(r):N[1]?qy(r):qz(r)):QT,col,e)};const an=c===pz?.5:0,f=c.c||[.75,.72,.66];
    const t0=performance.now()*.001,dq=N[0]?qx(.785):N[1]?qy(.785):qz(.785),D2=(u,w,n,g,t,col,e)=>{for(let r=0;r<4;r++)b(u,w,n,g*1.1,g*.4557,t,col,e,r*.7854)};
    if(c.typ==='knopf'){b(0,0,.06,1.15,1.15,.12,[.09,.10,.10],an-.2);const D4=(n,g,t,col,e)=>{for(let r=0;r<4;r++)b(0,0,n,g,g*.4142,t,col,e,r*.7854)};D4(.17,.98,.14,PAL[GS2],-.6);D4(.36-c.p*.16,.74,.24,f,.2+c.p*2.4+an)}
    else if(c.typ==='hebel'){b(0,0,.06,.85,1.7,.12,[.09,.10,.10],an-.2);b(0,0,.13,.18,1.2,.1,[.01,.01,.01]);c.sv=c.sv===undefined?c.v:c.sv+(c.v-c.sv)*.25;const k=(c.sv*2-1),h=.55*k;for(let i=1;i<4;i++)b(0,h*i/3,.15+i*.24-Math.abs(k)*i*.05,.17,.2,.3,PAL[GS2],-.7);D2(0,h*1.12,.95-Math.abs(k)*.12,.42,.42,f,an+.1);b(.62,.62,.12,.24,.24,.16,c.v?[.2,1,.3]:[1,.15,.08],1.6);b(.62,-.62,.1,.3,.08,.05,[.8,.78,.6])}
    else if(c.typ==='regler'){b(0,0,.05,.95,2.2,.1,[.09,.10,.10],an-.2);b(0,0,.11,.14,1.9,.06,[0,0,0]);const y=-.82+c.v*1.64;b(0,y,.3,.72,.4,.4,f,an+.12);b(0,y,.52,.74,.07,.06,[1,1,1],.4);for(let i=0;i<9;i++){const u=c.v*8.99>=i;b(.38,-.8+i*.2,.12,.12,.12,.08,u?i>6?[1,.2,.08]:[1,.7,.25]:[.12,.11,.10],u?1.4:0)}}
    else if(c.typ==='rad'){const a=c.v*9;D2(0,0,.1,1.5,.12,[.09,.10,.10],an-.2);for(let i=0;i<8;i++){const g=i*.785+a;b(Math.cos(g)*.72,Math.sin(g)*.72,.5,.42,.42,.2,f,an,g)}b(0,0,.5,1.4,.16,.16,f,an,a);b(0,0,.5,.16,1.4,.16,f,an,a);b(0,0,.35,.3,.3,.5,PAL[GS2],-.7)}
    else{const v=clamp(c.w()+(R()-.5)*.012,0,1),g=c.gut||[.3,.7],rot=v<g[0]||v>g[1];D2(0,0,.05,1.9,.1,PAL[GS1],-.6);D2(0,0,.1,1.65,.06,[.86,.82,.68],.25+an);for(let i=0;i<=12;i++){const q=i/12,w0=-2.3+q*4.6,ok=q>=g[0]&&q<=g[1];b(Math.sin(w0)*.72,Math.cos(w0)*.72,.15,.11,.2,.04,ok?[.1,.5,.15]:[.75,.08,.03],.3,-w0)}c.nd=c.nd===undefined?v:c.nd+(v-c.nd)*.12;const w1=-2.3+c.nd*4.6;for(let i=0;i<4;i++)b(Math.sin(w1)*i*.19,Math.cos(w1)*i*.19,.19,.08,.2,.05,[.05,.03,.03],0,-w1);D2(0,0,.22,.22,.08,PAL[GS1],-.5);b(0,-.55,.16,.34,.2,.06,rot?[1,.1,.04]:[.2,1,.3],2)}}}
/* ------------------------------------------ Schaltraum in Thorns Zentrale, 7. Stock */
const SCHALT={siren:0,tempo:1,nebel:0,party:0,dunkel:0,minen:[[859,780],[860,809],[737,780],[790,731],[822,730]]};
function initSchalt(){const y=hqY(6);box(788,y,796,813,y+9,805,0);
  // drei Pulte vor der Südwand, direkt gegenüber dem Fahrstuhl
  for(const x0 of[789,797,805]){box(x0,y,802,x0+7,y+3,804,STEEL);box(x0,y+4,804,x0+7,y+8,804,PULTG)}
  const T=y+5.9,k=803.98,F=[.85,.55,.18];
  const M=[['Fläche','m_flaeche'],['Bass','m_bass'],['Schlagzeug','m_schlag'],['Melodie','m_melodie']];M.forEach(([l,m],i)=>pult('regler','mix'+i,'Mischpult, '+l,790+i*1.9,T,k,'n',{v:.7,st:.15,c:F,f:v=>MUR[m]=v*1.43}));
  pult('hebel','party','Hausanlage: Musik im ganzen Gebäude',797.7,T,k,'n',{f:v=>{SCHALT.party=v;window.musZwang=v?.95:0;if(v)funk('„Wer hat da oben die Musik angemacht?“')}});
  pult('regler','zeit','Tageszeit der Lichtanlage',799.6,T,k,'n',{st:.25,v:.5,txt:v=>['Morgen','Mittag','Abendgold','Abend','Nacht'][Math.round(v*4)],f:v=>setMood(['morgen','tag','gold','abend','nacht'][Math.round(v*4)])});
  pult('regler','tempo','Fahrstuhltempo',801.5,T,k,'n',{v:.3,st:.1,f:v=>SCHALT.tempo=.4+v*2});
  pult('hebel','neon','Leuchtschrift THORN',803.3,T,k,'n',{v:1,f:v=>{const F=HQ.g+117;for(let q=F;q<F+11;q++)for(let x=HQ.x0;x<=HQ.x1;x++){const i=idx(x,q,HQ.z1-2);if(V[i]===NEON||V[i]===RED)V[i]=v?NEON:RED}markBox(HQ.x0,F,HQ.z1-2,HQ.x1,F+10,HQ.z1-2)}});
  pult('hebel','licht','Hauptsicherung: Licht in Gebäude und Stadt',805.1,T,k,'n',{v:1,f:v=>{SCHALT.dunkel=v?0:1;ton(v?'energie':'energie_aus',undefined,0,0,{v:.8});if(!v)funk('„Licht ist weg! Ich seh nichts!“')}});
  pult('hebel','sprink','Sprinkler',806.8,T,k,'n',{f:v=>ton('relais',undefined,0,0)});
  pult('hebel','siren','Sirene',808.5,T,k,'n',{c:[.9,.2,.1],f:v=>{SCHALT.siren=v;if(v)for(const e of foes)if(e.k==='city'&&!e.ziv)e.sus=20}});
  pult('knopf','glocke','Kirchenglocken',810.2,T,k,'n',{c:[.8,.65,.2],f:()=>{for(let i=0;i<5;i++)spaeter(i*1.3,()=>ton('gong',723,60,831,{v:1.6,r:.32,ref:220,min:0}))}});
  pult('knopf','ansage','Durchsage: „Alle Mann auf den Platz!“',811.9,T,k,'n',{c:[.3,.6,.9],f:()=>{funk('„An alle: sofort auf den Platz vor der Zentrale!“',4);ton('gong',undefined,0,0,{v:.5});for(const e of foes)if(e.k==='city'&&!e.ziv&&!e.boss&&e.hp>0&&e.alert<=0){e.sus=24;e.tx=798+(R()-.5)*20;e.tz=826+(R()-.5)*10;e.wait=0;e.way=null;if(e.y>HQ.g+8&&inHQ(e)&&Math.abs(e.y-pl.y)>9){e.x=796+R()*8;e.z=812+R()*4;e.y=SITE.city.h+.05}}}});
  // Pultplatte: Kameras und roter Knopf
  pult('knopf','strahlaus','Strahlenkanone: Auslöser',801,y+4.02,802.6,'on',{c:[.3,.9,1],f:()=>strahlFeuer()});
  pult('knopf','kam','Kameras',793,y+4.02,802.6,'on',{c:[.3,.9,.5],f:()=>kamera([[800,64,850,800,40,800,'Vorplatz'],[796,hqY(4)+10,801,786,hqY(4)+2,801,'Zelle, 5. Stock'],[804,hqY(8)+10,790,814,hqY(8)+3,798,'Thorns Büro'],[742,86,870,742,40,930,'Seewerk'],[600,70,600,540,30,640,'Sägewerk'],[330,70,810,300,30,770,'Dein Hof']])});
  pult('knopf','rot','ROTER KNOPF. Darunter steht: Räumung Altstadt',809,y+4.02,802.6,'on',{c:[1,.05,.03],f:roterKnopf})}
const inHQ=o=>o.x>HQ.x0-1&&o.x<HQ.x1+2&&o.z>HQ.z0-1&&o.z<HQ.z1+2;
function schaltStep(dt){if(cityDown){if(SCHALT.party){SCHALT.party=0;window.musZwang=0}return}if(SCHALT.siren)klang('sirene','l_sirene',800,140,785,1.1,1,{ref:150});if(SCHALT.party&&inHQ(pl))for(const e of foes)if(inHQ(e)&&!e.ziv&&R()<dt*.05)e.alert=0;
  if(pv('sprink')){klang('sprink','l_dampf',inHQ(pl)?undefined:800,70,785,inHQ(pl)?.3:.5);if(inHQ(pl)&&R()<dt*40){const x=pl.x+(R()-.5)*30,z=pl.z+(R()-.5)*30;puff(x,pl.y+9,z,0,-30,0,.7,0,.35,[.6,.7,.8],.5)}if(tick%30===4)for(const[k,c]of FE)if(inHQ(c)&&R()<.5)FE.delete(k)}
  if(tick%120===60&&Math.hypot(pl.x-801,pl.z-799)<14&&Math.abs(pl.y-hqY(6))<6&&!HABE.schaltraum){HABE.schaltraum=true;say('Thorns Schaltraum. Sieh einen Regler an: E hoch, Q runter.',5)}}
