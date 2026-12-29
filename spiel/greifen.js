'use strict';
function aim(){const o=[pl.x,pl.eye,pl.z],d=fwd(),h=dynRay(o,d,16);if(!h)return null;const w=ray(...o,...d,16);return w&&w.t<h.t-.3?null:h}
function take(){if(drive||FLIEG.an||MASCH.an)return;if(grab)return drop();const h=aim();if(!h||h.b.keep)return;const f=fwd(),b=h.b,q=[-b.q[0],-b.q[1],-b.q[2],b.q[3]];grab={rb:h.rb,b,l:qrot(q,pl.x+f[0]*h.t-b.p[0],pl.eye+f[1]*h.t-b.p[1],pl.z+f[2]*h.t-b.p[2]),dist:clamp(h.t,b.rag?6:7+Math.min(4,b.rad*.5),13)};setGroups(b,G_HELD);h.rb.setAngularDamping(7);h.rb.wakeUp()}
function drop(){if(!grab)return;const b=grab.b;grab=null;if(b.rb){setGroups(b,b.br?G_BR:G_DYN);b.rb.setAngularDamping(b.rag?2.2:.25)}}
function toss(){const g=grab,f=fwd();drop();const m=g.b.rag?g.b.rag.mass:g.b.mass,s=Math.min(62,3400/m);for(const o of g.b.rag?g.b.rag.parts:[g.b]){const v=o.rb.linvel();o.rb.setLinvel({x:v.x*.3+f[0]*s,y:v.y*.3+f[1]*s+5,z:v.z*.3+f[2]*s},true);o.own=.5}boom(.12,300,.2);pl.cool=.35}
function holdStep(){const{rb,b,l,dist}=grab,f=fwd(),r=qrot(b.q,...l),P=[b.p[0]+r[0],b.p[1]+r[1],b.p[2]+r[2]],T=[pl.x+f[0]*dist,pl.eye+f[1]*dist-.4,pl.z+f[2]*dist],e=[T[0]-P[0],T[1]-P[1],T[2]-P[2]],L=Math.hypot(...e);if(L>16){drop();return}
  const v=arr(rb.linvel()),w=arr(rb.angvel()),pv=[v[0]+w[1]*r[2]-w[2]*r[1],v[1]+w[2]*r[0]-w[0]*r[2],v[2]+w[0]*r[1]-w[1]*r[0]],M=b.rag?b.rag.mass*.55:b.mass,k=Math.min(11,55/(L||1));let j=[0,1,2].map(a=>(e[a]*k-pv[a])*M*.38+(a===1?M*.95:0));const J=Math.hypot(...j),mx=130;if(J>mx)j=j.map(a=>a*mx/J);
  rb.applyImpulseAtPoint(xyz(j),xyz(P),true)}
