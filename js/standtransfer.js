'use strict';
// Tragbarer Stand v1. Die Welt bleibt nach der bestehenden 32³-RLE kodiert.
async function mmExport(live=false){
 if(!spDB||(running&&!live)||wiese||GF.an||GF.fertig||neuesSpiel.an)throw Error('Nur im pausierten Hauptspiel verfügbar.');
 if(live&&running)merke();
 if(spLauf){for(const _ of spLauf){}spLauf=null}
 if(start.did)speicherJetzt();
 const progress=Object.fromEntries(STANDK.map(k=>[k,JSON.parse(localStorage.getItem(k)||'null')]));
 const store=spDB.transaction('welt').objectStore('welt');
 const read=req=>new Promise((ok,no)=>{req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)});
 const [keys,values]=await Promise.all([read(store.getAllKeys()),read(store.getAll())]);

 const blocks=[];
 let state=null;
 keys.forEach((k,i)=>{
  if(k==='stand')state=values[i];
  else blocks.push([k,values[i].toBase64()]);
 });
 return {format:'memento-mori/1',progress,state,blocks}
}
function mmPruefe({format,progress,state,blocks}){
 const fail=()=>{throw Error('Unvollständiger oder inkompatibler Spielstand.')};
 if(format!=='memento-mori/1'||!Array.isArray(blocks)||blocks.length>chunks.length||!progress)fail();
 if((state||blocks.length)&&(!state||state.bau!==WELTBAU||state.flug!==FLUGBAU||state.kryo!==KRYOBAU||state.eden!==EDENBAU))fail();
 for(const k of STANDK){
  const v=progress[k];
  if(v===null)continue;
  if(k.endsWith('kapitel')?(!Number.isInteger(v)||v<0||v>11):(!v||typeof v!=='object'||Array.isArray(v)))fail()
 }
 const seen=new Set();
 return blocks.map(([key,data])=>{
  if(!Number.isInteger(key)||key<0||key>=chunks.length||seen.has(key)||typeof data!=='string'||data.length>88000)fail();
  seen.add(key);
  const a=b64(data);let n=0;
  for(let i=0;i<a.length;i+=2){if(!a[i+1]||a[i]>=PAL.length)fail();n+=a[i+1]}
  if(n!==32768)fail();
  return [key,a]
 })
}
async function mmImport(save,wechsel=false){
 const blocks=mmPruefe(save);
 if(!spDB||running||wiese||(!wechsel&&(start.did||hatStand())))throw Error('Import nur vor Spielbeginn in ein leeres Profil.');
 const old=STANDK.map(k=>localStorage.getItem(k));
 await new Promise((ok,no)=>{
  const tx=spDB.transaction('welt','readwrite'),s=tx.objectStore('welt');
  let error;
  tx.oncomplete=ok;
  tx.onabort=()=>{
   STANDK.forEach((k,i)=>old[i]===null?localStorage.removeItem(k):localStorage.setItem(k,old[i]));
   no(error||Error('Import abgebrochen.'))
  };
  const keys=s.getAllKeys();
  keys.onsuccess=()=>{
   try{
    if(running||(!wechsel&&(keys.result.length||start.did||hatStand())))throw Error('Das Zielprofil enthält bereits Spieldaten.');
    if(wechsel)s.clear();
    for(const [k,a] of blocks)s.add(a,k);
    if(save.state)s.add(save.state,'stand');
    for(const k of STANDK){
     const v=save.progress[k];
     if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))
    }
   }catch(e){error=e;tx.abort()}
  }
 })
}
(()=>{
 const info=document.getElementById('mmStatus');
 document.getElementById('mmOut').onclick=async()=>{
  try{
   const data=await mmExport();mmPruefe(data);
   const a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
   a.download='Memento-Mori-'+Date.now()+'.json';a.click();
   setTimeout(()=>URL.revokeObjectURL(a.href),60000);info.textContent='Download angefordert.'
  }catch(e){info.textContent=e.message}
 };
 document.getElementById('mmIn').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{
   if(file.size>268435456)throw Error('Datei zu groß.');
   await mmImport(JSON.parse(await file.text()));location.reload()
  }catch(err){info.textContent=err.message}
 }
})();
