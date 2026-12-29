'use strict';
/* ------------------------------------------------------------- Zeichnen */
let W2=0,H2=0,scale=1,VP=new Float32Array(16),LVP=new Float32Array(16);const planes=new Float32Array(24);
const sun=(()=>{const v=[-.62,.40,.42],l=Math.hypot(...v);return v.map(a=>a/l)})(),lx=(()=>{const v=[sun[2],0,-sun[0]],l=Math.hypot(...v);return v.map(a=>a/l)})(),ly=[sun[1]*lx[2]-sun[2]*lx[1],sun[2]*lx[0]-sun[0]*lx[2],sun[0]*lx[1]-sun[1]*lx[0]];
function resize(){const z=Math.max(1,innerWidth/1700).toFixed(2);if(z!==resize.z){resize.z=z;$('#hud').style.zoom=$('#menu').style.zoom=z}const d=devicePixelRatio||1;const w=Math.round((FW||innerWidth*d)*scale),h=Math.round((FH||innerHeight*d)*scale);if(w!==W2||h!==H2){W2=cv.width=w;H2=cv.height=h}}
let cuN=0;function cube(x,y,z,sx,sy,sz,q,c,e){if(cuN>=MAXC)return;let o=cuN++*14;cuA[o]=x;cuA[o+1]=y;cuA[o+2]=z;cuA[o+3]=sx;cuA[o+4]=sy;cuA[o+5]=sz;cuA[o+6]=q[0];cuA[o+7]=q[1];cuA[o+8]=q[2];cuA[o+9]=q[3];cuA[o+10]=c[0];cuA[o+11]=c[1];cuA[o+12]=c[2];cuA[o+13]=e||0}
const QT=[0,0,0,1],qy=a=>[0,Math.sin(a/2),0,Math.cos(a/2)],qx=a=>[Math.sin(a/2),0,0,Math.cos(a/2)],qz=a=>[0,0,Math.sin(a/2),Math.cos(a/2)];
let stat={draw:0,quads:0},warm=false;
const tq=gl.getExtension('EXT_disjoint_timer_query_webgl2');let tqs=[],gpuMs=0;
function common(P){gl.uniformMatrix4fv(P.u.uVP,false,VP);gl.uniformMatrix4fv(P.u.uLVP,false,LVP);MMHost.light(P)}
const plA=new Float32Array(32),pcA=new Float32Array(24);
let cx0=0,cy0=0,cz0=0;
