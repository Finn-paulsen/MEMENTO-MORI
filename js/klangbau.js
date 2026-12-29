'use strict';
/* Schichten für Knalle: Peitsche, Druck, Ausklang im Freien oder im Raum, Scherben und Brocken. In Stereo und voller Rate gerechnet */
function klangbau(){const n=AC.sampleRate,Bf=(k,s,f)=>{const b=AC.createBuffer(2,n*s|0,n);for(let q=0;q<2;q++)f(b.getChannelData(q),q);let m=0;for(let q=0;q<2;q++)for(const v of b.getChannelData(q))m=Math.max(m,Math.abs(v));for(let q=0;q<2;q++){const d=b.getChannelData(q);for(let i=0;i<d.length;i++)d[i]*=.92/m}(TB[k]=TB[k]||[]).push(b)},W2_=()=>R()*2-1;
  for(let v=0;v<3;v++){
    // Peitsche: sehr kurzer, heller Anriss
    Bf('x_riss',.09,(a,q)=>{let l=0;for(let i=0;i<a.length;i++){const t=i/n,w=W2_();l+=(w-l)*.35;a[i]=(w-l*.6)*Math.exp(-t*(70+v*15))*(t<.0006?t/.0006:1)+Math.sin(t*6.283*(1500-9000*t))*.3*Math.exp(-t*90)}});
    // Druck: tiefer Ton, der abfällt, leicht übersteuert
    Bf('x_druck',.9,(a,q)=>{let p=0;for(let i=0;i<a.length;i++){const t=i/n;p+=6.283*(34+(88+v*10)*Math.exp(-t*17))/n;a[i]=Math.tanh(Math.sin(p)*2.4*Math.exp(-t*(4.4+v*.5)))*(t<.002?t/.002:1)}});
    // Ausklang im Freien: Rollen mit einzelnen Echos von Häusern und Hängen
    Bf('x_frei',3.4,(a,q)=>{const E=[];for(let i=0;i<9;i++)E.push([.06+R()*1.5,.25+R()*.7]);let l=0,m=0;for(let i=0;i<a.length;i++){const t=i/n;let e=.55*Math.exp(-t*2.1)*Math.min(1,t*16);for(const[z,k]of E)if(t>z)e+=k*Math.exp(-(t-z)*13)*Math.exp(-z*1.6);const f=.24*Math.exp(-t*1.7)+.018;l+=(W2_()-l)*f;m+=(l-m)*Math.min(1,f*2.2);a[i]=m*e/Math.sqrt(f)}});
    // Ausklang im Raum: dicht, kurz, metallisch-steinern
    Bf('x_raum',1.1,(a,q)=>{let l=0;const Z=[];for(let i=0;i<14;i++)Z.push([.004+R()*.06,.3+R()*.6]);for(let i=0;i<a.length;i++){const t=i/n;let e=.7*Math.exp(-t*6.5);for(const[z,k]of Z)if(t>z)e+=k*Math.exp(-(t-z)*60);l+=(W2_()-l)*(.5*Math.exp(-t*4)+.06);a[i]=l*e}});
    // Brocken prasseln nach
    Bf('x_brocken',2.8,(a,q)=>{for(let k=0;k<95;k++){const z=.12+Math.pow(R(),.75)*2.4,s=z*n|0,f=180+Math.pow(R(),2)*2400,g=(.15+R()*.85)*Math.exp(-z*1.05)*(R()<.5?1:.35),d=60+f*.09;let p=0;for(let i=0;i<n*.07&&s+i<a.length;i++){const t=i/n;p+=6.283*f/n;a[s+i]+=(Math.sin(p)*.5+W2_()*.6)*g*Math.exp(-t*d)}}});
    // Scherben klirren einzeln auf den Boden
    Bf('x_scherben',1.5,(a,q)=>{for(let k=0;k<64;k++){const z=k<18?R()*.05:.05+Math.pow(R(),1.3)*1.25,s=z*n|0,f=2300+R()*7800,g=(.2+R()*.8)*Math.exp(-z*1.7),d=26+R()*80,f2=f*(1.47+R()*.3);for(let i=0;i<n*.16&&s+i<a.length;i++){const t=i/n;a[s+i]+=(Math.sin(6.283*f*t)+.55*Math.sin(6.283*f2*t)+(t<.002?W2_()*2:0))*g*Math.exp(-t*d)}}})}
  // Zu welchem Klang welche Schichten gehören: Name, Lautstärke, Tonhöhe, Bezugsweite
  const f=(raumig,frei,k)=>()=>raum>.1?['x_raum',raumig,1,k]:['x_frei',frei,1,k*2.2];
  // Verschluss mit Rücklauf und zwei Resonanzen des Stahlbodens
  for(let v=0;v<3;v++)for(const [name,impulse] of [
    ['x_schloss',[[.018,1,1320],[.083,.6,790],[.106,.38,1880]]],
    ['x_gitter',[[0,1,173],[.026,.35,431]]]
  ])Bf(name,.42,(d,q)=>{
    for(const [at,g,hz] of impulse){
      const start=Math.floor(n*at),f=6.283185*hz*(1+.033*v+.005*q);
      for(let i=start;i<d.length;i++){
        const t=(i-start)/n;
        d[i]+=g*Math.min(1,t*1800)*(W2_()*Math.exp(-180*t)+
          (.45*Math.sin(f*t)+.21*Math.sin(f*2.71*t))*Math.exp(-(hz>700?80:22)*t));
      }
    }
  });
  pisKlang(Bf,n);
  Object.assign(SCHICHT,{schritt_metall:[['x_gitter',.28,1,13]],schlag_metall:[['x_gitter',.34,.73,22]],explosion:[['x_riss',.8,.7,60],['x_druck',1,.72,110],['x_brocken',.5,.9,60],f(.8,.85,110)],explosion_fern:[['x_frei',.6,.7,200]],gewehr:[['x_schloss',.36,1,16],['x_riss',.75,1,45],['x_druck',.55,1.25,40],f(.6,.55,80)],schrot:[['x_schloss',.45,.72,18],['x_riss',.6,.8,45],['x_druck',.8,1,50],f(.75,.6,90)],bruch_glas:[['x_scherben',.75,1,34]],einsturz:[['x_druck',.8,.55,150],['x_brocken',.8,.7,110],['x_frei',.55,.6,150]],bruch_stein:[['x_brocken',.28,1.1,32]],schlag_stein:[['x_druck',.16,1.9,20]]})}
const SCHICHT={};
function schichten(n,x,y,z,o){const L=SCHICHT[n];if(!L||o.roh)return;const g=o.v??1;if(g<.12)return;for(let s of L){if(typeof s==='function')s=s();const[k,v,r,ref]=s;ton(k,x,y,z,{v:v*g*(k==='x_druck'?Math.min(1,g+.2):1),r:r*(o.r?Math.sqrt(o.r):1),ref:Math.max(ref,(o.ref||30)*.8),roh:true,id:n,min:k==='x_riss'||k==='x_druck'?.05:.14,str:.1})}
  // Umgebung und Musik treten nach einem großen Knall kurz zurück
  if((n==='explosion'||n==='einsturz')&&g>.4&&AC){const t=AC.currentTime,d=x===undefined?0:Math.hypot(x-cx0,y-cy0,z-cz0);if(d<140)for(const[b,q]of[[TA,VOL.um],[TU,VOL.mu]]){b.gain.cancelScheduledValues(t);b.gain.setTargetAtTime(q*.3,t,.03);b.gain.setTargetAtTime(q,t+.7,.9)}}}
