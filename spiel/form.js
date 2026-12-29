'use strict';
/* Waffenteile als runde Rohre und gefaste Kästen statt grober Würfel; dazu Flammen als bewegte Zungen */
const VS_WA=()=>FSH+CUBE+PALU+`layout(location=0)in vec3 v;layout(location=1)in vec3 n;layout(location=2)in float m;uniform mat4 uVP;uniform vec3 uP;uniform vec4 uQ;uniform float uSk,uLa[${PAL.length}];out vec3 vP;out vec4 vC;out vec3 vN;out vec3 vL;out vec3 vM;flat out vec4 vQ;flat out float vS;
void main(){vP=uP+rot(uQ,v*uSk);vN=rot(uQ,n);int i=int(m+.5);vec3 a=abs(n);vL=(a.x>.7?v.xzy:a.z>.7?v:v)*.2;vM=n;vQ=uQ;vS=1.+uLa[i];vC=vec4(uPal[i],uMat[i]);gl_Position=uVP*vec4(vP,1.);}`;
let P_WA=null,P_FL=null,flV=null,flB=null;
function rundMesh(L){const A=[],P=(p,n,m)=>A.push(p[0],p[1],p[2],n[0],n[1],n[2],m),nm=n=>{const l=Math.hypot(...n)||1;return n.map(v=>v/l)};
  const V4=(a,b,c,d,n,m)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],k=(u[1]*v[2]-u[2]*v[1])*n[0]+(u[2]*v[0]-u[0]*v[2])*n[1]+(u[0]*v[1]-u[1]*v[0])*n[2];if(k<0)[b,d]=[d,b];for(const p of[a,b,c,a,c,d])P(p,n,m)};
  L.forEach((b,i)=>{const[x0,y0,z0,x1,y1,z1,m,r]=b,e=i*.012;if(m<0)return;const lo=[x0-.5-e,y0-.5-e,z0-.5-e],hi=[x1+.5+e,y1+.5+e,z1+.5+e];
    if(r){const cx=(x0+x1)/2,cy=(y0+y1)/2,q=(x1-x0)/2+.42+e,S=q>3?28:18,f=Math.min(.4,q*.25),z=[lo[2],lo[2]+f,hi[2]-f,hi[2]],R=[q-f,q,q,q-f],o=(a,k)=>[cx+Math.cos(a)*R[k],cy+Math.sin(a)*R[k],z[k]];
      for(let s=0;s<S;s++){const a=s/S*6.28319,c=(s+1)/S*6.28319;for(let k=0;k<3;k++){const nz=k===0?-.75:k===2?.75:0,p=[o(a,k),o(c,k),o(c,k+1),o(a,k+1)],N=[a,c,c,a].map(w=>nm([Math.cos(w),Math.sin(w),nz])),u=[0,1,2,0,2,3],t=(p[1][0]-p[0][0])*(p[2][1]-p[0][1])-(p[1][1]-p[0][1])*(p[2][0]-p[0][0]);
          // Außen zeigt nach außen: Umlauf gegen den Uhrzeiger von vorn gesehen
          for(const j of u)P(p[j],N[j],m)}
        const v=(k,n)=>{const c0=[cx,cy,z[k]],p=o(a,k),w=o(c,k);for(const x of n<0?[c0,w,p]:[c0,p,w])P(x,[0,0,n],m)};v(0,-1);v(3,1);
        // Mündung: dunkles Loch vorn am Lauf
        if(z0<-30&&q>1.2&&m!==NEON&&m!==NEONB){const h=q*.62,zz=z[0]-.03;P([cx,cy,zz],[0,0,-1],BLACK);P([cx+Math.cos(c)*h,cy+Math.sin(c)*h,zz],[0,0,-1],BLACK);P([cx+Math.cos(a)*h,cy+Math.sin(a)*h,zz],[0,0,-1],BLACK)}}return}
    const f=Math.min(.38,Math.min(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])*.22),K=(s,ax)=>{const p=[0,1,2].map(k=>(s[k]>0?hi[k]:lo[k])-(k===ax?0:s[k]*f));return p};
    for(let ax=0;ax<3;ax++){const u=(ax+1)%3,v=(ax+2)%3;for(const s of[-1,1]){const c=(a,b)=>{const q=[0,0,0];q[ax]=s;q[u]=a;q[v]=b;return K(q,ax)},n=[0,0,0];n[ax]=s;V4(c(-1,-1),c(1,-1),c(1,1),c(-1,1),n,m)}
      // Fase entlang der Achse ax
      for(const a of[-1,1])for(const b of[-1,1]){const q=t=>{const w=[0,0,0];w[ax]=t;w[u]=a;w[v]=b;return w},n=[0,0,0];n[u]=a;n[v]=b;V4(K(q(-1),u),K(q(1),u),K(q(1),v),K(q(-1),v),nm(n),m)}}
    for(const a of[-1,1])for(const b of[-1,1])for(const c of[-1,1]){const s=[a,b,c],n=nm(s),p=[K(s,0),K(s,1),K(s,2)],fl=a*b*c<0;for(const j of fl?[0,2,1]:[0,1,2])P(p[j],n,m)}});
  const buf=gl.createBuffer(),vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(A),gl.STATIC_DRAW);[[3,0],[3,12],[1,24]].forEach(([n,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,28,o)});gl.bindVertexArray(null);return{vao,n:A.length/7}}
/* ------------------------------------------------------------------ Flammen */
const FLMAX=1500,flA=new Float32Array(FLMAX*8);let flN=0;
// x,y,z Fußpunkt, Breite, Höhe, Zufallszahl, Stärke, Farbton (0 Feuer, 1 Gasflamme blau)
function flamme(x,y,z,b,h,s,k,t){if(flN>=FLMAX)return;const o=flN++*8;flA[o]=x;flA[o+1]=y;flA[o+2]=z;flA[o+3]=b;flA[o+4]=h;flA[o+5]=s;flA[o+6]=k;flA[o+7]=t||0}
const VS_FL=()=>FSH+`layout(location=0)in vec4 a;layout(location=1)in vec4 b;uniform mat4 uVP;uniform vec3 uCam,uRi;out vec2 u;flat out vec4 vB;void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1);u=vec2(c.x*2.-1.,c.y);vB=vec4(b.x,b.y,b.z,b.w);vec3 r=normalize(vec3(uRi.x,0.,uRi.z)),p=a.xyz+r*u.x*a.w*.5+vec3(0.,c.y*b.x-.4,0.);p+=normalize(uCam-a.xyz)*.8;gl_Position=uVP*vec4(p,1.);}`;
const FS_FL=()=>FSH+TIEF+RAUSCH+`in vec2 u;flat in vec4 vB;uniform sampler2D uSd;uniform vec3 uPx;uniform float uT;out vec4 o;
void main(){float s=vB.y*17.,t=uT*(1.5+fract(s*.31)*.6);float y=u.y;vec2 p=vec2(u.x*1.3+s,y*1.7-t);float n=vn(p*1.6)*.55+vn(p*3.7+4.)*.3+vn(p*8.1+9.)*.15;
 float w=(n-.5)*(.25+y*1.7);float x=abs(u.x+w*.9);float br=(.80*pow(1.-y,.62)+.05)*smoothstep(-.06,.10,y);float d=1.-x/max(br,.02);d-=(1.-n)*y*1.1;
 float a=smoothstep(0.,.30,d);if(a<.01)discard;float h=clamp(d*1.15+(1.-y)*.35-.12,0.,1.4);
 vec3 c=mix(vec3(.75,.07,.005),vec3(1.7,.50,.05),smoothstep(.05,.45,h));c=mix(c,vec3(2.6,1.55,.50),smoothstep(.45,.95,h));c=mix(c,vec3(.25,.45,1.6),.5*smoothstep(.16,.0,y)*(1.-smoothstep(.3,.7,h)));if(vB.w>.5)c=c.bgr*vec3(.6,.8,1.);
 a*=vB.z;if(uPx.z>.5){float z=lin(texture(uSd,gl_FragCoord.xy*uPx.xy).r),v=lin(gl_FragCoord.z);a*=clamp((z-v)*.7+.15,0.,1.);}o=vec4(c*a*.82,a*(.45+.45*smoothstep(1.,.2,y)));}`;
function formInit(){P_WA=prog(VS_WA(),FS_CU.replace('flat in vec3 vN;in vec3 vL;flat in vec3 vM;','in vec3 vN;in vec3 vL;in vec3 vM;').replace('ober(max(vS-1.,0.),vL,vM,','ober(max(vS-1.,0.),vL,normalize(vM),'));gl.useProgram(P_WA.p);gl.uniform1fv(P_WA.u.uLa,LAGE);gl.uniform3fv(P_WA.u.uPal,palF);gl.uniform1fv(P_WA.u.uMat,MATE);
  P_FL=prog(VS_FL(),FS_FL());flB=gl.createBuffer();flV=gl.createVertexArray();gl.bindVertexArray(flV);gl.bindBuffer(gl.ARRAY_BUFFER,flB);gl.bufferData(gl.ARRAY_BUFFER,flA.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);gl.vertexAttribDivisor(i,1)}gl.bindVertexArray(null)}
function flammenDraw(r){const n=flN;flN=0;if(!n&&!warm)return;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.CULL_FACE);gl.useProgram(P_FL.p);const u=P_FL.u;gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniform3f(u.uCam,cx0,cy0,cz0);gl.uniform3f(u.uRi,r[0],r[1],r[2]);gl.uniform1f(u.uT,performance.now()/1000%1000);gl.uniform3f(u.uPx,1/W2,1/H2,PP&&GFX.spiegel?1:0);if(PP){gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,PP.dep);gl.activeTexture(gl.TEXTURE0)}gl.uniform1i(u.uSd,3);
  gl.bindBuffer(gl.ARRAY_BUFFER,flB);if(n)gl.bufferSubData(gl.ARRAY_BUFFER,0,flA,0,n*8);gl.bindVertexArray(flV);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n||1);gl.enable(gl.CULL_FACE)}
