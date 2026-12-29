'use strict';
// Die Rückseite der Schichtkarte. Eigene Szene, die Welt und ihre Physik ruhen.
const ECHO47={an:null,orte:[],titel:['Der leere Haken','Unter der Sohle','Die Durchschrift'],ort:['Jules Hof','Steinbruch','Archivhof']};
const echo47Stand=()=>HABE.schichtspur||(HABE.schichtspur={n:0});
function echo47Bau(){
 for(const [i,[x,z,h]] of [[331,804,0],[748,468,0],[1092,352,82]].entries()){
   let p;
   for(let r=0;r<=24&&!p;r+=2)for(let k=0;k<12;k++){
     const a=x+Math.round(r*Math.sin(k*.524)),c=z+Math.round(r*Math.cos(k*.524)),y=h||HM[c*W+a];
     if(y<=WL||!firm(a,y-1,c)||!firm(a,y-1,c+4)||hitBox(a+.5,y+.04,c+2,2.4,8))continue;
     p={x:a,y,z:c};break
   }
   if(!p)continue;
   ECHO47.orte[i]=p;
   const {x:a,y,z:c}=p;
   box(a-2,y,c,a+2,y+5,c,STEEL);box(a-2,y+5,c+1,a+2,y+5,c+1,GELB);
   box(a-1,y+3,c+1,a+1,y+4,c+1,NEONB);
   for(const n of [-2,2])box(a+n,y+6,c,a+n,y+9,c,STEEL);
   box(a-2,y+8,c,a+2,y+9,c,DUNKEL);
   tafelB(a+.5,y+8.9,c+1.05,'s',5,1.8,'ECHO  /  0'+(i+1),{weit:125,bg:'#182226',fg:'#ffe2a4'});
   p.c=pult('knopf','echo'+i,'Schichtkarte lesen',a+.5,y+4,c+2.03,'s',{c:[.3,.8,1],schild:{},f:()=>echo47Auf(i)})
 }
}
function echo47Weg(n){
 const i=Math.min(n,2),p=ECHO47.orte[i];
 return ECHO47.ort[i]+' · '+p.x+' / '+p.z
}
function echo47Auf(i){
 const d=echo47Stand();
 if(ECHO47.an||drive||DLG||KRYO.in||GF.an||FLIEG.an||MASCH.an)return;
 if(i>d.n)return say('Die Spur beginnt hier: '+echo47Weg(d.n),5);
 const entscheid=i===2&&d.n===3&&!d.wahl;
 const e=ECHO47.cv??=document.createElement('canvas');
 e.width=1100;e.height=700;e.style.cssText='position:fixed;inset:0;width:100%;height:100%;object-fit:contain;background:#080e10;z-index:90;cursor:none';
 document.body.append(e);sprStopp();mouse=false;GRIFF.hand=null;acc=0;
 for(const k in keys)keys[k]=false;
 const s=ECHO47.an={i,entscheid,x:133,y:388,t:0,dx:1,dy:0,k:{},schritt:0,wahl:0,wand:[],punkte:[],weg:0};
 if(entscheid){echo47Bild();return}
 const punkt=(x,y,n,t)=>({x,y,n,t});
 if(i===0){
   s.wand=[[305,152,28,246],[305,491,28,85],[628,152,26,82],[628,338,26,238],[390,368,162,43],[759,294,194,41]];
   s.punkte=[punkt(216,236,'Lampenausgabe','17 Haken. 16 Lampen. Am leeren Haken hängt die Marke 47.'),punkt(491,492,'Stempeluhr','Die Uhr hat um 05:49 gestempelt. Auf der Rückseite steht „Voss, Schacht 4“. Niemand hat ausgestempelt.'),punkt(858,432,'Rohrpost','Du schickst die Marke zum Steiger. Im Rohr klappert es zweimal. Von unten kommt eine Antwort.')];
   s.text='Du hast Frühdienst in der Lampenausgabe. Vor dem Schichtwechsel fehlt eine Lampe.'
 }else if(i===1){
   s.wand=[[64,296,307,28],[450,152,26,286],[239,412,27,164],[579,415,291,26],[709,256,28,159],[837,152,25,114]];
   s.punkte=[punkt(330,226,'Sprechrohr','Paul klopft zweimal. „Der Voss ist noch bei mir. Sag ihnen, wir sind zu zweit.“'),punkt(547,497,'Pumpenrelais','Das Relais fällt ab. Das Licht im Schacht erlischt. Vom Telefon her hörst du ein Kind atmen.'),punkt(922,356,'Notruf','Die Leitung zur Zentrale ist tot. Du kannst noch einen Empfänger erreichen.')];
   s.text='Schacht vier · 05:49. Du trägst die letzte Grubenlampe. Finde die Quelle des Klopfens.'
 }else{
   s.wand=[[227,208,34,265],[392,310,36,266],[559,152,38,295],[732,290,38,286],[900,152,36,267]];
   s.punkte=[punkt(327,509,'Eingangsbuch','05:50 · Marke 47 eingegangen. Der Eingang ist mit rotem Stift durchgestrichen.'),punkt(648,222,'Lohnkartei','Unter dem Löschpapier steht „Zwei Hinterbliebenenrenten“. Der Durchschlag trägt die Nummer 47.'),punkt(967,483,'Kopierpresse','Der Bericht sagt „Schacht leer“. Die Presse hat die Namen trotzdem in die Unterlage geprägt. Fach 47 lässt sich heute noch öffnen.')];
   s.text='Am Morgen danach. Du sitzt in der Registratur. Der Steiger und Voss fehlen auf der Lohnliste.'
 }
 echo47Bild()
}
function echo47Ende(){
 ECHO47.an=null;ECHO47.cv.remove();sprStopp();mouse=false;acc=0;
 for(const k in keys)keys[k]=false
}
function echo47Merke(s){
 const d=HABE.schichtspur??={n:0};
 if(s.i!==d.n){echo47Ende();return}
 d.n++;
 if(s.i===1)d.ruf=s.wahl;
 const text=['Marke 47 gehörte Voss. Er ist nie ausgefahren.',s.wahl===1?'Die Klinik hat Pauls letzten Notruf gehört.':'Die Lohnstelle hat den Notruf protokolliert.','Im Archiv liegt die Durchschrift in Fach 47. Am Lesegerät kannst du sie entnehmen.'][s.i];
 echo47Ende();merke();
 if(!wiese)merk('Schichtkarte · '+ECHO47.titel[s.i],text+' '+echo47Weg(d.n));
 if(!HABE.talkarte)karteFund(true);
 say(text+'  ·  '+echo47Weg(d.n),8)
}
function echo47Wahl(s,n){
 if(s.entscheid){
   const d=echo47Stand();if(d.wahl||d.n!==3)return;
   d.wahl=n;
   if(n===1){RUF.ehre+=4;HABE.warnnetz=true}else{GELD.n+=120;RUF.ehre-=2}
   const t=n===1?'Die Familien haben den Beleg. Die Schicht schaltet ihr lokales Warnnetz frei.':'Das Original liegt im Tresor der Direktion. Für die Familien bleibt der Schacht leer.';
   echo47Ende();merke();if(!wiese)merk('Fach 47',t);say(t,7);return
 }
 s.wahl=n;s.frage=false;s.text=n===1?'Eine Schwester nimmt ab. „Ich höre euch.“ Sie hält den Hörer ans Bett. Dann steigt das Wasser.':'Die Schreiberin lässt die Leitung offen. Du hörst die Tasten ihrer Maschine, bis das Wasser die Lampe erreicht.';
 s.schritt++
}
function echo47E(s){
 if(s.frage||s.entscheid)return;
 if(s.schritt===3)return echo47Merke(s);
 const p=s.punkte[s.schritt];
 if(Math.hypot(s.x-p.x,s.y-p.y)>42)return;
 if(s.i===1&&s.schritt===2){s.frage=true;return}
 s.text=p.t;s.schritt++;ton('relais',undefined,0,0,{v:.55});
 if(s.schritt===3){
   const k=['buch','ilse','kabel'][s.i],zeile=ELF[k];
   sprRede(zeile[0],zeile[1])
 }
}
function echo47Taste(e){
 const s=ECHO47.an;if(!s)return;
 if(e.code==='Escape'){echo47Ende();return}
 e.preventDefault();e.stopImmediatePropagation();
 s.k[e.code]=e.type==='keydown';
 if(e.type!=='keydown'||e.repeat)return;
 if(e.code==='Backspace'){echo47Ende();return}
 if((s.frage||s.entscheid)&&['Digit1','Digit2'].includes(e.code))echo47Wahl(s,Number(e.code.slice(-1)));
 else if(e.code==='KeyE')echo47E(s)
}
for(const t of ['keydown','keyup'])window.addEventListener(t,echo47Taste,true);
for(const t of ['mousedown','mouseup','mousemove','wheel'])window.addEventListener(t,e=>{if(ECHO47.an)e.stopImmediatePropagation()},true);
window.addEventListener('blur',()=>{if(ECHO47.an)ECHO47.an.k={}});
function echo47Bild(ms=0){
 const s=ECHO47.an,g=ECHO47.cv.getContext('2d'),dt=Math.min(ms,50)/1000;
 s.t+=dt;
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function schrift(t,x,y,size,c='#eee4c5',mitte=false){
   g.fillStyle=c;g.font='600 '+size+'px Bahnschrift, sans-serif';g.textAlign=mitte?'center':'left';g.fillText(t,x,y)
 }
 function kreis(x,y,r,c){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()}
 function glow(x,y,r,c){const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,c);grad.addColorStop(1,'#00000000');kreis(x,y,r,grad)}
 rect(0,0,1100,700,'#0c1416');
 schrift('SCHACHT  04     /     '+(s.entscheid?'GEGENWART':'ERINNERUNG   0'+(s.i+1)+'   /   03'),64,46,16,'#e1ae62');
 schrift(s.entscheid?'Fach 47':ECHO47.titel[s.i],64,96,39);
 schrift('Rücktaste   ·   zurück',848,51,17,'#bdc9bc');
 if(s.entscheid||s.frage){
   schrift(s.entscheid?(echo47Stand().ruf===1?'Die Schwester hat Pauls Worte auf die Rückseite geschrieben.':'Das Protokoll der Lohnstelle trägt Pauls letzte Worte.'):'Der Draht reicht noch für einen Anruf.',64,197,21);
   schrift(s.entscheid?'Wer bekommt das einzige Original? Die Entscheidung bleibt.':'Wohin leitest du den Notruf?',64,248,23);
   for(const i of [0,1]){
     rect(64,308+i*113,972,91,'#203235');rect(64,308+i*113,5,91,'#dda85c');
     schrift((i+1)+'    '+(s.entscheid?['Den Familien geben    ·    +4 Ehre und lokales Warnnetz','Der Direktion verkaufen    ·    120 Mark, −2 Ehre'][i]:['Klinik    /    Jemand soll sie hören','Lohnstelle    /    Jemand soll ihre Namen aufschreiben'][i]),91,362+i*113,22)
   }
   return
 }
 const k=s.k,dx=+!!k.KeyD-!!k.KeyA,dy=+!!k.KeyS-!!k.KeyW,l=Math.hypot(dx,dy);
 const frei=(x,y)=>x>77&&x<1023&&y>165&&y<563&&!s.wand.some(([a,b,w,h])=>x>a-12&&x<a+w+12&&y>b-12&&y<b+h+12);
 if(l){
   s.dx=dx/l;s.dy=dy/l;const d=dt*181;
   if(frei(s.x+s.dx*d,s.y))s.x+=s.dx*d;
   if(frei(s.x,s.y+s.dy*d))s.y+=s.dy*d;
   s.weg+=d
 }
 const dunkel=s.i===1&&s.schritt>=2;
 g.save();g.beginPath();g.rect(64,152,972,424);g.clip();
 rect(64,152,972,424,['#435052','#263c42','#524940'][s.i]);
 for(let x=64;x<1036;x+=42)for(let y=152;y<576;y+=42)rect(x,y,41,41,'rgba(9,14,13,'+(.11+.07*Math.sin(x*y))+')');
 for(let i=0;i<32;i++)rect(75+i*31,357,16,3,'#c7af634a');
 if(s.i===1){
   for(let i=0;i<18;i++)rect(64,555-i*11+Math.sin(s.t*2+i)*4,972,7,'#4e8c9a40');
   if(dunkel)rect(64,152,972,424,'#020a10bb')
 }
 for(const [x,y,w,h] of s.wand){
   rect(x+6,y+9,w,h,'#03070575');rect(x,y,w,h,'#121d1e');rect(x+3,y+3,w-6,h-8,'#64706a');
   for(let i=6;i<Math.max(w,h)-4;i+=15){
     const a=x+(w>h?i:6),b=y+(w>h?6:i);
     rect(a,b,w>h?10:w-12,w>h?h-12:10,s.i===2?'#362f29':'#233132');
     if(s.i===0)kreis(a+5,b+5,3,'#e6bb68')
   }
 }
 s.punkte.forEach((p,i)=>{
   const an=i===s.schritt,c=an?'#ffcd75':i<s.schritt?'#78c9bb':'#85918b';
   if(an)glow(p.x,p.y,85+6*Math.sin(s.t*4),'#f4af5266');
   rect(p.x-17,p.y-13,34,26,'#101819');rect(p.x-12,p.y-8,24,4,c);
   for(let j=0;j<3;j++)kreis(p.x-8+j*8,p.y+5,2,c);
   schrift((i<s.schritt?'✓ ':i+1+'  ')+p.n,p.x,p.y-24,16,c,true)
 });
 glow(s.x+s.dx*48,s.y+s.dy*48,135,'#fff2bd57');
 g.save();g.translate(s.x,s.y);g.rotate(Math.atan2(s.dy,s.dx));
 for(const a of [-1,1])rect(-9+Math.sin(s.weg*.09)*a*4,a*6-3,13,6,'#151c1c');
 rect(-9,-12,16,24,'#95a79c');kreis(1,0,9,'#e5af53');rect(8,-3,4,6,'#fff9c9');g.restore();g.restore();
 const p=s.punkte[s.schritt],nah=p&&Math.hypot(s.x-p.x,s.y-p.y)<=42;
 schrift(!p?'E   ·   Erinnerung abschließen':nah?'E   ·   '+p.n:'W A S D   ·   '+p.n+' erreichen',64,133,18,'#8bd3c9');
 const text=s.schritt===3&&s.i===2&&echo47Stand().wahl?'Fach 47 wurde bereits geleert.':s.text;
 let line='',y=620;
 for(const w of text.split(' ')){if((line+w).length>82){schrift(line,64,y,21);line='';y+=31}line+=w+' '}
 schrift(line,64,y,21)
}
