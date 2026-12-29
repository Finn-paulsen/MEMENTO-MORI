'use strict';
const SITE={home:{x:300,z:770,r:44,h:27},saw:{x:540,z:640,r:62,h:28},quarry:{x:770,z:420,r:66,h:24},tower:{x:380,z:250,r:76,h:30},city:{x:800,z:800,r:84,h:28},werk:{x:742,z:930,r:72,h:26,b:26}};
const SL=Object.values(SITE), ROADS=[[SITE.home,SITE.saw],[SITE.saw,SITE.quarry],[SITE.quarry,SITE.tower],[SITE.saw,SITE.tower],[SITE.home,SITE.city],[SITE.saw,SITE.city],[SITE.quarry,SITE.city],[{x:764,z:836},{x:740,z:900}]];
function roadDist(x,z,RL=ROADS){let m=1e9;const wob=(noise(x/38,z/38)-.5)*26;
  for(const[a,b]of RL){const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz),t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(L*L),0,1);
    const s=Math.min(1,Math.min(t,1-t)*6);m=Math.min(m,Math.abs(((x-a.x)*dz-(z-a.z)*dx)/L+wob*s)+(t<=0||t>=1?99:0))}return m}
