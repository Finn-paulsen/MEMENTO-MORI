await los(0);
const result=await ev(`(async()=>{
 running=false;audio();await AC.resume();
 const out={};
 out.ton=Object.keys(TB).filter(x=>x.startsWith('west_'));
 out.stimme=(await sprPuffer('|'+TIEF_STIMMEN[0].stimme)).duration;
 out.pulte=PULT.filter(c=>c.id.startsWith('tief')&&!V[c.at]).map(c=>c.id);
 HABE.tief||(HABE.tief={wege:[0,0,0,0],wort:0});HABE.wach=true;for(let i=0;i<40;i++)wwStep(.1);
 out.zugang=[];
 for(let x=TIEF_X+43;x<=KWEST+3;x++)for(let y=12;y<19;y++)if(V[idx(x,y,KZ+7)])out.zugang.push(x);
 out.test=[];
 for(const a of [-42,0,42])for(const dir of [-1,1]){
 const o={x:TIEF_X+a+.5,y:dir>0?15.01:2.01,z:TIEF_Z+(dir>0?-43:102),vx:0,vy:0,ground:true};
 for(let k=0;k<900;k++){o.vz=dir*12;o.vy-=.9;move(o,1/60,1.1,6.9);if((o.z-TIEF_Z)*dir>(dir>0?103:45))break}
 out.test.push([a,dir,Math.round(o.z-TIEF_Z),Math.round(o.y)])
 }
 HABE.kryo=true;HABE.wach=false;KRYO.in=false;
 for(let i=0;i<4;i++){Object.assign(pl,{x:TIEF_X+.5,z:tiefZ(i),y:TIEF_Y[i],eye:TIEF_Y[i]+6.3});cx0=pl.x;cy0=pl.eye;cz0=pl.z;tiefStep(.3)}
 tonStep(.2);out.wege=HABE.tief.wege;
 const d=HABE.tief, {x,y,z}=MAG07;
 out.mag=PULT.filter(c=>c.id.startsWith('mag07')).map(c=>[c.id,!!V[c.at]]);
 out.gang=[];
 for(const a of [-42,0])for(let n=-18;n>=-38;n--)if(hitBox(x+a+.5,y+.01,z+n+.5,1.1,6.9))out.gang.push([a,n]);
 out.wechsel=[];
 for(const mode of ['karte','hand','service']){
 d.tor=null;mag07Tor(false);d.karte=mode==='karte';d.still=mode==='hand';pu('mag07_'+(mode==='service'?'innen':'tor')).f();
 out.wechsel.push([d.tor,hitBox(x-5.5,y+.01,z-33,1.1,6.9)])}
 HABE.bv_waffe=true;vor[3]=0;pu('mag07_fach').f();pu('mag07_fach').f();out.mun=vor[3];
 pu('mag07_liste').f();HABE.el_19=true;
 for(const n of [3,7,9,4,10,12,12,12,14,14])tiefAktion(n);
 out.insel=d.ende;tiefAktion(10);out.reserve=d.reserve;
 delete d.ende;delete d.frage;d.insel=false;d.band=false;d.karte=false;
 cx0=x-19;cy0=y+6;cz0=z-36;mag07Bild();

 for(const n of [3,7,9,4,12,14,14,15])tiefAktion(n);
 out.ende=[HABE.tief.ende,pl.x,pl.y,pl.z];
 out.voices=0;
 for(const {stimme} of TIEF_STIMMEN)if((await sprPuffer('|'+stimme)).duration>0)out.voices++;
 delete HABE.tief.ende;HABE.tief.frage=null;tiefAktion(13);tiefAktion(14);tiefAktion(14);
 out.aus=HABE.tief.ende;
 HABE.auf_stollen=false;KALT.schleuse=0;setz('bunkerraus',0);bedien(pu('bunkerraus'),1);
 kaltAussenStep(1);out.vor=!!HABE.auf_stollen;kaltAussenStep(1.7);out.nach=!!HABE.auf_stollen;
 out.audio=[];for(const k of Object.keys(SPR.ton).filter(k=>k.includes('Tür selbst versiegelt')||k.includes('Stimme hier ist meine')||k.includes('Körper nachrangig')))out.audio.push((await sprPuffer(k)).duration);
 return out})()`)
console.log(result);
if(!result||result.vor||!result.nach||result.audio.length!==3||result.gang.length||result.mun!==12||result.insel!=='insel'||!result.reserve||result.mag.some(c=>!c[1])||result.wechsel.some(c=>!c[0]||c[1])||result.voices!==12||result.ton.length!==6||result.pulte.length||result.zugang.length||result.test.some(([,d,z])=>d<0?z>-44:z<102)||result.wege.some(n=>!n)||result.ende[0]!=='wache'||Math.abs(result.ende[2]-12)>1||result.aus!=='aus')throw Error('Westflügel prüfen');
