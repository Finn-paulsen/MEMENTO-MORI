'use strict';
/* Laub: bewegte Blattbüschel auf den Außenseiten der Laubwürfel nahe der Kamera. Fällt ein Würfel weg, fällt auch sein Büschel weg */
const LBT=new Map(),LBMAX=9000,lbBuf=new Float32Array(LBMAX*4);let P_LB=null,lbTex=null,lbBase=null,lbF=0;const LBR=170;
function laubMalen(){const n=256,A=new Uint8Array(n*n*4*2);for(let k=0;k<2;k++){const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d',{willReadFrequently:true});let s=91+k*7;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
    // Zweige in einer kachelunabhängigen Maske. y=0 ist der untere Rand im Shader.
    const strich=(x,y,u,v,w,l)=>{
      g.lineWidth=w;g.strokeStyle='rgb('+l+','+l+','+l+')';
      g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
    };
    g.lineCap='round';
    if(k===1){
      for(let j=0;j<7;j++){
        const angle=(j-3)*.417+.09*r(),len=142-19*r();
        const cx=125+9*r(),cy=78+14*r(),dx=Math.sin(angle),dy=Math.cos(angle);
        strich(cx,cy,cx+dx*len,cy+dy*len,4,65);
        for(let i=0;i<19;i++){
          const t=i/19,b=angle+(i%2?1:-1)*(.78+.36*r()),l=(1-t*.84)*(39+17*r());
          const x=cx+dx*len*t,y=cy+dy*len*t,ex=Math.sin(b),ey=Math.cos(b);
          strich(x,y,x+ex*l,y+ey*l,2.4,97);
          for(let a=0;a<11;a++){
            const h=a*l/11,c=b+(a%2?1:-1)*(.32+r()*.86),d=5+11*r();
            strich(x+ex*h,y+ey*h,x+ex*h+Math.sin(c)*d,y+ey*h+Math.cos(c)*d,1.72,Math.floor(61+112*r()+46*t))
          }
        }
      }
      
    }else{
      for(let i=0;i<12;i++){
        const a=i*2.39996,l=45+55*r(),x=128+Math.cos(a)*l,y=128+Math.sin(a)*l;
        strich(128,128,x,y,2,63);
        for(let j=0;j<12;j++){
          const b=r()*6.28,rad=34*r(),u=x+rad*Math.cos(b),v=y+rad*Math.sin(b);
          const L=6+r()*11,h=76+Math.floor(113*r());
          g.save();g.translate(u,v);g.rotate(b);
          g.fillStyle='rgb('+h+','+h+','+h+')';
          g.beginPath();g.moveTo(-L,0);g.quadraticCurveTo(-L*.32,-L,L,0);g.quadraticCurveTo(0,L,-L,0);g.fill();
          strich(-L,0,L*.77,0,1.15,h*.67|0);g.restore()
        }
      }
    }
    const d=g.getImageData(0,0,n,n).data;for(let i=0;i<n*n;i++){const o=(k*n*n+i)*4,a=d[i*4+3]*Math.max(0,Math.min(1,(128-Math.hypot((i%256)-128,(i>>8)-128))/21));A[o]=a?d[i*4]:150;A[o+1]=A[o];A[o+2]=A[o];A[o+3]=a}}
  lbTex=gl.createTexture();gl.activeTexture(gl.TEXTURE14);gl.bindTexture(gl.TEXTURE_2D_ARRAY,lbTex);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,7,gl.RGBA8,n,n,2);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,0,n,n,2,gl.RGBA,gl.UNSIGNED_BYTE,A);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR);const ext=gl.getExtension('EXT_texture_filter_anisotropic');
  if(ext)gl.texParameterf(gl.TEXTURE_2D_ARRAY,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  gl.activeTexture(gl.TEXTURE0)}
const VS_LB=()=>FSH+PALU+`layout(location=0)in vec4 v;layout(location=1)in vec4 p;uniform mat4 uVP;uniform vec3 uCam;uniform float uT;uniform vec4 uDr[2];out vec3 vP;out vec3 vC;out vec3 vN;out vec3 vU;
float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
void main(){int m=int(floor(p.w));float d=distance(p.xyz,uCam),f=1.-smoothstep(${LBR-45}.,${LBR-4}.,d),s=h(p.xyz),a=s*6.283;vec2 r=vec2(cos(a),sin(a));bool nad=m==${LEAF}||m==${LEAF2};
 vec3 n0=normalize(vec3(fract(p.w)*4.,0.,0.)+.001);int q=int(fract(p.w)*64.+.5);vec3 n=normalize(vec3(float(q&3)-1.,float((q>>2)&3)-1.,float((q>>4)&3)-1.)+(vec3(s,fract(s*7.3),fract(s*13.7))-.5)*.7);
 vec3 t=normalize(cross(n,abs(n.y)>.8?vec3(1,0,0):vec3(0,1,0))),b=cross(n,t);vec2 e=vec2(v.x*r.x-v.y*r.y,v.x*r.y+v.y*r.x);float g=(nad?1.6:1.35)*(.8+.5*s)*f;
 vec3 x=(t*e.x+b*e.y)*g+n*(v.z*g+.15*f);if(nad)x.y-=length(e)*g*.34;
 float w=sin(uT*1.5+p.x*.11+p.z*.13)*.16+sin(uT*4.3+s*30.)*.07;x.x+=w*f;x.z+=w*.6*f;for(int i=0;i<2;i++)if(uDr[i].w>0.){vec2 c=p.xz-uDr[i].xy;float l=length(c)+.1,k=clamp(exp(-pow((l-uDr[i].z)/17.,2.))*uDr[i].w,0.,1.);x.xz+=c/l*k*1.6;}
 vP=p.xyz+x;vN=normalize(n+vec3(0.,.35,0.));vU=vec3(v.xy*.5+.5,nad?1.:0.);vec3 q0=uPal[m];vC=q0*(nad?.80:1.)*(.78+.55*fract(s*5.1))*mix(vec3(1.),vec3(1.18,1.05,.7),fract(s*3.7)*.7);gl_Position=f<=0.?vec4(2.,2.,2.,1.):uVP*vec4(vP,1.);}`;
const FS_LB=()=>FSH+LIGHT+`in vec3 vP;in vec3 vC;in vec3 vN;in vec3 vU;uniform mediump sampler2DArray uLbT;out vec4 o;void main(){vec4 t=texture(uLbT,vU);float a=(t.a-.42)/max(fwidth(t.a),.02)+.5;if(a<=.05)discard;vec3 v=normalize(vP-uCam);float g=pow(max(dot(v,uSun),0.),5.);vec3 c=vC*(t.r*1.9);o=vec4(shade(c*(1.+g*.9),normalize(vN),vP,.62+.38*t.r,0.),clamp(a,0.,1.));}`;
function laubInit(){laubMalen();P_LB=prog(VS_LB(),FS_LB());gl.useProgram(P_LB.p);gl.uniform3fv(P_LB.u.uPal,palF);gl.uniform1i(P_LB.u.uLbT,14);const a=[];for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])a.push(x,y,(x*x+y*y)*.0-.05,0);lbBase=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,lbBase);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW)}
function laubStueck(c,k){let n=0;const x1=Math.min(W-2,c.x+31),z1=Math.min(D-2,c.z+31),y1=Math.min(H-2,c.y+31);if(c.n)aus:for(let y=Math.max(1,c.y);y<=y1;y++)for(let z=Math.max(1,c.z);z<=z1;z++){let i=idx(Math.max(1,c.x),y,z);for(let x=Math.max(1,c.x);x<=x1;x++,i++){const m=V[i];if(!SOFT[m])continue;const a=!V[i+1],b=!V[i-1],u=!V[i+WD],d=!V[i-WD],e=!V[i+W],f=!V[i-W];if(!(a||b||u||d||e||f))continue;const nx=1+(a?1:0)-(b?1:0),ny=1+(u?1:0)-(d?1:0),nz=1+(e?1:0)-(f?1:0);
      lbBuf[n++]=x+.5+(nx-1)*.3;lbBuf[n++]=y+.5+(ny-1)*.3;lbBuf[n++]=z+.5+(nz-1)*.3;lbBuf[n++]=m+(nx+ny*4+nz*16)/64;if(n>=LBMAX*4)break aus}}
  let t=LBT.get(k);if(!t){t={n:0,vao:null,buf:null,use:0,alt:false};LBT.set(k,t)}t.n=n>>2;t.alt=false;t.use=lbF;if(!n)return t;
  if(!t.vao){t.vao=gl.createVertexArray();t.buf=gl.createBuffer();gl.bindVertexArray(t.vao);gl.bindBuffer(gl.ARRAY_BUFFER,lbBase);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,16,0);gl.bindBuffer(gl.ARRAY_BUFFER,t.buf);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,16,0);gl.vertexAttribDivisor(1,1);gl.bindVertexArray(null)}
  gl.bindBuffer(gl.ARRAY_BUFFER,t.buf);gl.bufferData(gl.ARRAY_BUFFER,lbBuf,gl.STATIC_DRAW,0,n);return t}
function laubAlt(c){const t=LBT.get(((c.y>>5)*CD+(c.z>>5))*CW+(c.x>>5));if(t)t.alt=true}
function laubDraw(zeit,raus){if(!GFX.laub&&!warm)return;lbF++;const tx=Math.floor(cx0)>>5,tz=Math.floor(cz0)>>5,t0=performance.now();let neu=0;gl.useProgram(P_LB.p);common(P_LB);druckU(P_LB);gl.uniform1f(P_LB.u.uT,zeit);gl.disable(gl.CULL_FACE);if(PP)gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  for(let r=0;r<=5;r++)for(let z=tz-r;z<=tz+r;z++)for(let x=tx-r;x<=tx+r;x++){if(Math.max(Math.abs(x-tx),Math.abs(z-tz))!==r||x<0||z<0||x>=CW||z>=CD||Math.hypot(x*32+16-cx0,z*32+16-cz0)>LBR+22)continue;for(let y=0;y<CH;y++){const k=(y*CD+z)*CW+x,c=chunks[k];let t=LBT.get(k);if(!t&&!c.da)continue;if(!t||t.alt){if(neu&&performance.now()-t0>(warm?60:.9)){if(!t)continue}else{t=laubStueck(c,k);neu++}}t.use=lbF;if(!t.n||raus(c.x-1,c.y-1,c.z-1,34))continue;gl.bindVertexArray(t.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,6,t.n)}}
  gl.enable(gl.CULL_FACE);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);if(LBT.size>900)for(const[k,t]of LBT)if(lbF-t.use>400){if(t.vao){gl.deleteVertexArray(t.vao);gl.deleteBuffer(t.buf)}LBT.delete(k);break}}
