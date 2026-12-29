'use strict';
// Stollen 3. Der Förderkorb ist der einzige Weg zwischen Maschinenraum und Ausgang, er fährt in beide Richtungen.
// y ist die Höhe des Korbs (0 unten, 18 oben), nach das Ziel, mit sagt, ob jemand mitfährt
const KALT={u:0,tor:0,fahrt:0,y:0,oben:false,nach:18,mit:false},KFX=BUNKER.stollen.x+12.5,KFZ=BUNKER.stollen.z+4.5;
const kaltS=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
function kaltBau(){
 const css=document.createElement('style');css.textContent='body.imEis :is(#weap,#mun,#hp,#cross,#goal,#mark,#geld,#fok){display:none!important}@keyframes kaltAtem{0%,100%{opacity:.94}45%{opacity:.72}}';document.head.append(css);
 for(const k of KAPS.slice(1)){
   const [a,,s]=PN[k.s];
   LICHTM.push([k.x+.5+a*4,KY+1.6,k.z+.5+s*4,8,.35,.85,1.12]);
   tafel(k.x+.5+a*3.65,KY+1.5,k.z+.5+s*3.65,k.s,1.85,.78,String(k.n).padStart(2,'0'),{at:-1,bg:'#13212c',fg:'#b5edff',e:.9,weit:60})
 }
 tafel(KFX,KY+8,KFZ-12.55,'n',8,1,'↑   FÖRDERKORB    03',{at:-1,bg:'#112532',fg:'#ffe197',e:1,weit:65});
 tafel(KFX,KY+6.9,KFZ+4.44,'n',6.6,1,'03    /    ÜBER TAGE',{at:-1,bg:'#243038',fg:'#ffda7a',e:.65});
 pult('knopf','foerder31','Förderkorb nach oben',KFX,KY+4.7,KFZ+4.47,'n',{kurz:'Aufwärts',c:[1,.63,.1],sperr:()=>KALT.fahrt?'Korb in Fahrt.':'',f:()=>kaltFahrt(18)});
 pult('knopf','foerder32','Förderkorb nach unten',KFX,KY+22.7,KFZ+4.47,'n',{kurz:'Abwärts',c:[1,.63,.1],sperr:()=>KALT.fahrt?'Korb in Fahrt.':'',f:()=>kaltFahrt(0)});
 tafel(KFX,KY+24.9,KFZ+4.44,'n',6.6,1,'03    /    MASCHINENRAUM',{at:-1,bg:'#243038',fg:'#ffda7a',e:.65,weit:50});
 // Links neben dem Tor. Nach rechts rollt die Scheibe weg.
 pult('knopf','kaltHand','TITAN-Druckschleuse',KX+19.98,KY+4.4,KZ-8,'w',{kurz:'TITAN-Gate',c:[1,.35,.1],sperr:()=>bvTorAuf()?'Druckausgleich abgeschlossen.':HABE.kryo?HABE.bv_frei?'':'„Subjekt 07-A verbleibt in der Anlage.“ Protokoll 07 hält das Tor zu. Aufheben kann man es im Sicherheitsraum.':'Die Druckschleuse wartet auf Notstrom.',f:wwTor});
 LICHTM.push([KX+15,KY+6,KZ,12,.87,.61,.35])
}
function kaltReset(){KALT.schleuse=0;setz("bunkerraus",HABE.auf_stollen?1:0);Object.assign(KALT,{tor:bvTorAuf()?10:0,fahrt:0,oben:pl.y>KY+12,y:pl.y>KY+12?18:0})}
function kaltKlopfen(){
 for(const d of [.48,.73,1.25])spaeter(d,()=>{if(!HABE.bv_capsule12)ton('schlag_metall',BV.k12.x,KY+6,BV.k12.z,{v:.75,r:.55,ref:23,min:.08})})
}
function kaltTorStart(){
 KALT.tor=.001;funk('„Stollen drei. … Druckausgleich. … Gelbe Linie freihalten.“',5);
 ton('zischen',KX+18,KY+5,KZ,{ref:35,v:1});
 if(!HABE.bv_capsule12)kaltKlopfen()
}
function kaltFahrt(nach){
 const a=KALT,drin=Math.abs(pl.x-KFX)<4.7&&Math.abs(pl.z-KFZ)<4.7&&Math.abs(pl.y-KY-a.y)<3;
 if(a.fahrt)return;if(a.y===nach){if(!drin)return;nach=nach?0:18}
 if(drin&&nach===18)filmMoment('korb');
 Object.assign(a,{fahrt:.001,nach,von:a.y,mit:drin,x0:pl.x,z0:pl.z});
 funk(nach?'„Förderkorb fährt aufwärts. … Hände weg vom Gitter.“':'„Förderkorb fährt abwärts. … Hände weg vom Gitter.“',5);
 ton('bunkertuer',KFX,KY+a.y+4,KFZ,{v:.7,r:.74,ref:30})
}
function kaltStep(dt){
 kaltAussenStep(dt);
 const a=KALT;a.u+=dt;
 if(a.eis!==KRYO.in){a.eis=KRYO.in;document.body.classList.toggle('imEis',a.eis)}
 if(a.tor>0&&a.tor<10){
   const t=a.tor;a.tor+=dt;
   for(const b of [1.4,2.4,3.4,4.2,7.3])if(t<b&&a.tor>=b){
     ton(b===4.2?'bunkertuer':'schlag_metall',KX+18,KY+4,KZ,{v:.86,r:.7,ref:35});
     if(b===3.4)for(let i=0;i<18;i++)puff(KX+18,KY+R()*8,KZ+(R()-.5)*8,-3,R(),R()-.5,1,3,2,[.57,.72,.81],.35)
   }
   // Die Sperre im Loch verschwindet, sobald die Scheibe herausfährt. Bis sie zur Seite ist, hält bvStep alle zurück
   if(t<2.2&&a.tor>=2.2)kTorSetz(0);
 }
 const ueber=Math.abs(pl.x-KFX)<4.9&&Math.abs(pl.z-KFZ)<4.9;
 if(a.fahrt){
   const t=a.fahrt+=dt,f=kaltS((t-1.25)/5.5);a.y=a.von+(a.nach-a.von)*f;
   if(a.mit){
     const m=kaltS(t/1.1);
     pl.x=a.x0+(KFX-a.x0)*m;pl.z=a.z0+(KFZ-a.z0)*m;
     pl.y=KY+.08+a.y;pl.eye=pl.y+6.3;pl.vx=pl.vy=pl.vz=0;pl.cool=.3;
     klang('korb31','l_bunker',undefined,0,0,.62,.9+Math.sin(f*3.14)*.45)
   }else klang('korb31','l_bunker',KFX,KY+a.y,KFZ,.6,.9+Math.sin(f*3.14)*.45,{ref:25});
   if(t>=7.4){a.fahrt=0;a.y=a.nach;ton('gong',KFX,KY+a.y+4,KFZ,{v:.5,ref:30});if(a.mit&&a.y)say('Nach Westen aussteigen. Der grüne Knopf öffnet die Außentür.',4)}
 }else{
   // Wer weit weg ist und wiederkommt, findet den Korb auf seiner Seite
   if(Math.hypot(pl.x-KFX,pl.z-KFZ)>16)a.y=pl.y>KY+12?18:0;
   if(a.y&&ueber&&pl.y<KY+a.y+.1&&pl.y>KY+a.y-4){pl.y=KY+a.y+.08;pl.vy=0;pl.eye=pl.y+6.3;pl.ground=true}
 }
 a.oben=a.y>17&&!a.fahrt
}
function kaltBild(){
 kaltAussenBild();
 if(kryoFern(cx0,cz0)>60||cy0>43)return;
 const a=KALT,T=a.u,stahl=[.21,.29,.34],frost=[.5,.67,.71],g=[.042,.065,.08],kupfer=[.51,.21,.08],licht=[.44,.89,1],gelb=[.93,.48,.06];
 const teil=(x,y,z,w,h,d,c,q=QT,e=0,r=false)=>(r?kugel:cube)(KX+.5+x,KY+y,KZ+.5+z,w,h,d,q,c,e);
 if(cy0<KY+13&&cx0<KX+(a.tor?62:20)){
  for(const s of [-1,1]){
   for(const z of [1.1,3.6,6.6]){
    const c=z===3.6?kupfer:stahl;
    // Vor der Deckenluke knicken die inneren Rohre nach oben weg
    if(z>5)teil(-32,9.95,z*s,102,.68,.68,c,QT,0,true);else{teil(-45.6,9.95,z*s,74.8,.68,.68,c,QT,0,true);teil(9.8,9.95,z*s,18.4,.68,.68,c,QT,0,true);for(const x of[-8.4,.8])teil(x,10.5,z*s,.68,1.5,.68,c,QT,0,true)}
    for(let i=-80;i<=16;i+=4)if(z>5||i!==-4)teil(i,9.95,z*s,.24,.84,.84,g,QT,0,true)
   }
   teil(-32,.026,s*6.2,102,.048,.12,gelb);
   for(let i=-82;i<19;i++)teil(i,.036,s*6.8,.73,.06,.65,g);
   for(let i=-76;i<=12;i+=8){
    {const l=bwRoehre((i+76)/8,licht);teil(i,9.48,s*5,5,.15,.58,l[0],QT,l[1])}
    teil(i,9.3,s*8.15,6,.52,.65,stahl,QT,0,true);
    if(bvFrei(i,s))continue;
    teil(i,.19,s*7.5,5.7,.32,.6,licht,QT,HABE.kryo?HABE.bv_licht||HABE.bv_frei?2:.3:.8)
   }
  }
  for(const k of KAPS)if(k.n>1)kaltKapsel(k,T,stahl,g,frost,licht,gelb);
  if(KRYO.in)kaltHand()
 }
 if(cx0>KX+(a.tor?-20:19))kaltKorb(stahl,g,gelb,licht)
}
// Front einer Kapsel. Lokal zeigt sie nach -z, f ist der Abstand vor der Kapselmitte
function kaltKapsel(k,T,stahl,g,frost,licht,gelb){
 const Q=RIQ[k.s],weit=Math.hypot(k.x-cx0,k.z-cz0);if(weit>105)return;
 const t=(l,y,f,w,h,d,c,q=QT,e=0,r=false)=>{const p=qrot(Q,l,0,-f);(r?kugel:cube)(k.x+.5+p[0],KY+y,k.z+.5+p[2],w,h,d,qmul(Q,q),c,e)};
 if(k.t===0){
  for(const n of [-1,1]){
   t(n*1.94,4.91,3.23,1.43,7.56,.54,[.29,.43,.49],QT,.13,true);
   t(n*1.18,5.83,3.46,.21,4.15,.22,frost,QT,.14,true);
   t(n*1.56,2.38,3.64,.16,1.4,.15,[.78,.09,.04],QT,.13,true)
  }
  t(0,2.4,3.32,4.3,2.67,.62,stahl,QT,.16,true);
  t(0,8.24,3.32,4.4,.94,.62,stahl,QT,.17,true);
  for(const h of [3.8,7.84])t(0,h,3.46,2.36,.19,.23,frost,QT,.16,true)
 }
 for(const n of [-1,1]){
  const x=n*2.85;
  t(x,4.5,2.88,.57,7.5,.85,stahl,QT,0,true);
  t(x,7.65,3.28,.8,2.9,.8,frost,qx(.48),0,true);
  for(const [f,d,c] of [[3.65,1.04,g],[3.88,.74,stahl],[4.01,.39,frost]])t(x,6.73,f,d,d,.35,c,QT,0,true);
  t(x,3.18,3.58,.15,2.4,.15,[.7,.09,.04],qz(n*.1),0,true);
  if(weit<44)for(let j=0;j<7;j++)t(x+n*.38,4.6+j*.37,3.1+.48*Math.sin(j*.55),.19,.47,.21,j%2?g:stahl,qx(-.5*Math.cos(j*.55)),0,true)
 }
 const blink=k.n===12&&!HABE.bv_capsule12;
 t(0,8.85,3.45,1.4,.14,.15,blink?gelb:licht,QT,blink?2+1.9*Math.sin(T*6):.85)
}
// Druckschleuse aus Blender: fester Rahmen in der Wand, davor die Scheibe. Erst dreht das Rad, dann fährt sie heraus und rollt nach rechts
const KTORR=9.3;
function kaltTor(){
 const t=KALT.tor,hub=kaltS((t-2.2)/1.5)*2.55,weg=kaltS((t-4.2)/3.1)*KTORR,M=[KX+20,KY+4.5,KZ+.5],Q=RIQ.w,q=qmul(Q,qz(weg/5.1)),p=[M[0]-hub,M[1],M[2]+weg];
 bvTeil('tr','titanrahmen',M,Q);bvTeil('tt','titantuer',p,q);
 bvTeil('ta','titanrad',p,qmul(q,qz(kaltS((t-.2)/2)*-5)));
 // Laufrinne, in der die Scheibe rollt
 const c=(x,y,z,w,h,d,f)=>cube(KX+x,KY+y,KZ+z,w,h,d,QT,f);
 c(17.6,.02,4.9,2.1,.05,20,[.03,.04,.05]);for(const x of[16.45,18.75])c(x,.05,4.9,.22,.12,20,[.93,.48,.06])
}
function kaltKorb(m,g,y,l){
 const Y=KY+KALT.y,b=(x,h,z,w,a,d,c,e=0)=>cube(KFX+x,Y+h,KFZ+z,w,a,d,QT,c,e);
 b(0,-.12,0,8.95,.36,8.95,m);
 for(const i of [-4,4]){
   b(i,.09,0,.2,.04,8,y);b(0,.09,i,8,.04,.2,y);
   for(const j of [-4,4])b(i,4.25,j,.35,8.5,.35,y)
 }
 for(let i=-4;i<=4;i+=.5){
   b(4.24,4,i,.08,8,.08,g);
   if(Math.abs(i)>1.5)b(i,4,4.24,.08,8,.08,g);
   if(KALT.fahrt&&KALT.fahrt>1&&KALT.fahrt<6.9){b(i,4,-4.24,.09,8,.09,m);b(-4.24,4,i,.09,8,.09,m)}
 }
 for(const h of [1,4,8]){b(4.18,h,0,.22,.2,8.5,m);if(h!==4)b(0,h,4.18,8.5,.2,.22,m)}
 for(let i=0;i<26;i+=4)cube(KFX+4.4,KY+i,KFZ,.13,.4,5,QT,l,1.8);
 for(const x of [-3,3]){
   cube(KFX+x,KY+13,KFZ+4.39,.34,26,.17,QT,g);
   for(let j=2;j<26;j+=4){
    cube(KFX+x,KY+j,KFZ+4.27,.64,.26,.23,QT,y);
    cube(KFX+x*.65,KY+j,KFZ+4.38,1.2,.15,.1,QT,l,1.7)
   }
 }
 b(0,8.4,0,8.6,.24,8.6,g);b(0,8.22,0,4,.1,.6,l,1.3)
}
function kaltHand(){
 const t=KRYO.t,h=KRYO.tz?Math.max(0,1-(t-KRYO.tz)*2.5):0;
 for(const s of [-1,1]){
  const rechts=s>0,faust=rechts&&h>.05,A=pl.yaw,P=pl.pitch,q=qmul(qy(A),qx(P));
  const b=(x,y,z,w,a,d,c,r=0)=>{
    const p=qrot(q,s*(.92+x),y-.66+.03*Math.sin(t*2)+1.4*(1-kaltS(t/2))*(-1),-1.92+z-(rechts?h*.39:0));
    kugel(pl.x+p[0],pl.eye+p[1],pl.z+p[2],w,a,d,qmul(q,qz(r*s)),c)
  };
  const haut=[.54,.32,.21];
  b(.12,-.72,.38,.55,1.14,.68,[.08,.14,.18],.16);b(.04,-.34,.1,.5,.21,.42,[.26,.32,.32]);
  b(0,0,0,.54,.64,.27,haut,.13);
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.123,a=.45-.05*Math.abs(i-1);
    b(x,.34,-.01,.119,.23,.135,haut,.1-i*.05);
    b(x+(faust?0:(i-1.5)*.045),faust?.41:.39+a*.33,faust?.095:-.02,.113,faust?.19:a*.72,.126,haut,faust?0:.15-i*.1)
  }
  b(-.295,.025,.02,.165,.39,.18,haut,.7)
 }
}

// Außenabschluss des Förderkorbs. Das Schloss bleibt auch von außen bedienbar.
function kaltAussenStart(){
  KALT.schleuse=.001;
  const {x,h,z}=BUNKER.stollen;
  ton('zischen',x,h+5,z+12,{v:.88,ref:24});
  say('Druckausgleich. Hinter der Markierung bleiben.',3);
}
function kaltAussenStep(dt){
  if(!KALT.schleuse)return;
  if(HABE.auf_stollen){KALT.schleuse=0;return}
  const {x,h,z}=BUNKER.stollen,alt=KALT.schleuse;
  KALT.schleuse+=dt;
  for(const a of [-1,1]){
    const beat=a<0?.65:1.55;
    if(alt<beat&&KALT.schleuse>=beat){
      ton('west_schott',x+a*3,h+4,z+12,{v:.56,r:1+a*.09,ref:24});
      if(Math.hypot(pl.x-x,pl.y-h,pl.z-z-12)<18)ruck=Math.max(ruck,.17);
      for(let j=0;j<7;j++)puff(x+a*3,h+3+j*.56,z+12,0,.5,-2,1.3,1,2,[.57,.65,.68],.15);
    }
  }
  if(KALT.schleuse>=2.6){KALT.schleuse=0;tuerAuf(schl('stollen'))}
}
function kaltAussenBild(){
  const {x,h,z}=BUNKER.stollen;
  if(Math.hypot(cx0-x,cy0-h-5,cz0-z-12)>32)return;
  const t=KALT.schleuse||0;
  for(const a of [-1,1]){
    const k=HABE.auf_stollen?1:clamp((t-(a<0?.2:1.1))/.45,0,1);
    const col=k===1?[.21,.86,.72]:[1,.33,.06];
    for(const j of [2,7]){
      cube(x+.5+a*(3.28+k*1.6),h+j,z+12.71,2.4,.63,.48,QT,[.25,.28,.3]);
      cube(x+.5+a*(3.28+k*1.6),h+j,z+12.44,1.35,.17,.1,QT,col,t?.8+.35*Math.sin(t*16):.36);
    }
  }
  for(let j=-3;j<=3;j++)cube(x+.5+j,h+.035,z+7,.56,.06,.65,qy(.35),[.86,.52,.11],.24);
}
