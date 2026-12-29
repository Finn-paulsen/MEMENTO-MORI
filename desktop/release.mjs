import {copyFileSync,mkdirSync} from 'node:fs';
mkdirSync('out/Tauri',{recursive:true});
copyFileSync('target/release/memento-mori.exe','out/Tauri/Memento Mori.exe');
copyFileSync('target/release/bundle/nsis/Memento Mori_0.1.0_x64-setup.exe','out/Tauri/Memento Mori Setup.exe');
