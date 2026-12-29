import {spawn,execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {mkdirSync,mkdtempSync,appendFileSync,readFileSync,writeFileSync} from 'node:fs';
import {setTimeout as sleep} from 'node:timers/promises';
const apps={edge:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',electron:'out/Memento Mori-win32-x64/Memento Mori.exe',tauri:'target/release/memento-mori.exe'};
mkdirSync('profiles',{recursive:true});
for(const name of process.argv.slice(2)){
 const dir=mkdtempSync(resolve('profiles',name)),port=12000+Math.floor(Math.random()*20000);
 const flags=['--remote-debugging-port='+port,'--no-first-run','--disable-extensions','--autoplay-policy=no-user-gesture-required','--disable-frame-rate-limit','--disable-gpu-vsync'];
 if(process.env.MM_SYNC)flags.splice(3);
 const args=name==='tauri'?[]:[...flags,'--user-data-dir='+dir];
 if(name==='edge')args.push('--start-fullscreen','--app='+pathToFileURL(resolve('game/memento-mori.html')).href);
 const t=Date.now(),p=spawn(resolve(apps[name]),args,{stdio:'ignore',env:{...process.env,WEBVIEW2_USER_DATA_FOLDER:dir,WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS:flags.join(' ')}});
 console.log(name,p.pid);let ws;
 try{
 let page;
 for(let i=0;i<120&&!page;i++){
 await sleep(250);
 try{const pages=await (await fetch('http://127.0.0.1:'+port+'/json')).json();page=pages.find(x=>x.url.includes('memento-mori.html'));if(i===25)console.log(pages.map(x=>x.url))}catch{}
 }
 if(!page)throw Error('Kein Spiel gefunden');
 ws=new WebSocket(page.webSocketDebuggerUrl);
 await new Promise(r=>ws.onopen=r);
 let id=0;const queue=new Map();
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id){queue.get(d.id)?.(d);queue.delete(d.id)}};
 const send=(method,params={})=>new Promise(r=>{queue.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
 const ev=async expression=>{const {result:r,error}=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,timeout:90000});if(error||r?.exceptionDetails)throw Error(JSON.stringify(error||r.exceptionDetails).slice(0,400));return r.result.value};
 while(!await ev("typeof ready!=='undefined'&&ready")){if(Date.now()-t>100000||await ev("document.getElementById('story')?.textContent.startsWith('Fehler:')"))throw Error(await ev("document.getElementById('story').textContent"));await sleep(250)}
 const row={name,sync:!!process.env.MM_SYNC,ms:Date.now()-t};
 console.log('ready',row.ms);
 await send('Emulation.setDeviceMetricsOverride',{width:2560,height:1440,deviceScaleFactor:1,mobile:false});
 row.info=await ev("lowT=Infinity;scale=1;resize();[W2,H2,document.hidden,hatStand(),navigator.userAgent,gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)]");
 console.log(row.info);
 if(row.info[3]||row.info[2]||row.info[0]!==2560||row.info[1]!==1440)throw Error('Profil oder Auflösung');
 if(process.env.MM_IMPORT){
  const data=readFileSync('profiles/transfer.json','utf8');
  const result=await ev(`(async()=>{
   if(window.__TAURI__){
    if(!document.querySelector('#optionen select[aria-label="Speicherplatz"]'))throw Error('Men� fehlt');
    await window.__TAURI__.core.invoke('spielstand',{slot:1,data:null})
   }
   const save=JSON.parse(${JSON.stringify(data)});
   await mmImport(save);
   const other=await mmExport();
   let protectedSave=false;
   try{await mmImport(save)}catch{protectedSave=true}
   await mmImport(save,true);
   return [JSON.stringify(other)===JSON.stringify(save),other.blocks.length,protectedSave]
  })()`);
  console.log('Import',result);
  if(!result[0]||!result[1]||!result[2])throw Error('Transfer fehlgeschlagen');
  await send('Page.reload');
  await sleep(2500);
  while(!await ev("typeof ready!=='undefined'&&ready")){if(Date.now()-t>140000)throw Error('Reload');await sleep(250)}
  console.log('Reload',await ev("[hatStand(),GEAEND.size,document.querySelector('#go').textContent]"));
  if(name==='tauri')console.log('Fullscreen',await ev('window.__TAURI__.window.getCurrentWindow().isFullscreen()'));
  continue
 }
 const measure=async(ms,init='')=>ev(`new Promise(resolve=>{const a=[],g=[];let last=performance.now(),start=last; ${init}
 function tick(){const n=performance.now();a.push(n-last);last=n;g.push(gpuMs);if(n-start<${ms})return requestAnimationFrame(tick);
 a.sort((x,y)=>x-y);const avg=x=>x.reduce((s,v)=>s+v,0)/x.length;
 resolve([1000/avg(a),1000/avg(a.slice(Math.floor(.99*a.length))),a[Math.floor(.99*a.length)],avg(g),W2,H2,gl.getError()].map(x=>+x.toFixed(2)))}
 requestAnimationFrame(tick)})`);
 await sleep(2200);row.title=await measure(5000);
 await ev("chapter(0);start.did=true;document.querySelector('#menu').style.display='none';document.querySelector('#hud').style.display='block';running=true;setGoal();weap();hurt=()=>{};showPerf=false;setMood('morgen',true);fly=true;Object.assign(pl,{x:548,z:684,y:35,yaw:.17,pitch:.03,eye:41.3,vy:0});1");
 await sleep(3000);
 const samples=[];
 const monitor=spawn('nvidia-smi',['--query-gpu=utilization.gpu,memory.used','--format=csv,noheader,nounits','-lms','500'],{stdio:['ignore','pipe','ignore']});
 monitor.stdout.on('data',d=>samples.push(String(d)));
 const cpu=()=>execFileSync('powershell.exe',['-NoProfile','-Command','(Get-Process | Measure-Object CPU -Sum).Sum.ToString([cultureinfo]::InvariantCulture)']).toString().trim();
 const before=+cpu(),cpuStart=performance.now();
 row.yard=await measure(8000);
 const after=+cpu();
 row.cpu=+((after-before)*100000/(performance.now()-cpuStart)/Number(process.env.NUMBER_OF_PROCESSORS)).toFixed(1);
 monitor.kill();
 row.gpu=samples.join('').trim().split(/\r?\n/).map(x=>x.split(',').map(Number));

 row.mem=execFileSync('powershell.exe',['-NoProfile','-Command',`$all=Get-CimInstance Win32_Process;$ids=@(${p.pid});for($i=0;$i -lt 4;$i++){$ids+=@($all|Where-Object {$_.ParentProcessId -in $ids -and $_.ProcessId -notin $ids}|Select-Object -ExpandProperty ProcessId)};[int](((Get-Process -Id $ids -ErrorAction SilentlyContinue|Measure-Object PrivateMemorySize64 -Sum).Sum)/1MB)`]).toString().trim();
 row.blast=await measure(5000,'explode(554,42,636,10);');
 row.input=[];
 for(let i=0;i<12;i++){
  await ev("window.mmDelay=null;addEventListener('keydown',e=>requestAnimationFrame(()=>window.mmDelay=performance.now()-e.timeStamp),{once:true,capture:true});1");
  for(const type of ['keyDown','keyUp'])await send('Input.dispatchKeyEvent',{type,key:'F13',code:'F13',windowsVirtualKeyCode:124});
  await sleep(60);
  row.input.push(await ev("window.mmDelay"))
 }
 row.transfer=await ev(`(async()=>{
 running=false;
 const data=await mmExport();
 const blocks=mmPruefe(JSON.parse(JSON.stringify(data)));
 return [data.format,blocks.length,document.querySelector('#aktionen').textContent.includes('Spiel beenden'),!!document.getElementById('mmIn'),typeof window.__TAURI__]
 })()`);
 if(process.env.MM_EXPORT)writeFileSync('profiles/transfer.json',await ev('merke();saveS(1);mmExport().then(JSON.stringify)'));
 console.log(JSON.stringify(row));appendFileSync('profiles/results.jsonl',JSON.stringify(row)+'\n');
 }catch(e){console.error(String(e))}finally{ws?.close();if(p.exitCode===null)try{execFileSync('taskkill',['/PID',String(p.pid),'/T','/F'],{stdio:'ignore'})}catch{}}
 await sleep(1500)
}
