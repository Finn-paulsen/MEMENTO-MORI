'use strict';
/* Regen macht die Welt nass: dunkler Stein, Pfützen in Senken, Spiegelung aus dem vorigen Bild, Lampen glänzen auf dem Boden.
   RNASS.v läuft im Regen in rund 17 s voll und trocknet danach in gut einer Minute */
const RNASS={v:0,vp:new Float32Array(16),ok:false,w:0};
const NASS_G=`uniform vec3 uNass;uniform vec4 uNeo;uniform mat4 uNv;uniform sampler2D uNa,uNd;
float nlin(float d){return ${(2*NEARZ*FARZ).toFixed(1)}/(${(FARZ+NEARZ).toFixed(2)}-(d*2.-1.)*${(FARZ-NEARZ).toFixed(2)});}
vec4 nspieg(vec3 p,vec3 r){float s=1.;for(int i=0;i<18;i++){vec3 q=p+r*s;vec4 c=uNv*vec4(q,1.);if(c.w<.3)break;vec2 e=c.xy/c.w*.5+.5;if(e.x<0.||e.x>1.||e.y<0.||e.y>1.)break;float d=nlin(textureLod(uNd,e,0.).r),k=c.w-d;if(k>0.&&k<s*.35+2.&&d>3.){vec2 g=min(e,1.-e);return vec4(min(textureLod(uNa,e,0.).rgb,vec3(1.6)),smoothstep(0.,.08,min(g.x,g.y))*(1.-float(i)/22.));}s*=1.32;}return vec4(0.);}`;
// Vor dem Licht: Farbe, Normale und Glanz ändern. Unter Dächern bleibt es trocken
const NASS_V=()=>`float ns=0.,pf=0.;bool gruen=m==${GRASS}u||m==${HEATH}u||m==${FIELD}u||m==${LEAF}u||m==${LEAF2}u||m==${LEAF3}u||m==${LEAF4}u;
 float nw=uNass.x,nr=uNass.z;
 if(nw>.01||uNeo.w>.01){vec3 la;vec2 sb;raum(vP+vN*2.,la,sb);float weg=1.-smoothstep(260.,420.,distance(vP,uCam));ns=nw*smoothstep(.62,.92,sb.r)*weg;
  // Neonhafen bleibt immer feucht. Die Gasse zählt als offen, die vier Läden bleiben trocken
  if(uNeo.w>.01&&uNeo.z>.5){float g=m==${DGLASS}u&&vN.y>.5?1.-smoothstep(30.,40.,distance(vP.xz,uNeo.xy)):0.;if(g>.01){ns=max(ns,g*uNeo.w);nw=1.;}}
  else if(uNeo.w>.01){vec2 e=abs(vP.xz-uNeo.xy);bool laden=vP.y<33.&&e.x>5.99&&e.x<21.9&&vP.z>1487.05&&vP.z<1524.95&&abs(vP.z-1506.)>2.05;
   float o=e.x<6.2&&e.y<24.?1.:smoothstep(.45,.75,sb.r),q=laden?0.:uNeo.w*o*(1.-smoothstep(38.,66.,length(e)));if(q>ns){ns=q;nw=max(nw,q);nr=max(nr,.4*q);}}
  if(uNeo.z>.5&&nw==1.&&ns>.01)pf=ns;else if(vN.y>.5&&!gruen){float h=vn(vP.xz*.085)*.75+vn(vP.xz*.31)*.25;pf=smoothstep(.62-.17*nw,.70-.15*nw,h)*ns;}
  c*=1.-(vN.y>.5?.42:.24)*ns;if(!gruen){N=normalize(mix(N,vN,.35*ns));if(pf>0.){N=normalize(mix(N,vec3(0.,1.,0.),pf));
   // Tropfen schlagen Ringe
   if(nr>.05&&distance(vP,uCam)<70.){vec2 z=vP.xz*1.4,k=floor(z);float a=h3(vec3(k,1.)),t=fract(uNass.y*1.3+a);vec2 w=fract(z)-.5-(vec2(a,h3(vec3(k,2.)))-.5)*.5;float r=length(w),g=sin((r-t*.5)*34.)*smoothstep(.12,0.,abs(r-t*.5))*(1.-t);N=normalize(N+vec3(w.x,0.,w.y)/max(r,.02)*g*.22*pf*nr);}}
   if(e<=0.&&vN.y>.5)e=min(e,-.16*ns-.3*pf);}}`;
const NASS_N=`if(ns>.02&&!gruen){vec3 v=normalize(vP-uCam);float f0=1.-max(dot(-v,N),0.),fr=.05+.95*f0*f0*f0*f0;vec3 r=reflect(v,N);
  for(int i=0;i<8;i++){if(uPL[i].w<.1)continue;vec3 l=uPL[i].xyz-vP;float d=length(l),k=max(0.,1.-d/(uPL[i].w*1.5));o.rgb+=uPC[i]*k*k*pow(max(dot(r,l/max(d,.01)),0.),mix(24.,160.,pf))*ns*.35;}
  if(vN.y>.5&&nw>.05&&distance(vP,uCam)<300.){r.y=max(r.y,.02);vec4 w=nspieg(vP+vec3(0.,.15,0.),normalize(r));o.rgb=mix(o.rgb,w.rgb,w.a*clamp(mix(fr*.55,.10+fr*1.1,pf)*(1.+.9*uNeo.w)+.07*uNeo.w,0.,.85)*ns);}}`;
function nassBinde(P,kr){const u=P.u;if(!u.uNass)return;const da=GFX.nass&&PP&&PP.col&&RNASS.ok&&!kr&&RNASS.w===PP.w*1e5+PP.h,an=da?RNASS.v:0;if(u.uNeo)gl.uniform4f(u.uNeo,NHO.x,NHO.z,NHO.nass,da&&NHO.nass<2?NHO.k*nhRein:0);gl.uniform3f(u.uNass,an,performance.now()*.001%1000,WET.regen?WET.s||0:0);if(PP&&PP.col){gl.uniformMatrix4fv(u.uNv,false,RNASS.vp);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,PP.col);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,PP.dep);gl.activeTexture(gl.TEXTURE0)}}
// Lage der Kamera merken, das nächste Bild spiegelt aus diesem
function nassMerk(){RNASS.vp.set(VP);RNASS.ok=true;RNASS.w=PP.w*1e5+PP.h}
// Freie Lampenplätze: nachts die Scheinwerfer der nächsten Autos und die Lautsprechermasten
function nassLampen(q,kr){if(kr||q>=8||mood.z[1]>=.12)return;const l=[];for(const b of bodies)if(b.wagen&&b.wagen.ki&&b.rp&&b!==wg.b&&!b.dead){const d=Math.hypot(b.p[0]-cx0,b.p[2]-cz0);if(d<220)l.push([d,b])}l.sort((a,b)=>a[0]-b[0]);
  for(const[,b]of l){if(q>=8)break;const o=qrot(b.rq,0,0,-18),w=[b.rp[0]+o[0],b.rp[1]+o[1],b.rp[2]+o[2]];plA.set([w[0],w[1]+2,w[2],52],q*4);pcA.set([1.7,1.5,1.15],q*3);q++}}
