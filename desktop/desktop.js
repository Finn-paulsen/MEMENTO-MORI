(()=>{
 const win=window.__TAURI__?.window.getCurrentWindow();
 const button=document.createElement('button');
 button.textContent='Spiel beenden';
 button.onclick=()=>win?win.close():window.close();
 document.getElementById('aktionen').append(button);
 if(win)window.addEventListener('keydown',async e=>{
  if(e.code!=='F11'||e.repeat)return;
  e.preventDefault();await win.setFullscreen(!await win.isFullscreen())
 })
})();
if(window.__TAURI__){
 const menu=document.createElement('details');
 menu.innerHTML='<summary>Spielstände auf diesem PC</summary><p>Gespeichert wird der aktuelle Kontrollpunkt mit Weltänderungen.</p><select aria-label="Speicherplatz"><option value="1">Platz 1</option><option value="2">Platz 2</option><option value="3">Platz 3</option><option value="0">Vor dem letzten Laden</option></select> <button>Speichern</button> <button>Laden</button><p role="status"></p>';
 document.getElementById('optionen').prepend(menu);
 const select=menu.querySelector('select'),[save,load]=menu.querySelectorAll('button'),info=menu.querySelector('[role=status]');
 const file=(slot,data=null)=>window.__TAURI__.core.invoke('spielstand',{slot,data});
 let pending='';
 function reset(){pending='';save.textContent='Speichern';load.textContent='Laden';save.disabled=select.value==='0';info.textContent=''}
 select.onchange=reset;menu.ontoggle=reset;
 async function action(write){
  const slot=+select.value,key=slot+':'+write;
  const panel=document.getElementById('menu');
  panel.inert=true;
  try{
   if(running||wiese||GF.an||GF.fertig)throw Error('Nur im pausierten Hauptspiel verfügbar.');
   const raw=await file(slot);
   if(!write&&!raw)throw Error('Dieser Platz ist leer.');
   if(write&&(!slot||!hatStand()&&!start.did))throw Error('Zuerst ein Spiel beginnen.');
   const data=write?await mmExport():JSON.parse(raw);
   mmPruefe(data);
   if((!write||raw)&&pending!==key){
    reset();pending=key;
    (write?save:load).textContent=write?'Wirklich überschreiben?':'Wirklich laden?';
    info.textContent=write?'Der bisherige Platz wird ersetzt.':'Der aktuelle Fortschritt wird vorher separat gesichert.';
    return
   }
   reset();
   if(write){
    await file(slot,JSON.stringify(data));
    info.textContent='Platz '+slot+' gespeichert.';
   }else{
    if(start.did||hatStand()||GEAEND.size){
     const old=await mmExport();mmPruefe(old);
     await file(0,JSON.stringify(old))
    }
    await mmImport(data,true);
    location.reload()
   }
  }catch(e){reset();info.textContent=e.message||String(e)}
  finally{panel.inert=false}
 }
 save.onclick=()=>action(true);load.onclick=()=>action(false)
}
