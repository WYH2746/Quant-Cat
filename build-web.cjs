// Rebuild the checked-in static site. No runtime server or module loader needed.
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const file=name=>path.join(__dirname,name);
const read=name=>fs.readFileSync(file(name),'utf8').replace(/\r\n/g,'\n');
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex').slice(0,12);
function output(name,value){
 if(!fs.existsSync(file(name))||read(name)!==value)fs.writeFileSync(file(name),value);
}
function version(name){
 return name+'?v='+hash(read(name));
}
function buildWeb(){
 const {games,packs}=require('./build-game-packs.cjs')();
 const included=new Set(['press-art.js','stage-art.js']);
 const series=stem=>['123','45','67'].map(s=>stem+'-'+s);
 function bundle(styles,scripts){
  const parts=[];
  if(styles.length){
   // Injecting into the document keeps existing relative image URLs intact.
   const css=styles.map(name=>{
    included.add(name+'.css');
    return read(name+'.css');
   }).join('\n');
   parts.push('(()=>{const s=document.createElement("style");s.textContent='+JSON.stringify(css)+';document.head.append(s)})()');
  }
  for(const name of scripts){
   included.add(name+'.js');
   parts.push(read(name+'.js'));
  }
  return parts.join('\n;\n')+'\n;\n';
 }
 function feature(name,styles,scripts,deps=[]){
  const js='web/'+name+'.js';
  output(js,bundle(styles,scripts));
  packs[name]={js,...(deps.length?{deps}:{})};
 }
 // Keep the small clickable excerpts, not the full guided exercises, on the map.
 const context={window:{}};
 for(const stem of ['zoom','mark'])for(const source of series(stem)){
  const name=source+'.js';
  require('node:vm').runInNewContext(read(name),context,{filename:name});
  included.add(name);
 }
 const {CatZoomRows,CatMarks}=context.window;
 const quotes=Object.fromEntries(Object.entries(CatZoomRows).map(([key,row])=>[key,row.slice(0,2)]));
 const markPacks=[];
 for(let ch=1;ch<=7;ch++){
  const rows=Object.fromEntries(Object.entries(CatMarks).filter(([key])=>key.startsWith(ch+'-')));
  const key='mark-'+ch,js='web/'+key+'.js';
  output(js,'window.CatMarks=Object.assign(window.CatMarks||{},'+JSON.stringify(rows)+');\n');
  markPacks.push(key);
  packs[key]={js};
 }
 feature('zoom',[],series('zoom'));
 feature('manga',['manga'],['manga']);
 feature('figure',[],['figures']);
 feature('trail',['trails'],[...series('trails'),'trails'],['figure']);
 feature('paper',[],['front-page']);
 feature('mail',['mail-compare'],['post'],['manga','figure']);
 feature('classroom',['classroom'],[...series('teach'),'classroom'],['manga','figure']);
 feature('chalk',['chalk'],['chalk-math',...series('chalk'),'chalk'],['manga','figure']);
 feature('press',['press'],[...series('edit'),'press'],['paper','manga','figure']);
 feature('stage',['stage'],[...series('stage'),'stage-book','stage-ticket','stage'],['paper','manga','figure']);
 feature('pairs',['pairs'],['pair-cross',...series('pair'),'pair-book','pairs'],['manga','figure',...markPacks]);
 feature('lens',['lens'],['js/mentor',...series('lens'),'lens-extra','lens-model','lens']);
 feature('gallery',['puzzle'],['proof-pieces','puzzle'],['mail','trail','lens']);
 for(const pack of Object.values(packs)){
  for(const field of ['js','css'])if(pack[field]){
   const name=pack[field];
   included.add(name);
   if(field==='css')included.add(name.replace(/\.css$/,'.js'));
   pack[field]=version(name);
  }
  for(const dep of pack.deps||[])if(!packs[dep])throw Error('Missing dependency '+dep);
 }
 const core=bundle(['voyage','study','atlas-ui','detective','marks','zoom','plain-view','games','web-assets'],[
  'js/sprites','games','study','lesson-parts','answer-lines','atlas-ui','collection','detective',
  'mark-model','marks','zoom-model','zoom',
  ...series('plain'),'plain-extra','plain-hints','plain-view'
 ]);
 const html=read('index.html');
 for(const [,name] of html.matchAll(/<(?:script src|link rel="stylesheet" href)="([^"]+\.(?:js|css))"/g)){
  if(!included.has(name))throw Error('Not assigned to a web pack: '+name);
 }
 const startup='web/core.js';
 output(startup,read('web-assets.js').trimEnd()+'('+JSON.stringify({games,packs,quotes,marks:Object.keys(CatMarks)})+');\n'+core);
 const index=html.replace(/src="web\/core\.js(?:\?v=\w+)?"/,'src="'+version(startup)+'"');
 if(!index.includes('src="'+version(startup)+'"'))throw Error('Missing startup script');
 output('index.html',index);
 return {games,packs};
}
module.exports=buildWeb;
if(require.main===module){
 const {games,packs}=buildWeb();
 console.log('Web edition:',Object.keys(games).length,'games,',Object.keys(packs).length,'packs');
}
