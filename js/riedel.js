'use strict';
// Je zwölf starre Teilmodelle pro Wache. Gelenke kommen aus figur(), kein zweiter Animationszustand.
const RI={poses:[],on:true};
function riInit(){
  if(typeof RIEDEL_MESH==='undefined')return;
  const vs=FSH+CUBE+`
  layout(location=0)in vec3 v;layout(location=1)in vec3 n;layout(location=2)in float j;
  layout(location=3)in vec4 color;
  uniform mat4 uVP;uniform vec4 uJoint[12],uQuat[12];uniform float uScale;
  uniform vec4 uForm,uAusdruck;uniform vec4 uMimik;uniform vec2 uLaune;uniform float uBreit,uRuest;
  out vec3 vP,vN,vL;flat out vec4 vC;
  vec3 ort(int i,vec3 p){return uJoint[i].xyz+rot(uQuat[i],p*vec3(uScale,uJoint[i].w,uScale));}
  vec3 dreh(int i,vec3 m){return rot(uQuat[i],m*vec3(1.,uScale/uJoint[i].w,1.));}
  void main(){int i=int(j);
    vec3 pos=v;
    // Rüstungsplatten der Stahlkönigin fallen nacheinander weg
    float teil=floor(color.a*255.+.5);
    if(teil>13.5&&teil<16.5&&uRuest<16.5-teil){gl_Position=vec4(2.,2.,2.,1.);vP=vN=vL=vec3(0);vC=color;return;}
    if(i==1){
      // Weiche Verformung: jeder Punkt bewegt sich nach seinem Abstand zu Lid, Mundwinkel, Wange und Kiefer.
      float tag=floor(color.a*255.+.5),u=abs(v.x),sx=sign(v.x),vorn=1.-smoothstep(-.32,-.12,v.z);
      bool auge=u>.05&&u<.30&&v.y>.70&&v.y<.80&&v.z<-.25;
      float lx=(u-.175)/.113;
      if(auge&&(tag==4.||tag==5.||tag==12.||tag==0.)){
        pos.y=mix(pos.y,.746-.016*max(0.,1.-lx*lx),uMimik.x);
        if(tag!=12.)pos.z+=.072*uMimik.x*uMimik.x;
        if(tag==5.||tag==0.)pos.x+=uMimik.y;
      }
      if(auge&&tag==10.)pos.y-=.02*uMimik.x;
      if(tag==6.)pos.y+=uMimik.z*(1.-u)-uLaune.y*.036*exp(-u*u/.018);
      vec2 lip=vec2((u-.15)/.075,(v.y-.345)/.085);float mw=exp(-dot(lip,lip))*vorn;
      vec2 cheek=vec2((u-.235)/.10,(v.y-.53)/.11);float wa=exp(-dot(cheek,cheek))*vorn;
      pos.y+=uLaune.x*(.034*mw+.016*wa);
      pos.x+=sx*uLaune.x*.017*mw;
      pos.z-=max(uLaune.x,0.)*.02*wa;
      float mitte=max(0.,1.-pow(u/.152,2.));
      if(tag==11.)pos.y=.34+(v.y-.34)*(1.+uMimik.w*2.4*mitte)-.013*uMimik.w*mitte+(pos.y-v.y);
      else if(tag==7.)pos.y+=uMimik.w*mitte*(v.y<.341?-.038:.007);
      else pos.y-=.036*uMimik.w*vorn*(1.-smoothstep(.24,.335,v.y));
    }
    if(i==1&&uForm.w>0.){
      float a=abs(v.x),front=1.-smoothstep(-.32,-.1,v.z);
      float jaw=1.-smoothstep(.2,.62,v.y),cheek=1.-smoothstep(.0,.24,abs(v.y-.56));
      float nose=(1.-smoothstep(.015,.13,a))*(1.-smoothstep(.0,.22,abs(v.y-.534)))*front;
      float lips=(1.-smoothstep(.115,.21,a))*(1.-smoothstep(.04,.125,abs(v.y-.34)))*front;
      pos.x*=1.+jaw*uForm.x+cheek*uForm.y-.19*uAusdruck.z*lips;
      pos.z-=nose*uForm.z+.027*lips*uAusdruck.z+.014*jaw*uMimik.w;
      pos.y=.75+(pos.y-.75)*uForm.w;
      if(teil==6.)pos.y+=sign(v.x)*uAusdruck.w;
      if(teil==5.||teil==0.)pos.y+=uAusdruck.y*(1.-uMimik.x);
    }
    vL=v;vP=ort(i,pos);vN=dreh(i,n);vC=color;
    // Weiche Gelenke: beide Segmente treffen sich am Ellbogen, Knie, an Schulter und Hüfte auf halbem Weg.
    if(i>1){
      int k=(i-2)%5,o=-1;float s=i<7?-1.:1.,w=0.;vec3 ab=vec3(0);
      if(k==0){
        if(pos.y>-.5){o=0;ab=vec3(s*1.24*uBreit,2.62,0);w=smoothstep(-.45,.25,pos.y);}
        else{o=i+1;ab=vec3(0,1.45,0);w=1.-smoothstep(-1.62,-1.02,pos.y);}
      }else if(k==1){o=i-1;ab=vec3(0,-1.45,0);w=smoothstep(-.43,.17,pos.y);}
      else if(k==2){
        if(pos.y>-.6){o=0;ab=vec3(s*.45*uBreit,-.1,0);w=smoothstep(-.5,.2,pos.y);}
        else{o=i+1;ab=vec3(0,1.72,0);w=1.-smoothstep(-1.97,-1.25,pos.y);}
      }else if(k==3){o=i-1;ab=vec3(0,-1.72,0);w=smoothstep(-.47,.25,pos.y);}
      if(o>=0&&w>0.){w*=.5;vP=mix(vP,ort(o,pos+ab),w);vN=mix(vN,dreh(o,n),w);}
    }
    gl_Position=uVP*vec4(vP,1.);}`;
  const fs=FSH+LIGHT+MATG+`
  uniform vec4 uHaar,uIris;uniform float uDye;uniform vec3 uJacket;in vec3 vP,vN,vL;flat in vec4 vC;out vec4 o;
  float stoffKorn(vec3 p){
    vec3 a=fract(p*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
  }
  void main(){
    vec3 n=normalize(vN),localN;vec4 t=ober(11.,vL,vec3(0,0,1),.6,localN);
    float typ=floor(vC.a*255.+.5);
    vec3 c=vC.rgb*(typ<.5?mix(.69,1.29,t.r):1.);
    if(typ==8.){c=uJacket;typ=0.;}
    if(typ==3.||typ==10.)c*=mix(vec3(.71,.59,.51),vec3(1.11,1.08,1.04),uDye);
    if(typ==3.&&vL.z<-.19){
      vec2 uv=vec2(abs(vL.x),vL.y);
      vec2 socket=(uv-vec2(.175,.755))/vec2(.152,.091);
      vec2 rouge=(uv-vec2(.244,.556))/vec2(.14,.11);
      c*=1.-.31*exp(-dot(socket,socket));
      c*=1.+vec3(.048,-.109,-.081)*exp(-dot(rouge,rouge));
      c*=.98+.045*stoffKorn(floor(vL*125.));
    }
    if(uHaar.w>0.){
      if(typ==5.)c=mix(c,uIris.rgb,.82);
      if(typ==9.||typ==6.){
        float grau=smoothstep(.22,.46,abs(vL.x))*smoothstep(.53,1.,uHaar.w);
        c=mix(uHaar.rgb,vec3(.39,.35,.32),grau*.62);
      }
      if(typ==3.&&vL.z<-.21){
        vec2 st=vec2(abs(vL.x),vL.y);
        float nah=1.-smoothstep(.009,.035,length(fwidth(vL)));
        float lid=length((st-vec2(.19,.674))/vec2(.134,.035));
        c*=1.-.28*uHaar.w*exp(-lid*lid);
        float falte=abs(st.x-.14-(.46-st.y)*.32);
        c*=1.-.26*uHaar.w*(1.-smoothstep(.002,.016,falte))*(1.-smoothstep(.02,.13,abs(st.y-.39)));
        if(uIris.w>1.5){
          float f=stoffKorn(floor(vL*94.));
          c*=1.-.32*nah*smoothstep(.928,.98,f)*(1.-smoothstep(.035,.124,abs(vL.y-.59)));
        }else if(uIris.w>.5){
          float spur=abs(vL.x-.248-(vL.y-.57)*.33);
          c=mix(c,c*vec3(1.13,.77,.71),nah*(1.-smoothstep(.001,.009,spur))*(1.-smoothstep(.06,.125,abs(vL.y-.57))));
        }
      }
    }
    if(typ==9.){
      float strand=sin((vL.x+sin(5.*vL.y)*.035+sin(vL.z*9.+vL.x*13.)*.021+vL.z*.32)*171.);
      c*=(.6+.82*uDye)*(.98+.055*strand+.12*(stoffKorn(floor(vL*83.))-.5));
    }
    if(typ<.5&&c.g>c.r&&c.g>c.b)c*=mix(vec3(.76,.88,1.15),vec3(1.37,1.13,.91),uDye);
    if(typ<.5){
      // Korn und kleine Falten bleiben beim Laufen in lokalen Koordinaten.
      float fade=1.-smoothstep(.012,.065,length(fwidth(vL)));
      float fleck=stoffKorn(floor(vL*34.));
      float falte=sin(21.*vL.y+3.*sin(vL.x*6.+vL.z*4.));
      c*=1.+fade*(.22*(fleck-.5)+.055*falte);
    }
    float edge=pow(1.-clamp(dot(n,normalize(uCam-vP)),0.,1.),3.);
    if(typ==2.)c+=vec3(.14,.22,.29)*edge;
    if(typ==13.){o=vec4(shade(c,n,vP,.97,1.5),1.);return;}
    if(typ>13.5&&typ<16.5)c*=.86+.2*stoffKorn(floor(vL*19.));
    o=vec4(shade(c,n,vP,.97,typ>13.5&&typ<16.5?-.34:typ==17.?-.2:typ==2.?-.82:typ==1.?-.34:typ==5.?-.18:-.018),1.);
  }`;
  RI.p=prog(vs,fs);RI.z=prog(vs,FS_Z);
  RI.m={westschott:WESTSCHOTT_MESH,pfleger:PFLEGER_MESH,stuhl07:STUHL07_MESH,...nhModelle(),riedel:RIEDEL_MESH,bruder:BRUDER_MESH,jule:JULE_MESH,arbeiter:ARBEITER_MESH,meister:MEISTER_MESH,wirtin:WIRTIN_MESH,
    steinbruch:STEINBRUCH_MESH,
    turm:TURM_MESH,
    stadt:STADT_MESH,
    werk:WERK_MESH,
    flug:FLUG_MESH,
    bahn:BAHN_MESH,
    stahl:STAHL_MESH,
    hafen:HAFEN_MESH,
    krahl:KRAHL_MESH,
    koenigin:KOENIGIN_MESH,
    fahrplan:FAHRPLAN_MESH,
    stimme:STIMME_MESH,
    ramm:RAMM_MESH,
    schild:SCHILD_MESH,
    loesch:LOESCH_MESH,
    mech:MECH_MESH,erster:ERSTER_MESH,nacht:NACHT_MESH,drohne:DROHNE_MESH,
    gewehr:GEWEHR_MESH,tastenfeld:TASTENFELD_MESH,steuerung:STEUERUNG_MESH,schott:SCHOTT_MESH,sprechstelle:SPRECHSTELLE_MESH,elauge:ELAUGE_MESH,elhalter:ELHALTER_MESH,druckstelle:DRUCKSTELLE_MESH,druckstellek:DRUCKSTELLEK_MESH,kuehlrohre:KUEHLROHRE_MESH,lichtkasten:LICHTKASTEN_MESH,lichtkastenk:LICHTKASTENK_MESH,hydraulik:HYDRAULIK_MESH,hydraulikk:HYDRAULIKK_MESH,elaugek:ELAUGEK_MESH,lasttafel:LASTTAFEL_MESH,sicherkasten:SICHERKASTEN_MESH,patrone:PATRONE_MESH,pumpe:PUMPE_MESH,trennschalter:TRENNSCHALTER_MESH,kapsel:KAPSEL_MESH,mine:MINE_MESH,kapseltuer:KAPSELTUER_MESH,kapselkaputt:KAPSELKAPUTT_MESH,titanrahmen:TITANRAHMEN_MESH,titantuer:TITANTUER_MESH,titanrad:TITANRAD_MESH,aggregat:AGGREGAT_MESH,schwungrad:SCHWUNGRAD_MESH,terminal:TERMINAL_MESH,schaltschrank:SCHALTSCHRANK_MESH,spind:SPIND_MESH,kiste:KISTE_MESH,tank:TANK_MESH,wartungstor:WARTUNGSTOR_MESH,sable:SABLE_MESH,platte:PLATTE_MESH,luke:LUKE_MESH,lukenklappe:LUKENKLAPPE_MESH,funkenpfosten:FUNKENPFOSTEN_MESH,kuehlventil:KUEHLVENTIL_MESH,ventilrad:VENTILRAD_MESH,dienstpistole:DIENSTPISTOLE_MESH,taschenlampe:TASCHENLAMPE_MESH,schutzhebel:SCHUTZHEBEL_MESH,wache:WACHE_MESH,drehstuhl:DREHSTUHL_MESH,waffengitter:WAFFENGITTER_MESH,aktenschrank:AKTENSCHRANK_MESH,hackgeraet:HACKGERAET_MESH,rakete:RAKETE_MESH,
    tafel:TAFEL_MESH,
    ramme:RAMME_MESH};
}
// Alle Modelle nebeneinander entpacken, wird beim Start abgewartet
async function riLaden(){
  if(!RI.m)return;const e=Object.entries(RI.m),a=await Promise.all(e.map(([,d])=>riEntpack(d)));
  e.forEach(([n,d],i)=>{RI.m[n]=riPack(d,a[i]);d.z=''});
  RI.vao=RI.m.riedel;RI.bro=RI.m.bruder;RI.jule=RI.m.jule;await Promise.all([autoLaden(),hautLaden(),wbLaden()]);
}
// Gegenstück zu blender/packen.py: liefert wieder 20 Byte je Punkt und danach die Indizes
async function riEntpack(m){
  const roh=atob(m.z),c=new Uint8Array(roh.length);for(let i=0;i<c.length;i++)c[i]=roh.charCodeAt(i);
  const u=new Uint8Array(await new Response(new Blob([c]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()),n=m.vertices,k=m.count;
  const a=new Uint8Array(n*20+k*2),v=new DataView(a.buffer);let o=0;
  for(let x=0;x<3;x++,o+=n*2)for(let i=0,p=0;i<n;i++){const d=u[o+i]|u[o+n+i]<<8;p=(p+((d>>>1)^-(d&1)))<<16>>16;v.setFloat32(i*20+x*4,p*m.s,true)}
  for(let x=0;x<3;x++,o+=n)for(let i=0,p=0;i<n;i++)a[i*20+12+x]=p=p+u[o+i]&255;
  for(let i=0;i<n;i++)a.set(m.pal[u[o+i]],i*20+15);o+=n;
  for(let i=0,top=0;i<k;i++){const d=u[o+i]|u[o+k+i]<<8;v.setUint16(n*20+i*2,top-d,true);if(!d)top++}
  return a
}
function riPack(mesh,a){
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,a.subarray(0,mesh.vertices*20),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,a.subarray(mesh.vertices*20),gl.STATIC_DRAW);
  [[3,gl.FLOAT,false,0],[3,gl.BYTE,true,12],[1,gl.UNSIGNED_BYTE,false,15],[4,gl.UNSIGNED_BYTE,true,16]].forEach(([size,type,norm,offset],i)=>{
    gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,type,norm,20,offset)
  });gl.bindVertexArray(null);return {vao,count:mesh.count};
}
const RI_ORT={saw:'riedel',quarry:'steinbruch',tower:'turm',city:'stadt',bunker:'stadt',werk:'werk',flug:'flug',bahn:'bahn',stahl:'stahl',hafen:'hafen',costa:'hafen',nacht:'nacht'},RI_ART={koenigin:'koenigin',fahrplan:'fahrplan',stimme:'stimme',ramm:'ramm',schild:'schild','lösch':'loesch',mech:'mech',doppel:'krahl'};
// Name des Modells. Bleibt je Figur fest, auch wenn sie später aufgibt oder die Seite wechselt.
function riModell(e){
  if(e.modell!==undefined)return e.modell;
  let m;
  if(e.bro)m='bruder';
  else if(e.wache)m=({archiv:'turm',nord:'bahn',kern:'werk',villa:'stadt',insel:'nacht',deck:'hafen'})[e.wache];
  else if(e.k==='ziv')m=['jule','jette','mara','b1'].includes(e.id)?'jule':['sch0','voss','w_ilse','kap_ilse','schalterin','mechaniker','b3','b5'].includes(e.id)?'wirtin':['b0','hinnerk','kant','thees'].includes(e.id)?'meister':'arbeiter';
  else m=RI_ART[e.art]||(e.vor?'turm':e.boss?'krahl':RI_ORT[e.k]||null);
  return e.modell=m
}
const riRuest=e=>e.art!=='koenigin'?3:e.hp>800?3:e.hp>500?2:e.hp>260?1:0;
// Einzelteil wie Gewehr, Schild oder Ramme an Ort und Drehung zeichnen
function riTeil(alt,mesh,p,q,g){
  const a=alt||{p:new Float32Array(48),q:new Float32Array(48),face:[0,0,0,0],laune:[0,0],jacket:[.1,.1,.1],dye:.5,breit:1,ruest:3};
  a.mesh=RI.m[mesh];a.name=mesh;a.g=g;a.p.set(p,0);a.p[3]=g;a.q.set(q,0);a.zeit=performance.now()*.001;RI.poses.push(a);return a
}
/* Was Tote fallen lassen: eigene kleine Fallrechnung, stört weder Schüsse noch Trümmer */
const FALLT=[];let fallZ=0;
function faelltHin(e){
  const jetzt=performance.now()*.001;
  for(const k of['gewehrP','schildP','rammeP']){const a=e[k];if(!a||jetzt-a.zeit>.3)continue;e[k]=null;
    if(FALLT.length>17)FALLT.shift();
    const m0=k==='rammeP'?qrot(a.q,0,1.45*a.g,-2.4*a.g):[0,0,0];
    FALLT.push({a,p:[a.p[0]+m0[0],a.p[1]+m0[1],a.p[2]+m0[2]],q:[a.q[0],a.q[1],a.q[2],a.q[3]],v:[(e.vx||0)*.5+(R()-.5)*9,7+R()*5,(e.vz||0)*.5+(R()-.5)*9],yaw:e.yaw+(R()-.5)*1.6,t:0,s:R()<.5?-1:1})}
}
function fallBild(){
  const t=performance.now()*.001,dt=running?clamp(t-fallZ,0,.05):0;fallZ=t;
  for(let i=FALLT.length-1;i>=0;i--){
    const o=FALLT[i],m=o.a.name,dick=m==='gewehr'?.16:m==='tafel'?.22:.6;o.t+=dt;if(o.t>120||o.p[1]<-9){FALLT.splice(i,1);continue}
    const boden=()=>firm(Math.floor(o.p[0]),Math.floor(o.p[1]-dick-.06),Math.floor(o.p[2]));
    if(!o.ruht||!boden()){
      o.ruht=false;o.v[1]-=60*dt;
      const x=o.p[0]+o.v[0]*dt,z=o.p[2]+o.v[2]*dt;if(firm(Math.floor(x),Math.floor(o.p[1]+.2),Math.floor(z))){o.v[0]*=-.3;o.v[2]*=-.3}else{o.p[0]=x;o.p[2]=z}
      o.p[1]+=Math.max(-.9,o.v[1]*dt);
      if(o.v[1]<0&&boden()){
        o.p[1]=Math.floor(o.p[1]-dick-.06)+1+dick;
        if(o.v[1]<-14){if(Math.hypot(o.p[0]-pl.x,o.p[2]-pl.z)<90)ton('schlag_metall',o.p[0],o.p[1],o.p[2],{v:.35,r:m==='gewehr'?1.5:.8});o.v[1]*=-.22;o.v[0]*=.45;o.v[2]*=.45}else{o.v=[0,0,0];o.ruht=true}
      }
    }
    // Dreht sich beim Fallen in die liegende Lage
    const ziel=m==='gewehr'?qmul(qy(o.yaw),qz(o.s*1.5708)):m==='tafel'?qmul(qy(o.yaw),qx(-1.5708)):qy(o.yaw),k=1-Math.exp(-dt*(o.ruht?16:5));
    let d=0;for(let j=0;j<4;j++)d+=o.q[j]*ziel[j];const s=d<0?-1:1;o.q=o.q.map((v,j)=>v+(ziel[j]*s-v)*k);const l=Math.hypot(...o.q)||1;o.q=o.q.map(v=>v/l);
    if(Math.hypot(o.p[0]-cx0,o.p[2]-cz0)<170){
      // Die Ramme hat ihren Nullpunkt an der Hüfte
      const v=m==='ramme'?qrot(o.q,0,-1.45*o.a.g,2.4*o.a.g):[0,0,0];riTeil(o.a,m,[o.p[0]+v[0],o.p[1]+v[1],o.p[2]+v[2]],o.q,o.a.g)
    }
  }
}
function riPose(e,T,q,g){
  const pose=e.riPose||(e.riPose={p:new Float32Array(48),q:new Float32Array(48)});
  pose.profil=riModell(e)==='riedel'?null:portrProfil(e);
  pose.g=g;pose.dye=pose.profil?.dye??e.sd0??.5;pose.mesh=RI.m[riModell(e)];pose.breit=(e.look?.breit||1)*.89;pose.ruest=riRuest(e);
  pose.jacket=e.bro?[.059,.12,.166]:(e.ves||[.14,.2,.17]).map(c=>.028+c*.46);
  pose.face=e.mimik||[0,0,0,0];pose.laune=e.laune||[0,0];RI.poses.push(pose);
  return (i,a,r,h=1)=>{
    pose.p.set(T(...a),4*i);pose.p[4*i+3]=h*g;pose.q.set(qmul(q,r),4*i)
  }
}
// Figuren außerhalb des Bildes brauchen nur ihren Schatten
function riSicht(p){
  for(let i=0;i<24;i+=4)if(planes[i]*p[0]+planes[i+1]*p[1]+planes[i+2]*p[2]+planes[i+3]<-9*Math.hypot(planes[i],planes[i+1],planes[i+2]))return false;
  return true
}
/* Tote und Bewusstlose: dasselbe Modell, von der Physik geführt */
function leicheVon(e){
  if(!RI.vao||!riModell(e))return null;faelltHin(e);
  const L=e.look||aussehen(e),r=e.riPose;
  const g={g:L.gr,breit:L.breit*.89,ruest:riRuest(e),mesh:RI.m[riModell(e)],dye:e.bro?.52:e.sd0??.5,jacket:e.bro?[.059,.12,.166]:(e.ves||[.14,.2,.17]).map(c=>.028+c*.46),
    face:[.82,0,0,.35],laune:[-.25,0],p:new Float32Array(48),q:new Float32Array(48)};
  // Letzte Haltung merken, damit der Sturz aus ihr heraus beginnt
  if(r&&!e.fernB&&performance.now()*.001-(e.bildT||-9)<.3)g.start={p:r.p.slice(),q:r.q.slice()};
  return g
}
function leiche(g,P){
  const r=g.ri;if(!r||!RI.on||!RI.vao)return false;
  const T=P[0].p;r.fern=Math.hypot(T[0]-cx0,T[2]-cz0)>(r.fern?142:150);if(r.fern)return false;
  const at=(i,x,y,z)=>{const v=qrot(P[i].q,x,y,z),p=P[i].p;return[p[0]+v[0],p[1]+v[1],p[2]+v[2]]};
  const setz=(i,a,q,h)=>{r.p.set(a,4*i);r.p[4*i+3]=h;r.q.set(q,4*i)};
  // Segment von a nach b, Drehung um die eigene Achse kommt vom Körper
  const teil=(i,a,b,q,l)=>{
    const d=a.map((x,k)=>x-b[k]),n=Math.hypot(...d)||1,u=qrot(q,0,1,0),v=d.map(x=>x/n);
    const w=1+u[0]*v[0]+u[1]*v[1]+u[2]*v[2],k=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0],w],m=Math.hypot(...k);
    setz(i,a,w>.01?qmul(k.map(x=>x/m),q):q,n/l)
  };
  setz(0,at(0,0,-1.37,0),P[0].q,r.g);
  // Der Hals gibt höchstens gut 50 Grad nach, sonst sähe man in den Kragen
  let hq=qmul([-P[0].q[0],-P[0].q[1],-P[0].q[2],P[0].q[3]],P[1].q);if(hq[3]<0)hq=hq.map(x=>-x);
  const hw=2*Math.acos(Math.min(1,hq[3]));if(hw>.95){const k=Math.sin(.475)/Math.sin(hw/2);hq=[hq[0]*k,hq[1]*k,hq[2]*k,Math.cos(.475)]}
  setz(1,at(0,0,1.73,-.08),qmul(P[0].q,hq),r.g);
  for(const s of[-1,1]){
    const o=s<0?2:3,j=s<0?2:7,ell=at(o+2,0,.88,0),knie=at(o+6,0,.98,0),kn=at(o+6,0,-.64,0);
    teil(j,at(0,s*1.24*r.breit,1.25,0),ell,P[o].q,1.45);teil(j+1,ell,at(o+2,0,-.57,0),P[o+2].q,1.45);
    teil(j+2,at(0,s*.45*r.breit,-1.47,0),knie,P[o+4].q,1.72);teil(j+3,knie,kn,P[o+6].q,1.62);
    setz(j+4,kn,P[o+6].q,r.g)
  }
  if(r.start){
    r.t0=r.t0||T.slice();const x=clamp(g.age/.28,0,1),w=x*x*(3-2*x),A=r.start;
    if(x>=1)r.start=null;
    else for(let i=0;i<12;i++){
      for(let k=0;k<3;k++){const c=4*i+k,p=A.p[c]+T[k]-r.t0[k];r.p[c]=p+(r.p[c]-p)*w}
      r.p[4*i+3]=A.p[4*i+3]+(r.p[4*i+3]-A.p[4*i+3])*w;
      let dot=0;for(let k=0;k<4;k++)dot+=A.q[4*i+k]*r.q[4*i+k];
      const s=dot<0?-1:1,q=[0,1,2,3].map(k=>A.q[4*i+k]*s*(1-w)+r.q[4*i+k]*w),m=Math.hypot(...q)||1;
      for(let k=0;k<4;k++)r.q[4*i+k]=q[k]/m
    }
  }
  RI.poses.push(r);return true
}
const RI_NULL=new Float32Array(4);
function riDraw(z){
  if(!RI.poses.length)return;
  const p=z?RI.z:RI.p;
  gl.useProgram(p.p);if(z)gl.uniformMatrix4fv(p.u.uVP,false,LVP);else common(p);

  for(const a of RI.poses){
    if(z?a.ohne:!riSicht(a.p))continue;
    gl.bindVertexArray(a.mesh.vao);gl.uniform4fv(p.u.uMimik,a.face);gl.uniform2fv(p.u.uLaune,a.laune);gl.uniform1f(p.u.uBreit,a.breit);gl.uniform1f(p.u.uRuest,a.ruest);
    gl.uniform4fv(p.u.uForm,a.profil?.form||RI_NULL);
    gl.uniform4fv(p.u.uAusdruck,a.ausdruck||RI_NULL);
    if(!z){
      gl.uniform4fv(p.u.uHaar,a.profil?.haar||RI_NULL);
      gl.uniform4fv(p.u.uIris,a.profil?.iris||RI_NULL);
      gl.uniform3fv(p.u.uJacket,a.jacket)
    }
    gl.uniform4fv(p.u.uJoint,a.p);gl.uniform4fv(p.u.uQuat,a.q);gl.uniform1f(p.u.uScale,a.g);if(!z)gl.uniform1f(p.u.uDye,a.dye);
    gl.drawElements(gl.TRIANGLES,a.mesh.count,gl.UNSIGNED_SHORT,0)
  }
}
