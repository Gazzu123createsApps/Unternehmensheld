const test=require('node:test'),assert=require('node:assert'),G=require('../game.js'),merge=require('../ki/schreiben.js');
const T=1e12,neu=()=>G.newGame({name:'A',idea:'Kekse',product:'Krümelbox'},T);
const event=o=>({id:'ki-essen-1',title:'Titel',text:'Text',choices:[{label:'Ja',money:1,price:0,result:'Gut'},{label:'Nein',money:0,price:0,result:'Na ja'}],...o});

test('KI legt Branche und Zutaten einmal fest',()=>{const s=neu();s.inv.own=5;
  assert.ok(G.applyAi(s,{branch:'essen',own:{name:'Krümelbox',a:'brot',b:'kaese'}}));
  assert.equal(s.branch,'essen');assert.deepEqual(s.recipe,['brot','kaese']);assert.equal(s.inv.own,5);
  assert.ok(!G.setRecipe(s,0,'stoff'));assert.ok(!G.applyAi(s,{branch:'essen',own:{name:'Krümelbox',a:'stoff',b:'bretter'}}));
  assert.ok(G.load(JSON.stringify(s),T).locked.own)});
test('KI: Unsinn wird ignoriert',()=>{const s=neu();
  for(const ai of[null,{branch:'x'},{own:{name:'Andere',a:'brot',b:'kaese'}},{own:{name:'Krümelbox',a:'gold!',b:'brot'}},{own:{name:'Krümelbox',a:'brot',b:'brot'}}])assert.ok(!G.applyAi(s,ai));
  assert.deepEqual(s.recipe,['bretter','stoff'])});
test('KI-Ereignisse: nur gültige, kommen zuerst, wartende bleiben',()=>{
  for(const bad of[{id:'streik'},{title:''},{text:'x'.repeat(201)},{text:'siehe www.boese.de'},{choices:[]},{choices:[{label:'a',money:50,price:0,result:'b'},{label:'c',money:0,price:0,result:'d'}]}])
    assert.ok(!G.validEvent(event(bad)),JSON.stringify(bad));
  const s=neu();G.setKiEvents(s,[event(),event({id:'kaputt'})]);assert.equal(s.ki.length,1);
  s.queue=[];s.eventAt=T;G.advance(s,T);assert.equal(s.queue[0],'ki-essen-1');
  G.setKiEvents(s,[event({id:'ki-essen-2'})]);assert.equal(G.eventOf(s,[],'ki-essen-1').title,'Titel');
  assert.ok(G.answer(s,[],0,T));assert.equal(s.queue.length,0)});
test('Ereignisdatei: prüft, nummeriert und behält höchstens 6 je Branche',()=>{let out={events:{}};
  for(let d=1;d<=5;d++)out=merge(out,{essen:[event(),event(),event({title:''})]},'2027-01-0'+d);
  assert.equal(out.events.essen.length,6);assert.ok(out.events.essen.every(G.validEvent));assert.equal(out.events.technik.length,0)});
