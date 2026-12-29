'use strict';
// Die Raumkoordinaten beziehen sich auf die Mitte der Konsole, +Z zum Besucher.
const WEST_RAEUME=[];
const WEST_DESIGN=[
 ['#ffb566','BETT 07','NACHTSCHICHT'],['#e3bf74','AUSGABE','04:30 – 05:00'],
 ['#6be8bf','PULS','68 BPM'],['#a6d9fc','LESER 02','KARTE FEHLT'],
 ['#63e5ff','KREIS B','KÜHLUNG FEHLT'],['#c2ffdb','EINGRIFF 12','ABGESCHLOSSEN'],
 ['#ff6748','SCHLEUSE','ISOLIERT'],['#99caff','FACH 03','−18.4 °C'],
 ['#ffad38','NETZ WEST','ONLINE'],['#6ecddd','RÜCKLAUF','GESPERRT'],
 ['#ff8549','GENERATOR','LEERLAUF'],['#dace9c','KORB 02','KEIN STROM'],
 ['#94e6bb','BAND 12','VERSCHLÜSSELT'],['#ee7758','PROTOTYP D','BEREITSCHAFT'],
 ['#d3a6ff','ELIC','VERBUNDEN'],['#a7f6a6','NOTAUSGANG','VERRIEGELT']
];
function westStatus(id){
  const d=HABE.tief||{};
  if(!HABE.kryo)return 'NOTBETRIEB';
  return [d.brief&&'GELESEN',d.plan&&'PLAN KOPIERT',d.hilfe&&'VERSORGT',d.karte&&'07-A',
    d.rettung?'4 STABIL':d.kalt&&'KREIS OFFEN',d.op&&'AKTE 07-A',d.probe&&'07-A / 07-B',d.code&&'ARCHIV 03',
    d.still&&'GETRENNT',d.kalt&&'6.4 BAR',d.reserve&&'LAST 82 %',d.reserve&&'UG 1 BEREIT',
    d.insel?'INSELBETRIEB':d.band&&'ECHO / SPUR 2',d.trennen&&'TRENNUNG',d.ende==='insel'?'NUR LESEN':d.ende==='aus'?'OFFLINE':d.ende&&'WACHE',d.ende&&'FREIGABE'][id]||WEST_DESIGN[id][2];
}
function westKonsole(id,name,g,w,h){
  const [farbe,tag]=WEST_DESIGN[id],t=performance.now()/1000;
  const c=WEST07.alarm>0?'#ff5448':farbe;
  g.save();g.scale(w/600,h/300);
  g.fillStyle='#0a1519';g.fillRect(0,0,600,300);
  g.fillStyle=c;g.fillRect(0,0,9,300);g.fillRect(25,149,550,2);
  g.font='bold 20px Consolas';g.fillText('CRYO / 07    +    '+tag,30,36);
  g.textAlign='right';g.fillText('W–'+String(id+1).padStart(2,'0'),573,36);
  g.textAlign='left';g.fillStyle='#e3eeec';g.font='600 43px Bahnschrift, sans-serif';
  g.fillText(name.toUpperCase(),27,97,545);
  g.fillStyle=c;g.font='bold 20px Consolas';g.fillText(westStatus(id),30,132);
  g.textAlign='right';g.fillText('UG 0'+(1+(id>>2)),572,132);
  g.globalAlpha=.16;
  for(let i=0;i<32;i++)g.fillRect(30+17*i,172,1,92);
  for(let i=0;i<6;i++)g.fillRect(30,172+i*18,530,1);
  g.globalAlpha=1;g.strokeStyle=c;g.lineWidth=3;
  if(id===14){
    // Ein optischer Sensor mit beweglicher Iris
    for(const x of [132,464]){
      g.beginPath();g.ellipse(x,219,83,39,0,0,Math.PI*2);g.stroke();
      g.beginPath();g.arc(x+31*Math.sin(t*.76),219,24,0,Math.PI*2);g.fill();
      g.fillStyle='#061315';g.beginPath();g.arc(x+31*Math.sin(t*.76),219,13,0,Math.PI*2);g.fill();g.fillStyle=c;
    }
  }else if([0,1,3,6,7,15].includes(id)){
    const info={0:['KOJE  07-A','NICHT BELEGT'],1:['SUPPE   03','BROT   16'],3:['ID / 07-A','TOR WEST'],6:['SEKTOR B','ZUTRITT  0'],7:['PROBE A','PROBE B'],15:['SCHACHT 2','↑   FREILUFT']};
    g.textAlign='center';g.font='bold 26px Consolas';
    info[id].forEach((label,i)=>{
      const x=26+i*318;g.fillText(label,x+112,211);
      for(let j=0;j<39;j++)g.fillRect(x+10+5*j,226,1+(id+j*j)%4,23);
    });
  }else if([8,9,10,11,12,13].includes(id)){
    for(const x of [30,356])for(let n=0;n<14;n++){
      const h=HABE.kryo?43+29*Math.sin(t*2+n*.53+id+x):4;
      g.fillRect(x+n*15,259-h,11,h);
    }
  }else for(const a of [28,354]){
    g.beginPath();
    for(let i=0;i<212;i++){
      const u=(i+Math.floor(t*40))%96;
      const v=id===2||id===4||id===5?Math.exp(-((u-42)**2)/14)-.5*Math.exp(-((u-49)**2)/10):Math.sin(i*.07+t)*Math.cos(i*.021+id+t*.4);
      g.lineTo(a+i,219-(HABE.kryo?36*v:0));
    }
    g.stroke();
  }
  g.globalAlpha=.22;g.fillStyle='#000';for(let j=0;j<300;j+=4)g.fillRect(0,j,600,1);
  g.restore();
}
function westEinrichten(id,x,y,z,name){
  const hex=WEST_DESIGN[id][0];
  const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
  WEST_RAEUME.push({id,x,y,z,c,teile:{}});
  tafel(x,y+3.89,z-4.95,'s',10.4,5.25,(g,w,h)=>westKonsole(id,name,g,w,h),
    {at:idx(Math.floor(x),y+5,z-6),weit:36,px:56,neu:420,e:.8});
  const n=id%2?'w':'e',wand=x+(id%2?1:-1)*15.42;
  tafel(wand,y+5.8,z+4,n,6.6,2.4,'W–'+String(id+1).padStart(2,'0')+'\n'+WEST_DESIGN[id][1],
    {at:-1,weit:32,bg:hex,fg:'#14191c',e:.42,px:48});
}
function westBild(){
  if(!RI.vao||Math.abs(cx0-TIEF_X)>72||cy0>35)return;
  const t=performance.now()*.001,on=HABE.kryo,d=HABE.tief||{};
  const stahl=[.18,.23,.25],rost=[.44,.22,.11],grau=[.46,.51,.5],hell=[.78,.78,.69],rot=[.72,.09,.04],dunkel=[.042,.058,.068];
  for(const r of WEST_RAEUME){
    const {id,x,y,z,c,teile}=r;
    if(Math.abs(x-cx0)>28||Math.abs(z-cz0)>24||Math.abs(cy0-y-5)>12)continue;
    const B=(u,v,w,a,b,h,col,e=0,q=QT)=>cube(x+u,y+v,z+w,a,b,h,q,col,e);
    const K=(u,v,w,a,b,h,col,e=0,q=QT)=>kugel(x+u,y+v,z+w,a,b,h,q,col,e);
    const M=(k,m,u,v,w,q=RIQ.s,s=1)=>{if(RI.m[m])teile[k]=riTeil(teile[k],m,[x+u,y+v,z+w],q,s)};
    const an=on&&!(id===14&&d.ende==='aus'),pulse=an?.75+.24*Math.sin(t*2+id):.05;
    // Emaillierte Konsolen, zurückgesetzter Sockel, Kabelkanäle und Wegmarken
    for(const a of [-1,1]){
      B(5.36*a,3.54,-4.91,.27,7.08,.32,stahl);
      B(4.8*a,.58,-4.83,1,.28,.18,c,pulse);
      B(a*6,9.3,0,.32,.45,15,stahl);
      B(a*5.7,9.06,0,.1,.16,15,c,.16);
      for(let j=0;j<6;j++)B(a*4,.035,-3+j*1.7,.12,.06,1.05,c,.17);
      for(let j=0;j<4;j++)B(a*5.36,1+j*1.67,-4.7,.12,.12,.12,grau);
    }
    // Zwei verschiedene Deckenaufhängungen und eine abgehängte Versorgungsleitung
    if(id>=8){
      for(const a of [-1,1]){
        for(let j=0;j<13;j++){
          const h=(j-6)*.18;
          B(a*(3.28+j*.15),8.08+.68*h*h,-4.6+j*.61,.135,.13,.72,a===1?rost:dunkel,0,qx(-h*.37));
        }
      }
    }
    if(id===14){
      for(let j=0;j<19;j++){
        const w=j*Math.PI/18;
        B(6.32*Math.cos(w),1.6+6.32*Math.sin(w),-4.1,.37,1.15,.42,stahl,0,qz(w));
        B(6.11*Math.cos(w),1.6+6.11*Math.sin(w),-3.85,.13,.97,.14,c,pulse,qz(w));
      }
    }
    if(id===1||id===0){
      for(const a of [-1,1]){
        B(a*3.8,8.48,1.2,.09,2.1,.09,dunkel);
        K(a*3.8,7.64,1.2,2.1,.67,2.1,rost);
        K(a*3.8,7.39,1.2,1.83,.32,1.83,c,on?1.12:.04);
      }
    }
    B(0,7.2,-4.98,11.3,.4,.7,stahl);
    B(0,7.26,-4.61,8.7,.15,.07,c,pulse);
    for(let j=0;j<11;j++)B(-4+j*.8,.58,-4.92,.45,.32,.2,dunkel);
    for(const a of [-1,1]){
      const u=10*a;
      if(!V[idx(Math.floor(x+u),y,z+(id===1||[0,2,5,9,15].includes(id)?0:-3))]&&id!==9)continue;
      if([0,2,5].includes(id)){
        for(const j of [0,6]){
          B(u,3.13,j+2.35,4.87,.28,3.18,id===0?[.28,.32,.24]:hell);
          K(u,3.48,j+1.15,3,.54,1.13,hell);
          B(u,3.37,j+3.15,4.81,.22,1.55,id===0?rost:[.11,.36,.33]);
          for(const s of [-1,1])B(u+s*2.44,3.5,j+2,.12,.15,3.9,grau);
        }
        if(id===0){M('locker'+a,'spind',u,0,-8,RIQ.s,.77);M('case'+a,'kiste',u+3,0,-6,RIQ.s,.49)}
        if(id===2){
          B(u+2,5.6,1,.12,4,.12,grau);B(u+1.6,7.49,1,.94,.13,.16,stahl);
          K(u+1.32,6.77,1,.6,1.2,.36,c,.32);B(u+1.32,5.1,1,.05,2.3,.05,hell);
          B(u,4.63,.43,1.28,.3,.2,rot);B(u,4.63,.43,.3,1.28,.2,rot);
        }
        if(id===5){
          B(u,8.55,2,.29,2.65,.29,grau);
          K(u,7.18,2,4.2,.65,4.2,stahl);
          for(let j=0;j<7;j++)K(u+1.34*Math.sin(j*.898),6.89,2+1.34*Math.cos(j*.898),.73,.27,.73,c,an?1.5:.04);
          B(u,3.65,2.6,.18,.12,1.58,grau,0,qy(a*.48));
        }
      }else if(id===1){
        for(let j=0;j<3;j++){
          const h=j*1.8+.65;
          K(u+a,4.09,h,1.59,.18,1.59,hell);K(u+a,4.16,h,1.12,.1,1.12,rost);
          K(u-a*.6,4.39,h,.65,.82,.65,grau);K(u-a*.6,4.79,h,.55,.06,.55,dunkel);
          B(u+a*2.15,4.12,h,.12,.12,1.1,grau);
        }
        M('stuhl'+a,'drehstuhl',u,0,-2.8,qy(a*.6),.75);
      }else if(id===9){
        for(let j=0;j<7;j++)B(u,1.04,-1.7+j*1.04,5.6,.04,.08,c,d.kalt?.6+.39*Math.sin(t*2+j):.1);
        M('pump'+a,'pumpe',u,0,-7,RIQ.s,.6);
        for(const s of [-1,1]){
          B(u+3.64*s,1.51,1.5,.15,.2,10,rost);
          for(const j of [-3,1,6])B(u+3.64*s,.75,j,.13,1.52,.13,grau);
        }
      }else if(id===15){
        for(let j=0;j<6;j++)B(u,j+1.04,j+.5,4.94,.09,.17,c,d.ende?1:.2);
        B(u,7.5,6.5,5,.35,.27,d.ende?c:rot,pulse);
        M('k'+a,'kiste',u,0,-4,qy(a*.24),.83);
      }else westMaschinen(id,a,u,t,d,an,c,B,K,M);
    }
  }
}
function westMaschinen(id,a,u,t,d,an,c,B,K,M){
  const eisen=[.22,.25,.27],grau=[.53,.55,.53],schwarz=[.04,.055,.06],kupfer=[.51,.28,.13];
  for(const j of [-3,4]){
    const f=j-1.05,k=a+'_'+j;
    B(u,7.99,j+1.5,5.08,.22,3.2,eisen);
    for(const s of [-1,1])B(u+2.18*s,4,j-.08,.29,8,.28,grau);
    switch(id){
      case 3:
        M(k,'aktenschrank',u-1,0,f-.15,RIQ.s,.74);
        M('scan'+k,'elauge',u+1,6.6,f-.4,qy(.35*Math.sin(t*.85)),.66);
        B(u,7.35,f,4.35,.2,.17,c,an?1:.1);
        break;
      case 4:
        M(k,'kapsel',u,0,f-.08,RIQ.s,.77);
        M('deckel'+k,'kapseltuer',u,0,f-.08,RIQ.s,.77);
        B(u,8.35,j,.47,1.3,.55,grau);
        for(let l=0;l<4;l++)B(u+1.93,2+l*.95,f-.4,.31,.54,.2,d.kalt?c:[.95,.32,.08],d.rettung?1:.45+.4*Math.sin(t*3+l));
        break;
      case 6:
        for(let l=0;l<9;l++)B(u-1.94+l*.49,4,f-.1,.22,7.85,.18,eisen);
        for(let l=0;l<6;l++)B(u-1.82+l*.72,6.68,f-.26,.38,1.23,.14,l%2?schwarz:c,.38,qz(.37));
        K(u,7.73,f-.42,.84,.51,.51,c,an&&!d.probe?.55+.54*Math.sin(t*6):.08);
        break;
      case 7:
        for(let l=0;l<4;l++){
          B(u,1.4+l*1.68,f-.06,3.95,1.5,.22,eisen);
          B(u,1.45+l*1.68,f-.23,1.52,.17,.22,grau);
          B(u-1.59,1.38+l*1.68,f-.21,.34,.34,.15,c,l===2?.94:.17);
        }
        break;
      case 8:
        M(k,'schaltschrank',u,0,f-.3,RIQ.s,.78);
        for(let l=0;l<3;l++)B(u-1+l,8.55,j,.35,1.15,.42,kupfer);
        B(u,7.43,f-.31,3.5,.22,.21,c,an&&!d.still?1:.06);
        break;
      case 10:{
        const w=t*(d.reserve?5.8:.35)*a;
        K(u,4,f-.18,4.8,4.8,.58,eisen);K(u,4,f-.51,4.15,4.15,.2,schwarz);
        for(let n=0;n<9;n++){
          const r=w+n*Math.PI*2/9;
          B(u+Math.cos(r)*1.21,4+Math.sin(r)*1.21,f-.75,1.46,.46,.21,grau,0,qz(r+.39));
        }
        K(u,4,f-.97,1.02,1.02,.58,kupfer);B(u,7.18,f-.23,3.7,.18,.2,c,d.reserve?1:.16);
        break;
      }
      case 11:
        for(let l=0;l<6;l++)B(u-1.8+l*.72,4,f-.16,.19,7.8,.24,grau);
        for(const s of [-1,1])B(u,4,f-.34,.22,8,.14,kupfer,0,qz(s*.48));
        B(u,7.69,f-.24,3.6,.24,.14,c,d.reserve?1:.08);
        break;
      case 12:
        for(let l=0;l<8;l++){
          B(u,1.14+l*.82,f-.11,4.05,.72,.24,eisen);
          for(let n=0;n<6;n++)B(u-1.64+n*.58,1.2+l*.82,f-.27,.27,.15,.13,c,an&&Math.sin(t*3+n*l+u)>.28?1:.05);
        }
        break;
      case 13:
        M(k,'drohne',u-2.16,3.1,f-2.5,QT,.36);
        B(u,6.45,f-.74,.14,3.13,.14,grau);
        B(u,7.8,f-.35,3.6,.25,1.82,eisen);
        K(u,3.88,f-2.57,.58,.35,.25,c,an?.9:.05);
        break;
      case 14:{
        const alive=an?.75+.24*Math.cos(t*2.6):.03;
        for(let l=0;l<5;l++){
          const h=1.28+l*1.36;
          K(u,h,f-.34,3.75,.45,1.52,eisen);
          K(u,h+.22,f-.38,3.62,.21,1.51,c,alive);
        }
        K(u,4.2,f-1.14,2.4,2.4,1.84,schwarz);
        K(u+.43*Math.sin(t*.86),4.2+.22*Math.cos(t),f-1.98,.95,.95,.47,c,alive*1.6);
        break;
      }
    }
  }
}
