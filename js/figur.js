'use strict';
/* Figuren aus runden Teilen mit Gelenken, Gesicht und Kleidung. Nur das Aussehen: Treffer, Laufwege und Stoffpuppen bleiben wie bisher */
const MAXK=7000,kuA=new Float32Array(MAXK*14);let kuN=0,kuV=null,kuB=null,kuI=0,P_KU=null;const STOFF=-.01;
// Wie cube(), aber mit runden Kanten; e=STOFF gibt Gewebe
function kugel(x,y,z,sx,sy,sz,q,c,e){if(kuN>=MAXK)return;const o=kuN++*14;kuA[o]=x;kuA[o+1]=y;kuA[o+2]=z;kuA[o+3]=sx;kuA[o+4]=sy;kuA[o+5]=sz;kuA[o+6]=q[0];kuA[o+7]=q[1];kuA[o+8]=q[2];kuA[o+9]=q[3];kuA[o+10]=c[0];kuA[o+11]=c[1];kuA[o+12]=c[2];kuA[o+13]=e||0}
function figurInit(){Object.assign(HELM,{lösch:GELB,mech:ORANGE,fahrplan:BLUE2});const v=VS_CU.replace('flat out vec3 vN','out vec3 vN').replace('flat out vec3 vM','out vec3 vM').replace('vM=n;','vec3 nn=normalize(n/max(s,vec3(.01)));vM=nn;').replace('vN=rot(q,n);','vN=rot(q,nn);').replace('vS=1.;','vS=c.a<-.005&&c.a>-.015?12.:1.;'),f=FS_CU.replace('flat in vec3 vN;in vec3 vL;flat in vec3 vM;','in vec3 vN;in vec3 vL;in vec3 vM;').replace('vL,vM,','vL,normalize(vM),');P_KU=prog(v,f);
  const A=[],K=4,r=.62,P=p=>{const c=p.map(w=>clamp(w,r-1,1-r)),d=p.map((w,i)=>w-c[i]),l=Math.hypot(...d)||1,n=d.map(w=>w/l);A.push(...c.map((w,i)=>(w+n[i]*r)*.5),...n)},g=i=>Math.sin((i/K-.5)*1.5708)*1.41421;
  for(let ax=0;ax<3;ax++)for(const s of[-1,1])for(let i=0;i<K;i++)for(let j=0;j<K;j++){const Q=(a,b)=>{const p=[0,0,0];p[ax]=s;p[(ax+1)%3]=g(a);p[(ax+2)%3]=g(b);return p},a=Q(i,j),b=Q(i+1,j),c=Q(i+1,j+1),d=Q(i,j+1);for(const p of s>0?[a,b,c,a,c,d]:[a,c,b,a,d,c])P(p)}
  const base=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,base);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(A),gl.STATIC_DRAW);kuI=A.length/6;kuB=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,kuB);gl.bufferData(gl.ARRAY_BUFFER,kuA.byteLength,gl.DYNAMIC_DRAW);
  kuV=gl.createVertexArray();gl.bindVertexArray(kuV);gl.bindBuffer(gl.ARRAY_BUFFER,base);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}gl.bindBuffer(gl.ARRAY_BUFFER,kuB);let o=0;[3,3,4,4].forEach((n,i)=>{gl.enableVertexAttribArray(2+i);gl.vertexAttribPointer(2+i,n,gl.FLOAT,false,56,o);gl.vertexAttribDivisor(2+i,1);o+=n*4});gl.bindVertexArray(null)}
function kugelDraw(schatten){if(!kuN&&!warm)return;gl.bindVertexArray(kuV);gl.drawArraysInstanced(gl.TRIANGLES,0,kuI,kuN||1)}
/* Aussehen: bleibt je Figur gleich */
const HAUT=[[.62,.42,.30],[.70,.50,.38],[.50,.32,.21],[.36,.22,.14],[.66,.45,.34]],HAAR=[[.06,.045,.035],[.16,.09,.045],[.30,.18,.08],[.42,.36,.30],[.10,.08,.08],[.34,.12,.05]],ZEUG=[[.20,.15,.10],[.13,.15,.18],[.22,.20,.15],[.10,.10,.11]];
function aussehen(e){const r=(e.sd0===undefined?(e.sd0=Math.random()):e.sd0),z=i=>(r*(i*37.7+11.3))%1,k=e.k,ziv=e.ziv||e.bro;return e.look={haut:HAUT[z(1)*HAUT.length|0],haar:HAAR[z(2)*HAAR.length|0],hut:e.k==='saw'&&!ziv?3:e.art==='lösch'||e.art==='mech'?2:e.art==='fahrplan'?1:e.boss||e.bro?0:k==='werk'||k==='stahl'?2:ziv?(z(3)<.3?1:0):z(3)<.35?1:z(3)<.7?3:z(3)<.88?4:0,bart:z(4)<.34&&!e.boss,lang:ziv&&z(5)<.45,gr:e.art==='ramm'?1.08:e.art==='koenigin'?1.12:e.boss||e.bro?1:.95+z(6)*.09,breit:e.art==='ramm'?1.3:e.art==='koenigin'?1.22:.94+z(7)*.14,gurt:ZEUG[z(8)*ZEUG.length|0],tasche:!ziv&&!e.boss,phase:z(9)*9,handschuh:!ziv&&z(10)<.6}}
const HELM={};
const heller=(c,k)=>[c[0]*k,c[1]*k,c[2]*k],SCHUH=[.05,.042,.038],HOLZG=[.26,.13,.055],LAUF=[.055,.06,.068],WEISS=[.72,.70,.66],AUGE=[.03,.03,.035];
// Drehung, die die y-Achse auf die Richtung (x,y,z) legt
const qAuf=(x,y,z)=>{const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;if(y<-.9999)return[1,0,0,0];const n=Math.sqrt((1+y)*2);return[z/n,0,-x/n,n/2]};
// Höhe der festen Oberfläche unter einem Fuß, höchstens zwei Voxel über oder unter der Figur
function fussGrund(x,y,z){const X=Math.floor(x),Z=Math.floor(z),b=Math.floor(y+.1);for(let k=2;k>-3;k--)if(firm(X,b+k-1,Z)&&!firm(X,b+k,Z)&&!firm(X,b+k+1,Z))return b+k;return y}
function figur(e){const L=e.look||aussehen(e),t=performance.now()*.001,wache=e.k==='saw'&&!e.ziv,VE=wache?[.12,.135,.115]:e.bro?[.075,.125,.15]:e.ves||VES0,CO=wache?[.066,.077,.081]:e.bro?[.115,.085,.061]:e.coat||COA0,fern=e.fernB=Math.hypot(e.x-cx0,e.z-cz0)>(e.fernB?142:150),mod=riModell(e),menschlich=!!mod&&mod!=='riedel',feind=!e.bro&&e.k!=='ziv',dt=clamp(t-(e.bildT??t),0,.1);
  e.bildT=t;
  const speed=Math.hypot(e.vx||0,e.vz||0),aktiv=!!((DLG&&DLG.id===(e.bro?"bruder":e.id)&&DLG.bis>t)||(e.bro&&e.sprichtBis>t));
  if(e.walk!==e.lw){e.lw=e.walk;e.wt=t}
  const gang=true;
  const moveAmt=gang?clamp(speed/4,0,1):(t-(e.wt||-9)<.09?1:0);
  e.gk=(e.gk||0)+(moveAmt-(e.gk||0))*(1-Math.exp(-dt*15));
  // Schrittrichtung im Körper: rv nach vorn, rs nach rechts. Seitliche Schritte sind kürzer.
  const rk=1-Math.exp(-dt*10);if(speed>.5){const c=Math.cos(e.yaw),s=Math.sin(e.yaw);
    e.rv=(e.rv??1)+((-s*e.vx-c*e.vz)/speed-(e.rv??1))*rk;e.rs=(e.rs||0)+((c*e.vx-s*e.vz)/speed-(e.rs||0))*rk}
  const rv=e.rv??1,rs=e.rs||0,rn=Math.hypot(rv,rs)||1,weit=1/Math.hypot(rv/rn/1.43,rs/rn/.5);
  const gk=e.gk,ph=gang?(e.schritt=(e.schritt??L.phase)+dt*Math.min(16,speed*Math.PI/2/weit)):e.walk,
    ko=e.ko>0||e.ko===true,knie=e.auf&&!ko,auf=!ko&&!e.auf&&(e.alert>0&&(!e.ziv||e.freund)||e.bro&&e.zielT>0),g=L.gr,bo=L.breit*.89;
  let q=qy(e.yaw),oy=e.y;if(ko){q=qmul(q,qx(-1.5708));oy+=.65}
  const detail=mod&&!fern&&RI.on&&RI.vao;
  // Stufen gleitend nehmen
  if(detail&&!ko){const d=e.y-(e.hoch??e.y);e.hoch=Math.abs(d)>2.6?e.y:e.y-d*Math.exp(-dt*13);oy=e.hoch}else e.hoch=e.y;
  // Beine: Füße berechnen, dann die Hüfte so hoch setzen, dass der tiefere Fuß steht
  const lauf=gang&&!knie&&!ko,phase=t*1.61+L.phase;
  const bein=s=>{
    if(lauf){
      // Standphase: Fuß unter dem Körper zurückführen. Schwungphase: Knie heben.
      const a=ph+(s>0?0:Math.PI),hub=Math.max(0,-Math.sin(a));
      const w=weit*(hub>0?Math.cos(a):1-2*(a%(2*Math.PI))/Math.PI)*gk;
      return {v:w*rv,r:w*rs,y:3.32-gk*(.35+.061*Math.cos(2*a)+.69*hub*hub)}
    }
    const w=ph+(s>0?0:3.1416),a=Math.sin(w)*.62*gk,b=(.10+1.05*Math.max(0,Math.cos(w)))*gk+.03;return knie?[0,1.55]:[a,b]};
  let BL=bein(-1),BR=bein(1),hue;
  if(lauf){
    // Jeder Fuß sucht seine eigene Standhöhe, die Hüfte folgt dem tieferen Fuß.
    const H=Math.max(BL.y,BR.y),fk=1-Math.exp(-dt*20),fh=e.fh||(e.fh=[0,0]),st=1-gk;
    [BL,BR].forEach((b,i)=>{const s=i?1:-1,p=qrot(q,(s*(.52+st*(auf?.4:.23))+b.r)*g*bo,0,(s*st*(auf?.49:.22)-b.v)*g),
      o=detail&&e.ground&&!e.on?(fussGrund(e.x+p[0],e.y,e.z+p[2])-oy)/g:0;fh[i]+=(clamp(o,-2,2)-fh[i])*fk});
    const senk=Math.min(0,fh[0],fh[1]);hue=H+.34+senk;
    const ik=(b,o)=>{const y=Math.max(1.1,b.y+senk-o),d=Math.hypot(y,b.r),k=Math.acos(clamp((d*d+b.v*b.v-1.72**2-1.62**2)/(2*1.72*1.62),-1,1));
      return [Math.atan2(b.v,d)+Math.atan2(1.62*Math.sin(k),1.72+1.62*Math.cos(k)),k,Math.atan2(b.r,y)]};
    BL=ik(BL,fh[0]);BR=ik(BR,fh[1])
  }else{const tief=([a,b])=>1.72*Math.cos(a)+1.62*Math.cos(a-b);hue=Math.max(tief(BL),tief(BR))+.34}
  const vor=auf?.10:.05+gk*.10,atem=Math.sin(t*1.6+L.phase)*.03;
  let gewehr=false;
  const T=(x,y,z)=>{const p=qrot(q,x*g*bo,y*g,z*g);return[e.x+p[0],oy+p[1],e.z+p[2]]},K=(x,y,z,a,b,c,f,lq,em)=>{if(detail&&!gewehr)return;const p=T(x,y,z);kugel(p[0],p[1],p[2],a*g*bo,b*g,c*g,lq?qmul(q,lq):q,f,em)},
    S=(a,b,w,d,f,em)=>{const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],l=Math.hypot(x,y,z);K((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,l+w*.35,d,f,qAuf(-x,-y,-z),em)};
  const joint=detail?riPose(e,T,q,g):null;
  for(const[s,[a,b,roll=0]]of[[-1,BL],[1,BR]]){const sr=Math.sin(roll),cr=Math.cos(roll),h=[s*.45,hue,0],k=[s*.47+sr*1.72*Math.cos(a),hue-cr*1.72*Math.cos(a),-1.72*Math.sin(a)],c=a-b,f=[k[0]+s*.05+sr*1.62*Math.cos(c),k[1]-cr*1.62*Math.cos(c),k[2]-1.62*Math.sin(c)];
    if(joint){
      // Breiter Stand, versetzte Füße. Beim Laufen und Knien übernehmen die bisherigen Gelenke.
      const i=s<0?4:9,stand=knie||ko?0:1-gk,breite=stand*(auf?.4:.23),versatz=stand*(auf?.49:.22);
      k[0]+=s*breite*.62;f[0]+=s*breite;k[2]+=s*versatz*.46-.12*stand;f[2]+=s*versatz;
      const beinTeil=(j,u,v)=>{const d=u.map((x,k)=>x-v[k]);joint(j,u,qAuf(...d),Math.hypot(...d)/(j===i?1.72:1.62))};
      beinTeil(i,h,k);beinTeil(i+1,k,f);joint(i+2,f,qmul(qy(-s*.16*stand),qx(lauf?c*.55*Math.max(0,-Math.sin(ph+(s>0?0:Math.PI))):c*.75)));continue
    }
    S(h,k,.84,.91,CO,STOFF);S(k,f,.66,.72,CO,STOFF);
    if(!fern&&L.tasche)K(k[0],k[1],k[2]-.36,.62,.6,.34,SCHUH);const n=qx(c*.75);K(f[0],f[1]-.10,f[2]-.22*(knie?0:1),.74,.56,1.42,SCHUH,n);if(!fern)K(f[0],f[1]+.38,f[2],.84,.5,.92,SCHUH)}
  // Rumpf neigt sich leicht nach vorn
  const R0=hue+.1,ne=lauf?qmul(qy(.14*Math.cos(ph)*gk),qmul(qz(.036*Math.sin(phase*.68)*(1-gk)+.045*Math.sin(ph)*gk),qx(-vor*(.35+.65*Math.max(-.4,rv))))):qx(-vor),O=(x,y,z)=>{const p=qrot(ne,x+.039*y*Math.sin(t*.96+L.phase)*(1-gk),y,z);return[p[0],R0+p[1],p[2]]},B=(x,y,z,a,b,c,f,em)=>{const p=O(x,y,z);K(p[0],p[1],p[2],a,b,c,f,ne,em)};
  if(!detail){
  B(0,.15,0,1.75,.91,1.03,CO,STOFF);B(0,.62,0,1.88,.26,1.17,SCHUH);if(!fern)B(0,.62,-.6,.4,.26,.12,PAL[MESSING],-.8);B(0,1.15,0,1.85,1.3,1.12,VE,STOFF);B(0,2.15,.02,2.25+atem,1.75,1.34+atem*2,VE,STOFF);
  if(wache&&!fern){
    const canvas=[.082,.071,.047];
    B(0,1.98,.65,1.64,1.84,.49,canvas,STOFF);
    for(const s of [-1,1]){
      B(s*.64,2.18,-.67,.26,1.78,.16,canvas,STOFF);
      B(s*.64,2.92,0,.26,.23,1.35,canvas,STOFF);
      B(s*.64,2.39,-.76,.29,.19,.09,LAUF,-.4);
      B(s*.53,1.25,-.64,.72,.78,.32,canvas,STOFF);
      B(s*.53,1.49,-.82,.74,.21,.08,heller(canvas,1.45),STOFF);
    }
    B(0,2.92,-.13,1.36,.41,1.27,CO,STOFF);
    B(-.65,2.09,-.78,.36,.49,.24,LAUF);
    B(-.75,2.59,-.76,.06,.65,.06,LAUF);
  }else if(e.bro){
    // Gefütterte Arbeitsweste mit aufgesetzten Taschen und rostrotem Halstuch
    for(const s of [-1,1]){
      B(s*.52,1.91,0,.98,2.1,1.49,SCHUH,STOFF);
      if(!fern){
        B(s*.53,1.61,-.77,.7,.62,.18,CO,STOFF);
        B(s*.53,1.82,-.86,.72,.19,.09,HOLZG,STOFF);
        B(s*.53,1.78,-.93,.085,.085,.05,PAL[MESSING],-.6);
      }
    }
    B(0,3.03,-.05,1.48,.46,1.42,[.34,.057,.024],STOFF);
    B(-.33,2.69,-.74,.44,.61,.18,[.24,.037,.014],STOFF);
  }else if(e.ziv&&!fern){
    const denim=heller(VE,.46);
    B(0,1.86,-.68,.09,2.1,.09,SCHUH);
    for(const s of [-1,1]){
      B(s*.52,2.17,-.68,.68,.62,.15,denim,STOFF);
      B(s*.52,2.38,-.76,.7,.17,.07,heller(VE,.72),STOFF);
      B(s*.52,2.33,-.81,.08,.08,.05,PAL[MESSING],-.4);
      B(s*.69,2.82,0,.24,.31,1.29,CO,STOFF);
    }
    B(0,2.98,0,1.44,.45,1.28,denim,STOFF);
    B(.76,.67,-.59,.48,.6,.36,SCHUH);
  }else if(!fern){if(L.tasche){const w=L.gurt;B(0,2.05,-.52,1.75,1.55,.46,w,STOFF);B(0,2.05,.56,1.8,1.6,.42,w,STOFF);for(const i of[-.58,0,.58])B(i,1.25,-.66,.5,.72,.4,heller(w,.8),STOFF);for(const s of[-1,1])B(s*.62,2.86,-.05,.36,.28,1.2,w,STOFF)}
    else if(e.boss&&!e.art){for(const s of[-1,1])B(s*.68,2.0,-.12,1.0,2.1,1.32,CO,STOFF);B(0,2.0,-.72,.26,1.5,.1,[.45,.04,.04]);B(0,2.75,-.7,.32,.26,.16,[.45,.04,.04])}else{B(0,1.9,-.68,.09,1.9,.06,heller(VE,.55));for(const s of[-1,1])B(s*.55,1.2,-.6,.6,.5,.12,heller(VE,.8),STOFF)}}
  B(0,2.98,.04,1.15,.5,1.0,heller(VE,.8),STOFF);
  }
  // Kopf: wer dich bemerkt oder dir begegnet, sieht dich an
  let kd=0,kn=0;if(!ko&&!knie){const dx=pl.x-e.x,dz=pl.z-e.z,d=Math.hypot(dx,dz);if(d<48||auf){let w=Math.atan2(-dx,-dz)-e.yaw;w=((w+9.42478+62.8318)%6.28319)-3.14159;kd=Math.abs(w)<1.9?clamp(w,-1.05,1.05):0;kn=clamp(Math.atan2(pl.eye-(e.y+6.6),d),-.5,.5)}else kd=Math.sin(t*.4+L.phase)*.35}
  const focus=1-Math.exp(-dt*9);
  e.kd=(e.kd||0)+(kd-(e.kd||0))*focus;
  if(menschlich)kn-=.095;
  e.nick=(e.nick||0)+(kn-(e.nick||0))*focus;
  if(detail&&menschlich){
    const blink=(t+L.phase)%(3.05+L.phase*.19),redet=aktiv?Math.max(0,Math.sin(phase*1.7)+.21):0;
    // Stimmung: Ruf bestimmt, wie freundlich man angesehen wird. Angst und Kampf ziehen die Brauen.
    const nah=Math.hypot(pl.x-e.x,pl.z-e.z)<48,furcht=e.flieht>0||e.burn>0||knie||e.ziv&&!e.freund&&e.alert>0,kampf=e.bro?e.zielT>0:(!e.ziv||e.freund)&&e.alert>0;
    const ls=ko?0:furcht?-.8:kampf?-.5:feind?-.12:nah||aktiv?clamp((e.bro?.4:.3)+(RUF.ehre-RUF.angst*.6)*.025,-.7,1)*(aktiv?1:.7):.05;
    const lz=ko?0:furcht?-1:kampf?1:nah?clamp(-ls*.8,0,.6):0,l=e.laune||(e.laune=new Float32Array(2)),lk=1-Math.exp(-dt*5);
    l[0]+=(ls-l[0])*lk;l[1]+=(lz-l[1])*lk;
    const m=e.mimik||(e.mimik=new Float32Array(4));
    m[0]=ko?1:Math.max(.2*Math.max(0,l[0]),1-Math.abs(blink-.088)/.087);
    if(mod==='steinbruch'||mod==='ramm')m[0]=0; // Brille und Helm liegen über den Augen
    m[1]=mod==='steinbruch'||mod==='ramm'?0:clamp((kd-e.kd)*.036+.005*Math.sin(Math.floor(phase*1.7)*7.),-.016,.016);
    m[2]=.009*Math.sin(phase)+.029*redet;
    m[3]=(ko?0:redet)*(.5+.32*Math.sin(t*23)+.17*Math.sin(t*37));
  }
  const kq=qmul(qy(e.kd),qx(e.nick+(aktiv?.045*Math.sin(phase*3):0))),hals=O(0,3.35,-.02),HK=(x,y,z,a,b,c,f,em,lq)=>{const p=qrot(kq,x,y,z);K(hals[0]+p[0],hals[1]+p[1]*.90,hals[2]+p[2]*.94,a,b*.90,c*.94,f,lq?qmul(kq,lq):kq,em)},H1=L.haut,Ha=L.haar;
  if(joint){joint(0,O(0,0,0),ne,1+atem*.08);joint(1,O(auf?.14:0,3.13,-.11),kq)}
  else{
  K(hals[0],hals[1]-.1,hals[2],.66,.8,.7,H1);HK(0,.83,-.03,1.12,1.36,1.22,H1);HK(0,.42,-.16,.84,.6,.92,H1);
  if(!fern){const zu=(t+L.phase)%3.7<.11?.018:.095;for(const s of[-1,1]){HK(s*.25,.93,-.588,.21,zu,.1,heller(WEISS,.68));HK(s*.25,.93,-.632,.11,zu*.95,.05,AUGE);HK(s*.26,1.07,-.60,.30,.07,.10,Ha,0,qz(s*(auf?.28:-.05)));HK(s*.58,.80,.02,.16,.32,.24,H1)}HK(0,.76,-.66,.19,.36,.24,heller(H1,.94));HK(0,.46,-.575,.36,.075,.1,heller(H1,.55));if(L.bart){HK(0,.36,-.30,.82,.46,.72,Ha);HK(0,.56,-.60,.46,.10,.12,Ha)}}
  const M=CO;if(L.hut!==2&&L.hut!==3)HK(0,1.10,.14,1.2,1.0,1.16,Ha);if(L.lang&&L.hut!==2)HK(0,.55,.44,1.05,1.3,.42,Ha);
  if(L.hut===0){HK(0,1.36,-.16,1.12,.42,.98,Ha)}else if(L.hut===1){HK(0,1.30,.02,1.28,.62,1.32,M,STOFF);HK(0,1.14,-.78,1.0,.12,.62,M,STOFF)}else if(L.hut===2){const c=PAL[HELM[e.art]||GELB];HK(0,1.28,.02,1.42,.86,1.5,c,-.4);HK(0,1.05,-.12,1.5,.14,1.86,c,-.4)}else if(L.hut===3){HK(0,1.42,.06,1.41,.84,1.48,L.gurt,-.15);
    if(wache&&!fern){
      HK(0,1.14,-.07,1.45,.12,1.63,SCHUH);
      HK(0,1.35,-.67,.59,.22,.11,LAUF,-.4);
      for(const s of [-1,1])HK(s*.61,.84,.03,.24,.52,.52,CO);
      HK(0,.39,-.44,.91,.48,.54,heller(CO,1.25),STOFF);
    }HK(0,1.22,-.62,1.3,.3,.3,heller(L.gurt,.8),-.15);if(!fern)for(const s of[-1,1])HK(s*.6,.6,-.1,.12,.8,.2,SCHUH)}else{HK(0,1.40,.05,1.3,.8,1.3,M,STOFF);HK(0,1.22,.02,1.34,.28,1.34,heller(M,.8),STOFF)}
  }
  // Arme: Hand ans Ziel, Ellbogen dazwischen
  const HF=wache||e.bro||L.handschuh?SCHUH:H1,arm=(s,h,po)=>{const a=O(s*1.24,2.62,0),d=[h[0]-a[0],h[1]-a[1],h[2]-a[2]],l=Math.min(2.95,Math.hypot(...d)),k=Math.sqrt(Math.max(.02,2.28-l*l/4)),pl_=Math.hypot(...po),e0=[0,1,2].map(i=>a[i]+d[i]*.5+po[i]/pl_*k);
    if(joint){
      const segment=(i,u,v)=>{const d=u.map((x,k)=>x-v[k]);joint(i,u,qAuf(...d),Math.hypot(...d)/1.45)};
      segment(s<0?2:7,a,e0);segment(s<0?3:8,e0,h);return
    }
    K(a[0]-s*.08,a[1]+.02,a[2],.78,.78,.84,VE,null,STOFF);S(a,e0,.62,.65,VE,STOFF);S(e0,h,.49,.53,VE,STOFF);
    if(!fern){
      const along=(u,v,k)=>u.map((x,i)=>x+(v[i]-x)*k);
      S(along(e0,h,.74),along(e0,h,.91),.54,.56,heller(VE,.56),STOFF);
      if(wache)S(along(a,e0,.39),along(a,e0,.53),.67,.70,[.55,.24,.055],STOFF);
    }K(h[0],h[1],h[2],.44,.56,.50,HF)};
  if(knie){arm(-1,[-1.25,hue+4.6,-.5],[-1,0,.2]);arm(1,[1.25,hue+4.6,-.5],[1,0,.2])}
  else if(e.ziv&&!e.freund||ko||e.bro&&!auf){for(const s of[-1,1]){const w=ko?0:Math.cos(ph+(s>0?0:Math.PI))*.93*gk;
    const hand=(e.geste??0);
    if(s===-1)e.geste=hand+((aktiv?.58+.42*Math.sin(phase*1.8):0)-hand)*focus;
    const geste=s>0?hand:0;
    arm(s,O(s*(1.24+.07*Math.sin(phase)),.16+Math.abs(w)*.26+.055*s+geste*1.07,-.29+w+.06*s-geste*1.42),[s*.35,0,1])}}
  else{// Gewehr im Anschlag oder schräg vor dem Körper
    const sch=detail&&mod==='schild',G0=(e.sw=(e.sw||0)+((e.taumel>0?1:0)-(e.sw||0))*focus);
    const gp=sch?O(1.62,auf?3.0:2.1,auf?-1.35:-1.0):mod==='koenigin'&&detail?O(auf?.5:.2,auf?3.15:1.35,auf?-1.7:-1.5):auf?O(detail?.42:.56,detail?3.11:2.72,-1.55):O(.12,1.55+Math.sin(ph*2)*.05*gk,-1.05),gq=auf?qx(kn):sch?qx(-.5):qmul(qy(.85),qx(-.38)),G=(x,y,z,a,b,c,f,em)=>{const p=qrot(gq,x,y,z);K(gp[0]+p[0],gp[1]+p[1],gp[2]+p[2],a/bo,b,c,f,gq,em)},gr=(x,y,z)=>{const p=qrot(gq,x,y,z);return[gp[0]+p[0],gp[1]+p[1],gp[2]+p[2]]};
    if(detail&&mod==='ramm'){
      // Beide Hände an den Bügeln der Ramme
      e.rammeP=riTeil(e.rammeP,'ramme',T(...O(0,0,0)),qmul(q,ne),g);
      for(const s of[-1,1])arm(s,O(s*.42/bo,1.72,-1.62),[s,-.6,.4])
    }else{
      if(detail)e.gewehrP=riTeil(e.gewehrP,'gewehr',T(...gp),qmul(q,gq),g);
      else{gewehr=true;G(0,0,0,.26,.42,1.5,LAUF,-.6);G(0,.06,-1.5,.14,.14,1.9,LAUF,-.6);G(0,-.05,-1.0,.27,.27,.95,HOLZG,-.2);G(0,-.12,1.15,.24,.46,1.15,HOLZG,-.2);if(!fern){G(0,-.45,-.2,.17,.75,.32,LAUF,-.5);G(0,-.36,.52,.17,.55,.26,HOLZG);G(0,.30,.1,.16,.16,.6,LAUF,-.6);G(0,.2,-2.35,.06,.22,.08,LAUF)};gewehr=false}
      arm(1,gr(.05,-.34,.52),[.8,-1,.35]);
      if(sch){
        // Der Schild sitzt am linken Arm und schwingt beim Taumeln zur Seite
        const w=G0,sq=qy(1.1*w),sp=[(-.28-1.6*w)/bo,4.45-.7*w,-1.75+1.2*w],h=qrot(sq,0,.1,.25);
        e.schildP=riTeil(e.schildP,'tafel',T(...sp),qmul(q,sq),g);arm(-1,[sp[0]+h[0]/bo,sp[1]+h[1],sp[2]+h[2]],[-.8,-.5,.3])
      }else arm(-1,gr(-.05,-.14,-1.05),[-.6,-1,.1])}}
  if(e.art&&!joint)artBild(e,(x,y,z,a,b,c,f,lq)=>{if(y>7&&HELM[e.art])return;if(y>6.5)y+=.65;const p=qrot(q,x,y,z);cube(e.x+p[0],oy+p[1]-(knie?1.7:0),e.z+p[2],a,b,c,lq?qmul(q,lq):q,f)})}
/* Stoffpuppen: dieselben Teile, aber von der Physik geführt */
function puppe(o,i,p,q){const fy=i===1?1:o.s[1]/(i?i<6?1.4:1.5:2.8),L=o.rag.look||(o.rag.look=aussehen({k:o.rag.k,sd0:Math.random()})),K=(x,y,z,a,b,c,f,em)=>{const r=qrot(q,x,y*fy,z);kugel(p[0]+r[0],p[1]+r[1],p[2]+r[2],a,b*fy,c,q,f,em)};
  if(i===0){K(0,-1.25,0,1.95,1,1.18,o.rag.parts[6].c,STOFF);K(0,-.3,0,1.9,1.4,1.12,o.c,STOFF);K(0,.7,0,2.25,1.75,1.34,o.c,STOFF);if(L.tasche){K(0,.6,-.52,1.75,1.55,.46,L.gurt,STOFF);K(0,.6,.56,1.8,1.6,.42,L.gurt,STOFF)}}
  else if(i===1){K(0,0,0,1.12,1.36,1.22,L.haut);K(0,-.5,-.1,.8,.6,.9,L.haut);K(0,.25,.16,1.22,1.05,1.18,L.haar);for(const s of[-1,1])K(s*.25,.08,-.6,.24,.05,.08,AUGE);K(0,-.08,-.66,.19,.34,.22,L.haut);if(L.hut===3)K(0,.32,.06,1.44,1.1,1.48,L.gurt,-.15);else if(L.hut===2)K(0,.44,.02,1.42,.86,1.5,PAL[GELB],-.4)}
  else if(i<4)K(0,0,0,.72,1.65,.76,o.c,STOFF);else if(i<6){K(0,.1,0,.56,1.5,.6,o.rag.parts[0].c,STOFF);K(0,-.72,0,.46,.56,.5,L.handschuh?SCHUH:L.haut)}
  else if(i<8)K(0,.05,0,.98,1.85,1.08,o.c,STOFF);else{K(0,.1,0,.78,1.65,.86,o.c,STOFF);K(0,-.62,-.22,.74,.56,1.42,SCHUH);K(0,-.3,0,.84,.5,.92,SCHUH)}}
/* Wer beim Bauen in einer Wand landet, wird auf den nächsten freien Platz gestellt */
function freiStellen(fern){for(const e of foes){if(e.hp<=0||fern&&Math.hypot(e.x-pl.x,e.z-pl.z)<60||!hitBox(e.x,e.y+.05,e.z,.9,7))continue;let ok=false;for(let r=1;r<18&&!ok;r+=1.5)for(let a=0;a<12&&!ok;a++)for(const h of[0,1,2,4,-1]){const x=e.x+Math.cos(a*.5236)*r,z=e.z+Math.sin(a*.5236)*r,y=Math.floor(e.y)+h+.02;if(!hitBox(x,y,z,1.2,7.2)&&hitBox(x,y-1.1,z,.6,1)){e.x=x;e.z=z;e.y=y;ok=true;break}}}}
