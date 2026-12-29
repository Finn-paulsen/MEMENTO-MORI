'use strict';
/* Einrichtung: jedes Haus bekommt Möbel an den Wänden, Deckenlampen und Teppiche. Gestellt wird nur, wo wirklich Platz ist */
const HAEUSER=[];let moebelN=0;
function bauMoebel(){let s=4711;const r=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff},FREI=[[518,618],[1572,512],[1290,876]],frei=(x0,y0,z0,x1,y1,z1)=>{if(FREI.some(([a,b])=>a>=x0-2&&a<=x1+2&&b>=z0-2&&b<=z1+2))return false;for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)if(V[idx(x,y,z)])return false;return true},fest=(x0,y,z0,x1,z1)=>{for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)if(!V[idx(x,y,z)])return false;return true};
  // Stücke: Breite an der Wand, Tiefe, Höhe, Bauteile als [u0,y0,t0,u1,y1,t1,Material], t zählt von der Wand weg
  const ST=[
    [6,9,3,[[0,0,0,5,1,8,WOOD],[0,2,1,5,2,8,WHITE],[0,2,0,5,4,0,NUSS],[1,3,1,4,3,2,WHITE],[0,2,4,5,3,8,[BLUE2,RED,OLIV][0]]]],
    [7,3,11,[[0,0,0,6,10,2,NUSS],[3,1,2,3,9,2,NUSS2],[2,5,2,2,5,2,MESSING],[4,5,2,4,5,2,MESSING]]],
    [8,2,10,[[0,0,0,7,9,1,PLANK],[1,1,1,6,2,1,RED],[1,4,1,4,5,1,BLUE2],[5,4,1,6,5,1,GELB],[1,7,1,3,8,1,OLIV],[4,7,1,6,8,1,LEDER2]]],
    [10,4,5,[[0,0,0,9,1,3,LEDER2],[0,2,0,9,4,0,LEDER2],[0,2,1,0,3,3,LEDER2],[9,2,1,9,3,3,LEDER2],[1,2,1,8,2,3,LEDER]]],
    [11,3,9,[[0,0,0,10,3,2,WHITE],[0,4,0,10,4,2,STEEL],[1,4,1,3,4,1,DUNKEL],[6,5,0,6,5,1,STEEL],[0,7,0,10,8,1,WHITE],[4,1,2,4,2,2,DUNKEL]]],
    [6,3,8,[[0,0,0,0,3,2,NUSS],[5,0,0,5,3,2,NUSS],[0,4,0,5,4,2,NUSS],[2,5,1,4,7,1,DUNKEL],[0,5,1,0,6,1,GLASS]]]];
  for(const[x0,z0,w,d,h,g,wall,roof,t,tuer]of HAEUSER){if(w<14||d<14)continue;const a0=x0+t,b0=z0+t,a1=x0+w-1-t,b1=z0+d-1-t,mx=x0+(w>>1),mz=z0+(d>>1);let k=r()*6|0;
    for(const y of h>19?[g,g+12]:[g]){
      for(const seite of'nswe'){const L=seite==='n'||seite==='s'?a1-a0+1:b1-b0+1;let u=2;while(u<L-6){const S=ST[k%ST.length],[B,T,Hh,P]=S;if(u+B>L-1)break;
          const K=(a,c)=>seite==='n'?[a0+a,b0+c]:seite==='s'?[a0+a,b1-c]:seite==='w'?[a0+c,b0+a]:[a1-c,b0+a],[p,q]=K(u,0),[p2,q2]=K(u+B-1,T+3),X0=Math.min(p,p2),X1=Math.max(p,p2),Z0=Math.min(q,q2),Z1=Math.max(q,q2),mitte=seite==='n'||seite==='s'?mx-a0:mz-b0;
          const vorTuer=y===g&&seite===tuer&&u<mitte+6&&u+B>mitte-6;
          if(vorTuer||!frei(X0,y,Z0,X1,y+Hh+1,Z1)||!fest(X0,y-1,Z0,X1,Z1)){u+=2;continue}
          for(const[c0,e0,f0,c1,e1,f1,m]of P){const[i,j]=K(u+c0,f0),[i2,j2]=K(u+c1,f1);box(Math.min(i,i2),y+e0,Math.min(j,j2),Math.max(i,i2),y+e1,Math.max(j,j2),m)}moebelN++;k+=1+(r()*3|0);u+=B+2+(r()*5|0)}}
      // Teppich, Tisch mit Stühlen und Lampe in der Mitte, wenn der Raum groß genug ist
      if(w>21&&d>17){const X=mx+(tuer==='w'?3:tuer==='e'?-5:0),Z=mz+(tuer==='n'?3:tuer==='s'?-3:0);if(frei(X-7,y,Z-6,X+7,y+6,Z+6)&&fest(X-6,y-1,Z-5,X+6,Z+5)){if(V[idx(X,y-1,Z)]!==CARPET)box(X-6,y-1,Z-4,X+6,y-1,Z+4,CARPET);box(X-3,y+3,Z-1,X+3,y+3,Z+2,PLANK);for(const[a,b]of[[-3,-1],[3,-1],[-3,2],[3,2]])box(X+a,y,Z+b,X+a,y+2,Z+b,WOOD);for(const a of[-5,5]){box(X+a,y,Z,X+a,y+1,Z+1,WOOD);box(X+a+(a<0?0:0),y+2,Z,X+a,y+4,Z+1,WOOD)}box(X,y+4,Z,X,y+4,Z,RED);moebelN++}}
      // Lampe unter der Decke
      let c=y+5;while(c<y+20&&!V[idx(mx,c,mz)])c++;if(c<y+20&&c>y+8&&frei(mx-1,c-3,mz-1,mx+1,c-1,mz+1)){box(mx,c-1,mz,mx,c-1,mz,DUNKEL);box(mx-1,c-2,mz-1,mx+1,c-2,mz+1,GLASS)}}}}
