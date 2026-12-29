'use strict';
// Unabhängig von Tauri, Spielwelt und Oberfläche. Aufträge seriell ausführen.
function speicherDienst({datei,aufnahme,pruefen,anwenden,hatStand}){
 let ende=Promise.resolve();
 function reihe(fn){
  const job=ende.then(fn);
  ende=job.catch(()=>{});
  return job
 }
 async function schreiben(slot){
  const data=await aufnahme();
  pruefen(data);
  await datei(slot,JSON.stringify(data))
 }
 return {
  speichern(slot,bestaetigt=false){
   return reihe(async()=>{
    if(!Number.isInteger(slot)||slot<1||slot>5)throw Error('Ungültiger Speicherplatz.');
    if(slot<=3&&!bestaetigt&&await datei(slot))return false;
    await schreiben(slot);
    return true
   })
  },
  laden(slot){
   return reihe(async()=>{
    const raw=await datei(slot);
    if(!raw)throw Error('Dieser Platz ist leer.');
    const data=JSON.parse(raw);
    pruefen(data);
    if(hatStand())await schreiben(0);
    await anwenden(data)
   })
  }
 }
}
if(typeof module!=='undefined')module.exports=speicherDienst;
