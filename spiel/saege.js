'use strict';
// Holzwerk Riedel. Bau vor weltLaden, Bedienung erst nach dem Laden registrieren.
function saegeBau(){
  const b=box;
  // Büro: gemauerter Sockel, Eckpfosten, Fensterbänke, Vordach
  for(const z of [614,637]){
    b(506,27,z,535,30,z,BRICK);
    b(506,40,z,535,41,z,NUSS);
    for(const x of [506,516,525,535])b(x,28,z,x,41,z,WOOD);
  }
  b(518,28,637,524,37,637,0);
  for(const x of [506,535]){
    b(x,27,614,x,30,637,BRICK);
    b(x,40,614,x,41,637,NUSS);
    for(const z of [614,625,636])b(x,28,z,x,41,z,WOOD);
  }
  for(const x of [511,526]){
    b(x,33,637,x+4,37,637,DGLASS);
    b(x+2,33,637,x+2,37,637,NUSS);
    b(x-1,32,638,x+5,32,638,CONC);
    b(x-1,38,638,x+5,38,638,NUSS);
  }
  for(const x of [508,533]){
    b(x,27,643,x,38,643,WOOD);
    b(x,27,643,x,29,643,CONC);
    for(let i=0;i<4;i++)b(x,35+i,642-i,x,36+i,642-i,NUSS);
  }
  b(506,39,638,535,39,644,STEEL);
  b(506,38,644,535,38,644,NUSS);
  b(513,39,645,528,42,645,OLIV);
  b(520,38,640,522,38,640,NEON);
  b(506,33,620,506,37,623,DGLASS);
  b(505,32,619,505,32,624,CONC);
  b(505,38,619,505,38,624,NUSS);
  b(505,33,622,505,37,622,NUSS);
  b(512,33,614,529,37,614,PLANK);
  for(const x of [512,522])b(x,33,614,x+3,37,614,DGLASS);
  // Westseite: Tor, Antrieb und ein alter Schichtmelder
  b(506,28,626,506,37,633,STEEL);
  for(const z of [625,634])b(505,28,z,505,39,z,NUSS);
  b(505,38,625,505,39,634,ROST);
  b(505,30,635,505,35,636,PULTG);
  b(505,31,616,505,36,618,ROST);
  b(505,41,618,505,44,633,NUSS);
  // Hinter der Öffnung dürfen keine automatisch erzeugten Möbel stehen.
  b(507,28,626,512,37,633,0);
  // Hohe Halle mit Lichtband, Bindern und ausgesteiftem Tragwerk
  b(538,45,608,587,46,639,0);
  for(let i=0;i<16;i++){
    const y=46+(i>>1);
    for(const z of [608+i,639-i]){
      b(538,y,z,587,y,z,i===0?ROST:STEEL);
      for(const x of [540,551,562,573,584]){
        b(x,y-1,z,x+1,y-1,z,NUSS);
        if(i>1&&(x===540||x===584))b(x,46,z,x+1,y-1,z,i>=6&&i<=10?DGLASS:PLANK);
      }
    }
  }
  for(const x of [540,551,562,573,584]){
    b(x,44,610,x+1,45,637,WOOD);
    b(x,45,623,x+1,52,624,NUSS);
    for(const z of [610,636]){
      b(x,27,z,x+1,30,z+1,CONC);
      b(x,40,z,x+1,40,z+1,ROST);
      for(let j=1;j<=4;j++)for(const s of [-1,1])if(x+s*j>=540&&x+s*j<=584)b(x+s*j,40+j,z,x+s*j+1,41+j,z+1,NUSS);
    }
    b(x,43,621,x+1,43,626,NEON);
  }
  for(const z of [610,636])b(539,44,z,586,45,z+1,NUSS);
  for(const z of [620,627]){
    b(540,52,z,585,56,z,DGLASS);
    for(let x=540;x<=585;x+=5)b(x,52,z,x,56,z,STEEL);
  }
  b(542,52,621,583,53,626,0);
  for(const x of [540,585])b(x,53,621,x,56,626,DGLASS);
  b(539,57,619,586,57,628,ROST);
  b(545,42,638,580,46,639,OLIV);
  // Anschläge halten das lose Rundholz im Lager.
  for(const x of [544,573])for(const z of [618,628])b(x,27,z,x,32,z+1,STEEL);
  // Kesselhaus und Kamin
  b(588,26,609,600,42,631,BRICK);
  b(589,28,610,599,41,630,0);
  b(591,28,631,597,37,631,0);
  b(587,43,608,601,44,632,STEEL);
  b(591,42,612,596,73,617,BRICK);
  for(const y of [48,59,70,73])b(591,y,612,596,y,617,ROST);
  b(592,45,613,595,73,616,0);
  // Lohnfach im Kesselhaus
  b(590,28,610,598,35,611,STEEL);
  b(590,36,610,598,38,611,OLIV);
  // Rollgang und mechanischer Anschlag
  for(const x of [566,571])b(x,27,642,x,30,659,STEEL);
  for(let z=642;z<=659;z+=2)b(566,31,z,571,31,z,GS2);
  b(567,32,644,569,32,657,PLANK);
  for(const x of [510,572])for(const z of [x===510?662:660]){
    for(const j of [0,9])for(const k of [0,9])b(x+j,27,z+k,x+j+1,30,z+k+1,CONC);
    for(let i=0;i<9;i++)for(const k of [0,9])b(x+i,34+i,z+k,x+i+1,35+i,z+k,NUSS);
  }
}
function saegeInit(){
  saegeLohn();
  const emaille={bg:'#203a34',fg:'#f0dfb4',weit:260};
  tafel(563,44.5,640.04,'s',35,4.7,'R I E D E L   /   S Ä G E W E R K',emaille);
  tafel(521,41,646.04,'s',15.8,3.8,'01   WERKBÜRO',emaille);
  tafel(504.96,43,626,'w',15.8,3.8,'RIEDEL   ·   1928',emaille);
  tafel(504.96,39,630,'w',8,1.8,'WARENANNAHME',{bg:'#bf812f',fg:'#211912'});
  tafel(594,40,632.04,'s',11,2.4,'KESSELHAUS',emaille);
  if(V[idx(505,34,635)]===PULTG)pult('knopf','holzTor','Seitentor',504.95,34,636,'w',{
    c:[.3,.8,.44],f(){
      let n=0;
      for(let z=626;z<=633;z++)for(let y=28;y<=37;y++){
        const i=idx(506,y,z);
        if(V[i]===STEEL){V[i]=0;n++}
      }
      if(!n)return say('Das Tor ist bereits offen.',2);
      markBox(506,28,626,506,37,633);
      ton('relais',506,34,630,{v:1});say('Seitentor offen. Die Kiste steht im Büro.',3);
    }});
  if(V[idx(505,35,617)]===ROST)pult('knopf','holzRuf','Schichtruf',504.95,35,617.5,'w',{
    c:[.94,.45,.08],f(){
      ton('gong',undefined,0,0,{v:.65});
      let n=0;
      for(const e of foes)if(e.k==='saw'&&e.hp>0&&!e.ziv&&!e.ko&&e.alert<=0){
        e.tx=582+(n%2)*4;e.tz=644+Math.floor(n/2)*5;e.way=null;e.wait=14;e.sus=12;n++;
      }
      say(n?'Lautsprecher knackt. „Wachschicht ans Kesselhaus!“':'Keine Antwort von der Wache.',4);
    }});
}

function saegeLohn(){
  if(V[idx(594,34,611)]!==STEEL)return;
  const offen=()=>!HABE.riedelLohn;
  tafel(594.5,37.5,612.04,'s',8.9,2.7,'LOHN DER NACHTSCHICHT\n80 MARK',{bg:'#292c24',fg:'#ffe4a0',nur:offen});
  tafel(594.5,37.5,612.04,'s',8.9,2.7,'FACH LEER',{nur:()=>!offen()});
  for(const [x,id,l,c] of [[592,'lassen','Auszahlen',[.2,.7,.4]],[597,'nehmen','Einstecken',[.86,.36,.15]]]){
    pult('knopf','lohn'+id,l,x,33.8,612.06,'s',{c,breit:3,f(){
      if(!offen())return say('Das Fach ist leer.',2);
      HABE.riedelLohn=id;
      const fair=id==='lassen';
      if(fair)RUF.ehre+=4;
      else{GELD.n+=80;RUF.ehre-=3}
      merk('Nachtschicht',fair?'Du hast den einbehaltenen Lohn zur Auszahlung freigegeben.':'Acht Umschläge, acht Namen. Die 80 Mark stecken jetzt in deiner Tasche.');
      say(fair?'Lohn freigegeben. Ehre +4.':'80 Mark eingesteckt. Ehre −3.',4);
      merke();
    }});
  }
}
