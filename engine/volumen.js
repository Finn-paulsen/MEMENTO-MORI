'use strict';
function box(x0,y0,z0,x1,y1,z1,m){x0=Math.max(0,x0|0);z0=Math.max(0,z0|0);y0=Math.max(1,y0|0);x1=Math.min(MMHost.W-1,x1|0);z1=Math.min(MMHost.D-1,z1|0);y1=Math.min(MMHost.H-1,y1|0);
  for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){const o=idx(0,y,z);V.fill(m,o+x0,o+x1+1)}}
