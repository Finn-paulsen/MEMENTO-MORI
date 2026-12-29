'use strict';
/* Ragdolls */
// Maße wie die stehende Figur: Hüfte 3,68, Schulter 6,4, Hals 6,85
const RAG=[[0,5.15,0,1.9,3.1,1.15,14],[0,7.6,0,1.2,1.4,1.25,4,0,0,6.85,0],[-1.32,5.68,0,.6,1.44,.65,2.5,0,-1.32,6.35,0],[1.32,5.68,0,.6,1.44,.65,2.5,0,1.32,6.35,0],[-1.32,4.08,0,.54,1.74,.6,2,2,-1.32,4.96,0,1],[1.32,4.08,0,.54,1.74,.6,2,3,1.32,4.96,0,1],[-.47,2.8,0,.8,1.68,.85,4,0,-.47,3.68,0],[.47,2.8,0,.8,1.68,.85,4,0,.47,3.68,0],[-.47,.98,0,.76,1.92,.85,3,6,-.47,1.96,0,-1],[.47,.98,0,.76,1.92,.85,3,7,.47,1.96,0,-1]];
function ragdoll(e,d){if(rags.length>15)killRag(rags[0]);const q=qy(e.yaw),ve=e.ves||VEST,co=e.coat||COAT,cols=[ve,SKIN,ve,ve,SKIN,SKIN,co,co,co,co],g={parts:[],k:e.k,look:e.look,found:false,mass:42,age:0};
  RAG.forEach((a,i)=>{const p=qrot(q,a[0],a[1],a[2]),pos=[e.x+p[0],e.y+p[1]+.05,e.z+p[2]],f=i===0?1:.6+R()*.5;
    const rb=PW.createRigidBody(RP.RigidBodyDesc.dynamic().setTranslation(...pos).setRotation({x:q[0],y:q[1],z:q[2],w:q[3]}).setLinvel(e.vx+d[0]*f,e.vy+d[1]*f,e.vz+d[2]*f).setAngularDamping(2.2).setLinearDamping(.1).setCcdEnabled(true));
    PW.createCollider(RP.ColliderDesc.cuboid(a[3]/2-.06,a[4]/2-.06,a[5]/2-.06).setMass(a[6]).setFriction(.9).setCollisionGroups(G_DYN),rb);
    const o={rb,rag:g,s:[a[3],a[4],a[5]],c:cols[i],mass:a[6],p:pos,pp:pos.slice(),q:q.slice(),pq:q.slice(),v:[0,0,0]};g.parts.push(o);BY.set(rb.handle,o);
    if(i){const P=RAG[a[7]],A={x:a[8]-P[0],y:a[9]-P[1],z:a[10]-P[2]},B={x:a[8]-a[0],y:a[9]-a[1],z:a[10]-a[2]};const j=PW.createImpulseJoint(a[11]?RP.JointData.revolute(A,B,{x:1,y:0,z:0}):RP.JointData.spherical(A,B),g.parts[a[7]].rb,rb,true);if(a[11])j.setLimits(a[11]>0?0:-2.2,a[11]>0?2.2:0);j.setContactsEnabled(false)}});
  g.ri=leicheVon(e);rags.push(g)}
function killRag(g){for(const o of g.parts){if(grab&&grab.rb===o.rb)drop();BY.delete(o.rb.handle);PW.removeRigidBody(o.rb)}rags.splice(rags.indexOf(g),1)}
