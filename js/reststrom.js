'use strict';
// Reststrom · 16 Takte, 120 BPM. Gemeinsames Raster auch für den Schleichpuls.
function reststrom(ctx){
  const hz=22048, len=32*hz, tau=2*Math.PI, sin=Math.sin, exp=Math.exp;
  let seed=73;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1);
  const gong=ctx.createBuffer(1,hz*2,hz),g=gong.getChannelData(0);
  for(let i=0;i<g.length;i++){
    const t=i/hz,p=t*tau*164.814;
    g[i]=Math.min(1,t*55,(2-t)*9)*exp(-2.2*t)*(.72*sin(p+exp(-5*t)*3*sin(p*2.7))+.22*sin(p*1.501));
  }
  TB.west_score=[gong];
  function spur(key,stereo=false){
    const b=ctx.createBuffer(stereo?2:1,len,hz);
    TB[key]=[b];
    const l=b.getChannelData(0),r=stereo?b.getChannelData(1):null;
    return (step,dur,vol,fn,pan=0)=>{
      const start=Math.round(step*hz/8),end=Math.floor(dur*hz);
      for(let i=0;i<end;i++){
        const j=(start+i)%len;
        const v=vol*fn(i/hz)*Math.min(1,i/32,(end-i)/256);
        l[j]+=v*(1-pan);
        if(r)r[j]+=v*(1+pan);
      }
    };
  }
  const luft=spur('m_ruhig',true),stahl=spur('m_flaeche',true),
    bass=spur('m_bass'),beat=spur('m_schlag'),ruf=spur('m_melodie',true),puls=spur('m_jaga');
  const freq=n=>tau*41.20344*2**(n/12);
  for(let bar=0;bar<16;bar++){
    const s=bar*16,root=[0,0,8,5,0,3,8,7][bar>>1],w=freq(root);
    for(const side of [-1,1]){
      const f=w*(2+side*.006);
      luft(s,3.8,.063,t=>sin(.82673*t)**2*(sin(f*t+.6*sin(3*t))+ .48*sin(f*1.5*t)),side*.68);
      stahl(s,2.6,.062,t=>Math.min(1,t*3,(2.6-t)*2)*Math.tanh(2*sin(f*t+1.6*sin(f*1.501*t))+sin(f*1.003*t)),side*.6);
    }
    // Glocken aus dem Schacht, mit seitlich versetzten Reflexionen
    if(bar%4!==2)for(const [at,n] of [[2,24],[9,31],[12,bar%4===3?25:27]]){
      const f=freq(root+n);
      for(let e=0;e<4;e++){
        const bell=t=>exp(-3*t)*sin(f*t+2.7*exp(-7*t)*sin(2.013*f*t));
        ruf(s+at+3*e,1.7,.19*.43**e,bell,e%2?.54:-.32);
        if(at===9||bar%4===3)luft(s+at+3*e,2,.084*.53**e,bell,e%2?-.58:.36);
      }
    }
    for(const k of [0,6,10]){
      puls(s+k,.43,.15,t=>exp(-9*t)*sin(2*w*t+2*sin(17*t)));
    }
    for(const k of (bar%4===3?[0,3,6,8,11,12,14,15]:[0,3,5,6,9,10,14])){
      const f=w*(k===14?1.5:k===5?2:1);
      bass(s+k,k===0?.34:.124,.24,t=>exp(-4*t)*(.55*sin(f*t)+.45*Math.tanh(3*sin(f*t+1.3*exp(-13*t)*sin(2*f*t)))));
    }
    for(const k of (bar%2?[0,3,8,10,15]:[0,6,8,11]))
      beat(s+k,.4,.58,t=>exp(-11*t)*sin(295*t+18*(1-exp(-58*t))));
    for(const k of [4,12]){
      beat(s+k,.32,.32,t=>exp(-15*t)*(.72*noise()+sin(1140*t+4*sin(92*t))*exp(-12*t)));
      beat(s+k+.14,.22,.14,t=>noise()*exp(-22*t));
    }
    let prev=0;
    for(let k=0;k<16;k+=bar%4===3&&k>=12?1:2)
      beat(s+k+.035,k===14?.19:.06,k%4?.086:.037,t=>{
        const a=noise(),out=a-prev;prev=a;return out*exp(-(k===14?18:70)*t);
      });
  }
}

// Neun Szenen. Jede benutzt eine eigene Folge von Intervallen und Pausen.
// Der Hall läuft über den Szenenwechsel hinaus, alle Einsätze folgen dem Grundtempo.
const WEST_PARTITUR=[
 ['CRYO-07',[-12,null,0,null,null,null,-5,null],.09],
 ['Restwärme',[0,null,7,10,null,null,3,null],.12],
 ['Sie sieht dich',[12,13,null,12,null,1,null,0],.09],
 ['Kalte Synapsen',[19,null,15,null,13,12,null,null],.12],
 ['Protokoll 07',[0,0,1,null,0,0,6,1],.17],
 ['Maschinenblut',[-12,0,-12,7,-12,3,1,0],.24],
 ['Erinnerungsfehler',[24,null,19,15,null,13,12,null],.1],
 ['Bitte bleib',[7,null,3,null,0,null,null,-5],.15],
 ['Zum ersten Mal Himmel',[12,16,19,null,26,null,23,19],.13]
];
function westMusik(t,m){
  if(mission!==0&&!WEST07.himmel||!TB.west_score)return;
  const d=HABE.tief;
  if(HABE.wach&&(!WEST07.himmel||t>WEST07.himmel))return;
  const i=HABE.wach?8:KRYO.in?0:BW.d?.m==='jagt'||m>.65?5:BW.alarm||WEST07.alarm>0?4:
    WEST07.ort===3?(d?.band?7:6):WEST07.ort===1?3:WEST07.spur?2:1;
  const [,notes,v]=WEST_PARTITUR[i],step=Math.floor((t-WEST07.start)*4);
  if(step<0||WEST07.beat===step)return;
  WEST07.beat=step;
  if(i<4||i>5){if(step%4)return}
  const n=notes[(step>>(i===4||i===5?0:2))%8];
  if(n===null)return;
  const root=[0,0,8,5,0,3,8,7][Math.floor(step/16)%8];
  const s=AC.createBufferSource(),g=AC.createGain(),p=AC.createStereoPanner();
  s.buffer=TB.west_score[0];s.playbackRate.value=2**((root+n)/12);
  g.gain.value=v*MUR.m_melodie;p.pan.value=.36*Math.sin(step*.47);
  s.connect(p).connect(g).connect(WEST07.musicBus);
  s.start(t);
}
