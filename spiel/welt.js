'use strict';
/* Landschaft, Orte und Bepflanzung. Wird vor dem Hauptskript geladen, Funktionen laufen erst beim Aufbau. */
const WL=18; // Wasserspiegel in Voxeln
const RIVER=[[0,600],[130,585],[250,578],[340,600],[430,640],[530,668],[620,692],[720,686],[800,642],[900,592],[1023,560]];
const riverX=(z,F=RIVER)=>{let i=0;while(i<F.length-2&&z>F[i+1][0])i++;const a=F[i],b=F[i+1],p=F[Math.max(0,i-1)],n=F[Math.min(F.length-1,i+2)],L=b[0]-a[0],t=clamp((z-a[0])/L,0,1),m0=(b[1]-p[1])/(b[0]-p[0])*L,m1=(n[1]-a[1])/(n[0]-a[0])*L,t2=t*t,t3=t2*t;
  return(2*t3-3*t2+1)*a[1]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[1]+(t3-t2)*m1};
const RX=[];
// Abstand zum Ufer: negativ heißt im Wasser
function shore(x,z){const s=(RX[Math.min(z<1024?1023:D-1,z+4)]-RX[Math.max(0,z-4)])/8,w=10+noise(x/30,z/30)*7,r=Math.abs(x-RX[z])/Math.sqrt(1+s*s)-w;const l=Math.hypot((x-606)*.8,z-905)-46-noise(x/24,z/24+4)*14,p=Math.hypot(x-470,(z-400)*1.25)-22-noise(x/14,z/14)*9;const t=Math.hypot(x-231,(z-628)*.84)-41-noise(x/19+3,z/19)*11;return Math.min(r,l,p,t,seeufer(x,z))}
const FIELDS=[[168,820,232,906],[388,742,446,800],[430,810,520,880],[884,600,940,690],[250,560,330,610]];
const inField=(x,z)=>(neuland(x,z)?FELDN:FIELDS).some(f=>x>=f[0]&&x<=f[2]&&z>=f[1]&&z<=f[3]);
// Landschaftstyp: 0 Wiese, 1 Nadelwald, 2 Birkenhain, 3 Heide
function biome(x,z){if(neuland(x,z)&&noise(x/140+80,z/140+80)>.62)return 3;const a=noise(x/120+7,z/120+2),b=noise(x/95+31,z/95+17);if(z<330&&x<560&&a>.36)return 3;if(b>.60)return 2;if(a>.47)return 1;return 0}
const WATER=()=>GM;let GM=null; // je Spalte: 1 = Gewässer
function terrain(){
  for(let z=0;z<D;z++)RX[z]=z<ALT?riverX(z):riverX(Math.min(z,2047),RIVER2);GM=new Uint8Array(W*D);const top=new Uint8Array(W*D);
  for(let z=0;z<ALT;z++)for(let x=0;x<ALT;x++){
    const lo=26+(noise(x/150,z/150)-.5)*30;let h=lo+(noise(x/52+9,z/52)-.5)*12+(noise(x/17,z/17+5)-.5)*2.4;
    const e=Math.min(x,z,ALT-1-x,ALT-1-z);let snow=false,cliff=false;
    // einzelne Felskuppen im Tal
    const kn=noise(x/64+50,z/64+11);if(kn>.74){const k=sstep(.74,.9,kn);h+=k*30;cliff=k>.25}
    const rd=roadDist(x,z);if(rd<30)h=lo+(h-lo)*sstep(7,30,rd);
    if(e<135){const k=(135-e)/135,rg=1-Math.abs(noise(x/46+3,z/46)*2-1);h+=k*k*52+k*rg*34+(noise(x/15,z/15)-.5)*10*k}
    for(const s of SL){const d=Math.hypot(x-s.x,z-s.z);const b=s.b||56;if(d<s.r+b)h=s.h+(h-s.h)*sstep(s.r,s.r+b,d)}
    const pd=Math.hypot(x-835,z-375);if(pd<44)h-=Math.floor((44-pd)/8)*3;
    const w=shore(x,z);if(w<54&&e>4&&!(w>2&&Math.hypot(x-742,z-930)<72)){if(w>0)h=WL+1+w*.12+(h-WL-1-w*.12)*sstep(5,54,w);else{h=WL-1-Math.min(5,-w*.8);GM[z*W+x]=1}}
    h=clamp(Math.round(h),4,H-34);
    let m=GRASS;const n=noise(x/11,z/11)+hash(x,z)*.35,b=biome(x,z);
    if(b===3)m=n>.72?HEATH:GRASS;if(b===1&&n>.95)m=DIRT;else if(n>1.16)m=DIRT;
    if(cliff||h>50+n*7)m=ROCK;if(h>74+n*9)m=SNOW;
    if(inField(x,z)&&w>4&&rd>9)m=FIELD;
    if(w<5+n*3&&!(w>2&&Math.hypot(x-742,z-930)<72))m=w<-4?GRAVEL:SAND;
    if(pd<44||Math.hypot(x-770,z-420)<58)m=GRAVEL;
    if(e>60&&w>-1&&rd<5+n*1.5)m=PATH;
    if(Math.hypot(x-540,z-640)<44+n*8)m=PATH;if(Math.hypot(x-380,z-250)<62)m=GRAVEL;if(Math.hypot(x-300,z-770)<20+n*9)m=ASH;
    {const cx=x-SITE.city.x,cz=z-SITE.city.z;if(Math.hypot(cx,cz)<82){if(Math.abs(cx+36)<6||Math.abs(cx-36)<6||Math.abs(cz-34)<7||Math.abs(cz+46)<5)m=ASPH;else if(Math.abs(cx)<30&&cz>-42&&cz<27)m=GRAVEL}}
    HM[z*W+x]=h;top[z*W+x]=m}
  terrainNeu(top);kuesteBoden(top);
  // Zeilenweise: das meiste ist entweder ganz Fels oder ganz Luft
  for(let z=0;z<D;z++){let a=255,b=0;const r=z*W;for(let x=0;x<W;x++){const h=HM[r+x];if(h<a)a=h;if(h>b)b=h}
    for(let y=0;y<b;y++){const o=y*WD+r;if(y<a-4){V.fill(y?ROCK:BED,o,o+W);continue}for(let x=0;x<W;x++){const h=HM[r+x],t=top[r+x];if(y<h)V[o+x]=y===0?BED:y===h-1?t:y>h-5?(t===GRAVEL||t===ROCK||t===SNOW?ROCK:DIRT):ROCK}}}
}
const FONT={K:[17,18,20,24,20,18,17],R:[30,17,17,30,20,18,17],A:[14,17,17,31,17,17,17],H:[17,17,17,31,17,17,17],L:[16,16,16,16,16,16,31],T:[31,4,4,4,4,4,4],O:[14,17,17,17,17,17,14],N:[17,25,25,21,19,19,17]};
const HQ={x:800,z:785,x0:778,x1:822,z0:763,z1:807,g:28,n:9,f:13,sx:800,sz:789};
const hqY=f=>HQ.g+f*HQ.f;
function headquarters(){const{x0,x1,z0,z1,g,n,sx,sz}=HQ;
  for(let f=0;f<n;f++){const y=hqY(f);box(x0,y-(f?0:2),z0,x1,y+12,z1,CONC);box(x0+2,y,z0+2,x1-2,y+11,z1-2,0);
    if(f===0)for(const a of[784,811]){box(a,y+2,z1-1,a+4,y+8,z1,DGLASS);box(a,y+2,z0,a+4,y+8,z0+1,DGLASS)}
    else for(let k=0;k<6;k++){const w=()=>rnd()<(f===8?.75:.38)?GLASS:DGLASS,a=x0+3+k*7,b=z0+3+k*7;box(a,y+2,z0,a+4,y+8,z0+1,w());box(a,y+2,z1-1,a+4,y+8,z1,w());box(x0,y+2,b,x0+1,y+8,b+4,w());box(x1-1,y+2,b,x1,y+8,b+4,w())}
    for(const[a,b]of[[785,766+34],[814,800],[814,769],[781,781]])box(a,y,b,a+2,y+11,b+2,CONC);
    box(x0+2,y-1,z0+2,x1-2,y-1,z1-2,f===8?CARPET:f?PLANK:CONC);
    for(const a of[789,811])for(const b of[769,801])box(a,y+11,b,a+3,y+11,b+3,GLASS);
  }
  // Schacht und Treppen
  for(let f=0;f<n;f++){const y=hqY(f);box(sx-6,y,sz-6,sx+6,y+12,sz+6,CONC);box(sx-5,y-1,sz-5,sx+5,y+12,sz+5,0);box(sx-3,y,sz+6,sx+3,y+8,sz+6,0);box(sx-4,y+9,sz+7,sx+4,y+9,sz+7,GLASS)}
  box(sx-6,g+117,sz-6,sx+6,g+118,sz+6,CONC);box(sx-5,g-2,sz-5,sx+5,g-2,sz+5,STEEL);
  for(let f=0;f<n-1;f++){const y=hqY(f),z=f&1?772:766;box(790,y+12,z,808,y+12,z+4,0);for(let i=0;i<26;i++)box(783+i,y+(i>>1)-(i>1?1:0),z,783+i,y+(i>>1),z+4,CONC)}
  // Einrichtung
  let y=hqY(0);box(794,y,z1-1,806,y+9,z1,0);box(782,y,798,790,y+3,799,WOOD);box(782,y+4,797,790,y+4,800,PLANK);box(796,y-1,798,804,y-1,806,CARPET);
  for(const f of[1,2,3,5,6,7]){y=hqY(f);for(const[a,b]of[[782,786],[782,793],[815,776],[815,784],[815,792],[794,800],[803,800]]){if(rnd()<.25)continue;box(a,y+2,b,a+4,y+2,b+2,PLANK);box(a,y,b,a,y+1,b+2,WOOD);box(a+4,y,b,a+4,y+1,b+2,WOOD);box(a+1,y+3,b+1,a+3,y+4,b+1,rnd()<.6?DGLASS:GLASS)}
    if(f===2||f===6)for(let k=0;k<3;k++)box(819,y,769+k*3,820,y+7,770+k*3,WOOD)}
  y=hqY(4);box(780,y,795,792,y+11,795,CONC);for(let z=796;z<=805;z++)if(z&1)box(792,y,z,792,y+11,z,STEEL);box(781,y,802,784,y+1,805,PLANK);
  y=hqY(8);box(809,y,795,818,y+3,798,WOOD);box(808,y+4,794,819,y+4,799,WOOD);box(812,y,802,814,y+5,803,RED);box(817,y,772,820,y+5,776,STEEL);box(817,y+6,772,820,y+6,776,WHITE);
  for(let k=0;k<4;k++)box(780,y,772+k*4,781,y+8,774+k*4,WOOD);
  // Dach mit Leuchtschrift
  y=g+117;box(x0-1,y,z0-1,x1+1,y+1,z0-1,STEEL);box(x0-1,y,z1+1,x1+1,y+1,z1+1,STEEL);box(x0-1,y,z0-1,x0-1,y+1,z1+1,STEEL);box(x1+1,y,z0-1,x1+1,y+1,z1+1,STEEL);
  box(x0+3,y,z1-2,x1-3,y+1,z1-2,STEEL);'THORN'.split('').forEach((c,k)=>FONT[c].forEach((r,j)=>{for(let i=0;i<5;i++)if(r>>4-i&1)box(x0+6+k*7+i,y+8-j,z1-2,x0+6+k*7+i,y+8-j,z1-2,NEON)}));
  for(let k=0;k<5;k++)box(x0+8+k*7,y,z1-3,x0+8+k*7,y+2,z1-3,STEEL);box(808,y,770,808,y+14,770,STEEL);
}
function city(){const{x,z,h:g}=SITE.city,hs=[BRICK,WHITE,PLANK,CONC];headquarters();
  let i=0;for(const[a,b,w,d,h,t]of[[722,770,26,20,14,'e'],[724,800,24,18,22,'e'],[846,770,26,20,20,'w'],[848,798,24,22,13,'w'],[852,848,22,18,14,'n'],[790,852,20,18,24,'n'],[820,850,28,20,15,'n'],[778,722,24,18,14,'s'],[808,720,28,20,21,'s']]){house(a,b,w,d,h,g,hs[i%4],i%3?ROOF:CHAR,1,t);if(h>19)box(a+1,g+11,b+1,a+w-2,g+11,b+d-2,PLANK);i++}
  // Kirche
  house(716,832,20,30,18,g,WHITE,ROOF,2,'e');box(718,g,826,729,g+44,836,WHITE);box(720,g,828,727,g+43,834,0);for(const s of[826,836])box(722,g+32,s,725,g+38,s,DGLASS);for(let k=0;k<8;k++)box(717+k,g+45+k*2,825+k,730-k,g+46+k*2,837-k,CHAR);
  const lamp=(a,b)=>{box(a,g,b,a,g+15,b,DUNKEL);box(a-1,g+16,b-1,a+1,g+16,b+1,GLASS)};for(const a of[757,843])for(const b of[752,790,818])lamp(a,b);for(const a of[776,800,824])lamp(a,844);
  // Brunnen und Bäume am Platz
  box(796,g,816,804,g+1,824,WHITE);box(798,g+1,818,802,g+1,822,DGLASS);box(800,g+2,820,800,g+5,820,WHITE);
  for(const[a,b]of[[772,822],[828,822]])tree(a,b,2);
  crates(782,814,g)}
function tree(x,z,kind){const gy=HM[z*W+x];
  if(kind===1){const h=20+(rnd()*16|0),leaf=rnd()<.2?LEAF2:LEAF,r0=5.2+rnd()*1.9;for(let y=6;y<h+3;y++){const k=1-(y-6)/(h-3),r=r0*k*(.72+.28*((h+3-y)%5)/4)+.5,ri=Math.ceil(r);
      for(let a=-ri;a<=ri;a++)for(let b=-ri;b<=ri;b++)if(a*a+b*b<=r*r&&rnd()<.86)box(x+a,gy+y,z+b,x+a,gy+y,z+b,leaf)}baumForm(x,gy,z,h-2,1,2);box(x,gy-2,z,x+1,gy+h-2,z+1,WOOD);return}
  const b=kind===2,h=b?15+(rnd()*9|0):11+(rnd()*5|0),rx=b?4.4+rnd()*1.4:6.4+rnd()*1.6,ry=b?7+rnd()*3:5+rnd()*1.5,leaf=b?(rnd()<.6?LEAF3:LEAF4):(rnd()<.7?LEAF4:LEAF2),cy=gy+h+ry*.35,R1=Math.ceil(Math.max(rx,ry));
  for(let y=-R1;y<=R1;y++)for(let a=-R1;a<=R1;a++)for(let c=-R1;c<=R1;c++){const q=(a*a+c*c)/(rx*rx)+y*y/(ry*ry);if(q<=1&&(q<.6||rnd()<.72))box(x+a,cy+y,z+c,x+a,cy+y,z+c,leaf)}
  baumForm(x,gy,z,h,kind,2);box(x,gy-2,z,x+1,gy+h,z+1,b?BIRCH:WOOD);if(!b)box(x-1,gy-1,z-1,x+2,gy+1,z+2,WOOD)}
function rock(x,z,r,m){const gy=HM[z*W+x],ry=r*(.6+rnd()*.5),k=Math.ceil(r);for(let y=-2;y<=ry;y++)for(let a=-k;a<=k;a++)for(let c=-k;c<=k;c++){const q=(a*a+c*c)/(r*r)+y*y/(ry*ry)+(hash(a+x*3+y*7,c+z*5)-.5)*.3;if(q<=1)box(x+a,gy+y,z+c,x+a,gy+y,z+c,m||ROCK)}}
const near=(x,z,p)=>SL.some(s=>Math.hypot(x-s.x,z-s.z)<s.r+p);
const MILL={x:196,z:790,y:0};
function decor(){
  // Brücken überall, wo eine Straße das Wasser kreuzt
  for(let z=60;z<ALT-60;z++)for(let x=60;x<ALT-60;x++){const w=shore(x,z);if(w>3.5)continue;const rd=roadDist(x,z);if(rd<15){const e=rd>13.6;box(x,WL+1,z,x,WL+1,z,e?WOOD:PLANK);if(e&&(x+z)%7<2)box(x,WL+2,z,x,WL+4,z,WOOD);if(e)box(x,WL+5,z,x,WL+5,z,WOOD);if((x+z)%22<2&&rd>10.5)box(x,WL-8,z,x,WL,z,WOOD);for(let y=WL+2;!e&&y<WL+12;y++)V[idx(x,y,z)]=0}}
  // Windmühle über dem Hof
  {const{x,z}=MILL,g=HM[z*W+x];MILL.y=g+34;for(let y=-3;y<36;y++){const r=9-y*.11;for(let a=-10;a<=10;a++)for(let b=-10;b<=10;b++){const d=Math.hypot(a,b);if(d<=r&&(d>r-1.8||y%12===11))box(x+a,g+y,z+b,x+a,g+y,z+b,WHITE)}}
    for(let k=0;k<7;k++)box(x-6+k,g+36+k,z-6,x+6-k,g+36+k,z+6,ROOF);box(x+6,g,z-2,x+10,g+8,z+2,0);for(const y of[14,24])box(x+5,g+y,z-1,x+9,g+y+3,z+1,GLASS)}
  // Steinkreis, Funkmast, Hochsitze, Zelt am See
  {const x=300,z=470;for(let k=0;k<11;k++){const a=k/11*6.283,p=x+Math.cos(a)*19|0,q=z+Math.sin(a)*19|0,g=HM[q*W+p];if(k===4)box(p-3,g-1,q-1,p+6,g+2,q+1,ROCK);else box(p-1,g-3,q-1,p+1,g+11+(k*5%4),q+1,ROCK);if(k%4===0){const b=(k+1)/11*6.283;}}box(x-3,HM[z*W+x]-1,z-2,x+3,HM[z*W+x]+2,z+2,ROCK)}
  {const x=170,z=420,g=HM[z*W+x];for(let y=-3;y<62;y++){const c=(y>>3)&1?WHITE:RED;for(const[a,b]of[[0,0],[4,0],[0,4],[4,4]])box(x+a,g+y,z+b,x+a,g+y,z+b,c);const k=(y+40)%8,q=k<4?k:8-k;for(const[a,b]of[[q,0],[q,4],[0,q],[4,q]])box(x+a,g+y,z+b,x+a,g+y,z+b,c)}box(x+2,g+62,z+2,x+2,g+74,z+2,METAL);box(x+1,g+75,z+1,x+3,g+75,z+3,NEON)}
  for(const[x,z]of[[540,300],[430,690],[900,560]]){const g=Math.max(HM[z*W+x],HM[(z+9)*W+x+9]);watch(x,z,g)}
  {const z=898;let x=440;while(x<600&&shore(x+30,z)>0)x++;x-=0;const g=HM[z*W+x];for(let k=0;k<6;k++){box(x-6+k,g+k,z,x-6+k,g+k,z+9,RED);box(x+6-k,g+k,z,x+6-k,g+k,z+9,RED)}for(let a=0;a<44;a++)box(x+18+a,WL+1,z+2,x+12+a,WL+1,z+5,PLANK)}
  // Zäune, Strohballen, Strommasten
  for(const[a,b,c,d]of FIELDS){for(let x=a;x<=c;x+=6)for(const z of[b,d])post(x,z);for(let z=b;z<=d;z+=6)for(const x of[a,c])post(x,z);for(let k=0;k<5;k++){const x=a+8+rnd()*(c-a-16)|0,z=b+8+rnd()*(d-b-16)|0;if(shore(x,z)<6||roadDist(x,z)<12)continue;const g=HM[z*W+x];for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(i*i+j*j<11)box(x+i,g+3+j,z-3,x+i,g+3+j,z+3,STRAW)}}
  for(const[A,B]of ROADS){const L=Math.hypot(B.x-A.x,B.z-A.z),dx=(B.x-A.x)/L,dz=(B.z-A.z)/L;for(let t=70;t<L-70;t+=52){const x=A.x+dx*t-dz*26|0,z=A.z+dz*t+dx*26|0;if(shore(x,z)<3||near(x,z,4))continue;const g=HM[z*W+x];box(x,g-3,z,x,g+26,z,WOOD);for(let k=-4;k<=4;k++)box(x-dz*k,g+23,z+dx*k,x-dz*k,g+23,z+dx*k,WOOD)}}
  // Felsen
  for(let i=0;i<230;i++){const x=30+rnd()*(ALT-60)|0,z=30+rnd()*(ALT-60)|0,w=shore(x,z);if(near(x,z,2)||roadDist(x,z)<19||w>4&&rnd()<.45)continue;rock(x,z,2+rnd()*rnd()*7,w<8?ROCK:rnd()<.8?ROCK:DIRT)}
  // Wald: Art und Dichte hängen vom Landschaftstyp ab
  for(let cz=2;cz<(ALT/19|0)-2;cz++)for(let cx=2;cx<(ALT/19|0)-2;cx++){const x=cx*19+(rnd()*5|0),z=cz*19+(rnd()*5|0),b=biome(x,z),d=noise(x/40+3,z/40);
    const want=b===1?.72:b===2?.6:b===3?.1:.13;if(rnd()>want*(.45+d))continue;if(near(x,z,8)||roadDist(x,z)<17||shore(x,z)<5||inField(x,z)||Math.hypot(x-MILL.x,z-MILL.z)<26||Math.hypot(x-300,z-470)<32)continue;const gy=HM[z*W+x];if(gy>66||V[idx(x,gy,z)])continue;
    tree(x,z,b===1?1:b===2?2:b===3?(rnd()<.5?1:2):(rnd()<.6?3:2))}
}
function post(x,z){if(shore(x,z)<3||roadDist(x,z)<10)return;const g=HM[z*W+x];box(x,g-1,z,x,g+3,z,WOOD)}
/* Gras, Blumen, Getreide: kleine Halme rund um die Kamera */
const GT=new Map();let gVAO=0,gProg=null,gBase=null;
const VS_GR=()=>FSH+`layout(location=0)in vec4 v;layout(location=1)in vec4 p;uniform mat4 uVP;uniform vec3 uCam;uniform float uT,uNah;out vec3 vK;uniform vec4 uDr[2];out vec3 vP;out vec3 vC;out float vA;
void main(){float k=floor(p.w),s=fract(p.w),a=s*6.283;vec2 r=vec2(cos(a),sin(a));float d=distance(p.xyz,uCam),f=1.-smoothstep(105.,150.,d);
 float H=k<.5?1.1+s*1.3:k<1.5?1.7+s:k<2.5?3.2+s*1.2:k<3.5?1.2+s*.6:3.4+s*2.;vec3 q=vec3(v.x*r.x-v.z*r.y,v.y*H*f,v.x*r.y+v.z*r.x);bool ko=v.w>.5;if(k>1.5&&k<2.5)q.xz*=.8;
 float w=sin(uT*1.7+p.x*.13+p.z*.09)*.22+sin(uT*3.1+p.x*.31)*.08;q.x+=w*v.y*v.y*H*.5;for(int i=0;i<2;i++)if(uDr[i].w>0.){vec2 e=p.xz-uDr[i].xy;float l=length(e)+.1,b=clamp(exp(-pow((l-uDr[i].z)/17.,2.))*uDr[i].w*1.4,0.,1.);q.xz+=e/l*b*v.y*H*.95;q.y*=1.-b*.6;}vP=p.xyz+q;vA=.42+.58*v.y;vK=vec3(0.);if(ko){int c=int(v.w+.5)-1;vec2 u=vec2(c&1,c>>1)*2.-1.;float g=k>.5&&k<1.5?.085+.085*fract(s*9.7):0.;vec3 z=normalize(uCam-vP),r1=normalize(cross(vec3(0,1,0),z)),o1=normalize(mix(cross(z,r1),z,.0));vP+=(r1*u.x+o1*u.y)*g*f;vK=vec3(u,1.);}
 vec3 g=mix(vec3(.10,.16,.055),vec3(.34,.29,.12),clamp(s*.65+.18+.17*sin(p.x*.22+p.z*.13),0.,1.));float h=fract(s*7.3);
 vec3 bl=h<.25?vec3(.85,.72,.16):h<.5?vec3(.82,.80,.78):h<.75?vec3(.48,.105,.055):vec3(.39,.34,.45);
 vC=k<.5?g:k<1.5?(ko?bl:mix(g,bl,step(.72,v.y)*(1.-uNah))):k<2.5?mix(vec3(.46,.36,.12),vec3(.80,.60,.22),v.y):k<3.5?mix(vec3(.2,.22,.1),vec3(.50,.24,.46),v.y):mix(vec3(.25,.28,.12),vec3(.45,.38,.2),v.y);gl_Position=uVP*vec4(vP,1.);}`;
const FS_GR=()=>FSH+LIGHT+`in vec3 vP;in vec3 vC;in float vA;in vec3 vK;out vec4 o;void main(){vec3 c=vC;if(vK.z>.5){float r=length(vK.xy),a=atan(vK.y,vK.x),p=.62+.36*abs(cos(a*2.5));if(r>p)discard;c=r<.24?vec3(.80,.55,.08):c*(.65+.5*r);}vec3 v=normalize(vP-uCam);float g=pow(max(dot(v,uSun),0.),4.);o=vec4(shade(c*(1.+g*1.1*vA),vec3(0.,1.,0.),vP,vA,0.),1.);}`;
let gFern=null;const GNV=81,GFV=9;
function initGrass(){gProg=prog(VS_GR(),FS_GR());let s=77;const r=()=>{s=(s*16807)%2147483647;return s/2147483647},puf=a=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);return b},N=[],F=[],K=[];
  // Nah: sieben gebogene, spitz zulaufende Halme und drei Blüten je Büschel
  for(let i=0;i<7;i++){const a=i*2.4+r(),d=.12+r()*.42,x=Math.cos(a)*d,z=Math.sin(a)*d,w=r()*3.14,c=Math.cos(w)*.085,q=Math.sin(w)*.085,h=i<3?1:.55+r()*.4,la=r()*6.28,l=.12+r()*.34,P=(k,y)=>{const b=y*y*l,e=k*(y<.1?1:y<.8?.86:0);N.push(x+c*e+Math.cos(la)*b,y*h,z+q*e+Math.sin(la)*b,0)};for(const[k,y]of[[-1,0],[1,0],[1,.55],[-1,0],[1,.55],[-1,.55],[-1,.55],[1,.55],[0,1]])P(k,y);if(i<3)for(const e of[1,2,4,1,4,3])K.push(x+Math.cos(la)*l,h,z+Math.sin(la)*l,e)}
  for(const[x,z,w]of[[-.36,-.3,0],[.34,-.1,2.1],[.02,.38,4.2]]){const c=Math.cos(w)*.19,q=Math.sin(w)*.19;F.push(x-c,0,z-q,0,x+c,0,z+q,0,x+c*.6,1,z-q*.4,0)}gBase=puf([...N,...K]);gFern=puf(F)}
const gBuf=new Float32Array(1024*4);
function grassTile(k){const X=(k%CW)*32,Z=(k/CW|0)*32;let n=0;for(let z=Z;z<Z+32;z++)for(let x=X;x<X+32;x++){const h=HM[z*W+x],i=idx(x,h-1,z),m=V[i],r=hash(x*3+1,z*5+2);if(V[i+WD])continue;let kd=-1;
    if(m===GRASS){const q=noise(x/13+40,z/13);if(r<.12+q*.42)kd=hash(x,z+99)<(noise(x/26,z/26+70)>.6?.3:.035)?1:0;if(GM[z*W+x]===0&&h<=WL+2&&r<.3)kd=4}else if(m===HEATH&&r<.6)kd=3;else if(m===FIELD)kd=r<.88?2:-1;else if(m===SAND&&h>=WL&&r<.10)kd=4;
    if(kd<0)continue;gBuf[n++]=x+.5;const blend=Math.max(0,Math.min(1,(h-23)/8,(330-Math.hypot(x-744,z-938))/70));
    const a=z*W+x,dh=(HM[a+1]+HM[a-1]+HM[a-W]+HM[a+W])*.25-h;
    gBuf[n++]=h+blend*(Math.max(-.74,Math.min(.74,dh*.52))-.14);gBuf[n++]=z+.5;gBuf[n++]=kd+hash(x+7,z)*.98}
  let t=GT.get(k);if(!t){const buf=gl.createBuffer(),[vao,vaf]=[gBase,gFern].map(b=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,16,0);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,16,0);gl.vertexAttribDivisor(1,1);return v});gl.bindVertexArray(null);t={vao,vaf,buf,n:0,use:0};GT.set(k,t)}
  t.n=n>>2;t.old=false;gl.bindBuffer(gl.ARRAY_BUFFER,t.buf);gl.bufferData(gl.ARRAY_BUFFER,gBuf,gl.STATIC_DRAW,0,n);return t}
let gFrame=0;function drawGrass(time){gFrame++;const tx=Math.floor(cx0)>>5,tz=Math.floor(cz0)>>5;let made=0;gl.useProgram(gProg.p);common(gProg);druckU(gProg);gl.uniform1f(gProg.u.uT,time);gl.disable(gl.CULL_FACE);
  for(let z=Math.max(0,tz-5);z<=Math.min(CD-1,tz+5);z++)for(let x=Math.max(0,tx-5);x<=Math.min(CW-1,tx+5);x++){const X=x*32+16,Z=z*32+16;if(Math.hypot(X-cx0,Z-cz0)>172)continue;const k=z*CW+x;let t=GT.get(k);if(!t||t.old){if(made>=(warm?99:2)){if(!t)continue}else{t=grassTile(k);made++}}t.use=gFrame;if(!t.n)continue;
    let out=false;for(let i=0;i<6&&!out;i++){const o=i*4,h=HM[Math.min(D-1,Z)*W+Math.min(W-1,X)];if(planes[o]*X+planes[o+1]*h+planes[o+2]*Z+planes[o+3]<-34*Math.hypot(planes[o],planes[o+1],planes[o+2]))out=true}if(out)continue;
    const nah=Math.hypot(X-cx0,Z-cz0)<82;gl.uniform1f(gProg.u.uNah,nah?1:0);gl.bindVertexArray(nah?t.vao:t.vaf);gl.drawArraysInstanced(gl.TRIANGLES,0,nah?GNV:GFV,t.n)}
  gl.enable(gl.CULL_FACE);if(GT.size>260)for(const[k,t]of GT)if(gFrame-t.use>300){gl.deleteVertexArray(t.vao);gl.deleteVertexArray(t.vaf);gl.deleteBuffer(t.buf);GT.delete(k);break}}
function drawMill(){const x=MILL.x,y=MILL.y+2,z=MILL.z+11;if(!V[idx(x+5,y-6,MILL.z)]&&!V[idx(x-5,y-6,MILL.z)])return;const t=performance.now()*.0005;cube(x+.5,y,z-1.5,2,2,5,QT,PAL[CHAR],0);for(let k=0;k<4;k++){const a=t+k*1.5708,q=qz(a),c=qrot(q,0,10.5,0),e=qrot(q,1.6,11.5,0);cube(x+.5+c[0],y+c[1],z,.7,21,.5,q,PAL[WOOD],0);cube(x+.5+e[0],y+e[1],z+.1,3,17,.25,q,PAL[WHITE],0)}}
/* Wasser */
let wProg=null,wTex=null;
const FS_WA=()=>FSH+LIGHT+`in vec3 vP;uniform sampler2D uHM,uSz,uSd;uniform float uT,uSp,uPg;uniform mat4 uVP;out vec4 o;${TIEF}
vec4 spiegel(vec3 p,vec3 r){float s=1.2;for(int i=0;i<22;i++){vec3 q=p+r*s;vec4 c=uVP*vec4(q,1.);if(c.w<.3)break;vec2 e=c.xy/c.w*.5+.5;if(e.x<0.||e.x>1.||e.y<0.||e.y>1.)break;float d=lin(texture(uSd,e).r),k=c.w-d;if(k>0.&&k<s*.35+2.&&d>2.){vec2 g=min(e,1.-e);return vec4(min(texture(uSz,e).rgb,vec3(1.3)),smoothstep(0.,.08,min(g.x,g.y))*(1.-float(i)/26.));}s*=1.27;}return vec4(0.);}
void main(){vec2 t=texture(uHM,vP.xz/vec2(${W}.,${D}.)).rg;float de=${WL}.-.35+uPg-t.r*255.;if(t.g<.02&&uPg<.2||de<-.4)discard;
 vec3 v=normalize(vP-uCam);float ds=distance(vP,uCam);vec2 q=vP.xz*.22,fl=vec2(uT*.12,uT*.5);float e=.35,a=vn(q+fl)+.5*vn(q*2.3-fl*1.4),b=vn(q+vec2(e,0)+fl)+.5*vn((q+vec2(e,0))*2.3-fl*1.4),c=vn(q+vec2(0,e)+fl)+.5*vn((q+vec2(0,e))*2.3-fl*1.4);
 vec3 n=normalize(vec3(a-b,3.2+ds*.012,a-c));float fr=.03+.97*pow(1.-max(dot(-v,n),0.),4.);vec3 r=reflect(v,n);r.y=abs(r.y);float sh=shadow(vP,vec3(0,1,0));
 vec3 deep=mix(vec3(.10,.24,.22),vec3(.02,.09,.12),clamp(de/5.,0.,1.))*(uA1*1.6+uSC*.35*sh*max(uSun.y,0.));float foam=smoothstep(.9,.1,de+a*.5)*.5;
 vec3 col=mix(deep,sky(r),fr*.85)+uSC*pow(max(dot(r,uSun),0.),220.)*1.5*sh;col=mix(col,(uA1+uSC*.5*sh)*.8,foam);float f=max(1.-exp(-pow(ds/uFog,1.6)),smoothstep(${SICHT*.68|0}.,${SICHT-20}.,ds));col=mix(col,sky(normalize(vec3(v.x,max(v.y,0.)*.6,v.z))),f);
 col=tone(col);if(uSp>.5&&fr>.05){vec4 w=spiegel(vP,normalize(vec3(r.x,max(r.y,.02),r.z)));col=mix(col,w.rgb,w.a*clamp(fr*1.15,0.,.8)*(1.-f)*(1.-foam));}
 o=vec4(col,mix(.62+.36*clamp(de/3.,0.,1.),1.,max(fr,f)));}`;
function initWater(){wProg=prog(FSH+`uniform mat4 uVP;uniform float uPg;out vec3 vP;void main(){vP=vec3(float(gl_VertexID&1)*${W}.,${WL}.-.35+uPg,float(gl_VertexID>>1)*${D}.);gl_Position=uVP*vec4(vP,1.);}`,FS_WA());
  const d=new Uint8Array(W*D*2);for(let i=0;i<W*D;i++){d[i*2]=HM[i];d[i*2+1]=GM[i]*255}
  for(let z=1;z<D-1;z++)for(let x=1;x<W-1;x++){const i=z*W+x;if(!GM[i]&&(GM[i-1]||GM[i+1]||GM[i-W]||GM[i+W]))d[i*2+1]=128}
  wTex=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,wTex);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,W,D,0,gl.RG,gl.UNSIGNED_BYTE,d);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.activeTexture(gl.TEXTURE0)}
function drawWater(time){gl.useProgram(wProg.p);common(wProg);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,wTex);gl.uniform1i(wProg.u.uHM,1);gl.uniform1f(wProg.u.uSp,PP&&GFX.spiegel?1:0);if(PP){gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,PP.col);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,PP.dep)}gl.uniform1i(wProg.u.uSz,2);gl.uniform1i(wProg.u.uSd,3);gl.activeTexture(gl.TEXTURE0);gl.uniform1f(wProg.u.uT,time);gl.uniform1f(wProg.u.uPg,FLUT.h);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.CULL_FACE);gl.bindVertexArray(ptV);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.enable(gl.CULL_FACE);gl.disable(gl.BLEND)}
const wet=(x,y,z)=>y<WL-.4+FLUT.h&&x>0&&z>0&&x<W&&z<D&&(FLUT.h>.2||GM[(z|0)*W+(x|0)]===1);
/* Lichtstimmungen: Horizont, Zenit, Sonne, Umgebungslicht unten/oben, Sonnenglut, Nebelweite, Sonnenrichtung */
const MOODS={
  morgen:{h:[.86,.66,.50],z:[.20,.36,.62],s:[2.15,1.66,1.14],a:[.20,.18,.16],b:[.40,.48,.62],g:[1,.66,.34],f:1050,d:[.62,.42,.48]},
  tag:{h:[.62,.74,.86],z:[.12,.30,.66],s:[2.2,1.95,1.62],a:[.22,.21,.18],b:[.44,.55,.72],g:[1,.9,.7],f:1300,d:[-.35,.78,.40]},
  gold:{h:[.95,.68,.38],z:[.22,.34,.52],s:[2.3,1.5,.78],a:[.20,.16,.13],b:[.38,.42,.52],g:[1,.62,.25],f:950,d:[-.70,.42,-.32]},
  abend:{h:[.80,.43,.25],z:[.13,.19,.36],s:[2.5,1.42,.72],a:[.17,.13,.14],b:[.30,.36,.54],g:[1,.5,.18],f:820,d:[-.62,.40,.42]},
  nacht:{h:[.15,.14,.24],z:[.022,.04,.11],s:[.30,.39,.66],a:[.045,.047,.075],b:[.10,.13,.24],g:[.35,.4,.6],f:700,d:[.45,.55,.50]},
  asche:{h:[.52,.40,.20],z:[.20,.17,.13],s:[1.1,.72,.34],a:[.15,.12,.08],b:[.30,.26,.18],g:[.8,.5,.2],f:430,d:[-.5,.45,.42]}};
const mood={h:[],z:[],s:[],a:[],b:[],g:[],f:0,d:[]};let moodTo='morgen',moodK=0;
function setSun(v){const l=Math.hypot(...v);for(let i=0;i<3;i++)sun[i]=v[i]/l;const m=Math.hypot(sun[2],sun[0]);lx[0]=sun[2]/m;lx[1]=0;lx[2]=-sun[0]/m;ly[0]=sun[1]*lx[2]-sun[2]*lx[1];ly[1]=sun[2]*lx[0]-sun[0]*lx[2];ly[2]=sun[0]*lx[1]-sun[1]*lx[0]}
function setMood(n,now){if(typeof WS!=='undefined'&&WS.tot)n='asche';moodTo=n;if(now){const m=MOODS[n];for(const k in m)mood[k]=Array.isArray(m[k])?m[k].slice():m[k];setSun(mood.d)}}
function stepMood(dt){const m=nhStimmung(MOODS[moodTo]),k=1-Math.exp(-dt*.35);let c=0;for(const n in m)if(Array.isArray(m[n]))m[n].forEach((v,i)=>{const d=v-mood[n][i];c+=Math.abs(d);mood[n][i]+=d*k});else mood[n]+=(m[n]-mood[n])*k;if(c>.004)setSun(mood.d)}
function moodU(P){const u=P.u;if(u.uHo)gl.uniform3fv(u.uHo,mood.h);if(u.uZe)gl.uniform3fv(u.uZe,mood.z);if(u.uSC)gl.uniform3fv(u.uSC,mood.s);if(u.uA0)gl.uniform3fv(u.uA0,mood.a);if(u.uA1)gl.uniform3fv(u.uA1,mood.b);if(u.uSg)gl.uniform3fv(u.uSg,mood.g);if(u.uFog)gl.uniform1f(u.uFog,mood.f*(1-.88*(SCHALT.nebel||0))*(GF.an?1+.7*sstep(30,200,GF.hoehe):1));if(u.uStr){const s=WS.strom,d=SCHALT.dunkel?0:1;gl.uniform3f(u.uStr,s*WS.netz[0],s*WS.netz[1]*d,s*WS.netz[2]*d)}}
