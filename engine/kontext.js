'use strict';
/* -------------------------------------------------------------- WebGL */
const Qs=new URLSearchParams(location.search), BENCH=Qs.has('bench'), FW=+Qs.get('w')||0, FH=+Qs.get('h')||0;
const cv=document.getElementById('c'), gl=cv.getContext('webgl2',{antialias:false,powerPreference:'high-performance',alpha:false,desynchronized:false});
const $=s=>document.querySelector(s);
if(!gl)$('#story').textContent='Dieser Browser stellt kein WebGL2 bereit. Bitte in Chrome oder Edge öffnen und dort die Hardwarebeschleunigung einschalten.';
const SM=3072;
