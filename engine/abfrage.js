'use strict';
/* Greifen, ziehen, werfen */
function dynRay(o,d,max){if(!PW)return null;const h=PW.castRay(new RP.Ray({x:o[0],y:o[1],z:o[2]},{x:d[0],y:d[1],z:d[2]}),max,true,RP.QueryFilterFlags.EXCLUDE_FIXED|RP.QueryFilterFlags.EXCLUDE_KINEMATIC);if(!h)return null;const rb=h.collider.parent(),b=rb&&BY.get(rb.handle);return b?{t:h.timeOfImpact,b,rb}:null}
function setGroups(b,g){for(const o of b.rag?b.rag.parts:[b])for(let i=0;i<o.rb.numColliders();i++)o.rb.collider(i).setCollisionGroups(g)}
