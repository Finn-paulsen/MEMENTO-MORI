'use strict';
// Die Baumliste dient nur der Darstellung. Die Weltzellen bleiben maßgeblich.
const stammPlan=new Map(),waldGruppen=new Map(),bruchRaster=new Map();
function baumForm(x,y,z,h,art,breite){
  const t={x,y,z,h,art,breite};
  for(let a=0;a<breite;a++)for(let b=0;b<breite;b++)stammPlan.set((z+b)*W+x+a,t);
  const k=(z>>6)*32+(x>>6);
  if(!waldGruppen.has(k))waldGruppen.set(k,{x:(x>>6)*64,z:(z>>6)*64,baeume:[],neu:true});
  waldGruppen.get(k).baeume.push(t);
}
function naturNeu(x0,y0,z0,x1,y1,z1){
  for(let z=(z0-10)>>6;z<=(z1+10)>>6;z++)for(let x=(x0-10)>>6;x<=(x1+10)>>6;x++){
    const g=waldGruppen.get(z*32+x);if(g)g.neu=true;
  }
}
// Ein Bit pro entferntem Voxel, nur in betroffenen 32er Blöcken.
function bruchMerken(x,y,z){
  const k=((y>>5)*CD+(z>>5))*CW+(x>>5);
  let r=bruchRaster.get(k);
  if(!r){r=new Uint32Array(1024);bruchRaster.set(k,r)}
  r[(y&31)*32+(z&31)]|=1<<(x&31);
}
// Ein gemeinsamer Eckpuffer statt 32 Tabellenzugriffen pro Fläche.
// Auch die Nachbarzellen am Blockrand einbeziehen, damit Brüche nahtlos bleiben.
function bruchFeld(c){
  if(!bruchRaster.size||c.lod)return null;
  const k=((c.y>>5)*CD+(c.z>>5))*CW+(c.x>>5);
  let e=null;
  for(let dy=-1;dy<=1;dy++)for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
    const r=bruchRaster.get(k+dy*CW*CD+dz*CW+dx);if(!r)continue;
    for(let j=dy<0?31:0;j<=(dy>0?0:31);j++)for(let l=dz<0?31:0;l<=(dz>0?0:31);l++){
      let row=r[j*32+l]&(dx<0?0x80000000:dx>0?1:-1);
      const y=j+dy*32,z=l+dz*32;
      while(row){
        const x=31-Math.clz32(row&-row)+dx*32;row&=row-1;
        if(V[idx(c.x+x,c.y+y,c.z+z)])continue;
        if(!e){e=bruchFeld.p??=new Uint8Array(35**3);e.fill(0)}
        const i=x+1+35*(z+1+35*(y+1));
        e[i]=e[i+1]=e[i+35]=e[i+36]=e[i+1225]=e[i+1226]=e[i+1260]=e[i+1261]=1;
      }
    }
  }
  return e
}
function gebirgeInit(){
  const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,W,D,0,gl.RED,gl.UNSIGNED_BYTE,HM);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.activeTexture(gl.TEXTURE0)
}
// Einheitsflächen bleiben bei Beschädigung unabhängig, teilen aber ihre Randpunkte.
// a[28..31] kennzeichnet die angerissenen Ecken, key[16..31] den Oberflächentyp.
function naturMesh(c,src,n){
  const dst=naturMesh.buf??=new Uint32Array(2*6*32**3),scale=c.lod?2:1,schaden=bruchFeld(c);
  let count=0;
  for(let i=0;i<n;i+=2){
    const a=src[i],key=src[i+1],m=key&255,d=a>>15&7,ax=d>>1;
    const x=c.x+(a&31)*scale,y=c.y+(a>>5&31)*scale,z=c.z+(a>>10&31)*scale;
    const tower=(m===WHITE||m===RED)&&x>=775&&x<=815&&z>=922&&z<=962&&y>=26&&y<88;
    const hill=m>=ROCK&&m<=FIELD&&d!==2&&(y>=40||x>410&&x<1100&&z>610&&z<1220);
    const stamm=!c.lod&&(m===WOOD||m===BIRCH)&&stammPlan.has(z*W+x);
    const bruch=schaden&&!SOFT[m]&&m!==BED;
    const u=(ax+1)%3,v=(ax+2)%3,w=(a>>18&31)+1,h=(a>>23&31)+1;
    if(!tower&&!stamm&&!bruch&&!(hill&&(w*h>1))&&!(SOFT[m]&&w*h>1)){
      dst[count++]=a;dst[count++]=key;continue
    }
    for(let j=0;j<h;j++)for(let k=0;k<w;k++){
      const b=(a&262143)+(k<<(5*u))+(j<<(5*v));
      let code=tower?1:0,mask=0;
      if(stamm){
        const X=c.x+(b&31),Y=c.y+(b>>5&31),Z=c.z+(b>>10&31),t=stammPlan.get(Z*W+X);
        if(t&&Y>=t.y-1&&Y<=t.y+t.h){
          code=1|((X-t.x)<<1)|((Z-t.z)<<2)|((t.breite-1)<<3)|((Y-t.y+1)<<4)|(t.h<<10);
        }
      }
      if(bruch){
        const X=c.x+(b&31)+(ax===0?d&1:0),Y=c.y+(b>>5&31)+(ax===1?d&1:0),Z=c.z+(b>>10&31)+(ax===2?d&1:0);
        const i=X-c.x+1+35*(Z-c.z+1+35*(Y-c.y+1));
        const du=ax===0?1225:ax===1?35:1,dv=ax===0?35:ax===1?1:1225;
        mask=schaden[i]|schaden[i+du]<<1|schaden[i+dv]<<2|schaden[i+du+dv]<<3;
      }
      dst[count++]=b|(mask<<28);dst[count++]=key|(code<<16)
    }
  }
  return dst.subarray(0,count)
}
const NATUR_VS=`
uniform highp sampler2D uHoehe;
uniform float uWind;
out vec3 vHang;
out float vRiss;
float berg(vec2 p){return textureLod(uHoehe,p/vec2(2048.,3072.),0.).r*255.;}
vec3 zufall(vec3 p){
  p=fract(p*vec3(.1031,.103,.0973));
  p+=dot(p,p.yxz+33.33);
  return fract((p.xxy+p.yxx)*p.zyx);
}
`;
const NATUR_FORM=`
 uint mat=vK&255u,code=vK>>16;
 vec3 raster=vP;
 vHang=vec3(0.);
 vRiss=float((a.x>>(28+int(c.x+2.*c.y)))&1u);
 if(mat>=2u&&mat<=11u&&vP.y>23.){
   vec2 p=vP.xz;
   float h=berg(p),delta=h-vP.y;
   float umfeld=1.-smoothstep(255.,338.,length(p-vec2(744.,938.)));
   float k=max(umfeld*smoothstep(23.,31.,vP.y),smoothstep(40.,48.,vP.y));
   k*=1.-smoothstep(2.65,7.,abs(delta));
   if(k>.001){
     float r=1.35;
     vec2 dx=vec2(r,0.),dz=dx.yx;
     vec4 hs=vec4(berg(p-dx),berg(p+dx),berg(p-dz),berg(p+dz));
     
     float mean=mix(h,dot(hs,vec4(.25)),.54);
     float err=mean-vP.y;
     vec2 gradient=vec2(hs.y-hs.x,hs.w-hs.z)/(2.*r);
     float steep=smoothstep(.88,2.4,length(gradient));
     float amount=steep*k/(1.+dot(gradient,gradient));
     vP.xz-=clamp(gradient*err*amount,vec2(-.83),vec2(.83));
     vP.y+=clamp(err,-1.85,1.85)*k*(1.-steep*.72);
     vP.y+=.21*k*smoothstep(47.,66.,vP.y)*sin(p.x*.62+sin(p.y*.35)*2.7);
     vHang=normalize(vec3(hs.x-hs.y,2.*r,hs.z-hs.w))*k;
   }
 }else if(mat==16u||mat==23u||mat==27u||mat==28u){
   vec3 mid=uOff+(b+.5)*uS;
   vec3 seed=zufall(mid+vN*.39);
   bool pine=mat==16u||mat==23u;
   vec3 n=normalize(vN+(seed-.5)*1.58);
   vec3 right=normalize(cross(n,abs(n.y)>.96?vec3(1,0,0):vec3(0,1,0)));
   vec3 up=cross(n,right);
   vec2 uv=c-.5;
   float angle=(seed.x-.5)*(pine?2.45:5.);
   uv=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*uv;
   float size=(pine?2.47:2.41)*(.82+.53*seed.y)*uS;
   vP=mid+uS*(vN*.21+(seed-.5)*.81)+size*(right*uv.x+up*uv.y);
   if(pine){
     vP.y-=size*(uv.y*.14+.13);
     vP.xz+=.42*n.xz;
   }else{
     vP.xz+=.83*sin(mid.y*.51+mid.zx*.42);
     vP.y+=.64*cos(mid.x*.58+mid.z*.44);
   }
   vP.xz+=vec2(.18,.087)*sin(uWind*1.52+mid.x*.15+mid.z*.12+seed.x*.8)*(.65+c.y);
   vN=normalize(n+vec3(0.,.56,0.));
 }else if((mat==14u||mat==26u)&&code!=0u){
   vec2 cell=uOff.xz+b.xz;
   float width=1.+float((code>>3)&1u),height=float(code>>10);
   vec2 base=cell-vec2((code>>1)&1u,(code>>2)&1u)+width*.5;
   float dy=float((code>>4)&63u)-1.+o.y;
   float f=clamp(dy/height,0.,1.);
   vec2 rel=vP.xz-base;
   float lean=base.x*.713+base.y*.323;
   vec2 drift=vec2(sin(lean+f*2.),cos(lean*.53+f*2.7))*f*1.12;
   float radius=width*(.47-.28*f+.17*exp(-max(0.,dy)*.94));
   vP.xz=base+drift+rel/max(.001,length(rel))*radius*min(1.,length(rel)*2.);
   vHang=vec3(rel.x,0.,rel.y);
 }else if(code==1u&&(mat==31u||mat==24u)){
   vec2 radial=vP.xz-vec2(795.5,942.5);
   float r=11.5+7.*pow(abs(vP.y-70.5)/46.,2.);
   float dist=length(radial),mid=r-1.05;
   float target=mid+clamp((dist-mid)*3.,-1.05,1.05);
   vP.xz+=radial/max(dist,.01)*(target-dist)*.94;
 }
 if(vRiss>.5)vP+=(zufall(raster)-.5)*(mat==14u||mat==15u?vec3(.74,.31,.34):vec3(.59));
`;
const NATUR_FS=`
uniform mediump sampler2DArray uZweig;
in vec3 vHang;
in float vRiss;
`;
const NATUR_BLATT=`
 if(m==16u||m==23u||m==27u||m==28u){
   bool pine=m==16u||m==23u;
   vec4 bl=texture(uZweig,vec3(vU,pine?1.:0.));
   if(bl.a<.35)discard;
   float sunward=pow(max(0.,dot(normalize(vP-uCam),uSun)),4.);
   vec3 tint=uPal[m]*mix(vec3(.61,.71,.46),vec3(1.12,1.13,.77),vn(vP.xz*.19));
   float lum=(.29+1.52*bl.r)*(.84+.46*ao)*(1.+sunward*.67);
   o=vec4(shade(tint*lum,vN,vP,.72+.25*bl.r,0.),1.);return;
 }
`;
const NATUR_FELS=`
 if(m>=2u&&m<=11u&&dot(vHang,vHang)>.0001){
   float k=min(length(vHang),1.);
   vec3 norm=normalize(vHang);
   N=normalize(mix(N,norm+(N-vN)*.26,k));
   ao=mix(ao,.965,k);
   float hoch=smoothstep(42.,56.,vP.y);
   if(hoch>0.){
     vec2 st=vec2(vP.x+.69*vP.z,vP.y+.17*vP.x-.08*vP.z);
     float gross=vn(st*.048)+.42*vn(vP.xz*.123);
     float fels=vn(st*.21+gross*2.)*.55+.3*vn(st*.52)+.15*vn(st*1.62);
     float bank=vn(vec2(st.x*.065,st.y*.88+gross*2.));
     vec2 seam=vec2(vP.x-.71*vP.z+vP.y*.32,st.y+.31*vP.z);
     float cut=vn(seam*.37+gross*.58)*.58+.29*vn(st*.76)+.13*vn(seam*2.7);
     float fault=1.-smoothstep(.007,.062,abs(cut-.47));
     vec2 rockUV=vec2(vP.x*.81-vP.z*.65,vP.y+.17*vP.x);
     float vein=vn(rockUV*vec2(.125,.33)+vec2(gross*1.3,bank*.17));
     float crack=1.-smoothstep(.02,.19,abs(vein-.53)+.14*(cut-.5));
     float scree=vn(seam*2.)*.62+.38*vn(vP.xz*.87+vP.y);
     fels=.58*fels+.42*cut;
     float snow=smoothstep(69.,80.,vP.y+18.*(gross-.69)+7.*fels+4.*scree+5.*(vein-.5)-21.*(1.-norm.y));
     vec3 stone=mix(vec3(.094,.087,.083),vec3(.38,.363,.33),fels*.79+bank*.21);
     stone*=(.48+.38*gross+.19*bank+.49*scree)*(1.-.146*fault*bank)*(1.-.31*crack+.29*(vein-.5));
     float ledge=smoothstep(.52,.97,norm.y)*(1.-smoothstep(54.,72.,vP.y));
     stone=mix(stone,vec3(.118,.14,.059)*(.56+scree),ledge*.77);
     N=normalize(N+k*hoch*(1.-snow*.89)*vec3(cut-.5,scree-.5,fels-.5)*.72);
     vec3 ice=vec3(.79,.834,.86)*(.82+.27*fels);
     c=mix(c,mix(stone,ice,snow),hoch*k);
     e=mix(e,-.044,snow*k);
   }
 }
 if((m==14u||m==26u)&&(vK>>16)!=0u&&abs(vN.y)<.5){
   vec3 radial=normalize(vHang+vec3(.0001));
   float ridge=vn(vP.xz*6.7+vP.y*.18);
   N=normalize(radial+.28*(N-vN));
   if(m==26u){
     float scar=vn(vec2(vP.x+vP.z,vP.y*7.));
     c=vec3(.56,.51,.425)*(.71+.36*ridge)*(1.-.84*smoothstep(.64,.83,scar));
   }else c=vec3(.133,.078,.043)*(.54+ridge)*(.54+t.r);
 }
`;
const NATUR_BRUCH=`
 if(vRiss>.001){
   vec3 fn=normalize(face+vec3(.000001));
   vec2 uv=vec2(vP.x+.613*vP.z,vP.y-.486*vP.z);
   float grit=vn(uv*16.)*.48+vn(uv*7.6)*.32+vn(uv*3.1)*.2;
   float edge=smoothstep(.17,.83,vRiss+.6*(grit-.5));
   float chip=vn(uv*4.+grit);
   vec3 frisch=vec3(.39,.355,.30);
   if(m==17u)frisch=vec3(.422,.178,.085);
   if(m==14u||m==15u||m==25u)frisch=vec3(.67,.415,.213)*(.4+vn(uv*vec2(1.4,29.)));
   if(m==19u||m==35u)frisch=vec3(.34,.37,.38);
   if(m<=13u)frisch=vec3(.172,.127,.089);
   frisch*=(.27+1.12*grit)*(.68+.65*chip);
   c=mix(c,frisch,edge*.93);
   N=normalize(mix(N,fn,edge*.91)+edge*.23*vec3(grit-.5,chip-.5,.5-grit));
   ao=mix(ao,.56+.42*chip,edge);
 }
`;

// Verjüngte, verzweigte Äste und Wurzelanläufe pro 64er Waldstück.
let astP,astZ;
function astInit(){
  const vs=FSH+`layout(location=0)in vec3 pos;layout(location=1)in vec3 nor;
    layout(location=2)in float hell;uniform mat4 uVP;out vec3 vP,vN;out float f;
    void main(){vP=pos;vN=nor;f=hell;gl_Position=uVP*vec4(vP,1.);}`;
  astP=prog(vs,FSH+LIGHT+`in vec3 vP,vN;in float f;out vec4 o;
    void main(){
      vec3 a=mix(vec3(.104,.061,.034),vec3(.39,.347,.296),f);
      float b=vn(vec2(vP.x+vP.z,vP.y*.18)*10.);
      o=vec4(shade(a*(.58+.74*b),normalize(vN),vP,.82,0.),1.);
    }`);
  astZ=prog(vs,FS_Z)
}
function astBau(g){
  const vs=[],ix=[];
  function holm(A,B,r,s,f){
    const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],d=Math.hypot(dx,dz)||.001,l=Math.hypot(d,dy);
    const X=dz/d,Z=-dx/d,base=vs.length/7;
    for(let i=0;i<5;i++){
      const a=i*1.256637,c=Math.cos(a),q=Math.sin(a);
      const x=X*c+dy*Z*q/l,y=d*q/l,z=Z*c-dy*X*q/l;
      vs.push(A[0]+x*r,A[1]+y*r,A[2]+z*r,x,y,z,f,B[0]+x*s,B[1]+y*s,B[2]+z*s,x,y,z,f);
      const j=base+i*2,k=base+(i+1)%5*2;
      ix.push(j,k,j+1,k,k+1,j+1);
    }
  }
  for(const t of g.baeume){
    const {x,y,z,h,breite:w,art}=t,X=x+w*.5,Z=z+w*.5,pine=art===1;
    const seed=X*.713+Z*.323,f=art===2?.71:0;
    for(let i=0;i<(pine?26:14);i++){
      const a=i*2.39996+seed,b=(pine?.26:.48)+i*(pine?.026:.033);
      const h0=Math.floor(b*h),m=V[idx(x,y+h0,z)];
      if(m!==WOOD&&m!==BIRCH)continue;
      const A=[X+Math.sin(seed+b*2)*b*1.12,y+h0,Z+Math.cos(seed*.53+b*2.7)*b*1.12];
      const len=pine?1.26+5.25*(1-b):3.2+1.32*Math.sin(i+seed);
      const rise=pine?-.45:2.4+1.6*Math.cos(i);
      const B=[X+Math.cos(a)*len,y+h0+rise,Z+Math.sin(a)*len];
      let ok=false;
      for(let j=0;j<4;j++){
        const l=.5+j*.14;
        if(SOFT[V[idx(Math.floor(X+Math.cos(a)*len*l),Math.floor(y+h0+rise*l+1),Math.floor(Z+Math.sin(a)*len*l))]]){ok=true;break}
      }
      if(!ok)continue;
      const C=[(A[0]+B[0])*.5,(A[1]+B[1])*.5-(pine?.31:.58),(A[2]+B[2])*.5];
      holm(A,C,pine?.123:.24,.089,f);
      holm(C,B,.10,.018,f*.6);
      if(!pine||i%2===0)holm(C,[B[0]-Math.sin(a)*1.5,B[1]+1.13,B[2]+Math.cos(a)*1.5],.083,.014,f*.45)
    }
    for(let i=0;i<6;i++){
      const a=i*1.047+seed,m=V[idx(x,y,z)];
      if(m!==WOOD&&m!==BIRCH)break;
      const U=X+Math.sin(a)*w*1.18,T=Z+Math.cos(a)*w*1.18;
      if(!V[idx(Math.floor(U),y-1,Math.floor(T))])continue;
      holm([X,y+1.15,Z],[U,y-.16,T],w*.26,.08,f*.25)
    }
  }
  g.neu=false;g.n=ix.length;if(!g.n)return;
  if(!g.vao){
    g.vao=gl.createVertexArray();g.v=gl.createBuffer();g.i=gl.createBuffer();
    gl.bindVertexArray(g.vao);gl.bindBuffer(gl.ARRAY_BUFFER,g.v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.i);
    for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?1:3,gl.FLOAT,false,28,i*12)}
  }
  gl.bindVertexArray(g.vao);gl.bindBuffer(gl.ARRAY_BUFFER,g.v);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vs),gl.STATIC_DRAW);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(ix),gl.STATIC_DRAW);
}
function astDraw(shadow,raus){
  const p=shadow?astZ:astP;
  gl.useProgram(p.p);
  if(shadow)gl.uniformMatrix4fv(p.u.uVP,false,LVP);else common(p);
  gl.disable(gl.CULL_FACE);
  for(const g of waldGruppen.values()){
    const dx=g.x+32-cx0,dz=g.z+32-cz0;
    if(dx*dx+dz*dz>270*270||raus&&raus(g.x-8,0,g.z-8,124))continue;
    if(g.neu)astBau(g);
    if(g.n){gl.bindVertexArray(g.vao);gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_INT,0)}
  }
  gl.enable(gl.CULL_FACE)
}
