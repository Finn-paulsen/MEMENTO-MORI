'use strict';
// Stollen 3. Lokale Maße in Voxeln, Fahrweg vom Maschinenraum zum Ausgang.
const KALT={u:0,tor:0,fahrt:0,y:0,oben:false},KFX=BUNKER.stollen.x+12.5,KFZ=BUNKER.stollen.z+4.5;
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
 pult('knopf','foerder31','Förderkorb nach oben',KFX,KY+4.7,KFZ+4.47,'n',{kurz:'Aufwärts',c:[1,.63,.1],sperr:()=>KALT.fahrt?'Korb in Fahrt.':'',f:kaltFahrt});
 // Redundanter Auslöser an der anderen Torseite.
 pult('knopf','kaltHand','TITAN-Druckschleuse',KX+19.98,KY+4,KZ+6,'w',{kurz:'TITAN-Gate',c:[1,.35,.1],sperr:()=>bvTorAuf()?'Druckausgleich abgeschlossen.':HABE.kryo?'':'Die Druckschleuse wartet auf Notstrom.',f:bvTor});
 LICHTM.push([KX+15,KY+6,KZ,12,.87,.61,.35])
}
function kaltReset(){Object.assign(KALT,{tor:bvTorAuf()?10:0,fahrt:0,oben:false,y:0})}
function kaltKlopfen(){
 for(const d of [.48,.73,1.25])spaeter(d,()=>{if(!HABE.bv_capsule12)ton('schlag_metall',BV.k12.x,KY+6,BV.k12.z,{v:.75,r:.55,ref:23,min:.08})})
}
function kaltTorStart(){
 KALT.tor=.001;funk('„Stollen drei. … Druckausgleich. … Gelbe Linie freihalten.“',5);
 ton('zischen',KX+18,KY+5,KZ,{ref:35,v:1});
 if(!HABE.bv_capsule12)kaltKlopfen()
}
function kaltFahrt(){
 if(KALT.fahrt||KALT.oben)return;
 KALT.fahrt=.001;KALT.x0=pl.x;KALT.z0=pl.z;
 funk('„Förderkorb fährt aufwärts. … Hände weg vom Gitter.“',5);
 ton('bunkertuer',undefined,0,0,{v:.55,r:.74})
}
function kaltStep(dt){
 const a=KALT;a.u+=dt;
 if(a.eis!==KRYO.in){a.eis=KRYO.in;document.body.classList.toggle('imEis',a.eis)}
 if(a.tor>0&&a.tor<10){
   const t=a.tor;a.tor+=dt;
   for(const b of [1.4,2.4,3.4,4.2,7.3])if(t<b&&a.tor>=b){
     ton(b===4.2?'bunkertuer':'schlag_metall',KX+18,KY+4,KZ,{v:.86,r:.7,ref:35});
     if(b===3.4)for(let i=0;i<18;i++)puff(KX+18,KY+R()*8,KZ+(R()-.5)*8,-3,R(),R()-.5,1,3,2,[.57,.72,.81],.35)
   }
   // Ganze Spalten freigeben, sobald die Hinterkante des Tors vorbei ist.
   const frei=t=>Math.floor(10*kaltS((t-4.2)/3.1)-1);
   for(let j=Math.max(0,frei(t));j<Math.min(7,frei(a.tor));j++){
     const z=KTUER[2]+j;box(KTUER[0],KY,z,KTUER[3],KY+8,z,0);markBox(KTUER[0],KY,z,KTUER[3],KY+8,z)
   }
 }
 if(a.fahrt){
   const t=a.fahrt+=dt;
   const f=kaltS((t-1.25)/5.5);a.y=18*f;
   const m=kaltS(t/1.1);
   pl.x=a.x0+(KFX-a.x0)*m;pl.z=a.z0+(KFZ-a.z0)*m;
   pl.y=KY+.08+a.y;pl.eye=pl.y+6.3;pl.vx=pl.vy=pl.vz=0;pl.cool=.3;
   klang('korb31','l_bunker',undefined,0,0,.62,.9+Math.sin(f*3.14)*.45);
   if(t>=7.4){a.fahrt=0;a.oben=true;ton('gong',undefined,0,0,{v:.5});say('Nach Westen aussteigen. Der grüne Knopf öffnet die Außentür.',4)}
 }else if(a.oben){
   if(pl.x<KFX-5.8||pl.y<KY+12){a.oben=false;a.y=0}
   else if(pl.x>KFX-5&&Math.abs(pl.z-KFZ)<4.6&&pl.y<KY+18.1){pl.y=KY+18.08;pl.vy=0;pl.eye=pl.y+6.3}
 }
}
function kaltBild(){
 if(kryoFern(cx0,cz0)>60||cy0>43)return;
 const a=KALT,T=a.u,stahl=[.21,.29,.34],frost=[.5,.67,.71],g=[.042,.065,.08],kupfer=[.51,.21,.08],licht=[.44,.89,1],gelb=[.93,.48,.06];
 const teil=(x,y,z,w,h,d,c,q=QT,e=0,r=false)=>(r?kugel:cube)(KX+.5+x,KY+y,KZ+.5+z,w,h,d,q,c,e);
 if(cy0<KY+13&&cx0<KX+28){
  for(const s of [-1,1]){
   for(const z of [1.1,3.6,6.6]){
    teil(-32,9.95,z*s,102,.68,.68,z===3.6?kupfer:stahl,QT,0,true);
    for(let i=-80;i<=16;i+=4)teil(i,9.95,z*s,.24,.84,.84,g,QT,0,true)
   }
   teil(-32,.026,s*6.2,102,.048,.12,gelb);
   for(let i=-82;i<19;i++)teil(i,.036,s*6.8,.73,.06,.65,g);
   for(let i=-76;i<=12;i+=8){
    teil(i,9.48,s*5,5,.15,.58,licht,QT,HABE.kryo?2.3:1.15);
    teil(i,9.3,s*8.15,6,.52,.65,stahl,QT,0,true);
    if(bvFrei(i,s))continue;
    teil(i,.19,s*7.5,5.7,.32,.6,licht,QT,2)
   }
  }
  for(const k of KAPS)if(k.n>1)kaltKapsel(k,T,stahl,g,frost,licht,gelb);
  kaltRad(teil,a.tor,stahl,g,gelb,frost);
  if(KRYO.in)kaltHand()
 }
 if(cx0>KX+19)kaltKorb(stahl,g,gelb,licht)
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
function kaltRad(b,t,m,g,y,f){
 const hub=kaltS((t-2.2)/1.4),weg=kaltS((t-4.2)/3.1),z=weg*10,x=19.25-hub*.85;
 b(14,.03,0,.25,.06,12,y);
 for(let i=0;i<36;i++){
   const w=i*Math.PI/18,s=Math.sin(w),c=Math.cos(w);
   b(19.22,4.65+s*4.86,c*4.86,.75,.49,.95,i%6===0?y:g,qx(Math.PI/2-w));
   b(x,4.65+s*2.35,z+c*2.35,.76,4.65,.88,m,qx(Math.PI/2-w));
   b(x-.44,4.65+s*4.14,z+c*4.14,.28,.45,.82,i%3?g:m,qx(Math.PI/2-w));
   if(i%3===0){
    const l=w+hub*.48;
    b(x-.55,4.65+Math.sin(l)*2.65,z+Math.cos(l)*2.65,.38,2.1,.55,f,qx(Math.PI/2-l),0,true);
    b(x-.68,4.65+s*4.14,z+c*4.14,.26,.26,.26,y,QT,0,true)
   }
 }
 for(const [d,r,c] of [[.62,3.8,g],[.81,3.05,m],[1,1.9,g],[1.15,.88,y]])b(x-d,4.65,z,.5,r,r,c,QT,0,true);
 const h=kaltS((t-.3)/1.65)*(1-weg);
 b(16.6,9.3,4,.86,.9,15,g);
 b(16.6,8.85,5*(1-h),1.5,1.1,2.1,y,QT,0,true);
 b(16.6,8.45-1.94*h,5*(1-h),.76,.7+3.89*h,.8,m,QT,0,true);
 b(16.6,8.3-3.65*h,5*(1-h),1.7,1.4,1.4,y,QT,0,true)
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
