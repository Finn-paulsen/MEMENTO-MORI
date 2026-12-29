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
