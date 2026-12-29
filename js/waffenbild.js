'use strict';
/* Waffen, Handschuhe und Ärmel aus Blender (blender/waffen.py). Bewegung und Lage kommen weiter aus js/waffen.js.
   Fehlen die Modelle oder ist WB.ok aus, zeichnet js/waffen.js die alten Würfelteile */
const WB={ok:false,p:null,w:{},h:{},n:0};
// Hände je Waffe: Haltung, Lage und wenn nötig Drehung um z. li fehlt: einhändig
const WBH=[
  {re:['faust',[0,-7,0]],li:['faustL',[0,12.5,0]]},{re:['abzug',[0,-1.5,4.0]],li:['stuetz',[0,-1.5,-22]]},{re:['abzug',[0,-2.6,1.5]],li:['stuetz',[0,-4.3,-24]]},{re:['abzug',[0,-1.5,2.4]],li:['faustL',[-.9,-2.7,1.2]]},{re:['abzug',[0,-2.2,6.0]],li:['stuetz',[0,-3.1,-25]]},
  {re:['faust',[-3.2,11,0],Math.PI/2]},{re:['abzug',[0,-3,3.1]],li:['stuetz',[0,-5.3,-22]]},{re:['stuetzR',[3.4,-3.3,1]],li:['stuetz',[-3.4,-3.3,1]]},{},{re:['abzug',[0,-2.2,1.9]],li:['stuetz',[0,-1.2,-18]]},
  {re:['abzug',[0,-2.7,1.9]],li:['stuetz',[0,-3.5,-17]]},{re:['stuetzR',[0,-4.4,1]]},{re:['abzug',[0,-3.4,1.9]],li:['stuetz',[0,-3.6,-26]]},{re:['abzug',[0,-4.4,1.7]],li:['stuetz',[0,-4.6,-6.5]]},{re:['stuetzR',[3.6,-4.5,.6]],li:['stuetz',[-3.6,-4.5,.6]]},
  {re:['abzug',[0,-7.4,1.3]],li:['stuetz',[0,-5,-21]]},{re:['abzug',[0,-4,3.3]],li:['stuetz',[0,-4.8,-14]]},{re:['abzug',[0,-1.9,1.9]],li:['stuetz',[0,-3.6,-19]]},{re:['abzug',[0,-3.2,1.9]],li:['stuetz',[0,-3.4,-21]]},{re:['abzug',[0,-1.9,1.9]],li:['stuetz',[0,-3,-20]]}];
// Handgelenk je Haltung und Richtung des Unterarms
const WBG={abzug:[2,-3.5,6.6],faust:[2,-3.5,6.6],faustL:[-2,-3.5,6.6],stuetz:[-2.75,-3.5,5.6],stuetzR:[2.75,-3.5,5.6]};
async function wbLaden(){if(typeof WAFFEN1_MESH==='undefined'||typeof WAFFEN2_MESH==='undefined'||typeof WAFFEN3_MESH==='undefined')return;
  await Promise.all([[WAFFEN1_MESH,WAFFEN1_TEILE,WAFFEN1_AO],[WAFFEN2_MESH,WAFFEN2_TEILE,WAFFEN2_AO],[WAFFEN3_MESH,WAFFEN3_TEILE,WAFFEN3_AO],...(typeof WAFFEN4_MESH==='undefined'?[]:[[WAFFEN4_MESH,WAFFEN4_TEILE,WAFFEN4_AO]])].map(async([M,T,S])=>{
    const a=await riEntpack(M),roh=atob(S),c=new Uint8Array(roh.length);for(let i=0;i<c.length;i++)c[i]=roh.charCodeAt(i);
    const s=new Uint8Array(await new Response(new Blob([c]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()),I=new Uint16Array(a.buffer.slice(M.vertices*20)),L=T.map(t=>({w:t[0],an:t[1],d:t[2],a:-1,n:0}));
    for(let i=0;i<I.length;i++){const l=L[a[I[i]*20+15]];if(l.a<0)l.a=i;l.n++}
    // Das Gelenk wird nach dem Aufteilen nicht mehr gebraucht, dort steht jetzt der Schatten in den Fugen
    for(let i=0;i<M.vertices;i++)a[i*20+15]=s[i];const m=riPack(M,a);M.z='';WB.n+=M.count/3;
    for(const l of L){if(l.a<0)continue;l.vao=m.vao;l.neu=T.some(t=>t[1]==='patrone');if(l.w<0)WB.h[l.an]=l;else(WB.w[l.w]=WB.w[l.w]||[]).push(l)}}));
  // Die ausgearbeitete Pistole ersetzt die einfache
  if(WB.w[3].some(l=>l.neu))WB.w[3]=WB.w[3].filter(l=>l.neu);
  const vs=FSH+CUBE+`layout(location=0)in vec3 v;layout(location=1)in vec3 n;layout(location=2)in float a;layout(location=3)in vec4 c;uniform mat4 uVP;uniform vec3 uP;uniform vec4 uQ;uniform float uSk;out vec3 vP,vN,vL,vM;out float vA;flat out vec4 vC;
  void main(){vL=v;vM=n;vA=a/255.;vP=uP+rot(uQ,v*uSk);vN=rot(uQ,n);vC=c;gl_Position=uVP*vec4(vP,1.);}`;
  const fs=FSH+LIGHT+`uniform float uZeit;in vec3 vP,vN,vL,vM;in float vA;flat in vec4 vC;out vec4 o;
  // Maserung: gestreckte Jahresringe mit feinen Poren
  vec3 holz(vec3 c,vec3 l,out float g){float r=length(l.xy*vec2(1.,.7)+vec2(2.2,-3.1)+.35*vec2(vn(l.zz*.11+3.),vn(l.zy*.13)));float s=sin(r*6.+vn(l.zx*vec2(.16,.5))*5.)*.5+.5,p=vn(vec2(l.z*.7,atan(l.y,l.x)*22.));g=.55+.45*p;return c*(.62+.55*s*s+.22*(p-.5));}
  void main(){vec3 n=normalize(vN),m=normalize(vM),c=vC.rgb,l=vL;float t=floor(vC.a*255.+.5),em=-.3;
    // Krümmung: an Fasen dreht sich die Normale schnell, dort ist die Oberfläche abgegriffen
    float k=length(fwidth(vM))/max(length(fwidth(vL)),1e-4),fl=vn(l.zy*.55+l.xx*.4),fe=vn(l.zy*3.1+l.xx*2.3),fein=vn(l.zy*13.+l.xx*9.);
    float kante=smoothstep(1.3,3.6,k)*smoothstep(.25,.75,fl*.6+fe*.55),ao=mix(.18,1.,vA*vA*.35+vA*.65),schmutz=smoothstep(.82,.35,vA)*(.5+.5*fe);
    vec3 q=vec3(0.);
    if(t==40.){em=-1.2*(.88+.2*fe);c*=.93+.12*fl;c=mix(c,vec3(.36,.37,.38),kante*.8);em=mix(em,-1.7,kante);float strich=vn(vec2(l.z*.48+l.x*.13,l.y*46.+l.x*32.));
      float ab=smoothstep(.72,.93,strich)*smoothstep(.42,.79,fe);
      c=mix(c,vec3(.46,.43,.38),ab*.37);q=vec3(fein-.5,strich-.5,fe-.5)*.061;}
    else if(t==41.){em=-2.1*(.75+.35*fein);c*=.50+.16*fl;}
    else if(t==42.){float g;c=holz(c,l,g);c*=mix(vec3(.86,.64,.49),vec3(1.13,.97,.77),g)+kante*.13;em=-.62*g;q.y=(g-.75)*.12;}
    else if(t==43.){em=-.55*(.8+.4*fl);c*=.86+.22*fl;float ab=kante*step(.25,fl)+smoothstep(.86,.90,fe*.55+fl*.5)*.45;ab=clamp(ab,0.,1.);c=mix(c,vec3(.23,.235,.24),ab);em=mix(em,-1.3,ab);}
    else if(t==44.){em=-.16;c*=.85+.25*fein;q=vec3(fein-.5,vn(l.yz*15.)-.5,0.)*.16;}
    else if(t==45.){float na=vn(l.xy*5.+l.zz*4.)*.6+vn(l.yz*11.+l.xx*7.)*.4;c*=.68+.5*na;c=mix(c,c*1.5+.012,kante*.5+.25*smoothstep(.6,.8,fl));em=-.20-.12*na;q=vec3(na-.5,vn(l.zx*9.)-.5,vn(l.xy*9.)-.5)*.34;}
    else if(t==46.){float w=sin((l.z+l.x*.5+l.y*.5)*11.)*sin((l.z-l.x*.6-l.y*.4)*11.);c*=.80+.13*w+.22*(fl-.5)+.12*fein;em=0.;q=vec3(0.,w,w)*.08;}
    else if(t==47.){float p=.78+.22*sin(uZeit*7.+l.z*.6);o=vec4(shade(c,n,vP,1.,1.9*p),1.);return;}
    else if(t==48.){em=-1.6*(.7+.5*fl);c*=.72+.2*fl;c=mix(c,vec3(.10,.075,.035),schmutz*.7);c=mix(c,vec3(.62,.47,.24),kante*.5);}
    else if(t==49.){float r=smoothstep(.3,.75,fl*.55+fe*.5);c=mix(vec3(.15,.145,.14),vec3(.20,.075,.026)*(.7+.7*fein),r);em=mix(-.9,-.05,r);q=vec3(fein-.5,fe-.5,0.)*.3*r;}
    else if(t==54.){em=-1.0*(.9+.15*fein);c*=.92+.14*fl;float ab=kante*(.35+.65*step(.42,fe));c=mix(c,vec3(.17,.175,.18),ab*.55);em=mix(em,-1.35,ab*.6);q=vec3(fein-.5,vn(vec2(l.z*.6,l.y*30.+l.x*24.))-.5,0.)*.035;}
    else if(t==55.){em=-.24;c*=.85+.25*fein;c=mix(c,c*1.9,kante*.5);q=vec3(fein-.5,vn(l.yz*17.+l.xx*9.)-.5,vn(l.zy*21.)-.5)*.22;}
    else if(t==50.)em=-2.4;
    else if(t==51.){c*=.74+.3*fl+.18*fein;em=-.05;q=vec3(fein-.5,fe-.5,fl-.5)*.25;}
    else if(t==52.){o=vec4(shade(c*.4,n,vP,.05,0.),1.);return;}
    else if(t==53.){
      // Fischhaut am Griff: kleine Pyramiden
      vec2 u=abs(m.x)>.6?vec2(l.z+l.y,l.z-l.y)*1.9:vec2(l.x+l.y,l.x-l.y)*1.9,f=fract(u)-.5;float d=max(abs(f.x),abs(f.y));c*=.55+.7*smoothstep(.5,.2,d);em=-.22;q=vec3(0.,f.x-f.y,f.x+f.y)*.55;}
    c=mix(c,c*vec3(.45,.41,.36),schmutz*.55);em*=mix(1.,.45,schmutz);
    // Körnung kippt die Fläche ein wenig, im Raum der Waffe gerechnet und mit derselben Drehung mitgenommen
    if(dot(q,q)>0.){vec3 a=normalize(cross(n,abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0))),b=cross(n,a);n=normalize(n+a*q.y+b*q.z+a*q.x*.5);}
    vec3 v=normalize(vP-uCam);vec3 r=shade(c,n,vP,ao,em);
    // Stoff und Leder fangen an den Rändern etwas Himmel
    if(t==46.||t==45.)r+=tone(sky(vec3(0.,.6,0.))*c)*pow(1.-max(dot(-v,n),0.),3.)*.35*ao;
    o=vec4(r,1.);}`;
  WB.p=prog(vs,fs);WB.ok=!!(WB.h.abzug&&WB.w[1])}
const wbS=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* w Waffe, q Lage, P Ort der Waffe, v Bewegungszustand aus waffen.js, rl Dauer des Nachladens */
function wbDraw(w,q,P,v,rl,base){const p=WB.p,u=p.u,L=WB.w[w];if(!L)return;const t=performance.now()*.001,k=lade>0?clamp(1-lade/rl,0,1):-1,mitMag=L.some(l=>l.an==='mag');
  gl.useProgram(p.p);common(p);gl.uniform1f(u.uSk,WE);gl.uniform1f(u.uZeit,t);gl.depthRange(0,.05);
  const mal=(l,o,rq,d)=>{if(!l)return;let x=o;if(d&&rq){const r=qrot(rq,d[0],d[1],d[2]);x=[o[0]+d[0]-r[0],o[1]+d[1]-r[1],o[2]+d[2]-r[2]]}const r=qrot(q,x[0]*WE,x[1]*WE,x[2]*WE);gl.uniform3f(u.uP,P[0]+r[0],P[1]+r[1],P[2]+r[2]);gl.uniform4fv(u.uQ,rq?qmul(q,rq):q);gl.bindVertexArray(l.vao);gl.drawElements(gl.TRIANGLES,l.n,gl.UNSIGNED_SHORT,l.a*2)};
  // Nachladen mit Magazin: greifen, herausziehen, neues einschieben, durchladen
  let mag=0,zug=0;if(k>=0&&mitMag){mag=-34*(k<.5?wbS(.16,.42,k):1-wbS(.5,.72,k));zug=wbS(.78,.86,k)*(1-wbS(.9,.97,k))}
  const PB=w===3&&L[0].neu?pisBild():null;
  const pose=griffPose(base),sprung=!!pose||(FALL.frei||FALL.an)&&!mouse&&!zoom&&lade<=0&&pl.cool<=0;
  if(sprung){q=base;P=[pl.x,pl.eye,pl.z]}
  if(!sprung)for(const l of L){let o=[0,0,0],r=null;
    if(PB){const g=PB.T[l.an];if(!g)continue;o=g[0];r=g[1]||null}
    else if(l.an==='schlitten')o[2]=w===10?(seilA?6:0)+v.sl*7:Math.max(v.sl,zug,w===3&&mg[w]===0&&(k<0||k<.86)?1:0)*(w===3?4.5:7);
    else if(l.an==='mag'){if(k>=0){o[1]=mag;o[2]=-mag*.12;o[0]=mag*.13;r=qz(mag*.006)}}
    else if(l.an==='pumpe')o[2]=Math.sin(Math.min(1,v.pu)*3.14)*9;
    else if(l.an==='trommel')r=qz(t*(w===12||w===13||w===16&&keys.KeyT?6:0)+(v.tr=(v.tr||0)+v.sl*(v.dt||.016)*9)+(k>=0?k*k*9:0));
    else if(l.an==='flamme'){if(!(mouse&&sprit>0)&&t%.2<.1)continue}else if(l.an==='blink'){if(t%1<.35&&w!==8)continue}else if(l.an==='kopf'&&(mg[17]<=0||k>=0&&k<.6))continue;
    mal(l,o,r,l.d)}
  const sprungHand=seite=>{
    const f=FALL.an?FALL.auf||0:0,zug=(FALL.neigung||0)*seite;
    const x=seite*(1.46-.31*f),y=-.91+.58*f-.86*zug*f+.063*Math.sin(t*5+seite);
    return [seite===1?'faust':'faustL',[x/WE,y/WE,-1.62/WE],seite*(.62-.5*f)]
  };
  const H=pose||(sprung?{re:sprungHand(1),li:sprungHand(-1)}:WBH[w]||{}),hand=(h,li)=>{if(!h)return;let o=h[1].slice(),typ=h[0],rz=h[2]?qz(h[2]):null;
    if(li&&PB&&!sprung){o=PB.li;rz=PB.rz?qz(PB.rz):null}
    else if(li&&!sprung){if(w===4||w===15)o[2]+=Math.sin(Math.min(1,v.pu)*3.14)*9;
      if(k>=0){if(mitMag){const g=wbS(0,.14,k)*(1-wbS(.74,.8,k)),z=w===3?[-.4,-10.2,3.6]:[-.2,-8.6,-5.4];o=o.map((a,i)=>a+(z[i]-a)*g);o[1]+=mag;o[2]-=mag*.12;o[0]+=mag*.13;}else{const s=Math.sin(k*3.14);o[1]-=s*13;o[2]+=s*11;o[0]+=Math.sin(k*18)*s*1.2}}}
    
    mal(WB.h[typ],o,rz);const g=WBG[typ],r=rz?qrot(rz,g[0],g[1],g[2]):g,s=typ==='faustL'||typ==='stuetz'?-1:1;
    // Der Unterarm läuft vom Handgelenk zum Ellbogen, der an der Kamera hängt. So knickt das Gelenk, nicht der Arm
    const a=qrot(q,(o[0]+r[0])*WE,(o[1]+r[1])*WE,(o[2]+r[2])*WE),A=[P[0]+a[0],P[1]+a[1],P[2]+a[2]],e=qrot(base,...(s<0?[-.95,-1.75,.35]:w===5?[2.1,-1.0,.5]:[1.05,-1.8,.45])),E=[pl.x+e[0]-A[0],pl.eye+e[1]-A[1],pl.z+e[2]-A[2]],n=Math.hypot(...E)||1,l=WB.h[s<0?'armL':'arm'];
    const x=E[0]/n,y=E[1]/n,z=E[2]/n,rq=qmul(qy(Math.atan2(x,z)),qx(-Math.asin(clamp(y,-1,1))));gl.uniform3f(u.uP,...A);gl.uniform4fv(u.uQ,rq);gl.bindVertexArray(l.vao);gl.drawElements(gl.TRIANGLES,l.n,gl.UNSIGNED_SHORT,l.a*2)};
  hand(H.re,false);hand(H.li,true);gl.depthRange(0,1)}
