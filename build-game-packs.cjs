// Keep the authoring scripts usable as-is for the offline edition and Node tests.
// The browser edition registers one controller at a time. Several questions can
// use the same controller, e.g. two variants of the hat puzzle.
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const families=[
 'algo-play','routes-play','logic-play','math-play','prob-play',
 'workshop-logic','workshop-math','workshop-prob','workshop-fin',
 'crew-games','pier-games','market-games','bridge-game','harbor-games','more-dock','more-fin','more-math','more-prob','shell-games'
];
function registry(){
 const games={};
 const CatGames={parts:Object.create(null),register(id,name,play){
  assert(!games[id],'Duplicate game '+id);
  assert.equal(typeof play,'function',id);
  games[id]={name,play};
 }};
 const context=vm.createContext({window:{CatGames},CatGames});
 return {games,run:(js,filename)=>vm.runInContext(js,context,{filename})};
}
// In these sources each top-level declaration / registration starts at column 0.
// Validate each extracted statement and replay the resulting packs below. Nested
// functions, template literals and comments stay with their original statement.
function statements(src){
 const starts=[...src.matchAll(/^(?:function |const |(?:if|for|add|register|reg|games\.register)\(|\}\)\(\);)/gm)].map(m=>m.index);
 return starts.slice(0,-1).map((at,i)=>{
  const body=src.slice(at,starts[i+1]).trimEnd();
  new vm.Script(wrap(body));
  return body;
 });
}
function namesOf(body){
 const names=[body.match(/^(?:function|const) (\w+)/)[1]];
 // A declaration can contain several constants. A comma splits them only
 // where the prefix would also compile on its own (not a default argument).
 if(body.startsWith('const '))for(const m of body.split('\n',1)[0].matchAll(/,(\w+)=(?![=>])/g)){
  try{new vm.Script(body.slice(0,m.index))}catch{continue}
  names.push(m[1]);
 }
 return names;
}
// Route views and finance experiments use one shared event handler. Keep the
// handler in the base and pass just the active view / experiment as a callback.
function routes(blocks,original){
 const i=blocks.findIndex(s=>s.startsWith('function play(')),play=blocks[i];
 const map=play.match(/^ const content=\{(.+)\}\[id\];$/m);
 const groups=new Map();
 for(const [,id,view] of map[1].matchAll(/'([^']+)':(\w+)/g)){
  const line='window.CatGames.register('+JSON.stringify(id)+','+JSON.stringify(original[id].name)+
   ',(root,q,kit)=>play(root,q,kit,'+view+'));';
  groups.set(view,(groups.get(view)||'')+line+'\n');
 }
 const context='{state,id,person,controls,status}';
 let base=play.replace('play(root,q,kit)','play(root,q,kit,render)').replace(map[0],' const content=()=>render('+context+');');
 const calls=[];
 for(const [view,install] of groups){
  const body=play.match(new RegExp('^ function '+view+'\\(\\)\\{[\\s\\S]+?^ \\}','m'))[0];
  base=base.replace(body,'');
  calls.push(body.replace(view+'()',view+'('+context+')')+'\n'+install);
 }
 blocks[i]=base;
 return calls;
}
function finance(blocks){
 const [experiment]=blocks.splice(blocks.findIndex(s=>s.startsWith('function experiment(')),1);
 const i=blocks.findIndex(s=>s.startsWith('function run('));
 blocks[i]=blocks[i].replace('run(root,n,kit)','run(root,n,kit,experiment)');
 const loop=blocks.find(s=>s.startsWith('for(const n of ')).replace('run(root,n,kit)','run(root,n,kit,experiment)');
 const groups=new Map();
 for(const line of experiment.split('\n').filter(s=>s.trimStart().startsWith('case '))){
  const view=line.match(/(\w+)(?:\([^)]+\))?\];$/)[1];
  groups.set(view,(groups.get(view)||'')+line+'\n');
 }
 return [...groups.values()].map(cases=>{
  const numbers=[...cases.matchAll(/case (\d+):/g)].map(m=>Number(m[1]));
  return 'function experiment(n){switch(n){\n'+cases+'}}\n'+loop.replace(/\[[\d,]+\]/,JSON.stringify(numbers));
 });
}
function registrations(family,blocks,original){
 if(family==='routes-play')return routes(blocks,original);
 if(family==='workshop-fin')return finance(blocks);
 // These registries refer directly to named functions, sometimes under several titles.
 if(family.startsWith('more-')||['logic-play','shell-games','harbor-games','crew-games'].includes(family)){
  const byController=new Map();
  for(const [id,{name,play}] of Object.entries(original)){
   assert(play.name,'Unnamed controller: '+id);
   const line='window.CatGames.register('+JSON.stringify(id)+','+JSON.stringify(name)+','+play.name+');';
   byController.set(play.name,(byController.get(play.name)||'')+line+'\n');
  }
  // Include each function with its own calls. Names like "circle" or "burn"
  // also occur in unrelated SVG strings and CSS classes.
  return [...byController].map(([play,install])=>{
   const i=blocks.findIndex(s=>s.startsWith('function '+play+'('));
   assert(i>=0,'Missing function '+play);
   return blocks.splice(i,1)[0]+'\n'+install;
  });
 }
 // Three families collect specifications before registering. Publish only
 // the entries appended by this controller. The others register immediately.
 let prefix='',suffix='';
 if(['algo-play','workshop-logic','workshop-math'].includes(family)){
  const list={'algo-play':'spec','workshop-logic':'specs','workshop-math':'registry'}[family];
  prefix='const startIndex=Object.keys('+list+').length;\n';
  const iterable=list==='specs'?'Object.entries(specs)':list;
  const loop=blocks.join('\n').match(/^ *for\(const .+window\.CatGames\.register\(.*$/m)[0];
  suffix='\n'+loop.replace(' of '+iterable+')',' of '+iterable+'.slice(startIndex))');
 }
 return blocks.filter(s=>/^(?:add|reg|register|for\(const (?:weights|key) of)/.test(s)).map(s=>prefix+s+suffix);
}
function wrap(body){return "(()=>{\n'use strict';\n"+body+'\n})();\n'}
function split(family,src,original){
 const blocks=statements(src);
 const calls=registrations(family,blocks,original);
 const defs=blocks.filter(s=>/^(?:function|const) /.test(s)).map(body=>({body,names:namesOf(body),users:0}));
 const index=new Map();
 for(const def of defs)for(const name of def.names)index.set(name,def);
 // Match whole identifiers conservatively. A match inside a string can keep
 // an extra helper but never discards a dependency in a template expression.
 function closure(body,needed=new Set()){
  for(const word of body.match(/[\w$]+/g)||[]){
   const def=index.get(word);
   if(!def||needed.has(def))continue;
   needed.add(def);
   def.users++;
   closure(def.body,needed);
  }
  return needed;
 }
 const groups=calls.map(call=>({call,needed:closure(call)}));
 const shared=defs.filter(d=>d.users>1);
 const scope='window.CatGames.parts['+JSON.stringify(family)+']';
 const helpers=shared.map(d=>d.body).join('\n');
 const base=helpers&&wrap(helpers+'\n'+scope+'={'+shared.flatMap(d=>d.names).join(',')+'};');
 const output=registry();
 output.run(base,family);
 assert.deepEqual(Object.keys(output.games),[],family+' registered a game in the helper pack');
 const controllers=groups.map(({call,needed})=>{
  const imports=shared.filter(d=>needed.has(d)).flatMap(d=>d.names);
  const own=defs.filter(d=>needed.has(d)&&d.users===1).map(d=>d.body);
  const header=imports.length?'const {'+imports.join(',')+'}='+scope+';':'';
  const js=wrap([header,...own,call].join('\n'));
  const count=Object.keys(output.games).length;
  output.run(js,family);
  const ids=Object.keys(output.games).slice(count);
  assert(ids.length,'Empty controller in '+family);
  return {js,ids};
 });
 const titles=games=>Object.fromEntries(Object.entries(games).map(([id,g])=>[id,g.name]));
 assert.deepEqual(titles(output.games),titles(original),'Registration mismatch in '+family);
 return {base,controllers};
}
function buildGamePacks(){
 const games={},packs={},files={};
 function asset(name,js){
  const file='web/games/'+name+'.js';
  files[file]=js;
  return file;
 }
 for(const family of families){
  const js=family+'.js',css=family+'.css',key='g-'+family;
  const src=fs.readFileSync(path.join(__dirname,js),'utf8').replace(/\r\n/g,'\n');
  const original=registry();
  original.run(src,js);
  for(const id of Object.keys(original.games)){
   assert(!games[id],'Duplicate game '+id);
   games[id]=key;
  }
  // These modules already contain only one controller each.
  if(['bridge-game','pier-games'].includes(family)){
   packs[key]={js,css};
   continue;
  }
  const {base,controllers}=split(family,src,original.games);
  if(base)packs[key]={js:asset(family,base),css};
  for(const part of controllers){
   const id=part.ids[0],controller='g-'+id;
   packs[controller]={js:asset(id,part.js),...(base?{deps:[key]}:{css})};
   for(const q of part.ids)games[q]=controller;
  }
 }
 fs.mkdirSync(path.join(__dirname,'web/games'),{recursive:true});
 for(const [file,js] of Object.entries(files)){
  const target=path.join(__dirname,file);
  if(!fs.existsSync(target)||fs.readFileSync(target,'utf8')!==js)fs.writeFileSync(target,js);
 }
 return {games,packs};
}
module.exports=buildGamePacks;
if(require.main===module){
 const {games,packs}=buildGamePacks();
 console.log(Object.keys(games).length+' games, '+Object.keys(packs).length+' packs');
}
