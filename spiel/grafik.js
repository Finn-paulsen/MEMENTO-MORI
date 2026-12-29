'use strict';
/* Nachbearbeitung: Eckenschatten, Leuchten, Lichtstrahlen, Wasserspiegelung. Jeder Effekt hat einen Schalter im Menü */
const GFX={tal:1,raum:1,laub:1,ao:1,leucht:1,strahl:1,spiegel:1,nass:1,fern:1,wackel:1,bewegung:0,korn:0};try{Object.assign(GFX,JSON.parse(localStorage.getItem('schutt-bild')||'{}'))}catch(e){}

function initBild(){const b=$('#bild');if(!b)return;for(const k in GN){const l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.checked=!!GFX[k];i.onchange=()=>{GFX[k]=i.checked?1:0;try{localStorage.setItem('schutt-bild',JSON.stringify(GFX))}catch(e){}};l.append(i,' '+GN[k]);b.append(l)}}
