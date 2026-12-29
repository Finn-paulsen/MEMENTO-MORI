'use strict';
/* Codetüren: Thorns Waffenraum, Bombenkammer, Raketensilo und Stollenbunker.
   Auf geht es nur mit der PIN oder mit dem Gerät. Hülle und Tür halten jeder Sprengung stand (PZ, panzer()).
   Zahlenfeld, Gerät und Rakete kommen aus blender/bunker.py */
const PZ=[],SCHL=[],PINF={an:null,z:'',t:0,falsch:0},HACK={l:null,n:0,t:0,z:[0,0,0,0]};
const schl=id=>SCHL.find(l=>l.id===id);
const BUNKER={silo:{x:464,z:236,h:29,k:'tower'},stollen:{x:284,z:872,h:30,k:'quarry'}};
const SILOZ=[['Thorns Turm',380,250],['Sägewerk',540,640],['Steinbruch',770,420],['Thorns Zentrale',800,790],['Güterbahnhof',1330,830],['Stahlwerk',1720,1180],['Funkhaus',1560,500],['Hafen',1245,1560]];
const GAENGE=[['Sägewerk',540,640],['Thorns Turm',380,250],['Steinbruch',770,420],['Thorns Zentrale',800,790]];
/* ---------------------------------------------------------------- Panzerung */
const panzerNah=(x0,y0,z0,x1,y1,z1)=>{for(const r of PZ)if(x1>=r.x0&&x0<=r.x1&&y1>=r.y0&&y0<=r.y1&&z1>=r.z0&&z0<=r.z1)return true;return false};
const pzI=(r,x,y,z)=>((y-r.y0)*r.d+z-r.z0)*r.w+x-r.x0;
function panzer(x,y,z){for(const r of PZ)if(x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1&&z>=r.z0&&z<=r.z1&&r.m[pzI(r,x,y,z)])return true;return false}
const panzerZelle=i=>panzer(i&XM,voxelY(i),voxelZ(i));
function pzNeu(x0,y0,z0,x1,y1,z1){const r={x0,y0,z0,x1,y1,z1,w:x1-x0+1,d:z1-z0+1};r.m=new Uint8Array(r.w*r.d*(y1-y0+1));PZ.push(r);return r}
// Schützt, was in diesem Kasten steht. v=0 hebt den Schutz auf
function pzMark(r,x0,y0,z0,x1,y1,z1,v=1){for(let y=Math.max(y0,r.y0);y<=Math.min(y1,r.y1);y++)for(let z=Math.max(z0,r.z0);z<=Math.min(z1,r.z1);z++)for(let x=Math.max(x0,r.x0);x<=Math.min(x1,r.x1);x++)r.m[pzI(r,x,y,z)]=v&&V[idx(x,y,z)]?1:0}
/* -------------------------------------------------------------------- Bauen */
function schlossNeu(o){SCHL.push(o);const N=PN[o.n],[x,y,z]=o.feld;
  o.pult=pult('knopf','s_'+o.id,o.name,x,y,z,o.n,{kurz:'Code',zahlen:o,schild:{},sperr:()=>HABE['auf_'+o.id]?'Die Tür ist offen.':o.zu?o.zu():'',f:()=>feldAuf(o)});
  // Kleine Anzeige im Kasten. Während das Gerät klemmt, zeigt dessen Bildschirm die Ziffern
  o.schirm=tafel(x+N[0]*.49,y+.98,z+N[2]*.49,o.n,1.26,.34,(g,w,h)=>feldBild(g,w,h,o),{px:90,neu:260,weit:45,e:1.1,at:-1,nur:()=>HACK.l!==o});
  o.geraet=tafel(x+N[0]*1.13,y+.3,z+N[2]*1.13,o.n,1.12,.46,(g,w,h)=>hackBild(g,w,h),{px:120,neu:70,weit:60,e:1.3,at:-1,nur:()=>HACK.l===o});
  return o}
function bauSchloss(){const R0=RAUM,y=R0.y;
  // Bombenkammer bekommt eine eigene Tür
  box(780,y,772,782,y+8,776,STEEL);box(821,y+2,768,823,y+8,770,CONC);
  const r=pzNeu(756,7,762,823,24,826),A=[[781,7,763,819,23,785],[792,7,785,812,22,826],[756,7,764,781,23,786],[818,9,770,820,23,778],[821,11,768,823,17,770]],I=[[783,9,765,817,20,783],[794,9,787,810,19,824],[799,9,783,804,18,787],[758,9,766,779,20,784]];
  for(const a of A)pzMark(r,...a);for(const a of I)pzMark(r,...a,0);
  schlossNeu({id:'raum',name:'Bunker 1: Thorns Waffenraum',pin:'1711',tuer:[818,y,771,820,y+10,777],m:STEEL,r,feld:[822.5,y+5.4,771.02],n:'s'});
  schlossNeu({id:'bombe',name:'Kammer der Bombe',pin:'1987',tuer:[780,y,772,782,y+8,776],m:STEEL,r,feld:[783.02,y+5.4,769.5],n:'e'});
  for(const id in BUNKER)bauBunker(id,BUNKER[id]);
  for(const q of PZ){q.v=new Uint8Array(q.m.length);for(let Y=q.y0,i=0;Y<=q.y1;Y++)for(let z=q.z0;z<=q.z1;z++)for(let x=q.x0;x<=q.x1;x++,i++)q.v[i]=V[idx(x,Y,z)]}
}
// Betonhaus mit Tür nach Süden, Treppe nach Norden hinunter, darunter der Raum
function bauBunker(id,B){const X=B.x,Z=B.z,G=B.h,Y=G-18,silo=id==='silo',geist=id==='geist';
  // Ebener Platz. Was darauf wächst, verschwindet samt Krone
  const weg=[],nb=[1,-1,W,-W,WD,-WD],platz=(x0,z0,x1,z1)=>{for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){for(let q=Math.min(G,HM[z*W+x]);q<H-1;q++){const i=idx(x,q,z);if(V[i]>TERR)weg.push(i);if(q>=G)V[i]=0}box(x,Math.min(G-1,HM[z*W+x])-2,z,x,G-2,z,DIRT);V[idx(x,G-1,z)]=GRAVEL;HM[z*W+x]=G}};
  platz(X-13,Z-6,X+13,Z+28);if(silo)platz(X+19,Z-31,X+35,Z-13);
  for(let c=0;weg.length&&c<60000;c++){const i=weg.pop();for(const d of nb){const j=i+d,m=V[j];if(m===WOOD||m===BIRCH||SOFT[m]){V[j]=0;weg.push(j)}}}
  const r=pzNeu(X-21,Y-2,Z-39,X+(silo?36:21),G+12,Z+17);
  const P=(a,b,c,d,e,f,m)=>box(X+a,b,Z+c,X+d,e,Z+f,m),L=(a,b,c,d,e,f)=>{P(a,b,c,d,e,f,0);frei.push([a,b,c,d,e,f])},frei=[],huelle=[];
  const H0=(a,b,c,d,e,f,m)=>{P(a,b,c,d,e,f,m);huelle.push([a,b,c,d,e,f])};
  H0(-20,Y-2,-38,20,Y+13,-7,CONC);H0(-6,Y-2,-9,6,G-1,12,CONC);H0(-8,G-2,-1,8,G+11,15,CONC);if(silo)H0(20,Y-2,-29,34,G-1,-15,CONC);
  if(geist)H0(-20,Y+12,-38,20,Y+16,-20,CONC);
  L(-18,Y,-36,18,Y+10,-9);if(geist)L(-18,Y+11,-36,18,Y+13,-23);P(-18,Y-1,-36,18,Y-1,-9,DUNKEL);
  L(-6,G,1,6,G+8,12);
  // Im Schacht 3 führt nur der Förderkorb nach oben
  if(id!=='stollen')for(let k=10;k>=-9;k--){const f=Math.max(Y,G-(10-k));L(-3,f,k,3,Math.min(G+8,f+9),k);P(-3,f-1,k,3,f-1,k,STEEL)}
  L(-3,G,13,3,G+8,15);P(-3,G,13,3,G+8,14,STEEL);frei.pop();
  // Dach mit Überstand, Warnstreifen, Lüfter
  P(-9,G+10,-2,9,G+11,17,CONC);huelle.push([-9,G+10,-2,9,G+11,17]);for(let i=-9;i<=9;i++)P(i,G+10,17,i,G+11,17,(i+99)%4<2?GELB:BLACK);
  for(const s of[-1,1])P(s*6-1,G+12,4,s*6+1,G+12,6,STEEL);
  if(id==='stollen'){
    // Förderhaus. Zugang unten im Norden, oben im Westen.
    H0(7,Y-2,-10,17,G+10,9,CONC);
    L(8,Y,-10,16,Y+8,0);L(8,Y,0,16,G+8,8);L(6,G,1,8,G+8,7);
    P(8,Y-1,-10,16,Y-1,8,DUNKEL);
    for(let i=2;i<=8;i+=3)P(16,Y+i,-6,16,Y+i,-1,NEONB);
    P(9,G+9,3,15,G+9,5,NEONB);
    LICHTM.push([X+12,Y+6,Z+1,19,.55,.76,.9],[X+12,G+6,Z+4,17,1,.75,.48])
  }
  // Licht: Streifen in Decke und Treppe
  for(const x of[-12,0,12])P(x-1,Y+11,-33,x+1,Y+11,-13,NEONB);if(id!=='stollen')for(const k of[-1,-6])P(-2,G-(10-k)+10,k,2,G-(10-k)+10,k,NEONB);P(-2,G+9,3,2,G+9,4,NEONB);
  if(silo){// Schacht mit Fenster zum Raum, oben Stahldeckel
    for(let q=Y;q<=G-1;q++)for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++)if(a*a+b*b<=38)V[idx(X+27+a,q,Z-22+b)]=q>=G-2?STEEL:0;
    P(19,Y+2,-27,20,Y+9,-17,DGLASS);for(const a of[-4,4])P(27+a,Y,-23,27+a,Y+1,-21,STEEL);
    for(let k=0;k<28;k++){const a=k*Math.PI/14;V[idx(Math.round(X+27+Math.cos(a)*7),G-1,Math.round(Z-22+Math.sin(a)*7))]=k%4<2?GELB:BLACK}
    frei.push([21,Y,-28,33,G-1,-16]);
  }
  for(const a of huelle)pzMark(r,X+a[0],a[1],Z+a[2],X+a[3],a[4],Z+a[5]);
  // Lufträume wieder herausnehmen, die Wände daneben bleiben geschützt
  for(const a of frei)for(let q=a[1];q<=a[4];q++)for(let z=a[2];z<=a[5];z++)for(let x=a[0];x<=a[3];x++)if(!V[idx(X+x,q,Z+z)])r.m[pzI(r,X+x,q,Z+z)]=0;
  if(silo)for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++)if(a*a+b*b<=38)for(const q of[G-2,G-1])r.m[pzI(r,X+27+a,q,Z-22+b)]=0;
  LICHTM.push([X,Y+9,Z-22,42,1.1,1,.85],[X,G-5,Z-3,22,.9,.8,.65]);
  // Einrichtung bleibt zerstörbar
  const nr=silo?2:3;
  if(geist){geistRaum(X,Y,Z,P,r);schlossNeu({id,name:'Bunker 4: Ohne Schild',pin:'0304',tuer:[X-3,G,Z+13,X+3,G+8,Z+14],m:STEEL,r,feld:[X+5.6,G+5.4,Z+16.02],n:'s',zu:()=>mission<9&&!wiese?'Das Feld ist dunkel. Hier schläft etwas.':''});return}
  tafelB(X,G+10.4,Z+18.02,'s',13,1.6,silo?'BUNKER 2 · THORN BERGBAU':'CRYO-07 · FÖRDERSCHACHT 3',{bg:'#d9a21b',fg:'#14120e'});
  if(silo){tisch(X-4,Y,Z-35,[['regler','siloz','Raketenziel',{kurz:'Ziel',v:0,st:1/7,txt:v=>SILOZ[Math.round(v*7)][0]}],['hebel','siloscharf','Zündschlüssel',{kurz:'Schlüssel',c:[1,.75,.1]}],['knopf','silostart','RAKETE STARTEN',{kurz:'Start',c:[1,.05,.03],sperr:()=>(HABE.silo_n||0)>2?'Drei Raketen, drei Krater. Der Schacht ist leer.':RAKETE.some(q=>q.atom)?'Eine nach der anderen.':strom()||(pv('siloscharf')?'':'Erst den Zündschlüssel umlegen.'),f:siloStart}]]);
    tafelB(X,Y+9.3,Z-35.98,'s',16,1.3,'EINE FÜR JEDEN, DER IHN GESEHEN HAT',{bg:'#1c2022',fg:'#ff8c5a'})}
  else{tisch(X-4,Y,Z-35,[['regler','gang','Stollen wählen',{kurz:'Stollen',v:0,st:1/3,txt:v=>GAENGE[Math.round(v*3)][0]}],['hebel','gangscharf','Zündkreis schließen',{kurz:'Zündkreis',c:[1,.75,.1]}],['knopf','gangzuend','STOLLEN SPRENGEN',{kurz:'Sprengen',c:[1,.05,.03],sperr:()=>HABE['gang_'+Math.round(pv('gang')*3)]?'Diesen Stollen gibt es nicht mehr.':strom()||(pv('gangscharf')?'':'Erst den Zündkreis schließen.'),f:stollenLos}]]);
    tafelB(X,Y+9.3,Z-35.98,'s',16,1.3,'SPRENGKREIS STOLLEN 3 · NUR MIT FREIGABE',{bg:'#1c2022',fg:'#ff8c5a'});
    for(const[x,z]of[[-15,-31],[-15,-14],[11,-31],[11,-25]])P(x+1,Y,z+1,x+3,Y+3,z+3,DUNKEL)}
  schlossNeu({id,name:silo?'Bunker 2: Raketensilo':'Bunker 3: Die Stollen',pin:silo?'2406':'8052',tuer:[X-3,G,Z+13,X+3,G+8,Z+14],m:STEEL,r,feld:[X+5.6,G+5.4,Z+16.02],n:'s'})}
// Alte Spielstände bringen in veränderten Abschnitten den Zustand vor dem Bunker mit. Fehlt die Hülle, wird der Bunker neu gesetzt
function schlossNachLaden(){for(const r of PZ){if(r.werk)continue;let n=0;for(let i=0;i<r.m.length;i++)if(r.m[i]&&!V[idx(r.x0+i%r.w,r.y0+(i/(r.w*r.d)|0),r.z0+((i/r.w|0)%r.d))])n++;
  const tuer=SCHL.filter(l=>l.r===r).reduce((s,l)=>s+(l.tuer[3]-l.tuer[0]+1)*(l.tuer[4]-l.tuer[1]+1)*(l.tuer[5]-l.tuer[2]+1),0);if(n<=tuer+(r.extra||0))continue;
  for(let i=0;i<r.v.length;i++){const x=r.x0+i%r.w,y=r.y0+(i/(r.w*r.d)|0),z=r.z0+((i/r.w|0)%r.d);V[idx(x,y,z)]=r.v[i]}}}
/* --------------------------------------------------------------- Aufstellen */
function initSchloss(){for(const id in BUNKER){const B=BUNKER[id];if(id!=='geist')for(let i=0;i<4;i++){const e=neuerFoe('bunker',B.x+(i-1.5)*6,B.z+24,6,{bunker:id,home:{x:B.x,z:B.z+26,r:17}});if(i===1){e.weiss=id;e.name='Vorarbeiter'}}}schlossStand();initKryo();kryoStand()}
function schlossItems(){item({id:'einladung',x:798,y:hqY(8),z:802,t:'Eine Einladung auf dickem Papier: „17. November. Geburtstag Direktor Thorn. Erscheinen ist freiwillig. Fehlen auch.“'});
  item({id:'kammer',x:789,y:RAUM.y,z:774,t:'Thorns Handschrift: „Kammer. Das Jahr, in dem ER nach Hollenbach kam. Damit ich nie vergesse, wozu ich sie brauche.“'})}
function schlossStand(){PINF.an=null;$('#pin').style.display='none';HACK.l=null;if(HABE.raum)HABE.auf_raum=true;
  for(const l of SCHL){const t=l.tuer,auf=!!HABE['auf_'+l.id],zu=!!V[idx(t[0]+1,t[1]+1,t[2]+1)];l.faehrt=0;if(auf&&zu||!auf&&!zu){box(...t,auf?0:l.m);markBox(...t)}pzMark(l.r,...t,auf?0:1)}
  if(!HABE.auf_raum)RAUM.auf=false}
/* ------------------------------------------------------------------- Öffnen */
function pinFund(id,still){const l=schl(id);if(!l||HABE['pin_'+id])return;HABE['pin_'+id]=true;merke();if(!still)merk('Code: '+l.name.replace(/^.*: /,''),l.pin)}
function tuerAuf(l){if(!l||HABE['auf_'+l.id])return;const t=l.tuer;HABE['auf_'+l.id]=true;if(l.id==='raum')HABE.raum=true;merke();if(PINF.an===l)feldZu();pzMark(l.r,...t,0);
  ton('pin_auf',...l.feld,{v:.8,str:0});ton('bunkertuer',(t[0]+t[3])/2,t[1]+4,(t[2]+t[5])/2,{v:1.4,ref:45,str:.04});
  // Die Tür fährt nach oben weg
  const n=t[4]-t[1]+1;for(let k=0;k<n;k++)spaeter(.25+k*.11,()=>{if(!HABE['auf_'+l.id])return;const a=[t[0],t[1]+k,t[2],t[3],t[1]+k,t[5]];box(...a,0);markBox(...a);if(k%3===0)ton('schlag_metall',a[0],a[1],a[2],{v:.5,r:.5})});
  merk(l.name,{raum:'Innen hängt für jede Waffe ein Schild: „Gegen ihn.“',bombe:'Thorn hat eine Atombombe unter die eigene Stadt gelegt. So groß war die Angst.',silo:'Drei Raketen, acht Ziele, ein Schlüssel.',stollen:'Das ganze Tal ist unterhöhlt und verdrahtet.',kryogen:'Die Wartung hat den Code nie geändert. Es ist das Jahr, in dem sie dich eingefroren haben.',geist:'Drei Schichten Beton und ein Kabel so dick wie dein Arm. Unten summt jemand.'}[l.id])}
function feldAuf(l){if(drive||DLG||KAM.an)return;if(Math.hypot(l.feld[0]-pl.x,l.feld[2]-pl.z)>18){say('Dafür musst du davorstehen.',2);return}if(HACK.l===l){say('Das Gerät arbeitet noch. '+HACK.n+' von 4 Ziffern.',2);return}
  PINF.an=l;PINF.z='';mouse=false;$('#pin').style.display='block';feldText()}
function feldZu(){PINF.an=null;$('#pin').style.display='none'}
function feldText(s){const l=PINF.an;if(!l)return;$('#pin b').textContent=l.name;const c=$('#pin div');c.textContent='';for(let i=0;i<4;i++){const e=document.createElement('i');e.textContent=PINF.z[i]||'';c.append(e)}
  $('#pin').className=s||'';$('#pin small').textContent=l.id==='kryogen'&&!HABE.wach?'Ziffern tippen · Q weg':'Ziffern tippen · E Gerät anklemmen · Q weg';$('#pin p').textContent=s==='falsch'?'Falsch.':HABE['pin_'+l.id]?'Du kennst den Code: '+l.pin:l.id==='kryogen'?'Nur Wartung. Das Terminal weiß, wer hier Dienst hatte.':'Den Code kennt jemand. Oder dein Gerät findet ihn.'}
// true: Taste ist verbraucht
function schlossTaste(code,wdh){const l=PINF.an;if(!l)return false;if('KeyW KeyA KeyS KeyD'.includes(code)){if(!wdh)feldZu();return false}if(wdh)return true;const d=/^(?:Digit|Numpad)(\d)$/.exec(code);
  if(d&&PINF.z.length<4){PINF.z+=d[1];ton('pin_taste',undefined,0,0,{v:.5,r:.85+d[1]*.04,str:0});l.pult.p=1;feldText();if(PINF.z.length===4)feldPruef()}
  else if(code==='Backspace'){PINF.z=PINF.z.slice(0,-1);ton('klick',undefined,0,0,{v:.5});feldText()}
  else if(code==='KeyE')hackLos(l);else if(code==='KeyQ')feldZu();return true}
function feldPruef(){const l=PINF.an;if(PINF.z===l.pin){pinFund(l.id,true);feldZu();say('Grünes Licht.',2);tuerAuf(l);return}
  PINF.z='';ton('pin_falsch',undefined,0,0,{v:.6,str:0});l.rot=performance.now()+900;feldText('falsch');if(++PINF.falsch%3===0){anlocken(l,110);funk('„Am Zahlenfeld hat sich einer dreimal vertippt. Sieh mal nach.“',3)}}
/* Das Gerät klemmt sich an und findet eine Ziffer nach der anderen. Es piept, und das hört man */
function hackLos(l){feldZu();if(l.id==='kryogen'&&!HABE.wach){say('Du hast nichts bei dir, womit du das knacken könntest.',3);return}if(HACK.l){say('Dein Gerät hängt noch an: '+HACK.l.name+'.',3);return}HACK.l=l;HACK.n=0;HACK.t=0;ton('relais',undefined,0,0,{v:1});ton('schlag_metall',undefined,0,0,{v:.35,r:1.6});say('Das Gerät arbeitet allein. Es piept. Wer in der Nähe steht, kommt nachsehen.',4)}
function anlocken(l,r){const[x,,z]=l.feld;for(const e of foes)if(e.hp>0&&!e.ziv&&!e.boss&&!e.auf&&e.alert<=0&&Math.hypot(e.x-x,e.z-z)<r&&Math.abs(e.y-l.feld[1])<22){e.sus=20;e.tx=x+(R()-.5)*8;e.tz=z+PN[l.n][2]*5+(R()-.5)*4;e.wait=0;e.way=null}}
function hackStep(dt){const h=HACK,l=h.l;if(!l)return;if(HABE['auf_'+l.id]){h.l=null;return}h.t+=dt;h.p=(h.p||0)-dt;for(let i=h.n;i<4;i++)h.z[i]=R()*10|0;if(h.p<0){h.p=.17;ton('geraet',...l.feld,{v:.55,r:.9+h.n*.12,ref:26})}
  if(h.t>(HABE.akku?1:1.7)){h.t=0;h.z[h.n]=+l.pin[h.n];h.n++;ton('pin_auf',...l.feld,{v:.7,r:.8+h.n*.08,str:0,ref:40});anlocken(l,75);if(h.n===4){h.l=null;pinFund(l.id,true);say('Geknackt: '+l.pin+'. Das Gerät springt dir zurück in die Hand.',4);tuerAuf(l)}}}
/* Wer den Code kennt: aufgeben lassen und fragen, oder den Zettel nehmen */
function verhoer(a){const id=a.weiss;if(!id||HABE['pin_'+id])return false;pinFund(id);RUF.angst+=2;const l=schl(id);funk('„'+l.pin.split('').join(' … ')+'. Bitte. Mach nur das Licht nicht aus.“',5);say('Der Code: '+l.pin,5);return true}
function zettel(e){const id=e.weiss;if(HABE['pin_'+id])return;const l=schl(id);item({id:'pin_'+id,x:e.x,y:HM[(e.z|0)*W+(e.x|0)]>e.y+3?e.y:HM[(e.z|0)*W+(e.x|0)],z:e.z,t:'Ein Zettel in seiner Tasche: „'+l.name+'. '+l.pin+'. NICHT AUFSCHREIBEN!“'})}
/* Der Ruf eilt voraus: Wer dich erkennt, zögert, lässt die Waffe fallen oder rennt */
function furcht(e){const s=RUF.angst>60?3:RUF.angst>30?2:RUF.angst>10?1:0;if(!s||e.boss||e.ziv){fsay('sehen',.5);return}e.cool=Math.max(e.cool,.3)+s*.4;if(!e.art&&s>1&&R()<(s-1)*.12){e.flieht=6;fsay('angst')}else fsay('sehen',.55)}
/* ------------------------------------------------------------------ Anlagen */
function atomKnall(x,y,z){blend=1.8;blendC=[1,.98,.92];ruck=Math.max(ruck,1.1);PILZ.push({x,y,z,t:0,d:90});ton('explosion',x,y,z,{v:2,ref:500,r:.55,min:.2});explode(x,y,z,22,'atom');
  for(let i=0;i<10;i++)spaeter(.35+i*.3,()=>{const a=i*2.4,q=26+i*4.5,X=clamp(x+Math.cos(a)*q,8,W-9),Z=clamp(z+Math.sin(a)*q,8,D-9);explode(X,HM[(Z|0)*W+(X|0)]+4,Z,17,i%2?'benzin':'tnt')});for(const e of foes)if(e.hp>0){const l=Math.hypot(e.x-x,e.z-z);if(l<75)hurtFoe(e,400*(1-l/90),[(e.x-x)*2,28,(e.z-z)*2])}}
const kamWeiter=l=>{if(!KAM.an)return;const y=KAM.y;kamera(l);KAM.y=y};
function siloStart(){const B=BUNKER.silo,t=SILOZ[Math.round(pv('siloz')*7)],x=B.x+27,z=B.z-22,G=B.h,ty=HM[t[2]*W+t[1]];HABE.silo_n=(HABE.silo_n||0)+1;RUF.angst+=15;RUF.ehre-=10;merke();setz('siloscharf',0);
  funk('„Wer hat den Deckel aufgemacht? Wer ist da unten?!“',4);ton('hupe',x,G,z,{v:1.2,ref:160,str:0});ton('bunkertuer',x,G,z,{v:1.3,r:.7,ref:120});kamera([[x+46,G+20,z+62,x,G+16,z,'Bunker 2']]);
  for(let k=0;k<7;k++)spaeter(.3+k*.12,()=>{for(let b=-6;b<=6;b++)for(const s of[-1,1]){const a=s*k;if(a*a+b*b<=38)for(const q of[G-2,G-1])V[idx(x+a,q,z+b)]=0}markBox(x-6,G-2,z-6,x+6,G-1,z+6)});
  spaeter(1.7,()=>{ton('rakete',x,G+20,z,{v:1.8,ref:320,str:.04});raketeLos([x+.5,G-10,z+.5],[t[1],ty+4,t[2]]);RAKETE[RAKETE.length-1].atom=true;for(let i=0;i<26;i++)spaeter(i*.06,()=>{const a=R()*6.28;puff(x+Math.cos(a)*5,G,z+Math.sin(a)*5,Math.cos(a)*30,12+R()*14,Math.sin(a)*30,5,9,2.6,[.8,.78,.74],.7)})});
  spaeter(5.2,()=>kamWeiter([[clamp(t[1]+120,30,W-30),ty+75,clamp(t[2]+150,30,D-30),t[1],ty+22,t[2],t[0]]]));
  // Der Deckel schließt wieder, solange noch Raketen da sind
  if(HABE.silo_n<3)spaeter(9,()=>{for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++)if(a*a+b*b<=38)for(const q of[G-2,G-1])V[idx(x+a,q,z+b)]=STEEL;markBox(x-6,G-2,z-6,x+6,G-1,z+6)});
  merk('Bunker 2','Thorn hat sie für dich gebaut. Jetzt hast du sie.')}
function stollenLos(){const i=Math.round(pv('gang')*3),t=GAENGE[i],B=BUNKER.stollen,dx=t[1]-B.x,dz=t[2]-B.z,L=Math.hypot(dx,dz),ty=HM[t[2]*W+t[1]];HABE['gang_'+i]=true;RUF.angst+=10;RUF.ehre-=6;merke();setz('gangscharf',0);ton('relais',undefined,0,0,{v:1});funk('„Spürt ihr das? Unter uns. Es kommt näher.“',5);
  ton('hupe',undefined,0,0,{v:.5,str:0});ton('grollen',undefined,0,0,{v:1.2,str:.04});const n=Math.floor((L-95)/21);kamera([[clamp(t[1]+110,30,W-30),ty+80,clamp(t[2]+140,30,D-30),t[1],ty+14,t[2],'Stollen: '+t[0]]]);
  for(let k=0;k<n;k++)spaeter(.6+k*.17,()=>{const q=(95+k*21)/L,x=B.x+dx*q,z=B.z+dz*q;if(Math.hypot(x-SITE.home.x,z-SITE.home.z)<62)return;explode(x,HM[(z|0)*W+(x|0)]-2,z,8.5,'tnt');ruck=Math.max(ruck,.12)});
  const T=.8+n*.17;for(let k=0;k<7;k++)spaeter(T+k*.24,()=>{const a=k*2.4,q=k?18+k*3:0,x=t[1]+Math.cos(a)*q,z=t[2]+Math.sin(a)*q;explode(x,HM[(z|0)*W+(x|0)]+1,z,k?13:16,'tnt');ruck=Math.max(ruck,.35)});merk('Die Stollen','Jemand hat dem Tal den Boden weggezogen.')}
/* --------------------------------------------------------- Ablauf und Bilder */
function schlossStep(dt){if(PINF.an){mouse=false;pl.cool=Math.max(pl.cool,.2);const l=PINF.an;if(drive||DLG||pl.hp<=0||Math.hypot(l.feld[0]-pl.x,l.feld[2]-pl.z)>20)feldZu()}hackStep(dt);
  if(tick%30!==17)return;if(HABE.einladung&&HABE.t_tresor)pinFund('raum');if(HABE.kammer&&HABE.b_3)pinFund('bombe');for(const l of SCHL)if(HABE['pin_'+l.id]&&!BUCH['Code: '+l.name.replace(/^.*: /,'')])merk('Code: '+l.name.replace(/^.*: /,''),l.pin);
  // Der Letzte vor der Tür legt die Waffe weg, wenn er deinen Namen kennt
  for(const id in BUNKER){const a=foes.filter(e=>e.bunker===id&&e.hp>0);if(a.length===1&&a[0].weiss&&!a[0].auf&&!a[0].frei&&!(a[0].flieht>0)&&Math.hypot(a[0].x-pl.x,a[0].z-pl.z)<70){a[0].auf=true;a[0].alert=0;ton('schlag_metall',a[0].x,a[0].y,a[0].z,{v:.6,r:1.4});funk('„Du bist es. Du bist es wirklich.“',4)}}}
function feldBild(g,w,h,l){const auf=HABE['auf_'+l.id],rot=l.rot>performance.now(),z=PINF.an===l?PINF.z.padEnd(4,'–'):'';g.fillStyle='#06100a';g.fillRect(0,0,w,h);g.fillStyle=rot||!auf&&!z?'#ff4a2e':'#4dff86';g.font=`700 ${h*.74}px Consolas,monospace`;g.textAlign='center';g.textBaseline='middle';g.fillText(rot?'FEHLER':auf?'OFFEN':z||'ZU',w/2,h*.55)}
function hackBild(g,w,h){const s=HACK;g.fillStyle='#04120a';g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';g.font=`700 ${h*.62}px Consolas,monospace`;for(let i=0;i<4;i++){g.fillStyle=i<s.n?'#7dffa6':'#1f8f49';g.fillText(s.z[i],w*(.17+i*.22),h*.42)}g.fillStyle='#12331f';g.fillRect(w*.06,h*.82,w*.88,h*.1);g.fillStyle='#ffb52e';g.fillRect(w*.06,h*.82,w*.88*(s.n+Math.min(1,s.t/1.7))/4,h*.1)}
const RIQ={n:[0,0,0,1],s:[0,1,0,0],e:[0,-Math.SQRT1_2,0,Math.SQRT1_2],w:[0,Math.SQRT1_2,0,Math.SQRT1_2]};
function schlossBild(){if(!RI.vao)return;for(const l of SCHL){const[x,y,z]=l.feld,N=PN[l.n];if(l.pult.weg||Math.abs(x-cx0)+Math.abs(z-cz0)>120)continue;l.bild=riTeil(l.bild,'tastenfeld',[x,y,z],RIQ[l.n],1);if(HACK.l===l)l.gb=riTeil(l.gb,'hackgeraet',[x+N[0]*.56,y,z+N[2]*.56],RIQ[l.n],1)}
  // Die nächste Rakete wartet im Schacht
  const B=BUNKER.silo;if((HABE.silo_n||0)<3&&!RAKETE.some(r=>r.atom)&&Math.hypot(B.x+27-cx0,B.z-22-cz0)<110)B.bild=riTeil(B.bild,'rakete',[B.x+27.5,B.h-18,B.z-21.5],QT,.95)}
function raketeModell(r){if(!RI.vao)return false;const l=Math.hypot(...r.v)||1,a=[r.v[0]/l,r.v[1]/l,r.v[2]/l],q=[a[2],0,-a[0],1+a[1]],m=Math.hypot(...q);const Q=m<.01?[1,0,0,0]:q.map(v=>v/m),o=qrot(Q,0,-8,0);r.bild=riTeil(r.bild,'rakete',[r.p[0]+o[0],r.p[1]+o[1],r.p[2]+o[2]],Q,.95);const f=qrot(Q,0,-10.5,0);cube(r.p[0]+f[0],r.p[1]+f[1],r.p[2]+f[2],1.6,5+R()*3,1.6,Q,[1,.62,.22],5);return true}
