'use strict';
const LIGHT=`
uniform highp sampler2DShadow uSh;uniform mat4 uLVP;uniform vec3 uCam,uSun;uniform vec4 uPL[8],uTa;uniform vec3 uPC[8],uHo,uZe,uSC,uA0,uA1,uSg;uniform float uFog;uniform vec3 uStr;
${LICHTG}${FERNG}float lamp(vec3 p){return p.x>776.&&p.x<824.&&p.z>761.&&p.z<809.?uStr.z:distance(p.xz,vec2(800.,800.))<92.?uStr.y:uStr.x;}
vec3 sky(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHo,uZe,pow(min(h*1.5,1.),.55));float s=max(dot(d,uSun),0.);
 return c+uSg*(pow(s,6.)*.35+pow(s,60.)*.3+smoothstep(.9988,.9994,s)*5.);}
vec3 tone(vec3 c){float g=max(max(c.r,max(c.g,c.b))-2.6,0.);vec3 t=pow(1.-exp(-c*1.12*uBel),vec3(1./2.2));t=mix(t,t*t*(3.-2.*t),.6);return t*(1.+min(g*.35,3.));}
vec3 glanz(vec3 v,vec3 n,vec3 p,float g){vec3 r=reflect(v,n);float f=.06+.94*pow(1.-max(dot(-v,n),0.),5.);vec3 q=sky(vec3(r.x,abs(r.y),r.z));if(r.y<0.)q*=.35;return min(q,vec3(2.))*(f*.8+.10)*g;}
float shadow(vec3 p,vec3 n){vec3 c=(uLVP*vec4(p+n*.45,1.)).xyz*.5+.5;vec2 e=abs(c.xy-.5)*2.;float f=smoothstep(.88,1.,max(e.x,e.y));if(f>=1.||c.z>1.)return fern(p);
 const float o=.75/${SM}.;float s=0.;s+=texture(uSh,vec3(c.xy+vec2(-o,-o),c.z));s+=texture(uSh,vec3(c.xy+vec2(o,-o),c.z));s+=texture(uSh,vec3(c.xy+vec2(-o,o),c.z));s+=texture(uSh,vec3(c.xy+vec2(o,o),c.z));return f>0.?mix(s*.25,fern(p),f):s*.25;}
vec3 shade(vec3 a,vec3 n,vec3 p,float ao,float em){float nl=max(dot(n,uSun),0.);float sh=nl>0.?shadow(p,n):0.;
 vec3 la;vec2 sb;raum(p+n*1.6,la,sb);float hi=sb.r*sb.r;
 vec3 L=mix(uA0,uA1,n.y*.5+.5)*ao*mix(.10,1.,hi)+(uSC*sb.g*.26*(1.-.8*hi)+la*.36)*(.35+.65*ao)+uSC*nl*sh*(.65+.35*ao);
 for(int i=0;i<8;i++){if(uPL[i].w<.1)continue;vec3 v=uPL[i].xyz-p;float d=length(v);float k=max(0.,1.-d/max(uPL[i].w,.01));L+=uPC[i]*k*k*(.35+.65*max(dot(n,v/max(d,.01)),0.));}
 vec3 v=p-uCam;float d=length(v);if(uTa.w>0.){float q=dot(v/max(d,.01),uTa.xyz);L+=vec3(1.5,1.38,1.16)*uTa.w*(smoothstep(.86,.985,q)*.8+smoothstep(.975,.998,q)*.55)*(.3+.7*max(dot(n,-v/max(d,.01)),0.))/(1.+d*d*.0011);}vec3 c=a*L+a*max(em,0.);if(em<0.)c+=glanz(v/max(d,.01),n,p,-em)*(.25+.75*ao)*(.12+.88*hi)*mix(vec3(1.),a*2.2,.5)+uSC*sh*pow(max(dot(reflect(v/max(d,.01),n),uSun),0.),40.)*-em*.8;float f=max(1.-exp(-pow(d/uFog,1.6)),smoothstep(${SICHT*.68|0}.,${SICHT-20}.,d));return tone(mix(c,sky(normalize(vec3(v.x,max(v.y,0.)*.6,v.z))),f))+a*max(em-.5,0.)*.5*(1.-f);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h3(i.xyx),h3((i+vec2(1,0)).xyx),f.x),mix(h3((i+vec2(0,1)).xyx),h3((i+vec2(1,1)).xyx),f.x),f.y);}`;
const FSH='#version 300 es\nprecision highp float;precision highp int;\n', PALU=`uniform vec3 uPal[${PAL.length}];uniform float uMat[${PAL.length}];`;
const VS_CH=FSH+NATUR_VS+`layout(location=0)in uvec2 a;uniform mat4 uVP;uniform vec3 uOff;uniform float uS;out vec3 vP;out vec2 vU;flat out vec3 vN;flat out uint vK;
void main(){vec3 b=vec3(a.x&31u,(a.x>>5)&31u,(a.x>>10)&31u);uint d=(a.x>>15)&7u;int ax=int(d>>1);float s=float(d&1u);vec2 wh=vec2(((a.x>>18)&31u)+1u,((a.x>>23)&31u)+1u);
 vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1);if(s<.5)c=c.yx;vec3 o=vec3(0.);o[ax]=s;o[(ax+1)%3]=c.x*wh.x;o[(ax+2)%3]=c.y*wh.y;vN=vec3(0.);vN[ax]=s*2.-1.;vP=uOff+(b+o)*uS;vU=c;vK=a.y;
${NATUR_FORM}
 gl_Position=uVP*vec4(vP,1.);}`;
const FS_CH=FSH+LIGHT+PALU+MATG+NATUR_FS+`uniform float uLa[${PAL.length}];in vec3 vP;in vec2 vU;flat in vec3 vN;flat in uint vK;out vec4 o;
${NASS_G}
void main(){uint m=vK&255u;vec4 A=vec4((vK>>8)&3u,(vK>>10)&3u,(vK>>12)&3u,(vK>>14)&3u);vec2 eu=clamp(vU,0.,1.);float ao=mix(mix(A.x,A.y,eu.x),mix(A.z,A.w,eu.x),eu.y)/3.;ao=.28+.72*ao;
 ${NATUR_BLATT}
 vec3 q=floor(vP-vN*.5);float far=clamp(distance(vP,uCam)/420.,0.,1.);vec3 N;vec4 t=ober(uLa[m],vP,vN,.125,N);float gr=m<=${TERR}u?.20:(uLa[m]==13.?.34:.09);vec3 c=uPal[m]*(1.+(h3(q)-.5)*mix(gr,.06,far))*mix(t.r*2.1,1.,far*.4)*(.90+.2*vn((abs(vN.y)>.5?vP.xz:vP.xy+vP.z)/13.));N=normalize(mix(N,vN,far));
 if(m==${BIRCH}u&&h3(q*1.7)<.2)c*=.25;if(m==${GRASS}u||m==${HEATH}u||m==${FIELD}u){float a=vn(q.xz/58.),b=vn(q.xz/19.+9.);c*=mix(vec3(.80,1.06,.80),vec3(1.20,1.0,.66),a)*(.78+.26*b);}if(m==${ROCK}u)c*=.82+.3*vn(vec2(q.y*.8+vn(q.xz/14.)*4.,1.));
 // Riedel: Regenfahnen und feuchter Sockel in Weltkoordinaten.
 if(vP.x>498.&&vP.x<603.&&vP.z>606.&&vP.z<675.&&vP.y>=28.&&abs(vN.y)<.5&&
   (m==15u||m==14u||m==17u||m==35u||m==25u)){
   vec2 st=vec2(abs(vN.x)>.5?vP.z:vP.x,vP.y);
   float lauf=vn(st*vec2(1.38,.115)),fleck=vn(st*.36);
   float nass=1.-smoothstep(27.,33.+fleck*5.,vP.y);
   float patina=smoothstep(.33,.86,lauf*.72+fleck*.28);
   c*=mix(vec3(1.),vec3(.46,.51,.47),nass);
   c=mix(c,vec3(dot(c,vec3(.3,.6,.1)))*vec3(.61,.65,.63),patina*.8);
   if(m==15u||m==25u)c*=vec3(.76,.71,.64)*(.78+.36*h3(vec3(floor(st.y*2.),floor(st.x/8.),2.)));
   if(m==35u)c=mix(c,vec3(.23,.081,.031),smoothstep(.59,.84,lauf)*fleck);
 }
 float e=uMat[m];if(e>0.&&(m==${GLASS}u||m==${NEON}u)){float k=lamp(vP);e*=k*(m==${GLASS}u?mix(.45,1.,tagl()):1.);c*=.25+.75*min(k,1.);if(k<.1)e=-.8;}
 if(e<0.)e*=t.g*1.5;
 vec3 face=cross(dFdx(vP),dFdy(vP));
 ${NATUR_FELS}
 if(m==15u||m==25u||m==14u){
   vec2 wood=abs(vN.x)>.5?vP.zy:abs(vN.y)>.5?vP.xz:vP.xy;
   float stain=vn(wood*vec2(.21,.064));
   c*=mix(vec3(.48,.36,.28),vec3(.87,.75,.61),stain);
   c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),.16);
 }
 if(vP.x>675.&&vP.x<816.&&vP.z>889.&&vP.z<986.&&vP.y>=25.9){
   vec2 st=vec2(abs(vN.x)>.5?vP.z:vP.x,vP.y);
   bool tower=(vK>>16)==1u&&(m==31u||m==24u);
   if(tower){
     vec2 r=normalize(vP.xz-vec2(795.5,942.5));
     st.x=atan(r.y,r.x)*13.;
     vec3 shell=normalize(vec3(r.x,(70.5-vP.y)*.00662,r.y));
     if(dot(vN,shell)<0.)shell=-shell;
     N=normalize(shell+(N-vN)*.23);ao=.97;
     float stripe=smoothstep(.86,.99,cos(st.y*2.0944));
     c=(m==24u?vec3(.39,.057,.032):vec3(.47,.46,.42))*(.96-.098*stripe);
   }
   if((abs(vN.y)<.5||tower)&&(tower||m==18u||m==17u||m==15u||m==35u)){
     float runoff=vn(st*vec2(1.7,.085))*.58+vn(st*vec2(.43,.11))*.42;
     float grime=1.-smoothstep(25.,31.+runoff*5.,st.y);
     c*=mix(vec3(1.),vec3(.39,.43,.32),grime);
     c*=1.02-.345*smoothstep(.43,.92,runoff)-.19*vn(st*.071)-.09*vn(st*vec2(5.,.32));
     if(m==17u)c*=vec3(.78,.68,.59);
     if(m==35u)c=mix(c,vec3(.22,.067,.026),smoothstep(.59,.87,runoff));
   }
   if(m==32u&&abs(vN.y)<.5){
     vec3 refl=reflect(normalize(vP-uCam),N);
     c=mix(vec3(.024,.043,.05),vec3(.23,.36,.42),smoothstep(-.28,.6,refl.y));e=-.68;
   }
   if(m==19u)c=vec3(.18,.22,.235)*(.6+t.r);
   if((m==6u||m==12u)&&vN.y>.5&&vP.y<26.1){
     vec2 p=vP.xz;
     float wet=smoothstep(.52,.76,vn(p*.12)+.13*vn(p*.53));
     c=vec3(.144,.144,.139)*(.5+t.r)*(.74+.44*vn(p*.31))*(1.-.49*wet);
     e=-.045-.3*wet;
     float lane=abs(abs(p.x-740.)-8.);
     if((p.y<907.&&lane<.19)||(p.x>733.&&p.x<747.&&abs(p.y-897.)<.28))
       c=mix(c,vec3(.83,.58,.18),smoothstep(.22,.67,vn(p*4.)));
   }
 }
 ${NATUR_BRUCH}
 ${NASS_V()}
 o=vec4(shade(c,N,vP,ao,e),1.);
 ${NASS_N}}`;
const CUBE=`vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}`;
const VS_CU=FSH+CUBE+`layout(location=0)in vec3 v;layout(location=1)in vec3 n;layout(location=2)in vec3 p;layout(location=3)in vec3 s;layout(location=4)in vec4 q;layout(location=5)in vec4 c;uniform mat4 uVP;out vec3 vP;out vec4 vC;flat out vec3 vN;out vec3 vL;flat out vec3 vM;flat out vec4 vQ;flat out float vS;
void main(){vL=v*s+p*0.+vec3(s.zxy);vM=n;vQ=q;vS=1.;vec3 local=v;vC=c;
 if(c.a<=-20.){
   vec3 a=fract((v+vec3(c.a))*vec3(17.314,7.873,13.512));
   a+=dot(a,a.yzx+17.73);
   local+=(fract((a.xxy+a.yzz)*a.zyx)-.5)*.49;
   vC.a=0.;vS=-1.;
 }
 vP=p+rot(q,local*s);vN=rot(q,n);gl_Position=uVP*vec4(vP,1.);}`;
const FS_CU=FSH+LIGHT+CUBE+MATG+`uniform mediump sampler2DArray uZweig;in vec3 vP;in vec4 vC;flat in vec3 vN;in vec3 vL;flat in vec3 vM;flat in vec4 vQ;flat in float vS;out vec4 o;void main(){
 if(vS>30.){
   vec2 uv=abs(vM.x)>.5?vL.zy:abs(vM.y)>.5?vL.xz:vL.xy;
   vec4 bl=texture(uZweig,vec3(uv,vS-31.));
   if(bl.a<.32)discard;
   o=vec4(shade(vC.rgb*(.42+1.26*bl.r),vN,vP,.8,0.),1.);return;
 }
 vec3 N;vec4 t=ober(max(vS-1.,0.),vL,vM,vS>11.5?.3:.125,N);float e=vC.a;if(e<0.)e*=t.g*1.5;vec3 R=rot(vQ,N);
 if(vS<0.)R=normalize(cross(dFdx(vP),dFdy(vP)));
 o=vec4(shade(vC.rgb*t.r*2.1,R,vP,.95,e),1.);}`;
const VS_BO=FSH+CUBE+PALU+`uniform float uBruch;uniform float uLa[${PAL.length}];out vec3 vL;flat out vec3 vM;flat out vec4 vQ;flat out float vS;layout(location=0)in vec3 v;layout(location=1)in vec3 n;layout(location=2)in vec4 p;uniform mat4 uVP;uniform vec3 uP;uniform vec4 uQ;uniform float uSk;out vec3 vP;out vec4 vC;flat out vec3 vN;
float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
void main(){
 int m=int(p.w);
 vec3 a=p.xyz+v;
 bool blatt=m==16||m==23||m==27||m==28;
 if(blatt){
    vec3 jit=vec3(h(p.xyz),h(p.yzx+7.),h(p.zxy+13.))-.5;
    a+=v*1.32-n*.49+jit*.69;
 }else if(uBruch>.5){
   vec3 grid=floor(a*4.+.5);
   a+=(vec3(h(grid),h(grid+13.),h(grid+19.))-.5)*.24;
 }
 vP=uP+rot(uQ,a*uSk);vN=rot(uQ,n);vL=(p.xyz+v+.5)*(uSk<.5?.2:1.);vM=n;vQ=uQ;vS=1.+uLa[m];
 if(blatt){vS=m==16||m==23?32.:31.;vL=v+.5;}
 vC=vec4(uPal[m]*(1.+(h(floor(p.xyz)+7.)-.5)*(uSk<.5?.03:.1)),uMat[m]);gl_Position=uVP*vec4(vP,1.);}`;
const FS_Z=FSH+'void main(){}';
const VS_PT=FSH+`layout(location=0)in vec4 p;layout(location=1)in vec4 c;uniform mat4 uVP;uniform float uH;out vec4 vC;void main(){vC=c;gl_Position=uVP*vec4(p.xyz,1.);gl_PointSize=min(p.w*uH/max(gl_Position.w,.1),900.);}`;
const FS_PT=FSH+`in vec4 vC;out vec4 o;void main(){vec2 d=gl_PointCoord*2.-1.;float r=dot(d,d);if(r>1.)discard;o=vec4(vC.rgb,vC.a*(1.-r)*(1.-r*.4));}`;
const VS_SK=FSH+`out vec2 u;void main(){u=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(u,1.,1.);}`;
const FS_SK=FSH+LIGHT+`in vec2 u;uniform vec3 uR,uU,uF;uniform float uT;out vec4 o;float fb(vec2 p){return vn(p)*.5+vn(p*2.1+3.)*.27+vn(p*4.3+7.)*.15+vn(p*8.7)*.08;}
void main(){vec3 d=normalize(uF+uR*u.x+uU*u.y),c=sky(d);if(d.y>.01){vec2 p=d.xz/(d.y+.12)*2.2+vec2(uT*.012,uT*.004);float k=fb(p),q=fb(p+uSun.xz*.22),m=smoothstep(.50,.72,k)*smoothstep(.01,.16,d.y);vec3 w=mix(uA1*1.15,uHo*.55+uSC*.38,clamp(.55+(k-q)*3.2,0.,1.));c=mix(c,w,m*.85);
 float s=h3(floor(d*190.));c+=smoothstep(.9965,1.,s)*(1.-m)*max(0.,.13-uZe.y)*9.*smoothstep(.05,.3,d.y);}o=vec4(tone(c),1.);}`;
// Treffermarke und Schadensrand laufen im Shader, weil Browser-Ebenen beim ersten Einblenden ruckeln
const FS_OV=FSH+`in vec2 u;uniform vec4 uV;out vec4 o;void main(){vec2 p=abs(u*uV.zw*.5);float m=max(p.x,p.y),h=(abs(p.x-p.y)<1.6&&m>5.&&m<13.)?uV.x:0.;float v=smoothstep(.45,1.5,length(u))*uV.y;o=h>1.?vec4(1.,.36,.2,1.):h>0.?vec4(1.,1.,1.,h):vec4(.45,.02,.02,v);}`;
