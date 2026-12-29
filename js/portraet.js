'use strict';
// Größe, Statur, Teint, Kiefer, Wangen, Nasenprofil, Gesichtslänge, Haarfarbe, Alter, Iris, Detail
const PORTRAETS={
 bruder:[1.025,1.05,.51,.11,.02,.018,.98,'402a22',.21,'58716c','schnitt'],
 jule:[.972,.96,.62,-.09,.04,-.014,.98,'863c21',.12,'407269','sprossen'],
 anselm:[1.012,.93,.43,-.07,-.04,.043,1.07,'6b635b',.76,'676353','kragen'],
 kant:[.977,1.09,.36,.13,.06,.02,.96,'49342a',.6,'715032','brille'],
 thees:[1.04,1.04,.64,-.02,-.04,.037,1.04,'9b938a',.88,'667689','brille'],
 hinnerk:[1.01,1.08,.29,.12,.07,.042,.97,'716153',.84,'456772','schnitt'],
 voss:[1.016,.954,.56,-.11,-.02,.024,1.05,'3c2829',.48,'657c56','brille'],
 ilse:[.966,.98,.69,-.04,.05,-.01,1.01,'918273',.68,'51627c','perle'],
 behn:[1.025,1.04,.39,.09,-.02,.04,1.04,'373029',.45,'5b432f','schnitt'],
 jette:[.992,.98,.42,.04,.03,.004,.96,'282125',.24,'625039','perle'],
 mara:[1.02,.94,.33,-.04,.02,.01,1.04,'241c1a',.34,'75482d','sprossen'],
 nela:[.98,.97,.56,-.06,.04,-.01,1,'4c2b1f',.26,'627758','perle'],
 hirte:[1.02,.97,.48,-.04,-.02,.023,1.03,'514136',.62,'708991',''],
 krahl:[1.025,1.05,.48,.085,-.04,.028,1.02,'554b41',.7,'6c838c',''],
 kapitaen:[1.02,1.05,.53,.105,-.02,.025,.97,'584537',.57,'497580',''],
 schalterin:[.97,.965,.58,-.06,.035,.01,1.02,'312629',.31,'6a5a35','brille']
};
const profilRGB=h=>[0,2,4].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));
function portrProfil(e){
 if(e.profil)return e.profil;
 const id=e.bro?'bruder':e.id?.replace?.(/^(kap|w)_/,'')||(e.boss?'krahl':'');
 const key=id||(e.wache?e.wache+':'+e.dienst?.join(','):null);
 let seed=2166136261;
 if(key)for(const c of String(key))seed=Math.imul(seed^c.charCodeAt(0),16777619);
 else seed=(e.sd0??Math.random())*4294967296|0;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const p=PORTRAETS[id]||[.96+r()*.08,.94+r()*.12,.16+r()*.76,r()*.2-.1,r()*.12-.06,r()*.05-.02,.96+r()*.08,
   ['33251e','1e1917','654232','977a57','544539'][r()*5|0],r()*.77,['46605d','69503b','72786a'][r()*3|0],''];
 const [gr,breit,dye,k,w,n,h,haar,alt,iris,detail]=p;
 return e.profil={id,gr,breit,dye,detail,seed:r(),form:[k,w,n,h],haar:[...profilRGB(haar),alt],iris:[...profilRGB(iris),detail==='schnitt'?1:detail==='sprossen'?2:0]}
}
// Zeitmessung auf dem Audioknoten der sprechenden Person, vor Filter und Hall.
function portrStimme(s,id){
 if(!id)return null;
 const a=AC.createAnalyser();a.fftSize=1024;s.connect(a);
 return {id,a,d:new Float32Array(a.fftSize)}
}
function portrMund(e,id,t,dt,aktiv){
 const j=SPR.jetzt?.mund;
 let offen=0,rund=0;
 if(j&&id&&j.id===id){
   j.a.getFloatTimeDomainData(j.d);
   let sum=0,diff=0,alt=0;
   for(const v of j.d){sum+=v*v;diff+=(v-alt)**2;alt=v}
   offen=clamp((Math.sqrt(sum/j.d.length)-.006)*6.8,0,1);
   rund=offen*clamp(1.05-Math.sqrt(diff/(sum+.00001))*2.2,0,1)
 }else if(aktiv){
   const rede=id&&DLG?.id===id&&DLG.satz;
   if(rede&&!DLG.aufnahme){
     const u=(t-DLG.beginn)/Math.max(.01,DLG.bis-DLG.beginn)*rede.length;
     const c=rede.charAt(Math.floor(u));
     offen=/[aäe]/i.test(c)?.84:/[ouöü]/i.test(c)?.59:/[i]/i.test(c)?.4:/[mbp\s.,!?]/i.test(c)?0:.17;
     rund=/[ouöü]/i.test(c)?.75:0
   }else if(!rede)offen=.27+.24*Math.sin(t*17)
 }
 e.kiefer=(e.kiefer||0)+(offen-(e.kiefer||0))*(1-Math.exp(-dt*(offen>e.kiefer?24:16)));
 e.rund=(e.rund||0)+(rund-(e.rund||0))*(1-Math.exp(-dt*15));
 return e.kiefer
}
function portrMimik(e,m,t,dt,aktiv,ko,knie,kampf,phase){
 const p=portrProfil(e),id=e.bro?'bruder':e.id;
 const mund=portrMund(e,id,t,dt,aktiv&&!ko);
 const u=e.ausdruck??=new Float32Array(4);
 const d=t-(e.blinzelT??=t+.8+p.seed*3);
 if(d>.22)e.blinzelT=t+2.35+((p.seed*31+Math.floor(t)*.618)%1)*3.1;
 const lid=d<0?0:d<.063?d/.063:1-(d-.063)/.126;
 const fix=id&&DLG?.id===id||kampf||knie;
 if(t>=(e.blickT||0)){
   e.blickT=t+(fix?.36:.75)+.68*Math.abs(Math.sin(phase*3));
   e.blickX=Math.sin(phase*11)*(fix?.003:.009);
   e.blickY=Math.cos(phase*19)*(fix?.002:.005)
 }
 const k=1-Math.exp(-dt*23);
 u[0]+=(e.blickX-u[0])*k;
 u[1]+=(e.blickY-u[1])*k;
 u[2]=e.rund;u[3]=ko?0:Math.sin(phase*.9+p.seed*8)*.005+(knie?.016:0);
 m[0]=ko?1:Math.max(clamp(lid,0,1),kampf?.23:Math.max(0,e.laune[0])*.13);
 m[1]=clamp(m[1]+u[0],-.018,.018);
 m[2]=ko?0:.005*Math.sin(phase)+.022*mund;
 m[3]=ko?0:mund;
 e.riPose.face=m;e.riPose.laune=e.laune;e.riPose.ausdruck=u
}
// Brillen und Ohrschmuck folgen dem bereits animierten Kopfgelenk.
function portrTeile(e){
 const p=e.profil,typ=p?.detail;
 if(!['brille','perle','kragen'].includes(typ)||Math.hypot(pl.x-e.x,pl.z-e.z)>55)return;
 const pose=e.riPose,i=typ==='kragen'?0:4,q=pose.q.subarray(i,i+4),g=pose.g;
 const farbe=typ==='perle'?[.81,.69,.49]:typ==='kragen'?[.88,.84,.69]:[.06,.046,.032];
 function teil(x,y,z,a,b,c,r=0){
   const v=qrot(q,x*g,y*g,z*g);
   kugel(pose.p[i]+v[0],pose.p[i+1]+v[1],pose.p[i+2]+v[2],a*g,b*g,c*g,r?qmul(q,qz(r)):q,farbe,-.18)
 }
 if(typ==='kragen'){teil(0,2.94,-.35,.32,.18,.13);return}
 for(const s of [-1,1]){
   if(typ==='perle'){teil(s*.41,.52,-.035,.069,.081,.069);continue}
   for(let j=0;j<20;j++){
     const a=j*Math.PI/10;
     teil(s*.19+.156*Math.cos(a),.75+.113*Math.sin(a),-.518,.056,.014,.017,Math.atan2(.113*Math.cos(a),-.156*Math.sin(a)))
   }
   teil(s*.385,.76,-.24,.018,.022,.59);teil(s*.365,.76,-.518,.062,.025,.024)
 }
 teil(0,.775,-.523,.101,.017,.02)
}
