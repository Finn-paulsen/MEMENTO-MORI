'use strict';
/* -------------------------------------------------------------- Ton */
// steht in js/ton.js
/* ------------------------------------------------------------- Spieler */
const pl_has0=[true,...Array(19).fill(false)];
const pl={x:300.5,y:30,z:805.5,vx:0,vy:0,vz:0,yaw:0,pitch:0,hp:100,ground:false,eye:30,hurtT:9,wp:0,has:pl_has0,cool:0,kick:0,bob:0};
const keys={};let mouse=false,running=false,ready=false,won=false,mission=0,fly=false;
