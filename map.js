(function(){
'use strict';
const W=72,H=36,S=2,N=6;
// Zeichnet ein Stück Land (6 x 6 Felder) auf eine eigene Leinwand.
function render(s,cx,cy,night){
const x0=cx*N,y0=cy*N,at=s.buildings,ok=UH.connected(s),net=UH.network(s);
const box0={x:(x0-y0-N)*W/2-70,y:(x0+y0)*H/2-140};box0.w=N*W+140;box0.h=N*H+200;
const OX=-box0.x,OY=-box0.y,WW=box0.w,WH=box0.h;
const key=(x,y)=>x+','+y,gr=(x,y)=>UH.ground(s,key(x,y)),water=(x,y)=>gr(x,y)==='water',road=(x,y)=>UH.isRoad(s,key(x,y));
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
const smoke=()=>{};
const shadow=(x,y,rx,ry)=>{const[a,b]=P(x,y);dot(a+10,b+3,rx,ry,'#00000033')};
// Ein Haus: Wände, Dach, Fenster, Tür und Schornsteine nach Wunsch.
function hall(x,y,o){const x0=x+(o.x0??.14),x1=x+(o.x1??.86),y0=y+(o.y0??.2),y1=y+(o.y1??.82),h=o.h||24,[w,ws]=o.wall,[r,rs]=o.roof;
 box(x0,y0,x1,y1,0,h,w,ws);gable(x0,y0,x1,y1,h,o.rh||17,r,rs,ws);
 const a=P(x0,y1),b=P(x1,y1),e=P(x1,y0);for(const u of o.win||[.12,.68])windowAt(a,b,u,9,7,10);
 windowAt(a,b,.4,0,8,14,true);windowAt(b,e,.4,9,8,9);
 for(const[cx,cy,ch]of o.chimney||[]){box(x+cx,y+cy,x+cx+.12,y+cy+.12,0,ch,T.brickA,T.brickS,'#3a2c28');smoke(...P(x+cx+.06,y+cy+.06,ch+6))}}
const ground=(x,y,f)=>poly([P(x+.04,y+.04),P(x+.96,y+.04),P(x+.96,y+.96),P(x+.04,y+.96)],f);
const rock=(x,y,k,cols)=>{const[a,b]=P(x,y);poly([[a-11*k,b],[a-7*k,b-9*k],[a+1*k,b-13*k],[a+10*k,b-7*k],[a+12*k,b+1*k],[a,b+5*k]],cols[0]);poly([[a-7*k,b-9*k],[a+1*k,b-13*k],[a+10*k,b-7*k],[a,b-4*k]],cols[1])};
const crate=(x,y,z=0)=>box(x,y,x+.12,y+.12,z,9,T.wood,T.woodS,'#d3a56d');
const fence=(x,y)=>{c.strokeStyle='#8d6238';c.lineWidth=2;const q=[[x+.06,y+.94],[x+.94,y+.94],[x+.94,y+.06]];
 for(const h of[5,10]){path(c,q.map(([a,b])=>P(a,b,h)).concat(q.map(([a,b])=>P(a,b,h)).reverse()));c.stroke()}
 for(let i=0;i<=5;i++)for(const[a,b]of[[x+.06+i*.176,y+.94],[x+.94,y+.94-i*.176]]){const[p,q]=P(a,b);c.fillStyle='#7a5230';c.fillRect(p-1.5,q-12,3,12)}};
const stems={getreide:['#c79a2c','#f6d35b'],baumwolle:['#4c8c34','#fdfdfd'],ruebe:['#3f7f2f','#d98cb3'],gemuese:['#3f7f2f','#e8623a'],obst:['#4c8c34','#e23b4e'],kartoffel:['#3f7f2f','#c9a068'],kakao:['#5a7a2a','#8a4a2a'],kaffee:['#2f6b34','#b0302a']};
const piles={stein:['#8d939b','#b9c0c8'],sand:['#d3b56a','#f0d893'],lehm:['#a2603c','#c98258'],erz:['#7a5348','#b0796a'],kohle:['#2b2d33','#4a4e58'],kupfer:['#b4652f','#e8955a'],marmor:['#cfd2d8','#ffffff'],salz:['#d9e4ea','#ffffff'],silber:['#9aa6b4','#e8eef5'],gold:['#c99a1c','#ffdc4a'],oel:['#1c1b22','#3b3947']};
const pair=t=>[t,tex(k=>{k.drawImage(t,0,0);k.fillStyle='#00000040';k.fillRect(0,0,128,128)})];
const logs=b=>pair(tex(k=>{for(let r=0;r<8;r++){const g=k.createLinearGradient(0,r*16,0,r*16+16);g.addColorStop(0,b[0]);g.addColorStop(.4,b[1]);g.addColorStop(1,b[2]);k.fillStyle=g;k.fillRect(0,r*16,128,16)}speck(k,250,['#0003'],7)}));
const stones=(m,cols)=>pair(tex(k=>{k.fillStyle=m;k.fillRect(0,0,128,128);for(let r=0;r<7;r++)for(let i=-1;i<6;i++){k.fillStyle=cols[Math.floor(R()*cols.length)];k.beginPath();k.ellipse(i*26+(r%2)*13+13+rr(-2,2),r*19+10,rr(11,13),rr(7,9),0,0,7);k.fill()}speck(k,500,['#0002','#fff3'])}));
const metal=(a,b)=>pair(tex(k=>{for(let i=0;i<16;i++){const g=k.createLinearGradient(i*8,0,i*8+8,0);g.addColorStop(0,a);g.addColorStop(.5,'#ffffff');g.addColorStop(.6,a);g.addColorStop(1,b);k.fillStyle=g;k.fillRect(i*8,0,8,128)}speck(k,90,['#8a4b2a88'],6)}));
const thatch=(b,cols)=>pair(tex(k=>{k.fillStyle=b;k.fillRect(0,0,128,128);for(let r=0;r<5;r++){for(let i=0;i<150;i++){const x=rr(0,128),y=r*26+rr(0,12);k.strokeStyle=cols[i%cols.length];k.lineWidth=2;k.beginPath();k.moveTo(x,y);k.lineTo(x+rr(-4,4),y+rr(14,22));k.stroke()}k.fillStyle='#0004';k.fillRect(0,r*26+24,128,3)}}));
const stripes=(a,b)=>pair(tex(k=>{for(let i=0;i<10;i++){k.fillStyle=i%2?a:b;k.fillRect(i*13,0,13,128)}speck(k,500,['#0001','#fff3'],4)}));
const tiled=(a,b)=>pair(tex(k=>{k.fillStyle=b;k.fillRect(0,0,128,128);for(let x=0;x<8;x++)for(let y=0;y<8;y++){k.fillStyle=(x+y)%2?a:'#ffffff';k.fillRect(x*16+1,y*16+1,14,14)}}));
const paint=b=>pair(tex(k=>{k.fillStyle=b;k.fillRect(0,0,128,128);speck(k,900,['#00000014','#ffffff30'],4);k.fillStyle='#ffffffcc';k.fillRect(0,0,128,7);k.fillStyle='#00000055';k.fillRect(0,112,128,16)}));
const shingles=cols=>pair(tiles(cols));
const slate=()=>[T.slate,T.slateS],red=()=>[T.red,T.redS],wood=()=>[T.wood,T.woodS],bricks=()=>[T.brickA,T.brickS],plast=()=>[T.wall,T.wallS];
const B={
 house(x,y){hall(x,y,{wall:[plast(),paint('#f2c6b4'),paint('#bcd9ea'),paint('#f7e08c')][(x*3+y)%4],roof:[red(),shingles(['#3b2a4f','#7b5aa6','#69488f','#8d6bb8']),shingles(['#1f4a33','#3f8f62','#347a53','#4aa372']),thatch('#8a6a24',['#e6c35a','#c99f3a','#f2d77e'])][(x+y*3)%4],x0:.2,x1:.8,y0:.22,y1:.78,chimney:[[.28,.32,54]]})},
 store(x,y){hall(x,y,{wall:metal('#8fa3b3','#5d7486'),roof:metal('#c4553f','#8f3526'),win:[.1]});for(const[a,b,z]of[[.84,.86,0],[.68,.88,0],[.8,.87,9]])crate(x+a,y+b,z)},
 sawmill(x,y){ground(x,y,'#9a7a4c');for(let i=0;i<30;i++){const[a,b]=P(x+rr(.1,.9),y+rr(.1,.9));dot(a,b,2,1,'#e6c690')}
  hall(x,y,{wall:logs(['#5a3a20','#c08a4e','#6e4626']),roof:shingles(['#23351f','#4f7a3a','#43692f','#5d8c45']),x0:.1,x1:.62,y0:.12,y1:.62,h:19,rh:13,win:[.12]});
  for(const[a,b,z]of[[.66,.62,0],[.66,.76,0],[.66,.69,7]]){box(x+a,y+b,x+a+.28,y+b+.1,z,7,T.woodS,T.wood,'#c6935d');const[p,q]=P(x+a+.28,y+b+.05,z+3.5);dot(p,q,3,3.5,'#e9c68f')}},
 farm(x,y,m){const[st,head]=stems[m];ground(x,y,'#8a6236');for(let i=0;i<9;i++)for(let j=0;j<12;j++){const gx=x+.1+i*.1,gy=y+.1+j*.072;if(gx<x+.52&&gy<y+.52)continue;const[a,b]=P(gx,gy);
   c.strokeStyle=st;c.lineWidth=1.3;c.beginPath();c.moveTo(a,b);c.lineTo(a+rr(-2,2),b-7);c.stroke();dot(a+rr(-2,2),b-8,2.2,m==='getreide'?3.4:2.2,head)}
  hall(x,y,{wall:stripes('#b8362a','#cc4536'),roof:thatch('#8a6a24',['#e6c35a','#c99f3a','#f2d77e']),x0:.12,x1:.46,y0:.14,y1:.46,h:18,rh:12,win:[]})},
 ranch(x,y,m){ground(x,y,'#9cbf5a');hall(x,y,{wall:stripes('#9c2f25','#f3e6cf'),roof:shingles(['#3a2a1e','#7a5638','#6a4930','#8b6644']),x0:.1,x1:.54,y0:.1,y1:.5,h:19,rh:13,win:[.14]});
  if(m==='honig'){for(const[a,b]of[[.72,.3],[.6,.7],[.3,.74],[.8,.66]]){box(x+a-.07,y+b-.07,x+a+.07,y+b+.07,3,13,T.wood,T.woodS,'#f2c14e');for(let i=0;i<4;i++){const[p,q]=P(x+a,y+b,24);dot(p+rr(-12,12),q+rr(-8,8),1.8,1.5,'#ffd34a')}}fence(x,y);return}
  for(const[a,b]of[[.72,.3],[.6,.7],[.3,.74],[.8,.66]]){const[p,q]=P(x+a,y+b,7),body=m==='eier'?'#fff4d6':m==='leder'?'#a06a42':'#fbfbf7',k=m==='eier'?.6:1;
   c.fillStyle='#4a3a2e';c.fillRect(p-5*k,q,2,6);c.fillRect(p+3*k,q,2,6);dot(p,q,8*k,5.5*k,body);dot(p+8*k,q-4*k,3.6*k,3.4*k,m==='wolle'?'#4a3a2e':body);
   if(m==='milch'){dot(p-2,q-1,3,2.5,'#333');dot(p+4,q+2,2,1.6,'#333')}if(m==='eier')dot(p+6,q-7,1.6,1.6,'#d94a35')}
  fence(x,y)},
 quarry(x,y,m){ground(x,y,'#a99c88');for(const[a,b,k]of[[.2,.2,1.5],[.45,.16,1.2],[.18,.48,1.1],[.5,.45,.8],[.75,.3,1.1],[.7,.65,1.4],[.4,.75,.9]])rock(x+a,y+b,k,piles[m]);
  c.strokeStyle='#5b3d2a';c.lineWidth=3;const[p,q]=P(x+.3,y+.7);c.beginPath();c.moveTo(p,q);c.lineTo(p,q-34);c.lineTo(p+22,q-28);c.lineTo(p+22,q-14);c.stroke();dot(p+22,q-11,5,4,piles[m][1])},
 mine(x,y,m){ground(x,y,'#8a7a64');for(const[a,b,k]of[[.3,.28,2.6],[.55,.22,2],[.25,.55,1.8]])rock(x+a,y+b,k,['#746a5e','#968b7c']);
  hall(x,y,{wall:logs(['#2f2419','#6e5638','#3a2c1d']),roof:metal('#8a6a52','#4f3a2c'),x0:.42,x1:.74,y0:.4,y1:.66,h:17,rh:9,win:[]});const[p,q]=P(x+.58,y+.66);dot(p,q-7,6,8,'#171310');
  for(const[a,b]of[[.8,.78],[.66,.86],[.86,.62]])rock(x+a,y+b,.8,piles[m])},
 fisher(x,y,m){ground(x,y,'#e3cf98');hall(x,y,{wall:stripes('#3f8fc4','#f2f7fa'),roof:shingles(['#123a5a','#2f6f9f','#27608c','#3b81b3']),x0:.14,x1:.58,y0:.16,y1:.58,h:18,rh:12,win:[.14]});
  if(m==='wasser'){box(x+.62,y+.62,x+.86,y+.86,0,12,T.brickA,T.brickS,'#2f9fd0');return}
  box(x+.58,y+.66,x+.96,y+.86,2,4,T.woodS,T.woodS,'#c6935d');const[p,q]=P(x+.3,y+.82);
  c.fillStyle='#a8402f';c.beginPath();c.ellipse(p,q,14,5,.45,0,7);c.fill();dot(p,q-2,9,2.6,'#f0d8a8');for(let i=0;i<3;i++){const[a,b]=P(x+.66+i*.1,y+.76,9);dot(a,b,4,2,'#9fc4d8')}},
 joinery(x,y){hall(x,y,{wall:logs(['#8a5a2c','#e8b877','#a06c3a']),roof:shingles(['#5a2c12','#b5652e','#9f5626','#c67436']),win:[.08,.24,.7]});for(const z of[0,5,10])box(x+.64,y+.86,x+.96,y+.96,z,4,T.wood,T.woodS,'#e0b277')},
 mill(x,y){const w=stones('#8f8a80',['#e4ded0','#d2cbbb','#efeade']),d=thatch('#6e521c',['#d4ae48','#b38a2e','#e8cb6c']);box(x+.28,y+.28,x+.72,y+.72,0,46,w[0],w[1]);gable(x+.28,y+.28,x+.72,y+.72,46,18,d[0],d[1],w[1]);
  windowAt(P(x+.28,y+.72),P(x+.72,y+.72),.34,0,8,14,true);windowAt(P(x+.72,y+.72),P(x+.72,y+.28),.35,24,8,9);
  for(const[a,b]of[[.82,.8],[.72,.9]]){const[m,n]=P(x+a,y+b);dot(m,n-6,6,8,'#efe3c2')}},
 bakery(x,y){hall(x,y,{wall:paint('#e9b872'),roof:shingles(['#4a1f14','#8c3b22','#a34a2a','#7a3019']),chimney:[[.22,.28,58]]});const[p,q]=P(x+.5,y+.82,26);dot(p,q,9,6,'#d99a4e');dot(p,q-1,6,3,'#f2c47c')},
 dairy(x,y){hall(x,y,{wall:tiled('#9fd3e8','#7fa8bd'),roof:metal('#dfe6ec','#9fb0bd'),win:[.08,.24,.7],x1:.72});
  for(const[a,b]of[[.84,.34],[.84,.62]]){const[p,q]=P(x+a,y+b);poly([[p-9,q],[p-9,q-30],[p+9,q-30],[p+9,q]],'#c9d4de');dot(p,q,9,4,'#c9d4de');dot(p,q-30,9,4.5,'#eef3f8')}},
 weaving(x,y){hall(x,y,{wall:stones('#6a4a6e',['#c98fb8','#b87aa8','#d9a3c8']),roof:stripes('#4a2f6e','#6b47a0'),win:[.08,.24,.7],h:28});['#e0624e','#4a90d9','#f2c14e'].forEach((col,i)=>{const[p,q]=P(x+.66+i*.11,y+.92);dot(p,q-4,5,6,col);dot(p,q-9,5,2.5,'#ffffff88')})},
 furnace(x,y){hall(x,y,{wall:stones('#1d1b1f',['#55505a','#45414a','#666070']),roof:metal('#5a5560','#2c2930'),win:[.08,.68],chimney:[[.14,.12,66],[.4,.1,52]],y0:.3,y1:.86});const[p,q]=P(x+.5,y+.86);dot(p,q-6,5,7,'#ff8a2a');dot(p,q-5,2.5,4,'#ffe27a')},
 workshop(x,y){hall(x,y,{wall:metal('#e2a92e','#a87812'),roof:metal('#3f5668','#263745'),h:26,x0:.1,x1:.9});crate(x+.8,y+.86)},
 sweets(x,y){hall(x,y,{wall:stripes('#f48fb1','#fff1f6'),roof:shingles(['#7a1f4a','#e8578f','#d6447d','#f276a6']),win:[.08,.24,.7],chimney:[[.2,.26,52]]});const[p,q]=P(x+.86,y+.9);c.fillStyle='#fff';c.fillRect(p-1.5,q-24,3,24);dot(p,q-28,9,9,'#e8407a');dot(p,q-28,5,5,'#fff');dot(p,q-28,2.5,2.5,'#e8407a')},
 drinks(x,y){hall(x,y,{wall:paint('#5fae7a'),roof:stripes('#e8862a','#f6c04a'),x1:.7,win:[.1,.7]});for(const[a,b]of[[.83,.4],[.83,.66],[.72,.9]]){const[p,q]=P(x+a,y+b);poly([[p-8,q],[p-8,q-18],[p+8,q-18],[p+8,q]],'#a9713f');dot(p,q,8,3.5,'#a9713f');dot(p,q-18,8,3.5,'#d3a56d');c.fillStyle='#5b3d2a';c.fillRect(p-8,q-13,16,2);c.fillRect(p-8,q-5,16,2)}},
 refinery(x,y){ground(x,y,'#8f8f94');for(const[a,b,h]of[[.28,.28,40],[.66,.3,28],[.3,.7,24]]){const[p,q]=P(x+a,y+b);poly([[p-13,q],[p-13,q-h],[p+13,q-h],[p+13,q]],'#b9c4ce');poly([[p+3,q],[p+3,q-h],[p+13,q-h],[p+13,q]],'#8d99a6');dot(p,q,13,6,'#8d99a6');dot(p,q-h,13,6,'#e4ebf1')}box(x+.66,y+.66,x+.76,y+.76,0,64,T.brickA,T.brickS,'#3a2c28');smoke(...P(x+.71,y+.71,70))},
 goldsmith(x,y){hall(x,y,{wall:stones('#3a3d55',['#f1ece0','#ddd6c4','#fbf7ec']),roof:shingles(['#7a5a08','#e2b32c','#c99c1c','#f3c944']),h:28,win:[.1,.68]});const[p,q]=P(x+.5,y+.82,30);poly([[p,q-9],[p+9,q-2],[p,q+10],[p-9,q-2]],'#ffd34a');poly([[p,q-9],[p+9,q-2],[p-9,q-2]],'#fff0a8')},
 shop(x,y){box(x+.16,y+.2,x+.84,y+.6,0,26,T.wood,T.woodS,'#c6935d');for(let i=0;i<6;i++){const a=x+.14+i*.12;poly([P(a,y+.55,30),P(a+.12,y+.55,30),P(a+.12,y+.92,19),P(a,y+.92,19)],i%2?'#fff':'#d8342c')}
  for(const a of[.15,.85]){const[p,q]=P(x+a,y+.9);c.fillStyle='#5b3d2a';c.fillRect(p-1.5,q-19,3,19)}box(x+.22,y+.7,x+.78,y+.84,0,9,T.wood,T.woodS,'#e0b277');['#e8623a','#f6d35b','#86c44a','#e23b4e'].forEach((col,i)=>{const[p,q]=P(x+.3+i*.14,y+.77,11);dot(p,q,4,3.5,col)})},
 own(x,y){const w=paint('#2f5f9e'),d=shingles(['#7a5a08','#f0c030','#dca81c','#ffd44a']);box(x+.08,y+.3,x+.92,y+.9,0,30,w[0],w[1]);box(x+.1,y+.08,x+.3,y+.28,0,68,T.brickA,T.brickS,'#3a2c28');const s=P(x+.2,y+.18,74);
  for(let i=0;i<3;i++){const a=x+.08+i*.28;gable(a,y+.3,a+.28,y+.9,30,13,d[0],d[1],w[1])}
  const a=P(x+.08,y+.9),b=P(x+.92,y+.9),e=P(x+.92,y+.3);for(const u of[.07,.3,.53,.76])windowAt(a,b,u,9,7,13);windowAt(b,e,.2,0,11,18,true);windowAt(b,e,.62,11,8,11);smoke(...s);
  const[p,q]=P(x+.5,y+.6,66);c.strokeStyle='#5b3d2a';c.lineWidth=2;c.beginPath();c.moveTo(p,q+22);c.lineTo(p,q);c.stroke();poly([[p,q],[p+20,q+5],[p,q+11]],'#ffd34a')}};
// Vier Felder Dorf: kleine Häuser und ein Kirchturm. Die Münze zeigt: Weg zum Lager steht.
function village(x,y){const a=x-x0-2,b=y-y0-2;
 if(a===0&&b===0){box(x+.3,y+.3,x+.66,y+.66,0,54,T.wall,T.wallS);gable(x+.3,y+.3,x+.66,y+.66,54,24,T.slate,T.slateS,T.wallS);windowAt(P(x+.3,y+.66),P(x+.66,y+.66),.3,32,7,11);windowAt(P(x+.3,y+.66),P(x+.66,y+.66),.3,0,8,14,true);
  if(ok.includes(cx+','+cy)){const[p,q]=P(x+.48,y+.48,100);dot(p,q,10,10,'#b07d12');dot(p,q,8,8,'#ffd34a');c.fillStyle='#8a5a12';c.font='bold 12px sans-serif';c.textAlign='center';c.fillText('€',p,q+4)}return}
 hall(x,y,{wall:(a+b)%2?plast():bricks(),roof:a?red():slate(),x0:.08,x1:.54,y0:.1,y1:.5,h:17,rh:12,win:[.1]});
 hall(x,y,{wall:plast(),roof:a?slate():red(),x0:.46,x1:.92,y0:.5,y1:.9,h:17,rh:12,win:[.1]})}
// Rotes Zeichen: hier fehlt der Weg zum Lager.
const warn=(x,y)=>{const[a,b]=P(x+.5,y+.5,88);dot(a,b,11,11,'#fff');dot(a,b,9,9,'#d8342c');c.fillStyle='#fff';c.font='bold 14px sans-serif';c.textAlign='center';c.fillText('!',a,b+5)};
const stars=(x,y,n)=>{const[a,b]=P(x+.5,y+.5,70);for(let i=0;i<n;i++){const X=a+(i-(n-1)/2)*12;c.beginPath();for(let k=0;k<10;k++){const r=k%2?3:6.5,t=k*Math.PI/5-Math.PI/2;c.lineTo(X+Math.cos(t)*r,b+Math.sin(t)*r)}c.closePath();c.fillStyle='#ffd34a';c.strokeStyle='#8a5a12';c.lineWidth=1;c.stroke();c.fill()}};
// Erdsockel nur dort, wo kein weiteres Land anschließt
const soil=(a,b,side)=>{[[0,7,'#5c9a3a','#4d8431'],[7,22,'#a8713f','#8d5c33'],[22,36,'#7f5230','#6b4428'],[36,46,'#8d8378','#736a61']].forEach(([z0,z1,l,r])=>poly([[a[0],a[1]+z0],[b[0],b[1]+z0],[b[0],b[1]+z1],[a[0],a[1]+z1]],side?r:l));
 for(let i=0;i<70;i++){const t=R(),z=rr(10,44);dot(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+z,rr(1,4),rr(1,2.5),['#c49a6c88','#4a2f1c88','#b7aea488'][i%3])}};
if(!UH.owned(s,cx+','+(cy+1)))soil(P(x0,y0+N),P(x0+N,y0+N),0);
if(!UH.owned(s,(cx+1)+','+cy))soil(P(x0+N,y0+N),P(x0+N,y0),1);
const tile=(x,y)=>[P(x,y),P(x+1,y),P(x+1,y+1),P(x,y+1)];
for(let x=x0;x<x0+N;x++)for(let y=y0;y<y0+N;y++){const p=tile(x,y);seed=1000+(x+500)*97+(y+500)*13;c.save();path(c,p);c.clip();const[mx,my]=P(x+.5,y+.5);
 if(water(x,y)){poly(p,'#2f9fd0',false);for(let i=0;i<9;i++){const[a,b]=P(x+R(),y+R());dot(a,b,rr(6,18),rr(2,5),['#58bfe655','#1c7fb455','#9be0f555'][i%3])}
  c.strokeStyle='#e8fbffaa';c.lineWidth=1.2;for(let i=0;i<3;i++){const[a,b]=P(x+rr(.2,.8),y+rr(.2,.8));c.beginPath();c.moveTo(a-7,b);c.quadraticCurveTo(a-3,b-3,a,b);c.quadraticCurveTo(a+3,b+3,a+7,b);c.stroke()}}
 else if(road(x,y)){poly(p,'#8f8578',false);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const[a,b]=P(x+(i+.5+(j%2)*.4)/8,y+(j+.5)/8);dot(a,b,4,2.2,['#cfc4b2','#bdb2a0','#d9cfbd','#aca190'][Math.floor(R()*4)])}}
 else{poly(p,(x+y)%2?'#7cbc4d':'#83c353',false);for(let i=0;i<26;i++){const[a,b]=P(x+R(),y+R());dot(a,b,rr(3,9),rr(1.5,4),['#6aac4140','#a6dc6a45','#5c993a30'][i%3])}
  c.lineWidth=1;for(let i=0;i<34;i++){const[a,b]=P(x+R(),y+R());c.strokeStyle=['#4f8f35','#b4e37a','#66a843'][i%3];c.beginPath();c.moveTo(a-2,b-3);c.lineTo(a,b);c.lineTo(a+2,b-4);c.stroke()}
  if(R()<.25&&!at[x+','+y])for(let i=0;i<5;i++){const[a,b]=P(x+rr(.2,.8),y+rr(.2,.8));dot(a,b,1.8,1.4,['#fff','#ffd84a','#f48fb1'][Math.floor(R()*3)])}}
 c.restore();if(water(x,y))for(const[dx,dy,e0,e1]of[[-1,0,[x,y],[x,y+1]],[0,1,[x,y+1],[x+1,y+1]]]){const nx=x+dx,ny=y+dy;if(gr(nx,ny)&&!water(nx,ny)){c.strokeStyle='#efd9a0';c.lineWidth=5;c.beginPath();c.moveTo(...P(...e0));c.lineTo(...P(...e1));c.stroke();c.strokeStyle='#ffffffbb';c.lineWidth=1.5;c.stroke()}}}
const tree=(x,y)=>{const[a,b]=P(x,y),k=rr(.8,1.15),pine=R()<.5;shadow(x,y,15*k,7*k);c.fillStyle='#6d4526';c.fillRect(a-2.5,b-12,5,12);hide([[a-3,b-12],[a+3,b-12],[a+3,b],[a-3,b]]);
 for(let i=0;i<(pine?90:110);i++){let X,Y,t;if(pine){t=R();const w=(1-t)*15*k*(1+.35*((t*4)%1<.5?1:0));X=a+rr(-w,w);Y=b-9-t*36*k}else{const an=rr(0,7),d=Math.sqrt(R())*15*k;X=a+Math.cos(an)*d;Y=b-24*k+Math.sin(an)*d*.85}
  const li=(X-a)<0&&i>35;dot(X,Y,3.6*k,2.8*k,(pine?li?['#3f9a55','#55b266']:['#22683e','#2f7f47']:li?['#86c44a','#a5d95c']:['#4c8c34','#62a53e'])[i%2]);dot(X,Y,3.6*k,2.8*k,'#000',L);
  L.globalCompositeOperation='destination-out';dot(X,Y,3.6*k,2.8*k,'#000',L);L.globalCompositeOperation='source-over'}};
const lamp=(x,y)=>{const[a,b]=P(x,y);c.strokeStyle='#2f3340';c.lineWidth=2.5;c.beginPath();c.moveTo(a,b);c.lineTo(a,b-26);c.stroke();dot(a,b-28,3.5,3.5,'#fff3c4');
 if(night){const gr=L.createRadialGradient(a,b,2,a,b,46);gr.addColorStop(0,'rgba(255,190,80,.5)');gr.addColorStop(1,'rgba(255,190,80,0)');L.save();L.translate(a,b);L.scale(1,.5);L.translate(-a,-b);dot(a,b,46,46,gr,L);L.restore();L.save();L.shadowColor='#ffc457';L.shadowBlur=36;dot(a,b-28,4,4,'#ffeaa0',L);L.restore()}};
for(let d=0;d<2*N;d++)for(let i=0;i<N;i++){if(d-i<0||d-i>=N)continue;const x=x0+i,y=y0+d-i,k=key(x,y),g=gr(x,y);seed=5000+(x+500)*131+(y+500)*17;
 if(g==='village')village(x,y);
 if(g==='forest'&&!at[k]&&!s.roads[k]){tree(x+.3,y+.3);tree(x+.75,y+.35);tree(x+.45,y+.75)}
 const h=at[k];if(h){B[h.type](x,y,h.makes);if(h.level>1)stars(x,y,h.level);
  if((h.makes||h.type==='shop')&&!UH.linked(s,k,net))warn(x,y)}
 if(g==='road'&&y===6&&x%3===1)lamp(x+.5,y+.92);}
if(night){c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(20,30,92,.55)';c.fillRect(0,0,isl.width,isl.height);
 c.globalCompositeOperation='source-over';c.drawImage(lc,0,0);c.restore()}
return{img:isl,...box0}}
const P0=(x,y)=>[(x-y)*W/2,(x+y)*H/2];
const corners=(x,y,n=1)=>[[x,y],[x+n,y],[x+n,y+n],[x,y+n]].map(([a,b])=>P0(a,b));
// Welches Feld liegt an diesem Punkt der Karte?
const tileAt=(wx,wy)=>{const dx=wx/(W/2),dy=wy/(H/2);return Math.floor((dx+dy)/2)+','+Math.floor((dy-dx)/2)};
// Ändert sich dieser Text, muss das Stück neu gezeichnet werden.
function stamp(s,cx,cy,night){const c=cx+','+cy,mine=o=>Object.entries(o).filter(([k])=>UH.chunkOf(k)===c);
 const net=UH.network(s);
 return JSON.stringify([night,mine(s.buildings),mine(s.roads),mine(s.buildings).map(([k])=>UH.linked(s,k,net)),UH.connected(s).includes(c),[[1,0],[0,1],[-1,0],[0,-1]].map(([a,b])=>UH.owned(s,(cx+a)+','+(cy+b)))])}
// ---------- Bewegungen: werden bei jedem Bild über die Karte gemalt ----------
const CHIMNEYS={house:[[.34,.38,60]],bakery:[[.28,.34,64]],furnace:[[.2,.18,72],[.46,.16,58]],sweets:[[.26,.32,58]],refinery:[[.71,.71,70]],own:[[.2,.18,74]]};
function animate(g,key,type,on,t,dark){const[x,y]=UH.xy(key);
 const P=(u,v,z=0)=>[(x+u-y-v)*W/2,(x+u+y+v)*H/2-z];
 const dot=(p,r,f,ry=r)=>{g.beginPath();g.ellipse(p[0],p[1],r,ry,0,0,7);g.fillStyle=f;g.fill()};
 const line=(a,b,col,w)=>{g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=col;g.lineWidth=w;g.stroke()};
 const loop=(speed,shift=0)=>(t*speed+shift)%1;
 const gear=(p,r,a,col)=>{for(let i=0;i<8;i++){const w=a+i*Math.PI/4;dot([p[0]+Math.cos(w)*r,p[1]+Math.sin(w)*r],r*.32,col)}dot(p,r*.9,col);dot(p,r*.35,'#40586a')};
 // Diese Teile gibt es immer, sie drehen sich nur, wenn gearbeitet wird.
 if(type==='mill'){const c=P(.5,.74,40),turn=on?t*1.8:0;for(let i=0;i<4;i++){const a=i*Math.PI/2+.5+turn,ux=Math.cos(a),uy=Math.sin(a);
   g.beginPath();g.moveTo(...c);g.lineTo(c[0]+ux*30,c[1]+uy*30);g.lineTo(c[0]+ux*30-uy*9,c[1]+uy*30+ux*9);g.lineTo(c[0]+ux*8-uy*9,c[1]+uy*8+ux*9);g.closePath();g.fillStyle=dark?'#8d8aa6':'#f4ead2';g.fill();line(c,[c[0]+ux*30,c[1]+uy*30],'#5b3d2a',1.5)}dot(c,3.5,'#5b3d2a')}
 if(type==='workshop')gear(P(.9,.5,30),9,on?t*2:0,dark?'#8d93a8':'#dfe5ec');
 if(!on)return;
 for(const[u,v,z]of CHIMNEYS[type]||[])for(let i=0;i<5;i++){const f=loop(.35,i/5),p=P(u,v,z);
   dot([p[0]+f*26+Math.sin(f*6+i)*3,p[1]-f*52],4+f*9,`rgba(${type==='furnace'||type==='refinery'?'190,190,200':'240,244,250'},${(dark?.4:.85)*(1-f)})`)}
 const rise=(u,v,z,col,n,h,r)=>{for(let i=0;i<n;i++){const f=loop(.6,i/n),p=P(u,v,z);g.globalAlpha=1-f;dot([p[0]+Math.sin(f*7+i*2)*5,p[1]-f*h],r,col);g.globalAlpha=1}};
 const sparkle=(u,v,z,col)=>{for(let i=0;i<3;i++){const f=loop(.8,i/3),p=P(u+[-.3,.25,0][i],v+[.1,-.2,.3][i],z+[0,14,-6][i]),r=Math.sin(f*Math.PI)*7;line([p[0]-r,p[1]],[p[0]+r,p[1]],col,2);line([p[0],p[1]-r],[p[0],p[1]+r],col,2)}};
 if(type==='sawmill'){const c=P(.42,.8,10),a=t*9;gear(c,9,a,'#cfd6dd');for(let i=0;i<6;i++){const f=loop(1.4,i/6);dot([c[0]+(i%2?1:-1)*f*20,c[1]-Math.sin(f*Math.PI)*16],2,'#f0cf94')}}
 if(type==='farm')for(let i=0;i<7;i++){const f=loop(.45,i/7),p=P(.55+(i%3)*.15,.35+(i%4)*.14,10+f*26);g.globalAlpha=1-f;dot([p[0]+Math.sin(t*3+i)*4,p[1]],2.6,'#fff3a0');g.globalAlpha=1}
 if(type==='ranch')rise(.6,.6,18,'#ff6f91',3,26,3.5);
 if(type==='quarry'){const p=P(.3,.7),d=(Math.sin(t*2)+1)*9;line([p[0]+22,p[1]-28],[p[0]+22,p[1]-22+d],'#3a2a1a',2);dot([p[0]+22,p[1]-18+d],7,'#8d939b',5);rise(.45,.3,6,'#d8d2c4',4,18,3)}
 if(type==='mine'){const f=Math.sin(t*1.4)*.5+.5,u=.58,v=.68+f*.28,c=P(u,v,8);line(P(u-.07,.66,1),P(u-.07,.99,1),'#4a4038',2);line(P(u+.07,.66,1),P(u+.07,.99,1),'#4a4038',2);
   g.fillStyle='#6b4a32';g.fillRect(c[0]-9,c[1]-6,18,11);dot([c[0]-4,c[1]-8],4,'#2b2d33');dot([c[0]+4,c[1]-7],4,'#c99a1c');dot([c[0]-5,c[1]+6],3,'#222');dot([c[0]+5,c[1]+6],3,'#222')}
 if(type==='fisher'){const c=P(.85,.95,0),b=Math.sin(t*3)*2.5,f=loop(.7);g.beginPath();g.ellipse(c[0],c[1]+3,4+f*14,2+f*6,0,0,7);g.strokeStyle=`rgba(255,255,255,${1-f})`;g.lineWidth=1.5;g.stroke();
   line(P(.7,.8,18),[c[0],c[1]+b],'#3a2a1a',1);dot([c[0],c[1]+b],3.5,'#e23b4e')}
 if(type==='joinery'){const c=P(.8,.9,26),a=-1.2+Math.abs(Math.sin(t*6))*1.3,e=[c[0]+Math.cos(a)*15,c[1]+Math.sin(a)*15];line(c,e,'#7a5230',3);line([e[0]-Math.sin(a)*6,e[1]+Math.cos(a)*6],[e[0]+Math.sin(a)*6,e[1]-Math.cos(a)*6],'#9aa4ad',6)}
 if(type==='weaving')['#e0624e','#4a90d9','#f2c14e'].forEach((col,i)=>{const p=P(.66+i*.11,.92,10),a=t*5+i*2;line([p[0]-Math.cos(a)*5,p[1]-Math.sin(a)*2],[p[0]+Math.cos(a)*5,p[1]+Math.sin(a)*2],'#fff',2);rise(.66+i*.11,.92,16,col,2,16,2)});
 if(type==='dairy')rise(.84,.48,36,'#ffffff',5,30,4);
 if(type==='drinks')rise(.8,.55,22,'#ffd66a',6,34,3);
 if(type==='goldsmith')sparkle(.5,.6,40,'#fff2a8');
 if(type==='own')sparkle(.5,.6,66,'#ffd34a');
 if(type==='store')sparkle(.5,.6,40,'#ffffff');
 if(type==='shop'){for(let i=0;i<2;i++){const f=loop(.55,i/2),p=P(.4+i*.3,.7,30+f*30);g.globalAlpha=1-f;dot(p,7,'#b07d12');dot(p,5.5,'#ffd34a');g.fillStyle='#8a5a12';g.font='bold 9px sans-serif';g.textAlign='center';g.fillText('€',p[0],p[1]+3);g.globalAlpha=1}}}
window.UHMap={render,stamp,animate,tileAt,corners};
})();
