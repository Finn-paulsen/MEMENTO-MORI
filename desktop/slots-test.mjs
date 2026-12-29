import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const events={},slots=new Map(),select={value:'1'},save={},load={};
const el=()=>({style:{},append(){},prepend(){},querySelector:()=>select,querySelectorAll:()=>[save,load]});
let tick,current=1,loaded=0;
const ctx={
 window:{__TAURI__:{window:{getCurrentWindow:el},core:{invoke:async(_, {slot,data})=>{
  if(data===null)return slots.get(slot);
  slots.set(slot,data)
 }}},addEventListener:(key,f)=>events[key]=f},
 document:{getElementById:el,createElement:el,body:el(),exitPointerLock:()=>{ctx.running=false;events['mm-pause']()}},
 setInterval:f=>tick=f,setTimeout(){},clearTimeout(){},location:{reload(){}},
 ready:true,spDB:true,wiese:false,GF:{},neuesSpiel:{},BENCH:false,running:true,start:{did:true},
 mmExport:async()=>({current}),mmPruefe:d=>assert.ok(d.current),mmImport:async d=>loaded=d.current
};
for(const name of ['../engine/speicher.js','desktop.js'])runInNewContext(readFileSync(name,'utf8'),ctx);
const flush=()=>new Promise(r=>setImmediate(r));
async function key(code){let blocked=false;events.keydown({code,preventDefault:()=>blocked=true,stopImmediatePropagation(){}});assert.ok(blocked);await flush()}
await key('F5');assert.equal(JSON.parse(slots.get(4)).current,1);
current=2;
for(let i=0;i<120;i++)tick();
await flush();assert.equal(JSON.parse(slots.get(5)).current,2);
current=3;await key('F9');assert.equal(loaded,1);assert.equal(JSON.parse(slots.get(0)).current,3);
events['mm-pause']();await flush();assert.equal(JSON.parse(slots.get(5)).current,3);
ctx.wiese=true;current=4;await key('F5');assert.equal(JSON.parse(slots.get(4)).current,1);
ctx.wiese=false;await save.onclick();current=5;await save.onclick();assert.equal(JSON.parse(slots.get(1)).current,4);
console.log('F5, F9, Autosave, Pause, Backup, Spielwiese und Überschreibschutz OK');
