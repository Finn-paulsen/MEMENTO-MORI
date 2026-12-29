'use strict';
/* -------------------------------------------------- Effekte (Effekseer) */
let FX=null;const FXE={},b64=t=>{const a=atob(t),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return u};
async function initFx(){const E=window.effekseer,D=window.EFFEKTE;if(!E||!D)return;
  const u=URL.createObjectURL(new Blob([b64(window.EFFEKSEER_WASM)]));await new Promise((ok,no)=>E.initRuntime(u,ok,()=>no(Error('Effekseer lädt nicht'))));URL.revokeObjectURL(u);window.EFFEKSEER_WASM=null;
  const c=E.createContext();c.setResourceLoader((path,ok,no)=>{const n=path.split('/').pop().replace('.png',''),i=new Image();i.onload=()=>ok(i);i.onerror=()=>no&&no('fehlt',path);i.src='data:image/png;base64,'+D.tex[n]});
  c.init(gl,{instanceMaxCount:3000,squareMaxCount:4000});c.setRestorationOfStatesFlag(false);
  await Promise.all(Object.keys(D.efk).map(k=>new Promise((ok,no)=>{FXE[k]=c.loadEffect(b64(D.efk[k]).buffer,1,ok,m=>no(Error('Effekt '+k+': '+m)))})));FX=c}
function fxPlay(n,x,y,z,s){if(!FX||FX.getRestInstancesCount()<300)return false;const h=FX.play(FXE[n],x,y,z);if(!h)return false;h.setScale(s,s,s);h.setRotation(0,R()*6.28,0);return true}
function fxStep(dt){if(FX)FX.update(dt*60)}
const PM=new Float32Array(16),VM=new Float32Array(16);
function fxDraw(){if(!FX)return;gl.bindVertexArray(null);gl.enable(gl.DEPTH_TEST);FX.setProjectionMatrix(PM);FX.setCameraMatrix(VM);FX.draw();
  gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0);gl.blendEquation(gl.FUNC_ADD);gl.depthFunc(gl.LESS);gl.depthMask(false);gl.cullFace(gl.BACK);gl.frontFace(gl.CCW);gl.disable(gl.CULL_FACE)}
