// Shared by the web edition and a locally opened index.html. All URLs are
// relative to the page, including when it is hosted under a Pages subpath.
(manifest=>{
'use strict';
const {games,packs}=manifest;
const files=new Map(),pending=new Map(),ready=new Set();
let activate=()=>{};
function resource(url,style=false){
 if(files.has(url))return files.get(url);
 const task=new Promise((resolve,reject)=>{
  const el=document.createElement(style?'link':'script');
  if(style){el.rel='stylesheet';el.href=url}
  else el.src=url;
  el.onload=()=>{el.onload=el.onerror=null;resolve()};
  el.onerror=()=>{
   el.remove();
   files.delete(url);
   reject(new Error('Cannot load '+url));
  };
  document.head.append(el);
 });
 files.set(url,task);
 return task;
}
function load(key){
 if(ready.has(key))return Promise.resolve();
 if(pending.has(key))return pending.get(key);
 const pack=packs[key];
 if(!pack)return Promise.reject(new Error('Unknown pack '+key));
 const {deps=[],js,css}=pack;
 // A controller may use a helper as soon as its script executes.
 const depsReady=Promise.all(deps.map(load));
 const task=Promise.all([
  css&&resource(css,true),
  js?depsReady.then(()=>resource(js)):depsReady
 ]).then(()=>{
  activate(key);
  ready.add(key);
 }).finally(()=>pending.delete(key));
 pending.set(key,task);
 return task;
}
const activities=[
 ['mail','mailDoor','post','猫猫来信'],['classroom','classDoor','class-door','小猫举爪'],
 ['chalk','chalkDoor','chalk-door','猫爪黑板'],['press','pressDoor','press-door','漫画找错'],
 ['stage','reelDoor','stage-door','猫猫平行剧场'],['pairs','duDoor','duet-door','双猫对照课']
];
function doors(){
 return '<div class="practiceLinks">'+activities.map(([key,cls,attr,title],i)=>
  '<button class="'+cls+'" data-'+attr+'="" data-pack="'+key+'">'+window.CatGames.cat(i)+'<span>'+title+'</span></button>'
 ).join('')+'</div>';
}
const routes=[
 ['[data-z-quote],[data-z-open],[data-zoom-album]','zoom'],
 ['#medalCase','gallery'],['[data-lab]','lens'],['[data-open-lesson="0"]','manga'],
 ['[data-open-lesson="1"]','figure'],['[data-trail-wrong],[data-check-clue]','trail']
];
// Do not reopen a dialog if the player changed their mind while waiting.
let intent=0;
document.addEventListener('keydown',event=>{if(event.key==='Escape')intent++},true);
document.addEventListener('click',event=>{
 const id=++intent;
 const button=event.target.closest('button,[data-z-quote]');
 if(!button||button.disabled)return;
 const key=button.dataset.markOpen?'mark-'+button.dataset.markOpen.split('-')[0]:button.dataset.pack||routes.find(([selector])=>button.matches(selector))?.[1];
 if(!key||ready.has(key))return;
 event.stopImmediatePropagation();
 event.preventDefault();
 const current=()=>intent===id&&button.isConnected&&!button.closest('[hidden],dialog:not([open])');
 button.setAttribute('aria-busy','true');
 button.removeAttribute('data-retry');
 load(key).then(()=>{
  button.removeAttribute('aria-busy');
  if(current())button.click();
 },()=>{
  button.removeAttribute('aria-busy');
  if(current())button.setAttribute('data-retry','重试');
 });
},true);
window.CatAssets={games,load,doors,quotes:manifest.quotes,marks:new Set(manifest.marks),connect:init=>{activate=init}};
})
