'use strict';
/* Fotomodus: F6 hält das Spiel an, die Kamera fliegt frei. Klick speichert das Bild als Datei.
   Außerdem die Vorwarnung, bevor ein Bau zusammenbricht */
const FOTO={an:false,p:[0,0,0],yaw:0,pit:0,fov:1.2,schaerf:0,z:40,knips:false,hud:'',alt:null};
function fotoAn(){if(FOTO.an||DLG||fin||REP.an||KAM.an||PINF.an||GF.an)return;const p=camPos(1);Object.assign(FOTO,{an:true,p:p.slice(),alt:[pl.yaw,pl.pitch],fov:1.28,schaerf:0,z:40,hud:$('#hud').style.display});KAM.l0=[KAM.l,KAM.i];KAM.l=[FOTO.p];KAM.i=0;KAM.an=true;$('#hud').style.display='none';for(const k in keys)keys[k]=false;mouse=false;tonPause();fotoHilfe()}
function fotoAus(){if(!FOTO.an)return;FOTO.an=false;KAM.an=false;[KAM.l,KAM.i]=KAM.l0;[pl.yaw,pl.pitch]=FOTO.alt;$('#hud').style.display=FOTO.hud||'block';for(const k in keys)keys[k]=false;const h=$('#fotohilfe');if(h)h.remove();if(AC&&AC.resume)AC.resume()}
function fotoHilfe(){let h=$('#fotohilfe');if(!h){h=document.createElement('div');h.id='fotohilfe';h.style.cssText='position:fixed;left:0;right:0;bottom:3vh;text-align:center;font:600 16px Bahnschrift,sans-serif;color:#fff;text-shadow:0 1px 4px #000;pointer-events:none';document.body.append(h)}h.textContent='WASD fliegen, E und Q hoch und runter, Rad: Zoom, T: Unschärfe, R: Tageszeit, H: Hilfe weg, Klick: Bild speichern, F6: zurück'}
const FOTOM=['morgen','tag','gold','abend','nacht'];
function fotoTaste(e){if(e.code==='F6'){e.preventDefault();if(e.repeat)return true;FOTO.an?fotoAus():running&&fotoAn();return true}if(!FOTO.an)return false;keys[e.code]=true;if(e.repeat)return true;
  if(e.code==='KeyT'){FOTO.schaerf=(FOTO.schaerf+1)%3;const f=fwd(),h=ray(...FOTO.p,...f,500);FOTO.z=h?h.t:200}
  if(e.code==='KeyR'){FOTO.m=((FOTO.m??-1)+1)%FOTOM.length;setMood(FOTOM[FOTO.m],true)}
  if(e.code==='KeyH'){const h=$('#fotohilfe');if(h)h.style.display=h.style.display==='none'?'':'none'}return true}
function fotoStep(ms){const dt=Math.min(.05,ms/1000),f=fwd(),v=(keys.ShiftLeft?90:24)*dt,s=Math.sin(pl.yaw),c=Math.cos(pl.yaw),a=(keys.KeyW?1:0)-(keys.KeyS?1:0),b=(keys.KeyD?1:0)-(keys.KeyA?1:0),h=(keys.KeyE?1:0)-(keys.KeyQ?1:0),q=[f[0]*a+c*b,f[1]*a+h,f[2]*a-s*b],p=FOTO.p;
  // Höchstens 110 m vom Spieler weg, durch Wände geht es nicht
  for(let i=0;i<3;i++){const n=p.slice();n[i]+=q[i]*v;if(Math.hypot(n[0]-pl.x,n[1]-pl.eye,n[2]-pl.z)>440||n[1]<2||n[1]>H+80)continue;if(n[1]<H-1&&V[idx(clamp(n[0]|0,1,W-2),n[1]|0,clamp(n[2]|0,1,D-2))]&&!V[idx(clamp(p[0]|0,1,W-2),clamp(p[1]|0,1,H-2),clamp(p[2]|0,1,D-2))])continue;p[i]=n[i]}}
function fotoBild(){if(!FOTO.knips)return;FOTO.knips=false;cv.toBlob(b=>{if(!b)return;const a=document.createElement('a'),d=new Date();a.href=URL.createObjectURL(b);a.download='SCHUTT-'+d.toISOString().slice(0,19).replace(/[:T]/g,'-')+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);ton('klick',undefined,0,0,{v:.5})})}
addEventListener('wheel',e=>{if(FOTO.an)FOTO.fov=clamp(FOTO.fov+Math.sign(e.deltaY)*.06,.2,1.7)},{passive:true});
/* ------------------------------------------------------- Einsturz mit Vorwarnung */
const VWARN=new Map();let vwT=0;
// Wird der Bau überlastet, knarrt er erst. Rund anderthalb Sekunden später bricht er, wenn ihn niemand entlastet hat
function vorwarnung(s,e,y0,b){if(BENCH||!running)return false;let x=0,z=0,n=0;const P=[];for(let i=s;i<e;i++){const j=Q[i];if((voxelY(j))!==y0)continue;x+=j&XM;z+=voxelZ(j);n++;if(R()<.03&&P.length<26)P.push(j)}if(!n)return false;x/=n;z/=n;const k=(y0>>3)+','+(x>>5)+','+(z>>5),w=VWARN.get(k);
  if(w)return!w.reif;
  if(VWARN.size>40)VWARN.clear();const u={reif:false};VWARN.set(k,u);const B=b.slice();spaeter(1.45,()=>u.reif=true);spaeter(10,()=>{if(VWARN.get(k)===u)VWARN.delete(k)});knarren(x,y0,z,P,1);spaeter(.65,()=>knarren(x,y0,z,P,1.5));spaeter(1.5,()=>checks.push(B));return true}
function knarren(x,y,z,P,k){ton('schlag_holz',x,y,z,{v:.7*k,r:.38+R()*.1,ref:60});ton('schlag_metall',x,y,z,{v:.4*k,r:.3,ref:60});const d=Math.hypot(x-pl.x,z-pl.z);if(d<90)ruck=Math.max(ruck,.16*k*(1-d/90));for(const j of P){if(!V[j])continue;puff((j&XM)+.5,(voxelY(j))-.5,(voxelZ(j))+.5,(R()-.5)*6,-3,(R()-.5)*6,1.4*k,4,1.1,DUST,.45);if(R()<.4)debris((j&XM)+.5,(voxelY(j))-.5,(voxelZ(j))+.5,(R()-.5)*9,-4,(R()-.5)*9,.3,V[j])}
  if(!HABE.knarr&&d<120){HABE.knarr=true;say('Es knarrt. Geh lieber einen Schritt zurück.',2.5)}}
