'use strict';
/* ------------------------------------------------------ Zerstörung & Statik */
const checks=[];
function carve(cx,cy,cz,r,push){
  const e=r*1.35,x0=Math.max(0,Math.floor(cx-e)),x1=Math.min(MMHost.W-1,Math.ceil(cx+e)),y0=Math.max(1,Math.floor(cy-e)),y1=Math.min(MMHost.H-1,Math.ceil(cy+e)),z0=Math.max(0,Math.floor(cz-e)),z1=Math.min(MMHost.D-1,Math.ceil(cz+e));
  let n=0;const keep=Math.min(1,150/(r*r*r*1.6)),pzN=MMHost.panzerNah(x0,y0,z0,x1,y1,z1);
  for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const i=idx(x,y,z),m=V[i];if(!m||m===MMHost.BED||pzN&&MMHost.panzer(x,y,z))continue;const dx=x+.5-cx,dy=y+.5-cy,dz=z+.5-cz,q=dx*dx+dy*dy+dz*dz,k=r*MMHost.HARD[m]*(.82+hash(x*7+y,z*13+y)*.3);
    if(q>k*k)continue;MMHost.bruchMerken(x,y,z);V[i]=0;n++;if(R()<keep){const l=1/(Math.sqrt(q)+1),p=push*(.4+R());debris(x+.5,y+.5,z+.5,dx*l*p+(R()-.5)*9,dy*l*p+R()*push*.7+4,dz*l*p+(R()-.5)*9,.5+R()*.7,m)}}
  if(n){markBox(x0,y0,z0,x1,y1,z1);checks.push([x0-1,y0-1,z0-1,x1+1,y1+1,z1+1]);if(MMHost.HT.length)MMHost.twTreffer(cx,cy,cz,r)}return n}
const QN=120000,Q=new Int32Array(QN),NB=[1,-1,MMHost.W,-MMHost.W,MMHost.WD,-MMHost.WD];
// Trägt eine Schicht mehr als LOAD_MAX Voxel je tragendem Voxel, bricht der Bau dort
const LAY=new Int32Array(MMHost.H),ALL=new Int32Array(MMHost.H),LOAD_MAX=380;
let job=null; // läuft in Häppchen von 2 ms, damit große Gebäude kein Bild aufhalten
function stepSupport(){if(!job&&checks.length)job=support(checks.shift());if(!job)return;const t=performance.now();do if(job.next().done){job=null;return}while(performance.now()-t<2)}
function*support(b){ // Zusammenhang mit dem Boden prüfen; was nichts mehr trägt, fällt
  let end=0;const [x0,y0,z0,x1,y1,z1]=b,loose=[];
  for(let y=Math.max(1,y0);y<=Math.min(MMHost.H-1,y1);y++)for(let z=Math.max(1,z0);z<=Math.min(MMHost.D-2,z1);z++)for(let x=Math.max(1,x0);x<=Math.min(MMHost.W-2,x1);x++){
    const s=idx(x,y,z);if(V[s]<=MMHost.TERR||SEEN[s]||MMHost.panzerZelle(s))continue;const start=end;let rd=end,con=0,full=false;Q[end++]=s;SEEN[s]=1;
    while(rd<end){if(rd%1500===1499)yield;const i=Q[rd++];if(!V[i])continue;for(let k=0;k<6;k++){const j=i+NB[k];if(j<0||j>=V.length)continue;const m=V[j];if(!m)continue;if(m<=MMHost.TERR){con++;continue}if(SEEN[j])continue;if(MMHost.panzerZelle(j)){con++;continue}if(end>=QN){full=true;break}SEEN[j]=1;Q[end++]=j}if(full)break}
    const n=end-start;if(full)break;if(MMHost.GF.an&&MMHost.gfTraegt(start,end))continue;if(con===0){loose.push([start,end]);continue}
    if(n>1500){LAY.fill(0);ALL.fill(0);for(let i=start;i<end;i++){const j=Q[i],y=voxelY(j);ALL[y]++;if(V[j]!==MMHost.GLASS&&V[j]!==MMHost.GLUT)LAY[y]+=V[j]===62?2:1}
      let up=n,cut=-1;for(let y=0;y<MMHost.H;y++){if(!ALL[y])continue;up-=ALL[y];if(up<900)break;if(up/(LAY[y]+1)>LOAD_MAX){cut=y;break}}
      if(cut>=0&&MMHost.vorwarnung(start,end,cut,b))continue;
      if(cut>=0){ // Etage um die Bruchstelle wird zermalmt, der Rest kippt weg von den verbliebenen Stützen
        let e=start,sx=0,sz=0,sn=0,ux=0,uz=0;const cb=[1e9,1e9,1e9,0,0,0];
        for(let i=start;i<end;i++){const j=Q[i],y=voxelY(j),x=j&MMHost.XM,z=voxelZ(j);if(y===cut&&V[j]!==MMHost.GLASS){sx+=x;sz+=z;sn++}
          if(y>cut+6){ux+=x;uz+=z;Q[i]=Q[e];Q[e++]=j}
          else if(y>=cut-8&&V[j-MMHost.WD]>MMHost.TERR|V[j-MMHost.WD]===0){if(R()<.05)debris(x+.5,y+.5,z+.5,(R()-.5)*34,R()*12,(R()-.5)*34,.95,V[j]);if(R()<.004)puff(x,y,z,(x-ux/(e-start||1))*1.2,6,(z-uz/(e-start||1))*1.2,8,9,2+R()*1.5,DUST,.5);V[j]=0;cb[0]=Math.min(cb[0],x);cb[1]=Math.min(cb[1],y);cb[2]=Math.min(cb[2],z);cb[3]=Math.max(cb[3],x);cb[4]=Math.max(cb[4],y);cb[5]=Math.max(cb[5],z)}}
        if(cb[3]){markBox(...cb);checks.push(cb.map((v,i)=>v+(i<3?-1:1)))}
        const k=e-start;if(k)loose.push([start,e,sn?[ux/k-sx/sn,uz/k-sz/sn]:null])}}}
  for(const[a,e,t]of loose)detach(a,e,t);
  for(let i=0;i<end;i++)SEEN[Q[i]]=0;
}
function detach(a,e,tip){{let w=a;for(let k=a;k<e;k++)if(V[Q[k]]){const t=Q[w];Q[w++]=Q[k];Q[k]=t}e=w}const n=e-a;if(!n)return;const X=new Int16Array(n),Y=new Int16Array(n),Z=new Int16Array(n),M=new Uint8Array(n);let x0=1e9,y0=1e9,z0=1e9,x1=0,y1=0,z1=0;
  for(let k=0;k<n;k++){const i=Q[a+k],x=i&MMHost.XM,z=voxelZ(i),y=voxelY(i);X[k]=x;Y[k]=y;Z[k]=z;M[k]=V[i];MMHost.bruchMerken(x,y,z);V[i]=0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}
  markBox(x0,y0,z0,x1,y1,z1);
  if(n<14){for(let k=0;k<n;k++)debris(X[k]+.5,Y[k]+.5,Z[k]+.5,(R()-.5)*8,R()*4,(R()-.5)*8,.95,M[k]);return}
  const b=mkBody(X,Y,Z,M,n),bw=[(R()-.5)*.25,(R()-.5)*.1,(R()-.5)*.25];b.bruch=true;
  if(n>28&&Math.hypot(b.com[0]-MMHost.pl.x,b.com[2]-MMHost.pl.z)<64){
    if(M.some(m=>MMHost.SOFT[m])&&M.some(m=>m===MMHost.WOOD||m===MMHost.BIRCH))MMHost.ichSag('baum',1.2);
    else if(n>180)MMHost.ichSag('bruch')
  }
  if(tip){const l=Math.hypot(...tip)||1,k=Math.min(.5,l*.07);bw[0]+=tip[1]/l*k;bw[2]-=tip[0]/l*k}place(b,b.com,[0,0,0,1],[0,0,0],bw);if(n>4000){MMHost.ton('einsturz',...b.com,{v:1.3,ref:150,min:1});for(let i=0;i<90;i++){const a=R()*6.28,q=12+R()*14,c=Math.cos(a),t=Math.sin(a);puff(b.com[0]+c*q,y0-4+R()*10,b.com[2]+t*q,c*(14+R()*34),2+R()*12,t*(14+R()*34),7+R()*8,7,2.2+R()*2.6,DUST,.5)}}}
