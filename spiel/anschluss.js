'use strict';
function cam(){const w=wackeln();if(drive&&FK.m>=3&&truck&&truck.rb&&!KAM.an)return fahrBlick(w);const ya=pl.yaw+w[0],pi=pl.pitch+w[1],cp=Math.cos(pi),c=Math.cos(ya),s=Math.sin(ya),f=[-s*cp,Math.sin(pi),-c*cp],r0=[c,0,-s],u0=[r0[1]*f[2]-r0[2]*f[1],r0[2]*f[0]-r0[0]*f[2],r0[0]*f[1]-r0[1]*f[0]],ro=w[2]+(typeof FLIEG!=='undefined'&&FLIEG.an?FLIEG.roll:0)+fahrRoll();if(!ro)return{f,r:r0,u:u0};const a=Math.cos(ro),b=Math.sin(ro);return{f,r:r0.map((v,i)=>v*a+u0[i]*b),u:u0.map((v,i)=>v*a-r0[i]*b)}}
const COAT=[.20,.19,.23],VEST=[.55,.16,.08],COA0=COAT,VES0=VEST,SKIN=[.62,.42,.30],GUN=[.08,.08,.09];
function light(P){moodU(P);lichtU(P);weitU(P);gl.uniform3f(P.u.uCam,cx0,cy0,cz0);gl.uniform3fv(P.u.uSun,sun);if(P.u.uPL)gl.uniform4fv(P.u.uPL,plA);if(P.u.uPC)gl.uniform3fv(P.u.uPC,pcA);if(P.u.uTa)gl.uniform4fv(P.u.uTa,lampeU());if(P.u.uSh)gl.uniform1i(P.u.uSh,0)}
function spielTreffer(b,sp,v0){
    if(sp>16&&b.mass>12&&!b.isLift&&!b.flug&&!b.zug){const ki=b.wagen&&b.wagen.ki;for(const e of foes)if(e.hp>0&&boxBody(b,e.x,e.y,e.z,1.7,7.6))if(ki){if(!e.boss&&!(e.taumel>0)){e.taumel=1.1;e.vx=v0[0]*.7;e.vz=v0[2]*.7;e.vy=9}}else hurtFoe(e,Math.min(200,sp*b.mass*.1),[v0[0]*.6,6,v0[2]*.6]);
      if(plHit<0&&b.own<0&&!b.keep&&!drive&&!(grab&&grab.b===b)&&boxBody(b,pl.x,pl.y,pl.z,1.5,7.6)){plHit=.5;hurt(Math.min(70,sp*b.mass*.03))}}
}
function spielPosition(){seilPhys();if(grab)holdStep();return {x:pl.x,y:drive||FLIEG.an||MASCH.an?400:pl.y+3.45,z:pl.z}}
function spielAntrieb(){maschPhys();truckStep();liftStep()}
function spielFilm(dms){if(ECHO47.an&&running){echo47Bild(dms);return true}return false}
function spielZeit(dms){if(BENCH)bench(dms);if(FOTO.an)fotoStep(dms);else if(EN.film)enFilmBild(dms);else if(REP.an)repTick(dms);else if(!KRT.an)acc=Math.min(acc+dms/1000*FO.ts,.05);}
function spielAktiv(){return !ECHO47.an&&!FOTO.an}
function spielBild(dms){titelStep(dms);titelBild();fotoBild();live=false;if(running&&!FOTO.an){hudFrame();karteHud()}}
