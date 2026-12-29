'use strict';
const solid=(x,y,z)=>y>=MMHost.H?false:(x<0||z<0||y<0||x>=MMHost.W||z>=MMHost.D)?true:V[idx(x,y,z)]!==0;
let seed=1337; const rnd=()=>{seed=(seed*1664525+1013904223)|0;return (seed>>>0)/4294967296};
const hash=(x,z)=>{let h=Math.imul(x,374761393)+Math.imul(z,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
function noise(x,z){const xi=Math.floor(x),zi=Math.floor(z);let u=x-xi,v=z-zi;u=u*u*(3-2*u);v=v*v*(3-2*v);
  const a=hash(xi,zi),b=hash(xi+1,zi),c=hash(xi,zi+1),d=hash(xi+1,zi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const clamp=(x,a,b)=>x<a?a:x>b?b:x, sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
