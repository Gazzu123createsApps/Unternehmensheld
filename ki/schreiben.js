// Prüft neue Ereignisse und hängt sie an ki.json an.  node ki/schreiben.js neu.json
// neu.json: {"essen":[{title,text,choices:[{label,money,price,result}]}], ...}
const fs=require('fs'),path=require('path'),UH=require('../game.js');
function merge(old,fresh,day){const events={};
  for(const b in UH.BRANCHES){const add=(Array.isArray(fresh&&fresh[b])?fresh[b]:[]).map((e,i)=>({...e,id:`ki-${b}-${day}-${i}`})).filter(UH.validEvent);
    const ids=new Set(add.map(e=>e.id));events[b]=[...((old.events||{})[b]||[]).filter(e=>!ids.has(e.id)),...add].slice(-6)}
  return{day,events}}
module.exports=merge;
if(require.main===module){const file=path.join(__dirname,'..','ki.json');
  const out=merge(JSON.parse(fs.readFileSync(file,'utf8')),JSON.parse(fs.readFileSync(process.argv[2],'utf8')),new Date().toISOString().slice(0,10));
  fs.writeFileSync(file,JSON.stringify(out,null,1)+'\n');for(const b in out.events)console.log(b,out.events[b].length)}
