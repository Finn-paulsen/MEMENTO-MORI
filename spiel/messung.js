'use strict';
/* ----------------------------------------------------------- Messlauf */
let bt=0,bn=0,bx=0;const PH=['Überflug','Sägewerk sprengen','Turm sprengen','Ausklang'];const BR={};
function bench(ms){if(!rec){rec={dt:[],cpu:[],gpu:[]};bt=0}const dt=ms/1000;bt+=dt;fly=true;const ph=bt<6?0:bt<13?1:bt<25?2:bt<30?3:4;
  if(ph!==bn||ph===4){const q=(a,p)=>{const s=[...a].sort((x,y)=>x-y);return +s[Math.min(s.length-1,Math.floor(s.length*p))].toFixed(2)},m=a=>+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2);BR[PH[bn]]={frames:rec.dt.length,avgFps:+(1000/m(rec.dt)).toFixed(1),low1Fps:+(1000/q(rec.dt,.99)).toFixed(1),maxMs:q(rec.dt,1),over16:rec.dt.filter(x=>x>17.5).length,cpuAvg:m(rec.cpu),cpuP99:q(rec.cpu,.99),cpuMax:q(rec.cpu,1),gpuAvg:rec.gpu.length?m(rec.gpu):null,gpuP99:rec.gpu.length?q(rec.gpu,.99):null,quads:stat.quads,draws:stat.draw,res:W2+'x'+H2,turm:+(towerCount()/tw0).toFixed(2)};bn=ph;rec={dt:[],cpu:[],gpu:[]};if(ph===4){window.BENCH_RESULT=BR;running=false;$('#perf').innerText=JSON.stringify(BR,null,1);return}}
  const look=(x,y,z)=>{const dx=x-pl.x,dy=y-pl.eye,dz=z-pl.z;pl.yaw=Math.atan2(-dx,-dz);pl.pitch=Math.atan2(dy,Math.hypot(dx,dz))};bx-=dt;
  if(ph===0){const a=bt/6*6.28;pl.x=512+Math.cos(a)*250;pl.z=512+Math.sin(a)*250;pl.eye=82;look(512+Math.cos(a+1)*180,30,512+Math.sin(a+1)*180)}
  if(ph===1){const a=bt*.2;pl.x=540+Math.cos(a)*85;pl.z=640+Math.sin(a)*85;pl.eye=54;look(540,32,630);if(bx<0){bx=.33;explode(540+(R()-.5)*70,29+R()*14,626+(R()-.5)*50,11)}}
  if(ph>=2){const a=bt*.1;pl.x=380+Math.cos(a)*115;pl.z=250+Math.sin(a)*115;pl.eye=58;look(380,48,250);if(ph===2&&bx<0){bx=.4;const s=R()<.5;explode(380+(s?(R()<.5?-19:19):(R()-.5)*38),33+R()*5,250+(s?(R()-.5)*38:(R()<.5?-19:19)),11)}}
  pl.y=pl.eye-6.3}
