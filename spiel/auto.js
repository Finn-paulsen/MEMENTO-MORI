'use strict';
/* Glatte Fahrzeuge aus Blender: Lack, Scheiben, Innenraum, Dellen, abreißende Teile und die Figur am Steuer.
   Modell und Gelenke kommen aus blender/truck.py. Die Physik bleibt in js/truck.js und js/fahrwerk.js. */
const AUN=14,AUP={p:null,z:null,g:null}; // Programme für alle Wagen, der Zustand je Wagen heißt AU (js/truck.js)
// Abreißbare Teile: Gelenk, wie viel sie aushalten, halbe Größe und Mitte ihres Körpers
const AUT={1:{hp:70,h:[3.7,.2,3.2],c:[0,.1,-3.2],m:16},2:{hp:58,h:[.3,1.9,2.6],c:[.2,.3,2.6],m:14},3:{hp:58,h:[.3,1.9,2.6],c:[-.2,.3,2.6],m:14},4:{hp:55,h:[4.2,1.1,.15],c:[0,1.1,0],m:12},13:{hp:42,h:[4.8,.42,.3],c:[0,0,-.3],m:12}};
/* Maße der Karosserie für Schaden und Zeichnung. ort: Nullpunkte der Gelenke wie orig im Blender-Skript.
   haube: Tiefe und Höhe, ab der ein Stoß die Haube trifft. tuer: Tiefe von, bis, Abstand vom Rand. kab: Kabine Tiefe von, bis, Höhe */
const AUTRUCK={ort:[[5,2,12],[5,5.3,6.95],[.3,3,7.5],[9.7,3,7.5],[5,2.75,23.85],[2.9,5.2,9.35],[.95,0,4.5],[9.05,0,4.5],[.95,0,19.5],[9.05,0,19.5],[5,4.25,15.8],[2.35,5.42,8.42],[3.45,5.42,8.42],[5,1.7,.2]],teile:AUT,
  yb:5,yu:1.6,haube:[7.4,3.2],stoss:2.4,tuer:[7.2,13,1.4],klappe:[22.8,2.4],lampe:[1.4,3.5,-.2],kab:[7,14.2,5.1,8.6],bauch:3.4,scheibe:[[6.8,8.3],[6.8,13.6]],teiler:10.5,seite:[.6,6.6,9.6,12],auspuff:[.4,.9,23.3],schlag:.022,
  innen:[.55,1.9,7.2,9.45,8.5,13.9],form:[5,8,10.5,4.5],achse:[7.6,22.6],schmutz:[4.6,.4,2.4,1],kopf:1,
  sitz:{H:[2.9,3.86,11.35],g:.86,fuss:[.62,-1,-2.4],rad:.93,lehn:.17}};
function autoNeu(){const A=AU;if(!A.P){A.P=new Float32Array(56);A.Q=new Float32Array(56);A.beule=[];A.lose=[];A.zeigt=false;A.sicht=true;A.lack=null}
  A.beule.length=0;A.hp=Object.fromEntries(Object.entries(wg.T.teile||AUT).map(([k,t])=>[k,t.hp]));for(const t of A.lose)if(t&&t.rb)PW.removeRigidBody(t.rb);A.lose=[];A.glas=[0,0,0,0];A.riss=new Float32Array(12);A.lampe=[1,1];A.dreck=.12;A.T=0;A.motor=100;A.brennt=0;A.wrack=false;A.brand=0;TS.stark=1}
function autoInit(){if(typeof TRUCK_MESH==='undefined')return;
  const vs=FSH+CUBE+`layout(location=0)in vec3 v;layout(location=1)in vec3 n;layout(location=2)in float j;layout(location=3)in vec4 color;
  uniform mat4 uVP;uniform vec4 uJoint[14],uQuat[14],uBe[12];uniform vec3 uRest[14],uBd[12];uniform int uBn;
  out vec3 vP,vN,vL;out float vD;flat out vec4 vC;flat out int vJ;
  void main(){int i=int(j);vec3 p=v,k=v+uRest[i],m=n;float D=0.;
    if(uJoint[i].w<.5){gl_Position=vec4(2.,2.,2.,1.);vP=vN=vL=vec3(0);vC=color;vD=0.;vJ=i;return;}
    if(i<5||i==13)for(int b=0;b<uBn;b++){
      vec3 e=k-uBe[b].xyz;float r=1.25+uBe[b].w*1.5,q=dot(e,e)/(r*r);if(q>4.)continue;
      float h=uBe[b].w*exp(-q*1.4);p+=uBd[b]*h*(.8+.35*sin(k.x*3.1+k.z*2.3+k.y*4.7));
      m+=e/(r*r)*h*2.8*dot(uBd[b],n)+.55*h*sin(k.yzx*vec3(4.3,5.1,3.7)+float(b));D+=h;}
    vL=k;vD=D;vJ=i;vP=uJoint[i].xyz+rot(uQuat[i],p);vN=rot(uQuat[i],m);vC=color;gl_Position=uVP*vec4(vP,1.);}`;
  const fs=FSH+LIGHT+MATG+`uniform vec4 uLicht,uForm,uSchm;uniform vec3 uIn0,uIn1,uLack;uniform vec2 uLampe,uAchse;uniform float uDreck,uBrand;in vec3 vP,vN,vL;in float vD;flat in vec4 vC;flat in int vJ;out vec4 o;
  void main(){vec3 n=normalize(vN),c=vC.rgb;float t=floor(vC.a*255.+.5),em=-.12,ao=1.;
    bool innen=all(greaterThan(vL,uIn0))&&all(lessThan(vL,uIn1));if(t==19.){c=uLack;t=20.;}
    float fl=vn(vL.zy*1.7+vL.x*.9),fe=vn(vL.zy*7.+vL.xx*3.);
    if(t==20.){em=-1.05;
      // Klarlack mit leichter Orangenhaut, ausgeblichene Stellen oben, Kratzer an Dellen
      c*=.94+.12*fl;c=mix(c,c*1.18+.02,smoothstep(.55,.9,fl)*max(n.y,0.)*.6);
      float kr=smoothstep(.10,.42,vD*(.55+.9*vn(vL.zy*vec2(3.,16.)+vL.x*5.)));
      c=mix(c,vec3(.19,.185,.18),kr*.8);em=mix(em,-.45,kr);
      float ro=smoothstep(.70,.86,fe*.55+fl*.5)*smoothstep(uSchm.z,uSchm.w,vL.y);c=mix(c,vec3(.13,.045,.018),ro*.8);em=mix(em,-.05,ro);
    }else if(t==29.){em=-2.1;c*=.55;c=mix(c,vec3(.12,.05,.022),smoothstep(.74,.9,fe)*.7);}
    else if(t==27.){em=-.07;c*=.8+.35*fl;}
    else if(t==28.){float ma=sin(vL.z*1.3+vn(vL.xz*vec2(9.,.7))*7.);c*=.72+.22*ma*.5+.3*vn(vL.xz*vec2(11.,.6));em=-.06;}
    else if(t==31.){c*=.82+.3*fl;em=-.24;}
    else if(t==30.)em=-.16;
    else if(t==22.){bool dach=vL.y>uForm.y;float a=dach?1.:vL.x<uForm.x?uLampe.x:uLampe.y;c=a<.5?vec3(.05):c;em=a<.5?-.3:uLicht.x>.05?uLicht.x:-1.3;}
    else if(t==23.){em=uLicht.y>.05?uLicht.y:-.9;}
    else if(t==24.)em=vJ==10?(uLicht.z>5.?.35+3.4*smoothstep(-.05,.22,vL.x-uForm.x):-.9):uLicht.z>.05&&uLicht.z<5.?uLicht.z:-.9;
    else if(t==25.)em=uLicht.w>.05?uLicht.w:-.6;
    else if(t==26.)em=.35+1.1*uLicht.x;
    if(innen&&t!=26.){ao=.62;em*=.6;}
    if(!innen&&t!=22.&&t!=23.&&t!=26.){
      // Staub und Spritzer von unten her, hinter den Rädern stärker
      float rad=max(exp(-pow((vL.z-uAchse.x)/1.6,2.)),exp(-pow((vL.z-uAchse.y)/1.3,2.)));
      float d=uDreck*(smoothstep(uSchm.x,uSchm.y,vL.y)*(.55+.7*rad)+(vJ>5&&vJ<10?.55:0.)+.16*max(n.y,0.));d*=smoothstep(.18,.72,fl*.6+fe*.5)*1.35;
      d=clamp(d,0.,.92);c=mix(c,vec3(.15,.105,.065),d);if(em<0.)em*=1.-.85*d;
    }
    if(uBrand>0.){float a=smoothstep(.45,.75,fe*.6+fl*.5);c=mix(c,mix(vec3(.018,.017,.016),vec3(.12,.05,.022),a*.8)*(innen?.5:1.),uBrand);em=mix(em,-.05,uBrand);}
    o=vec4(shade(c,n,vP,ao,em),1.);}`;
  const gs=FSH+LIGHT+`uniform vec4 uGlas,uForm;uniform vec3 uRiss[4];in vec3 vP,vN,vL;in float vD;flat in vec4 vC;flat in int vJ;out vec4 o;
  void main(){int s=vJ==2?2:vJ==3?3:vL.z<uForm.z?0:1;float k=uGlas[s];if(k>=1.)discard;
    vec3 n=normalize(vN),v=normalize(vP-uCam);if(dot(n,v)>0.)n=-n;
    float f=.05+.95*pow(1.-max(dot(-v,n),0.),5.);vec3 c=glanz(v,n,vP,1.25);c+=uSC*pow(max(dot(reflect(v,n),uSun),0.),220.)*1.6;
    float a=.13+f*.35;c+=vec3(.012,.017,.016);
    if(k>.02){vec2 q=(s<2?vL.xy:vL.zy)-(s<2?uRiss[s].xy:uRiss[s].zy);float r=length(q),w=atan(q.y,q.x),N=9.+floor(k*9.);
      float za=w/6.2832*N+.35*sin(r*2.7+float(s));float st=abs(fract(za)-.5)*r*6.2832/N;float weit=k*7.;
      float l=smoothstep(.030,.006,st)*smoothstep(weit,weit*.5,r);
      float rk=r*1.5+.3*h3(vec3(floor(za+.5),float(s),2.));l=max(l,smoothstep(.10,.02,abs(fract(rk)-.5))*smoothstep(weit*.6,weit*.15,r)*.8);
      l=max(l,smoothstep(.16,.06,r));c+=vec3(.42,.46,.46)*l*(.25+.75*max(uSun.y,.1));a=max(a,l*.72);}
    o=vec4(tone(c)*max(a,f),a);}`;
  AUP.p=prog(vs,fs);AUP.z=prog(vs,FS_Z);AUP.g=prog(vs,gs)}
async function autoLaden(){if(!AUP.p)return;Object.assign(TRUCK,AUTRUCK);await Promise.all([[TRUCK,TRUCK_MESH],...wagenModelle()].map(([T,d])=>autoLadenT(T,d)))}
async function autoLadenT(T,d){const a=await riEntpack(d),o=d.vertices*20,I=new Uint16Array(a.buffer.slice(o)),A=[],G=[];
  // Scheiben ans Ende sortieren, sie werden getrennt gezeichnet
  for(let i=0;i<I.length;i+=3)(a[I[i]*20+19]===21?G:A).push(I[i],I[i+1],I[i+2]);const J=Uint16Array.from(A.concat(G));a.set(new Uint8Array(J.buffer),o);
  T.R=new Float32Array(42);T.ort.forEach((o,i)=>T.R.set(o,i*3));T.m=riPack(d,a);T.nk=A.length;T.ng=G.length;d.z=''}
/* Lage aller Gelenke für dieses Bild. Danach zeichnet der Truck nicht mehr als Voxelkörper */
function autoBild(){const b=wg.b,T=wg.T;AU.zeigt=false;if(!T.m||!b.rb||!b.rp)return false;if(!REP.an){AU.sicht=b.vis;b.vis=false;b.near2=false}
  if(Math.hypot(b.rp[0]-cx0,b.rp[2]-cz0)>(istTruck()?700:560))return true;AU.zeigt=true;
  const p=b.rp,q=b.rq,al=clamp((pacc+acc)/HZ,0,1),setz=(i,x,r)=>{AU.P.set(x,i*4);AU.P[i*4+3]=1;AU.Q.set(r,i*4)};
  for(let i=0;i<AUN;i++){let o=T.ort[i],r=q;const l=AU.lose[i];
    if(l){if(l.weg){AU.P[i*4+3]=0;continue}let d=0;for(let k=0;k<4;k++)d+=l.pq[k]*l.q[k];const s=d<0?-1:1;setz(i,l.p.map((v,k)=>l.pp[k]+(v-l.pp[k])*al),qnorm(l.q.map((v,k)=>l.pq[k]+(v*s-l.pq[k])*al)));continue}
    if(i>5&&i<10){const w=VC[i-6];o=[o[0],T.nabe-w.len,o[2]];r=qmul(q,qmul(qy(i<8?steer:0),qx(w.rot)))}
    else if(i===5){const a=steer*2.1;r=qmul(q,[0,.55*Math.sin(a),.835*Math.sin(a),Math.cos(a)])}
    else if(i===10)r=wg.blau?qmul(q,qy(performance.now()*.0085+wg.nr*2)):qmul(q,qx(rope&&istTruck()?rope.len*.9:0));
    else if(i===11||i===12){const f=clamp(i===11?Math.abs(vf)*.9/120:TS.n*.8,0,1.02);r=qmul(q,qz(Math.PI*(.7-1.4*(faehrt()||i===11?f:0))))}
    // Angeschlagene Haube und Türen klappern
    else if(i<4&&T.teile[i]&&AU.hp[i]<T.teile[i].hp*.5){const k=(1-AU.hp[i]/(T.teile[i].hp*.5))*(.05+.05*Math.abs(Math.sin(performance.now()*.011*(1+i*.1))*clamp(Math.abs(vf)/40,0,1)));r=qmul(q,i===1?qx(-k*2):qy(i===2?-k*2.4:k*2.4))}
    setz(i,tLoc(...o,p,q),r)}
  if(faehrt()&&!REP.an){autoFahrer(p,q,FAHRER);if(bro.ride&&!istTruck())autoFahrer(p,q,BEIFAHRER)}else if(wg.ki&&!REP.an&&Math.hypot(p[0]-cx0,p[2]-cz0)<220){autoFahrer(p,q,wg.ki.fi);if(wg.ki.bei)autoFahrer(p,q,wg.ki.bei)}if(AU.brennt)wagenFeuer(p,q);return true}
function autoDraw(w){const P=w===0?AUP.z:w===1?AUP.p:AUP.g;let an=false;
  const bl=w&&!REP.an?cam().f:null;for(const F of WAGEN){const A=F.A,T=F.T,ich=drive&&F===akt;if(!ich&&F.b!==truck&&F.b.rp&&!A.lose.some(Boolean)){const x=F.b.rp[0]-cx0,y=F.b.rp[1]-cy0,z=F.b.rp[2]-cz0;if(bl?x*bl[0]+y*bl[1]+z*bl[2]<-14:w===0&&x*x+z*z>48400)continue}if(!A.zeigt||!F.b.rb||w&&!A.sicht&&!A.lose.some(Boolean)&&!ich||w===2&&(!T.ng||A.glas.every(g=>g>=1)))continue;
    if(!an){an=true;gl.useProgram(P.p);if(w===0)gl.uniformMatrix4fv(P.u.uVP,false,LVP);else common(P);if(w===2){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.CULL_FACE);gl.depthMask(false)}}
    const u=P.u;gl.uniform4fv(u.uJoint,A.P);gl.uniform4fv(u.uQuat,A.Q);gl.uniform3fv(u.uRest,T.R);const n=A.beule.length;gl.uniform1i(u.uBn,n);
    if(n){const a=new Float32Array(48),d=new Float32Array(36);A.beule.forEach((b,i)=>{a.set(b.p,i*4);a[i*4+3]=b.t;d.set(b.d,i*3)});gl.uniform4fv(u.uBe,a);gl.uniform3fv(u.uBd,d)}
    gl.bindVertexArray(T.m.vao);if(w)gl.uniform4f(u.uForm,...T.form);
    if(w===2){gl.uniform4fv(u.uGlas,A.glas);gl.uniform3fv(u.uRiss,A.riss);gl.drawElements(gl.TRIANGLES,T.ng,gl.UNSIGNED_SHORT,T.nk*2);continue}
    if(w===1){const nacht=mood.z[1]<.12,S=F.S,br=S.gang<0?S.gas:S.brems,I=T.innen;const la=ich||F.ki;gl.uniform4f(u.uLicht,la?(nacht?2.8:1.5):0,la?(br>.1||(ich?keys.Space:F.ki.ein.hand)?2.6:nacht?.8:0):0,F.blau?10:F.ki&&F.ki.angst>0&&performance.now()%700<350?2.2:0,la&&S.gang<0?1.6:0);gl.uniform2fv(u.uLampe,A.lampe);gl.uniform1f(u.uDreck,A.dreck);
      gl.uniform3f(u.uIn0,I[0],I[1],I[2]);gl.uniform3f(u.uIn1,I[3],I[4],I[5]);gl.uniform4f(u.uSchm,...T.schmutz);gl.uniform2f(u.uAchse,...T.achse);gl.uniform1f(u.uBrand,A.brand);gl.uniform3f(u.uLack,...(A.lack||[.2,.2,.2]))}
    gl.drawElements(gl.TRIANGLES,T.nk,gl.UNSIGNED_SHORT,0)}
  if(an&&w===2){gl.enable(gl.CULL_FACE);gl.disable(gl.BLEND)}}
/* Die Hauptfigur am Steuer: vorhandenes Figurenmodell in Sitzhaltung, Hände am Lenkrad, Füße an den Pedalen */
const figurNeu=(mesh,jacket)=>({mesh,p:new Float32Array(48),q:new Float32Array(48),face:[0,0,0,0],laune:[0,0],jacket,dye:.45,breit:.89,ruest:3,g:.86}),FAHRER=figurNeu('arbeiter',[.095,.10,.075]),BEIFAHRER=figurNeu('bruder',[.12,.075,.05]);BEIFAHRER.neben=true;
function autoFahrer(p,q,Fi){const name=Fi.figur||(Fi.neben?'bruder':'arbeiter');if(!RI.m||!RI.m[name]||!RI.m[name].vao)return;const F=Fi,T=wg.T,Z=T.sitz,g=Z.g,neben=F.neben;F.g=g;F.mesh=RI.m[name];const S=TS;
  const kipp=clamp(S.quer*.0022,-.09,.09),nk=clamp(S.laengs*.0016,-.06,.06),leib=qmul(qz(kipp),qx(Z.lehn+nk)),H=neben?[2*T.mitte-Z.H[0],Z.H[1],Z.H[2]]:Z.H;
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],setz=(i,o,r,h)=>{F.p.set(tLoc(...o,p,q),i*4);F.p[i*4+3]=h;F.q.set(qmul(q,r),i*4)};
  const seg=(i,a,b,l)=>{const d=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],n=Math.hypot(...d)||1,w=1+d[1]/n,k=[d[2]/n,0,-d[0]/n,w],m=Math.hypot(...k)||1;setz(i,a,k.map(v=>v/m),n/l)};
  // Zwei Glieder zwischen a und b, der Knick zeigt nach k
  const glied=(i,a,b,l1,l2,k)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],n=Math.hypot(...d),D=Math.min(n,(l1+l2)*.995),u=d.map(v=>v/n),x=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-x*x)),t=k[0]*u[0]+k[1]*u[1]+k[2]*u[2],s=k.map((v,j)=>v-u[j]*t),m=Math.hypot(...s)||1,e=a.map((v,j)=>v+u[j]*x*n/D+s[j]/m*h);seg(i,a,e,l1/g);seg(i+1,e,b,l2/g)};
  setz(0,H,leib,g);const blick=wg.ki?0:winkelD(pl.yaw-tYaw(q)),kopf=neben?.25*Math.sin(performance.now()*.0004):FK.m>=3&&!wg.ki?0:clamp(blick*.35+S.lenk*.5,-.7,.7);setz(1,add(H,qrot(leib,0,3.13*g,-.2*g)),qmul(leib,qmul(qx(-Z.lehn),qy(kopf))),g);
  if(FK.m===4&&!neben&&!wg.ki)F.p[5]-=900; // aus den eigenen Augen: Kopf ausblenden
  const L=T.ort[5],dreh=clamp(steer*2.1*2,-1.15,1.15),r=Z.rad;
  for(const s of[-1,1]){const a=(s<0?Math.PI*.93:Math.PI*.07)+dreh,c=Math.cos(a)*r,h=Math.sin(a)*r,hand=neben?add(H,[s*.5,.55*g,-1.35*g]):[L[0]+c,L[1]+.835*h+.10,L[2]-.55*h+.12],o=s<0?2:7;
    glied(o,add(H,qrot(leib,s*1.24*F.breit*g*.92,2.52*g,.1)),hand,1.44*g*1.06,1.44*g*1.06,[s*.8,-1,.25]);
    const gas=s>0&&!neben?S.gas:0,br=s>0&&!neben?S.brems:0,fuss=add(H,[s*(Z.fuss[0]-(br>.1?.3:0)),Z.fuss[1],Z.fuss[2]-gas*.12]),hu=add(H,[s*.45*F.breit*g,-.1*g,0]);
    glied(o+2,hu,fuss,1.72*g,1.62*g,[s*.16,1,-.1]);setz(o+4,fuss,qx(.42-gas*.22),g)}
  F.p[3]=g;F.p[7]=g;RI.poses.push(F)}
/* Schaden. p und d in Truckmaßen, d zeigt nach innen, s ist die Stärke des Stoßes in Voxel/s */
function autoStoss(p,d,s,still){if(!AU.hp||s<7)return;const t=clamp((s-6)*.016,.04,.62);
  let b=AU.beule.find(o=>Math.hypot(o.p[0]-p[0],o.p[1]-p[1],o.p[2]-p[2])<1.5);
  if(b)b.t=Math.min(.85,b.t+t*.45);else{b={p:p.slice(),d:d.slice(),t};if(AU.beule.length<12)AU.beule.push(b);else{let k=0;AU.beule.forEach((o,i)=>{if(o.t<AU.beule[k].t)k=i});if(AU.beule[k].t<t)AU.beule[k]=b}}
  const T=wg.T,B=T.B,[x,y,z]=p,rand=T.tuer[2],teil=z<1.3&&y<T.stoss?13:z<T.haube[0]&&y>T.haube[1]?1:z>=T.tuer[0]&&z<T.tuer[1]&&(x<rand||x>B-rand)?(x<T.mitte?2:3):z>T.klappe[0]&&y>T.klappe[1]?4:0;
  if(teil&&!AU.lose[teil]&&T.teile[teil]){AU.hp[teil]-=s;if(teil===13&&s>26)AU.hp[1]-=s*.5;if(AU.hp[teil]<=0)autoAb(teil,d,s)}
  const[lx,ly,lz]=T.lampe;if(z<1.4&&y>ly-1.3&&s>13)for(const k of[0,1])if(Math.abs(x-(k?B-lx:lx))<1.7&&AU.lampe[k]){AU.lampe[k]=0;autoScherben([k?B-lx:lx,ly,lz],10)}
  if(s>15){if(z<T.haube[0]+1.6)autoGlas(0,s*(y>T.yb-.5?1:.41)*T.schlag,p);if(z>T.kab[1]-1.2&&y>T.yb-.5)autoGlas(1,s*.02,p);if(teil===2||teil===3)autoGlas(teil,s*.02,p)}
  if(!istTruck()&&s>16)wagenMotor((s-14)*(z<T.haube[0]?.42:.15))}
function autoGlas(i,k,p){const T=wg.T,m0=T.mitte,S=T.scheibe,D=T.seite;if(AU.glas[i]>=1)return;if(!AU.glas[i])AU.riss.set(i<2?[clamp(p[0],2,T.B-2),...S[i]]:[i===2?D[0]:T.B-D[0],D[1],clamp(p[2],D[2],D[3])],i*3);AU.glas[i]+=k;
  if(AU.glas[i]>=1)autoScherben(i<2?[m0,...S[i]]:[i===2?D[0]:T.B-D[0],D[1],(D[2]+D[3])/2],34);else ton('bruch_glas',...wg.b.p,{v:.22,r:1.8,min:.05})}
function autoScherben(o,n){const v=wg.b.v;for(let i=0;i<n;i++){const w=tLoc(o[0]+(R()-.5)*(n>20?5:1),o[1]+(R()-.5)*(n>20?2:1),o[2]+(R()-.5));debris(...w,v[0]*.8+(R()-.5)*9,3+R()*6,v[2]*.8+(R()-.5)*9,.16+R()*.2,GLASS,2+R()*2)}bruchTon(GLASS,...tLoc(...o),60)}
function autoAb(i,d,s){const T=wg.T.teile[i],b=wg.b,p=tLoc(...wg.T.ort[i]),q=b.q,v=b.rb.linvel(),k=8+Math.min(14,s*.25);
  if(i===2||i===3)AU.glas[i]=Math.max(AU.glas[i],.99);
  const raus=i===1?[0,1.6,0]:i===13?[0,.2,-1]:i===4?[0,.3,1]:[i===2?-1:1,.3,0],w=qrot(q,...raus),rb=PW.createRigidBody(RP.RigidBodyDesc.dynamic().setTranslation(p[0]+w[0]*.5,p[1]+w[1]*.5,p[2]+w[2]*.5).setRotation({x:q[0],y:q[1],z:q[2],w:q[3]}).setLinvel(v.x*.8+w[0]*k,v.y+4+w[1]*k,v.z*.8+w[2]*k).setAngvel({x:(R()-.5)*7,y:(R()-.5)*5,z:(R()-.5)*7}).setAngularDamping(.5).setCcdEnabled(true));
  PW.createCollider(RP.ColliderDesc.cuboid(...T.h).setTranslation(...T.c).setMass(T.m).setFriction(.7).setRestitution(.15).setCollisionGroups(G_DYN),rb);
  const P=[p[0]+w[0]*.5,p[1]+w[1]*.5,p[2]+w[2]*.5];AU.lose[i]={rb,p:P,pp:P.slice(),q:q.slice(),pq:q.slice(),t:0};ton('bruch_metall',...p,{v:1,ref:50});ton('schlag_metall',...p,{v:.8,r:.8,ref:50})}
/* Stoß durch andere Autos, Trümmer oder die Presse: das Tempo springt zwischen zwei Schritten, ohne dass das Fahrwerk es war */
function autoAnprall(){const v=wg.b.rb.linvel(),a=wg.v1;if(!a||AU.T>0)return;const d=[v.x-a[0],v.y-a[1]+1,v.z-a[2]],s=Math.hypot(...d);if(s<7)return;AU.T=.12;const T=wg.T,q=wg.b.q,l=qrot([-q[0],-q[1],-q[2],q[3]],d[0]/s,d[1]/s,d[2]/s);
  // Die getroffene Seite liegt der Stoßrichtung gegenüber
  const c=[T.mitte,T.bauch,T.L/2],h=[T.mitte,(T.yb-T.yu)/2,T.L/2],k=Math.min(...l.map((x,i)=>Math.abs(x)>.01?h[i]/Math.abs(x):1e9)),p=c.map((x,i)=>clamp(x-l[i]*k+(R()-.5)*(i===1?.6:2),i===1?T.yu:0,i===1?T.yb:i?T.L:T.B));autoStoss(p,l,s*1.5);if(s>9)ton('schlag_metall',...wg.b.p,{v:clamp(s*.04,.3,1),r:.8,ref:40,min:.1})}
// Läuft einmal je Physikschritt vor PW.step
function autoStep(){if(!AU.hp)return;AU.T-=HZ;const t=Math.abs(vf),b=wg.b,wach=!b.rb.isSleeping();if(!istTruck())wagenTick();
  if(wach&&TS.on&&t>6){const B=FWB[TS.r[2].m]||FWB0;AU.dreck=clamp(AU.dreck+(B[2]?HZ*(t*.00016+TS.schlupf*.012):0)-TS.nass*(B[2]?0:HZ*.01),.05,1)}
  if(wach&&wet(b.p[0],b.p[1]-3.5,b.p[2]))AU.dreck=Math.max(.05,AU.dreck-HZ*.5);
  if(faehrt()&&TS.gas>.6&&TS.n<.55&&tick%5===0&&R()<.6)puff(...tLoc(...wg.T.auspuff),b.v[0]*.4-qrot(b.q,1,0,0)[0]*4,1.5,b.v[2]*.4-qrot(b.q,1,0,0)[2]*4,.8,3,.8,[.2,.2,.21],.16);
  AU.lose.forEach((l,i)=>{if(!l||l.weg)return;l.t+=HZ;const o=l.rb.translation(),r=l.rb.rotation(),g=l.rb.linvel();l.pp=l.p;l.pq=l.q;l.p=[o.x,o.y,o.z];l.q=[r.x,r.y,r.z,r.w];
    if(!l.rb.isSleeping())around([o.x+g.x*.05,o.y+g.y*.05,o.z+g.z*.05],6,ci=>{if(!pch.has(ci))pbuild(ci)});if(o.y<-20||l.t>240&&Math.hypot(o.x-pl.x,o.z-pl.z)>120){PW.removeRigidBody(l.rb);l.rb=null;l.weg=true}})}
// Weltpunkt und Richtung in Truckmaße, dann auf die nächste Außenfläche gelegt
function autoWelt(x,y,z){const b=wg.b,q=b.q,l=qrot([-q[0],-q[1],-q[2],q[3]],x-b.p[0],y-b.p[1],z-b.p[2]);return[l[0]+b.com[0],l[1]+b.com[1],l[2]+b.com[2]]}
function autoKnall(x,y,z,r){for(const F of WAGEN.slice())if(F.b.rb&&F.A.hp&&Math.hypot(F.b.p[0]-x,F.b.p[1]-y,F.b.p[2]-z)<r*1.7+15){nimmAuto(F);knallAuto(x,y,z,r)}nimmAuto(akt)}
function knallAuto(x,y,z,r){const T=wg.T,K=T.kab,l=autoWelt(x,y,z),a=[clamp(l[0],.1,T.B-.1),clamp(l[1],T.yu,l[2]>K[0]+.5&&l[2]<K[1]-.4?K[3]:T.yb),clamp(l[2],0,T.L)],d=Math.hypot(l[0]-a[0],l[1]-a[1],l[2]-a[2]);if(d>r*1.7)return;
  const s=(1-d/(r*1.7))*72,c=[T.mitte,T.bauch,T.L/2],n=c.map((v,i)=>(v-a[i])*(i===2?.45:1)),m=Math.hypot(...n)||1,u=n.map(v=>v/m);autoStoss(a,u,s);for(let i=0;i<2;i++)autoStoss([clamp(a[0]+(R()-.5)*5,.1,T.B-.1),clamp(a[1]+(R()-.5)*2,T.yu,T.yb),clamp(a[2]+(R()-.5)*6,0,T.L)],u,s*.6);
  for(const i of[0,1,2,3])autoGlas(i,s*.022,a);if(!istTruck())wagenMotor(s*1.5);AU.T=.2;const w=qrot(wg.b.q,...u),k=s*T.masse*.16;wg.b.rb.applyImpulse({x:w[0]*k,y:Math.abs(w[1])*k*.4+k*.35,z:w[2]*k},true)}
function autoSchuss(b,x,y,z,d){const F=b.wagen;if(!F||!F.A.hp)return;nimmAuto(F);schussAuto(x,y,z,d);nimmAuto(akt)}
function schussAuto(x,y,z,d){const T=wg.T,K=T.kab,[lx,ly]=T.lampe,l=autoWelt(x,y,z),q=wg.b.q,u=qrot([-q[0],-q[1],-q[2],q[3]],...d);
  if(l[1]>K[2]&&l[2]>K[0]&&l[2]<K[1]){const i=Math.abs(l[0]-T.mitte)>T.mitte-1.3&&l[2]<T.tuer[1]?(l[0]<T.mitte?2:3):l[2]<T.teiler?0:1;if(AU.glas[i]<1){if(!AU.glas[i])AU.riss.set(l,i*3);autoGlas(i,.3,l);return}}
  if(l[2]<.8&&l[1]>ly-.8&&l[1]<ly+.9){const k=l[0]<T.mitte?0:1;if(Math.abs(l[0]-(k?T.B-lx:lx))<.9&&AU.lampe[k]){AU.lampe[k]=0;autoScherben(l,8);return}}
  if(!istTruck())wagenMotor(l[2]<T.haube[0]?7:2);const b=AU.beule.find(o=>Math.hypot(o.p[0]-l[0],o.p[1]-l[1],o.p[2]-l[2])<.9);if(b)b.t=Math.min(.5,b.t+.03);else if(AU.beule.length<12)AU.beule.push({p:l,d:u,t:.09})}
