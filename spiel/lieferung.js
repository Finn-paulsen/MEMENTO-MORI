'use strict';
// Die sechs Schilder erweitern REVIER erst nach dem Aufbau der ursprünglichen Wachlisten.
// Pro Anlage: Fraktion, Schild, Patrouille, Lieferpunkt und feindlicher Anmarsch.
const LIEFERORTE={
 archiv:[2,[1094,329],[1116,321],[1141,329],[1161,330]],
 nord:[1,[1467,193],[1477,197],[1467,219],[1470,236]],
 kern:[1,[1700,1416],[1718,1411],[1700,1385],[1700,1321]],
 villa:[2,[1820,464],[1831,452],[1797,470],[1781,470]],
 deck:[1,[915,2869],[910,2851],[915,2910],[915,2974]],
 insel:[2,[240,2827],[220,2826],[240,2852],[240,2900]]
};
function lieferInit(){
 for(const a of WACHNETZ){
   const [f,...orte]=LIEFERORTE[a.id];
   const g={k:'netz_'+a.id,name:a.name,f,anlage:a,wache:a.team,leute:[],bote:null,lokal:false,
     weg:orte.map(([x,z])=>[x,z,a.y+.05])};
   a.gebiet=g;REVIER.push(g);
   const [x,z,y]=g.weg[0];
   for(const n of ['s','n'])for(const seite of [0,f]){
     tafel(x,y+7,z+(n==='s'?.21:-.21),n,10,1.8,a.name.toUpperCase()+' / '+TALRAT[seite],{at:-1,weit:155,bg:revFarbe[seite],fg:'#fff3df',e:.46,nur:()=>revSeite(g)===seite})
   }
   lieferStand(g)
 }
}
function lieferStand(g){
 const d=revD(g);
 g.leute=[];g.lokal=false;g.bote=null;
 g.wache.forEach((e,i)=>{
   e.wachBit=1<<i;
   if(d?.frei||d?.aus&e.wachBit)e.hp=0
 });
 if(d?.frei)wachStumm(g.anlage)
}
function lieferVerlust(e){
 const g=WACHNETZ.find(a=>a.id===e.wache)?.gebiet;
 if(!g||!e.wachBit||revD(g)?.frei||revD(g)?.aus&e.wachBit)return;
 revSach(g).aus|=e.wachBit;merke()
}
function lieferFrei(id){
 const d=HABE.gebiete?.[id];
 return !!(d?.frei&&d.hilfe&&!d.sturm)
}
// Vor dem Laden der Spielerdaten die tatsächlich verbauten Schienen merken.
// Kreuzungen ohne Schienen sind kein Schaden. Vier fehlende Querschnitte sperren die Strecke.
function lieferGleisPlan(){
 const p=GLEIS[1];REVT.schienen=[];
 for(let i=0;i<p.length;i+=2){
   const [x,y,z]=p[i],q=[];
   for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){
     const n=idx(Math.floor(x)+j,y-1,Math.floor(z)+k);
     if(V[n]===ROST)q.push(n)
   }
   REVT.schienen.push(q)
 }
}
function lieferBahn(){
 if(!REVT.schienen?.length)return false;
 let l=0;
 for(const q of REVT.schienen){
   if(!q.length||q.some(i=>V[i]===ROST))l=0;
   else if(++l>=4)return false
 }
 return true
}
function lieferRoute(g){
 const alt=k=>lieferFrei(k)&&REVIER.find(r=>r.k===k).br.some(revOffen);
 const holz=alt('saw'),stein=alt('quarry'),kai=V[idx(1580,23,2503)]&&V[idx(1540,23,2503)];
 const bahn=REVT.gleis,see=poStand()==='dein';
 switch(g.anlage.id){
 case 'archiv':return [holz||stein,holz?'Bauholz · Sägewerk':stein?'Baustoffe · Steinbruch':'Sägewerk oder Steinbruch mit offener Brücke nötig'];
 case 'nord':return [lieferFrei('netz_archiv')&&(holz||stein),'Schichtarchiv · Baustoffe aus dem Tal'];
 case 'kern':return [bahn||stein,bahn?'Güterzug · Stahlwerk':stein?'Umleitung · Steinbruch':'Gleis unterbrochen · Steinbruch als Ersatz sichern'];
 case 'villa':return [lieferFrei('netz_nord')&&lieferFrei('netz_archiv')&&(holz||stein),'Nordstellung über Schichtarchiv und Tal'];
 case 'deck':return [see||!!(kai&&bahn&&lieferFrei('netz_kern')),see?'Küstenfähre · Costa Ferrum':'Werftkai, Güterbahn und Kraftwerk oder Costa Ferrum'];
 case 'insel':return [lieferFrei('netz_deck')&&(see||!!(kai&&bahn&&lieferFrei('netz_kern'))),'Kranich über Costa Ferrum oder Werft']
 }
}
function lieferText(g){
 const d=revD(g),[ok,weg]=lieferRoute(g);
 return (ok?'Versorgt · ':'Unterbrochen · ')+weg+(d?.lager?' · Kiste am Schild':g.bote?' · Bote unterwegs':d?.lieferung===fdSchicht()?' · Abgeholt':'')
}
function lieferStatus(g){
 const d=revD(g);
 if(d?.sturm)return d.frei?'Gegenangriff':'Zurückerobert';
 if(d?.frei)return TALRAT[g.f]+' · '+([...d.hilfe.toString(2)].filter(x=>x==='1').length)+' auf Streife';
 const n=g.wache.filter(revL).length;
 return n?n+' Wachen · auch Kapitulation zählt':'Gesichert · E am Schild zur Übernahme'
}
function lieferAktion(g,aus){
 const d=revD(g);
 if(d?.sturm)return 'Zuerst die Angreifer abwehren';
 if(!d?.frei){
   if(g.wache.some(revL))return lieferStatus(g);
   if(aus){
     const s=revSach(g);
     revBestand(g);
     s.aus=(1<<g.wache.length)-1;s.frei=true;s.angriff=fdSchicht();s.hilfe=3;
     if(!s.gewonnen){
       s.gewonnen=true;s.lager=true;s.lieferung=fdSchicht();
       merk('Außenposten · '+g.name,'Die Schicht übernimmt. Am Schild liegt der erste Vorrat. Weitere Lieferungen hängen vom Versorgungsweg ab.')
     }
     wachStumm(g.anlage);revGruppe(g,true,s.hilfe);merke();
     revInfo(g.name+' · '+TALRAT[g.f]+' übernimmt. '+lieferText(g))
   }
   return 'Posten an '+TALRAT[g.f]+' übergeben'
 }
 if(!d.lager)return d.boteTot===fdSchicht()?'Bote ausgefallen · nächste Schicht abwarten':lieferText(g);
 if(aus){
   d.lager=false;pl.hp=Math.min(100,pl.hp+40);
   for(const i of [1,3,4])if(pl.has[i])vor[i]=Math.min(VORR[i],vor[i]+[0,24,0,18,8][i]);
   GELD.n+=25;merke();weap();revInfo(g.name+' · 25 Mark, Erste Hilfe und Munition')
 }
 return 'Vorräte abholen · 25 Mark, Erste Hilfe und Munition'
}
function lieferLage(g){
 for(const e of g.wache)if(!revL(e))lieferVerlust(e);
 const d=revD(g);if(!d)return;
 revBestand(g);
 for(const e of g.leute)if(!revL(e))revVerlust(e);
 g.leute=g.leute.filter(e=>!e.abgemeldet);
 if(!d.frei)return;
 if(!d.hilfe){
   d.frei=false;d.lager=false;
   if(!d.sturm){d.sturm=3;revGruppe(g,false,d.sturm)}
   merke();revInfo(g.name+' · Posten verloren. Die Direktion übernimmt.');return
 }
 if(d.sturm)return;
 const [ok]=lieferRoute(g);
 if(fdSchicht()>d.angriff){
   d.angriff=fdSchicht();
   const s=talStand();
   if(s.p['0'+g.f]<2&&s.r[0]<3){
     d.sturm=ok?3:7;
     if(HABE.still)d.sturm>>=1;
     revGruppe(g,false,d.sturm);
     revInfo(g.name+' · Gegenangriff! '+(ok?'':'Die Versorgung ist abgeschnitten.'))
   }
   merke();if(d.sturm)return
 }
 if(ok&&!d.lager&&fdSchicht()>d.lieferung&&d.boteTot!==fdSchicht()&&!g.bote){
   const [x,z,y]=g.weg[2];
   if(!firm(x,Math.floor(y)-1,z)||hitBox(x,y,z,1.3,7))return;
   g.bote=neuerFoe('ziv',x,z,6,{y,ziv:true,bote:true,streife:true,bezirk:g.k,coat:[.73,.41,.09],ves:[.38,.21,.08]})
 }
}
