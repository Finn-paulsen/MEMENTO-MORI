'use strict';
let rec=null,last=0,acc=0,hist=[],perfT=0,showPerf=false,lowT=0;
function frame(now){requestAnimationFrame(frame);const dms=Math.min(250,now-last);last=now;if(!MMHost.ready)return;if(MMHost.spielFilm(dms))return;const t0=performance.now();
  live=MMHost.running;physMs=physN=0;if(MMHost.running){MMHost.spielZeit(dms);let n=0;while(MMHost.spielAktiv()&&acc>=1/120&&n<6){MMHost.update(1/120);acc-=1/120;n++}}
  let done=0;for(const c of dirty){dirty.delete(c);mesh(c);if(++done&&performance.now()-t0>5)break}
  // Das ferne Land entsteht im Hintergrund, das Nächste zuerst
  fernStep(performance.now(),MMHost.running?3:10);
  MMHost.spielBild(dms);
  const cpu=performance.now()-t0;if(MMHost.running){hist.push(dms);if(hist.length>400)hist.shift();if(rec){rec.dt.push(dms);rec.cpu.push(cpu)}
    if(now-perfT>400){perfT=now;const a=hist.reduce((x,y)=>x+y,0)/hist.length,s=[...hist].sort((x,y)=>y-x),lo=s[Math.floor(s.length*.01)];if(showPerf)$('#perf').innerText=`${Math.round(1000/a)} FPS\n1 % Low: ${Math.round(1000/lo)}\nCPU ${cpu.toFixed(1)} ms, GPU ${gpuMs.toFixed(1)} ms\n${W2} x ${H2}`;
      // Auflösung automatisch senken, wenn 60 FPS in Gefahr sind
      const r=hist.slice(-40).reduce((x,y)=>x+y,0)/Math.min(40,hist.length);if(!BENCH){if(r>19&&gpuMs>12&&scale>.55&&now-lowT>1500){scale-=.1;lowT=now}else if(scale<1&&gpuMs<8&&now-lowT>6000){scale=Math.min(1,scale+.1);lowT=now}}}}}
