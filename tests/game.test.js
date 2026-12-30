const test=require('node:test'),assert=require('node:assert');
const G=require('../game.js'),EVENTS=require('../events.js');
const H=3600e3,T=1e12,M6=6*60e3; // 6 echte Minuten = 60 Spielminuten
const neu=()=>G.newGame({name:'A',idea:'B',product:'Krümelbox'},T);
const rich=()=>{const s=neu();s.money=1e6;for(const k of['2,9','3,11','4,9'])G.build(s,k,'house');return s};
// Lager, Laden und Wege auf alle freien Felder: alles ist angeschlossen.
const wire=s=>{s.buildings['7,7']={type:'store',level:1,makes:null};s.buildings['8,7']={type:'shop',level:1,makes:null};
  for(let x=0;x<12;x++)for(let y=0;y<12;y++){const k=x+','+y;if(!s.buildings[k]&&['grass','forest','shore'].includes(G.ground(s,k)))s.roads[k]=1}};
const staff=s=>{wire(s);G.hire(s,999)};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);

test('Start: 50000 und ein Ereignis',()=>{const s=neu();assert.equal(s.money,50000);assert.equal(s.queue.length,1)});
test('Gelaende: Saegewerk nur im Wald, Fischer nur am Wasser',()=>{const s=rich();
  assert.ok(!G.build(s,'3,3','sawmill'));assert.ok(G.build(s,'0,0','sawmill'));assert.ok(!G.build(s,'1,0','farm'));
  assert.ok(!G.build(s,'3,3','fisher'));assert.ok(G.build(s,'9,4','fisher'));assert.ok(!G.build(s,'3,6','farm'));assert.ok(!G.build(s,'11,0','farm'));assert.ok(!G.build(s,'12,1','farm'))});
test('Grundstoff: 60 Stueck je 60 Spielminuten, Sorte waehlbar',()=>{const s=rich();G.build(s,'0,0','sawmill');assert.ok(G.setMakes(s,'0,0','laub'));assert.ok(!G.setMakes(s,'0,0','milch'));staff(s);G.advance(s,T+M6);near(s.inv.laub,60)});
test('Kette: Holz, Bretter, Moebel',()=>{const s=rich();for(const k of['0,0','3,0','0,8','0,11'])assert.ok(G.build(s,k,'sawmill'),k);
  for(const k of['3,3','4,3'])G.build(s,k,'joinery');G.build(s,'3,4','joinery');G.setMakes(s,'3,4','moebel');staff(s);G.advance(s,T+M6);
  near(s.inv.moebel,30);near(s.inv.bretter,0);near(s.inv.holz,240-120)});
test('30 Grundstoffe, jede Ware ist in einem Gebaeude herstellbar, Zutaten zuerst',()=>{const all=Object.entries(G.CFG.goods),ids=all.map(x=>x[0]);
  assert.equal(all.filter(([,g])=>!g.in).length,30);const makes=Object.values(G.CFG.buildings).flatMap(b=>b.makes||[]);
  for(const[id,g]of all){assert.ok(makes.includes(id),id);for(const n of g.in||[])assert.ok(ids.indexOf(n)>=0&&ids.indexOf(n)<ids.indexOf(id),id);assert.ok(g.price>0,id)}
  for(const m of makes)assert.ok(m==='own'||G.CFG.goods[m],m)});
test('Ohne Zutaten entsteht nichts',()=>{const s=rich();G.build(s,'3,3','bakery');staff(s);G.advance(s,T+M6);assert.equal(G.amount(s,'brot'),0)});
test('Eigenes Produkt aus zwei Zutaten',()=>{const s=rich();G.build(s,'3,3','own');assert.ok(G.setRecipe(s,0,'brot'));assert.ok(!G.setRecipe(s,1,'brot'));assert.ok(G.setRecipe(s,1,'kaese'));
  s.inv={brot:10,kaese:10};staff(s);G.advance(s,T+M6);near(s.inv.own,10);near(s.inv.brot,0);
  assert.equal(G.price(s,'own',T),Math.round((G.CFG.goods.brot.price+G.CFG.goods.kaese.price)*2.6));assert.equal(G.goodName(s,'own'),'Krümelbox')});
test('Verbessern: mehr Leistung, mehr Arbeiter, hoechstens Stufe 3',()=>{const s=rich();G.build(s,'3,3','farm');const m=s.money;
  assert.ok(G.upgrade(s,'3,3'));assert.ok(G.upgrade(s,'3,3'));assert.ok(!G.upgrade(s,'3,3'));assert.equal(m-s.money,18000);
  staff(s);assert.equal(G.needed(s),6);G.advance(s,T+M6);near(s.inv.getreide,180);const a=s.money;G.demolish(s,'3,3');near(s.money-a,12000)});
test('Alles verkaufen laesst Zutaten liegen',()=>{const s=rich();G.build(s,'3,3','mill');wire(s);s.inv={getreide:5,holz:3.5};
  const m=s.money;assert.equal(G.sellAll(s,T),3*22);assert.equal(s.money,m+66);assert.equal(s.inv.getreide,5);assert.equal(s.inv.holz,0.5);
  assert.equal(G.sell(s,'getreide',T),100)});
test('Lager begrenzt jede Ware, hoechstens 8 Stunden',()=>{const s=rich();G.build(s,'3,3','farm');staff(s);const m=s.money;G.advance(s,T+100*H);
  near(s.inv.getreide,3000);assert.ok(m-s.money<=4800*s.workers*0.5+1e-6);assert.equal(s.queue.length,5)});
test('Uhr zurueckgestellt und haeufiges Nachrechnen',()=>{const s=rich();G.build(s,'3,3','farm');staff(s);G.advance(s,T-5*H);assert.equal(G.amount(s,'getreide'),0);
  for(let t=T-5*H;t<=T-5*H+M6;t+=7000)G.advance(s,t);G.advance(s,T-5*H+M6);near(s.inv.getreide,60)});
test('Ohne Lohngeld ruht alles, Geld bleibt >= 0',()=>{const s=rich();G.build(s,'3,3','farm');staff(s);s.money=1;G.advance(s,T+H);assert.equal(s.money,1);assert.equal(G.amount(s,'getreide'),0)});
test('Ereignis: Grenzen gelten auch bei unsinnigen Werten',()=>{const s=neu();s.queue=['x'];G.answer(s,[{id:'x',choices:[{money:999,price:999}]}],0,T);
  assert.equal(s.money,55000);assert.equal(G.price(s,'holz',T),29);assert.equal(G.price(s,'holz',T+4*H),22);
  s.queue=['x'];G.build(s,'3,3','own');s.money=10;G.answer(s,[{id:'x',choices:[{money:-999}]}],0,T);assert.equal(s.money,0)});
test('32 Ereignisse mit 2-3 erlaubten Antworten, ohne {raw}',()=>{assert.equal(EVENTS.length,32);assert.equal(new Set(EVENTS.map(e=>e.id)).size,32);
  assert.ok(!JSON.stringify(EVENTS).includes('{raw}'));
  for(const e of EVENTS){assert.ok(e.choices.length>=2&&e.choices.length<=3,e.id);for(const c of e.choices){assert.ok(Math.abs(c.money||0)<=10);assert.ok(Math.abs(c.price||0)<=30);assert.ok(c.label&&c.result)}}});
test('Speicherstand: kaputt abgelehnt, alt wird neu begonnen',()=>{for(const x of[null,'{','{}','{"v":2,"name":"a","idea":"b","prodName":"c","money":"viel"}'])assert.equal(G.load(x,T),null);
  assert.ok(G.load(JSON.stringify(neu()),T));
  const old=G.load('{"v":1,"name":"Alt","idea":"I","prodName":"Brot","money":99}',T);assert.equal(old.name,'Alt');assert.equal(old.money,50000);assert.ok(old.reset)});
test('Land kaufen: nur angrenzend, 10000, erstes mit Dorf',()=>{const s=neu();assert.ok(!G.buyLand(s,'5,5'));assert.ok(G.buyLand(s,'2,0'));assert.equal(s.money,40000);
  assert.ok(s.lands[0].village);assert.equal(G.ground(s,'14,2'),'village');assert.ok(!G.build(s,'14,2','house'));assert.ok(G.forSale(s).includes('3,0'));assert.equal(G.ground(s,'30,30'),null);
  assert.ok(G.load(JSON.stringify(s),T))});
test('Weg vom Lager zum Dorf: Waren werden automatisch verkauft',()=>{const s=rich();G.buyLand(s,'2,0');
  G.build(s,'10,8','store');assert.equal(G.connected(s).length,0);
  // Weg: vom Lager hoch zur festen Straße gibt es schon nicht, also selbst legen
  for(const k of['11,8','11,7'])G.buildRoad(s,k);
  s.inv={brot:100,holz:50};G.advance(s,T+60e3);assert.equal(s.inv.brot,100);
  // ein Stück Land ohne Teich nehmen, damit die Strecke frei ist
  const dry=()=>[...Array(36)].every((_,i)=>G.ground(s,(12+i%6)+','+Math.floor(i/6))!=='water');
  for(s.seed=1;!dry();s.seed++);
  for(const k of['11,5','12,5','13,5','14,5','14,4'])assert.ok(G.buildRoad(s,k),k);
  assert.deepEqual(G.connected(s),['2,0']);const m=s.money;G.advance(s,T+2*60e3);
  assert.equal(s.inv.brot,50);assert.equal(s.inv.holz,50);assert.equal(s.money-m,50*G.price(s,'brot',T));assert.ok(s.sold>0)});
test('Alter Spielstand ohne Land und Wege bleibt erhalten',()=>{const s=neu();delete s.lands;delete s.roads;delete s.seed;delete s.sold;s.money=123;const n=G.load(JSON.stringify(s),T);assert.equal(n.money,123);assert.deepEqual(n.lands,[])});
test('Ohne Weg zum Lager steht die Fabrik still',()=>{const s=rich();G.build(s,'3,3','farm');G.build(s,'3,9','store');G.hire(s,99);
  assert.equal(G.needed(s),0);G.advance(s,T+M6);assert.equal(G.amount(s,'getreide'),0);
  for(const k of['3,4','3,5'])G.buildRoad(s,k);for(const k of['3,7','3,8'])G.buildRoad(s,k); // Stücke bis an die feste Straße
  assert.equal(G.needed(s),2);G.advance(s,T+2*M6);near(s.inv.getreide,60)});
test('Verkaufen nur mit Laden am Weg zum Lager',()=>{const s=rich();G.build(s,'3,9','store');s.inv={holz:10};
  assert.equal(G.sellAll(s,T),0);assert.equal(G.sell(s,'holz',T),0);G.build(s,'8,3','shop');assert.equal(G.sellTotal(s,T),0);
  G.demolish(s,'8,3');G.build(s,'8,8','shop');G.buildRoad(s,'3,7');G.buildRoad(s,'3,8');G.buildRoad(s,'8,7');assert.equal(G.sellAll(s,T),220)});
test('Laden: jede Stufe bringt 10 % mehr',()=>{const s=rich();wire(s);s.inv={holz:30};assert.equal(G.shopPrice(s,'holz',T),22);
  assert.ok(G.upgrade(s,'8,7'));assert.equal(G.shopPrice(s,'holz',T),24);assert.ok(G.upgrade(s,'8,7'));assert.equal(G.shopPrice(s,'holz',T),26);
  assert.equal(G.sellTotal(s,T),780);const m=s.money;assert.equal(G.sell(s,'holz',T),780);assert.equal(s.money-m,780)});
test('Alle 30 Minuten ein Ereignis, auch bei alten Spielstaenden',()=>{const s=neu();s.eventAt=T+4*H;G.advance(s,T+60e3);assert.equal(s.queue.length,1);G.advance(s,T+32*60e3);assert.equal(s.queue.length,2)});
test('Mehrere Laeden zaehlen zusammen, nur angeschlossene',()=>{const s=rich();wire(s);assert.equal(G.shopBonus(s),0);
  for(const k of['3,3','4,3','5,3']){delete s.roads[k];G.build(s,k,'shop')}assert.equal(G.shopBonus(s),30);G.upgrade(s,'3,3');assert.equal(G.shopBonus(s),40);
  s.roads={};assert.equal(G.shopBonus(s),0)});
test('Aktiv ist nur, was wirklich arbeitet',()=>{const s=rich();G.build(s,'3,3','farm');G.build(s,'4,3','mill');G.build(s,'5,3','bakery');assert.equal(G.active(s).has('3,3'),false);
  staff(s);let a=G.active(s);assert.ok(a.has('3,3')&&a.has('4,3')&&a.has('8,7'));assert.ok(!a.has('5,3'),'Baeckerei ohne Wasser');
  s.money=0;assert.ok(!G.active(s).has('3,3'));s.money=1000;s.roads={};assert.ok(!G.active(s).has('3,3'))});
