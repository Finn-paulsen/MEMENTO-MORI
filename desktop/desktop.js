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
 menu.innerHTML='<summary>Spielstände auf diesem PC</summary><p>F5 speichert den Kontrollpunkt. F9 lädt die Schnellsicherung. Automatisch alle zwei Minuten und beim Pausieren.</p><select aria-label="Speicherplatz"><option value="1">Platz 1</option><option value="2">Platz 2</option><option value="3">Platz 3</option><option value="4">Schnellsicherung</option><option value="5">Automatische Sicherung</option><option value="0">Vor dem letzten Laden</option></select> <button>Speichern</button> <button>Laden</button><p role="status"></p>';
 document.getElementById('optionen').prepend(menu);
 const select=menu.querySelector('select'),[save,load]=menu.querySelectorAll('button'),info=menu.querySelector('[role=status]');
 const panel=document.getElementById('menu');
 const toast=document.createElement('output');
 toast.style.cssText='position:fixed;right:3vw;top:6vh;color:white;background:#091619ed;padding:12px 20px;z-index:9999;pointer-events:none';
 toast.hidden=true;document.body.append(toast);
 let timer,pending='',busy=false,elapsed=0;
 function meldung(text){
  toast.textContent=text;toast.hidden=false;clearTimeout(timer);
  timer=setTimeout(()=>toast.hidden=true,3200)
 }
 const erlaubt=()=>ready&&spDB&&!wiese&&!GF.an&&!GF.fertig&&!neuesSpiel.an&&!BENCH;
 const dienst=speicherDienst({
  datei:(slot,data=null)=>window.__TAURI__.core.invoke('spielstand',{slot,data}),
  aufnahme:()=>mmExport(true),pruefen:mmPruefe,
  hatStand:()=>start.did||hatStand()||GEAEND.size,
  anwenden:async data=>{
   if(running){
    document.exitPointerLock();
    for(let i=0;i<50&&running;i++)await new Promise(r=>setTimeout(r,20));
    if(running)throw Error('Bitte im Pausenmenü laden.')
   }
   await mmImport(data,true);
   location.reload()
  }
 });
 function reset(){pending='';save.textContent='Speichern';load.textContent='Laden';save.disabled=[0,5].includes(+select.value);info.textContent=''}
 select.onchange=reset;menu.ontoggle=reset;
 async function action(write,slot=+select.value,shortcut=false){
  if(busy)return;
  const key=slot+':'+write;
  busy=true;panel.inert=true;
  try{
   if(!erlaubt())throw Error('Nur im Hauptspiel außerhalb eines Flugs verfügbar.');
   if(write&&!start.did&&!hatStand())throw Error('Zuerst ein Spiel beginnen.');
   if(write&&await dienst.speichern(slot,shortcut||pending===key)){
    reset();
    if(slot===5)elapsed=0;
    meldung(slot===5?'Automatisch gespeichert':slot===4?'Schnellsicherung gespeichert':'Platz '+slot+' gespeichert');
    return
   }
   if(!write&&(shortcut||pending===key)){
    reset();await dienst.laden(slot);return
   }
   reset();pending=key;
   (write?save:load).textContent=write?'Wirklich überschreiben?':'Wirklich laden?';
   info.textContent=write?'Der bisherige Platz wird ersetzt.':'Der aktuelle Fortschritt wird vorher separat gesichert.'
  }catch(e){reset();meldung(e.message||String(e))}
  finally{busy=false;panel.inert=false}
 }
 save.onclick=()=>action(true);load.onclick=()=>action(false);
 window.addEventListener('keydown',e=>{
  if(e.code!=='F5'&&e.code!=='F9')return;
  e.preventDefault();e.stopImmediatePropagation();
  if(!e.repeat&&ready)action(e.code==='F5',4,true)
 },true);
 function auto(){if(erlaubt()&&start.did&&!busy)action(true,5,true)}
 window.addEventListener('mm-pause',auto);
 setInterval(()=>{if(running&&erlaubt()&&++elapsed>=120)auto()},1000)
}
