(function(root){
'use strict';
// Alle Zahlen des Spiels stehen hier.
// step = so viele Millisekunden dauert eine Spielminute (6 Sekunden = 10-faches Tempo).
const CFG={start:50000,price:80,wage:30,capBase:2000,capStore:5000,beds:6,step:6e3,maxAway:8*3600e3,eventEvery:4*3600e3,eventMax:3,size:12,
  buildings:{
    source:{name:'Rohstoffquelle',cost:8000,workers:2,text:'liefert 10 Rohstoff pro Minute'},
    production:{name:'Produktion',cost:12000,workers:4,text:'macht aus 10 Rohstoff 5 Produkte pro Minute'},
    store:{name:'Lager',cost:5000,workers:0,text:'5.000 Plätze mehr'},
    house:{name:'Wohnhaus',cost:6000,workers:0,text:'Platz für 6 Arbeiter'}}};
// Fester Schmuck der Karte: hier kann man nicht bauen.
const forest=new Set('0,0 1,0 2,0 0,1 1,1 0,2 3,0 6,0 0,8 0,9 0,10 0,11 1,11 2,11 1,9 11,11 11,10 10,11 11,8 9,11 4,0 11,6 6,2 4,10'.split(' '));
const water=(x,y)=>(x>=9&&y<=3&&x-y>=7)||(x>=10&&y<=4)||(x===8&&y===0);
const road=(x,y)=>y===6||(x===5&&y>6);
function buildable(key){const[x,y]=key.split(',').map(Number);
  return x>=0&&y>=0&&x<CFG.size&&y<CFG.size&&!water(x,y)&&!road(x,y)&&!forest.has(key)}
const count=(s,t)=>Object.values(s.buildings).filter(b=>b===t).length;
const beds=s=>count(s,'house')*CFG.beds;
const cap=s=>CFG.capBase+count(s,'store')*CFG.capStore;
const needed=s=>Object.values(s.buildings).reduce((n,t)=>n+CFG.buildings[t].workers,0);
const price=(s,now)=>Math.round(CFG.price*(s.boost&&now<s.boost.until?1+s.boost.pct/100:1));
const value=s=>s.money+Object.values(s.buildings).reduce((n,t)=>n+CFG.buildings[t].cost,0)+Math.floor(s.prod)*CFG.price;

function pick(s,events){const list=events||root.UH_EVENTS||(typeof require==='function'?require('./events.js'):[]);
  const free=list.filter(e=>!s.queue.includes(e.id)&&!s.seen.includes(e.id));
  const pool=free.length?free:list.filter(e=>!s.queue.includes(e.id));
  return pool.length?pool[Math.floor(Math.random()*pool.length)].id:null}
function addEvent(s){const id=pick(s);if(!id)return;s.queue.push(id);s.seen=[...s.seen,id].slice(-12)}

function newGame(info,now){const s={v:1,name:info.name,idea:info.idea,rawName:info.raw,prodName:info.product,money:CFG.start,
    buildings:{},workers:0,raw:0,prod:0,last:now,eventAt:now+CFG.eventEvery,queue:[],seen:[],boost:null};addEvent(s);return s}

function build(s,key,type){const b=CFG.buildings[type];
  if(!b||!buildable(key)||s.buildings[key]||s.money<b.cost)return false;
  s.money-=b.cost;s.buildings[key]=type;return true}
function demolish(s,key){const t=s.buildings[key];if(!t)return false;
  delete s.buildings[key];s.money+=CFG.buildings[t].cost/2;s.workers=Math.min(s.workers,beds(s));
  const c=cap(s),have=s.raw+s.prod;if(have>c){s.raw*=c/have;s.prod*=c/have}return true}
function hire(s,d){s.workers=Math.max(0,Math.min(beds(s),s.workers+d));return s.workers}

function minute(s){const wage=s.workers*CFG.wage/60;if(!s.workers||s.money<wage)return;s.money-=wage;
  const n=needed(s),f=n?Math.min(1,s.workers/n):0;
  s.raw+=Math.min(count(s,'source')*f,Math.max(0,cap(s)-s.raw-s.prod));
  const use=Math.min(count(s,'production')*f,s.raw);s.raw-=use;s.prod+=use/2}

// Rechnet die vergangene Zeit nach (in ganzen Spielminuten, höchstens 8 echte Stunden).
function advance(s,now){
  if(now<s.last){s.last=now;s.eventAt=Math.min(s.eventAt,now+CFG.eventEvery);return}
  const passed=Math.floor((now-s.last)/CFG.step),max=CFG.maxAway/CFG.step,n=Math.min(passed,max);
  for(let i=0;i<n;i++)minute(s);
  s.last=passed>max?now:s.last+passed*CFG.step;
  while(now>=s.eventAt&&s.queue.length<CFG.eventMax){addEvent(s);s.eventAt+=CFG.eventEvery}
  if(now>=s.eventAt)s.eventAt=now+CFG.eventEvery}

function sell(s,now){const n=Math.floor(s.prod+1e-9),sum=n*price(s,now);s.prod-=n;s.money+=sum;return sum}

const clamp=(v,m)=>Math.max(-m,Math.min(m,Number(v)||0));
function answer(s,events,i,now){const e=events.find(x=>x.id===s.queue[0]),c=e&&e.choices[i];
  if(!c){if(!e)s.queue.shift();return null}
  const delta=Math.round(value(s)*clamp(c.money,10)/100),before=s.money;
  s.money=Math.max(0,s.money+delta);
  const pct=clamp(c.price,30);if(pct)s.boost={pct,until:now+4*3600e3};
  s.queue.shift();return{money:s.money-before,price:pct,result:c.result}}

function load(text){try{const s=JSON.parse(text),num=v=>Number.isFinite(v);
  if(!s||s.v!==1||![s.money,s.raw,s.prod,s.workers,s.last,s.eventAt].every(num))return null;
  if(typeof s.name!=='string'||!s.buildings||!Array.isArray(s.queue)||!Array.isArray(s.seen))return null;
  if(!Object.entries(s.buildings).every(([k,t])=>CFG.buildings[t]&&buildable(k)))return null;
  return s}catch(e){return null}}

const api={CFG,forest,water,road,buildable,count,beds,cap,needed,price,value,newGame,build,demolish,hire,advance,sell,answer,load};
if(typeof module!=='undefined')module.exports=api;else root.UH=api;
})(typeof window!=='undefined'?window:globalThis);
