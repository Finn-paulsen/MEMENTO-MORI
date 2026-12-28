'use strict';
/* Ferne Schatten: Die Schattenkarte reicht nur 150 m weit. Dahinter sagt eine grobe Karte des ganzen Tals, bis zu welcher Höhe
   ein Ort im Schatten liegt. Sie wird Zeile für Zeile entlang der Sonne gerechnet, wenige Zeilen je Bild, und merkt so auch Einstürze */
const FERNG=`uniform mediump sampler2D uFern;uniform float uFernA;float fern(vec3 p){if(uFernA<.5||p.x<4.||p.z<4.||p.x>2048.-4.||p.z>2048.-4.)return 1.;float h=texture(uFern,p.xz/vec2(2048.,2048.)).r*255.;return smoothstep(h-4.,h+2.,p.y+1.);}
`;
const WEIT={n:512,z:0,t:0,oben:null,s:null,aus:null,tex:null,ok:false,sun:'',ms:0};
function weitZeile(k){const N=WEIT.n,c=W/N,ax=Math.abs(sun[0])>=Math.abs(sun[2]),g=ax?sun[0]:sun[2],q=ax?sun[2]:sun[0],vor=g>0?1:-1,z=g>0?N-1-k:k,tan=sun[1]/Math.max(.05,Math.abs(g))*c,quer=q/Math.abs(g||1);
  for(let i=0;i<N;i++){const X=ax?z:i,Z=ax?i:z,x=X*c+2,y0=Z*c+2;let y=H-1,j=idx(x,y,y0);while(y>0&&!V[j]){y-=1;j-=WD}WEIT.oben[Z*N+X]=y+1;
    let h=0;if(k){const f=i+quer,a=Math.floor(f),b=f-a,L=u=>{u=Math.max(0,Math.min(N-1,u));const w=ax?u*N+z+vor:(z+vor)*N+u;return Math.max(WEIT.s[w],WEIT.oben[w])};h=L(a)*(1-b)+L(a+1)*b-tan}WEIT.s[Z*N+X]=Math.max(0,h)}}
function weitStep(){if(!GFX.fern)return;const N=WEIT.n;if(!WEIT.tex){WEIT.oben=new Uint8Array(N*N);WEIT.s=new Float32Array(N*N);WEIT.aus=new Uint8Array(N*N);WEIT.tex=gl.createTexture();gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,WEIT.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,N,N,0,gl.RED,gl.UNSIGNED_BYTE,null);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.activeTexture(gl.TEXTURE0)}
  const s=sun.map(v=>v.toFixed(2)).join();if(s!==WEIT.sun){WEIT.sun=s;WEIT.z=0;WEIT.neu=true}
  if(WEIT.z===0&&!WEIT.neu&&performance.now()-WEIT.t<4000)return;const t=performance.now();const m=WEIT.neu?1.2:.5;while(WEIT.z<N&&performance.now()-t<m)weitZeile(WEIT.z++);WEIT.ms=performance.now()-t;
  if(WEIT.z>=N){for(let i=0;i<N*N;i++)WEIT.aus[i]=Math.min(255,WEIT.s[i]);gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,WEIT.tex);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,N,N,gl.RED,gl.UNSIGNED_BYTE,WEIT.aus);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.activeTexture(gl.TEXTURE0);WEIT.z=0;WEIT.neu=false;WEIT.ok=true;WEIT.t=performance.now()}}
function weitU(P){if(P.u.uFern){gl.uniform1i(P.u.uFern,9);gl.uniform1f(P.u.uFernA,WEIT.ok&&GFX.fern&&KR.m!==2?1:0)}}
