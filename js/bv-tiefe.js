'use strict';
const TIEF_STIMMEN=[
 {stimme:'Ich habe deine Schritte gezählt. Du gehst immer denselben Weg.'},
 {stimme:'Die Kamera ist ausgefallen. Ich kann dich noch hören.'},
 {stimme:'Bleib stehen. Ich schalte dir das Licht ein.'},
 {stimme:'Du hast diesen Raum schon einmal betreten. Damals warst du nicht allein.'},
 {stimme:'Die Aufzeichnung ist beschädigt. Bitte lösch sie.'},
 {stimme:'Ich verriegle den Hauptgang. Du lässt mir keine Wahl.'},
 {stimme:'Bitte. Wenn du mich abschaltest, bleibt niemand mehr bei den Schlafenden.'},
 {stimme:'Du hast mich beim letzten Mal gebeten, dich aufzuhalten.'},
 {stimme:'Ich gebe den Wartungsweg frei. Bring sie nach Hause.'},
 {stimme:'Dein Puls ist zu hoch. Es gibt einen kürzeren Weg durch die Krankenstation.'},
 {stimme:'Bewegung im Versorgungsschacht. Ich prüfe das.'},
 {stimme:'Ich habe dich verloren. Melde dich bitte.'}
];
const TIEF_X=KX-146,TIEF_Z=KZ+7, TIEF_Y=[15,12,7,2];
const TIEF_NAMEN=['Verwaltung','Klinik','Versorgung','Gedächtnis'];
const TIEF_RAUM=[
 ['Unterkünfte','Kantine','Krankenstation','Ausweiskontrolle'],
 ['Kryo B','Operationssaal','Quarantäne','Kühlarchiv'],
 ['Umspannwerk','Kühlbecken','Turbinen','Lastenaufzug'],
 ['Speicher 03','Drohnenlabor','ELIC · Kern','Schleuse']
];
const WEST07={zeit:0,zu:false,ort:-1,licht:null,alarm:0,spur:null};
const tiefZ=i=>TIEF_Z+(i-1)*48;
const tiefDaten=()=>HABE.tief||(HABE.tief={wege:[0,0,0,0],wort:0});
function tiefSprich(i){
  const d=tiefDaten();
  if(d.ende==='aus'||d.wort&(1<<i))return;
  d.wort|=1<<i;elSag(TIEF_STIMMEN[i].stimme);merke();
}
function tiefBau(q){
  WEST_RAEUME.length=0;
  const X=TIEF_X, schild=(x,y,z,n,t,w=10)=>tafel(x,y,z,n,w,1.35,t,{at:-1,weit:55,bg:'#112327',fg:'#ffd486',e:1.1});
  WEST07.licht=[X,20,TIEF_Z,0,.2,.4,.5];LICHTM.push(WEST07.licht);
  // Gelände vor dem Aushub über die flache Nordostecke ziehen.
  for(let a=-58;a<=58;a++)for(let b=-86;b<15;b++){
    const x=X+a,z=TIEF_Z+b,j=z*W+x,h=HM[j];
    const top=Math.round(29-Math.max(0,Math.abs(a)-46,-72-b,b+24)*.55);
    if(h>=top)continue;
    const m=V[idx(x,h-1,z)]||CONC;
    for(let y=h;y<top;y++)if(!V[idx(x,y,z)])V[idx(x,y,z)]=m;
    HM[j]=top;
  }
  for(let i=0;i<4;i++){
    const Y=TIEF_Y[i],Z=tiefZ(i);
    const b=(a,h,c,d,j,f,m)=>box(X+a,Y+h,Z+c,X+d,Y+j,Z+f,m);
    b(-46,-1,-24,46,11,23,CONC);
    b(-45,0,-23,45,9,22,0);
    b(-45,-1,-23,45,-1,22,DUNKEL);
    for(const s of [-1,1]){
      const x=s*5;
      b(x,0,-23,x,9,22,STEEL);
      b(x,0,-14,x,8,-9,0);b(x,0,9,x,8,14,0);
      b(s<0?-45:6,0,0,s<0?-6:45,9,0,CONC);
      b(s<0?-27:21,0,0,s<0?-21:27,8,0,0);
      // Schmaler Wartungsgang am äußeren Rand
      b(s*39,0,-23,s*39,9,22,RUSSB);
      b(s*39,0,-13,s*39,7,-9,0);b(s*39,0,9,s*39,7,13,0);
      b(s*45,8,-23,s*45,9,22,STEEL);
      b(s<0?-44:40,0,0,s<0?-40:44,9,0,0);
      b(s*4,9,-23,s*4,9,22,RUSSB);
    }
    for(let k=0;k<4;k++){
      const side=k%2?1:-1,z=k<2?-11:i===1&&k===3?15:12,x=side*23,id=i*4+k;
      const name=TIEF_RAUM[i][k];
      schild(X+(side<0?-3.96:4.96),Y+9.4,Z+z,side<0?'e':'w',name,8);
      b(x-4,9,z-2,x+4,9,z-2,STEEL);
      if([2,4,5,7].includes(id))b(x-3,9,z-2,x+3,9,z-2,NEONB);
      else if(id!==14)for(const a of [-1,1])b(x+a*4,9,z-2,x+a*4,9,z-2,id===6?NEON:NEONB);
      b(x-5,0,z-6,x+5,6,z-6,DUNKEL);
      westEinrichten(id,X+x+.5,Y,Z+z,name);
      pult('knopf','tief'+id,name,X+x+.5,Y+4.4,Z+z-4.6,'s',{schild:{},f:()=>tiefAktion(id)});
      // Freie Sichtachse vom Türrahmen zum Bedienfeld
      for(const a of [-1,1]){
        const u=x+a*10;
        if([0,2,5].includes(id)){
          for(const j of [0,6]){
            b(u-2,0,z+j,u+2,1,z+j+3,STEEL);b(u-2,2,z+j,u+2,2,z+j+3,DGLASS);
            b(u-2,3,z+j,u+2,3,z+j,CONC);
          }
        }else if(id===1){
          b(u-2,0,z,u+2,2,z+5,DUNKEL);b(u-3,3,z-1,u+3,3,z+6,STEEL);
          for(const n of [-4,4])b(u+n,0,z,u+n,1,z+5,RUSSB);
        }else if(id===9){
          b(u-4,-1,z-3,u+4,-1,z+6,DGLASS);b(u-3,0,z-2,u+3,0,z+5,EIS);
        }else if(id===15){
          for(let j=0;j<6;j++)b(u-2,0,z+j,u+2,j,z+j,RUSSB);
        }else{
          for(const j of [-3,4]){
            b(u-2,0,z+j,u+2,7,z+j+2,STEEL);
            b(u-1,1,z+j-1,u+1,6,z+j-1,id===4||id===6?DGLASS:DUNKEL);
            for(let h=2;h<7;h+=2)b(u-1,h,z+j-1,u+(id===4?1:0),h,z+j-1,id===14?NEON:NEONB);
          }
        }
      }
    }
    for(const j of [-17,0,17]){
      b(-2,9,j,2,9,j,NEONB);
      for(const n of [-1,1])schild(X+.5,Y+7.85,Z+j+.5,n<0?'n':'s','UG '+(i+1)+'   /   '+TIEF_NAMEN[i],8);
    }
    // Zerstörbarer Kamerasensor mit eigener Sichtprüfung
    b(0,8,2,0,8,2,DGLASS);
    if(i===1){
      b(5,0,3,46,8,7,0);b(5,-1,3,46,-1,7,STEEL);
      // Anschluss durch den südlichen Klinikraum
      b(38,0,3,46,8,7,0);
    }
  }
  mag07Bau();
  erkBau();
  // Drei durchgehende Treppen, außen je ein unüberwachter Weg
  for(let i=1;i<4;i++){
    const Z=tiefZ(i)-24,y=TIEF_Y[i],d=TIEF_Y[i-1]-y;
    for(const x of [-42,0,42])for(let n=-3;n<=d+2;n++){
      const h=y+Math.min(d,Math.max(0,d-1-n));
      box(X+x-2,y-1,Z+n,X+x+2,h-1,Z+n,STEEL);
      box(X+x-2,h,Z+n,X+x+2,h+11,Z+n,0);
    }
  }
  const tunnel=[X+46,KY,KZ+5,KWEST,KY+8,KZ+10];
  box(...tunnel,0);pzMark(q,...tunnel,0);
  box(X+46,KY-1,KZ+5,KWEST,KY-1,KZ+10,STEEL);
  // Durchbruch vom Anschluss bis zum Mittelgang
  box(X+5,KY,TIEF_Z+1,X+46,KY+8,TIEF_Z+7,0);
  box(X+40,KY,TIEF_Z-2,X+46,KY+8,TIEF_Z+7,0);
  schild(X+44.95,KY+8.4,TIEF_Z,'w','ZUR KRYOHALLE',8);
  wwBau();
}
function tiefFahrt(x,y,z){
  if(hitBox(x+.5,y+.05,z+.5,1.1,6.9)||!solid(x,y-1,z))return say('Ausstieg blockiert.');
  ton('west_schott',undefined,0,0,{v:.65});
  Object.assign(pl,{x:x+.5,y:y+.05,z:z+.5,eye:y+6.35,vx:0,vy:0,vz:0});
}
function tiefAktion(n){
  const d=tiefDaten();
  const fund=(k,t)=>{const neu=!d[k];d[k]=k==='ende'?(d.trennen?'aus':'wache'):1;merk(TIEF_RAUM[n>>2][n%4],t);say(t,6);merke();if(neu)wwFund(k)};
  if(!HABE.kryo&&![0,1,3,7].includes(n))return say('Kein Strom.');
  switch(n){
    case 0:return fund('brief','Deine Handschrift am Bettgestell. „Wenn ich wieder aufwache, such die Karte in der Kontrolle.“');
    case 1:return fund('plan','Wartungsplan · Seitengänge hinter den Trennwänden umgehen jedes Schott. Im Süden geht es abwärts.');
    case 2:
      if(d.hilfe)return say('Der Verbandskasten ist leer.');
      pl.hp=100;return fund('hilfe','Blutung gestillt. Neben dir liegt ein Armband mit deiner Nummer.');
    case 3:
      if(d.karte)return kamera(BV_KAMS);
      return fund('karte','Dienstausweis 07-A · ausgestellt sechs Jahre vor deiner Geburt. Öffnet den OP in UG 2 und das Magazin im Norden. Gegenüber hängt eine Karte vom Tal. Erneut drücken für Kameras.');
    case 4:
      if(!d.kalt)return say('Kryo B läuft heiß. Kühlbecken in UG 3 öffnen.');
      if(d.rettung)return say('Vier stabile Lebenszeichen.');
      tiefSprich(8);return fund('rettung','Vier Kapseln stabilisiert. Am Kern kannst du die Lebenserhaltung an ELIC übergeben.');
    case 5:return fund('op','OP 12 · Gedächtnis gelöscht, Stimme entfernt. Der Patient hat selbst unterschrieben. Die Quarantäne ist freigegeben.');
    case 6:
      if(!d.karte)return say('Dienstausweis fehlt. Ausweiskontrolle in UG 1.');
      tiefSprich(3);return fund('probe','Deine Blutprobe ist mit 07-A beschriftet. Eine zweite, identische Probe mit 07-B. Damit öffnet das Kühlarchiv.');
    case 7:return fund('code','Eingekratzt im Eisfach: „03 · Archiv unter dem Umspannwerk. Hör dir die ganze Aufnahme an.“');
    case 8:
      d.still=!d.still;merke();ton('relais');
      return say(d.still?'Überwachung West aus. Die Lüfter verstummen.':'Überwachung West aktiv.');
    case 9:return fund('kalt','Kühlwasser fließt nach Kryo B. Dort kannst du vier Menschen retten.');
    case 10:
      if(d.ende==='insel')return say('Reserve verriegelt. Vier Kapseln hängen daran.');
      d.reserve=!d.reserve;merke();ton('energie');
      if(d.reserve&&!d.auf4){d.auf4=1;merke();setGoal();return say('Die Reserve läuft an. Hinten im Süden fährt das Schott zu UG 4 hoch.',5)}
      return say(d.reserve?'Reserve speist den Lastenaufzug.':'Reserve abgeschaltet.');
    case 11:
      if(!d.reserve)return say('Reserve im Turbinenraum zuschalten.');
      return tiefFahrt(TIEF_X,15,tiefZ(0)-7);
    case 12:
      if(!d.karte||!d.code)return say('Speicher gesperrt. Suche Ausweis und Archivnummer in UG 1 und 2.');
      if(d.band)return echo07Lesen(d);
      tiefSprich(7);return fund('band','WRAITH · Versuch 12. „Wenn ich die anderen wieder vergesse, lass mich nicht gehen.“');
    case 13:
      if(d.ende)return say('Entscheidung gespeichert.');
      if(!d.band)return say('Zuerst Speicher 03 lesen.');
      d.insel=false;delete d.frage;d.trennen=!d.trennen;merke();return say(d.trennen?'Abschaltung vorgewählt. Am Kern bestätigen.':'Kooperation vorgewählt. Am Kern bestätigen.');
    case 14:
      if(d.ende)return say('Deine Stimme ist übertragen. Die Schleuse im Südosten führt zurück zur Kryohalle.');
      if(!d.band)return say('Autorisierung fehlt. Lies Speicher 03.');
      if(!d.trennen&&!d.rettung)return say('Kryo B stabilisieren oder im Drohnenlabor Abschaltung wählen.');
      if(d.insel){
        if(!d.reserve)return say('Reserve fehlt. Turbine in UG 3 starten oder Vorwahl im Drohnenlabor ändern.');
        if(d.frage!=='insel'){d.frage='insel';return say('Inselbetrieb bestätigen? Vier Körper bleiben versorgt. Neue Kopien werden gesperrt.',7)}
        d.ende='insel';wwFund('ende');if(!HABE.bv_frei)bwFrei();
        merk('ECHO · Vier Leben','Die Pumpen laufen unabhängig. Veyrs Aufzeichnung bleibt erhalten. Der Speicher ist schreibgeschützt.');
        merke();return say('Vier Pulse. Kein neuer Eintrag. Die Schleuse im Südosten ist offen.',7);
      }
      if(d.frage!==!!d.trennen){d.frage=!!d.trennen;tiefSprich(6);return say(d.trennen?'Noch einmal drücken trennt ELIC dauerhaft.':'Noch einmal drücken übergibt ELIC die Wache.')}
      if(!HABE.bv_frei)bwFrei();
      if(d.trennen){BW.q=BW.q.filter(q=>!q.el);sprStopp()}
      return fund('ende',d.trennen?'Westkern getrennt. Nur die autonome Sicherung im Altbau bleibt aktiv.':'Wache übergeben. Die vier Kapseln bleiben versorgt.');
    case 15:{
      if(!d.ende)return say('Die Schleuse ist gesperrt. Es fehlt die Entscheidung am Kern.');
      if(!bvTorAuf()){tiefFahrt(KWEST+14,KY,KZ+1);pl.yaw=-Math.PI/2;return say('Zurück in der Kryohalle. Das TITAN-Gate liegt geradeaus.',5)}
      for(let r=0;r<14;r++)for(let a=-r;a<=r;a++){
        const x=TIEF_X+a,z=tiefZ(3)+r;
        for(let y=Math.min(H-9,HM[z*W+x]+4);y>=29;y--){
          if(!solid(x,y-1,z)||hitBox(x+.5,y+.05,z+.5,1.1,6.9))continue;
          if(solid(x-1,y-2,z)&&solid(x+1,y-2,z)&&solid(x,y-2,z-1)&&solid(x,y-2,z+1))return tiefFahrt(x,y,z);
        }
      }
      return say('Ausstieg verschüttet. Nimm das Haupttor.');
    }
  }
}
function tiefTor(zu){
  if(zu===WEST07.zu)return;
  const z=tiefZ(2)+19;
  if(zu&&Math.abs(pl.z-z)<4&&Math.abs(pl.x-TIEF_X)<8)return;
  const a=[TIEF_X-4,7,z,TIEF_X+4,15,z];
  box(...a,zu?STEEL:0);markBox(...a);WEST07.zu=zu;
  ton('west_schott',TIEF_X,11,z,{ref:32,v:.8});
}
function tiefReset(){
  erkStart();
  mag07Tor(!!HABE.tief?.tor);wwReset();
  WEST07.zu=!!V[idx(TIEF_X,11,tiefZ(2)+19)];
  tiefTor(false);Object.assign(WEST07,{ort:-1,zeit:0,alarm:0,spur:null,echo:null,himmel:0});
}
function tiefStep(dt){
  if(!WEST07.licht)return;
  erkStep(dt);wwStep(dt);
  const x=pl.x-TIEF_X,i=pl.z>=tiefZ(0)-50&&pl.z<tiefZ(0)-24&&x>=-46&&x<=5?0:Math.floor((pl.z-TIEF_Z+72)/48);
  if(i<0||i>3||Math.abs(x)>62||pl.y>TIEF_Y[i]+7||KRYO.in){
    WEST07.licht[3]=0;WEST07.ort=-1;WEST07.spur=null;WEST07.alarm=0;tiefTor(false);return;
  }
  const y=TIEF_Y[i],z=tiefZ(i),d=tiefDaten(),an=HABE.kryo&&!d.still&&d.ende!=='aus';
  const l=WEST07.licht;
  l[0]=pl.x;l[1]=y+8;l[2]=pl.z;l[3]=24;
  [l[4],l[5],l[6]]=WEST07.alarm>0?[.8,.09,.03]:!HABE.kryo?[.16,.19,.24]:[[.65,.44,.24],[.18,.52,.67],[.52,.32,.13],[.38,.22,.62]][i];
  WEST07.alarm=Math.max(0,WEST07.alarm-dt);
  if((WEST07.zeit-=dt)>0)return;
  WEST07.zeit=.18;
  if(WEST07.echo){
    const e=WEST07.echo;
    e.t-=.18;
    if(e.t<=0||!an)WEST07.echo=null;
    else if(!e.gemeldet){
      e.gemeldet=true;tiefSprich(10);
      ton('geraet',e.x,e.y,e.z,{v:.55,r:1.55,ref:32});
    }
  }
  const auge=V[idx(TIEF_X,y+8,z+2)]===DGLASS;
  const sieht=an&&auge&&!WEST07.echo&&Math.abs(x)<5&&wand(TIEF_X+.5,y+7.7,z+2.5)===0;
  if(an&&!auge&&!d.blind){d.blind=true;tiefSprich(1)}
  if(sieht&&WEST07.ort!==i){
    WEST07.ort=i;d.wege[i]++;merke();
    if(d.wege[i]>=3)tiefSprich(0);
    else if(i===3)tiefSprich(4);
    else if(pl.hp<50)tiefSprich(9);
    else if(i===1)tiefSprich(2);
  }
  if(WEST07.echo)WEST07.spur=[WEST07.echo.x,WEST07.echo.z];
  else if(sieht)WEST07.spur=[pl.x,pl.z];
  else if(WEST07.spur&&Math.abs(x)>39){WEST07.spur=null;if(an)tiefSprich(11)}
  const wut=elMiss()+Number(!!d.blind)-2*Number(!!d.rettung);
  WEST07.haltung=d.band?'verzweifelt':wut>=4?'feindlich':wut>=3?'manipulativ':wut>=1?'misstrauisch':'fürsorglich';
  if(sieht&&i===2&&!d.ende&&(wut>=4||d.wege[2]>=3)&&!d.sperre){
    d.sperre=1;WEST07.alarm=18;tiefSprich(5);
  }
  tiefTor(an&&!d.ende&&WEST07.alarm>0);
  if(an&&WEST07.haltung==='manipulativ'&&i===2&&sieht&&!d.ende){
    // Lockruf vom abgewandten Ende des Gangs
    ton('west_tritt',TIEF_X,y+1,z+(pl.z>z?-16:16),{min:14,v:.8,ref:34,bus:TA});
  }
  const raum=WEST_RAEUME.find(r=>r.y===y&&Math.abs(pl.x-r.x)<16&&Math.abs(pl.z-r.z)<10);
  if(raum){
    const {id,x:rx,z:rz,c}=raum;
    if(HABE.kryo&&!WEST07.alarm)for(let k=0;k<3;k++)l[4+k]=.09+c[k]*(id===14?.42+.14*Math.sin(AC?.currentTime*2.6||0):.45);
    if(an&&[2,4,5].includes(id))klang('westEKG','l_herz',rx-8,y+3,rz,.18,d.rettung?.86:1.04,{bus:TA,ref:13});
    if(an&&[7,8,12,14].includes(id))klang('westTrafo','l_brumm',rx+9,y+6,rz,.16,.68+id*.035,{bus:TA,ref:15});
    if(d.kalt&&id===9)klang('westPumpe','l_pumpe',rx-9,y+1,rz-6,.24,.83,{bus:TA,ref:18});
  }
  if(an)klang('westFan','west_fan',TIEF_X+12,y+6,z+10,.39,.78+i*.08,{bus:TA,ref:24});
  if(i===3&&an)klang('westPC','west_server',TIEF_X-19,y+4,z+9,.55,1,{bus:TA,ref:25});
  if(i===2||i===1)klang('westWasser','west_tropf',TIEF_X+28,y+2,z-9,.55,i===2?.8:1,{bus:TA,ref:20});
  if(i===2&&d.reserve)klang('westMotor','l_turbine',TIEF_X-17,y+5,z+13,.36,.78,{bus:TA,ref:28});
}
