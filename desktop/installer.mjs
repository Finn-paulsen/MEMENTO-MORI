import {readdirSync,writeFileSync} from 'node:fs';
import {join,relative,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
const base=resolve('out/Memento Mori-win32-x64');
const list=readdirSync(base,{recursive:true,withFileTypes:true});
const remove=list.sort((a,b)=>b.parentPath.length-a.parentPath.length).map(f=>{
 const path=relative(base,join(f.parentPath,f.name));
 if(!/^[a-z0-9 ._()\\-]+$/i.test(path))throw Error(path);
 return (f.isDirectory()?'RMDir':'Delete')+' "$INSTDIR\\'+path+'"';
});
const source=String.raw`
Unicode true
RequestExecutionLevel user
Name "Memento Mori (Electron)"
OutFile "Memento-Mori-Electron-Setup.exe"
Icon "..\icon.ico"
InstallDir "$LOCALAPPDATA\Programs\Memento Mori Electron"
SetCompressor zlib
Function .onInit
 MessageBox MB_OKCANCEL "Memento Mori unter $INSTDIR installieren und einen Eintrag im Startmenue anlegen?" IDOK +2
 Abort
FunctionEnd
Page instfiles
UninstPage uninstConfirm
UninstPage instfiles
Section
 SetOutPath "$INSTDIR"
 File /r "Memento Mori-win32-x64\*"
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 CreateShortcut "$SMPROGRAMS\Memento Mori (Electron).lnk" "$INSTDIR\Memento Mori.exe"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\MementoMoriElectron" "DisplayName" "Memento Mori (Electron)"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\MementoMoriElectron" "UninstallString" '"$INSTDIR\Uninstall.exe"'
SectionEnd
Section "Uninstall"
 Delete "$SMPROGRAMS\Memento Mori (Electron).lnk"
 ${remove.join('\n ')}
 Delete "$INSTDIR\Uninstall.exe"
 RMDir "$INSTDIR"
 DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\MementoMoriElectron"
SectionEnd
`;
writeFileSync('out/electron.nsi',source);
execFileSync(process.env.MAKENSIS||join(process.env.LOCALAPPDATA,'tauri','NSIS-3.13','makensis.exe'),['/V2','out/electron.nsi'],{stdio:'inherit'});

