'use strict';
// Alte Spielstände speichern die Geometrie, aber keine laufenden Maschinen.
function werkPruefen(start){
  const s=WS,g=WK.g;
  const da=(x0,y0,z0,x1,y1,z1)=>{let n=0,a=0;for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z+=1)for(let x=x0;x<=x1;x++){a++;if(V[idx(x,y,z)])n++}return n/a>.5};
  s.k1=da(690,g,934,694,g+2,936);
  s.k2=da(690,g,944,694,g+2,946);
  s.kd=da(689,g,961,696,g+4,966);
  s.gen=da(755,g,945,765,g+10,949);
  const ro=da(743,g+18,934,744,g+20,936)&&da(750,g+18,934,752,g+20,936)&&da(759,g+13,934,761,g+15,936);
  s.becken=da(715,g+1,938,715,g+4,954)&&da(733,g+1,938,733,g+4,954)&&da(716,g+1,937,732,g+4,937)&&da(716,g+1,955,732,g+4,955);
  const lager=!!(V[idx(758,g+2,916)]||V[idx(762,g+2,916)]);
  if(start&&(!lager||!ro||!s.becken||!s.k1||!s.k2||!s.gen)){
    Object.assign(s,{still:true,turb:false,rohr:ro,P:0,H:0,T:20,w:s.becken?1:0,n:0,p:1,strom:0,r:0,sicht:0,f1:0,f2:0});
    for(const id of ['sa','sb','sc'])setz(id,0);
    return
  }
  if(s.still)return;
  if(s.rohr&&!ro){s.rohr=false;ton('l_dampf',750,g+19,935,{v:1.3,ref:60})}
  if(!lager&&s.turb&&s.n>20)turbineWeg()
}
