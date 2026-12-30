(function(){
'use strict';
const N=12,W=72,H=36,OX=460,OY=96,WW=920,WH=600,S=2.5;
// Zeichnet die Insel mit allen Gebäuden auf eine eigene Leinwand.
function render(at,night){
const {forest,water,road}=UH;
const mk=()=>{const e=document.createElement('canvas');e.width=WW*S;e.height=WH*S;const k=e.getContext('2d');k.scale(S,S);return[e,k]};
const[isl,c]=mk(),[lc,L]=mk();
let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647,rr=(a,b)=>a+R()*(b-a);
const P=(x,y,z=0)=>[OX+(x-y)*W/2,OY+(x+y)*H/2-z];
const path=(k,p)=>{k.beginPath();p.forEach((q,i)=>i?k.lineTo(...q):k.moveTo(...q));k.closePath()};
const hide=p=>{L.globalCompositeOperation='destination-out';path(L,p);L.fillStyle='#000';L.fill();L.globalCompositeOperation='source-over'};
const poly=(p,f,h=true)=>{path(c,p);c.fillStyle=f;c.fill();if(h)hide(p)};
const dot=(x,y,rx,ry,f,k=c,a=0)=>{k.beginPath();k.ellipse(x,y,rx,ry,a,0,7);k.fillStyle=f;k.fill()};
const tex=(fn)=>{const t=document.createElement('canvas');t.width=t.height=128;fn(t.getContext('2d'));return t};
const speck=(k,n,cols,s=3)=>{for(let i=0;i<n;i++){k.fillStyle=cols[i%cols.length];k.fillRect(rr(0,128),rr(0,128),rr(1,s),rr(1,s))}};
const brick=(base,mortar)=>tex(k=>{k.fillStyle=mortar;k.fillRect(0,0,128,128);for(let r=0;r<12;r++)for(let i=-1;i<6;i++){k.fillStyle=base[Math.floor(R()*base.length)];k.fillRect(i*24+(r%2)*12+1,r*10.7+1,22,9)}speck(k,300,['#0002','#fff2'])});
const plaster=b=>tex(k=>{k.fillStyle=b;k.fillRect(0,0,128,128);speck(k,900,['#00000012','#ffffff35'],4);k.fillStyle='#5b3d2a';[0,60,122].forEach(x=>k.fillRect(x,0,6,128));[0,62,120].forEach(y=>k.fillRect(0,y,128,6))});
const tiles=cols=>tex(k=>{k.fillStyle=cols[0];k.fillRect(0,0,128,128);for(let r=0;r<10;r++)for(let i=-1;i<10;i++){const x=i*14+(r%2)*7,y=r*13;k.fillStyle=cols[1+Math.floor(R()*3)];k.beginPath();k.moveTo(x,y);k.lineTo(x+13,y);k.lineTo(x+13,y+9);k.arc(x+6.5,y+9,6.5,0,Math.PI);k.closePath();k.fill();k.strokeStyle='#0004';k.stroke()}});
const planks=b=>tex(k=>{for(let i=0;i<10;i++){k.fillStyle=b[i%b.length];k.fillRect(i*13,0,13,128);k.fillStyle='#0004';k.fillRect(i*13,0,1.5,128)}speck(k,500,['#0002','#fff2'],5)});
const T={brickA:brick(['#b9533c','#a84630','#c7634a','#9d3f2d'],'#d9c3ab'),brickS:brick(['#8e3d2e','#7f3427','#9a4836'],'#a99282'),
 wall:plaster('#f6e7c6'),wallS:plaster('#d5bd92'),red:tiles(['#7d2b22','#d0533d','#b93f2f','#e06a4d']),redS:tiles(['#5e2019','#9c3829','#883022','#ab4634']),
 slate:tiles(['#2f4252','#59788e','#496477','#6a8aa0']),slateS:tiles(['#24323f','#40586a','#354959','#4a657a']),wood:planks(['#b98550','#a97542','#c6935d']),woodS:planks(['#8d6238','#7f5630','#976b40'])};
// Flaeche o->o+u (Breite), o->o+v (Hoehe)
const face=(t,o,u,v,clip,shade)=>{const p=clip||[o,[o[0]+u[0],o[1]+u[1]],[o[0]+u[0]+v[0],o[1]+u[1]+v[1]],[o[0]+v[0],o[1]+v[1]]];
 c.save();path(c,p);c.clip();c.transform(u[0]/128,u[1]/128,v[0]/128,v[1]/128,o[0],o[1]);c.drawImage(t,0,0);c.restore();path(c,p);if(shade){c.fillStyle=shade;c.fill()}c.strokeStyle='#0003';c.lineWidth=.7;c.stroke();hide(p)};
const sub=(a,b)=>[b[0]-a[0],b[1]-a[1]];
const box=(x0,y0,x1,y1,z,h,l,r,top)=>{face(l,P(x0,y1,z+h),sub(P(x0,y1),P(x1,y1)),[0,h]);face(r,P(x1,y1,z+h),sub(P(x1,y1),P(x1,y0)),[0,h]);if(top)poly([P(x0,y0,z+h),P(x1,y0,z+h),P(x1,y1,z+h),P(x0,y1,z+h)],top)};
const gable=(x0,y0,x1,y1,z,h,rt,rs,w)=>{const m=(y0+y1)/2,o=.07;
 face(rs,P(x0-o,m,z+h),sub(P(x0,m),P(x1+2*o,m)),sub(P(x0-o,m,z+h),P(x0-o,y0-o,z-2)));
 const tri=[P(x1,y1,z),P(x1,y0,z),P(x1,m,z+h)];face(w,P(x1,y1,z+h),sub(P(x1,y1),P(x1,y0)),[0,h],tri,'#0002');
 face(rt,P(x0-o,m,z+h),sub(P(x0,m),P(x1+2*o,m)),sub(P(x0-o,m,z+h),P(x0-o,y1+o,z-2)));
 c.strokeStyle='#ffd9b0aa';c.lineWidth=2;c.beginPath();c.moveTo(...P(x0-o,m,z+h));c.lineTo(...P(x1+o,m,z+h));c.stroke()};
const lit=[];
const windowAt=(a,b,u,z,w,h,door)=>{const d=sub(a,b),len=Math.hypot(...d),ux=[d[0]/len,d[1]/len],o=[a[0]+d[0]*u,a[1]+d[1]*u-z];
 const q=(m=0)=>[[o[0]-ux[0]*m,o[1]-ux[1]*m-h-m],[o[0]+ux[0]*(w+m),o[1]+ux[1]*(w+m)-h-m],[o[0]+ux[0]*(w+m),o[1]+ux[1]*(w+m)+m],[o[0]-ux[0]*m,o[1]-ux[1]*m+m]];
 poly(q(1.6),'#5b3d2a');if(door){poly(q(),'#7a4a2a');return}poly(q(),'#a9def5');poly([q()[0],q()[1],q()[3]],'#d8f2ff');
 if(night){L.save();L.shadowColor='#ffb640';L.shadowBlur=30;path(L,q());L.fillStyle='#ffd873';L.fill();L.restore();
  L.strokeStyle='#8a4b12';L.lineWidth=1;L.beginPath();const p=q();L.moveTo((p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2);L.lineTo((p[2][0]+p[3][0])/2,(p[2][1]+p[3][1])/2);L.stroke()}};
const smoke=(x,y)=>{for(let i=0;i<6;i++){const X=x+i*i*1.4+i*3,Y=y-i*11,r=5+i*2.3;const gr=c.createRadialGradient(X-r/3,Y-r/3,1,X,Y,r);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(1,'rgba(200,210,225,'+(.55-i*.07)+')');dot(X,Y,r,r,gr)}};
const shadow=(x,y,rx,ry)=>{const[a,b]=P(x,y);dot(a+10,b+3,rx,ry,'#00000033')};
const B={
 house(x,y){shadow(x+.5,y+.5,32,15);box(x+.2,y+.22,x+.8,y+.78,0,24,T.wall,T.wallS);gable(x+.2,y+.22,x+.8,y+.78,24,20,T.red,T.redS,T.wallS);
  const a=P(x+.2,y+.78),b=P(x+.8,y+.78),e=P(x+.8,y+.22);windowAt(a,b,.13,8,7,9);windowAt(a,b,.66,8,7,9);windowAt(a,b,.42,0,7,13,true);windowAt(b,e,.35,8,8,9);
  box(x+.3,y+.34,x+.4,y+.44,30,22,T.brickA,T.brickS,'#4a3a34')},
 factory(x,y){shadow(x+.5,y+.5,42,20);box(x+.1,y+.08,x+.3,y+.28,0,68,T.brickA,T.brickS,'#3a2c28');const s=P(x+.2,y+.18,74);
  box(x+.08,y+.3,x+.92,y+.9,0,30,T.brickA,T.brickS);for(let i=0;i<3;i++){const a=x+.08+i*.28;gable(a,y+.3,a+.28,y+.9,30,13,T.slate,T.slateS,T.brickS)}
  const a=P(x+.08,y+.9),b=P(x+.92,y+.9),e=P(x+.92,y+.3);for(const u of[.07,.3,.53,.76])windowAt(a,b,u,9,7,13);windowAt(b,e,.2,0,11,18,true);windowAt(b,e,.62,11,8,11);smoke(...s)},
 store(x,y){shadow(x+.5,y+.5,40,19);box(x+.12,y+.16,x+.88,y+.84,0,25,T.wood,T.woodS);gable(x+.12,y+.16,x+.88,y+.84,25,17,T.slate,T.slateS,T.woodS);
  const a=P(x+.12,y+.84),b=P(x+.88,y+.84),e=P(x+.88,y+.16);windowAt(a,b,.38,0,12,17,true);windowAt(a,b,.08,10,6,7);windowAt(b,e,.4,9,9,8);
  for(const[dx,dy,z]of[[.9,.88,0],[.74,.94,0],[.86,.9,9]])box(x+dx,y+dy,x+dx+.13,y+dy+.13,z,9,T.wood,T.woodS,'#d3a56d')},
 source(x,y){poly([P(x+.04,y+.04),P(x+.96,y+.04),P(x+.96,y+.96),P(x+.04,y+.96)],'#8a6236');
  for(let i=0;i<9;i++)for(let j=0;j<12;j++){const gx=x+.1+i*.1,gy=y+.1+j*.072;if(gx<x+.52&&gy<y+.52)continue;const[a,b]=P(gx,gy);c.strokeStyle='#c79a2c';c.lineWidth=1.3;c.beginPath();c.moveTo(a,b);c.lineTo(a+rr(-2,2),b-9);c.stroke();dot(a+rr(-2,2),b-10,1.7,3.4,['#f6d35b','#eabf3c','#ffe487'][(i+j)%3])}
  box(x+.14,y+.14,x+.46,y+.46,0,19,T.wood,T.woodS);gable(x+.14,y+.14,x+.46,y+.46,19,13,T.red,T.redS,T.woodS);windowAt(P(x+.14,y+.46),P(x+.46,y+.46),.3,5,6,7)}};
// Erdsockel mit Schichten
for(const[a,b,s]of[[P(0,N),P(N,N),0],[P(N,N),P(N,0),1]]){[[0,7,'#5c9a3a','#4d8431'],[7,22,'#a8713f','#8d5c33'],[22,36,'#7f5230','#6b4428'],[36,46,'#8d8378','#736a61']].forEach(([z0,z1,l,r])=>poly([[a[0],a[1]+z0],[b[0],b[1]+z0],[b[0],b[1]+z1],[a[0],a[1]+z1]],s?r:l));
 for(let i=0;i<140;i++){const t=R(),z=rr(10,44);dot(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+z,rr(1,4),rr(1,2.5),['#c49a6c88','#4a2f1c88','#b7aea488'][i%3])}}
const tile=(x,y)=>[P(x,y),P(x+1,y),P(x+1,y+1),P(x,y+1)];
for(let x=0;x<N;x++)for(let y=0;y<N;y++){const p=tile(x,y);seed=1000+x*97+y*13;c.save();path(c,p);c.clip();const[mx,my]=P(x+.5,y+.5);
 if(water(x,y)){poly(p,'#2f9fd0',false);for(let i=0;i<9;i++){const[a,b]=P(x+R(),y+R());dot(a,b,rr(6,18),rr(2,5),['#58bfe655','#1c7fb455','#9be0f555'][i%3])}
  c.strokeStyle='#e8fbffaa';c.lineWidth=1.2;for(let i=0;i<3;i++){const[a,b]=P(x+rr(.2,.8),y+rr(.2,.8));c.beginPath();c.moveTo(a-7,b);c.quadraticCurveTo(a-3,b-3,a,b);c.quadraticCurveTo(a+3,b+3,a+7,b);c.stroke()}}
 else if(road(x,y)){poly(p,'#8f8578',false);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const[a,b]=P(x+(i+.5+(j%2)*.4)/8,y+(j+.5)/8);dot(a,b,4,2.2,['#cfc4b2','#bdb2a0','#d9cfbd','#aca190'][Math.floor(R()*4)])}}
 else{poly(p,(x+y)%2?'#7cbc4d':'#83c353',false);for(let i=0;i<26;i++){const[a,b]=P(x+R(),y+R());dot(a,b,rr(3,9),rr(1.5,4),['#6aac4140','#a6dc6a45','#5c993a30'][i%3])}
  c.lineWidth=1;for(let i=0;i<34;i++){const[a,b]=P(x+R(),y+R());c.strokeStyle=['#4f8f35','#b4e37a','#66a843'][i%3];c.beginPath();c.moveTo(a-2,b-3);c.lineTo(a,b);c.lineTo(a+2,b-4);c.stroke()}
  if(R()<.25&&!at[x+','+y])for(let i=0;i<5;i++){const[a,b]=P(x+rr(.2,.8),y+rr(.2,.8));dot(a,b,1.8,1.4,['#fff','#ffd84a','#f48fb1'][Math.floor(R()*3)])}}
 c.restore();if(water(x,y))for(const[dx,dy,e0,e1]of[[-1,0,[x,y],[x,y+1]],[0,1,[x,y+1],[x+1,y+1]]]){const nx=x+dx,ny=y+dy;if(nx>=0&&ny<N&&!water(nx,ny)){c.strokeStyle='#efd9a0';c.lineWidth=5;c.beginPath();c.moveTo(...P(...e0));c.lineTo(...P(...e1));c.stroke();c.strokeStyle='#ffffffbb';c.lineWidth=1.5;c.stroke()}}}
const tree=(x,y)=>{const[a,b]=P(x,y),k=rr(.8,1.15),pine=R()<.5;shadow(x,y,15*k,7*k);c.fillStyle='#6d4526';c.fillRect(a-2.5,b-12,5,12);hide([[a-3,b-12],[a+3,b-12],[a+3,b],[a-3,b]]);
 for(let i=0;i<(pine?90:110);i++){let X,Y,t;if(pine){t=R();const w=(1-t)*15*k*(1+.35*((t*4)%1<.5?1:0));X=a+rr(-w,w);Y=b-9-t*36*k}else{const an=rr(0,7),d=Math.sqrt(R())*15*k;X=a+Math.cos(an)*d;Y=b-24*k+Math.sin(an)*d*.85}
  const li=(X-a)<0&&i>35;dot(X,Y,3.6*k,2.8*k,(pine?li?['#3f9a55','#55b266']:['#22683e','#2f7f47']:li?['#86c44a','#a5d95c']:['#4c8c34','#62a53e'])[i%2]);dot(X,Y,3.6*k,2.8*k,'#000',L);
  L.globalCompositeOperation='destination-out';dot(X,Y,3.6*k,2.8*k,'#000',L);L.globalCompositeOperation='source-over'}};
const lamp=(x,y)=>{const[a,b]=P(x,y);c.strokeStyle='#2f3340';c.lineWidth=2.5;c.beginPath();c.moveTo(a,b);c.lineTo(a,b-26);c.stroke();dot(a,b-28,3.5,3.5,'#fff3c4');
 if(night){const gr=L.createRadialGradient(a,b,2,a,b,46);gr.addColorStop(0,'rgba(255,190,80,.5)');gr.addColorStop(1,'rgba(255,190,80,0)');L.save();L.translate(a,b);L.scale(1,.5);L.translate(-a,-b);dot(a,b,46,46,gr,L);L.restore();L.save();L.shadowColor='#ffc457';L.shadowBlur=36;dot(a,b-28,4,4,'#ffeaa0',L);L.restore()}};
for(let d=0;d<2*N;d++)for(let x=0;x<N;x++){const y=d-x,k=x+','+y;if(y<0||y>=N)continue;
 if(forest.has(k)){tree(x+.3,y+.3);tree(x+.75,y+.35);tree(x+.45,y+.75)}
 if(at[k])B[at[k]==='production'?'factory':at[k]](x,y);
 if(y==6&&x%3==1)lamp(x+.5,y+.92);}
if(night){c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(20,30,92,.55)';c.fillRect(0,0,isl.width,isl.height);
 c.globalCompositeOperation='source-over';c.drawImage(lc,0,0);c.restore()}
return isl}
const corners=(x,y)=>[[x,y],[x+1,y],[x+1,y+1],[x,y+1]].map(([a,b])=>[OX+(a-b)*W/2,OY+(a+b)*H/2]);
// Welches Feld liegt an diesem Punkt der Karte?
function tileAt(wx,wy){const dx=(wx-OX)/(W/2),dy=(wy-OY)/(H/2),x=Math.floor((dx+dy)/2),y=Math.floor((dy-dx)/2);
 return x>=0&&y>=0&&x<N&&y<N?x+','+y:null}
window.UHMap={render,tileAt,corners,WW,WH};
})();
