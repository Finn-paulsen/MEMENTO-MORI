const {app,BrowserWindow,Menu}=require('electron');
app.whenReady().then(()=>{
 Menu.setApplicationMenu(null);
 const w=new BrowserWindow({title:'Memento Mori',fullscreen:true,backgroundColor:'#090d10',webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false}});
 w.webContents.setWindowOpenHandler(()=>({action:'deny'}));
 w.webContents.on('will-navigate',e=>e.preventDefault());
 w.webContents.on('before-input-event',(e,k)=>{if(k.key==='F11'&&k.type==='keyDown'&&!k.isAutoRepeat)w.setFullScreen(!w.isFullScreen())});
 w.loadFile('game/memento-mori.html');
});
app.on('window-all-closed',()=>app.quit());
