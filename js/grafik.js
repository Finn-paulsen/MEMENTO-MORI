'use strict';
/* Nachbearbeitung: Eckenschatten, Leuchten, Lichtstrahlen, Wasserspiegelung. Jeder Effekt hat einen Schalter im Menü */
const GFX={tal:1,raum:1,laub:1,ao:1,leucht:1,strahl:1,spiegel:1,nass:1,fern:1,wackel:1,bewegung:0,korn:0};try{Object.assign(GFX,JSON.parse(localStorage.getItem('schutt-bild')||'{}'))}catch(e){}
const GN={tal:'Farblook · Kohlental',laub:'Blätter an Bäumen',raum:'Licht in Räumen',ao:'Weiche Schatten in Ecken',leucht:'Leuchten',strahl:'Lichtstrahlen',spiegel:'Spiegelung im Wasser',nass:'Nasse Straßen bei Regen',fern:'Ferne Schatten',wackel:'Kamerawackeln',bewegung:'Bewegungsunschärfe',korn:'Filmkorn'};
const MSAA=4;const BEW={vp:new Float32Array(16),ok:false,t:0};let PP=null,ruck=0,ruckT=0,blend=0,blendC=[1,1,1];
const NEARZ=.25,FARZ=1500;
const TIEF=`float lin(float d){return ${(2*NEARZ*FARZ).toFixed(1)}/(${(FARZ+NEARZ).toFixed(2)}-(d*2.-1.)*${(FARZ-NEARZ).toFixed(2)});}`;
const VS_PP=()=>FSH+'out vec2 t;void main(){t=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(t*2.-1.,0.,1.);}';
const FS_AO=()=>FSH+TIEF+`uniform sampler2D uD;uniform vec2 uTan,uPx;out vec4 o;
vec3 P(vec2 p){float z=lin(texture(uD,p).r);return vec3((p*2.-1.)*uTan*z,z);}
void main(){vec2 t=(floor(gl_FragCoord.xy)*2.+.5)*uPx;float d0=texture(uD,t).r;if(d0<.06||d0>=.99999){o=vec4(1.);return;}vec3 p=P(t);if(p.z>520.){o=vec4(1.);return;}
 vec3 r=P(t+vec2(uPx.x,0))-p,l=p-P(t-vec2(uPx.x,0)),u=P(t+vec2(0,uPx.y))-p,b=p-P(t-vec2(0,uPx.y));vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(b.z)?u:b));if(dot(n,p)>0.)n=-n;
 float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283,s=0.;const float R=7.;vec2 k=R/(uTan*p.z)*.5;k=min(k,vec2(.12));
 for(int i=0;i<12;i++){float a=g+float(i)*2.39996,q=sqrt((float(i)+.6)/12.);vec2 e=t+vec2(cos(a),sin(a))*q*k;if(texture(uD,e).r<.06)continue;vec3 v=P(e)-p;float vv=dot(v,v),f=max(0.,1.-vv/(R*R*1.4));s+=f*max(0.,dot(v,n)/sqrt(vv+.02)-.09-p.z*.0006);}
 float a=clamp(1.-s/12.*1.7,0.,1.);o=vec4(mix(a,1.,smoothstep(300.,520.,p.z)));}`;
const FS_BL=()=>FSH+TIEF+`in vec2 t;uniform sampler2D uA,uD;uniform vec2 uPx;out vec4 o;void main(){float z=lin(texture(uD,t).r),s=0.,w=0.;for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec2 e=t+(vec2(x,y)+.5)*uPx;float k=exp(-abs(lin(texture(uD,e).r)-z)*3./(1.+z*.03));s+=texture(uA,e).r*k;w+=k;}o=vec4(w>0.?s/w:1.);}`;
const FS_HE=()=>FSH+`in vec2 t;uniform sampler2D uA;uniform vec2 uPx;out vec4 o;void main(){vec3 s=vec3(0.);for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec3 c=max(texture(uA,t+(vec2(x,y)-.5)*uPx*2.).rgb-1.,0.);s+=min(c,vec3(4.));}o=vec4(s*.25,1.);}`;
const FS_DN=()=>FSH+`in vec2 t;uniform sampler2D uA;uniform vec2 uPx;out vec4 o;void main(){vec3 s=texture(uA,t).rgb*4.;for(int i=0;i<4;i++)s+=texture(uA,t+(vec2(i&1,i>>1)*2.-1.)*uPx).rgb*2.;o=vec4(s/12.,1.);}`;
const FS_UP=()=>FSH+`in vec2 t;uniform sampler2D uA;uniform vec2 uPx;out vec4 o;void main(){vec3 s=vec3(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++)s+=texture(uA,t+vec2(x,y)*uPx).rgb*float((2-abs(x))*(2-abs(y)));o=vec4(s/16.,1.);}`;
const FS_ST=()=>FSH+`in vec2 t;uniform sampler2D uD;uniform vec3 uS;out vec4 o;void main(){vec2 d=(uS.xy-t)/26.;float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.,w=1.;vec2 p=t+d*g;for(int i=0;i<26;i++){s+=step(.99999,texture(uD,clamp(p,0.,1.)).r)*w;w*=.94;p+=d;}float r=length((uS.xy-t)*vec2(1.7,1.));o=vec4(s/14.*uS.z*exp(-r*1.7));}`;
const FS_FI=()=>FSH+TIEF+`uniform sampler2D uD;uniform vec3 uFok;uniform mat4 uAlt;uniform vec3 uCa,uF,uRr,uUu;uniform vec4 uNh,uNp[8];uniform vec3 uNc[8];in vec2 t;uniform sampler2D uA,uO,uB,uR;uniform vec4 uM;uniform float uTal;uniform vec3 uG,uBl;uniform vec2 uX;uniform float uX2;out vec4 o;
void main(){vec2 d=t-.5;float r=dot(d,d);vec3 c;if(uX.x>.001){float k=uX.x*r*.05;c=vec3(texture(uA,t+d*k).r,texture(uA,t).g,texture(uA,t-d*k).b);}else c=texture(uA,t).rgb;
 // Unschärfe: erst Bewegung der Kamera, dann Tiefe im Fotomodus. Die Waffe bleibt scharf
 if(uFok.z>.001||uFok.x>.001){float dd=texture(uD,t).r;if(dd>.06){float z=lin(dd);
  if(uFok.z>.001){vec2 k=t*2.-1.;vec4 q=uAlt*vec4(uCa+(uF+uRr*k.x+uUu*k.y)*z,1.);if(q.w>.3){vec2 g=(t-(q.xy/q.w*.5+.5))*uFok.z;float l=length(g);g*=min(1.,.03/max(l,1e-5));if(l>.0008){vec3 s=c;float w=1.,j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5;for(int i=0;i<6;i++){vec2 e=clamp(t+g*((float(i)+.5+j)/6.-.5),0.,1.);if(texture(uD,e).r<.06)continue;s+=min(texture(uA,e).rgb,vec3(3.));w+=1.;}c=s/w;}}}
  if(uFok.x>.001){float R=min(abs(z-uFok.y)/max(z,1.),1.)*uFok.x*.006;vec3 s=c;float w=1.;for(int i=0;i<28;i++){float a=float(i)*2.39996,q=sqrt((float(i)+.5)/28.);vec2 e=clamp(t+vec2(cos(a)*.5625,sin(a))*q*R,0.,1.);float z2=lin(texture(uD,e).r);if(z2<z*.8&&abs(z2-uFok.y)/z2*uFok.x*.006<q*R)continue;s+=min(texture(uA,e).rgb,vec3(4.));w+=1.;}c=s/w;}}}
 // Kältesaal. Tiefenabhängiger Dunst und Reflexe der Lichtleisten auf dem nassen Boden.
 // Entscheidend ist, wo der Bildpunkt liegt, nicht wo man steht. Sonst springt der Boden beim Durchqueren einer Tür um.
 if(abs(uCa.x-230.)<82.&&abs(uCa.z-858.)<50.&&uCa.y<48.&&uCa.y>11.){
   vec2 v=t*2.-1.;vec3 ray=uF+uRr*v.x+uUu*v.y;
   float z=lin(texture(uD,t).r);
   vec3 p=uCa+ray*z-vec3(243.5,12.,850.5);
   if(z>.45&&abs(p.x+32.)<53.&&p.z>-35.&&p.z<53.&&p.y>-.6&&p.y<11.6){
     float saal=step(abs(p.z),15.);
     float strip=abs(abs(p.z)-6.);
     float x=mod(p.x,8.)-4.;
     float frost=sin(p.x*3.+sin(p.z*4.))+sin(p.z*2.7+p.x)+.4*sin(11.*p.z+sin(7.*p.x));
     vec3 cold=vec3(.48,.81,1.);
     c*=vec3(.78,.93,1.08);
     c+=cold*(.16*exp(-.38*strip*strip-.073*x*x)+.29*exp(-.4*strip*strip-.74*p.y*p.y));
     if(abs(p.y)<.16){
       float water=smoothstep(-1.6,.65,frost);
       vec3 rr=reflect(ray,vec3(0.,1.,0.));
       vec3 hit=p+rr*(9.48/max(rr.y,.01));
       float dx=mod(hit.x+frost*.38,8.)-4.,dz=abs(hit.z)-5.+.14*frost;
       float lamp=exp(-.18*dx*dx-1.6*dz*dz)*step(abs(hit.x+32.),48.)*saal;
       float sides=exp(-.53*strip*strip-.21*x*x);
       c=mix(c*.58,cold*.19,.28*water)+cold*(.18+.59*water)*(lamp+.72*sides);
     }
     float haze=1.-exp(-.021*min(z,43.));
     c=mix(c,vec3(.29,.44,.53),haze);
     c+=cold*.09*haze*smoothstep(3.,10.,p.y);
   }
 }
 // Neonhafen: Dunst, in dem jede Leuchtschrift einen eigenen Lichthof hat. Streulicht entlang des Sehstrahls bis zur nächsten Fläche
 vec3 hof=vec3(0.);if(uNh.z>.01){float zd=lin(texture(uD,t).r);if(zd>.45){vec2 v=t*2.-1.;vec3 ray=uF+uRr*v.x+uUu*v.y;float rl=length(ray),L=min(zd*rl,420.);ray/=rl;
   for(int i=0;i<8;i++){if(float(i)>=uNh.w)break;vec3 q=uNp[i].xyz-uCa;float b=dot(q,ray),h=sqrt(max(dot(q,q)-b*b,0.)+1.8);
    hof+=uNc[i]*uNp[i].w*(atan((L-b)/h)+atan(b/h))/h*exp(-h*.075);}
   c=mix(c,vec3(.085,.06,.12),uNh.z*(1.-exp(-.0042*L)));hof*=.13*uNh.z;}}
 float a=mix(1.,texture(uO,t).r,uM.x);c=min(c,vec3(1.6));c*=mix(vec3(a),vec3(1.),.12*(1.-a));c+=texture(uB,t).rgb*.55*uM.y+uG*texture(uR,t).r*.34*uM.z;c+=hof*(1.-.6*min(c,1.));
 c=mix(c,c*c*(3.-2.*min(c,1.)),.16);float l=dot(c,vec3(.3,.6,.1));if(uTal>.5){
   // Display-RGB nach tone(): Grün zurücknehmen, helle Wolken weich auslaufen lassen.
   float gruen=smoothstep(.0,.18,c.g-c.b)*smoothstep(-.09,.06,c.g-c.r);
   c=mix(vec3(l),c,.91-.26*gruen-uX.y*.66);
   c*=1.-.09*gruen;
   float mid=4.*l*max(0.,1.-l);
   c+=mid*mix(vec3(-.024,.002,.023),vec3(.034,.009,-.022),smoothstep(.24,.81,l));
   c+=.12*mid*(l-.47);
   vec3 spitze=max(c-.84,0.);
   c=c-spitze+spitze/(1.+spitze*4.);
 }else c=mix(vec3(l),c,1.08-uX.y*.75);c*=1.-r*.42;c=mix(c,uBl,uM.w);
 o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)*uX2/255.,1.);}`;
function gfxInit(){if(!gl.getExtension('EXT_color_buffer_float')){return}gl.getExtension('OES_texture_float_linear');const v=VS_PP();PP={w:0,h:0,ao:prog(v,FS_AO()),bl:prog(v,FS_BL()),he:prog(v,FS_HE()),dn:prog(v,FS_DN()),up:prog(v,FS_UP()),st:prog(v,FS_ST()),fi:prog(v,FS_FI()),t:[],f:[]}}
function gfxTex(w,h,i,f,t,lin){const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texStorage2D(gl.TEXTURE_2D,1,i,w,h);const q=lin?gl.LINEAR:gl.NEAREST;for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,q],[gl.TEXTURE_MAG_FILTER,q],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);PP.t.push(x);return x}
function gfxFbo(c,d){const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);if(c)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,c,0);if(d)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,d,0);PP.f.push(f);return f}
function gfxSize(){const w=W2,h=H2,p=PP;if(p.w===w&&p.h===h)return;for(const t of p.t)gl.deleteTexture(t);for(const f of p.f)gl.deleteFramebuffer(f);if(p.rc){gl.deleteRenderbuffer(p.rc);gl.deleteRenderbuffer(p.rd)}p.t=[];p.f=[];p.w=w;p.h=h;gl.activeTexture(gl.TEXTURE0);
  p.rc=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,p.rc);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,MSAA,gl.R11F_G11F_B10F,w,h);p.rd=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,p.rd);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,MSAA,gl.DEPTH_COMPONENT24,w,h);
  p.ms=gl.createFramebuffer();p.f.push(p.ms);gl.bindFramebuffer(gl.FRAMEBUFFER,p.ms);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,p.rc);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,p.rd);
  p.col=gfxTex(w,h,gl.R11F_G11F_B10F,0,0,true);p.dep=gfxTex(w,h,gl.DEPTH_COMPONENT24,0,0,false);p.rs=gfxFbo(p.col,p.dep);const a=w>>1,b=h>>1;p.a1=gfxTex(a,b,gl.R8,0,0,true);p.a2=gfxTex(a,b,gl.R8,0,0,true);p.fa1=gfxFbo(p.a1);p.fa2=gfxFbo(p.a2);
  p.m=[];for(let i=1;i<6;i++){const q={w:Math.max(2,w>>i),h:Math.max(2,h>>i)};q.t=gfxTex(q.w,q.h,gl.R11F_G11F_B10F,0,0,true);q.f=gfxFbo(q.t);p.m.push(q)}p.sw=w>>2;p.sh=h>>2;p.s=gfxTex(p.sw,p.sh,gl.R8,0,0,true);p.fs=gfxFbo(p.s);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
const tx=(u,i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u,i)};
// Szene beginnt hier; ohne Fließkommapuffer zeichnet das Spiel wie früher direkt aufs Bild
function gfxStart(){if(!PP){gl.bindFramebuffer(gl.FRAMEBUFFER,null);return}gfxSize();gl.bindFramebuffer(gl.FRAMEBUFFER,PP.ms)}
function gfxZwischen(){if(!PP)return;const p=PP;gl.bindFramebuffer(gl.READ_FRAMEBUFFER,p.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,p.rs);gl.blitFramebuffer(0,0,p.w,p.h,0,0,p.w,p.h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,p.ms)}
function gfxEnde(ta,asp,f,r,u){if(!PP)return;const vor=BEW.ok?BEW.vp.slice():null;BEW.vp.set(VP);BEW.ok=true;const jetzt=performance.now(),bdt=Math.max(4,jetzt-BEW.t);BEW.t=jetzt;nassMerk();const p=PP,tri=(P,F,w,h)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,F);gl.viewport(0,0,w,h);gl.useProgram(P.p)},los=()=>gl.drawArrays(gl.TRIANGLES,0,3);gfxZwischen();gl.bindVertexArray(ptV);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(false);const a=p.w>>1,b=p.h>>1;
  if(GFX.ao){tri(p.ao,p.fa1,a,b);tx(p.ao.u.uD,0,p.dep);gl.uniform2f(p.ao.u.uTan,ta*asp,ta);gl.uniform2f(p.ao.u.uPx,1/p.w,1/p.h);los();tri(p.bl,p.fa2,a,b);tx(p.bl.u.uD,0,p.dep);tx(p.bl.u.uA,1,p.a1);gl.uniform2f(p.bl.u.uPx,1/a,1/b);los()}
  if(GFX.leucht){let s=p.col,sw=p.w,sh=p.h;p.m.forEach((m,i)=>{const P=i?p.dn:p.he;tri(P,m.f,m.w,m.h);tx(P.u.uA,0,s);gl.uniform2f(P.u.uPx,1/sw,1/sh);los();s=m.t;sw=m.w;sh=m.h});gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=p.m.length-1;i>0;i--){const m=p.m[i],z=p.m[i-1];tri(p.up,z.f,z.w,z.h);tx(p.up.u.uA,0,m.t);gl.uniform2f(p.up.u.uPx,1/m.w,1/m.h);los()}gl.disable(gl.BLEND)}
  let st=0;{const d=sun[0]*f[0]+sun[1]*f[1]+sun[2]*f[2];if(GFX.strahl&&d>.05){const x=(sun[0]*r[0]+sun[1]*r[1]+sun[2]*r[2])/d/(ta*asp),y=(sun[0]*u[0]+sun[1]*u[1]+sun[2]*u[2])/d/ta;st=sstep(.05,.45,d);tri(p.st,p.fs,p.sw,p.sh);tx(p.st.u.uD,0,p.dep);gl.uniform3f(p.st.u.uS,x*.5+.5,y*.5+.5,st);los()}}
  tri(p.fi,null,p.w,p.h);tx(p.fi.u.uA,0,p.col);tx(p.fi.u.uO,1,p.a2);tx(p.fi.u.uB,2,p.m[0].t);tx(p.fi.u.uR,3,p.s);gl.uniform4f(p.fi.u.uM,GFX.ao,GFX.leucht,st>0?1:0,clamp(blend,0,1));gl.uniform3fv(p.fi.u.uG,mood.g);gl.uniform3fv(p.fi.u.uBl,blendC);gl.uniform1f(p.fi.u.uTal,GFX.tal);gl.uniform2f(p.fi.u.uX,ruck,DUMPF.v);gl.uniform1f(p.fi.u.uX2,GFX.korn?13:1);tx(p.fi.u.uD,4,p.dep);gl.uniform3f(p.fi.u.uFok,FOTO.an?FOTO.schaerf:0,FOTO.z,GFX.bewegung&&vor&&!GF.an&&!FOTO.an&&bdt<60?Math.min(1.2,9/bdt):0);if(vor)gl.uniformMatrix4fv(p.fi.u.uAlt,false,vor);nhDunst(p.fi);gl.uniform3f(p.fi.u.uCa,cx0,cy0,cz0);gl.uniform3fv(p.fi.u.uF,f);gl.uniform3f(p.fi.u.uRr,r[0]*ta*asp,r[1]*ta*asp,r[2]*ta*asp);gl.uniform3f(p.fi.u.uUu,u[0]*ta,u[1]*ta,u[2]*ta);los();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shT)}
/* Dumpf: Ohren und Augen nach einem nahen Knall */
const DUMPF={v:0};
function gfxStep(dt){ruck*=Math.exp(-3.4*dt);if(ruck<.002)ruck=0;blend=Math.max(0,blend-dt*1.7);DUMPF.v=Math.max(0,DUMPF.v-dt*.32)}
function wackeln(){if(!ruck||!GFX.wackel)return[0,0,0];const t=performance.now()*.001,k=Math.min(1,ruck)*.055,s=(a,b)=>Math.sin(t*a+b)*.6+Math.sin(t*a*1.73+b*2.1)*.4;return[s(31,0)*k,s(37,2)*k,s(27,4)*k*1.3]}
function initBild(){const b=$('#bild');if(!b)return;for(const k in GN){const l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.checked=!!GFX[k];i.onchange=()=>{GFX[k]=i.checked?1:0;try{localStorage.setItem('schutt-bild',JSON.stringify(GFX))}catch(e){}};l.append(i,' '+GN[k]);b.append(l)}}
