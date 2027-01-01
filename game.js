(function(root){
'use strict';
// Alle Zahlen des Spiels stehen hier.
// step = so viele Millisekunden dauert eine Spielminute (6 Sekunden = 10-faches Tempo).
// Branchen, in die die KI eine Geschäftsidee einordnen darf.
const BRANCHES={essen:'Essen',getraenke:'Getränke',kleidung:'Kleidung',moebel:'Möbel und Holz',technik:'Technik',fahrzeuge:'Fahrzeuge',spielzeug:'Spielzeug',sonstiges:'Sonstiges'};
// Geld gibt es etwa so schwer wie in Kursheld (dort höchstens 2.000 € am Tag mit Vokabeln).
// dayLimit = höchstens so viel verdient man an einem Tag; eventEuro = Euro je „Prozent“ eines Ereignisses.
const CFG={start:10000,dayLimit:2000,eventEuro:20,capBase:1000,capStore:2000,beds:6,step:6e3,maxAway:8*3600e3,eventEvery:30*60e3,eventMax:5,shopBonus:10,shopMax:100,maxProducts:5,size:12,maxLevel:3,
  value:2.2,ownValue:2.6,
  chunk:6,landCost:2000,depCost:4000,maxDeps:6,truckCost:600,truckLoad:50,truckTime:5,maxTrucks:20,shopCost:800,roadCost:40,villageBuys:5};
// Diese Waren kaufen Dörfer.
const consumer=['brot','kuchen','kekse','spielzeug','moebel','kleidung','schuhe','tasche','kaese','joghurt','konserven','chips','saft','cappuccino','schokolade','marmelade','pralinen','lebkuchen','own'];

// Grundstoffe: [Name, Verkaufspreis]
const goods={};
const raw={holz:['Holz',22],laub:['Laub',8],harz:['Harz',30],
 getreide:['Getreide',20],baumwolle:['Baumwolle',24],ruebe:['Zuckerrüben',20],gemuese:['Gemüse',23],
 milch:['Milch',22],eier:['Eier',24],wolle:['Wolle',26],
 stein:['Stein',18],sand:['Sand',16],lehm:['Lehm',18],
 erz:['Eisenerz',28],kohle:['Kohle',24],kupfer:['Kupfer',32],
 fisch:['Fisch',28],wasser:['Wasser',10],
 obst:['Obst',24],kartoffel:['Kartoffeln',19],kakao:['Kakao',32],kaffee:['Kaffeebohnen',30],
 kautschuk:['Kautschuk',30],honig:['Honig',32],leder:['Leder',34],marmor:['Marmor',36],salz:['Salz',15],
silber:['Silber',38],gold:['Gold',48],oel:['Erdöl',34]};
for(const[id,[name,price]]of Object.entries(raw))goods[id]={name,price};
// Waren: [Name, Zutat, Zutat]. Aus 2 Zutaten wird 1 Ware. Reihenfolge: Zutaten zuerst.
const made={bretter:['Bretter','holz','holz'],papier:['Papier','holz','wasser'],moebel:['Möbel','bretter','bretter'],
 mehl:['Mehl','getreide','getreide'],zucker:['Zucker','ruebe','ruebe'],
 brot:['Brot','mehl','wasser'],kuchen:['Kuchen','mehl','zucker'],kekse:['Kekse','mehl','eier'],
 kaese:['Käse','milch','milch'],joghurt:['Joghurt','milch','zucker'],konserven:['Konserven','fisch','gemuese'],
 stoff:['Stoff','baumwolle','baumwolle'],garn:['Garn','wolle','wolle'],kleidung:['Kleidung','stoff','garn'],
 glas:['Glas','sand','kohle'],ziegel:['Ziegel','lehm','kohle'],eisen:['Eisen','erz','kohle'],draht:['Kupferdraht','kupfer','kohle'],
 saft:['Saft','obst','wasser'],marmelade:['Marmelade','obst','zucker'],chips:['Chips','kartoffel','salz'],
 roestkaffee:['Röstkaffee','kaffee','kaffee'],cappuccino:['Cappuccino','roestkaffee','milch'],
 schokolade:['Schokolade','kakao','zucker'],pralinen:['Pralinen','schokolade','honig'],lebkuchen:['Lebkuchen','mehl','honig'],
 schuhe:['Schuhe','leder','kautschuk'],tasche:['Taschen','leder','stoff'],
 benzin:['Benzin','oel','oel'],plastik:['Plastik','oel','kohle'],reifen:['Reifen','kautschuk','kautschuk'],
 schmuck:['Schmuck','gold','silber'],besteck:['Besteck','silber','eisen'],statue:['Statuen','marmor','marmor'],
 werkzeug:['Werkzeug','eisen','holz'],maschinen:['Maschinen','eisen','draht'],fenster:['Fenster','glas','bretter'],
 lampen:['Lampen','glas','draht'],farbe:['Farbe','harz','wasser'],spielzeug:['Spielzeug','bretter','farbe'],haeuser:['Fertighäuser','ziegel','fenster'],
 uhr:['Uhren','gold','glas'],handy:['Handys','plastik','draht'],auto:['Autos','maschinen','reifen']};
for(const[id,[name,a,b]]of Object.entries(made))goods[id]={name,in:[a,b],price:Math.round((goods[a].price+goods[b].price)*CFG.value)};

// where: 'grass' = Wiese, 'forest' = Waldfeld, 'shore' = Wiese direkt am Wasser
const B=(name,cost,workers,where,makes,text)=>({name,cost,workers,where,makes,text});
const buildings={
 sawmill:B('Sägewerk',1400,2,'forest',['holz','laub','harz','kautschuk']),
 farm:B('Bauernhof',1200,2,'grass',['getreide','baumwolle','ruebe','gemuese','obst','kartoffel','kakao','kaffee']),
 ranch:B('Viehhof',1400,2,'grass',['milch','eier','wolle','honig','leder']),
 quarry:B('Steinbruch',1200,2,'grass',['stein','sand','lehm','marmor','salz']),
 mine:B('Bergwerk',1800,3,'grass',['erz','kohle','kupfer','silber','gold','oel']),
 fisher:B('Fischerhütte',1200,2,'shore',['fisch','wasser']),
 joinery:B('Schreinerei',2200,3,'grass',['bretter','papier','moebel','spielzeug']),
 mill:B('Mühle',2000,3,'grass',['mehl','zucker']),
 bakery:B('Bäckerei',2400,4,'grass',['brot','kuchen','kekse']),
 dairy:B('Lebensmittelwerk',2600,4,'grass',['kaese','joghurt','konserven','chips']),
 weaving:B('Weberei',2400,4,'grass',['stoff','garn','kleidung','schuhe','tasche']),
 furnace:B('Schmelze',2800,4,'grass',['eisen','glas','ziegel','draht','farbe']),
 workshop:B('Werkstatt',3600,5,'grass',['werkzeug','maschinen','fenster','lampen','haeuser','handy','auto']),
 sweets:B('Süßwarenfabrik',2600,4,'grass',['schokolade','marmelade','pralinen','lebkuchen']),
 drinks:B('Getränkefabrik',2400,4,'grass',['saft','roestkaffee','cappuccino']),
 refinery:B('Raffinerie',3400,5,'grass',['benzin','plastik','reifen']),
 goldsmith:B('Goldschmiede',3800,4,'grass',['schmuck','besteck','uhr','statue']),
 own:B('Deine Fabrik',4000,5,'grass',['own'],'macht dein eigenes Produkt aus 2 Waren deiner Wahl'),
 shop:B('Laden',CFG.shopCost,0,'grass',null,'hier verkaufst du deine Waren, braucht einen Weg zum Lager'),
 store:B('Lager',1000,0,'grass',null,'mehr Platz für jede Ware'),
 house:B('Wohnhaus',1200,0,'grass',null,'Platz für Arbeiter')};
CFG.buildings=buildings;CFG.goods=goods;

// Abteilungen: Jede hat eine eigene Karte mit eigenem Lager. Der Typ bestimmt, was man dort bauen darf.
// Der Hauptsitz ist der Spielstand selbst (dort ist alles erlaubt). Lager und Wohnhaus gehen überall.
const DEPS={roh:{title:'Grundstoffe',allowed:['sawmill','farm','ranch','quarry','mine','fisher']},
 verarbeitung:{title:'Verarbeitung',allowed:['joinery','mill','bakery','dairy','weaving','furnace','workshop','sweets','drinks','refinery','goldsmith','own']},
 verkauf:{title:'Verkauf',allowed:['shop']}};
const allowed=(s,type)=>!s.type||type==='store'||type==='house'||DEPS[s.type].allowed.includes(type);
const OWN_FIELDS=['buildings','lands','roads','seed','inv','type'];
const rootOf=s=>s.root||s;
// Sicht auf eine Abteilung: Karte und Lager gehören ihr, alles andere (Geld, Arbeiter, Produkte) der Firma.
function site(s,i){s=rootOf(s);const d=i&&(s.deps||[])[i-1];if(!d)return s;
  return new Proxy(s,{get:(t,k)=>k==='root'?t:k==='dep'?i:OWN_FIELDS.includes(k)?d[k]:t[k],set:(t,k,v)=>{(OWN_FIELDS.includes(k)?d:t)[k]=v;return true}})}
const sites=s=>{s=rootOf(s);return[s,...(s.deps||[]).map((d,i)=>site(s,i+1))]};
const depName=(s,i)=>{s=rootOf(s);return i?s.deps[i-1].name:s.hqName||'Hauptsitz'};
const cleanName=v=>String(v).trim().slice(0,20);
function addDep(s,type,name){name=cleanName(name);s=rootOf(s);s.deps=s.deps||[];
  if(!DEPS[type]||!name||s.deps.length>=CFG.maxDeps||s.money<CFG.depCost)return 0;s.money-=CFG.depCost;
  s.deps.push({type,name,buildings:{},lands:[],roads:{},seed:Math.floor(Math.random()*1e9),inv:{}});return s.deps.length}
function renameDep(s,i,name){name=cleanName(name);s=rootOf(s);if(!name)return false;
  if(!i)s.hqName=name;else if((s.deps||[])[i-1])s.deps[i-1].name=name;else return false;return true}
// LKWs fahren ihre Strecke immer wieder: 50 Waren alle 5 Spielminuten, von einem Lager ins andere.
const knownWare=(s,id)=>!!goods[id]||ownIds(s).includes(id);
const validRoute=(s,from,to,ware)=>from!==to&&[from,to].every(i=>Number.isInteger(i)&&i>=0&&i<=(s.deps||[]).length)&&knownWare(s,ware);
function addTruck(s,from,to,ware){s=rootOf(s);s.trucks=s.trucks||[];
  if(!validRoute(s,from,to,ware)||s.trucks.length>=CFG.maxTrucks||s.money<CFG.truckCost)return false;s.money-=CFG.truckCost;s.trucks.push({from,to,ware,t:0,load:0});return true}
function removeTruck(s,n){s=rootOf(s);const t=(s.trucks||[])[n];if(!t)return false;const from=site(s,t.from);
  if(t.load)from.inv[t.ware]=Math.min(cap(from),(from.inv[t.ware]||0)+t.load);s.trucks.splice(n,1);s.money+=CFG.truckCost/2;return true}
const hasStore=s=>Object.values(s.buildings).some(b=>b.type==='store');
// 'kein-lager', 'wartet' (nichts zu laden oder Ziel voll) oder 'faehrt'
function truckState(s,t){if(t.load)return'faehrt';const from=site(s,t.from),to=site(s,t.to);
  if(!hasStore(from)||!hasStore(to))return'kein-lager';return'wartet'}
function driveTrucks(s,views){for(const t of s.trucks||[]){const from=views[t.from],to=views[t.to];
  if(t.load&&++t.t>=CFG.truckTime){const q=Math.min(t.load,Math.max(0,cap(to)-(to.inv[t.ware]||0)));to.inv[t.ware]=(to.inv[t.ware]||0)+q;t.load-=q;t.t=t.load?CFG.truckTime:0}
  if(!t.load&&hasStore(from)&&hasStore(to)){const q=Math.floor(Math.min(CFG.truckLoad,(from.inv[t.ware]||0)+1e-9,cap(to)-(to.inv[t.ware]||0)));
    if(q>0){from.inv[t.ware]-=q;t.load=q;t.t=0}}}}

// Die Startinsel hat feste Teile. Neues Land (6 x 6 Felder) wird aus einer Zufallszahl erzeugt.
const forest=new Set('0,0 1,0 2,0 0,1 1,1 0,2 3,0 6,0 0,8 0,9 0,10 0,11 1,11 2,11 1,9 11,11 11,10 10,11 11,8 9,11 4,0 11,6 6,2 4,10'.split(' '));
const startWater=(x,y)=>(x>=9&&y<=3&&x-y>=7)||(x>=10&&y<=4)||(x===8&&y===0);
const startRoad=(x,y)=>y===6||(x===5&&y>6);
const xy=key=>key.split(',').map(Number);
const chunkOf=key=>xy(key).map(v=>Math.floor(v/CFG.chunk)).join(',');
const isStart=c=>['0,0','1,0','0,1','1,1'].includes(c);
const land=(s,c)=>s.lands.find(l=>l.c===c);
const owned=(s,c)=>isStart(c)||!!land(s,c);
const around=key=>{const[x,y]=xy(key);return[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>(x+a)+','+(y+b))};
const cache=new Map();
// Wald, Teich und Dorf auf einem neuen Stück Land.
function features(seed,c,village){const id=seed+'|'+c+'|'+village;let f=cache.get(id);if(f)return f;
  const[cx,cy]=xy(c);let n=(Math.imul(seed^(cx+1000),73856093)^Math.imul(cy+1000,19349663))>>>0;n=n%2147483646+1;
  const R=()=>(n=(n*16807)%2147483647)/2147483647,k=(a,b)=>(cx*CFG.chunk+a)+','+(cy*CFG.chunk+b);
  f={forest:new Set(),water:new Set(),village:new Set()};
  if(village)for(const[a,b]of[[2,2],[3,2],[2,3],[3,3]])f.village.add(k(a,b));
  R();if(R()<0.45){const a=R()<0.5?0:4,b=R()<0.5?0:3;for(let i=0;i<2;i++)for(let j=0;j<3;j++)f.water.add(k(a+i,b+j))}
  for(let i=0;i<9;i++){const key=k(Math.floor(R()*6),Math.floor(R()*6));if(!f.water.has(key)&&!f.village.has(key))f.forest.add(key)}
  cache.set(id,f);return f}
// 'grass', 'forest', 'shore', 'water', 'road' (feste Straße), 'village' oder null (gehört dir nicht)
function ground(s,key){const c=chunkOf(key);if(!owned(s,c))return null;const[x,y]=xy(key),start=isStart(c),l=land(s,c),f=start?null:features(s.seed,c,l.village);
  if(start){if(startWater(x,y))return'water';if(startRoad(x,y))return'road';if(forest.has(key))return'forest'}
  else{if(f.water.has(key))return'water';if(f.village.has(key))return'village';if(f.forest.has(key))return'forest'}
  return around(key).some(k=>wet(s,k))?'shore':'grass'}
function wet(s,key){const c=chunkOf(key);if(!owned(s,c))return false;if(isStart(c))return startWater(...xy(key));return features(s.seed,c,land(s,c).village).water.has(key)}
const buildableGround=g=>g==='grass'||g==='forest'||g==='shore';
const isRoad=(s,key)=>!!s.roads[key]||ground(s,key)==='road';
function fits(s,type,key){const g=ground(s,key),w=buildings[type]&&buildings[type].where;return!!w&&allowed(s,type)&&!s.roads[key]&&buildableGround(g)&&(w===g||(w==='grass'&&g==='shore'))}

// Land kaufen: nur Stücke, die an dein Land grenzen.
const forSale=s=>{const have=['0,0','1,0','0,1','1,1',...s.lands.map(l=>l.c)],out=new Set();for(const c of have)for(const n of around(c))if(!owned(s,n))out.add(n);return[...out]};
function buyLand(s,c){if(!forSale(s).includes(c)||s.money<CFG.landCost)return false;s.money-=CFG.landCost;
  // Auf dem ersten neuen Land ist immer ein Dorf, danach manchmal.
  const village=s.type==='verkauf'||!s.lands.length||Math.random()<0.35;s.lands.push({c,village});return true}
function buildRoad(s,key){if(s.roads[key]||s.buildings[key]||!buildableGround(ground(s,key))||s.money<CFG.roadCost)return false;s.money-=CFG.roadCost;s.roads[key]=1;return true}
function removeRoad(s,key){if(!s.roads[key])return false;delete s.roads[key];s.money+=CFG.roadCost/2;return true}
// Alles, was vom Lager aus erreichbar ist: die Lager selbst und die Wege daran.
function network(s){const stores=Object.keys(s.buildings).filter(k=>s.buildings[k].type==='store'),seen=new Set(stores),todo=[...stores];
  while(todo.length)for(const k of around(todo.pop()))if(!seen.has(k)&&isRoad(s,k)){seen.add(k);todo.push(k)}
  return seen}
// Grenzt dieses Feld an ein Lager oder an einen Weg, der zum Lager führt?
const linked=(s,key,net=network(s))=>around(key).some(k=>net.has(k));
// Zum Verkaufen braucht man einen Laden mit Weg zum Lager.
const canSell=(s,net=network(s))=>Object.keys(s.buildings).some(k=>s.buildings[k].type==='shop'&&linked(s,k,net));
// Die Gebäude, die etwas herstellen und angeschlossen sind.
const working=(s,net=network(s))=>Object.keys(s.buildings).filter(k=>s.buildings[k].makes&&linked(s,k,net)).map(k=>s.buildings[k]);
function connected(s){const villages=s.lands.filter(l=>l.village);if(!villages.length)return[];
  const hit=new Set();for(const n of network(s))for(const k of around(n))if(ground(s,k)==='village')hit.add(chunkOf(k));
  return villages.map(l=>l.c).filter(c=>hit.has(c))}

const list=s=>Object.values(s.buildings);
const sumLevels=(s,t)=>list(s).reduce((n,b)=>n+(b.type===t?b.level:0),0);
const beds=s=>sites(s).reduce((n,v)=>n+sumLevels(v,'house'),0)*CFG.beds;
const cap=s=>CFG.capBase+sumLevels(s,'store')*CFG.capStore;
const needed=(s,plan=sites(s).flatMap(v=>working(v)))=>plan.reduce((n,b)=>n+buildings[b.type].workers*b.level,0);
const invested=b=>buildings[b.type].cost*(1+[0,0,1,3][b.level]);
const upgradeCost=b=>b.level<CFG.maxLevel?buildings[b.type].cost*b.level:null;

// Eigene Produkte: das erste heißt 'own' (vom Gründen), weitere 'own2', 'own3' …
const ownIds=s=>['own',...(s.products||[]).map((p,i)=>'own'+(i+2))];
const isOwn=id=>/^own\d*$/.test(id);
const product=(s,id)=>id==='own'?{name:s.prodName,recipe:s.recipe}:(s.products||[])[+id.slice(3)-2];
const goodName=(s,id)=>isOwn(id)?product(s,id).name:goods[id].name;
// Dein Produkt ist so viel wert wie seine beiden Zutaten, mal 2,6.
const basePrice=(s,id)=>{if(!isOwn(id))return goods[id].price;const[a,b]=product(s,id).recipe;return Math.round((goods[a].price+goods[b].price)*CFG.ownValue)};
const price=(s,id,now)=>Math.round(basePrice(s,id)*(s.boost&&now<s.boost.until?1+s.boost.pct/100:1));
const amount=(s,id)=>Math.floor((s.inv[id]||0)+1e-9);
const siteValue=s=>s.lands.length*CFG.landCost+Object.keys(s.roads).length*CFG.roadCost+list(s).reduce((n,b)=>n+invested(b),0)+Object.keys(s.inv).reduce((n,id)=>n+amount(s,id)*basePrice(s,id),0);
const value=s=>{const r=rootOf(s);return r.money+(r.deps||[]).length*CFG.depCost+sites(r).reduce((n,v)=>n+siteValue(v),0)+
  (r.trucks||[]).reduce((n,t)=>n+CFG.truckCost+(t.load||0)*basePrice(r,t.ware),0)};
const inputs=(s,makes)=>isOwn(makes)?product(s,makes).recipe:goods[makes].in||[];
const used=s=>new Set([...list(s).flatMap(b=>b.makes?inputs(s,b.makes):[]),...(rootOf(s).trucks||[]).filter(t=>t.from===(s.dep||0)).map(t=>t.ware)]);

function pick(s){const all=root.UH_EVENTS||(typeof require==='function'?require('./events.js'):[]);
  // Neue KI-Ereignisse kommen zuerst dran.
  const ki=(s.ki||[]).find(e=>!s.queue.includes(e.id)&&!s.seen.includes(e.id));if(ki)return ki.id;
  const free=all.filter(e=>!s.queue.includes(e.id)&&!s.seen.includes(e.id));
  const pool=free.length?free:all.filter(e=>!s.queue.includes(e.id));
  return pool.length?pool[Math.floor(Math.random()*pool.length)].id:null}
function addEvent(s){const id=pick(s);if(!id)return;s.queue.push(id);s.seen=[...s.seen,id].slice(-22)}

function newGame(info,now){const s={v:2,name:info.name,idea:info.idea,prodName:info.product,recipe:['bretter','stoff'],money:CFG.start,
    buildings:{},lands:[],roads:{},seed:Math.floor(Math.random()*1e9),sold:0,workers:0,inv:{},last:now,eventAt:now+CFG.eventEvery,queue:[],seen:[],boost:null,tut:true};addEvent(s);return s}

const canMake=(s,type,makes)=>type==='own'?ownIds(s).includes(makes):!!buildings[type].makes&&buildings[type].makes.includes(makes);
function build(s,key,type){const b=buildings[type];
  if(!b||!fits(s,type,key)||s.buildings[key]||s.money<b.cost)return false;
  s.money-=b.cost;s.buildings[key]={type,level:1,makes:b.makes?b.makes[0]:null};return true}
function upgrade(s,key){const b=s.buildings[key],c=b&&upgradeCost(b);if(!c||s.money<c)return false;s.money-=c;b.level++;return true}
function setMakes(s,key,makes){const b=s.buildings[key];if(!b||!canMake(s,b.type,makes))return false;b.makes=makes;return true}
function setRecipe(s,i,id,own='own'){const p=product(s,own);if(!p||(s.locked||{})[own]||(i!==0&&i!==1)||!goods[id]||p.recipe[1-i]===id)return false;
  if(p.recipe[i]!==id){p.recipe[i]=id;for(const v of sites(s))delete v.inv[own];for(const t of rootOf(s).trucks||[])if(t.ware===own)t.load=0}return true}
// Was die KI über die Firma festgelegt hat: Branche und Zutaten der eigenen Produkte.
// Zutaten werden je Produkt nur einmal gesetzt und sind dann fest. Der Lagerbestand bleibt.
function applyAi(s,ai){let changed=false;if(!ai)return changed;
  if(BRANCHES[ai.branch]&&s.branch!==ai.branch){s.branch=ai.branch;changed=true}
  for(const id of ownIds(s)){const r=ai[id];
    if(!r||(s.locked||{})[id]||r.name!==goodName(s,id)||!goods[r.a]||!goods[r.b]||r.a===r.b)continue;
    const p=product(s,id);if(id==='own')s.recipe=[r.a,r.b];else p.recipe=[r.a,r.b];
    (s.locked=s.locked||{})[id]=true;changed=true}
  return changed}

// Ein Ereignis aus ki.json wird nur genommen, wenn es genau so aussieht wie vorgesehen.
const text=(v,max)=>typeof v==='string'&&v.length>0&&v.length<=max&&!/https?:|www\./i.test(v);
const within=(v,max)=>Number.isInteger(v)&&Math.abs(v)<=max;
const validEvent=e=>!!e&&/^ki-[a-z0-9-]{1,50}$/.test(e.id)&&text(e.title,40)&&text(e.text,200)&&Array.isArray(e.choices)&&e.choices.length>=2&&e.choices.length<=3&&
  e.choices.every(c=>c&&text(c.label,40)&&text(c.result,160)&&within(c.money,10)&&within(c.price,30));
// Neue KI-Ereignisse der eigenen Branche merken; noch wartende bleiben erhalten.
function setKiEvents(s,events){const fresh=(Array.isArray(events)?events:[]).filter(validEvent).slice(-6),ids=new Set(fresh.map(e=>e.id));
  s.ki=[...(s.ki||[]).filter(e=>s.queue.includes(e.id)&&!ids.has(e.id)),...fresh]}

// Erfindet ein neues eigenes Produkt und gibt seine Kennung zurück.
function addProduct(s,name){name=String(name).trim().slice(0,20);const ids=ownIds(s);
  if(!name||ids.length>=CFG.maxProducts||ids.some(id=>goodName(s,id).toLowerCase()===name.toLowerCase()))return null;
  (s.products=s.products||[]).push({name,recipe:['bretter','stoff']});return'own'+(ids.length+1)}
function trim(s){for(const id in s.inv)s.inv[id]=Math.min(s.inv[id],cap(s))}
function demolish(s,key){const b=s.buildings[key];if(!b)return false;
  s.money+=invested(b)/2;delete s.buildings[key];s.workers=Math.min(s.workers,beds(s));trim(s);return true}
function hire(s,d){s.workers=Math.max(0,Math.min(beds(s),s.workers+d));return s.workers}

// Eine Spielminute: erst Grundstoffe, dann Weiterverarbeitung in Zutaten-Reihenfolge.
// Eigene Produkte kommen zuletzt, weil sie nur aus anderen Waren bestehen.
const order=Object.keys(goods),rank=id=>isOwn(id)?order.length:order.indexOf(id);
function minute(s,plan){if(!s.workers)return;
  const n=plan.reduce((x,p)=>x+buildings[p.type].workers*p.level,0),f=n?Math.min(1,s.workers/n):0;
  for(const{makes,level,site}of plan){const need=inputs(s,makes),inv=site.inv,free=Math.max(0,cap(site)-(inv[makes]||0));
    let q=Math.min(level*f*(need.length?0.5:1),free);
    for(const id of need)q=Math.min(q,(inv[id]||0)/(need[0]===need[1]?2:1));
    if(q<=0)continue;for(const id of need)inv[id]-=q;inv[makes]=(inv[makes]||0)+q}}

// Tagesgrenze: Läden, Dörfer und Ereignisse zusammen.
const dayOf=t=>Math.floor((t-new Date(t).getTimezoneOffset()*60000)/864e5);
const earned=(s,now)=>s.earn&&s.earn.day===dayOf(now)?s.earn.sum:0;
const left=(s,now)=>Math.max(0,CFG.dayLimit-earned(s,now));
function earn(s,sum,now){s.earn={day:dayOf(now),sum:earned(s,now)+sum};s.money+=sum}

// Jedes verbundene Dorf kauft Waren, die keine deiner Fabriken als Zutat braucht; teure zuerst.
function villagesBuy(s,shop,now){let rest=shop.count*CFG.villageBuys;if(!rest)return;
  for(const id of shop.goods){const p=price(s,id,now),n=Math.min(rest,amount(s,id),Math.floor(left(s,now)/p));if(n<=0)continue;s.inv[id]-=n;earn(s,n*p,now);s.sold+=n*p;rest-=n;if(!rest)return}}

// Welche Gebäude arbeiten gerade wirklich? (für die Bewegungen auf der Karte)
function active(s,net=network(s)){const out=new Set();
  if(s.workers){
    const todo=Object.keys(s.buildings).filter(k=>s.buildings[k].makes&&linked(s,k,net)).sort((a,b)=>rank(s.buildings[a].makes)-rank(s.buildings[b].makes));
    const fresh=new Set(),need=used(s);
    for(const k of todo){const m=s.buildings[k].makes;
      if(((s.inv[m]||0)<cap(s)-1e-9||need.has(m))&&inputs(s,m).every(id=>(s.inv[id]||0)>1e-9||fresh.has(id))){out.add(k);fresh.add(m)}}}
  for(const k in s.buildings){const t=s.buildings[k].type;if((t==='shop'&&linked(s,k,net))||(t==='house'&&s.workers))out.add(k)}
  return out}

// Rechnet die vergangene Zeit nach (in ganzen Spielminuten, höchstens 8 echte Stunden).
function advance(s,now){
  if(now<s.last){s.last=now;s.eventAt=Math.min(s.eventAt,now+CFG.eventEvery);return}
  const passed=Math.floor((now-s.last)/CFG.step),max=CFG.maxAway/CFG.step,n=Math.min(passed,max);
  const views=sites(s),plan=views.flatMap(v=>working(v).map(b=>({type:b.type,level:b.level,makes:b.makes,site:v}))).sort((a,b)=>rank(a.makes)-rank(b.makes));
  const shops=views.map(v=>{const u=used(v);return{site:v,count:connected(v).length,goods:[...consumer.filter(id=>id!=='own'),...ownIds(s)].filter(id=>!u.has(id)).sort((a,b)=>basePrice(s,b)-basePrice(s,a))}});
  for(let i=0;i<n;i++){minute(s,plan);driveTrucks(s,views);for(const shop of shops)villagesBuy(shop.site,shop,s.last+(i+1)*CFG.step)}
  s.last=passed>max?now:s.last+passed*CFG.step;
  s.eventAt=Math.min(s.eventAt,now+CFG.eventEvery);
  while(now>=s.eventAt&&s.queue.length<CFG.eventMax){addEvent(s);s.eventAt+=CFG.eventEvery}
  if(now>=s.eventAt)s.eventAt=now+CFG.eventEvery}

// Alle angeschlossenen Läden zählen zusammen: jeder weitere Laden und jede Stufe bringt +10 %.
const shopLevels=s=>{const net=network(s);return Object.keys(s.buildings).reduce((n,k)=>s.buildings[k].type==='shop'&&linked(s,k,net)?n+s.buildings[k].level:n,0)};
const shopBonus=s=>Math.min(CFG.shopMax,Math.max(0,sites(s).reduce((n,v)=>n+shopLevels(v),0)-1)*CFG.shopBonus);
const shopPrice=(s,id,now)=>Math.round(price(s,id,now)*(100+shopBonus(s))/100);
function sell(s,id,now){if(!canSell(s))return 0;const p=shopPrice(s,id,now),n=Math.min(amount(s,id),Math.floor(left(s,now)/p));if(n<=0)return 0;
  s.inv[id]-=n;earn(s,n*p,now);s.hasSold=true;return n*p}
// Verkauft alles, was keine deiner Fabriken als Zutat braucht.
const sellable=s=>{const u=used(s);return Object.keys(s.inv).filter(id=>amount(s,id)&&!u.has(id))};
// Was ein Verkauf jetzt bringen würde, mit Tagesgrenze.
const sellTotal=(s,now)=>{if(!canSell(s))return 0;let rest=left(s,now);
  for(const id of sellable(s)){const p=shopPrice(s,id,now);rest-=p*Math.min(amount(s,id),Math.floor(rest/p))}return left(s,now)-rest};
const sellAll=(s,now)=>sellable(s).reduce((n,id)=>n+sell(s,id,now),0);
// Dasselbe für alle Abteilungen mit Laden.
const sellTotalEverywhere=(s,now)=>Math.min(left(rootOf(s),now),sites(s).reduce((n,v)=>n+sellTotal(v,now),0));
const sellEverywhere=(s,now)=>sites(s).reduce((n,v)=>n+sellAll(v,now),0);

// Tutorial: welcher Schritt ist als Nächstes dran? 0 bis 6, danach 7 = fertig.
function tutorialStep(s){const net=network(s),has=f=>Object.keys(s.buildings).some(k=>f(s.buildings[k],k));
  if(s.hasSold)return 7;
  const done=[has(b=>b.type==='store'),
    has(b=>b.makes&&!inputs(s,b.makes).length),
    has((b,k)=>b.makes&&linked(s,k,net)),
    has(b=>b.type==='house'),
    s.workers>0&&s.workers>=needed(s),
    has((b,k)=>b.type==='shop'&&linked(s,k,net))];
  const i=done.indexOf(false);return i<0?6:i}

const clamp=(v,m)=>Math.max(-m,Math.min(m,Number(v)||0));
const eventOf=(s,events,id)=>(s.ki||[]).find(x=>x.id===id)||events.find(x=>x.id===id);
function answer(s,events,i,now){const e=eventOf(s,events,s.queue[0]),c=e&&e.choices[i];
  if(!c){if(!e)s.queue.shift();return null}
  const delta=clamp(c.money,10)*CFG.eventEuro,before=s.money;
  if(delta>0)earn(s,Math.min(delta,left(s,now)),now);else s.money=Math.max(0,s.money+delta);
  const pct=clamp(c.price,30);if(pct)s.boost={pct,until:now+4*3600e3};
  s.queue.shift();return{money:s.money-before,price:pct,result:c.result}}

// Liest den Spielstand. Alte Firmen (v1) behalten Name und Idee und beginnen neu.
function load(text,now){try{const s=JSON.parse(text),num=v=>Number.isFinite(v),str=v=>typeof v==='string';
  if(!s||!str(s.name)||!str(s.idea)||!str(s.prodName))return null;
  if(s.v===1){const n=newGame({name:s.name,idea:s.idea,product:s.prodName},now);n.reset=true;return n}
  if(s.v!==2||![s.money,s.workers,s.last,s.eventAt].every(num)||!s.buildings||!s.inv||!Array.isArray(s.queue)||!Array.isArray(s.seen))return null;
  if(!Array.isArray(s.recipe)||s.recipe.length!==2||!s.recipe.every(id=>goods[id]))return null;
  if(s.products&&!(Array.isArray(s.products)&&s.products.length<CFG.maxProducts&&s.products.every(p=>p&&str(p.name)&&Array.isArray(p.recipe)&&p.recipe.length===2&&p.recipe.every(id=>goods[id]))))return null;
  if(!Object.entries(s.inv).every(([id,v])=>(goods[id]||ownIds(s).includes(id))&&num(v)))return null;
  if(s.ki&&!(Array.isArray(s.ki)&&s.ki.every(validEvent)))delete s.ki;
  if(s.branch&&!BRANCHES[s.branch])delete s.branch;
  s.lands=s.lands||[];s.roads=s.roads||{};s.seed=s.seed||1;s.sold=s.sold||0;
  if(!Array.isArray(s.lands)||!s.lands.every(l=>l&&str(l.c))||!num(s.sold)||!num(s.seed))return null;
  if(s.earn&&!(num(s.earn.day)&&num(s.earn.sum)))delete s.earn;
  s.deps=s.deps||[];s.trucks=s.trucks||[];
  if(!Array.isArray(s.deps)||s.deps.length>CFG.maxDeps||!s.deps.every(d=>d&&DEPS[d.type]&&str(d.name)&&d.buildings&&d.roads&&d.inv&&num(d.seed)&&Array.isArray(d.lands)&&d.lands.every(l=>l&&str(l.c))))return null;
  for(const v of sites(s)){
    if(!Object.entries(v.buildings).every(([k,b])=>b&&buildings[b.type]&&allowed(v,b.type)&&buildableGround(ground(v,k))&&[1,2,3].includes(b.level)&&(buildings[b.type].makes?canMake(s,b.type,b.makes):!b.makes)))return null;
    if(!Object.entries(v.inv).every(([id,n])=>knownWare(s,id)&&num(n)))return null}
  if(!Array.isArray(s.trucks)||!s.trucks.every(t=>t&&validRoute(s,t.from,t.to,t.ware)&&num(t.t)&&num(t.load)))return null;
  return s}catch(e){return null}}

const api={CFG,consumer,xy,chunkOf,owned,isStart,ground,isRoad,fits,forSale,buyLand,buildRoad,removeRoad,connected,network,linked,canSell,active,shopBonus,shopPrice,beds,cap,needed,invested,upgradeCost,goodName,price,amount,value,inputs,used,
  newGame,build,upgrade,setMakes,setRecipe,addProduct,DEPS,allowed,site,sites,depName,addDep,renameDep,addTruck,removeTruck,truckState,sellTotalEverywhere,sellEverywhere,tutorialStep,earned,left,BRANCHES,applyAi,validEvent,setKiEvents,eventOf,ownIds,product,isOwn,demolish,hire,advance,sell,sellable,sellTotal,sellAll,answer,load};
if(typeof module!=='undefined')module.exports=api;else root.UH=api;
})(typeof window!=='undefined'?window:globalThis);
