const fs=await import('node:fs');
await los(0);
await ev("hurt=()=>{};explode(554,42,636,10);1");
await sleep(1100);
const data=await ev("running=false;start.did=true;merke();saveS(1);mmExport().then(JSON.stringify)");
if(!data||!JSON.parse(data).blocks.length)throw Error('Kein Weltstand');
fs.writeFileSync('../desktop/profiles/transfer.json',data);
console.log('Export',JSON.parse(data).blocks.length);
