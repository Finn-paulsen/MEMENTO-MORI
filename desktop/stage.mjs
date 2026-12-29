import {cpSync,copyFileSync,mkdirSync} from 'node:fs';
mkdirSync('game',{recursive:true});
for(const f of ['engine','inhalt','js','lib','memento-mori.html'])cpSync('../'+f,'game/'+f,{recursive:true});
mkdirSync('game/bild',{recursive:true});
copyFileSync('../bild/start.jpg','game/bild/start.jpg');
import {readFileSync,writeFileSync} from 'node:fs';
const path='game/memento-mori.html';
writeFileSync(path,readFileSync(path,'utf8').replace('</body>','<script src="engine/speicher.js"></script><script src="desktop.js"></script></body>'));
copyFileSync('desktop.js','game/desktop.js');
