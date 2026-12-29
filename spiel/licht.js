'use strict';
/* Raumlicht: Tageslicht, Lampen und Sonnenflecken breiten sich Zelle für Zelle (50 cm) auf der Grafikkarte aus.
   Wer ein Loch in eine Wand schlägt, lässt Licht herein. Dazu die Oberflächen der Materialien, beim Start auf der Grafikkarte gemalt. */
const LZ=192,LY=80,LSP=10,LRE=8,LCH=12; // Zellen je Seite, Höhe, Kacheln im Atlas, Chunks je Seite
const LI={on:false,cx:1e9,cz:1e9,sx:0,sz:0,q:new Set(),t:[],f:[],k:0,buf:new Uint8Array(16*16*16*4),bel:1,offen:1,warm:0,n:3};
const LICHTG=`uniform highp sampler2D uLA,uLB;uniform vec4 uLO;uniform float uBel;
float tagl(){return mix(1.,.42,smoothstep(.2,.6,uZe.b));}
void raum(vec3 p,out vec3 la,out vec2 sb){la=vec3(0.);sb=vec2(1.,0.);if(uLO.y<.5)return;vec2 g=(p.xz-uLO.xz)*.5;vec2 e=abs(g-${LZ/2}.);float f=1.-smoothstep(${LZ/2-18}.,${LZ/2-3}.,max(e.x,e.y));if(f<=0.)return;
 float y=clamp(p.y*.5-.5,0.,${LY-1.01}),i=floor(y);g=clamp(g,.5,${LZ-.5});const vec2 s=vec2(${LZ*LSP}.,${LZ*LRE}.);
 vec2 a=(vec2(mod(i,${LSP}.),floor(i/${LSP}.))*${LZ}.+g)/s,b=(vec2(mod(i+1.,${LSP}.),floor((i+1.)/${LSP}.))*${LZ}.+g)/s;float k=y-i;
 vec4 A=mix(textureLod(uLA,a,0.),textureLod(uLA,b,0.),k);vec2 B=mix(textureLod(uLB,a,0.).rg,textureLod(uLB,b,0.).rg,k);
 if(A.a<.00005){sb=vec2(1.-f*.6,0.);return;}la=A.rgb/A.a*f;sb=mix(vec2(1.,0.),min(B/A.a,1.),f);}
`;
const FS_LP=()=>FSH+LIGHT+`uniform highp sampler3D uOc;uniform ivec4 uSh2;uniform ivec2 uOr;uniform vec4 uInj[12];uniform vec3 uInC[12];layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
vec4 occ(ivec3 c){if(c.y<0)return vec4(0,0,0,1);if(c.y>=${LY})return vec4(0);return texelFetch(uOc,ivec3((c.x+uOr.x)%${LZ},c.y,(c.z+uOr.y)%${LZ}),0);}
void hol(ivec3 c,out vec4 a,out vec2 b){c.xz+=uSh2.xy;if(c.y<0){a=vec4(0);b=vec2(0);return;}if(c.y>=${LY}||c.x<0||c.z<0||c.x>=${LZ}||c.z>=${LZ}){a=vec4(0,0,0,1);b=vec2(1,0);return;}
 ivec2 t=ivec2(c.y%${LSP},c.y/${LSP})*${LZ}+c.xz;a=texelFetch(uLA,t,0);b=texelFetch(uLB,t,0).rg;}
void main(){ivec2 f=ivec2(gl_FragCoord.xy),t=f/${LZ};ivec3 c=ivec3(f.x%${LZ},t.y*${LSP}+t.x,f.y%${LZ});vec4 oc=occ(c);bool zu=oc.a>.9;
 vec3 m=vec3(0),s=vec3(0);vec2 mb=vec2(0),sb=vec2(0);float n=0.,nl=0.,oben=0.;const ivec3 N[6]=ivec3[6](ivec3(1,0,0),ivec3(-1,0,0),ivec3(0,1,0),ivec3(0,-1,0),ivec3(0,0,1),ivec3(0,0,-1));
 for(int i=0;i<6;i++){vec4 a;vec2 b;hol(c+N[i],a,b);if(i==2)oben=b.r;if(a.a>.5){m=max(m,a.rgb);s+=a.rgb;mb=max(mb,b);sb+=b;n+=1.;}else{if(zu){s+=a.rgb;sb+=b;n+=a.a;}nl=max(nl,dot(vec3(-N[i]),uSun));}}

 // Volle Zellen tragen den Mittelwert ihrer Nachbarn mit winzigem Gewicht, damit Ecken nicht schwarz ausfransen
 if(zu){float w=n>.9?.02:n>.01?.002:0.;o0=vec4(s/max(n,.001)*w,w);o1=vec4(sb/max(n,.001)*w,0.,1.);return;}
 n=max(n,1.);vec3 L=.94*(m*.6+s/n*.4);vec2 B=vec2(.93,.90)*(mb*.62+sb/n*.38);if(oben>.998)B.r=1.;
 vec3 p=vec3(vec2(c.xz+uOr)*2.+1.,float(c.y)*2.+1.).xzy;
 if(oc.a>.2){float k=(oc.r>oc.g*2.||oc.b>oc.r)?1.:lamp(p)*tagl();L=max(L*.92,oc.rgb*oc.rgb*4.*k);if(B.r<1.)B.r*=.92;}
 for(int i=0;i<12;i++){if(uInj[i].w<=0.)break;vec3 d=abs(uInj[i].xyz-p);if(max(d.x,max(d.y,d.z))<uInj[i].w)L=max(L,uInC[i]);}
 if(nl>.05){vec3 q=(uLVP*vec4(p,1.)).xyz*.5+.5;vec2 e=abs(q.xy-.5);if(max(e.x,e.y)<.47)B.g=max(B.g,nl*texture(uSh,vec3(q.xy,q.z-.002)));else{vec4 a;vec2 b;hol(c,a,b);B.g=max(B.g,b.g);}}
 o0=vec4(L,1.);o1=vec4(B,0.,1.);}`;
/* ---------------------------------------------------------------- Materialien */
const LAGE=new Float32Array(PALN());function PALN(){return 65}
const FS_MA=()=>FSH+`uniform int uL;in vec2 t;out vec4 o;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float N(vec2 p,float P){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(mod(i,P)),h2(mod(i+vec2(1,0),P)),f.x),mix(h2(mod(i+vec2(0,1),P)),h2(mod(i+vec2(1,1),P)),f.x),f.y);}
float F(vec2 u,float P){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*N(u*P+float(i)*7.,P);P*=2.;a*=.5;}return s/.97;}
float N2(vec2 u,vec2 P){vec2 p=u*P,i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h2(mod(i,P)),h2(mod(i+vec2(1,0),P)),f.x),mix(h2(mod(i+vec2(0,1),P)),h2(mod(i+vec2(1,1),P)),f.x),f.y);}
vec3 Vo(vec2 u,float P){vec2 p=u*P,i=floor(p),f=p-i;float a=9.,b=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),c=mod(i+g,P);vec2 r=g+vec2(h2(c),h2(c+71.))*.8+.1-f;float d=length(r);if(d<a){b=a;a=d;id=h2(c+13.);}else b=min(b,d);}return vec3(a,b-a,id);}
// Höhe, Helligkeit (.5 = unverändert), Glanz
vec3 M(vec2 u){vec2 p=u*8.;float g=F(u,8.),f=N(u*256.,256.);
 if(uL==1){float r=floor(u.y*24.);vec2 q=vec2(u.x*8.+mod(r,2.)*.5,u.y*24.);vec2 c=floor(q),e=min(fract(q),1.-fract(q))*vec2(25.,8.33);c.x=mod(c.x,8.);float w=min(e.x,e.y)+(N(u*96.,96.)-.5)*.7,k=smoothstep(.35,1.,w),i=h2(c+3.);
  return vec3(k*(.75+.25*N(u*64.,64.))+f*.06,mix(.66+.1*f,.36+.26*i+.10*(g-.5)+.05*f,k),k*.25);}
 if(uL==2){
  float row=floor(p.y),seed=h2(vec2(row,7.)),x=fract(u.x+seed),y=fract(p.y);
  vec2 edge=min(vec2(x,y),1.-vec2(x,y));
  float bevel=smoothstep(.002,.009,min(edge.x,edge.y*.125));
  vec2 knot=vec2((x-.18-.62*h2(vec2(42.,row)))*8.,y-.31-.35*h2(vec2(row,1.)));
  float r=length(knot*vec2(.57,1.))+.5*step(.61,h2(vec2(3.,row)));
  float bend=knot.y*exp(-r*r*5.)*.071;
  vec2 uv=u+vec2(0.,bend+.016*N2(u,vec2(4.,15.))+.003*g);
  float grain=N2(uv,vec2(5.,114.)),hair=N2(uv,vec2(17.,234.));
  float ring=sin(uv.y*364.42475+grain*3.+g*6.);
  float dark=(1.-smoothstep(.055,.108,r))*.29+(1.-smoothstep(.08,.38,r))*(.06+.05*sin(76.*r));
  float v=.315+.125*seed+.12*grain+.077*hair+.039*ring+.048*f-dark;
  return vec3(bevel*.39+v*.49,mix(.115,v,bevel),.14+.16*grain);
 }
 if(uL==3){float a=smoothstep(.35,.75,F(u+.3,4.)),q=N2(u,vec2(24.,3.)),b=min(min(u.x,1.-u.x),min(u.y,1.-u.y))*200.,k=smoothstep(.4,1.3,b);vec2 l=abs(abs(u-.5)-.25);float lo=length(l)*200.;float d=smoothstep(3.2,2.4,lo);vec3 v=Vo(u,48.);float po=smoothstep(.16,.08,v.x)*step(.72,v.z);
  return vec3(k*.9+f*.05+g*.08-d*.5-po*.3,(.42+.13*g-.09*a*q+.04*f)*mix(.62,1.,k)*(1.-d*.45)*(1.-po*.35),.25+.3*a);}
 if(uL==4){float a=N(u*96.,96.),b=N(u*48.+9.,48.),s=smoothstep(.62,.8,F(u+.6,4.));vec3 v=Vo(u,5.);float r=smoothstep(.016,.0,v.y)*smoothstep(.60,.70,F(u+.1,4.));
  return vec3(a*.35+b*.25-r*.4,.47+.05*a-.07*s+.04*(g-.5)-r*.2,.05);}
 if(uL==5){vec2 q=fract(u*vec2(2.,2.)),e=min(q,1.-q)*100.;float b=min(e.x,e.y),k=smoothstep(.5,1.4,b);vec2 n=vec2(mod(u.x*200.,12.5)-6.25,mod(u.y*200.,12.5)-6.25);float ra=(min(e.x,e.y)<9.)?smoothstep(1.5,.9,length(n)):0.;float s=N2(u,vec2(8.,256.)),r=smoothstep(.55,.72,F(u+.4,6.));
  return vec3(k*.6+ra*.35+s*.03+r*f*.08,(.45+.07*s+.05*g)*mix(.5,1.,k)*(1.-.22*r)+ra*.05,(.8-.55*r)*k);}
 if(uL==6){vec3 v=Vo(u,64.),r=Vo(u+g*.02,3.);float c=smoothstep(.022,.004,r.y)*step(.45,N(u*6.,6.));float s=smoothstep(.5,.75,F(u+.2,4.));
  return vec3((1.-v.x)*.4-c*.6,.40+.22*v.z*(1.-v.x)+.09*(g-.5)-c*.22-s*.08,.12+.5*s);}
 if(uL==7){float r=floor(u.y*12.);vec2 q=vec2(u.x*12.+mod(r,2.)*.5,u.y*12.),c=vec2(mod(floor(q.x),12.),r),l=fract(q);float x=min(l.x,1.-l.x)*16.6,k=smoothstep(.2,.9,x);float i=h2(c+9.);
  return vec3((1.-l.y)*.9*k+.1*sin(l.x*3.14159),(.36+.24*i+.05*f)*mix(.5,1.,k)*mix(1.12,.62,smoothstep(.72,1.,l.y)),.3*k);}
 if(uL==8){vec3 v=Vo(u,22.);float st=smoothstep(.34,.22,v.x)*step(.78,v.z),a=N(u*64.,64.);return vec3(g*.6+a*.25+st*.4,.30+.28*g+.12*a+st*.14,.05);}
 if(uL==9){float a=F(u,6.),b=abs(F(u+.37,5.)-.5)*2.,k=smoothstep(.0,.09,b);float s=N2(u+vec2(0,g*.05),vec2(4.,40.));return vec3(k*.55+a*.6+s*.15,(.33+.24*a+.09*s+.04*f)*mix(.62,1.,k),.12);}
 if(uL==10){
  vec2 uv=u+vec2(.036*g+.009*N2(u,vec2(19.,5.)),0.);
  float line=N2(uv,vec2(84.,6.)),fibre=N2(uv,vec2(202.,21.));
  float fissure=1.-smoothstep(.09,.26,line);
  float v=.29+.18*line+.14*fibre+.1*g+.055*f-.15*fissure;
  return vec3(v*.82-.16*fissure,v,.12+.12*fibre);}
 if(uL==11){vec2 q=u*96.;float a=sin(q.x*6.2832)*sin(q.y*6.2832);return vec3(.5+a*.3,.45+.03*a+.10*(g-.5)+.04*f,0.);}
 if(uL==12){vec3 v=Vo(u,20.);float k=smoothstep(.02,.22,v.y);return vec3(k*.8+f*.05,mix(.22,.36+.26*v.z,k)+.05*f,.12*k);}
 if(uL==13){vec3 v=Vo(u+g*.03,30.),w=Vo(u*1.+.37,44.);float k=1.-smoothstep(.15,.75,v.x),q=1.-smoothstep(.1,.7,w.x);return vec3(max(k*.9*(.5+.5*v.z),q*.55),.15+.36*max(k*(.45+.55*v.z),q*.6*(.5+.5*w.z))+.08*g,.12);}
 if(uL==14){float s=N2(u,vec2(220.,5.)),q=N2(u+.3,vec2(90.,3.)),k=smoothstep(.62,.8,F(u+.2,9.));return vec3(s*.05+f*.02,.42+.08*s+.07*q+.05*g+.10*k,.95-.35*k-.2*s);}
 return vec3(g*.10+f*.025,.465+.07*(g-.5)+.02*f,.7-.25*smoothstep(.45,.7,g));}
void main(){float e=1./512.;vec3 a=M(t),b=M(t+vec2(e,0)),c=M(t+vec2(0,e));float k=uL==0?.5:uL==11?.25:1.2;o=vec4(a.y,a.z,.5-(b.x-a.x)*k,.5-(c.x-a.x)*k);}`;
function materInit(){const L=(l,...m)=>{for(const x of m)LAGE[x]=l};L(1,BRICK);L(2,PLANK,CRATE);L(3,CONC,BED,PULTG,RUSS);L(4,WHITE,BIRCH);L(5,METAL,STEEL,ROST);L(6,ASPH);L(7,ROOF);L(8,DIRT,GRASS,ASH,SAND,HEATH,FIELD);L(9,ROCK);L(10,WOOD,NUSS,NUSS2);L(11,CARPET,LEDER,LEDER2,AERMEL);L(12,GRAVEL,PATH);L(13,LEAF,LEAF2,LEAF3,LEAF4,STRAW);L(1,RUSSB);L(10,CHAR);L(14,GS1,GS2,MESSING,57,62,63);L(5,59);L(11,60);L(0,LEDER,LEDER2);
  const T=gl.createTexture(),P=prog(VS_PP(),FS_MA()),F=gl.createFramebuffer(),v=gl.createVertexArray();gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D_ARRAY,T);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,10,gl.RGBA8,512,512,15);
  gl.bindFramebuffer(gl.FRAMEBUFFER,F);gl.bindVertexArray(v);gl.viewport(0,0,512,512);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.useProgram(P.p);for(let i=0;i<15;i++){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,T,0,i);gl.uniform1i(P.u.uL,i);gl.drawArrays(gl.TRIANGLES,0,3)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindVertexArray(null);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);for(const[k,w]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT]])gl.texParameteri(gl.TEXTURE_2D_ARRAY,k,w);
  const X=gl.getExtension('EXT_texture_filter_anisotropic');if(X)gl.texParameterf(gl.TEXTURE_2D_ARRAY,X.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.activeTexture(gl.TEXTURE0);gl.deleteFramebuffer(F);gl.deleteProgram(P.p)}
// Oberfläche nachschlagen: l örtliche Lage in Voxeln, n Fläche, liefert Helligkeit, Glanz und die gekippte Fläche
const MATG=`uniform mediump sampler2DArray uMa;
vec4 ober(float la,vec3 l,vec3 n,float sk,out vec3 N){vec3 T,B;vec2 u;vec3 a=abs(n);if(a.x>.5){u=l.zy;T=vec3(0,0,1);B=vec3(0,1,0);}else if(a.y>.5){u=l.xz;T=vec3(1,0,0);B=vec3(0,0,1);}else{u=l.xy;T=vec3(1,0,0);B=vec3(0,1,0);}
 vec4 t=texture(uMa,vec3(u*sk,la));vec2 k=(t.ba-.50196)*2.;N=normalize(n+T*k.x+B*k.y);return t;}
`;
/* ---------------------------------------------------------------- Lichtgitter */
function lichtInit(){materInit();if(!PP)return;gl.activeTexture(gl.TEXTURE13);LI.oc=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,LI.oc);gl.texStorage3D(gl.TEXTURE_3D,1,gl.RGBA8,LZ,LY,LZ);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST]])gl.texParameteri(gl.TEXTURE_3D,k,v);
  const T=(f)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texStorage2D(gl.TEXTURE_2D,1,f,LZ*LSP,LZ*LRE);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return x};gl.activeTexture(gl.TEXTURE10);
  for(let i=0;i<2;i++){const a=T(gl.RGBA16F),b=T(gl.RG16F),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,a,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,b,0);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){console.warn('Raumlicht nicht möglich');gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0);return}gl.clearColor(0,1,0,1);gl.clear(gl.COLOR_BUFFER_BIT);LI.t.push([a,b]);LI.f.push(f)}
  gl.clearColor(0,0,0,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0);LI.P=prog(VS_PP(),FS_LP());LI.on=true}
const LEMI=[];
function lichtChunk(c){const B=LI.buf;let o=0;if(!LEMI.length)for(let i=0;i<256;i++)LEMI[i]=i===GLASS?[178,152,112]:i===NEON?[190,28,18]:i===GLUT?[215,95,28]:i===NEONB?[55,130,200]:i===NEONG?[60,200,90]:i===64?[150,150,158]:null;
  for(let z=0;z<32;z+=2)for(let y=0;y<32;y+=2){let i=idx(c.x,c.y+y,c.z+z);for(let x=0;x<32;x+=2,i+=2){let n=0,e=null,g=0;for(let q=0;q<8;q++){const v=V[i+(q&1)+(q&2?W:0)+(q&4?WD:0)];if(!v)continue;if(LEMI[v])e=LEMI[v];else if(v===DGLASS||v===EIS||v===61)g=1;else if(!SOFT[v])n++}
    if(e){B[o]=e[0];B[o+1]=e[1];B[o+2]=e[2];B[o+3]=110}else{B[o]=B[o+1]=B[o+2]=0;B[o+3]=n>(g?6:3)?255:0}o+=4}}
  const m=v=>((v>>1)%LZ+LZ)%LZ;gl.texSubImage3D(gl.TEXTURE_3D,0,m(c.x),c.y>>1,m(c.z),16,16,16,gl.RGBA,gl.UNSIGNED_BYTE,B)}
// c hat Reihenfolge x schnell, dann y, dann z: passt zur 3D-Textur (Breite x, Höhe y, Tiefe z)
const lichtIn=c=>{const x=(c.x>>5)-LI.cx,z=(c.z>>5)-LI.cz;return x>=0&&z>=0&&x<LCH&&z<LCH};
function lichtNeu(c){if(LI.on&&lichtIn(c))LI.q.add(c)}
function lichtBinde(){const t=LI.t[LI.k];gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,t[0]);gl.activeTexture(gl.TEXTURE11);gl.bindTexture(gl.TEXTURE_2D,t[1]);gl.activeTexture(gl.TEXTURE0)}
const injA=new Float32Array(48),injC=new Float32Array(36);
function lichtLauf(){if(!LI.on||!GFX.raum)return;const nx=clamp(Math.floor(cx0/32)-LCH/2,0,CW-LCH),nz=clamp(Math.floor(cz0/32)-LCH/2,0,CD-LCH);
  if(nx!==LI.cx||nz!==LI.cz){const ax=LI.cx,az=LI.cz,weit=Math.abs(nx-ax)>=LCH||Math.abs(nz-az)>=LCH;LI.sx=weit?9999:(nx-ax)*16;LI.sz=weit?9999:(nz-az)*16;LI.cx=nx;LI.cz=nz;if(weit){LI.q.clear();LI.warm=70}for(const c of LI.q)if(!lichtIn(c))LI.q.delete(c);
    for(let z=nz;z<nz+LCH;z++)for(let x=nx;x<nx+LCH;x++)if(weit||x<ax||z<az||x>=ax+LCH||z>=az+LCH)for(let y=0;y<CH;y++)LI.q.add(chunks[(y*CD+z)*CW+x])}
  gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_3D,LI.oc);
  if(LI.q.size){const t=performance.now();let n=0;for(const c of LI.q){LI.q.delete(c);lichtChunk(c);if(++n&&performance.now()-t>(LI.warm>0?8:1.2))break}}
  const P=LI.P,u=P.u;gl.useProgram(P.p);common(P);gl.uniform1i(u.uOc,13);gl.uniform2i(u.uOr,LI.cx*16,LI.cz*16);let n=0;injA.fill(0);const inj=(x,y,z,r,c)=>{if(n<12){injA.set([x,y,z,r],n*4);injC.set(c,n*3);n++}};
  const fl=performance.now()*.001;for(const l of feuLi)inj(l.x,l.y+2,l.z,2.2+Math.min(3,l.n*.03),[1.5,.66,.18].map(v=>v*(1+.22*Math.sin(fl*11+l.x)+.12*Math.sin(fl*23+l.z))));for(const l of werkLicht())inj(l[0],l[1],l[2],2,l.slice(4).map(v=>v*.8));for(const l of lights)if(l.r>18)inj(l.x,l.y,l.z,2.5,l.c.map(v=>v*l.life/l.max*.8));
  gl.uniform4fv(u.uInj,injA);gl.uniform3fv(u.uInC,injC);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.viewport(0,0,LZ*LSP,LZ*LRE);gl.bindVertexArray(ptV);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shT);
  let k=LI.n;if(LI.warm>0){k=10;LI.warm-=k}for(let i=0;i<k;i++){lichtBinde();gl.bindFramebuffer(gl.FRAMEBUFFER,LI.f[1-LI.k]);gl.uniform4i(u.uSh2,LI.sx,LI.sz,0,0);LI.sx=LI.sz=0;gl.drawArrays(gl.TRIANGLES,0,3);LI.k=1-LI.k}
  lichtBinde();gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
  // Augen gewöhnen sich: zufällige Blicke nach oben schätzen, wie viel Himmel zu sehen ist
  {const a=Math.random()*6.283,b=.25+Math.random()*.75,q=Math.sqrt(1-b*b),h=ray(cx0,cy0,cz0,Math.cos(a)*q||1e-4,b,Math.sin(a)*q||1e-4,90);LI.offen+=((h&&!SOFT[h.m]?0:1)-LI.offen)*.025;LI.bel=1+.35*(1-sstep(.05,.6,LI.offen))}}
function lichtU(P){const u=P.u;if(u.uLO)gl.uniform4f(u.uLO,LI.cx*32,LI.on&&GFX.raum&&krLI?1:0,LI.cz*32,0);if(u.uBel)gl.uniform1f(u.uBel,GFX.raum?LI.bel:1)}
