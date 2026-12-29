'use strict';
function draw(){weitStep();if(GF.an){szene(1);szene(2)}else{if(KR.m||!krB){KR.m=0;krSende()}szene(0)}}
// kr: 0 alles, 1 die Welt aus dem fliegenden Flugzeug gesehen, 2 das Flugzeug davor (siehe js/grossflug.js)
function szene(kr){
  if(kr<2)resize();const c=TITEL.an?TITEL.k:cam();[cx0,cy0,cz0]=TITEL.an?TITEL.pos:camPos(clamp((pacc+acc)/HZ,0,1));if(kr){krAn(kr);krKamera(kr,c)}
  const fov=FOTO.an?FOTO.fov:1.28-VW.ziel*.75+fahrFov(),t=1/Math.tan(fov/2),asp=W2/H2,n=.25,fa=1500,A=(fa+n)/(n-fa),B=2*fa*n/(n-fa),{f,r,u}=c;
  const tx=-(r[0]*cx0+r[1]*cy0+r[2]*cz0),ty=-(u[0]*cx0+u[1]*cy0+u[2]*cz0),tz=f[0]*cx0+f[1]*cy0+f[2]*cz0;
  for(let i=0;i<3;i++){VP[i*4]=r[i]*t/asp;VP[i*4+1]=u[i]*t;VP[i*4+2]=-f[i]*A;VP[i*4+3]=f[i]}VP[12]=tx*t/asp;VP[13]=ty*t;VP[14]=tz*A+B;VP[15]=-tz;
  for(let i=0;i<3;i++){VM[i*4]=r[i];VM[i*4+1]=u[i];VM[i*4+2]=-f[i]}VM[12]=tx;VM[13]=ty;VM[14]=tz;VM[15]=1;PM[0]=t/asp;PM[5]=t;PM[10]=A;PM[11]=-1;PM[14]=B;
  for(let i=0;i<6;i++){const a=i>>1,s=i&1?-1:1;for(let k=0;k<4;k++)planes[i*4+k]=VP[k*4+3]+s*VP[k*4+a]}
  // Schattenkamera, auf Texel eingerastet
  const SR=300,SZ=420,fx=cx0+f[0]*170,fy=30,fz=cz0+f[2]*170,tex=2*SR/SM;let a=Math.round((lx[0]*fx+lx[1]*fy+lx[2]*fz)/tex)*tex,b=Math.round((ly[0]*fx+ly[1]*fy+ly[2]*fz)/tex)*tex,g=sun[0]*fx+sun[1]*fy+sun[2]*fz;
  for(let i=0;i<3;i++){LVP[i*4]=lx[i]/SR;LVP[i*4+1]=ly[i]/SR;LVP[i*4+2]=-sun[i]/SZ}LVP[12]=-a/SR;LVP[13]=-b/SR;LVP[14]=g/SZ;LVP[15]=1;
  plA.fill(0);pcA.fill(0);if(drive&&mood.z[1]<.12&&lights.length<4){const w=tLoc(wg.T.mitte,5,-26);plA.set([w[0],w[1]+2,w[2],62],12);pcA.set([2.2,1.9,1.4],9)}{let q=lights.length;const mx=drive&&mood.z[1]<.12?3:4;for(const l of werkLicht())if(q<mx){plA.set(l.slice(0,4),q*4);pcA.set(l.slice(4),q*3);q++}for(const l of feuLi)if(q<mx){const f=(1.1+Math.sin(performance.now()*.013+l.x)*.22)*Math.min(1.4,.6+l.n*.02);plA.set([l.x,l.y,l.z,58],q*4);pcA.set([1.5*f,.68*f,.2*f],q*3);q++}nassLampen(kr?8:nhLampen(Math.max(q,mx)),kr)}lights.forEach((l,i)=>{plA[i*4]=l.x;plA[i*4+1]=l.y;plA[i*4+2]=l.z;plA[i*4+3]=l.r;const k=l.life/l.max;for(let q=0;q<3;q++)pcA[i*3+q]=l.c[q]*k});
  const al=clamp((pacc+acc)/HZ,0,1),mix3=(a,b)=>[a[0]+(b[0]-a[0])*al,a[1]+(b[1]-a[1])*al,a[2]+(b[2]-a[2])*al],mixq=(a,b)=>{const s=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-1:1,q=[0,1,2,3].map(i=>a[i]+(b[i]*s-a[i])*al),l=1/Math.hypot(...q);return q.map(v=>v*l)};
  const zeig=REP.an?repListe():bodies;if(!REP.an)for(const b of bodies){if(b.pp===b.p){b.rp=b.p;b.rq=b.q}else{b.rp=mix3(b.pp,b.p);b.rq=mixq(b.pq,b.q)}b.vis=true;for(let i=0;i<6;i++)if(planes[i*4]*b.p[0]+planes[i*4+1]*b.p[1]+planes[i*4+2]*b.p[2]+planes[i*4+3]<-b.rad*1.05*Math.hypot(planes[i*4],planes[i*4+1],planes[i*4+2])){b.vis=false;break}b.near2=Math.hypot(b.p[0]-(kr?cx0:pl.x),b.p[2]-(kr?cz0:pl.z))<420}
  // Würfel sammeln: Trümmer, Gegner, Projektile, Missionsziel
  cuN=0;for(const o of deb){const k=Math.sin(o.a/2),s=o.s*Math.min(1,o.life);cube(o.x,o.y,o.z,s*(o.form===1?1.54:1.04),s*(o.form===2?.091:o.form===1?.24:.57),s*(o.form===1?.32:.83),[o.ax*k,o.ay*k,o.az*k,Math.cos(o.a/2)],o.c,o.e)}
  if(bro.ride&&wg.b.rp){const T=wg.T,b=wg.b,w=istTruck()?tLoc(5,3.05,18.5,b.rp,b.rq):tLoc(2*T.mitte-T.sitz.H[0],T.sitz.H[1]-1.5,T.sitz.H[2],b.rp,b.rq);bro.x=w[0];bro.y=w[1];bro.z=w[2];bro.yaw=tYaw(b.rq);bro.walk=0}
  kuN=0;wachBild();revBild();edenBild();vsBild();hautBild();RI.poses.length=0;schlossBild();kryoBild();nhBild();orteBild();spBild();fdBild();drawTruck();drawMill();
  for(const e of[...foes,bro]){if(e.hp<=0||e.art==='drohne'||!e.act&&e.bro||e.bro&&e.ride&&!istTruck())continue;const X=e.x-cx0,Z=e.z-cz0,D=X*X+Z*Z;if(D>620*620||D>900&&planes[16]*e.x+planes[17]*e.y+planes[18]*e.z+planes[19]<-60)continue;figur(e)}
  for(const g of rags){const L=g.parts.map(o=>o.pp!==o.p?{p:mix3(o.pp,o.p),q:mixq(o.pq,o.q)}:o);if(!leiche(g,L))g.parts.forEach((o,i)=>puppe(o,i,L[i].p,L[i].q))}fallBild();
  for(const o of nades){const s=o.art==='bombe'?1.6:o.art==='atom'?1.8:.7;cube(o.x,o.y,o.z,s,s,s*(o.art==='bombe'?2:1),o.art==='bombe'?qx(1.4):qmul(qy(o.life*9),qx(o.life*7)),o.art==='atom'?PAL[GELB]:o.art==='beton'?PAL[CONC]:GUN,o.art==='loch'?3:0)}waffenWelt();eitelBild();nachtBild();hgBild();tatenBild();hundBild();mehrBild();kellerBild();regenBild();
  maschBild();flugSchadenBild();feuerBild();stoffBild();kampfBild();pultBild();werkBild();werkzeugBild();
  const world=cuN;
  gl.bindBuffer(gl.ARRAY_BUFFER,cuB);if(cuN)gl.bufferSubData(gl.ARRAY_BUFFER,0,cuA,0,cuN*14);
  gl.bindBuffer(gl.ARRAY_BUFFER,kuB);if(kuN)gl.bufferSubData(gl.ARRAY_BUFFER,0,kuA,0,kuN*14);
  let q0=kr===2?krQ:null;if(kr<2&&tq&&tqs.length<4){q0=gl.createQuery();gl.beginQuery(tq.TIME_ELAPSED_EXT,q0)}
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.depthMask(true);
  // Schatten
  gl.bindFramebuffer(gl.FRAMEBUFFER,shF);gl.viewport(0,0,SM,SM);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);
  let dc=0,qc=0;const naturZeit=performance.now()/1000%3600;gl.useProgram(P_CHz.p);gl.uniform1f(P_CHz.u.uWind,naturZeit);gl.uniformMatrix4fv(P_CHz.u.uVP,false,LVP);
  gl.uniform1f(P_CHz.u.uS,1);for(const gr of GR){if(!warm&&(gr.x+32-cx0)**2+(gr.z+32-cz0)**2>720*720)continue;for(const k of gr.kids){if(!k.n||kr===2&&!krChunk(k))continue;const x=k.x+16,y=k.y+16,z=k.z+16;if(!warm&&Math.abs(sun[0]*x+sun[1]*y+sun[2]*z-g)>SZ+28||!warm&&Math.abs(lx[0]*x+lx[1]*y+lx[2]*z-a)>SR+28||!warm&&Math.abs(ly[0]*x+ly[1]*y+ly[2]*z-b)>SR+28)continue;gl.uniform3f(P_CHz.u.uOff,k.x,k.y,k.z);gl.bindVertexArray(k.vao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,k.n);dc++}}
  if(kr<2)astDraw(true);
  if(bodies.length){gl.useProgram(P_BOz.p);gl.uniformMatrix4fv(P_BOz.u.uVP,false,LVP);for(const o of zeig){if(!o.near2)continue;gl.uniform1f(P_BOz.u.uBruch,o.bruch?1:0);gl.uniform3fv(P_BOz.u.uP,o.rp);gl.uniform4fv(P_BOz.u.uQ,o.rq);gl.bindVertexArray(o.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,36,o.nz??o.ns);dc++}}
  if(world){gl.useProgram(P_CUz.p);gl.uniformMatrix4fv(P_CUz.u.uVP,false,LVP);gl.bindVertexArray(cuV);gl.drawArraysInstanced(gl.TRIANGLES,0,36,world);kugelDraw()}riDraw(true);autoDraw(0);hautDraw(0);if(kr===1)gfSchatten();
  gl.disable(gl.POLYGON_OFFSET_FILL);krLI=!kr||GF.drin===(kr===2);if(krLI)lichtLauf();gfxStart();gl.viewport(0,0,W2,H2);if(kr<2)gl.clear(gl.DEPTH_BUFFER_BIT);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shT);
  // Welt
  gl.useProgram(P_CH.p);common(P_CH);gl.uniform1f(P_CH.u.uWind,naturZeit);nassBinde(P_CH,kr);
  const raus=(x,y,z,s)=>{for(let i=0;i<24;i+=4)if(planes[i]*(planes[i]>0?x+s:x)+planes[i+1]*(planes[i+1]>0?y+s:y)+planes[i+2]*(planes[i+2]>0?z+s:z)+planes[i+3]<0)return true;return false};
  const mal=k=>{gl.uniform3f(P_CH.u.uOff,k.x,k.y,k.z);gl.bindVertexArray(k.vao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,k.n);dc++;qc+=k.n},fern=[];gl.uniform1f(P_CH.u.uS,1);
  for(const g of GR){const d=(g.x+32-cx0)**2+(g.z+32-cz0)**2;if(!warm&&(d>(SICHT+48)**2||raus(g.x,g.y,g.z,64)))continue;if(kr===2){for(const k of g.kids)if(k.n&&krChunk(k))mal(k);continue}
    let nah=d<LODD*LODD;if(nah&&g.da)for(const k of g.kids)if(!k.da&&!k.leer){nah=false;break}
    if(!nah&&g.da){if(g.n)fern.push(g);if(!warm)continue}for(const k of g.kids)if(k.n&&(warm||!raus(k.x,k.y,k.z,32)))mal(k)}
  gl.uniform1f(P_CH.u.uS,2);for(const g of fern)mal(g);
  if(kr<2)astDraw(false,raus);
  if(bodies.length){gl.useProgram(P_BO.p);common(P_BO);for(const o of zeig){if(!o.vis)continue;gl.uniform1f(P_BO.u.uBruch,o.bruch?1:0);gl.uniform3fv(P_BO.u.uP,o.rp);gl.uniform4fv(P_BO.u.uQ,o.rq);gl.bindVertexArray(o.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,36,o.nz??o.ns)}}
  if(cuN){gl.useProgram(P_CU.p);common(P_CU);gl.bindVertexArray(cuV);gl.drawArraysInstanced(gl.TRIANGLES,0,36,cuN)}
  if(kuN||warm){gl.useProgram(P_KU.p);common(P_KU);kugelDraw()}riDraw(false);autoDraw(1);hautDraw(1);
  tafelDraw();if(krLI){pisWelt();waffenDraw()};const ta=1/t;
  if(kr<2){if(kr)landDraw();drawGrass(performance.now()/1000);laubDraw(performance.now()/1000%3600,raus);
  // Himmel
  gl.useProgram(P_SK.p);light(P_SK);gl.depthFunc(gl.LEQUAL);gl.depthMask(false);gl.uniform3f(P_SK.u.uF,...f);gl.uniform1f(P_SK.u.uT,performance.now()/1000);gl.uniform3f(P_SK.u.uR,r[0]*ta*asp,r[1]*ta*asp,r[2]*ta*asp);gl.uniform3f(P_SK.u.uU,u[0]*ta,u[1]*ta,u[2]*ta);gl.bindVertexArray(ptV);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS);if(GFX.spiegel)gfxZwischen();drawWater(performance.now()/1000);if(kr)wolkenDraw(r,u)}
  hautDraw(2);autoDraw(2);flammenDraw(r);
  // Staub, Rauch, Feuer
  if(parts.length){for(const o of parts)o.d=(o.x-cx0)*f[0]+(o.y-cy0)*f[1]+(o.z-cz0)*f[2];parts.sort((a,b)=>b.d-a.d);let i=0;for(const o of parts){const k=o.life/o.max;ptA[i++]=o.x;ptA[i++]=o.y;ptA[i++]=o.z;ptA[i++]=o.s;ptA[i++]=o.c[0];ptA[i++]=o.c[1];ptA[i++]=o.c[2];ptA[i++]=o.a*Math.min(1,k*1.6)*Math.min(1,Math.max(0,o.d-1)/6);ptA[i++]=o.sd===undefined?o.sd=R():o.sd;ptA[i++]=(o.h||0)*k;ptA[i++]=o.ty||0;ptA[i++]=0}
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(P_PT.p);moodU(P_PT);gl.uniformMatrix4fv(P_PT.u.uVP,false,VP);gl.uniform1f(P_PT.u.uH,H2*t*.5);gl.uniform3f(P_PT.u.uSs,sun[0]*r[0]+sun[1]*r[1]+sun[2]*r[2],sun[0]*u[0]+sun[1]*u[1]+sun[2]*u[2],-(sun[0]*f[0]+sun[1]*f[1]+sun[2]*f[2]));gl.uniform3f(P_PT.u.uPx,1/W2,1/H2,PP&&GFX.spiegel?1:0);if(PP){gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,PP.dep);gl.activeTexture(gl.TEXTURE0)}gl.uniform1i(P_PT.u.uSd,3);gl.bindBuffer(gl.ARRAY_BUFFER,ptB);gl.bufferSubData(gl.ARRAY_BUFFER,0,ptA,0,i);gl.bindVertexArray(ptV);gl.drawArrays(gl.POINTS,0,parts.length)}
  if(krLI)fxDraw();
  if(kr===1){krQ=q0;krVP=VP.slice();krF=[f,r,u];gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null);return}
  if(kr){krEnde();gfxEnde(ta,asp,...krF)}else{krVP=null;gfxEnde(ta,asp,f,r,u)}
  if(hitT>0||hurtA>.01){const k=1440/H2;gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST);gl.useProgram(P_OV.p);gl.uniform4f(P_OV.u.uV,hitT>0?PIS.tod>0?1.95:.95:0,hurtA*.8,W2*k,H2*k);gl.bindVertexArray(ptV);gl.drawArrays(gl.TRIANGLES,0,3)}
  gl.depthMask(true);gl.bindVertexArray(null);
  if(q0){gl.endQuery(tq.TIME_ELAPSED_EXT);tqs.push(q0)}
  while(tqs.length&&gl.getQueryParameter(tqs[0],gl.QUERY_RESULT_AVAILABLE)){const q=tqs.shift();if(!gl.getParameter(tq.GPU_DISJOINT_EXT)){gpuMs=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;if(rec)rec.gpu.push(gpuMs)}gl.deleteQuery(q)}
  stat.draw=dc;stat.quads=qc}
