'use strict';
/* Glatte Haut über unsichtbaren Voxeln: Flugzeug und Geräte am Flughafen.
   Modell und Gerüst kommen aus blender/flieger.py und blender/geraete.py. Das Gerüst steht als Voxel 57 bis 64 in der Welt,
   gezeichnet wird die Haut. Wo Voxel fehlen, reißt sie auf und darunter wird das Gerüst sichtbar. Brechen Teile ab, nehmen sie ihre Haut mit. */
const RUMPF=57,KABINE=58,HOLM=59,SITZ=60,FGLAS=61,FAHRW=62,TRIEB=63,KLICHT=64;
const HTYP={},HT=[],HAUTP={p:null,z:null},HBOD=[];let hautUhr=0;
const HSITZE=40;
async function hautEntpack(V){const roh=atob(V.z),c=new Uint8Array(roh.length);for(let i=0;i<c.length;i++)c[i]=roh.charCodeAt(i);
  const u=new Uint8Array(await new Response(new Blob([c]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()),{w,h,d}=V,a=new Uint8Array(w*h*d);let o=0;for(let i=0;i<u.length;i+=3){const n=u[i+1]|u[i+2]<<8;if(u[i])a.fill(u[i],o,o+n);o+=n}return a}
async function hautLaden(){const L={flieger:typeof FLIEGER_MESH!=='undefined'&&[FLIEGER_MESH,FLIEGER_VOX],treppe:typeof TREPPE_MESH!=='undefined'&&[TREPPE_MESH,TREPPE_VOX],tankwagen:typeof TANKWAGEN_MESH!=='undefined'&&[TANKWAGEN_MESH,TANKWAGEN_VOX],schlepper:typeof SCHLEPPER_MESH!=='undefined'&&[SCHLEPPER_MESH,SCHLEPPER_VOX],gepaeck:typeof GEPAECK_MESH!=='undefined'&&[GEPAECK_MESH,GEPAECK_VOX],bank:typeof BANK_MESH!=='undefined'&&[BANK_MESH,BANK_VOX],roentgen:typeof ROENTGEN_MESH!=='undefined'&&[ROENTGEN_MESH,ROENTGEN_VOX],statue:typeof STATUE_MESH!=='undefined'&&[STATUE_MESH,STATUE_VOX],funkmast:typeof FUNKMAST_MESH!=='undefined'&&[FUNKMAST_MESH,FUNKMAST_VOX],schuessel:typeof SCHUESSEL_MESH!=='undefined'&&[SCHUESSEL_MESH,SCHUESSEL_VOX],rechner:typeof RECHNER_MESH!=='undefined'&&[RECHNER_MESH,RECHNER_VOX],kern:typeof KERN_MESH!=='undefined'&&[KERN_MESH,KERN_VOX],salzfass:typeof SALZFASS_MESH!=='undefined'&&[SALZFASS_MESH,SALZFASS_VOX],sprecher:typeof SPRECHER_MESH!=='undefined'&&[SPRECHER_MESH,SPRECHER_VOX]};
  await Promise.all(Object.entries(L).map(async([n,l])=>{if(!l)return;const[M,X]=l,T=HTYP[n]={n,w:X.w,h:X.h,d:X.d,R:[]};T.g0=await hautEntpack(X);const a=await riEntpack(M),o=M.vertices*20,I=new Uint16Array(a.buffer.slice(o)),A=[[],[],[]];
    // Reihenfolge: Rumpfhaut mit Fenstern, Rest außen, Innenraum. So lässt sich jeder Teil einzeln zeichnen
    for(let i=0;i<I.length;i+=3){const q=I[i]*20;A[a[q+15]===3?2:a[q+19]===32?0:1].push(I[i],I[i+1],I[i+2])}a.set(new Uint8Array(Uint16Array.from(A.flat()).buffer),o);T.m=riPack(M,a);T.t=A.map(l=>l.length);hautDreiecke(T,a,Uint16Array.from(A.flat()));M.z='';X.z=''}));
  if(typeof FSITZ_MESH!=='undefined'){const a=await riEntpack(FSITZ_MESH);HTYP.sitz={m:riPack(FSITZ_MESH,a),k:FSITZ_MESH.count};FSITZ_MESH.z=''}}
// Kästchen je Dreieck, damit Bruchstücke nur ihren eigenen Teil des Modells zeichnen
function hautDreiecke(T,a,I){const v=new DataView(a.buffer),B=new Int16Array(I.length*2),F=[[0,0,0],[59,7.7,58.6],[113,7.7,58.6],[0,0,0]];for(let i=0;i<I.length;i+=3)for(let k=0;k<3;k++){let l=1e9,h=-1e9;for(let c=0;c<3;c++){const o=I[i+c]*20,p=v.getFloat32(o+k*4,true)+F[a[o+15]&3][k];if(p<l)l=p;if(p>h)h=p}B[i*2+k]=Math.floor(l);B[i*2+k+3]=Math.floor(h)}T.I=I;T.B=B;gl.bindVertexArray(T.m.vao);T.ib=gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING);gl.bindVertexArray(null)}
/* Gerüst je Vierteldrehung, ringsum eine Zelle Rand. par zeigt von Luftzellen auf die nächste Zelle direkt am Gerüst */
function hautRaster(T,r){if(T.R[r])return T.R[r];const q=r&1,w=(q?T.d:T.w)+2,d=(q?T.w:T.d)+2,h=T.h+2,g=new Uint8Array(w*h*d),wd=w*d;
  for(let y=0,i=0;y<T.h;y++)for(let z=0;z<T.d;z++)for(let x=0;x<T.w;x++,i++){const m=T.g0[i];if(!m)continue;const X=r===0?x:r===1?z:r===2?T.w-1-x:T.d-1-z,Z=r===0?z:r===1?T.w-1-x:r===2?T.d-1-z:x;g[((y+1)*d+Z+1)*w+X+1]=m}
  const par=new Int32Array(g.length).fill(-1),nah=new Uint8Array(g.length),N6=[1,-1,w,-w,wd,-wd],N26=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++)if(a||b||c)N26.push(a*wd+b*w+c);
  let l=[];for(let i=0;i<g.length;i++){if(!g[i])continue;for(const n of N26){const j=i+n;if(j>=0&&j<g.length&&!g[j]&&par[j]<0){par[j]=j;l.push(j)}}for(const n of N6){const j=i+n;if(j>=0&&j<g.length&&!g[j])nah[j]=1}}
  for(let k=0;k<4;k++){const e=[];for(const i of l)for(const n of N6){const j=i+n;if(j>=0&&j<g.length&&!g[j]&&par[j]<0){par[j]=par[i];e.push(j)}}l=e}
  return T.R[r]={w,h,d,g,par,nah,N26}}
function hautSetzen(typ,x,y,z,r,f){const T=HTYP[typ];if(!T)return null;r=r||0;const G=hautRaster(T,r),o={T,G,x:x-1,y:y-1,z:z-1,r,w:G.w,h:G.h,d:G.d,f,q:qy(r*Math.PI/2),of:[[1,1,1],[1,1,1+T.w],[1+T.w,1,1+T.d],[1+T.d,1,1]][r],fan:[0,0],fs:[1,1],licht:1,box:null,val:null,tex:null,rad:Math.hypot(G.w,G.h,G.d)/2,tw:[]};
  for(let b=1,i=0;b<G.h;b++)for(let c=0;c<G.d;c++){i=(b*G.d+c)*G.w;for(let a=0;a<G.w;a++,i++){const m=G.g[i];if(m&&(!f||f(a-1,b-1,c-1)))V[idx(o.x+a,o.y+b,o.z+c)]=m}}HT.push(o);return o}
// Anteil des Gerüsts, der noch da ist, als weiche Karte für den Shader. hat(i) sagt, ob die Zelle noch steht
function hautKarte(G,val,hat,leer,B){const{w,h,d,g,par,N26}=G,wd=w*d,x0=B?Math.max(0,B[0]-6):0,y0=B?Math.max(0,B[1]-6):0,z0=B?Math.max(0,B[2]-6):0,x1=B?Math.min(w-1,B[3]+6):w-1,y1=B?Math.min(h-1,B[4]+6):h-1,z1=B?Math.min(d-1,B[5]+6):d-1,n=g.length;
  for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){let i=(y*d+z)*w+x0;for(let x=x0;x<=x1;x++,i++){if(g[i])val[i]=hat(i,x,y,z)?255:0;else if(par[i]===i){let a=0,s=0;for(let k=0;k<26;k++){const j=i+N26[k];if(j>=0&&j<n&&g[j]){a++;if(hat(j,x+((j%w)-x),j/wd|0,(j%wd)/w|0))s++}}val[i]=a?255*s/a:leer}else if(par[i]<0)val[i]=leer}}
  for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){let i=(y*d+z)*w+x0;for(let x=x0;x<=x1;x++,i++)if(!g[i]&&par[i]>=0&&par[i]!==i)val[i]=val[par[i]]}
  return[x0,y0,z0,x1,y1,z1]}
function hautTex(G,val){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_3D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,G.w,G.d,G.h,0,gl.RED,gl.UNSIGNED_BYTE,val);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_R,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_3D,k,v);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.activeTexture(gl.TEXTURE0);return t}
const hautSteht=o=>(i,x,y,z)=>(!o.f||o.f(x-1,y-1,z-1))&&(V[idx(o.x+x,o.y+y,o.z+z)]===o.G.g[i]||o.G.g[i]===KLICHT&&V[idx(o.x+x,o.y+y,o.z+z)]===KABINE);
function hautInit(){for(const o of HT){o.val=new Uint8Array(o.G.g.length);hautKarte(o.G,o.val,hautSteht(o),o.f?0:255);o.tex=hautTex(o.G,o.val);o.box=null}}
function hautMark(x0,y0,z0,x1,y1,z1){for(const s of SCHEI)if(x1>=s.b[0]&&x0<=s.b[3]&&y1>=s.b[1]&&y0<=s.b[4]&&z1>=s.b[2]&&z0<=s.b[5])s.alt=true;for(const o of HT){if(x1<o.x||y1<o.y||z1<o.z||x0>=o.x+o.w||y0>=o.y+o.h||z0>=o.z+o.d)continue;const a=[x0-o.x,y0-o.y,z0-o.z,x1-o.x,y1-o.y,z1-o.z].map((v,i)=>clamp(v,0,[o.w,o.h,o.d][i%3]-1));o.box=o.box?o.box.map((v,i)=>i<3?Math.min(v,a[i]):Math.max(v,a[i])):a}}
function hautAlt(o){const B=o.box;o.box=null;if(!o.tex)return;const[x0,y0,z0,x1,y1,z1]=hautKarte(o.G,o.val,hautSteht(o),o.f?0:255,B),w=x1-x0+1,d=z1-z0+1,h=y1-y0+1,a=new Uint8Array(w*d*h);let k=0;for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){const i=(y*o.d+z)*o.w+x0;a.set(o.val.subarray(i,i+w),k);k+=w}
  gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_3D,o.tex);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texSubImage3D(gl.TEXTURE_3D,0,x0,z0,y0,w,d,h,gl.RED,gl.UNSIGNED_BYTE,a);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.activeTexture(gl.TEXTURE0)}
/* Fensterscheiben für Gebäude: durchsichtig, brechen Voxel für Voxel */
const SCHEI=[];function glasWand(x0,y0,z0,x1,y1,z1){box(x0,y0,z0,x1,y1,z1,FGLAS);SCHEI.push({b:[x0,y0,z0,x1,y1,z1],ax:x0===x1?0:z0===z1?2:1,alt:true,n:0})}
function scheibeNetz(s){s.alt=false;const[x0,y0,z0,x1,y1,z1]=s.b,A=[],a=s.ax,lo=[x0,y0,z0],hi=[x1,y1,z1],u=a===0?2:0,v=a===1?2:1,p=[0,0,0],k=lo[a]+.5;
  for(let q=lo[v];q<=hi[v];q++)for(let r=lo[u];r<=hi[u];r++){const hat=r=>{p[a]=lo[a];p[u]=r;p[v]=q;return r<=hi[u]&&V[idx(...p)]===FGLAS};if(!hat(r))continue;let e=r;while(hat(e))e++;const P=(r,q)=>{const o=[0,0,0];o[a]=k;o[u]=r;o[v]=q;A.push(...o)};P(r,q);P(e,q);P(e,q+1);P(r,q);P(e,q+1);P(r,q+1);r=e}
  if(!s.vao){s.vao=gl.createVertexArray();s.buf=gl.createBuffer();gl.bindVertexArray(s.vao);gl.bindBuffer(gl.ARRAY_BUFFER,s.buf);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindVertexArray(null)}gl.bindBuffer(gl.ARRAY_BUFFER,s.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(A),gl.DYNAMIC_DRAW);s.n=A.length/3}
function scheibenDraw(){let an=false;const P=HAUTP.g;for(const s of SCHEI){const b=s.b;if(Math.hypot((b[0]+b[3])/2-cx0,(b[2]+b[5])/2-cz0)>520)continue;if(s.alt)scheibeNetz(s);if(!s.n)continue;if(!an){an=true;gl.useProgram(P.p);common(P);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)}gl.uniform3f(P.u.uNo,s.ax===0?1:0,s.ax===1?1:0,s.ax===2?1:0);gl.bindVertexArray(s.vao);gl.drawArrays(gl.TRIANGLES,0,s.n)}
  if(an){gl.enable(gl.CULL_FACE);gl.disable(gl.BLEND)}}
/* Voxelnetz: Außenflächen des Gerüsts verschwinden unter der Haut. 255 heißt: hier war schon immer Luft neben dem Gerüst */
function hautP(c,P){for(const s of SCHEI){const x0=Math.max(-1,s.b[0]-c.x),x1=Math.min(32,s.b[3]-c.x),y0=Math.max(-1,s.b[1]-c.y),y1=Math.min(32,s.b[4]-c.y),z0=Math.max(-1,s.b[2]-c.z),z1=Math.min(32,s.b[5]-c.z);
    for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const i=((y+1)*34+z+1)*34+x+1;if(P[i]===FGLAS)P[i]=255}}
  for(const o of GF.geist?[...HT,GF.geist]:HT){const x0=Math.max(-1,o.x-c.x),x1=Math.min(32,o.x+o.w-1-c.x),y0=Math.max(-1,o.y-c.y),y1=Math.min(32,o.y+o.h-1-c.y),z0=Math.max(-1,o.z-c.z),z1=Math.min(32,o.z+o.d-1-c.z);if(x0>x1||y0>y1||z0>z1)continue;const n=o.G.nah;
    for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){let i=((y+1)*34+z+1)*34+x0+1,j=((y+c.y-o.y)*o.d+z+c.z-o.z)*o.w+x0+c.x-o.x;for(let x=x0;x<=x1;x++,i++,j++)if(!P[i]&&n[j]||P[i]===RUMPF&&!o.G.g[j])P[i]=255}}}
/* Abgebrochene Teile behalten ihre alten Weltkoordinaten, deshalb passt die Haut einfach weiter. */
function hautBody(b){let k=0;while(k<b.n&&b.M[k]<RUMPF)k++;if(k===b.n)return;const at=(o,x,y,z)=>x<o.x||y<o.y||z<o.z||x>=o.x+o.w||y>=o.y+o.h||z>=o.z+o.d?-1:((y-o.y)*o.d+z-o.z)*o.w+x-o.x;
  const o=HT.find(o=>{const i=at(o,b.X[k],b.Y[k],b.Z[k]);return i>=0&&o.G.g[i]===b.M[k]&&(!o.f||o.f(b.X[k]-o.x-1,b.Y[k]-o.y-1,b.Z[k]-o.z-1))});if(!o||b.n<90)return;
  // Sichtbar bleiben nur Voxel an Bruchkanten, sie kommen im Puffer nach vorn
  const S=b.S,a=[],c=[],g=o.G.g,hat=(x,y,z)=>{x-=b.o[0];y-=b.o[1];z-=b.o[2];return x>=0&&y>=0&&z>=0&&x<b.gw&&y<b.h&&z<b.d&&b.g[(y*b.d+z)*b.gw+x]!==0};
  for(let i=0;i<b.ns;i++){const x=Math.round(S[i*4]-.5+b.com[0]),y=Math.round(S[i*4+1]-.5+b.com[1]),z=Math.round(S[i*4+2]-.5+b.com[2]);let s=S[i*4+3]<RUMPF;if(!s)for(const[u,v,w]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const j=at(o,x+u,y+v,z+w);if(j>=0&&g[j]&&!hat(x+u,y+v,z+w)){s=true;break}}(s?a:c).push(i)}
  const F=new Float32Array(b.ns*4);let q=0;for(const i of a.concat(c)){F.set(S.subarray(i*4,i*4+4),q);q+=4}gl.bindBuffer(gl.ARRAY_BUFFER,b.buf);gl.bufferData(gl.ARRAY_BUFFER,F,gl.STATIC_DRAW);b.ho=o;b.hk=a.length;b.nz=b.ns;HBOD.push(b)}
// Höchstens ein Teil je Bild bekommt seine Karte, bis dahin zeigt es Voxel
function hautTeile(){let n=0;for(let i=HBOD.length-1;i>=0;i--){const b=HBOD[i];if(b.dead){if(b.ht)gl.deleteTexture(b.ht);if(b.hi)gl.deleteBuffer(b.hi);HBOD.splice(i,1)}else if(b.ht)n++}
  if(n<40){const b=HBOD.filter(b=>!b.ht).sort((a,c)=>c.n-a.n)[0];if(b){const o=b.ho,G=o.G,v=hautTeile.v&&hautTeile.v.length>=G.g.length?hautTeile.v:(hautTeile.v=new Uint8Array(G.g.length)),dx=o.x-b.o[0],dy=o.y-b.o[1],dz=o.z-b.o[2];const K=[-dx,-dy,-dz,b.gw-1-dx,b.h-1-dy,b.d-1-dz],[x0,y0,z0,x1,y1,z1]=hautKarte(G,v,(i,x,y,z)=>{x+=dx;y+=dy;z+=dz;return x>=0&&y>=0&&z>=0&&x<b.gw&&y<b.h&&z<b.d&&b.g[(y*b.d+z)*b.gw+x]!==0},0,K),w=x1-x0+1,d=z1-z0+1,h=y1-y0+1,c=new Uint8Array(w*d*h);let k=0;for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){const i=(y*G.d+z)*G.w+x0;c.set(v.subarray(i,i+w),k);v.fill(0,i,i+w);k+=w}
    b.hm=[x0,y0,z0,w,h,d];b.ht=hautTex({w,h,d},c);b.nz=b.hk;const T=o.T,da=(x,y,z)=>{x-=x0;y-=y0;z-=z0;return x>=0&&y>=0&&z>=0&&x<w&&y<h&&z<d&&c[(y*d+z)*w+x]>0};
    if(o.r===0){const L=[],t=[0,0,0];let g=0,e=T.t[0];for(let i=0;i<T.I.length;i+=3){while(i>=e){g++;e+=T.t[g]}const B=T.B,q=i*2;let ok=false;if(B[q+3]+1>=x0&&B[q]+1<=x1&&B[q+4]+1>=y0&&B[q+1]+1<=y1&&B[q+5]+1>=z0&&B[q+2]+1<=z1)a:for(let y=B[q+1];;y=Math.min(y+2,B[q+4])){for(let z=B[q+2];;z=Math.min(z+2,B[q+5])){for(let x=B[q];;x=Math.min(x+2,B[q+3])){if(da(x+1,y+1,z+1)){ok=true;break a}if(x>=B[q+3])break}if(z>=B[q+5])break}if(y>=B[q+4])break}if(ok){L.push(T.I[i],T.I[i+1],T.I[i+2]);t[g]+=3}}
      b.hi=gl.createBuffer();b.hn=t;gl.bindVertexArray(null);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.hi);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,Uint16Array.from(L),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);
      let s0=99,s1=-1;if(T.n==='flieger')for(let i=0;i<HSITZE;i++){const x=(i&1?88:77)+1,z=44+4*(i>>1);if(da(x+1,20,z)||da(x+5,20,z)||da(x+3,20,z+2)){s0=Math.min(s0,i&~1);s1=Math.max(s1,i|1)}}b.hs=[s0,s1-s0+1]}
    b.hfs=o.tw.map(t=>{const x=t.ex-b.o[0]|0,y=t.ey-b.o[1]|0,z=t.ez+2-b.o[2]|0;let k=0;for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){const X=x+a,Z=z+c;if(X>=0&&y>=0&&Z>=0&&X<b.gw&&y<b.h&&Z<b.d&&b.g[(y*b.d+Z)*b.gw+X])k++}return k>3?1:0})}}}
/* ---------------------------------------------------------------- Shader */
function hautShader(){if(!HTYP.flieger&&typeof FLIEGER_MESH==='undefined')return;
  const vs=FSH+CUBE+`layout(location=0)in vec3 v;layout(location=1)in vec3 n;layout(location=2)in float j;layout(location=3)in vec4 color;
  uniform int uI0;uniform mat4 uVP;uniform vec3 uP,uOf,uFc[2];uniform vec4 uQ,uRo;uniform vec2 uFa,uFs,uTu;uniform int uIn;
  out vec3 vP,vN,vL,vG,vM;flat out vec4 vC;flat out int vJ;
  void main(){int i=int(j);vec3 p=v,m=n;
    if(uIn>0)p+=vec3((gl_InstanceID&1)==0?77.1:88.1,18.05,43.+4.*float((gl_InstanceID+uI0)>>1));
    if(i==1||i==2){float a=i==1?uFa.x:uFa.y,c=cos(a),s=sin(a);if((i==1?uFs.x:uFs.y)<.5)p=vec3(0.);p=vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z)+uFc[i-1];m=vec3(m.x*c-m.y*s,m.x*s+m.y*c,m.z);}
    if(i>3){float z=i<6?uTu.x:uTu.y;if(((i&1)==1)!=(z>.5))p=vec3(0.);}
    vL=p;vJ=i;vC=color;vG=rot(uRo,p)+uOf;vM=rot(uRo,m);vP=uP+rot(uQ,vG);vN=rot(uQ,vM);gl_Position=uVP*vec4(vP,1.);}`;
  // Fenster und Türen als Abstand: negativ heißt offen
  const G_=`uniform mediump sampler3D uMk;uniform vec3 uMs,uMo;uniform float uTyp;in vec3 vP,vN,vL,vG,vM;flat in vec4 vC;flat in int vJ;
  float eck(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
  float fen(vec3 p){float d=9.;if(p.z>42.&&p.z<129.&&abs(p.x-86.)>8.)d=eck(vec2(mod(p.z-42.,3.)-1.5,p.y-23.2),vec2(.86,1.42),.72);
    else if(p.z<21.5&&p.y>20.){vec2 q=vec2(abs(p.x-86.),21.5-p.z);float R=length(q),a=atan(q.x,q.y);float e=min(max(max(.035-a,a-.60)*R,0.),1.);
      float x=max(max(.035-a,a-.60),-9.),y=max(.655-a,a-1.02),z=max(1.075-a,a-1.46);float w=min(x,min(y,z))*R;d=max(w,abs(p.y-23.6-a*.0)-1.75+.25*a);}
    return d;}
  float tuer(vec3 p){float s=p.x-86.;float d=9.;if(s<-5.){d=eck(vec2(p.z-33.5,p.y-22.5),vec2(2.5,4.5),.9);d=min(d,eck(vec2(p.z-131.5,p.y-22.5),vec2(2.5,4.5),.9));}else if(s>5.&&p.y>9.1)d=eck(vec2(p.z-49.5,p.y-12.7),vec2(5.5,3.7),.9);return d;}
  float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(12.98,78.23)),dot(i+vec2(1,0),vec2(12.98,78.23)),dot(i+vec2(0,1),vec2(12.98,78.23)),dot(i+vec2(1,1),vec2(12.98,78.23))))*43758.5);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
  float loch(){if(vJ==1||vJ==2)return 1.;vec3 s=(vG-normalize(vM)*.45-uMo)/uMs;float h=textureLod(uMk,s.xzy,0.).r;return h>.995?1.:h+(vn2(vG.xy*2.1+vG.z*1.3)-.5)*.45+(vn2(vG.zy*4.7+vG.x)-.5)*.25;}`;
  const zs=FSH+G_+`void main(){int t=int(vC.a*255.+.5);if(loch()<.5)discard;if(uTyp>.5){if((t==32||t==34)&&(vJ<4&&tuer(vL)<0.||fen(vL)<0.))discard;if(t==35&&vJ==3&&tuer(vL)<0.)discard;}}`;
  const fs=FSH+LIGHT+MATG+G_+`uniform float uGl,uT;uniform vec4 uZu;uniform int uSitz;out vec4 o;
  void main(){int t=int(vC.a*255.+.5);float h=loch();if(h<.5)discard;vec3 n=normalize(vN),c=vC.rgb;bool innen=vJ==3||uSitz>0,hin=!gl_FrontFacing;if(hin)n=-n;float f=9.,em=-.35,ao=1.;
    if(uTyp>.5){if(t==32||t==34){if(vJ<4&&tuer(vL)<0.)discard;f=fen(vL);if(uGl<.5&&f<0.)discard;}else if(t==35&&vJ==3&&tuer(vL)<0.)discard;}
    if(uGl>.5){if(t!=32||f>0.)discard;vec3 v=normalize(vP-uCam);if(dot(n,v)>0.)n=-n;float q=.05+.95*pow(1.-max(dot(-v,n),0.),5.);vec3 g=glanz(v,n,vP,1.2)+vec3(.010,.014,.016);float a=.16+q*.4;o=vec4(tone(g)*max(a,q),a);return;}
    float fl=vn(vL.zy*1.1+vL.x*.7),fe=vn(vL.zy*6.+vL.xx*3.);float nah=1.-smoothstep(30.,110.,distance(vP,uCam));
    if(t==32){ // Rumpf: Weiß, roter Streifen, grauer Bauch, Nähte und Nieten
      c=vec3(.80,.80,.78);float st=vL.z<128.?0.:pow((vL.z-128.)*.105,1.7);float y=vL.y-st;
      c=mix(vec3(.36,.38,.40),c,smoothstep(12.35,12.45,vL.y-st*1.2));c=mix(c,vec3(.36,.012,.010),smoothstep(.06,.0,abs(y-19.75)-.62));c=mix(c,vec3(.03,.035,.045),smoothstep(.05,.0,abs(y-18.75)-.16));
      if(vL.z<4.6)c=mix(c,vec3(.10,.105,.11),smoothstep(4.6,4.5,vL.z));if(vL.z<13.&&vL.y>20.4&&vL.y<22.)c=mix(c,vec3(.035),smoothstep(.0,.4,min(vL.y-20.4,13.-vL.z)));
      float r=abs(fract(vL.z/10.5+.05)-.5)*10.5,l=min(min(abs(vL.y-28.7),abs(vL.y-13.6)),abs(vL.y-9.6));float naht=max(smoothstep(.055,.02,5.25-r),smoothstep(.05,.02,l));c*=1.-.45*naht*(.35+.65*nah);
      float ni=smoothstep(.09,.05,length(vec2(abs(5.25-r)-.24,(fract(vL.y*2.2)-.5)/2.2)));ni=max(ni,smoothstep(.09,.05,length(vec2(l-.22,(fract(vL.z*2.2)-.5)/2.2))));c*=1.-.28*ni*nah;
      c*=.93+.10*fl;c=mix(c,c*vec3(.72,.68,.62),smoothstep(.45,.95,vn(vec2(vL.z*.22,vL.y*1.9)))*smoothstep(16.,8.,vL.y)*.6);em=-.75;
      if(f<.34){c=mix(vec3(.42,.43,.44),c,smoothstep(.22,.34,f));em=-1.1;}
    }else if(t==33){float a=abs(fract(vL.x/7.+.2)-.5)*7.,b=abs(fract(vL.z/9.)-.5)*9.;if(uTyp>.5)c*=1.-.3*max(smoothstep(.05,.02,3.5-a),smoothstep(.05,.02,4.5-b))*nah;c*=.92+.12*fl;c=mix(c,vec3(.10,.08,.06),smoothstep(.72,.95,fe*.5+fl*.5)*.35);em=-.7;}
    else if(t==34){float b=abs(fract((vL.z-42.)/8.)-.5)*8.;c*=1.-.35*smoothstep(.07,.03,4.-b)*step(25.6,vL.y);c*=.95+.07*fe;em=-.12;}
    else if(t==35){if(vL.y<17.)c*=.88+.12*fl;else c*=.72+.5*vn(vL.xz*9.)*(vL.y<18.2?1.:.6);if(vL.y<17.)em=-.25;else em=-.03;}
    else if(t==36){bool warm_=c.g>.7*c.r&&c.b>.4;em=vJ==3&&warm_&&uTyp>.5?2.2*uZu.x+.02:warm_?1.6:c.r>.8&&c.g<.1&&uTyp>.5&&vL.x>80.&&vL.x<92.?uZu.z*4.:2.2;}
    else if(t==37){vec2 q=vL.xy;float li=step(.55,fract(q.y*4.))*step(.25,vn(vec2(floor(q.y*4.),floor(q.x*3.+uT*.6))));em=.35+1.5*li;c*=uTyp>.5?uZu.x*.9+.1:1.;}
    else if(t==38){c*=.8+.3*vn(vec2(atan(vL.y,vL.x)*9.,vL.z*3.));em=-1.3;if(uTyp>.5&&vL.z>71.){c=mix(c,vec3(.10,.075,.06),smoothstep(71.,80.,vL.z)*.6);em+=.4;}}
    else if(t==21||t==29)em=-1.6;else if(t==27){em=-.07;c*=.8+.35*fl;}else if(t==31){c*=.8+.34*vn(vL.xy*11.+vL.z*7.);em=-.10;}else if(t==30)em=-.2;else if(t==22)em=uTyp>.5?uZu.y*3.-.6:-.9;
    if(hin&&(vJ!=3||t==32)&&t!=34&&t!=35&&vJ!=1&&vJ!=2){c=t==32&&vL.y>17.&&h>.93?vec3(.50,.49,.46):vec3(.24,.27,.10)*(.6+.5*fl);em=-.15;} // Grundierung auf der Innenseite
    float k=smoothstep(1.02,.62,h);if(h<.999){c=mix(c,mix(vec3(.42,.42,.41),vec3(.03,.028,.026),smoothstep(.35,.8,fe*.6+k*.5)),k*.9);em=mix(em,-.9,k*.5);n=normalize(n+vec3(fe-.5,fl-.5,vn(vL.xy*7.)-.5)*k*1.3);}
    if(uZu.w>0.&&uTyp>.5){float b=smoothstep(.35,.7,fe*.5+fl*.5+uZu.w*.5-.2);c=mix(c,vec3(.03,.028,.026),b*uZu.w);}
    if(innen&&em<=0.&&uTyp>.5)c+=0.;
    vec3 s=shade(c,n,vP,ao,em);if(innen&&em<.3&&uTyp>.5)s+=c*.10*uZu.x;o=vec4(s,1.);}`;
  HAUTP.g=prog(FSH+`layout(location=0)in vec3 v;uniform mat4 uVP;out vec3 vP;void main(){vP=v;gl_Position=uVP*vec4(v,1.);}`,FSH+LIGHT+MATG+`uniform vec3 uNo;in vec3 vP;out vec4 o;void main(){vec3 v=normalize(vP-uCam),n=dot(uNo,v)>0.?-uNo:uNo;float q=.04+.96*pow(1.-max(dot(-v,n),0.),5.),s=vn(vP.xy*.35+vP.z*.4)*.05;vec3 g=glanz(v,n,vP,1.2)+vec3(.010,.016,.016);float a=.13+q*.45+s;o=vec4(tone(g)*max(a,q),a);}`);HAUTP.p=prog(vs,fs);HAUTP.z=prog(vs,zs)}
/* ---------------------------------------------------------------- Zeichnen */
function hautBild(){hautUhr=performance.now()/1000;for(const o of HT)if(o.box)hautAlt(o);hautTeile()}
function hautStueck(P,w,o,tex,p,q,fs,nah,bod){const T=o.T,u=P.u,G=o.G;gl.uniform3f(u.uP,p[0],p[1],p[2]);gl.uniform4f(u.uQ,q[0],q[1],q[2],q[3]);gl.uniform3f(u.uOf,...o.of);gl.uniform4f(u.uRo,...o.q);{const m=bod&&bod.hm;m?gl.uniform3f(u.uMs,m[3],m[4],m[5]):gl.uniform3f(u.uMs,G.w,G.h,G.d);m?gl.uniform3f(u.uMo,m[0],m[1],m[2]):gl.uniform3f(u.uMo,0,0,0)}const t=bod&&bod.hi?bod.hn:T.t,si=bod&&bod.hs||[0,HSITZE];gl.uniform1f(u.uTyp,T.n==='flieger'?1:0);gl.uniform1i(u.uIn,0);
  if(T.n==='flieger'){gl.uniform2f(u.uTu,o.tu?o.tu[0]:0,o.tu?o.tu[1]:0);gl.uniform2f(u.uFa,o.fan[0],o.fan[1]);gl.uniform2f(u.uFs,fs[0]||0,fs[1]||0);gl.uniform3fv(u.uFc,[59,7.7,58.6,113,7.7,58.6])}
  if(w===1){gl.uniform1i(u.uSitz,0);gl.uniform4f(u.uZu,bod?0:o.licht,bod?0:o.lande||0,!bod&&hautUhr%1.3<.09?1:0,o.brand||0)}
  gl.bindTexture(gl.TEXTURE_3D,tex);gl.bindVertexArray(T.m.vao);if(t!==T.t)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bod.hi);gl.drawElements(gl.TRIANGLES,w===2?t[0]:t[0]+t[1]+(nah?t[2]:0),gl.UNSIGNED_SHORT,0);if(t!==T.t)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,T.ib);if(w===2)return;
  if(T.n==='flieger'&&nah&&HTYP.sitz&&si[1]>0){gl.uniform1i(u.uI0,si[0]);gl.uniform1i(u.uIn,1);if(w===1)gl.uniform1i(u.uSitz,1);gl.bindVertexArray(HTYP.sitz.m.vao);gl.drawElementsInstanced(gl.TRIANGLES,HTYP.sitz.k,gl.UNSIGNED_SHORT,0,si[1])}}
function hautDraw(w){if(w===2&&HAUTP.g)scheibenDraw();if(!HAUTP.p||!HT.length)return;const P=w?HAUTP.p:HAUTP.z;let an=false;const start=()=>{if(an)return;an=true;gl.useProgram(P.p);if(w)common(P);else gl.uniformMatrix4fv(P.u.uVP,false,LVP);gl.uniform1i(P.u.uMk,8);gl.activeTexture(gl.TEXTURE8);gl.disable(gl.CULL_FACE);if(w){gl.uniform1f(P.u.uGl,w===2?1:0);gl.uniform1f(P.u.uT,hautUhr%1000)}if(w===2){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)}};
  const sieht=(x,y,z,r)=>{for(let i=0;i<24;i+=4)if(planes[i]*x+planes[i+1]*y+planes[i+2]*z+planes[i+3]<-r*Math.hypot(planes[i],planes[i+1],planes[i+2]))return false;return true};
  for(const o of HT){if(!o.tex||w===2&&o.T.n!=='flieger')continue;const x=o.x+o.w/2,y=o.y+o.h/2,z=o.z+o.d/2,l=Math.hypot(x-cx0,z-cz0),g=o.T.n==='flieger';if(!warm&&(l>(w?g?SICHT:420:340)+o.rad||w&&!sieht(x,y,z,o.rad)))continue;start();hautStueck(P,w,o,o.tex,[o.x,o.y,o.z],QT,o.fs,l<230)}
  for(const b of HBOD){if(!b.ht||!b.rb||!b.rp||w===2&&b.ho.T.n!=='flieger'||!b.vis&&w)continue;start();const o=b.ho,r=qrot(b.rq,o.x-b.com[0],o.y-b.com[1],o.z-b.com[2]);hautStueck(P,w,o,b.ht,[b.rp[0]+r[0],b.rp[1]+r[1],b.rp[2]+r[2]],b.rq,b.hfs||[0,0],Math.hypot(b.rp[0]-cx0,b.rp[2]-cz0)<160,b)}
  if(an){gl.activeTexture(gl.TEXTURE0);gl.enable(gl.CULL_FACE);if(w===2){gl.disable(gl.BLEND)}}}
