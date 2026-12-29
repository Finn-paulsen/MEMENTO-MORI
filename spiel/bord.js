'use strict';
// Anzeigen sitzen auf der zerstörbaren Instrumententafel. Der Flugzeugumzug
// übernimmt Position, Ausrichtung und Voxelanker wie bei den Schaltern.
function bordInit(x,y,z){
  for(const d of [-4.1,0,4.1]){
    tafel(x+d,y+20.85,z+13.19,'s',d?3.84:3.26,1.66,d?bordFlug:bordMotor,
      {bord:true,px:108,neu:100,weit:26,e:.68});
  }
  tafel(x,y+26.8,z+27.82,'s',4.2,1.45,bordKabine,
    {bord:true,px:70,neu:420,weit:55,e:.5});
}
function bordGrafik(c,w,h){
  c.scale(w/400,h/180);
  function box(x,y,a,b,f){c.fillStyle=f;c.fillRect(x,y,a,b)}
  function txt(t,x,y,size,f='#edf5ff'){
    c.fillStyle=f;c.textAlign='center';c.textBaseline='middle';
    c.font='bold '+size+'px Consolas, monospace';c.fillText(t,x,y)
  }
  function ring(x,y,r,start,end,f,b=2){
    c.strokeStyle=f;c.lineWidth=b;c.beginPath();c.arc(x,y,r,start,end);c.stroke()
  }
  box(0,0,400,180,'#272e37');box(4,4,392,172,'#070e17');
  return {box,txt,ring}
}
function bordFlug(c,w,h){
  const {box,txt,ring}=bordGrafik(c,w,h),g=GF,green='#60ffad',gold='#ffd34e';
  const speed=Math.round(g.s*3.8),alt=Math.max(0,Math.round(g.hoehe/4));
  c.save();c.beginPath();c.rect(53,30,138,121);c.clip();c.translate(122,90);
  c.rotate(-g.rol);c.translate(0,g.pit*150);
  box(-200,-400,400,400,'#1674af');box(-200,0,400,400,'#905632');box(-200,-1,400,2,'white');
  for(let i=-12;i<=12;i++)if(i){const a=i%2?10:21;box(-a,i*13,2*a,1.5,'white')}
  c.restore();
  for(const x of [70,134])box(x,89,40,4,gold);
  box(119,88,6,6,gold);
  for(const [x,v,unit,step] of [[30,speed,'KM/H',20],[218,alt,'M',50]]){
    box(x-22,30,44,121,'#374252');
    for(let i=-2;i<=3;i++){
      const n=Math.floor(v/step)+i,y=90+(v/step-n)*26;
      if(n>=0&&y>35&&y<146)txt(n*step,x,y,15)
    }
    box(x-24,77,48,26,'#000');txt(v,x,91,21,green);txt(unit,x,164,15,'#64d6ff')
  }
  txt(g.ap===2?'ANFLUG':g.ap?'AP   RUNDE':g.brems?'BREMSE':'MANUELL',122,18,18,g.brems?gold:green);
  txt(g.rad?'GEAR DN':'GEAR UP',122,164,16,green);
  box(244,0,6,180,'#323942');
  const hdg=((Math.round(-g.yaw*180/Math.PI)%360)+360)%360;
  txt('HDG '+String(hdg).padStart(3,'0'),322,20,20,green);
  c.save();c.translate(323,99);c.rotate(g.yaw);
  ring(0,0,61,0,7,'#8397ac');
  for(let i=0;i<36;i++){
    box(-1,-61,2,i%3?5:10,'white');
    if(i%9===0){c.save();c.translate(0,-42);c.rotate(-g.yaw-i*Math.PI/18);txt('NESW'[i/9],0,0,17);c.restore()}
    c.rotate(Math.PI/18)
  }
  c.restore();box(321,77,4,43,gold);box(302,96,42,4,gold);box(314,114,18,3,gold)
}
function bordMotor(c,w,h){
  const {box,txt,ring}=bordGrafik(c,w,h);
  for(let i=0;i<2;i++){
    const t=FLO.tw[i],x=104+i*192,v=clamp(t.n||0,0,1),f=t.feuer||t.tot?'#ff5036':'#62fca8';
    ring(x,92,60,Math.PI,2*Math.PI,'#39495b',10);
    ring(x,92,60,Math.PI,Math.PI*(1+v),f,9);
    txt(Math.round(v*100)+'%',x,81,29,f);
    txt(t.feuer?'FEUER':t.tot?'AUSFALL':'N1  '+(i?'R':'L'),x,116,22,f)
  }
  txt(GF.klap?'KLAPPEN AUSGEFAHREN':'KLAPPEN EIN',200,153,19,'#76daff')
}
function bordKabine(c,w,h){
  const {box,txt}=bordGrafik(c,w,h);
  const belt=GF.an&&(GF.boden||GF.ap===2||GF.hoehe<200||Math.abs(GF.rol)>.36);
  box(5,5,390,48,'#81232a');txt('T H O R N   A I R',200,30,30);
  txt(belt?'BITTE ANSCHNALLEN':GF.an?'REISEFLUG':'WILLKOMMEN',200,90,35,belt?'#ffc249':'white');
  txt(Math.round(GF.s*3.8)+' km/h    '+Math.round(Math.max(0,GF.hoehe)/4)+' m',200,144,30,'#84d7ff')
}
