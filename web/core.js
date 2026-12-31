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
})({"games":{"7-6":"g-7-6","7-41":"g-7-6","7-7":"g-7-7","7-42":"g-7-7","7-8":"g-7-8","7-43":"g-7-8","7-9":"g-7-9","7-44":"g-7-9","7-3":"g-7-3","7-11":"g-7-11","7-45":"g-7-11","7-2":"g-7-2","7-38":"g-7-2","7-17":"g-7-17","7-15":"g-7-15","7-48":"g-7-15","7-62":"g-7-15","7-37":"g-7-37","7-16":"g-7-16","7-20":"g-7-16","7-50":"g-7-16","7-18":"g-7-18","7-10":"g-7-10","7-60":"g-7-10","7-49":"g-7-49","7-63":"g-7-63","7-31":"g-7-31","7-58":"g-7-31","2-13":"g-2-13","4-54":"g-4-54","4-86":"g-4-86","5-16":"g-5-16","5-62":"g-5-16","5-39":"g-5-39","1-3":"g-1-3","1-4":"g-1-4","1-5":"g-1-3","2-2":"g-2-2","2-4":"g-2-4","2-11":"g-2-11","2-17":"g-2-17","2-22":"g-2-22","2-25":"g-2-25","2-28":"g-2-28","2-30":"g-2-30","2-37":"g-2-30","2-39":"g-2-39","2-42":"g-2-11","2-44":"g-2-17","2-45":"g-2-45","2-47":"g-2-28","2-49":"g-2-30","2-57":"g-2-57","2-61":"g-2-22","2-65":"g-2-30","3-15":"g-3-15","3-41":"g-3-15","3-42":"g-3-15","3-65":"g-3-15","3-21":"g-3-21","3-24":"g-3-21","3-23":"g-3-23","3-43":"g-3-43","3-26":"g-3-26","3-54":"g-3-26","3-71":"g-3-26","3-72":"g-3-26","3-22":"g-3-22","3-69":"g-3-22","3-50":"g-3-50","3-55":"g-3-50","3-3":"g-3-3","6-4":"g-6-4","6-44":"g-6-4","6-64":"g-6-4","6-79":"g-6-4","6-80":"g-6-4","6-23":"g-6-23","6-63":"g-6-23","6-24":"g-6-24","6-26":"g-6-24","6-78":"g-6-24","6-66":"g-6-66","6-14":"g-6-14","6-77":"g-6-14","6-29":"g-6-29","6-68":"g-6-29","6-30":"g-6-30","6-31":"g-6-30","6-86":"g-6-86","6-81":"g-6-81","4-4":"g-4-4","4-12":"g-4-12","4-11":"g-4-11","4-56":"g-4-56","4-10":"g-4-10","4-55":"g-4-10","4-5":"g-4-5","4-52":"g-4-5","4-40":"g-4-40","4-35":"g-4-35","4-36":"g-4-35","4-19":"g-4-19","4-71":"g-4-71","4-72":"g-4-71","4-32":"g-4-32","4-65":"g-4-32","5-9":"g-5-9","5-37":"g-5-9","5-38":"g-5-9","4-26":"g-4-26","5-5":"g-4-26","5-6":"g-4-26","5-14":"g-4-26","5-15":"g-4-26","5-34":"g-4-26","5-43":"g-4-26","5-44":"g-4-26","5-4":"g-5-4","5-33":"g-5-4","5-13":"g-5-13","5-41":"g-5-13","5-42":"g-5-13","4-31":"g-4-31","4-64":"g-4-31","4-89":"g-4-31","5-3":"g-4-31","5-11":"g-4-31","5-40":"g-4-31","5-1":"g-5-1","5-2":"g-5-1","5-57":"g-5-1","5-58":"g-5-1","5-59":"g-5-1","5-45":"g-5-45","5-48":"g-5-48","5-47":"g-5-47","5-63":"g-5-47","4-21":"g-4-21","4-30":"g-4-30","4-87":"g-4-30","4-88":"g-4-30","4-96":"g-4-96","2-8":"g-2-8","2-10":"g-2-10","2-46":"g-2-46","2-54":"g-2-54","2-58":"g-2-58","7-4":"g-7-4","7-39":"g-7-4","7-5":"g-7-5","7-40":"g-7-5","7-19":"g-7-19","7-21":"g-7-21","7-23":"g-7-23","7-28":"g-7-28","7-30":"g-7-30","7-32":"g-7-32","7-35":"g-7-35","3-7":"g-3-7","3-36":"g-3-7","3-8":"g-3-8","3-17":"g-3-17","3-10":"g-3-10","3-25":"g-3-25","3-28":"g-3-28","3-56":"g-3-56","3-29":"g-3-29","3-75":"g-3-29","3-51":"g-3-51","3-49":"g-3-49","3-45":"g-3-45","3-66":"g-3-66","4-2":"g-4-2","4-6":"g-4-6","4-7":"g-4-6","4-8":"g-4-6","4-53":"g-4-6","4-20":"g-4-20","4-59":"g-4-20","4-22":"g-4-22","4-25":"g-4-25","4-61":"g-4-25","4-43":"g-4-43","4-45":"g-4-45","4-46":"g-4-45","4-70":"g-4-70","4-80":"g-4-80","5-12":"g-5-12","5-10":"g-5-10","5-60":"g-5-10","5-61":"g-5-10","5-26":"g-5-26","6-2":"g-6-2","6-3":"g-6-3","6-10":"g-6-10","6-20":"g-6-20","6-32":"g-6-32","6-33":"g-6-33","6-35":"g-6-35","6-38":"g-6-38","6-40":"g-6-2","6-43":"g-6-3","6-61":"g-6-20","6-70":"g-6-33","6-72":"g-6-72","6-76":"g-6-10","6-82":"g-6-2","6-87":"g-6-33","2-1":"g-2-1","2-38":"g-2-1","2-55":"g-2-1","2-20":"g-2-20","2-60":"g-2-20","2-9":"g-2-9","2-40":"g-2-9","4-50":"g-pier-games","4-23":"g-4-23","5-17":"g-5-17","5-46":"g-5-17","5-19":"g-5-19","5-20":"g-5-19","5-21":"g-5-21","5-49":"g-5-21","4-9":"g-4-9","5-18":"g-5-18","4-28":"g-4-28","4-29":"g-4-28","4-63":"g-4-28","4-27":"g-4-27","4-62":"g-4-27","5-7":"g-5-7","5-8":"g-5-7","5-35":"g-5-7","5-36":"g-5-7","7-12":"g-7-12","7-46":"g-7-12","7-13":"g-7-13","7-61":"g-7-13","3-16":"g-3-16","6-12":"g-3-16","2-3":"g-bridge-game","2-6":"g-2-6","2-7":"g-2-7","2-14":"g-2-14","2-16":"g-2-16","2-23":"g-2-23","2-24":"g-2-24","2-29":"g-2-23","2-43":"g-2-16","2-48":"g-2-48","2-56":"g-2-6","2-62":"g-2-48","5-25":"g-5-25","5-28":"g-5-25","5-29":"g-5-25","5-53":"g-5-25","5-27":"g-5-27","5-30":"g-5-27","5-22":"g-5-22","5-64":"g-5-22","5-23":"g-5-23","5-24":"g-5-24","5-31":"g-5-31","5-55":"g-5-31","5-32":"g-5-32","5-56":"g-5-32","5-51":"g-5-51","5-65":"g-5-51","5-50":"g-5-50","7-36":"g-7-36","7-59":"g-7-36","7-14":"g-7-14","7-47":"g-7-14","7-22":"g-7-22","7-26":"g-7-22","7-24":"g-7-24","7-53":"g-7-24","7-25":"g-7-25","7-54":"g-7-25","7-29":"g-7-29","7-52":"g-7-52","7-65":"g-7-65","7-55":"g-7-55","7-56":"g-7-56","7-57":"g-7-57","7-67":"g-7-57","4-90":"g-4-90","7-66":"g-7-66","6-1":"g-6-1","6-5":"g-6-5","6-8":"g-6-5","6-11":"g-6-11","6-13":"g-6-13","6-16":"g-6-13","6-17":"g-6-17","6-18":"g-6-18","6-21":"g-6-21","6-27":"g-6-27","6-28":"g-6-28","6-34":"g-6-34","6-36":"g-6-36","6-37":"g-6-36","6-39":"g-6-39","6-41":"g-6-41","6-42":"g-6-42","6-45":"g-6-45","6-46":"g-6-46","6-48":"g-6-45","6-49":"g-6-49","6-50":"g-6-50","6-51":"g-6-51","6-53":"g-6-53","6-55":"g-6-55","6-56":"g-6-13","6-57":"g-6-13","6-59":"g-6-18","6-62":"g-6-21","6-65":"g-6-65","6-71":"g-6-71","6-74":"g-6-11","6-83":"g-6-83","6-84":"g-6-84","6-85":"g-6-85","3-1":"g-3-1","3-31":"g-3-1","3-5":"g-3-5","3-6":"g-3-5","3-34":"g-3-5","3-35":"g-3-5","3-9":"g-3-9","3-11":"g-3-11","3-12":"g-3-12","3-18":"g-3-18","3-44":"g-3-18","3-19":"g-3-19","3-67":"g-3-19","3-20":"g-3-20","3-47":"g-3-47","3-48":"g-3-47","3-27":"g-3-27","3-30":"g-3-30","3-37":"g-3-37","3-40":"g-3-40","3-52":"g-3-52","3-53":"g-3-53","3-57":"g-3-57","3-58":"g-3-58","3-59":"g-3-59","3-61":"g-3-61","3-62":"g-3-62","3-68":"g-3-68","3-73":"g-3-73","3-74":"g-3-74","3-76":"g-3-76","3-77":"g-3-77","4-1":"g-4-1","4-47":"g-4-1","4-3":"g-4-3","4-13":"g-4-13","4-57":"g-4-13","4-15":"g-4-15","4-16":"g-4-16","4-58":"g-4-16","4-18":"g-4-18","4-17":"g-4-17","4-42":"g-4-17","4-79":"g-4-17","4-24":"g-4-24","4-60":"g-4-24","4-34":"g-4-34","4-51":"g-4-51","4-37":"g-4-37","4-66":"g-4-37","4-78":"g-4-37","4-83":"g-4-37","4-38":"g-4-38","4-67":"g-4-38","4-41":"g-4-41","4-68":"g-4-41","4-44":"g-4-44","4-69":"g-4-44","4-48":"g-4-48","4-49":"g-4-48","4-76":"g-4-48","4-73":"g-4-73","4-74":"g-4-73","4-75":"g-4-75","4-94":"g-4-75","4-95":"g-4-75","4-93":"g-4-93","4-77":"g-4-77","2-5":"g-2-5","2-12":"g-2-12","2-15":"g-2-15","2-18":"g-2-18","2-19":"g-2-19","2-21":"g-2-21","2-26":"g-2-26","2-27":"g-2-26","2-32":"g-2-15","2-33":"g-2-33","2-34":"g-2-34","2-35":"g-2-35","2-41":"g-2-5","2-50":"g-2-35","2-51":"g-2-15","2-52":"g-2-19","2-59":"g-2-18","2-64":"g-2-33"},"packs":{"g-algo-play":{"js":"web/games/algo-play.js?v=bca52507597e","css":"algo-play.css?v=95ba1f7a2325"},"g-7-6":{"js":"web/games/7-6.js?v=81a6f4dc39fc","deps":["g-algo-play"]},"g-7-7":{"js":"web/games/7-7.js?v=095c87eee822","deps":["g-algo-play"]},"g-7-8":{"js":"web/games/7-8.js?v=11859ed335c9","deps":["g-algo-play"]},"g-7-9":{"js":"web/games/7-9.js?v=abbe3a17b60e","deps":["g-algo-play"]},"g-7-3":{"js":"web/games/7-3.js?v=c7c134d5a94b","deps":["g-algo-play"]},"g-7-11":{"js":"web/games/7-11.js?v=98384a7bc630","deps":["g-algo-play"]},"g-7-2":{"js":"web/games/7-2.js?v=3c30adb05514","deps":["g-algo-play"]},"g-7-17":{"js":"web/games/7-17.js?v=ea990286e1d2","deps":["g-algo-play"]},"g-7-15":{"js":"web/games/7-15.js?v=0639c6fd3b64","deps":["g-algo-play"]},"g-7-37":{"js":"web/games/7-37.js?v=7e3f65f9399c","deps":["g-algo-play"]},"g-7-16":{"js":"web/games/7-16.js?v=47f0b7aa727a","deps":["g-algo-play"]},"g-7-18":{"js":"web/games/7-18.js?v=9f63e4def9de","deps":["g-algo-play"]},"g-7-10":{"js":"web/games/7-10.js?v=22da1e1f1ebb","deps":["g-algo-play"]},"g-7-49":{"js":"web/games/7-49.js?v=98460f607c26","deps":["g-algo-play"]},"g-7-63":{"js":"web/games/7-63.js?v=3934e8cc8a4b","deps":["g-algo-play"]},"g-7-31":{"js":"web/games/7-31.js?v=e0f0735fbc6d","deps":["g-algo-play"]},"g-routes-play":{"js":"web/games/routes-play.js?v=285ee6616851","css":"routes-play.css?v=c4b6e3e21027"},"g-2-13":{"js":"web/games/2-13.js?v=6b5cb897a69b","deps":["g-routes-play"]},"g-4-54":{"js":"web/games/4-54.js?v=6802a4d357b9","deps":["g-routes-play"]},"g-4-86":{"js":"web/games/4-86.js?v=2fd62409455b","deps":["g-routes-play"]},"g-5-16":{"js":"web/games/5-16.js?v=8a61114b3b8d","deps":["g-routes-play"]},"g-5-39":{"js":"web/games/5-39.js?v=3ea4d36741c9","deps":["g-routes-play"]},"g-logic-play":{"js":"web/games/logic-play.js?v=2978e952433e","css":"logic-play.css?v=883355347ffe"},"g-1-3":{"js":"web/games/1-3.js?v=ba72d9c7121b","deps":["g-logic-play"]},"g-1-4":{"js":"web/games/1-4.js?v=4c4b847ba69e","deps":["g-logic-play"]},"g-2-2":{"js":"web/games/2-2.js?v=4350ac992a5f","deps":["g-logic-play"]},"g-2-4":{"js":"web/games/2-4.js?v=2321bb8f70f0","deps":["g-logic-play"]},"g-2-11":{"js":"web/games/2-11.js?v=a01b9d4680c4","deps":["g-logic-play"]},"g-2-17":{"js":"web/games/2-17.js?v=7d7186f74b93","deps":["g-logic-play"]},"g-2-22":{"js":"web/games/2-22.js?v=87143884b9aa","deps":["g-logic-play"]},"g-2-25":{"js":"web/games/2-25.js?v=229b61f4f88d","deps":["g-logic-play"]},"g-2-28":{"js":"web/games/2-28.js?v=32d344f3b617","deps":["g-logic-play"]},"g-2-30":{"js":"web/games/2-30.js?v=1f34569610bb","deps":["g-logic-play"]},"g-2-39":{"js":"web/games/2-39.js?v=51beeec2ecc9","deps":["g-logic-play"]},"g-2-45":{"js":"web/games/2-45.js?v=20c8c9cb6cd3","deps":["g-logic-play"]},"g-2-57":{"js":"web/games/2-57.js?v=d2ffe5eae08b","deps":["g-logic-play"]},"g-math-play":{"js":"web/games/math-play.js?v=cf609ca69315","css":"math-play.css?v=c716d64d0689"},"g-3-15":{"js":"web/games/3-15.js?v=e5f98880335e","deps":["g-math-play"]},"g-3-21":{"js":"web/games/3-21.js?v=2e6ba3afae13","deps":["g-math-play"]},"g-3-23":{"js":"web/games/3-23.js?v=49e1513df213","deps":["g-math-play"]},"g-3-43":{"js":"web/games/3-43.js?v=b8cc0e61ffca","deps":["g-math-play"]},"g-3-26":{"js":"web/games/3-26.js?v=367b9fdd954f","deps":["g-math-play"]},"g-3-22":{"js":"web/games/3-22.js?v=298c4f78b5f1","deps":["g-math-play"]},"g-3-50":{"js":"web/games/3-50.js?v=08460c073bd8","deps":["g-math-play"]},"g-3-3":{"js":"web/games/3-3.js?v=5990bb3ec420","deps":["g-math-play"]},"g-6-4":{"js":"web/games/6-4.js?v=aceec84f956c","deps":["g-math-play"]},"g-6-23":{"js":"web/games/6-23.js?v=8cb36e45e76c","deps":["g-math-play"]},"g-6-24":{"js":"web/games/6-24.js?v=6a11e7a969b5","deps":["g-math-play"]},"g-6-66":{"js":"web/games/6-66.js?v=3a98bf778271","deps":["g-math-play"]},"g-6-14":{"js":"web/games/6-14.js?v=ad8ca122e5ee","deps":["g-math-play"]},"g-6-29":{"js":"web/games/6-29.js?v=f738c1d38717","deps":["g-math-play"]},"g-6-30":{"js":"web/games/6-30.js?v=e81a94ede29d","deps":["g-math-play"]},"g-6-86":{"js":"web/games/6-86.js?v=ffb207d958cf","deps":["g-math-play"]},"g-6-81":{"js":"web/games/6-81.js?v=3b2076150430","deps":["g-math-play"]},"g-prob-play":{"js":"web/games/prob-play.js?v=3ca7506581a3","css":"prob-play.css?v=6f266d4fef6c"},"g-4-4":{"js":"web/games/4-4.js?v=30f45932819e","deps":["g-prob-play"]},"g-4-12":{"js":"web/games/4-12.js?v=04b3e06e618f","deps":["g-prob-play"]},"g-4-11":{"js":"web/games/4-11.js?v=363228bf6a55","deps":["g-prob-play"]},"g-4-56":{"js":"web/games/4-56.js?v=769acd10cda6","deps":["g-prob-play"]},"g-4-10":{"js":"web/games/4-10.js?v=b88ae8487364","deps":["g-prob-play"]},"g-4-5":{"js":"web/games/4-5.js?v=7a91fd632e11","deps":["g-prob-play"]},"g-4-40":{"js":"web/games/4-40.js?v=ea40eaffa4c7","deps":["g-prob-play"]},"g-4-35":{"js":"web/games/4-35.js?v=bb6937631a04","deps":["g-prob-play"]},"g-4-19":{"js":"web/games/4-19.js?v=165a94af867f","deps":["g-prob-play"]},"g-4-71":{"js":"web/games/4-71.js?v=75fe2b7b3730","deps":["g-prob-play"]},"g-4-32":{"js":"web/games/4-32.js?v=a7902223bb94","deps":["g-prob-play"]},"g-5-9":{"js":"web/games/5-9.js?v=7e29b320735c","deps":["g-prob-play"]},"g-4-26":{"js":"web/games/4-26.js?v=1724ba30f65c","deps":["g-prob-play"]},"g-5-4":{"js":"web/games/5-4.js?v=a2a0c7468480","deps":["g-prob-play"]},"g-5-13":{"js":"web/games/5-13.js?v=a84f31b34e00","deps":["g-prob-play"]},"g-4-31":{"js":"web/games/4-31.js?v=dde91553d3da","deps":["g-prob-play"]},"g-5-1":{"js":"web/games/5-1.js?v=99a8e7a8168b","deps":["g-prob-play"]},"g-5-45":{"js":"web/games/5-45.js?v=8c965e8b238a","deps":["g-prob-play"]},"g-5-48":{"js":"web/games/5-48.js?v=22df8a4f7cd9","deps":["g-prob-play"]},"g-5-47":{"js":"web/games/5-47.js?v=8bef1c8c7179","deps":["g-prob-play"]},"g-4-21":{"js":"web/games/4-21.js?v=f634bf94292e","deps":["g-prob-play"]},"g-4-30":{"js":"web/games/4-30.js?v=f4ce82a4cf0d","deps":["g-prob-play"]},"g-4-96":{"js":"web/games/4-96.js?v=840a79dceeff","deps":["g-prob-play"]},"g-workshop-logic":{"js":"web/games/workshop-logic.js?v=e3c6ce198e4f","css":"workshop-logic.css?v=d2808d04d423"},"g-2-8":{"js":"web/games/2-8.js?v=0b3b3dc06e87","deps":["g-workshop-logic"]},"g-2-10":{"js":"web/games/2-10.js?v=d94e49b877ab","deps":["g-workshop-logic"]},"g-2-46":{"js":"web/games/2-46.js?v=09cfe93a0dab","deps":["g-workshop-logic"]},"g-2-54":{"js":"web/games/2-54.js?v=629e56d91500","deps":["g-workshop-logic"]},"g-2-58":{"js":"web/games/2-58.js?v=f99c23d794c3","deps":["g-workshop-logic"]},"g-7-4":{"js":"web/games/7-4.js?v=ce102631861c","deps":["g-workshop-logic"]},"g-7-5":{"js":"web/games/7-5.js?v=9b0b04806c69","deps":["g-workshop-logic"]},"g-7-19":{"js":"web/games/7-19.js?v=33f3c01c2ef0","deps":["g-workshop-logic"]},"g-7-21":{"js":"web/games/7-21.js?v=8fc677ba2cf9","deps":["g-workshop-logic"]},"g-7-23":{"js":"web/games/7-23.js?v=41add2ab6835","deps":["g-workshop-logic"]},"g-7-28":{"js":"web/games/7-28.js?v=be6f6fcad81a","deps":["g-workshop-logic"]},"g-7-30":{"js":"web/games/7-30.js?v=6c449c18af49","deps":["g-workshop-logic"]},"g-7-32":{"js":"web/games/7-32.js?v=e3e75e9b6f6d","deps":["g-workshop-logic"]},"g-7-35":{"js":"web/games/7-35.js?v=b248b044130f","deps":["g-workshop-logic"]},"g-workshop-math":{"js":"web/games/workshop-math.js?v=92b23fdbfdf5","css":"workshop-math.css?v=0ed272cdcce7"},"g-3-7":{"js":"web/games/3-7.js?v=b4069ad2fd4f","deps":["g-workshop-math"]},"g-3-8":{"js":"web/games/3-8.js?v=388204137aaf","deps":["g-workshop-math"]},"g-3-17":{"js":"web/games/3-17.js?v=41ac62c97428","deps":["g-workshop-math"]},"g-3-10":{"js":"web/games/3-10.js?v=25f851c780f5","deps":["g-workshop-math"]},"g-3-25":{"js":"web/games/3-25.js?v=bfee214feac1","deps":["g-workshop-math"]},"g-3-28":{"js":"web/games/3-28.js?v=ad38ae15f909","deps":["g-workshop-math"]},"g-3-56":{"js":"web/games/3-56.js?v=568b7d3760ca","deps":["g-workshop-math"]},"g-3-29":{"js":"web/games/3-29.js?v=8b013800a945","deps":["g-workshop-math"]},"g-3-51":{"js":"web/games/3-51.js?v=2f187f356b23","deps":["g-workshop-math"]},"g-3-49":{"js":"web/games/3-49.js?v=22aa49a05ad0","deps":["g-workshop-math"]},"g-3-45":{"js":"web/games/3-45.js?v=52d0927a8434","deps":["g-workshop-math"]},"g-3-66":{"js":"web/games/3-66.js?v=a84cb8038b7e","deps":["g-workshop-math"]},"g-workshop-prob":{"js":"web/games/workshop-prob.js?v=ccc08110fa42","css":"workshop-prob.css?v=919a3b285f26"},"g-4-2":{"js":"web/games/4-2.js?v=7fee5768a16e","deps":["g-workshop-prob"]},"g-4-6":{"js":"web/games/4-6.js?v=f8548a6cce62","deps":["g-workshop-prob"]},"g-4-20":{"js":"web/games/4-20.js?v=d0343af7749b","deps":["g-workshop-prob"]},"g-4-22":{"js":"web/games/4-22.js?v=978990c34daf","deps":["g-workshop-prob"]},"g-4-25":{"js":"web/games/4-25.js?v=60dd1aa28386","deps":["g-workshop-prob"]},"g-4-43":{"js":"web/games/4-43.js?v=e948743b225f","deps":["g-workshop-prob"]},"g-4-45":{"js":"web/games/4-45.js?v=10c98243b13e","deps":["g-workshop-prob"]},"g-4-70":{"js":"web/games/4-70.js?v=bd8a493009bc","deps":["g-workshop-prob"]},"g-4-80":{"js":"web/games/4-80.js?v=7460f46eeab8","deps":["g-workshop-prob"]},"g-5-12":{"js":"web/games/5-12.js?v=09a404fcfeb1","deps":["g-workshop-prob"]},"g-5-10":{"js":"web/games/5-10.js?v=68a38a22dd2a","deps":["g-workshop-prob"]},"g-5-26":{"js":"web/games/5-26.js?v=2180f145468f","deps":["g-workshop-prob"]},"g-workshop-fin":{"js":"web/games/workshop-fin.js?v=41c2297d77e2","css":"workshop-fin.css?v=ce2fbdcfdd30"},"g-6-2":{"js":"web/games/6-2.js?v=62e1d98f1554","deps":["g-workshop-fin"]},"g-6-3":{"js":"web/games/6-3.js?v=2634426d0b3b","deps":["g-workshop-fin"]},"g-6-10":{"js":"web/games/6-10.js?v=2602820579e8","deps":["g-workshop-fin"]},"g-6-20":{"js":"web/games/6-20.js?v=56db06e2d99e","deps":["g-workshop-fin"]},"g-6-32":{"js":"web/games/6-32.js?v=a500aff5a133","deps":["g-workshop-fin"]},"g-6-33":{"js":"web/games/6-33.js?v=0675bd053703","deps":["g-workshop-fin"]},"g-6-35":{"js":"web/games/6-35.js?v=1dfa439a6590","deps":["g-workshop-fin"]},"g-6-38":{"js":"web/games/6-38.js?v=72ea3b27ce61","deps":["g-workshop-fin"]},"g-6-72":{"js":"web/games/6-72.js?v=c97f1ef08027","deps":["g-workshop-fin"]},"g-2-1":{"js":"web/games/2-1.js?v=41652a0b9582","css":"crew-games.css?v=acda5fd1f080"},"g-2-20":{"js":"web/games/2-20.js?v=ce0eafc5dc8c","css":"crew-games.css?v=acda5fd1f080"},"g-2-9":{"js":"web/games/2-9.js?v=8c8644b9696b","css":"crew-games.css?v=acda5fd1f080"},"g-pier-games":{"js":"pier-games.js?v=ff20ea0d0b29","css":"pier-games.css?v=55cd57ce58f7"},"g-market-games":{"js":"web/games/market-games.js?v=2f9c5153f52f","css":"market-games.css?v=472c34d88261"},"g-4-23":{"js":"web/games/4-23.js?v=9e09d008a85e","deps":["g-market-games"]},"g-5-17":{"js":"web/games/5-17.js?v=dee83be0c047","deps":["g-market-games"]},"g-5-19":{"js":"web/games/5-19.js?v=4616978a9304","deps":["g-market-games"]},"g-5-21":{"js":"web/games/5-21.js?v=65d5f0540770","deps":["g-market-games"]},"g-4-9":{"js":"web/games/4-9.js?v=db1f374c8df9","deps":["g-market-games"]},"g-5-18":{"js":"web/games/5-18.js?v=0eb0f1d2a905","deps":["g-market-games"]},"g-4-28":{"js":"web/games/4-28.js?v=72a944339d8b","deps":["g-market-games"]},"g-4-27":{"js":"web/games/4-27.js?v=cba999353435","deps":["g-market-games"]},"g-5-7":{"js":"web/games/5-7.js?v=a8b9d83e13cd","deps":["g-market-games"]},"g-7-12":{"js":"web/games/7-12.js?v=bb812c6e2858","deps":["g-market-games"]},"g-7-13":{"js":"web/games/7-13.js?v=0346f5de0263","deps":["g-market-games"]},"g-3-16":{"js":"web/games/3-16.js?v=e6f23fa59c60","deps":["g-market-games"]},"g-bridge-game":{"js":"bridge-game.js?v=900138c14c0c","css":"bridge-game.css?v=53706779e51d"},"g-harbor-games":{"js":"web/games/harbor-games.js?v=61001054908e","css":"harbor-games.css?v=fd23af2f2359"},"g-2-6":{"js":"web/games/2-6.js?v=ccc721f9fa67","deps":["g-harbor-games"]},"g-2-7":{"js":"web/games/2-7.js?v=200c0ce856d5","deps":["g-harbor-games"]},"g-2-14":{"js":"web/games/2-14.js?v=afdfc58b145b","deps":["g-harbor-games"]},"g-2-16":{"js":"web/games/2-16.js?v=5245e3ad984b","deps":["g-harbor-games"]},"g-2-23":{"js":"web/games/2-23.js?v=e48adc5fd16e","deps":["g-harbor-games"]},"g-2-24":{"js":"web/games/2-24.js?v=7f87c30c5a78","deps":["g-harbor-games"]},"g-2-48":{"js":"web/games/2-48.js?v=5c5c76d153fd","deps":["g-harbor-games"]},"g-more-dock":{"js":"web/games/more-dock.js?v=787fbfb4205c","css":"more-dock.css?v=68ce935a476c"},"g-5-25":{"js":"web/games/5-25.js?v=ae25f7551b56","deps":["g-more-dock"]},"g-5-27":{"js":"web/games/5-27.js?v=84e4b43e4d2c","deps":["g-more-dock"]},"g-5-22":{"js":"web/games/5-22.js?v=f12b54e02c2a","deps":["g-more-dock"]},"g-5-23":{"js":"web/games/5-23.js?v=06374ffb11d6","deps":["g-more-dock"]},"g-5-24":{"js":"web/games/5-24.js?v=bb4c8a823fa5","deps":["g-more-dock"]},"g-5-31":{"js":"web/games/5-31.js?v=0d4e9d5d7655","deps":["g-more-dock"]},"g-5-32":{"js":"web/games/5-32.js?v=b476ff7082ab","deps":["g-more-dock"]},"g-5-51":{"js":"web/games/5-51.js?v=c40c8bdbd198","deps":["g-more-dock"]},"g-5-50":{"js":"web/games/5-50.js?v=120bc1dcd49a","deps":["g-more-dock"]},"g-7-36":{"js":"web/games/7-36.js?v=ce23df8c202a","deps":["g-more-dock"]},"g-7-14":{"js":"web/games/7-14.js?v=85ddc068f5f6","deps":["g-more-dock"]},"g-7-22":{"js":"web/games/7-22.js?v=3f1c7b36b12c","deps":["g-more-dock"]},"g-7-24":{"js":"web/games/7-24.js?v=901300786e09","deps":["g-more-dock"]},"g-7-25":{"js":"web/games/7-25.js?v=feaf092222df","deps":["g-more-dock"]},"g-7-29":{"js":"web/games/7-29.js?v=37c1e3de28be","deps":["g-more-dock"]},"g-7-52":{"js":"web/games/7-52.js?v=4faafac088ab","deps":["g-more-dock"]},"g-7-65":{"js":"web/games/7-65.js?v=b21d90c98d45","deps":["g-more-dock"]},"g-7-55":{"js":"web/games/7-55.js?v=a02e44fbf62d","deps":["g-more-dock"]},"g-7-56":{"js":"web/games/7-56.js?v=b92c23bd43d4","deps":["g-more-dock"]},"g-7-57":{"js":"web/games/7-57.js?v=4e928e43866d","deps":["g-more-dock"]},"g-4-90":{"js":"web/games/4-90.js?v=973e1a0717da","deps":["g-more-dock"]},"g-7-66":{"js":"web/games/7-66.js?v=0cd5507e0de2","deps":["g-more-dock"]},"g-more-fin":{"js":"web/games/more-fin.js?v=9b721f0d16a7","css":"more-fin.css?v=0b45511fe045"},"g-6-1":{"js":"web/games/6-1.js?v=4d641a79ce70","deps":["g-more-fin"]},"g-6-5":{"js":"web/games/6-5.js?v=1297a4b1d335","deps":["g-more-fin"]},"g-6-11":{"js":"web/games/6-11.js?v=dbcd544ef7d6","deps":["g-more-fin"]},"g-6-13":{"js":"web/games/6-13.js?v=31c824f2590d","deps":["g-more-fin"]},"g-6-17":{"js":"web/games/6-17.js?v=25229d4ea1b6","deps":["g-more-fin"]},"g-6-18":{"js":"web/games/6-18.js?v=265648ea9a9b","deps":["g-more-fin"]},"g-6-21":{"js":"web/games/6-21.js?v=eb6f0309d464","deps":["g-more-fin"]},"g-6-27":{"js":"web/games/6-27.js?v=ae6c21b19244","deps":["g-more-fin"]},"g-6-28":{"js":"web/games/6-28.js?v=d26af2dd750a","deps":["g-more-fin"]},"g-6-34":{"js":"web/games/6-34.js?v=638a3e36cea7","deps":["g-more-fin"]},"g-6-36":{"js":"web/games/6-36.js?v=aad4fc92d851","deps":["g-more-fin"]},"g-6-39":{"js":"web/games/6-39.js?v=42aea005920b","deps":["g-more-fin"]},"g-6-41":{"js":"web/games/6-41.js?v=8ac563215554","deps":["g-more-fin"]},"g-6-42":{"js":"web/games/6-42.js?v=2cc7b882cec9","deps":["g-more-fin"]},"g-6-45":{"js":"web/games/6-45.js?v=02e9edda1640","deps":["g-more-fin"]},"g-6-46":{"js":"web/games/6-46.js?v=f33c43c71d42","deps":["g-more-fin"]},"g-6-49":{"js":"web/games/6-49.js?v=fa673de38a4a","deps":["g-more-fin"]},"g-6-50":{"js":"web/games/6-50.js?v=724ef1dcba2f","deps":["g-more-fin"]},"g-6-51":{"js":"web/games/6-51.js?v=36c37de6d797","deps":["g-more-fin"]},"g-6-53":{"js":"web/games/6-53.js?v=a3fbdee0f1e6","deps":["g-more-fin"]},"g-6-55":{"js":"web/games/6-55.js?v=4fae7fdc27df","deps":["g-more-fin"]},"g-6-65":{"js":"web/games/6-65.js?v=c9b79c0c0191","deps":["g-more-fin"]},"g-6-71":{"js":"web/games/6-71.js?v=e9e5451ded70","deps":["g-more-fin"]},"g-6-83":{"js":"web/games/6-83.js?v=6a757c8b517d","deps":["g-more-fin"]},"g-6-84":{"js":"web/games/6-84.js?v=bc4e4d7b18e9","deps":["g-more-fin"]},"g-6-85":{"js":"web/games/6-85.js?v=5b608681e026","deps":["g-more-fin"]},"g-more-math":{"js":"web/games/more-math.js?v=e7b5911f789d","css":"more-math.css?v=738116d6351d"},"g-3-1":{"js":"web/games/3-1.js?v=0ccd09201b15","deps":["g-more-math"]},"g-3-5":{"js":"web/games/3-5.js?v=ab1c0ddc2072","deps":["g-more-math"]},"g-3-9":{"js":"web/games/3-9.js?v=62f39f84fb6e","deps":["g-more-math"]},"g-3-11":{"js":"web/games/3-11.js?v=9cd6272d6318","deps":["g-more-math"]},"g-3-12":{"js":"web/games/3-12.js?v=74c8ad261c75","deps":["g-more-math"]},"g-3-18":{"js":"web/games/3-18.js?v=9338b450fc74","deps":["g-more-math"]},"g-3-19":{"js":"web/games/3-19.js?v=75895df0162a","deps":["g-more-math"]},"g-3-20":{"js":"web/games/3-20.js?v=cb6208838611","deps":["g-more-math"]},"g-3-47":{"js":"web/games/3-47.js?v=10c0d52e38fc","deps":["g-more-math"]},"g-3-27":{"js":"web/games/3-27.js?v=caed032a9ccc","deps":["g-more-math"]},"g-3-30":{"js":"web/games/3-30.js?v=26ed9d452cdb","deps":["g-more-math"]},"g-3-37":{"js":"web/games/3-37.js?v=f2756668ed19","deps":["g-more-math"]},"g-3-40":{"js":"web/games/3-40.js?v=a8d67e05f223","deps":["g-more-math"]},"g-3-52":{"js":"web/games/3-52.js?v=e5e8cae83cb3","deps":["g-more-math"]},"g-3-53":{"js":"web/games/3-53.js?v=0d7376b63c90","deps":["g-more-math"]},"g-3-57":{"js":"web/games/3-57.js?v=14d427f98f3e","deps":["g-more-math"]},"g-3-58":{"js":"web/games/3-58.js?v=685bb2609efd","deps":["g-more-math"]},"g-3-59":{"js":"web/games/3-59.js?v=8e61add63d5d","deps":["g-more-math"]},"g-3-61":{"js":"web/games/3-61.js?v=bb0fce4afae8","deps":["g-more-math"]},"g-3-62":{"js":"web/games/3-62.js?v=93c9acb14a6d","deps":["g-more-math"]},"g-3-68":{"js":"web/games/3-68.js?v=8f4a2306c56a","deps":["g-more-math"]},"g-3-73":{"js":"web/games/3-73.js?v=356741fbb423","deps":["g-more-math"]},"g-3-74":{"js":"web/games/3-74.js?v=b351723332eb","deps":["g-more-math"]},"g-3-76":{"js":"web/games/3-76.js?v=f8f4eda33a48","deps":["g-more-math"]},"g-3-77":{"js":"web/games/3-77.js?v=85902f1a564e","deps":["g-more-math"]},"g-more-prob":{"js":"web/games/more-prob.js?v=710a79ee2cbd","css":"more-prob.css?v=0c983fab8716"},"g-4-1":{"js":"web/games/4-1.js?v=0573ef95a9de","deps":["g-more-prob"]},"g-4-3":{"js":"web/games/4-3.js?v=6b1dd81b6492","deps":["g-more-prob"]},"g-4-13":{"js":"web/games/4-13.js?v=1c8249eded27","deps":["g-more-prob"]},"g-4-15":{"js":"web/games/4-15.js?v=aeb7f525f887","deps":["g-more-prob"]},"g-4-16":{"js":"web/games/4-16.js?v=52abc9bd4f23","deps":["g-more-prob"]},"g-4-18":{"js":"web/games/4-18.js?v=aee0e9708f45","deps":["g-more-prob"]},"g-4-17":{"js":"web/games/4-17.js?v=0ce5b26de82b","deps":["g-more-prob"]},"g-4-24":{"js":"web/games/4-24.js?v=8301c16a44d3","deps":["g-more-prob"]},"g-4-34":{"js":"web/games/4-34.js?v=75ab9a13bed4","deps":["g-more-prob"]},"g-4-51":{"js":"web/games/4-51.js?v=555485ac63de","deps":["g-more-prob"]},"g-4-37":{"js":"web/games/4-37.js?v=9f779a5bd5da","deps":["g-more-prob"]},"g-4-38":{"js":"web/games/4-38.js?v=2e58829c1b70","deps":["g-more-prob"]},"g-4-41":{"js":"web/games/4-41.js?v=89017ca77237","deps":["g-more-prob"]},"g-4-44":{"js":"web/games/4-44.js?v=c7a8d82f743b","deps":["g-more-prob"]},"g-4-48":{"js":"web/games/4-48.js?v=31c99dffe90e","deps":["g-more-prob"]},"g-4-73":{"js":"web/games/4-73.js?v=9f8fb3dd3b22","deps":["g-more-prob"]},"g-4-75":{"js":"web/games/4-75.js?v=17214322305d","deps":["g-more-prob"]},"g-4-93":{"js":"web/games/4-93.js?v=122058abcb37","deps":["g-more-prob"]},"g-4-77":{"js":"web/games/4-77.js?v=53c328cd0d85","deps":["g-more-prob"]},"g-shell-games":{"js":"web/games/shell-games.js?v=5f28aa24a9c1","css":"shell-games.css?v=67ba2958b2da"},"g-2-5":{"js":"web/games/2-5.js?v=c2af29b50a4c","deps":["g-shell-games"]},"g-2-12":{"js":"web/games/2-12.js?v=f90977c161e7","deps":["g-shell-games"]},"g-2-15":{"js":"web/games/2-15.js?v=98aea5b94d6f","deps":["g-shell-games"]},"g-2-18":{"js":"web/games/2-18.js?v=1fedee40f335","deps":["g-shell-games"]},"g-2-19":{"js":"web/games/2-19.js?v=0a2b6c8e6a7c","deps":["g-shell-games"]},"g-2-21":{"js":"web/games/2-21.js?v=99730ed477d0","deps":["g-shell-games"]},"g-2-26":{"js":"web/games/2-26.js?v=6f0e7b5056d2","deps":["g-shell-games"]},"g-2-33":{"js":"web/games/2-33.js?v=c1be383bb23b","deps":["g-shell-games"]},"g-2-34":{"js":"web/games/2-34.js?v=7653e04c2daf","deps":["g-shell-games"]},"g-2-35":{"js":"web/games/2-35.js?v=faf351cdabac","deps":["g-shell-games"]},"mark-1":{"js":"web/mark-1.js?v=615df5a33834"},"mark-2":{"js":"web/mark-2.js?v=8cff9b6aa058"},"mark-3":{"js":"web/mark-3.js?v=74d831db6bcb"},"mark-4":{"js":"web/mark-4.js?v=588f267d8ae4"},"mark-5":{"js":"web/mark-5.js?v=c9c4bb6f12bc"},"mark-6":{"js":"web/mark-6.js?v=47a21e181aa4"},"mark-7":{"js":"web/mark-7.js?v=0cb0c266df25"},"zoom":{"js":"web/zoom.js?v=4e3ea9b2cf41"},"manga":{"js":"web/manga.js?v=5ef8911c98c7"},"figure":{"js":"web/figure.js?v=f125fc11dd6a"},"trail":{"js":"web/trail.js?v=de22d2061aec","deps":["figure"]},"paper":{"js":"web/paper.js?v=53f6d694ca3e"},"mail":{"js":"web/mail.js?v=8a34edf72d05","deps":["manga","figure"]},"classroom":{"js":"web/classroom.js?v=b24054900b84","deps":["manga","figure"]},"chalk":{"js":"web/chalk.js?v=592f78f11b6b","deps":["manga","figure"]},"press":{"js":"web/press.js?v=b4c88e8236df","deps":["paper","manga","figure"]},"stage":{"js":"web/stage.js?v=691f05e08ed6","deps":["paper","manga","figure"]},"pairs":{"js":"web/pairs.js?v=d6846757e212","deps":["manga","figure","mark-1","mark-2","mark-3","mark-4","mark-5","mark-6","mark-7"]},"lens":{"js":"web/lens.js?v=eb1ff0764314"},"gallery":{"js":"web/gallery.js?v=79e2180e1d59","deps":["mail","trail","lens"]}},"quotes":{"1-1":["每轮最多补一个勾","再练一道定价题，能多勾一类吗？"],"1-2":["请它只靠你的讲述算一遍","同伴听得直点头，我怎么知道讲全了？"],"1-3":["四条等可能的路线","两步都左右各半，为什么还不够？"],"1-4":["剩下三种结果机会相同","把正反和反正合在一起算，机会会变吗？"],"1-5":["后一个概率还是 50%","为什么第二艘的准点率得重新查？"],"2-1":["花 1 枚能说服丁，却说服不了戊","乙都给 1 枚，为什么丁赞成、戊反对？"],"2-2":["每多一只猫，结论就反过来一次","排在我前面的猫已经拒绝，还算对手吗？"],"2-3":["至少花 1＋3 分钟","两趟送灯都请最快的小猫来行吗？"],"2-4":["整个月份 5 月都得划掉","别的月份也有 2 日，为什么要排除 5 月 2 日？"],"2-5":["差额还是 4 张","混色废票那么多，为什么不用算洗牌概率？"],"2-6":["火头不必在正中间相遇","两头烧，平分的是长度还是时间？"],"2-7":["两次最多也只能分辨 3×3＝9 种情况","第二次换个称法，能分出更多结果吗？"],"2-8":["125＝5³ 还得再补一次","125 已经数过两次，为什么还要补一次？"],"2-9":["C 组前面已有 A1 和 B1","看不到跨组的完整比赛，怎么淘汰 C2？"],"2-10":["两边取极限就得到 L＝x^L","相邻两次读数不一样，怎么都能写成 L？"],"2-11":["颜色换了 6 次，又回到原色","只在表面走，凭什么能判断立体铺法？"],"2-12":["另一枚就要独自显示 1 到 9","两枚能换位置，怎么还会缺面呢？"],"2-13":["得到的方向都刚好相反","问了两层，为什么听到的还是错路？"],"2-14":["甲取下自己的锁","甲又拿回箱子，和出发前有什么不同？"],"2-15":["最后仍是奇数","只看红螺数的奇偶，能知道最后剩哪种吗？"],"2-16":["温度告诉它哪盏灯刚才开过","两盏都黑着，怎么从中认出刚关的灯？"],"2-17":["一加一减，全部抵消","纸条上写个负数也能抵消吗？"],"2-18":["不用知道 k，就能保证两堆一样多","小堆为什么要取 9 枚？"],"2-19":["就能确定这一整筐都是虾","摸到一只虾，怎么知道整筐都没蟹？"],"2-20":["此前没有记过的猫来过","只有一盏灯，怎么知道没重复数同一只猫？"],"2-21":["剩下六对每两对分一堆也正好","阿橘凑齐点数，剩下的牌也好分吗？"],"2-22":["减去 97，得 2xy＝72","和的平方减去平方和，为什么还要除以 2？"],"2-23":["说明恰好取到了 5 枚假币","秤上少了几克，怎么能读出袋号？"],"2-24":["下一次最多往上跳 m−1 档","浮标没碎，下次为什么还得少跳一档？"],"2-25":["10 面不够保证","10 面旗里可能有 3 面同色，为什么还不够？"],"2-26":["注意不能跟自己碰杯","5 号为什么没比 4 号多碰一杯？"],"2-27":["至少有一组三只或更多","甲的三个朋友里，还要几对相识才够？"],"2-28":["上界不能再降","为什么只摆四角和中心，就能限制 d？"],"2-29":["第三袋若差了 9 克就调不回去","第三袋为什么不能多 9 克或少 9 克？"],"2-30":["已经猜对的红灯数相加","队尾喊的红色也算一盏吗？"],"2-31":["每一位上的数字相当于只乘了 1","把 4000 换成 4，为什么余数没变？"],"2-32":["任意两色的数量差也只会变化 0 或 3 的倍数","蓝色多了两只，红蓝之差怎么变了 3？"],"2-33":["每一对都只贡献一分","两枚金币一起经历好多刀，哪一刀计分？"],"2-34":["总块数恰好多 1","横着掰七格宽，算一次还是七次？"],"2-35":["没有一段中途缺油","全程加减正好为零，怎么还会抛锚？"],"2-36":["同理 b 也一定是偶数","只知道分子是偶数，不能直接约分吗？"],"2-37":["会产生五个不同的余数","五个猜法为什么不会撞到同一个余数？"],"2-38":["每一张额外的赞成票至少需要 1 枚","下轮一枚也拿不到，为什么还要给它钱？"],"2-39":["若 E 偏轻或 C 偏重，方向就反了","第一次支持 C 偏重，第二次怎么把它划掉？"],"2-40":["每场最多让 4 艘首次落败","6 场比赛要淘汰 24 艘，能让输过的再上吗？"],"2-41":["双方最后都得 (18−k)/2 分","中途一直领先，为什么最后拿不到奖金？"],"2-42":["连续四格无论从哪里开始，都恰好深浅各两格","木梁从一块的第二格起步，也能平分吗？"],"2-43":["把灯泡烧热，只有甲和乙","只看灯亮不亮，能分清是哪只开关吗？"],"2-44":["五个报数相加就只剩五份日薪","每只猫发出和收到的数可能不同，怎么抵消？"],"2-45":["另一端也必须是一段连续的圆弧","剩下 8 个数字，能随便挑几个凑 26 吗？"],"2-46":["26 只猫却只有 25 种记录可填","26 只猫的握手次数，怎么只有 25 种可能？"],"2-47":["最远的四角离中心都是 √(1²＋1²)＝√2 米","灯光落在格心，用半条边作半径够吗？"],"2-48":["最多有 11N−9N＋1＝2N＋1 个读数","电子秤读数的个数为什么要多加一？"],"2-49":["缺的就是 2，因为 2＋2 除以 3 余 1","算出 1−2＝−1，哪有 −1 号帽色呀？"],"2-50":["即使跨过 1 号岛，这个公式也成立","从最后一座岛绕回 1 号岛，油量怎么算？"],"2-51":["红螺数要么一直为偶数，要么一直为奇数","为什么少放一枚红螺就能改写结局？"],"2-52":["摸到什么就知道整筐是什么","为什么先摸贴着「混装」标签的筐？"],"2-53":["个位的权重是 1，十位是 −1，百位又是 1","为什么到了百位又绕回正号？"],"2-54":["初值和每层的增量都正确","只验每次多出 n² 块，还差什么？"],"2-55":["下一轮拿 0 的那一组，人数刚好够补足船长所缺的票数","下轮有几只猫一枚金币也分不到？"],"2-56":["乙要在同一时刻从一头开始烧","等甲熄灭才点燃乙，时间够吗？"],"2-57":["秤外最多也留 13 颗","27 种结果分给 13 颗，还能多查一颗吗？"],"2-58":["相当于从总数里多减了 5 个 r","先减暗号再平均，和先平均再减，差在哪？"],"2-59":["原先的背面都变成正面","不看硬币，两堆能靠翻面补齐缺口吗？"],"2-60":["成功的概率就是 1","迟早能轮到阿橘，能保证 10 次内轮到吗？"],"2-61":["解方程 z²−Sz＋(S²−Q)/2＝0","两个缺号怎样同时装进一个方程里？"],"2-62":["剩下四袋的权重变成 1、3、9、27","查完一袋，为什么把剩余的偏差除以 3？"],"2-63":["领航员自己的灯不在这五盏里面","我明明看见五盏灯，为什么只用其中四盏？"],"2-64":["两堆都比 n 小","为什么要假设所有更小的堆都算过了？"],"2-65":["四只猫正好各负责一个可能的余数","补帽色时，到底用谁减谁？"],"3-1":["左边求导得 y′/y","为什么 ln y 的导数里会有 y′？"],"3-2":["再同时除以正数 3π","两边除以什么，能用同一个函数比较？"],"3-3":["指数因子永远为正","功率继续变大，为什么乘积反倒下降？"],"3-4":["第一次得到 3sin(3x)/(2x)","再求一次导，原来的 3 还在吗？"],"3-5":["得到原函数 x·exp(x)−exp(x)","积分里怎么凭空冒出一个减号？"],"3-6":["上下限也要一起换","换成 u 后，上下限还能写 0 和 2 吗？"],"3-7":["一片厚度为 dx 的薄片体积约为 A(x)dx","截面那条边已经算好，为什么不能直接乘厚度？"],"3-8":["速度随时间并非直线下降","雪深匀速增加，车速也会均匀减慢吗？"],"3-9":["这只是分子。最后除以 1/2","只看正数时，积分为什么要除以 1/2？"],"3-10":["再乘上各自的变化速度","两个偏导都算好了，为什么还不够？"],"3-11":["宽度为 2−y","三角帆的横条，左端为什么跟着高度走？"],"3-12":["圆环面积约为周长乘厚度","算一圈有多亮，为什么要乘半径 r？"],"3-13":["每个系数还要除以对应阶乘","三阶导数是 2，为什么三次项系数不是 2？"],"3-14":["真实值夹在相邻两次截断值之间","为什么不必把后面的误差全加完？"],"3-15":["横坐标需要向左移动 2/6","切线到横轴这一截，怎么知道该往哪边走？"],"3-16":["两边的边际损失相等","从第一块挪一点重量给第二块，划算吗？"],"3-17":["积分到时刻 t 得 ln(y/24)＝−t/4","起初的温差是 24，为什么它会在分母？"],"3-18":["左边恰好变成 [y·exp(2t)]′","怎么挑出那个刚好能配成乘积的指数？"],"3-19":["对应两个独立解 exp(−2t) 和 t·exp(−2t)","同一个根出现两次，怎么满足两个初始条件？"],"3-20":["含 t 的部分正好抵消","多乘一个 t，为什么偏偏能留下余弦？"],"3-21":["扣掉这部分，剩下的风速 v−cu 必须和航道垂直","点积是 5，为什么投影系数不是 5？"],"3-22":["第三列却能从前两列拼出来","两个倍数确定以后，为什么还得核对最后一行？"],"3-23":["展开得 L(a)＝14a²−52a＋49","只有三个点，为什么二次项系数不是 3？"],"3-24":["去掉这段投影，剩下的部分与 q₁ 垂直","长度是 5，投影长 4，剩下的长度就是 1 吗？"],"3-25":["行列式的负号表示方向翻转","海图翻了个面，怎么区分方向和放大倍数？"],"3-26":["沿这个方向的向量每次都会翻倍","第一轮变成两倍，凭什么下一轮也一样？"],"3-27":["再加三对协方差各两次","只有三对仪器，为什么要加六项？"],"3-28":["取 x＝−by/4 可让第一项恰好为零","第一项够大，能补上第二项的负值吗？"],"3-29":["左下角记下 3，就能把原第二行加回来","消元时减 3 倍，L 里为什么写正 3？"],"3-30":["乘积 LLᵀ 的每一项都是对应两行的内积","右下角怎么会含左下角的数？"],"3-31":["少乘 1/x 就把两种变化率弄混了","求出了对 u 的导数，还差哪一步？"],"3-32":["两次都还是无穷比无穷","用洛必达法则，什么时候该停？"],"3-33":["改写成 ln(2x)/x⁻³","乘积里那个越来越小的因子该挪到哪里？"],"3-34":["把 ln x 看成 ln x 乘以 1","只有 ln x 一项，怎么用分部积分？"],"3-35":["取 u＝sec θ＋tan θ","把正割和正切相加，为什么正好能凑对数？"],"3-36":["交叠部分的截面是正方形","两根圆管重叠，截面怎么成了正方形？"],"3-37":["消掉 k 后取指数","第一小时路程是第二小时的两倍，怎么变成平方？"],"3-38":["让两份积分相乘","积分乘自己，为什么能画成一块平面？"],"3-39":["题目指定了主值，不能额外给辐角加整圈","多转一圈又回到 i，为什么幂值却变了？"],"3-40":["即使增长率是负数也成立","增长率为负时，为什么曲线还在切线上方？"],"3-41":["新估计为 x−(x²−17)/(2x)＝(x＋17/x)/2","为什么切线修正也能算成两个长度的平均？"],"3-42":["后两种方法的区别就在于选用哪条直线的斜率","同样要升高 1，为什么横着走的距离不同？"],"3-43":["绳子长 7×35/49＝5","已经算出 k，为什么不能直接报成绳长？"],"3-44":["得到 ln(y/3)＝−2t²","对 −4t 积分，为什么 4 变成了 2？"],"3-45":["取正根，再从 z 减去 x","开平方有两个符号，能中途从正变负吗？"],"3-46":["左边正好是 (xy)′","怎么认出 xy′＋y 是谁的导数？"],"3-47":["实部和虚部分别是两个独立的实解","一个复数解，怎么给出两个实数解？"],"3-48":["任一原方程的解减去 3 也必然满足齐次方程","只找到一个常数解，怎么写出其他解？"],"3-49":["常数项必须消失","风从零开始，特解为什么还要带个常数？"],"3-50":["方差是 1−0.6²＝0.64","减去共同信号，为什么方差也能直接相减？"],"3-51":["能在两端消去 Rᵀ","矩阵不能随便约分，怎么消去两边的 Rᵀ？"],"3-52":["不同误差之间协方差为零","误差不相关，就能保证每笔数据一样可靠吗？"],"3-53":["第二项带负号","第一行第二个数是 1，为什么展开时要减？"],"3-54":["这个方向不变，特征值是 1","方向相同就能说放大倍数一定是一吗？"],"3-55":["所有主子式均非负","三阶对称矩阵只查行列式，够判断半正定吗？"],"3-56":["若把 V 的系数换成 −0.6，也会满足条件","把 V 前面的符号换掉，相关系数会变吗？"],"3-57":["协方差变成 AIAᵀ＝AAᵀ","协方差公式里，转置为什么站在右边？"],"3-58":["先用 D^(1/2) 把各分量按各自的标准差缩放","先换方向再缩放，结果总是一样吗？"],"3-59":["先约掉 h，再让 h 趋近 0","想看瞬间的速度，为什么不直接填零？"],"3-60":["按商法则，F′(1)＝(32×2−8×1)/2²＝14","分母也在变化，为什么不能只把分子导数减半？"],"3-61":["一阶导数为零只说明切线水平","两处切线都平，怎样看清是山顶还是山谷？"],"3-62":["若提前代入坐标，就丢掉了第二次求导需要的变量","做完第一步，先把 y 填成一会怎样？"],"3-63":["直接取 0.3³/6 会漏掉导数因子","在 0 处导数等于 1，直接用它估误差行吗？"],"3-64":["因此去掉这项仍能得到想要的下界","归纳证明里，多出的一项能随手擦掉吗？"],"3-65":["计算器从此在 0 和 1 之间循环","牛顿法两步回到起点，之后还能走出去吗？"],"3-66":["因此 p²＝p＋1","割线法里，p² 和 p＋1 分别是怎么算的？"],"3-67":["求导后代入初速得 −2A−3B＝0","初速为零，两个衰减项都得停住吗？"],"3-68":["第一列只能在第一个位置为 ±1","为什么第一行右边的数也都得是 0？"],"3-69":["每条预测值的改变量就是 x＋y−z","加一列，怎么就有好几组同样好的系数？"],"3-70":["这里约掉的是两个数值因子","行列式算着能约，为什么不能先约矩阵？"],"3-71":["凑不出两个独立方向","同一个特征值出现两次，就有两个独立方向吗？"],"3-72":["取 (1,1)ᵀ，它的长度是 √2","方向对了，单位化时为什么不除以二？"],"3-73":["程序的两项检查都会通过","左上角是 0 时，能从行列式看出右下角的正负吗？"],"3-74":["先令 y＝Ux，把原方程拆成两步","计算时先乘 U，解方程时怎么先看 L？"],"3-75":["两矩阵都可逆，对角元就不能为零","可逆矩阵明明能有零对角元，为什么这里不行？"],"3-76":["左奇异向量属于输出空间","左右各取两个向量，为什么分量个数不同？"],"3-77":["这是曲面在均值处的高度","密度最高的那个点，为什么概率反而是 0？"],"4-1":["8% 被算了两次","同一艘晚点的船，为什么会被数两次？"],"4-2":["(1−p)/2＋p/2＝1/2","不知道平局概率，能算出胜率吗？"],"4-3":["平局概率为 2/14","还没翻牌，先抽的猫会占便宜吗？"],"4-4":["一旦有人坐到 1 号，错位就结束了","还有猫坐错座，怎么后面的猫就都能坐对了？"],"4-5":["这样的起点只有一个","两枚浮标能同时当半圈网的起点吗？"],"4-6":["合格的有 6×3×3＝54 种","同一花纹都长一样，为何还要乘三？"],"4-7":["两种花纹承担的角色不同","两种花纹一起装袋，凭什么还分先后？"],"4-8":["最后一张可从其余 8 张里任选","剩下一张换个花纹会不会把手牌算重？"],"4-9":["大步可放在 5 个位置中的任意一个","一次跳 3 级，能放在几处？"],"4-10":["每项技能最多只有 2 只猫不会","一项技能能拦住两对搭档吗？"],"4-11":["第二名可落在剩下的 7 个位置中","两个半区一样大，为什么概率不是一半？"],"4-12":["24−4×6＋6×2−4×1＋1","为什么减去送对的情况后，还要再加回来？"],"4-13":["第四张避开 3 种","出票独立，怎么可选颜色还会越变越少？"],"4-14":["原数略小于 N","离整数那么近，为何小数开头不是零？"],"4-15":["其余项全是 100 的倍数","只看末两位，立方展开后哪些项能省掉？"],"4-16":["仪器只排除了银银","看见灯亮，能把一金一银当成一种吗？"],"4-17":["不能把每艘船各自的金章比例直接平均","两艘船的金章比例，为什么不能直接平均？"],"4-18":["8/80 和 9/80","特殊筒次次出金，怎么还不如普通筒可能？"],"4-19":["从下一组重新开始","两下同色就扔掉，真能等来不同色吗？"],"4-20":["只剩 123、132、312","第三投没受影响，为什么不和第一投对半分？"],"4-21":["k(11−k)/[10(k−1)]","排到后面，撞号更容易就一定更好吗？"],"4-22":["每组只有从小到大这一个顺序","三次报价一直涨，概率就是 1/6 吗？"],"4-23":["换箱恰好在最初选错时赢","箱子只剩两只，为什么没变回对半开？"],"4-24":["从第 0 代已消失的概率 0 开始","两个根都能解出，为什么选小的那个？"],"4-25":["这两种失败情况同时出现","先摸光蓝贝和先摸光白贝，概率能直接乘吗？"],"4-26":["每段用奇数拍的概率","相邻两个奇数拍，概率为什么只剩四分之一？"],"4-27":["p＝1/7＋(6/7)(1−p)","没吃到芥末，为什么接下来要算 1−p？"],"4-28":["这 7 格机会相同","走向固定的下一格，怎么也能按随机格算？"],"4-29":["只有紧挨着这段芥末之前的那一个起点","两格芥末挨着，为什么只用担心第一格？"],"4-30":["共 3×3×3＝27 种","三盏金灯互换位置，还得再乘六吗？"],"4-31":["每一项都是相邻两项的平均数","每格都是相邻两格的平均数，为什么每步加得一样多？"],"4-32":["分子就是东边的 1、2 和西边的 1、2","海鸥每次都改概率，换次序怎么没影响？"],"4-33":["独立性给出 q³＝1−7/8＝1/8","15 分钟内响过汽笛的概率能除以 3 吗？"],"4-34":["(1/3)²×(2/3)³","已经选定两条银鳞鱼，还要管另外三条吗？"],"4-35":["直角边都长 20","只等 10 分钟，三角形的直角边有多长？"],"4-36":["最长的一段也短于 1/2","只量最长那根，凭什么够了？"],"4-37":["前 20 分钟一艘都没来","已经等得比平均还久，下一艘该快来了吗？"],"4-38":["−∫z³φ′(z)dz＝3∫z²φ(z)dz","分部积分后，系数 3 从哪儿来？"],"4-39":["平方展开会多出两倍的交叉项","协方差明明只有一项，怎么要算两遍？"],"4-40":["另外 2k−1 个绳头中只有同一根绳子的另一头能和它闭环","接长的绳子有好几个结，能选几个头来闭环？"],"4-41":["4(h−1.5)²−9","配方时多加了多少，为什么要减 9？"],"4-42":["第一箱里的 4 枚已算进平均值","开出 4 枚还能续玩，这 4 枚算几次？"],"4-43":["只有普通卡排第一","还有八张普通卡去哪儿了？"],"4-44":["给定 z 时不溢出的概率就是面积 (1−z)²/2","两杯分别都装得下，一起倒也装得下吗？"],"4-45":["每次抽中新款的概率是 2/3","抽中新款的概率怎么变成平均抽数？"],"4-46":["每款出现过就计 1 分","四款贴纸会互相影响，为什么还能相加？"],"4-47":["E[XY]＝0.04＋0.2²＝0.08","为什么算出协方差还要把均值乘积添回去？"],"4-48":["最高就变成最低","把价格倒过来，平均最低价怎么跟着变？"],"4-49":["V 偏离这个预测的部分平均为零","预测还有误差，算协方差时怎么不见了？"],"4-50":["若在那一刻互换名字","两只蟹一碰面就掉头，怎么能当作一直直走？"],"4-51":["平均值就是记 1 的概率","为什么只用数过两道闸的泊位？"],"4-52":["全部落入的概率是 xⁿ⁻¹","圆周上有 n 枚，指数怎么少一？"],"4-53":["最后一张不能从这两种花纹里拿","凑好两对以后，剩下的牌都能补吗？"],"4-54":["站在起点不动也算一种走法","还没走就有 1 种走法，怎么算的？"],"4-55":["从其余 6 只里选 3 只","要算阿橘会的技能，为什么选的是三只别的猫？"],"4-56":["下一轮的分母正好约掉这一轮的 m/2−1","每轮都重新抽签，怎么还连得上？"],"4-57":["拿 6 张时还要乘 15/20","第六张为什么得接在前面的乘积后？"],"4-58":["这里只需判断没打开的那一箱","打开一箱见金，和听说有金有什么区别？"],"4-59":["最后一次仍可等可能地插进 n＋1 个位置中的任何一个","确定首投最靠近，凭什么新来的还能抢第一？"],"4-60":["产生 0 道时已经成功","没有新回声，为什么算成功？"],"4-61":["只看 3 红 4 蓝时，队尾是红贝","只比较红贝和蓝贝，能先拿走白贝吗？"],"4-62":["后吃的猫只承担 7/15 的风险","每口风险一样，怎么后手反而安全一点？"],"4-63":["重新转盘时，不论芥末如何摆放","上一格已经安全，为什么重转还要把它算进去？"],"4-64":["成功概率每多一箱的增量","越靠近满仓，多一箱冰为什么越有用？"],"4-65":["相乘后化简为 1/(n−1)","去东船的海鸥有多有少，概率怎么会一样？"],"4-66":["随便挑一个时刻，更容易撞上较长的空档","平均 12 分钟来一艘，为何前后两艘相隔更久？"],"4-67":["t⁴ 的系数是 E[Z⁴]/4!","为什么从系数还原四阶矩还要乘阶乘？"],"4-68":["16(h−1/2)²＋32","能不能不用配方也看出对冲刚好？"],"4-69":["Fₙ(x)＝∫₀ˣFₙ₋₁(x−t)dt","最后一桶的上限明明是一，积分为何停在 x？"],"4-70":["不同鱼篓是否空着不必相互独立","这里的独立到底用在哪儿了？"],"4-71":["两个端点都能实现","把两家断货的日子错开，空间真的够吗？"],"4-72":["中间的值也都能取到","知道两个端点，怎么保证中间没断档？"],"4-73":["最后一艘在 x 小时内到港","问最后一艘几点到，为什么要算上所有船？"],"4-74":["等待时间的期望可以把尾概率相加求出","灯还没亮的机会，怎么能算成时间？"],"4-75":["每个的条件概率为 0.6/0.8＝3/4","两池达标的概率为什么不是 0.6²？"],"4-76":["交换两个数的顺序不改变乘积","能把左瓶和右瓶的位置分别取平均再相乘吗？"],"4-77":["方差是这些距离的平方的平均数","有 6 个号码，算方差为什么不除以 5？"],"4-78":["20 分钟是 1/3 小时","用泊松公式，填每小时的单量还是 20 分钟的？"],"4-79":["第三竿才第一次钓到鱼","三竿只有一条鱼，能把成功随便挪吗？"],"4-80":["前四次有 C(4,2)＝6 种选法","为什么不在五次里直接选三次点亮？"],"4-81":["区间变成 [−3,3]","把尺子的零点挪走，会不会改掉方差？"],"4-82":["横轴拉长了 3 倍","换回声呐读数，怎么连密度也要换单位？"],"4-83":["四个独立同速率的指数变量相加","等 4 艘船，方差乘 4 还是乘 16？"],"4-84":["密度应为 12x(1−x)²","密度公式前面为什么是 12，不能是 1/12？"],"4-85":["两件事不能同时发生","红、蓝两种结果互斥，为什么就不独立？"],"4-86":["每种去程都有 4×2 种回程","回来的船受限制，还能用乘法吗？"],"4-87":["同色闪光互换位置也被重复计算了","给每一道光都起名字，会多出多少份？"],"4-88":["每个位置都能独立选两种蓝光之一","挑好三个蓝色位置，为什么不只乘二？"],"4-89":["直接代入化简式会遇到 0/0","零除零时，能不能先把公因子找出来？"],"4-90":["单独一个点也没有宽度","都是 0.4，为什么一个是概率，另一个是密度？"],"4-91":["要先对每种重量平方，再按密度加权","先算每箱的价格再平均，和用均重定价差多少？"],"4-92":["两家收入独立，交叉项为零","两店盈亏互相独立，怎么两笔账还会相关？"],"4-93":["晴天相对 7 的平均平方偏差是 4＋1²＝5","把晴天均值换成总均值，展开后少了哪一项？"],"4-94":["若 y＞z，两项要求冲突","公式最后有平方，负的边长能不能照算？"],"4-95":["还要 U≤u，就得排除两只瓶子都在 (u,v] 的情况","左瓶要够靠左，是不是两只都得靠左？"],"4-96":["新的最左位置与原来的 U 有同样的分布","翻个面后，左右两个位置每次都互补吗？"],"5-1":["明天就起雾，后天仍有雾","后天有雾的概率，能直接照搬今天的预报吗？"],"5-2":["从乙出发虽然必到甲","能走回老港，和一定走回老港差在哪儿？"],"5-3":["代回第一式得到 16x＝9＋3x","走了两步又回到原格，胜率怎么算？"],"5-4":["于是 y＝1/4＋x/4","银鱼后面开出铜鱼，刚才的银鱼还算吗？"],"5-5":["红了结束，蓝了清零","已经等到红蓝，再闪蓝为什么得重来？"],"5-6":["出现红则回到 B","等红蓝蓝时，刚闪的红蓝红还能用上吗？"],"5-7":["不会等到第三次蓝光","已经闪过红灯了，阿橘还能靠三连蓝赢吗？"],"5-8":["第一次出现连续两红时","怎么知道这对红灯前面一定是蓝？"],"5-9":["仍是 2 比 1","多数颜色换了，接下来还要等的轮数会变吗？"],"5-10":["平方平均每秒多出 1","升降机会各半，潮位平方的平均值怎么还会变大？"],"5-11":["相邻增量每次减少 2","每走一格，平均步数的增量为什么少 2？"],"5-12":["能不能撒第 k 网，只由前面几网决定","最后一网鱼少，为什么还用每网的平均收获？"],"5-13":["整条路径就从终点 0 改为终点 2","只翻转开头一段，为什么终点变成了 2？"],"5-14":["之前积累的进度全部清零","等到连续 k 盏绿灯，为什么还可能得从头数？"],"5-15":["代入 B＝A−2 后得到 D＝A/2","最后看灯花了 1 秒，怎么算着算着不见了？"],"5-16":["去西港的第一段虽然多花 2 币","第一段路便宜，走完全程也一定便宜吗？"],"5-17":["恰好 3 时两种选择一样好","拒绝第一轮后，为什么不能取后两轮的最高价？"],"5-18":["赢和输都让余额改变同样多","不知道球队胜率，为什么还要取两笔余额的平均数？"],"5-19":["以后每多玩一步的期望增量都不会为正","只算下一轮，能排除多玩几轮赚回来吗？"],"5-20":["满 3 币就走，所以 V(3)＝3、V(4)＝4","攒够 3 币就走，怎么还会带走 4 币？"],"5-21":["剩一红两黑，继续的期望","红卡只剩一张，翻出黑卡是不是就该停？"],"5-22":["加上常数只移动均值","第 5 小时的方差，为什么只算后 3 小时？"],"5-23":["E[X³]−E[X]E[X²]＝0","知道潮位就知道它的平方，相关系数怎么会是 0？"],"5-24":["给定符号后，两段增量的绝对值仍独立同分布","已经知道先涨后跌，两段幅度谁大还公平吗？"],"5-25":["令 S＝min(T,t)","已经会报警，为什么还要另设一个截止时间？"],"5-26":["第一次碰到 2 起","为什么只翻转第一次碰到 2 之后的部分？"],"5-27":["1/√t 衰减太慢，积分发散","等很久还没碰到的概率很小，平均时间怎么会无限长？"],"5-28":["4p−2(1−p)＝0","两边虽然都能到，为什么不能各分一半？"],"5-29":["布朗增量的指数均值正好抵消 −t/2 的修正","用指数改写读数时，为什么还得减掉 t/2？"],"5-30":["只要上界够远就会被计入","上界推得无限远，会漏掉曾经大涨过的船吗？"],"5-31":["对 Z(2) 的预测值是 2B(1)","潮位预测没变，仪表读数怎么就变了？"],"5-32":["二阶修正项 f″(B)dt/2","三次幂求导，二阶项怎么跑进来了？"],"5-33":["故 16y＝1＋11x","上一轮出了 5，为什么式子里少了 4 种结果？"],"5-34":["失败时的红灯本身就能当新起点","三连蓝和红蓝蓝都是三盏，失手时差在哪？"],"5-35":["接下来的第一次蓝光一定让你赢","手里只有红红，怎么就敢提前判胜？"],"5-36":["先手会尽量压低后手胜率","后手明明挑胜率最高的，最后为什么又取最小值？"],"5-37":["两条来源才会合成一条","往回找颜色来源，为什么抽中一个还不够？"],"5-38":["(4/15)×(3/6)÷(2/6)","已知最后全红，第一轮增红的机会怎么算？"],"5-39":["此刻能否凭已有记录判断","10 秒后再回看，能算当场决定停下吗？"],"5-40":["E[T]＝pa²＋(1−p)b²","终点均值是零，为什么平均时间不跟着归零？"],"5-41":["第一次到达 −1 之后的所有步子方向翻转","可能好几次缺冰，从哪一次开始翻转？"],"5-42":["从 −2 到 2 要净升 4 格","8 拍一共上升 4 格，为什么要上升 6 次？"],"5-43":["两边加 2 得 Eₖ₊₁＋2＝2(Eₖ＋2)","给每个等待均值加多少，才能只剩翻倍？"],"5-44":["吻合的长度只有 1、2、7","从最后 3 盏开始猜，为什么没能保住分数？"],"5-45":["库存和余额，加上已知的时刻和油价","只记油和钱的总价值，能决定卖多少吗？"],"5-46":["第一轮若拒绝，平均还能拿到 8.5","第一轮就报 8 币，为什么先不卖？"],"5-47":["相减得 x＝(U−D)/2","赢和输相差这么多，为什么只投差额的一半？"],"5-48":["比立刻走多 (15−n)/6","转到 6 时，为什么记作 −n？"],"5-49":["F 已经包含之前的盈亏","翻红明明赚了一币，递推里怎么不用再加？"],"5-50":["所有变化都由同一个 Z 决定","每个时刻单独看都对，两段变化会露馅吗？"],"5-51":["平均倍数为 exp[(9/2−b)h]","指数里乘的是 3，为什么方差要乘 9？"],"5-52":["概率密度是 F 的导数","求导时密度前头的负号跑到哪儿了？"],"5-53":["平均停表时间等于终点位置平方的期望","上下界不等远，平方还要怎么平均？"],"5-54":["μf′＋f″/2＝0","概率函数的方程为什么连二阶导数也有？"],"5-55":["对 Y(t) 的预测值是 √t·B(s)","各时刻平均都为零，还能提前看出变化吗？"],"5-56":["把三倍的 tB 减掉","减去时间乘潮位，随机项会一起消掉吗？"],"5-57":["若只乘后两项","第一天还没开船，为什么也有一个概率因子？"],"5-58":["常返但不吸收","一定能回来，难道就不会离开吗？"],"5-59":["化简得 b＝2＋a","从乙想出雾，为什么要先多等两分钟？"],"5-60":["给定当前位置就能确定下一步分布","只看现在就够，是否代表下一步公平？"],"5-61":["每个固定步数时的期望都是 0","最后都停在 1，为什么只看前两步平均还是 0？"],"5-62":["那需要先知道风向再选路","风向不归我管，能不能掷硬币随机选路线？"],"5-63":["2 比 3 时，赢到 3 比 3，输就出局","落后一局，下一局赢了为什么还不算拿到 64 枚？"],"5-64":["两次读数共同包含的 B(2) 贡献了全部协方差","增量独立，为什么两次读数还有关联？"],"5-65":["a＝0 只会显示常数 1","a＝0 也能消掉漂移，为什么不能选？"],"5-66":["(dX)² 贡献 4dt","波动项乘的是 2，时间项里为什么变成了 4？"],"6-1":["两种期权的 Vega 都为正","看涨和看跌方向相反，怎么会一起变贵？"],"6-2":["8＋49＝52＋看跌价","看涨期权加一笔存款，到期能拿多少？"],"6-3":["美式看涨也可以等到到期","美式看涨至少值多少，能先看欧式的吗？"],"6-4":["2×60＝3×40","为什么要让 2×60 和 3×40 相等？"],"6-5":["Θ＋σ²S²Γ/2＝0","用股票对冲以后，为什么还要算股价变化的平方？"],"6-6":["行权款这部分值 80×N(d₂)","两项都乘 80，为什么查表却用两个不同的数？"],"6-7":["价格路径不会在同一时刻从一个数直接跳到另一个数","股价涨得很快，就算中途跳了一下吗？"],"6-8":["股票在这个概率下的平均终值也恰好是 21","船长预测有七成机会上涨，为什么不直接用？"],"6-9":["第二次要对 u′(x) 和 1/S 两个因子都求导","换成对数后，求两次导怎么多了个负号？"],"6-10":["它的极限均值仍是 6","时间越来越长，为什么平均读数仍是 6？"],"6-11":["随机部分取平均后又带来一个 exp(v/2)","取股价的倒数，为什么会出现两次 exp(v/2)？"],"6-12":["整个账户相当于持有 31 股","已有 5 股，能抵消一部分看涨期权吗？"],"6-13":["剩余时间 T 趋于零时，d₁ 也趋于零","分子分母都趋近 0，怎么确定比值也趋近 0？"],"6-14":["卖空 38 股就能抵消","目标是卖空 38 股，今天就得再卖 38 股吗？"],"6-15":["把平值公式 S[2N(σ√T/2)−1] 在零附近作一阶展开","展开后，前面的二和里面的二去哪了？"],"6-16":["分子接近常数 φ(0)","d₁ 趋近 0，正态密度也会变成 0 吗？"],"6-17":["它的现值就越高","离到期日更近，未来收的钱今天更值钱吗？"],"6-18":["所以只算第二项","算 Gamma 带来的盈亏，为什么还要除以 2？"],"6-19":["波动率用小数计量时","波动率升 1 个百分点，组合会涨多少？"],"6-20":["形成波动率微笑","三张期权报价不同，就能看出波动率微笑吗？"],"6-21":["上升得越来越慢","涨得越来越慢，弦和曲线谁更高？"],"6-22":["尾概率对 K 的导数是负的概率密度","尾部那片面积求导为什么带负号？"],"6-23":["卖出那张期权的付款抵消了继续上涨的部分","股价过了 42 再涨，怎么就不多赚了？"],"6-24":["11 币是到期收到的钱","看涨期权没行权，买它的钱还算成本吗？"],"6-25":["无论鱼价高出 70 多少","鱼价超过 70 后，还用管具体高多少吗？"],"6-26":["正中间仍只能付目标奖金的一半","两个行权价越靠越近，中点的支付会变成 0 吗？"],"6-27":["(A−B)/B＝A/B−1 股","要换算成 B 的股数，为什么两项都要除以 B？"],"6-28":["两个方差相加，再减去两倍协方差","都在做减法，怎么第二个方差还要加？"],"6-29":["0.01w＝0.04(1−w)","算第二处的方差时，求导怎么多了个负号？"],"6-30":["概率是 90%＋7%＝97%","要求覆盖 95%，怎么能直接选到 97%？"],"6-31":["留 10 币能覆盖至多一艘出事的情况","留 10 币，什么情况下会不够赔？"],"6-32":["相对修正量为 20×0.01²/2＝0.001","凸性修正算出来，为什么还得乘回债券价格？"],"6-33":["相加得到金额久期 950","卖空的浮息债为什么还要带负号？"],"6-34":["可以从期望中提出并约去","利率每天换一个数，也能把贴现因子提出来吗？"],"6-35":["E[S]＋Cov(D,S)/E[D]","算远期价格时，协方差为什么只除一次？"],"6-36":["随机波动的系数还必须是 σ√r","利率变成 4 倍，波动的幅度也变成 4 倍吗？"],"6-37":["促使偏差缩小","θ(t) 随时间变化，会影响两条路径靠拢吗？"],"6-38":["即便可以提前行权，结论也不变","行权价换了，最佳行权时刻也换了怎么办？"],"6-39":["也可以照搬原来的策略","到期日更晚，就一定得多等几天才能行权吗？"],"6-40":["净支付都是 S−K","股价低于行权价时，阿橘到期净收还是净付？"],"6-41":["C＋50≥54＋P","为什么今天就得准备 50 币？"],"6-42":["因此最多花 K","股价大涨，卖空的那一股怎么还？"],"6-43":["等到到期最多也只能拿到 K","看跌期权最多能拿到多少钱？"],"6-44":["三个区间都不亏","组合今天不花钱，为什么还要检查将来的股价？"],"6-45":["股价变化中的漂移和随机项都一起抵消了","为什么定价式里找不到股票的真实漂移？"],"6-46":["括号里是同一笔随机支付","价格都算过现值了，为什么又要折一次？"],"6-47":["N(−d₂)＝1−0.38＝0.62","N(−d) 为什么不能写成 −N(d)？"],"6-48":["不管配 0 股还是 1 股都会留下风险","把股票仓位四舍五入，现金能补上小数吗？"],"6-49":["把指数配方得 exp(vz−v²/2)φ(z)＝φ(z−v)","多乘一份股价，正态密度往哪边挪？"],"6-50":["时间乘在方差上，标准差只乘 √τ","为什么要给标准正态随机数乘一个平方根？"],"6-51":["两个 −r 分别来自取倒数和折现","为什么利率像被重复扣了两遍？"],"6-52":["固定其他变量，对 r 求偏导","利率动了，股价也跟着动，能一口气算吗？"],"6-53":["d₁²−d₂²＝(d₁−d₂)(d₁＋d₂)","拆开 d₁²−d₂²，哪些项会抵消？"],"6-54":["平值看涨的 Delta 只有在期限趋近于零时才趋近 0.5","股价等于行权价，为什么不能直接查 N(0)？"],"6-55":["存款必须等于 SΔ−C","已经拿卖股收入买券，怎么还得留存款？"],"6-56":["说明两张期权的 Gamma 相等","两种期权斜率一正一负，Gamma 也一正一负吗？"],"6-57":["后一项始终有界","快到期时，为什么利率那项不会变得无限大？"],"6-58":["要对 T 求导再变号","过一天，两笔钱的现值分别怎么变？"],"6-59":["Γ[(ΔS)²−σ²S²Δt]/2","只要股价一动，正 Gamma 就一定能赚钱吗？"],"6-60":["两者的 Vega 相等","看涨和看跌方向相反，为什么 Vega 却一样？"],"6-61":["这条曲线从左往右下降","曲线向下走，表示以后波动会变小吗？"],"6-62":["决定弯曲方向的是 d₁d₂","明明 Vega 为正，价格曲线怎么还能向下弯？"],"6-63":["中间一段 x−30≤x/4","为什么刚好买 1/4 股就够了？"],"6-64":["两张期权不会同时有正支付","涨跌都想赚到差价，怎么买这两张期权？"],"6-65":["求导时要固定 K，求完再代入 S＝K","平值时对数为零，为什么还会求出非零导数？"],"6-66":["买低卖高各一张","两张券一起行权时，为什么最多收到 2ε？"],"6-67":["以 B 计的期权价","查表相减得到的是多少币，还是多少股？"],"6-68":["0.0225w−0.0625(1−w)＋c(1−2w)＝0","对两个权重的乘积求导，怎么会出现 2w？"],"6-69":["一个基点等于 0.01 个百分点","利率升 1 个基点，换成小数该加多少？"],"6-70":["所以它今天值 104/z","明明一年才到期，浮息债为何只折半年？"],"6-71":["净持有成本率是 r＋u−y","仓库账单和持货收益该怎样分正负？"],"6-72":["远期报价减期货报价","利率高时，为什么终价在远期均价里占得少？"],"6-73":["把所有 T 排在一起就是一整条曲线","看今天的利率曲线，该固定 t 还是 T？"],"6-74":["先算支付再取平均","只知道平均股价，怎么敢给出价格下限？"],"6-75":["要让 4%−q＝0","期货不派股息，为什么对应的 q 还能非零？"],"6-76":["第一次触及 30 时恰好等于 30","固定股数怎么能保证铃响时刚好够付？"],"6-77":["光靠股票无论怎么交易都改变不了当前的 6","同时抵消 Delta 和 Gamma，先算哪个？"],"6-78":["备兑看涨的到期价值是 min(S,50)","持有股票又卖了看涨期权，为什么收入有上限？"],"6-79":["就卖出行权价 45 的看跌期权","跌破 45 后想让收入不变，低档券该买还是卖？"],"6-80":["两端买入的两张看涨期权合计支付","股价超过 60 后，怎样让收入不再跟着变？"],"6-81":["期权当时就作废了","最后一次又回到门槛下，先前的记录能擦掉吗？"],"6-82":["今天要选的是哪张期权更值钱","股价还没到行权价，为什么不直接选看跌期权？"],"6-83":["把波动率写成小数，分别平方","两个波动率先相减再平方，差在哪一项？"],"6-84":["还要加上 (dB/B)²","同样的漂移相减，价格比为何还会往上走？"],"6-85":["不要求每个权重都非负","能卖空时，两队的权重还要加起来等于 1 吗？"],"6-86":["计算 ES 要看最差的 5 天","只有三天真的赔了钱，为什么还得补两天？"],"6-87":["多头和空头市值相等","买卖金额配平了，为什么利率风险还没消？"],"6-88":["可以用今天的市场曲线来校准它","两种模型都能拉回均值，为什么拟合能力不同？"],"7-1":["中间各项抵消","把巡仓总数翻倍，为什么只剩一头一尾？"],"7-2":["第二步用更新后的 x","第二步算 y 时，应该用哪个 x？"],"7-3":["写入位置不会超过读取位置","一边读一边写，怎么不会盖住还没读的货号？"],"7-4":["每次都把已有结果乘以 2，再加下一个系数","每步只乘一次 x，怎么最后能算出 x³？"],"7-5":["平均分给 5 笔","新成交比旧的贵 10 币，均价也涨 10 币吗？"],"7-6":["要插到已排序部分的最前面","第 k 只箱子插队，为什么只记 k−1 次？"],"7-7":["每层仍然要把全部 16 个箱子写一遍","合并到最后只剩一组，怎么没有省掉写入？"],"7-8":["两端从此分属不同组","第 3 名和第 7 名会不会比较，其他名次有影响吗？"],"7-9":["包括第 i 张自己","自己和自己交换也算洗牌吗？"],"7-10":["只算后面的 3/8","没被后面的消息替换，为什么还要乘 1/3？"],"7-11":["两个目标分别落在 A、B 组里","只看轻的那一组，会不会漏掉最轻的箱子？"],"7-12":["至少需要 5 次","能随便挑灯查，四次也没办法吗？"],"7-13":["右上角是最右列的最小值","同一个角落，往左和往下查有什么区别？"],"7-14":["给每个调用数加 1","给递推式两边加 1，常数项怎么就消失了？"],"7-15":["昨天那段若亏钱，今天就重新开始","为什么只看昨天收摊时赚得最多的那一段？"],"7-16":["恰好抹掉 n 最右边的那个 1","减一时借位，为什么更高的亮灯都能保住？"],"7-17":["连续左移三位就得到 2³x＝8x","向左移 3 位，为什么是乘 8 而非乘 3？"],"7-18":["分母 2ⁿ 必须能被 16 整除","抛 3 次有 8 种结果。挑 5 种中奖行吗？"],"7-19":["第一轮分析给出 p＝1/4＋p/4","抛到反反又重来，为什么还要乘胜率 p？"],"7-20":["哪几盏灯亮就直接给出了它的编号","同一只航标接好多盏灯，灯号不会串在一起吗？"],"7-21":["四条路径等权","鱼价没过线的两条路径，还要留在分母里吗？"],"7-22":["Z≤z 等价于 U≤Φ(z)","从均匀数倒查正态表，概率怎么恰好对齐？"],"7-23":["接受概率是该处目标密度与包络高度的比值","密度能超过 1，为什么接受的概率不会？"],"7-24":["就要让 √n 变成原来的 3 倍","样本数变成 3 倍，标准误就剩 1/3 吗？"],"7-25":["取平均要把和除以 2","两份收益取平均，方差为什么要除以 4？"],"7-26":["标准差仍为 2","整排鱼箱都挪了三格，离中心的距离怎么不变？"],"7-27":["使用固定系数不会改变原估计量的期望","两张券的收益有关联，修正后的平均值会变吗？"],"7-28":["原概率与抽样概率之比","调整风暴的赔款时，该用哪个概率作分母？"],"7-29":["两者相差 0.2，再除以步长 2","算 Gamma 时，为什么分母不用 52−48？"],"7-30":["落在圆内的概率就等于面积比 π/4","换一张更大的正方形海图，比例还会一样吗？"],"7-31":["括号里是 8−2×12＋4＝−12","算两个温差时，为什么要减两次中间的 12 度？"],"7-32":["分母变成 (Δx/2)²＝Δx²/4","格子更密，为什么时间也得跟着切得更细？"],"7-33":["通常要联立求解","明明只取一半新温度，为什么仍不能逐格直接算？"],"7-34":["上下界只差固定倍数","耗时的系数一直变，怎么判断增长速度？"],"7-35":["第一张也要查","平均要翻半摞，为什么还多出半张？"],"7-36":["从根开始逐层减半","每层节点翻倍，平方成本怎么反而少了？"],"7-37":["另一半已经被排除","船号分成两半，为什么递推里只写一份？"],"7-38":["这时旧的 x 已经放到了 y 里","第二步改完，旧的 y 还藏在哪里？"],"7-39":["每步只依赖上一步的结果","这么多次幂，为什么累积结果只占一个位置？"],"7-40":["最后一个从第 m−n＋1 条到第 m 条","窗口只移动 m−n 次，怎么多出一个均价？"],"7-41":["右移总次数等于逆序对数","不同箱对互相牵连，平均还能分开算吗？"],"7-42":["直到一边用完，再复制另一边","如果船号本来就排好了，能不能一层只看一眼？"],"7-43":["相距 d 的对有 n−d 个","两个端点都算进去，为什么配对数却要减 d？"],"7-44":["交换任意两张票的身份都不改变概率","抽了随机数再排序，怎样保证第一张票没被偏爱？"],"7-45":["第一个箱子同时担任最轻和最重纪录","第一只箱子还没比过，怎么既是最轻又是最重？"],"7-46":["若这个编号是 m，就有 m/2＜k≤m","第一次看见亮灯，怎么知道没跑过头太远？"],"7-47":["先求一次 M 的 ⌊n/2⌋ 次幂","平方要乘两份，为什么只递归算一次？"],"7-48":["就找之前出现过的最小累计值","找最低的累计收益，为什么不能直接看所有天？"],"7-49":["前 k 位始终相同的概率是 1/2ᵏ","位数可能无限长，怎么知道大概率很快停？"],"7-50":["最右位从 1 编号，但指数从 0 开始","第 9 盏灯亮，为什么算 2⁸ 不算 2⁹？"],"7-51":["多出的 −σ²/2 来自二阶修正","对数里的半份方差为什么带负号？"],"7-52":["常数在归一化时消掉","两项相乘，为什么最后只剩 x² 和常数？"],"7-53":["方差就要除以 100²","平均 100 次，方差为什么只除以 100？"],"7-54":["取反就未必有用","两阵风明明方向相反，收益就一定会对着走吗？"],"7-55":["这些点的位置彼此有安排","铺得越均匀，为什么反而不能照抄标准误？"],"7-56":["到期日对应 τ＝0","从到期日往回算，为什么网格时间反而增加？"],"7-57":["后向欧拉要求用下一步的温度算空间差分","新温度还没求出来，怎么能先放进右边？"],"7-58":["通常要满足 α≤0.5","为什么时间步稍大，中心格的权重会先变负？"],"7-59":["第 i 层有 4ⁱ 个子问题","每层只乘一个对数，第二个对数从哪儿来？"],"7-60":["新消息只能在这一步进来","新旧消息都只占一格，各留一半机会行吗？"],"7-61":["起点本身也要查看","往左和往下都算过了，最后那一格会不会数重？"],"7-62":["正确顺序是先减去截至昨天的最小累计收益","今天的累计收益最低，为什么不能马上更新？"],"7-63":["它先看见了明天的结果","能先看明天的股价，再决定今天是否行权吗？"],"7-64":["显式欧拉法用起点的斜率","斜率能不能直接填进下一格分布表？"],"7-65":["M 就不能小于 f(x)/g(x) 的最大值","目标密度在零点最高，为什么不能只检查零点？"],"7-66":["步长越小，两次支付不同的情况越少","支付不同的情况少了，方差怎么反而变大？"],"7-67":["对两个时间层各取一半","两个 1/2 各算什么，重复了吗？"]},"marks":["1-1","1-2","1-3","1-4","1-5","2-1","2-2","2-3","2-4","2-5","2-6","2-7","2-8","2-9","2-10","2-11","2-12","2-13","2-14","2-15","2-16","2-17","2-18","2-19","2-20","2-21","2-22","2-23","2-24","2-25","2-26","2-27","2-28","2-29","2-30","2-31","2-32","2-33","2-34","2-35","2-36","2-37","2-38","2-39","2-40","2-41","2-42","2-43","2-44","2-45","2-46","2-47","2-48","2-49","2-50","2-51","2-52","2-53","2-54","2-55","2-56","2-57","2-58","2-59","2-60","2-61","2-62","2-63","2-64","2-65","3-1","3-2","3-3","3-4","3-5","3-6","3-7","3-8","3-9","3-10","3-11","3-12","3-13","3-14","3-15","3-16","3-17","3-18","3-19","3-20","3-21","3-22","3-23","3-24","3-25","3-26","3-27","3-28","3-29","3-30","3-31","3-32","3-33","3-34","3-35","3-36","3-37","3-38","3-39","3-40","3-41","3-42","3-43","3-44","3-45","3-46","3-47","3-48","3-49","3-50","3-51","3-52","3-53","3-54","3-55","3-56","3-57","3-58","3-59","3-60","3-61","3-62","3-63","3-64","3-65","3-66","3-67","3-68","3-69","3-70","3-71","3-72","3-73","3-74","3-75","3-76","3-77","4-1","4-2","4-3","4-4","4-5","4-6","4-7","4-8","4-9","4-10","4-11","4-12","4-13","4-14","4-15","4-16","4-17","4-18","4-19","4-20","4-21","4-22","4-23","4-24","4-25","4-26","4-27","4-28","4-29","4-30","4-31","4-32","4-33","4-34","4-35","4-36","4-37","4-38","4-39","4-40","4-41","4-42","4-43","4-44","4-45","4-46","4-47","4-48","4-49","4-50","4-51","4-52","4-53","4-54","4-55","4-56","4-57","4-58","4-59","4-60","4-61","4-62","4-63","4-64","4-65","4-66","4-67","4-68","4-69","4-70","4-71","4-72","4-73","4-74","4-75","4-76","4-77","4-78","4-79","4-80","4-81","4-82","4-83","4-84","4-85","4-86","4-87","4-88","4-89","4-90","4-91","4-92","4-93","4-94","4-95","4-96","5-1","5-2","5-3","5-4","5-5","5-6","5-7","5-8","5-9","5-10","5-11","5-12","5-13","5-14","5-15","5-16","5-17","5-18","5-19","5-20","5-21","5-22","5-23","5-24","5-25","5-26","5-27","5-28","5-29","5-30","5-31","5-32","5-33","5-34","5-35","5-36","5-37","5-38","5-39","5-40","5-41","5-42","5-43","5-44","5-45","5-46","5-47","5-48","5-49","5-50","5-51","5-52","5-53","5-54","5-55","5-56","5-57","5-58","5-59","5-60","5-61","5-62","5-63","5-64","5-65","5-66","6-1","6-2","6-3","6-4","6-5","6-6","6-7","6-8","6-9","6-10","6-11","6-12","6-13","6-14","6-15","6-16","6-17","6-18","6-19","6-20","6-21","6-22","6-23","6-24","6-25","6-26","6-27","6-28","6-29","6-30","6-31","6-32","6-33","6-34","6-35","6-36","6-37","6-38","6-39","6-40","6-41","6-42","6-43","6-44","6-45","6-46","6-47","6-48","6-49","6-50","6-51","6-52","6-53","6-54","6-55","6-56","6-57","6-58","6-59","6-60","6-61","6-62","6-63","6-64","6-65","6-66","6-67","6-68","6-69","6-70","6-71","6-72","6-73","6-74","6-75","6-76","6-77","6-78","6-79","6-80","6-81","6-82","6-83","6-84","6-85","6-86","6-87","6-88","7-1","7-2","7-3","7-4","7-5","7-6","7-7","7-8","7-9","7-10","7-11","7-12","7-13","7-14","7-15","7-16","7-17","7-18","7-19","7-20","7-21","7-22","7-23","7-24","7-25","7-26","7-27","7-28","7-29","7-30","7-31","7-32","7-33","7-34","7-35","7-36","7-37","7-38","7-39","7-40","7-41","7-42","7-43","7-44","7-45","7-46","7-47","7-48","7-49","7-50","7-51","7-52","7-53","7-54","7-55","7-56","7-57","7-58","7-59","7-60","7-61","7-62","7-63","7-64","7-65","7-66","7-67"]});
(()=>{const s=document.createElement("style");s.textContent="/* The islands double as chapter controls. Pin positions use the artwork's coordinates. */\nbody{background-color:#081932;background-image:radial-gradient(ellipse at 50% 20%,#20587b88,transparent 78%),linear-gradient(155deg,#102640,#071a32 74%);background-size:cover;background-attachment:fixed}\nheader,#root,#warning,footer{width:min(1200px,94%)}\nheader{min-height:74px}nav{gap:8px}nav>*{color:#d9edff;font-size:15px;padding:5px 12px;border-radius:6px}nav>*:hover,nav>*:focus-visible{background:#254669}nav .lab{color:#ffda79}nav button[data-action=sound]{font-size:13px;color:#9adcd9;border:1px solid #468397;min-height:32px}\n.brand{font-size:26px;text-shadow:0 3px #10142b}.brand svg{filter:drop-shadow(0 3px #080f20)}\n.sprite{width:32px;flex:none;image-rendering:pixelated;vertical-align:middle}\n.panel,.chart,.brief,.dock button{border-radius:11px;border:2px solid #537398;box-shadow:0 0 0 3px #061429,0 6px #061429,inset 0 2px #98e9ff24}\n.intro{display:block;padding:0}\n.gamebar{display:flex;align-items:center;gap:20px;margin:4px 0 15px}\n.gamebar h1{font-size:26px;color:#fff2c4;letter-spacing:2px;line-height:1.4}\n.gamebar p,.gamebar span{margin:0;font-weight:600;font-size:15px;line-height:1.35;color:#ccdeee;font-variant-numeric:tabular-nums}\n.gamebar span{margin-left:auto;display:flex;align-items:center;gap:7px;color:#ffe08f;white-space:nowrap}\n.gamebar .sprite{width:23px}\n.seascape{display:grid;grid-template-columns:minmax(0,2.6fr) minmax(298px,1fr);gap:18px}\n.chart,.brief{overflow:hidden;position:relative;isolation:isolate}\n.chart{align-self:center;background:#10648a;border-color:#8be1e5}\n.islands{position:relative;aspect-ratio:3/2;background:linear-gradient(#061e4900 86%,#05244836),url(atlas.png) no-repeat center/100% 100%;image-rendering:pixelated;box-shadow:inset 0 0 20px #04213e66}\n.place{position:absolute;width:24%;height:40%;transform:translate(-50%,-91%);border:0;background:none;display:flex;align-items:end;justify-content:center;padding:0;outline-offset:-5px;border-radius:18px}\n.place:active:not(:disabled){transform:translate(-50%,-90%)}\n.placard{color:#fffaed;font-size:clamp(14px,1.26vw,17px);display:flex;align-items:center;gap:7px;background:#102648;border:2px solid #76cddd;border-radius:8px;box-shadow:0 0 0 2px #061429,0 4px #061429,inset 0 2px #ffffff1a;line-height:1.2;white-space:nowrap;padding:6px 10px 6px 6px;transition:transform .15s;text-shadow:0 2px #0c1724}\n.placard i,.placard .stamp{display:inline-grid;place-items:center;line-height:1;font:bold 15px/1 Consolas,monospace;color:#112341;background:#94ecf6;border-radius:5px;height:22px;width:22px;text-shadow:none;margin:0}\n.placard .stamp{background:#ffe181;box-shadow:none;border:none}\n.place.goal .placard,.place:hover .placard,.place:focus-visible .placard{background:#ffcf56;border-color:#fff2b8;box-shadow:0 0 0 2px #371f1e,0 4px #52291a,inset 0 -3px #ee9d28;color:#43251a;text-shadow:none}\n.place.goal .placard i,.place:hover i,.place:focus-visible i{background:#602f24;color:#fff0b6}\n.place:hover .placard,.place:focus-visible .placard{transform:translateY(-4px)}\n.beacon,.dinghy,.glint{pointer-events:none;position:absolute}\n.beacon{width:3%;aspect-ratio:7/4;clip-path:polygon(0 0,100% 0,100% 38%,81% 38%,81% 64%,65% 64%,65% 86%,50% 86%,50% 100%,35% 100%,35% 86%,19% 86%,19% 64%,0 64%);background:linear-gradient(#fff 12%,#ffda35 13% 61%,#fe6c1e 62%);animation:float 1.5s steps(6) infinite}\n.dinghy{width:7.2%;transform:translate(-50%,-50%);filter:drop-shadow(0 3px 0 #103752);animation:float 2.2s steps(8) infinite}.dinghy .sprite{width:100%}\n.glint{width:1.45%;aspect-ratio:1;clip-path:polygon(40% 0,60% 0,60% 30%,70% 30%,70% 40%,100% 40%,100% 60%,70% 60%,70% 70%,60% 70%,60% 100%,40% 100%,40% 70%,30% 70%,30% 60%,0 60%,0 40%,30% 40%,30% 30%,40% 30%);background:#fffbd5;animation:shine 3s steps(4) infinite}\n@keyframes float{0%,100%{transform:translate(-50%,-48%)}50%{transform:translate(-50%,-68%)}}\n@keyframes shine{0%,65%,100%{opacity:0;transform:scale(.3)}80%{opacity:1;transform:scale(1.3)}}\n.brief{display:flex;flex-direction:column;background:#fff0c7;border-color:#ffdc8f;color:#3e2c25;box-shadow:0 0 0 3px #101324,0 6px #101324,inset 0 0 0 4px #e8b86e}\n.brief .picture{border-bottom:4px solid #8b512a;aspect-ratio:2.1;flex:1 1 auto;min-height:130px}\n.brief .picture .art{background-size:cover}\n.mission{display:flex;flex-direction:column;padding:18px 22px 22px;justify-content:center;flex:1 0 auto;background:repeating-linear-gradient(transparent 0 26px,#bd6f2f12 26px 27px);gap:6px}\n.dispatch{font-size:14px;font-weight:700;color:#8f4c26}\n.mission h2{font-size:27px;letter-spacing:2px;line-height:1.2}\n.mission strong{color:#136a63;font-size:15px}\n.mission p{color:#543c2d;font-size:16px;line-height:1.67;margin:3px 0;min-height:3.34em}\n.mission .line{color:#513329;margin-top:6px}.mission .bar{height:10px;background:#dcb875;border:1px solid #a06f44}.mission .bar i{background:#188a78}\n.portControls{display:flex;gap:10px;margin-top:10px}\n.portControls .cta{flex:1;font-size:18px;background:#ffb332;border:2px solid #6a381c;box-shadow:inset 0 3px #ffe390,inset 0 -3px #ed8125,0 3px #743c1c}\n.portControls .btn{background:#206075;border-color:#163752;box-shadow:inset 0 2px #7ce5eb61,0 3px #11243b}\n.dock{display:grid;grid-template-columns:repeat(4,1fr);gap:17px;margin:21px 0 18px}\n.routeIndex{font-size:14px;font-variant-numeric:tabular-nums;color:#b7ddf2}\n.reviewCount{display:grid;place-items:center;min-width:1.6em;line-height:1.65;border-radius:1em;padding:0 .35em;font-size:14px;color:#213852;background:#ffd579}\ndetails.credits{margin:14px auto 0;padding:10px;background:transparent;max-width:620px;line-height:1.7}\ndetails.credits summary{width:max-content;margin:auto;color:#bcd1e6;font-weight:500}\n.sourcePage{margin:8px 0;color:#bcd1e6;font-size:14px}\n.dock button{min-height:68px;background:linear-gradient(#24496c,#183456);gap:16px;justify-content:center;text-align:left;font-size:17px;color:#fff2cd;padding:8px}\n.dock button:first-child{border-color:#dfa65e;background:linear-gradient(#744630,#503045)}\n.dock .sprite{width:45px;filter:drop-shadow(0 3px #06132980)}\n.dock button:hover>.sprite{animation:hop .38s steps(5)}\n@keyframes hop{50%{translate:0 -6px}}\n.vault{max-width:820px;margin:auto}.vaultHero{background:linear-gradient(120deg,#17455d,#0e223e);padding:18px;display:flex;gap:17px;align-items:center;border-radius:10px;margin-bottom:20px}.vaultHero h1{color:var(--gold);margin-bottom:6px}.vaultHero .sprite{width:16%;animation:hop 1s steps(6) infinite}.vault ul{list-style:none;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:12px}.vault li{display:flex;padding:13px;gap:15px;align-items:center;background:#152540;border-radius:8px}.vault li .sprite{width:42px;filter:brightness(0) opacity(.55)}.vault li.found .sprite{filter:none}.vault li.found b{color:var(--gold)}.vault li small{display:block}.vault>.spread{flex-wrap:wrap;margin-bottom:8px}\n.chapterHead{display:grid;grid-template-columns:30% minmax(0,1fr);gap:18px;align-items:center;margin-bottom:18px}\n.chapterHead .picture{border-radius:8px;border:2px solid #6d94a4}.chapterHead .cast{margin:8px 0 0}.chapterHead .spread{flex-wrap:wrap}\n.item[data-q] span:first-child{background:#273f5c;border:2px solid #4f7096;border-radius:7px;display:grid;place-items:center;width:38px;height:38px;flex:none;color:#fff5cb}\n.item.solved span:first-child{background:#134e50;border-color:#46c6a5;color:#83ffcf}.item.solved{border-color:#327d79}\n.task{min-height:465px}.sidebar .picture{border-bottom:3px solid #78a4c2}.question{line-height:1.9;letter-spacing:.015em}\n.choice{line-height:1.65;box-shadow:0 3px #0c1c34;border-color:#54759d}.choice.selected b{color:#342213;background:var(--gold)}\n.choice.correct b{color:#13253d;background:var(--mint)}\n.feedback,.explanation{border-left:4px solid var(--mint);border-radius:7px;font-size:16px}\n.feedback{border-color:#ff9873;background:#482f3a;padding:12px;color:#ffdfbf}\n.explanation b{font-size:18px}.explanation .sprite{width:35px;animation:hop .55s steps(5)}\n.duVenues button.reelDoor{justify-content:flex-start}\n.afterSchool button strong[hidden],.duVenues button [hidden]{display:none}\n.afterSchool .mailDoor:not(:has(strong))>.mailFrame{grid-row:1}\n.miniTrack{display:flex;align-items:center;gap:10px;font-size:14px;color:#fbd982}.miniTrack .sprite{width:25px}.miniTrack .line{flex:1;margin:0}\n.terms summary{color:#91e3ea}.terms p{color:#daecf7;margin-top:8px}.terms em{font-style:normal;font-weight:700;color:#8cf7d0}\n@media(max-width:1050px){.seascape{grid-template-columns:minmax(0,2.25fr) minmax(268px,1fr);gap:13px}.mission{padding:14px;gap:3px}.mission h2{font-size:23px}.mission p{font-size:14px}.brief .picture{min-height:100px}.portControls .cta{font-size:16px;padding:9px}.dock button{min-height:62px;gap:9px}.dock .sprite{width:37px}.chapterHead{grid-template-columns:35% 1fr}.placard{font-size:13px;gap:4px;padding:4px 7px 4px 4px}.placard i,.placard .stamp{width:18px;height:18px;font-size:13px}}\n@media(max-width:875px){.seascape{display:flex;flex-direction:column}.chart{width:100%}.brief{display:grid;grid-template-columns:38% 1fr}.brief .picture{border:0;aspect-ratio:unset;height:100%;overflow:hidden}.brief .art{position:absolute;top:0;bottom:0;min-width:100%;width:auto;aspect-ratio:2.23;left:50%;transform:translateX(-50%)}.mission{padding:17px}.dock{gap:12px}.dock button{font-size:15px}.gamebar{margin:0 0 12px}.gamebar h1{font-size:22px}header{min-height:64px}.brand{font-size:21px}.brand svg{width:32px;margin-right:7px}nav>*{padding:4px 6px;font-size:14px}nav{gap:5px}}\n@media(max-width:660px){.chapterHead{display:block}.chapterHead .picture{aspect-ratio:2.23;max-width:420px;margin:0 auto 13px}.vault ul{grid-template-columns:1fr}.vaultHero{padding:10px;font-size:14px}.vault h2{font-size:18px}\n header{flex-wrap:wrap;gap:0;padding:9px 0}.brand{font-size:19px}.brand svg{display:block;width:30px}nav{gap:5px}nav>*{padding:3px;font-size:13px;min-height:36px}nav button[data-action=sound]{font-size:12px;min-height:29px}.gamebar{gap:8px}.gamebar h1{font-size:18px;letter-spacing:0}.gamebar p,.gamebar span{font-size:13px}.gamebar .sprite{width:18px}\n .dock{grid-template-columns:repeat(2,1fr);margin:14px 0}.dock button{min-height:54px;gap:11px}.dock .sprite{width:35px}\n .mission{padding:13px 14px;display:grid;grid-template-columns:1fr auto;align-items:center;gap:4px 8px}.mission p,.mission .line,.portControls{grid-column:1/-1}.mission p{font-size:14px;min-height:auto;margin:2px 0}.mission .line{margin-top:2px}.mission strong{font-size:12px}.mission h2{font-size:20px;letter-spacing:0;white-space:nowrap}.portControls{margin-top:5px}.portControls button{min-height:40px}.portControls .cta{padding:6px 10px}.dispatch{display:none}.brief{grid-template-columns:28% minmax(0,1fr)}.brief .art{left:35%}\n .place{height:43%}.placard{font-size:clamp(11px,2.78vw,14px);gap:3px;border-width:1px;border-radius:5px;padding:4px 5px;box-shadow:0 0 0 1px #071228,0 3px #071228}.placard i,.placard .stamp{width:15px;height:16px;font-size:11px;border-radius:3px}.route{margin-bottom:10px}.sidebar .picture{max-height:155px}.task .info{padding:12px}.mainq{gap:12px}.question{font-size:16px}.choices{gap:10px}.mainq .spread{gap:8px}.choice{font-size:15px}.task .label{padding:3px 7px}.miniTrack{font-size:13px}\n}\n@media(max-width:520px){header{padding:7px 0;min-height:54px}.brand{font-size:17px}.brand svg{width:26px;margin-right:4px}nav>*{font-size:12px;padding:3px 1px}nav{gap:7px}nav button[data-action=sound]{font-size:11px;padding:4px}nav [data-action=review]{display:none}.gamebar span{gap:3px}.brief{grid-template-columns:25% minmax(0,1fr)}.mission{gap:3px 5px}.mission strong{line-height:1.35;font-size:11px}.brief .picture:has(.pixel) .number{top:auto;bottom:7px;right:auto;left:6px}.brief .art{left:53%;transform:translateX(-34%)}.brief .art.harbor{transform:translateX(-27%)}.mission p{font-size:13px}.mission h2{font-size:18px}.gamebar{flex-wrap:wrap}.placard{padding:4px 3px}.sidebar h2{display:inline;margin-left:7px;font-size:18px}.sidebar .info>p{font-size:12px;margin-top:4px}.sidebar details{padding:8px 10px}.task .sidebar .info{padding-bottom:0}.question{padding:12px}.task .sidebar .picture{max-height:none}.task .sidebar .info summary{min-height:22px}.vaultHero .sprite{width:20%}}\n@media(max-width:385px){.placard{font-size:10px}.placard i,.placard .stamp{width:13px;height:14px}.brief{grid-template-columns:23% minmax(0,1fr)}.mission{padding:11px}.mission p{font-size:12px}.gamebar p,.gamebar span{font-size:12px}.brand{font-size:16px}nav{gap:5px}.dock button{gap:7px}.dock .sprite{width:30px}}\n@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}/* Keep each portrait within its tile on the shared sprite sheet. */\n.brief .picture{flex-grow:0;aspect-ratio:2.23}\n@media(max-width:875px){\n .brief .picture{aspect-ratio:auto;container-type:size}\n .brief .art,.brief .art.harbor{width:max(100%,223cqh);height:auto;aspect-ratio:2.23;inset:50% auto auto 50%;transform:translate(-38%,-50%)}\n .brief .art.harbor{width:max(100%,300cqh);aspect-ratio:3;transform:translate(-28%,-50%)}\n .brief .picture .pixel{visibility:hidden}\n .brief .picture:not(:has(.ok)) .pixel{visibility:visible}\n}\n@media(min-width:661px) and (max-width:875px){.brief .art{transform:translate(-42%,-50%)}}\n@media(max-width:520px){\n nav [data-action=review]{display:inline-flex}nav{gap:5px}\n .brief .art{transform:translate(-32%,-50%)}\n .dock button{padding:5px}\n .task .sidebar .picture{height:98px;aspect-ratio:auto}.task .sidebar .picture .art{height:auto;aspect-ratio:2.23;top:-21%;bottom:auto}\n .task .sidebar .info{display:flex;align-items:center;gap:5px;flex-wrap:wrap}\n .task .sidebar .questionTitle{display:flex;align-items:center;gap:8px;width:100%;flex-wrap:wrap}\n .task .sidebar .info>p{width:100%}.task .sidebar h2{margin:0;font-size:17px}\n .task .sidebar details{flex:auto;margin-top:0;font-size:13px;padding:7px 6px}.task .sidebar details[open]{flex-basis:100%}\n .mainq .choices:not(.long){grid-template-columns:repeat(2,minmax(0,1fr))}.mainq .choice{padding:8px;gap:6px}\n .task .sidebar details summary{display:flex;align-items:center;justify-content:center;gap:5px}.task .sidebar details summary:before{content:\"+\"}.task .sidebar details[open] summary:before{content:\"−\"}\n}\n@media(max-width:350px){.brand svg{display:none}nav{gap:4px}.brand{font-size:15px}.task .sidebar .picture .art{top:-8%}}\n.freshTag{display:inline-block;vertical-align:middle;background:#80e8d4;color:#17314c;padding:1px 4px;border-radius:4px;font:700 11px/1.4 system-ui}\n\n/* Keep the map and current chapter together. Secondary activities open in place. */\n.dock button[aria-expanded=true]{background:#1c5057;border-color:#7fddc4;color:#cafbed}\n.dock button[data-practice-hub] span:after{\n content:\"\";display:inline-block;vertical-align:middle;transform:rotate(45deg);\n height:6px;width:6px;border-right:2px solid;border-bottom:2px solid;margin:-4px 0 0 8px\n}\n.dock button[aria-expanded=true] span:after{transform:rotate(225deg);margin-top:4px}\n#practiceHub{scroll-margin-bottom:14px}\n\n/* Quiz actions share one menu. The draft and glossary stay next to the question. */\n#topbar [data-quiz-random]{display:none}\nbody:has(.quizRoute){--quizWidth:min(812px,94%);--quizTop:clamp(12px,5vh,52px)}\n#root:has(.quizRoute){width:var(--quizWidth);padding-top:var(--quizTop)}\nbody:has(.quizRoute) #topbar{\n display:none;position:absolute;z-index:25;inset:calc(var(--quizTop) + 62px) calc((100% - var(--quizWidth))/2 + 12px) auto auto;\n width:min(306px,calc(var(--quizWidth) - 24px));min-height:0;max-height:calc(100dvh - var(--quizTop) - 74px);\n overflow:auto;background:#162d4b;border:1px solid #51759a;border-radius:13px;padding:9px;box-shadow:0 10px 36px #020e22c9\n}\nbody:has([data-quiz-menu][aria-expanded=true]) #topbar{display:block}\nbody:has(.quizRoute) #topbar :is(nav,#moreStudy){\n display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px\n}\nbody:has(.quizRoute) #topbar #moreStudy{border-bottom:1px solid #416080;margin-bottom:7px;padding-bottom:7px}\nbody:has(.quizRoute) #topbar :is(nav,#moreStudy) button:not([data-site-menu]),body:has(.quizRoute) #siteOptions .lab{\n display:flex;justify-content:center;margin:0;background:none;border:0;box-shadow:none;\n min-height:42px;font-size:15px;padding:5px;gap:5px;color:#e1eeff;border-radius:8px\n}\nbody:has(.quizRoute) #topbar :is(nav,#moreStudy) button:is(:hover,:focus-visible,[aria-expanded=true]){background:#294b6c;color:#ffdf94;outline-offset:-3px}\nbody:has(.quizRoute) #topbar :is(.pinArt,.mkCat,#medalCase small){display:none}\nbody:has(.quizRoute) #topbar #moreStudy button:not([data-site-menu]){color:#a1f0e0}\nbody:has(.quizRoute) #topbar #moreStudy button:not([data-site-menu]):hover{color:#ffe1a4}\nbody:has(.quizRoute) #topbar #moreStudy:has(>button:nth-child(5)){grid-template-columns:repeat(6,minmax(0,1fr))}\nbody:has(.quizRoute) #topbar #moreStudy:has(>button:nth-child(5))>button{grid-column:span 2}\nbody:has(.quizRoute) #topbar #moreStudy:has(>button:nth-child(5))>button:nth-child(-n+2){grid-column:span 3}\nbody:has(.quizRoute) #topbar #siteOptions:has(.lab:not([hidden])) [data-action=sound]{grid-column:1/-1}\n.quiz.task{--gutter:clamp(14px,3vw,26px);display:block;min-height:0;border-radius:17px}\n.quiz.task .sidebar{padding:14px var(--gutter) 0;border:0;background:transparent}\n.quiz .quizRoute{flex-wrap:nowrap;gap:12px;margin:0 -8px;min-height:44px}\n.quizRoute button{flex:none;min-height:44px;width:44px;color:#dbeaff;border-radius:10px}\n.quizRoute button:is([aria-expanded=true],:hover){background:#254766}\n.quizRoute [data-action=back]{font:600 24px/1 system-ui}\n.quiz .quizRoute .picture{width:46px;height:46px;min-height:0;flex:none;border:0;border-radius:10px}\n.quiz .quizRoute .picture .art{inset:0 auto 0 -23%;height:100%;width:auto;aspect-ratio:2.23;transform:none}\n.quiz .quizRoute .picture .art.harbor{aspect-ratio:3;left:-41%}\n.quiz .quizRoute h2{min-width:0;margin:0;font-size:21px;line-height:1.35;text-wrap:balance;overflow-wrap:anywhere}\n.quiz .routeIndex{margin-left:3px;color:#b9d1e8;font:600 15px/1.45 system-ui;white-space:nowrap}\n.quiz .quizSource{margin-top:8px;display:flex;flex-wrap:wrap;align-items:center;gap:8px}\n.quiz .quizSource p{min-height:0;margin:0;line-height:1.5}\n.quiz .mainq{padding:16px var(--gutter) 18px;gap:16px}\n.quiz .question{line-height:1.8;letter-spacing:0}\n.quiz .mainq .choices:not(.long){grid-template-columns:repeat(2,minmax(0,1fr))}\n/* Only long comparisons need visible letters. Keep them available for spoken feedback. */\n.quiz .choices:not(.long) .choice{\n position:relative;justify-content:center;text-align:center;\n padding:9px 12px;text-wrap:balance;line-height:1.55;font-size:17px\n}\n.quiz .choices:not(.letters) .choice b{\n position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap\n}\n.quiz .choices.long:not(.letters) .choice{\n  min-height:48px;padding:9px 14px;font-weight:600;text-wrap:pretty\n}\n.quiz .choices.long.letters .choice b{background:none;width:18px;height:auto}\n.quiz .choices:not(.long) .choice:is(.wrong,.correct){padding-inline:20px}\n.quiz .choices:not(.long) .choice:is(.wrong,.correct)::after{\n position:absolute;right:6px;top:50%;transform:translateY(-50%)\n}\n@media(max-width:520px){\n .quiz .choices:not(.long) .choice{padding:9px 7px;font-size:16px;min-height:48px}\n .quiz .choices:not(.long) .choice:is(.wrong,.correct){padding-inline:5px 21px}\n .quiz .choices:not(.long) .choice:is(.wrong,.correct)::after{right:5px}\n}\n.quiz [data-restore-options]{color:#a6f6e2;border:1px dashed #568899;border-radius:9px;min-height:46px}\n.quiz .mainq :is(#qDraft,.terms){margin:0;scroll-margin-block:14px;font-size:16px}\n.quiz .terms p{font-weight:400;line-height:1.7}\n.quiz .answerRow{\n position:relative;display:grid;grid-template-columns:48px 48px 1fr;grid-template-rows:44px auto;\n column-gap:12px;align-items:center\n}\n.quiz .answerRow #controls{grid-area:1/3;justify-self:end;max-width:100%}\n.quiz .answerRow #controls .cta{min-width:132px;max-width:100%;padding:10px 15px;min-height:44px}\n.quiz .answerRow [data-action=check]:disabled{display:none}\n.quiz .answerRow [data-learn],.quiz [data-hint-box] summary{\n height:44px;width:48px;display:inline-flex;align-items:center;justify-content:center;\n padding:0;border-radius:8px;font-size:16px;font-weight:700;line-height:1.5;list-style:none\n}\n.quiz .answerRow [data-learn]{grid-area:1/2;color:#9ceadc;background:none;box-shadow:none;border:0}\n.quiz .answerRow:not(:has([data-hint-box])) [data-learn]{grid-area:1/1}\n.quiz [data-hint-box]{grid-area:2/1/3/-1;min-width:0;margin:0;padding:0;border:0;background:transparent;scroll-margin-block:14px}\n.quiz [data-hint-box] summary{-webkit-tap-highlight-color:transparent;position:absolute;left:0;top:0;color:#ffe19a}\n.quiz [data-hint-box] summary::-webkit-details-marker{display:none}\n.quiz [data-hint-box][open] summary,.quiz [data-hint-box] summary:hover,.quiz [data-learn]:hover{background:#304964}\n.quiz [data-hint-box] p{border-top:1px solid #42617f;padding:12px 2px 0;margin:10px 0 0;line-height:1.75;font-size:16px}\n.quiz [data-hint-box] :is(.cpStart,.cpOriginal){font-size:inherit;line-height:inherit;color:#fff3d5}\n.quiz [data-hint-box] .cpOriginal{border:0;padding:0;margin:.35em 0 0}\n.quiz [data-hint-box] button.cpNext{\n border:0;padding:5px 0;margin:3px 0 0;min-height:40px;font-size:15px;text-decoration:none\n}\n.quiz [data-hint-box] button.cpNext::after{content:''}\n.quiz [data-hint-box] button.cpNext[aria-expanded=true]{display:none}\n@media(max-width:760px){\n body:has(.quizRoute){--quizTop:12px}\n .quiz.task .sidebar{padding-top:9px}\n .quiz .quizRoute{gap:8px;margin:0 -10px}\n .quiz .quizRoute .picture{height:39px;width:39px;border-radius:9px}\n .quiz .quizRoute h2{font-size:18px}\n .quiz .routeIndex{font-size:14px}\n .quiz .mainq{padding:10px var(--gutter) 13px;gap:13px}\n .quiz .answerRow{column-gap:8px}\n .quiz .choices.long:not(.letters) .choice{padding:8px 11px}\n .quiz .answerRow #controls .cta{font-size:15px;padding:9px 12px;min-width:100px}\n .shelf .chapterHead>div:not(.picture){display:contents}\n .shelf .chapterHead .picture{width:56px;height:56px;margin:0;border:1px solid #487299;border-radius:10px}\n .shelf .chapterHead .picture .art{inset:0 auto 0 -23%;height:100%;width:auto;aspect-ratio:2.23}\n .shelf .chapterHead .picture .art.harbor{aspect-ratio:3;left:-41%}\n .shelf .chapterHead{display:grid;grid-template-columns:56px minmax(0,1fr);gap:10px;margin-bottom:12px}\n .shelf .chapterHead .cast{grid-column:1/-1;margin:0;font-size:14px;padding:8px 10px}\n .shelf .chapterHead .number{display:none}\n .shelf .chapterHead h1{font-size:19px}\n .shelf .chapterHead .cta{padding:8px 9px;font-size:14px}\n .shelf .tabs{gap:6px;margin:0 0 12px}\n .shelf .tab{font-size:14px;padding:7px 9px}\n}\n@media(max-width:660px){\n .intro+.dock{grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:13px 0 10px}\n .intro+.dock button{flex-direction:column;min-height:69px;gap:3px;padding:6px 0;font-size:14px;border-width:1px}\n .intro+.dock button .sprite{width:32px}\n .intro+.dock [data-practice-hub] span:after{margin-left:5px;width:5px;height:5px}\n}\n@media(max-width:370px){\n .intro+.dock button{font-size:13px}\n .intro+.dock{gap:6px}\n .quiz .quizRoute{gap:5px}\n .quiz .quizRoute .picture{width:34px;height:34px}\n .quiz .quizRoute h2{font-size:17px}\n .quizRoute button{width:38px}\n .quiz .answerRow{column-gap:4px}\n .quiz .quizRoute .picture{margin-right:3px}\n .quiz .answerRow #controls .cta{min-width:82px;padding:9px 7px;font-size:14px}\n .shelf .chapterHead h1{font-size:17px}\n .shelf .chapterHead .spread{gap:4px}\n .shelf .chapterHead .cta{padding:7px 6px;font-size:13px}\n .shelf .tab{padding:7px;font-size:13px}\n}\n\n/* Only an activity that can replay the chosen answer needs a shortcut here. */\n.quiz #response .clueScene{background:none;padding:0;border:0;box-shadow:none}\n.quiz #response .clueTalk{margin-top:0}\n.quiz #response .clueFoot:not(:has(button)){display:none}\n.quiz #response .clueFoot{justify-content:flex-end}\n.quiz #response .clueFoot [data-trail-wrong]{color:#9ceadc;background:none;border:0;box-shadow:none}\n/* Solved questions flow straight from the stem to the reasoning. */\n.quiz #response.explanation{border:0;background:none;padding:0 2px}\n.quiz #response.explanation .lnShort .cpLine:not(.solvedAnswer),\n.quiz #response .lnShort .cpLine.solvedAnswer:has(.answerPart),\n#inlineReading .lnPlain .cpLine.answerKey:has(.answerPart){color:inherit;font-weight:500}\n.quiz #response .solvedAnswer,.quiz #response .lnShort .cpLine.solvedAnswer{\n color:#a0f7dc;font-weight:700;line-height:1.7\n}\n.quiz .cpLine .answerPart,.quiz #response .solvedAnswer::before{color:#a0f7dc;font-weight:700}\n.quiz #response>.solvedAnswer{margin-top:.35em;font-size:inherit;text-wrap:pretty}\n.quiz #response .solvedAnswer::before{content:\"✓\";padding-right:.45em;font-family:system-ui,sans-serif}\n.quiz #options.compared{gap:4px 10px}\n.quiz #options.compared .choice{\n background:transparent;box-shadow:none;border:0;min-height:0;padding-block:5px;\n color:#c6dbf0;font-weight:500;opacity:1\n}\n.quiz #options.compared.long .choice{padding-inline:7px}\n.quiz #options.compared .choice b{background:none;color:inherit;width:18px;height:auto}\n.quiz #options.compared .correct{color:#a0f7dc;background:#1b4852;font-weight:700}\n.quiz #options.compared .wrong{color:#ffc4b3}\n.quiz #options.compared~.explanation{\n border-top:1px solid #42617f;border-radius:0;padding-top:12px\n}\n.quiz #response .solutionTools,#inlineReading .cpReadTools{\n display:flex;flex-wrap:wrap;align-items:center;column-gap:16px;margin-top:12px\n}\n.quiz #response .solutionTools>.lnFull{margin:0;min-width:0}\n.quiz #response .solutionTools>.lnFull[open]{flex-basis:100%}\n.quiz #response .lnFull summary,.quiz button[data-open-lesson]{\n color:#9ceadc;padding:7px 0;background:none;box-shadow:none;border:0;font-size:15px;\n line-height:1.6;margin:0;min-height:42px;width:fit-content;font-weight:700\n}\n.quiz #response .lnFull:not([open]){margin-bottom:0}\n.quiz #response #controls{margin-left:auto;max-width:100%}\n.quiz #response #controls .cta{min-width:108px;min-height:44px;padding:8px 16px}\n@media(max-width:520px){\n .quiz #response .solutionTools{column-gap:12px}\n .quiz #response #controls .cta{min-width:86px;padding-inline:12px;font-size:15px}\n}\n@media(max-width:370px){\n .quiz #response .solutionTools{column-gap:10px}\n .quiz #response #controls .cta{min-width:74px;padding-inline:8px}\n}\n.quiz button[data-open-lesson]:hover,.quiz #response .lnFull summary:hover{color:#fff2bc;text-decoration:underline;text-underline-offset:4px}\n.quiz #response .lnFull summary:focus-visible,.quiz button[data-open-lesson]:focus-visible{outline:2px solid currentColor;outline-offset:1px}\n\n/* Shared navigation. Home and the two question lists only need one row. */\n#topbar nav{width:100%;gap:10px;align-items:center}\n#topbar nav .mapLink{margin-right:auto;padding-left:0;background:transparent}\n#topbar nav .brand{display:inline-flex;align-items:center;color:#fff8e9;font-size:23px}\n#topbar nav .brand svg{display:block;width:33px;margin-right:6px}\n#topbar .backLabel,#topbar nav [data-site-menu]{display:none}\n#topbar nav #medalCase{margin:0}\n#topbar #siteOptions{display:contents}\n#siteOptions>*{font-size:15px;min-height:40px;padding:6px 12px;border-radius:7px}\nbody:has(.quizRoute) #topbar nav .brand,body:has(.questionShelf) #topbar nav .brand{display:none}\nbody:has(:is(.quizRoute,.questionShelf)) #topbar .backLabel{display:inline}\nbody:has(.quizRoute) #topbar nav [data-site-menu]{display:none}\nbody:has(:is(.mapView,.questionShelf)){--pageSize:min(94%,900px)}\nbody:has(.mapView){--pageSize:min(94%,clamp(620px,calc(150svh - 375px),890px))}\nbody:has(:is(.mapView,.questionShelf)) :is(#root,#topbar){width:var(--pageSize)}\nbody:has(:is(.mapView,.questionShelf)) #topbar{position:relative;z-index:4;min-height:68px;padding:7px 0}\nbody:has(:is(.mapView,.questionShelf)) #topbar nav{flex-wrap:nowrap;gap:10px;justify-content:flex-start}\nbody:has(:is(.mapView,.questionShelf)) #topbar nav [data-site-menu]{display:flex;min-height:40px;width:40px;padding:0}\nbody:has(:is(.mapView,.questionShelf)) #topbar nav [data-action=review]{display:flex;font-size:15px}\nbody:has(:is(.mapView,.questionShelf)) #topbar #medalCase{border:0;background:none;padding:4px;font-size:15px;gap:5px}\nbody:has(:is(.mapView,.questionShelf)) #topbar #medalCase .pinArt{width:25px}\nbody:has(:is(.mapView,.questionShelf)) #topbar #medalCase small{display:none}\nbody:has(:is(.mapView,.questionShelf)) #topbar #siteOptions{\n display:none;position:absolute;right:0;top:calc(100% - 4px);width:164px;padding:8px;\n border-radius:12px;border:1px solid #597a9b;background:#142a47;box-shadow:0 12px 26px #00132b99\n}\nbody:has(:is(.mapView,.questionShelf)) #topbar [data-site-menu][aria-expanded=true]+#siteOptions{display:grid}\nbody:has(:is(.mapView,.questionShelf)) #siteOptions>*{border:0;text-align:left;justify-content:flex-start;font-size:15px;min-height:42px}\n#siteOptions>:is(:hover,:focus-visible),#topbar [data-site-menu][aria-expanded=true]{background:#264a6a}\n#root:has(.questionShelf) .reviewTitle h1{font-size:23px}\nbody:has([data-review-list]) #topbar nav [data-action=review]{display:none}\n\n/* Map, resume and two links. */\n.mapView .chart{border:1px solid #6cabba;border-radius:16px;box-shadow:0 4px 12px #00112680}\n.mapView .brief{\n display:flex;align-items:center;flex-direction:row;gap:15px;padding:13px 17px;margin:16px 0 0;\n border:0;border-radius:14px;background:#fff1ce;box-shadow:inset 0 -3px #eac78e\n}\n.mapView .brief .picture,.chapterStory .picture{\n position:relative;flex:0 0 62px;width:62px;height:62px;min-height:0;margin:0;border:0;aspect-ratio:1;border-radius:12px\n}\n.mapView .brief .picture .art,.chapterStory .picture .art{\n inset:0 auto 0 -23%;width:auto;height:100%;aspect-ratio:2.23;transform:none\n}\n.mapView .brief .picture .art.harbor,.chapterStory .picture .art.harbor{aspect-ratio:3;left:-41%}\n.mapView .mission{display:block;flex:1;min-width:0;padding:0;background:none;font-weight:600}\n.mapView .mission h1{font-size:22px;overflow-wrap:anywhere}\n.mapView .mission>div{color:#245e59;font-size:15px;margin-top:2px}\n.mapView .brief .cta{border:1px solid #b76722;background:#ffbd47;white-space:nowrap;padding:11px 20px}\n.mapView .gamebar{display:flex;gap:14px;margin:16px 4px 0;align-items:center}\n.mapView .gamebar p{font-size:14px;white-space:nowrap}\n.mapView .gamebar .bar{flex:1;height:6px}\n.mapView+.dock{display:flex;gap:14px;justify-content:center;margin:14px 0 0}\n.mapView+.dock button,.mapView+.dock button:first-child{\n display:flex;flex-direction:row;justify-content:center;background:transparent;border:0;box-shadow:none;\n padding:6px 12px;gap:8px;font-size:15px;color:#e3f0ff;min-height:44px\n}\n.mapView+.dock button .sprite{width:28px}\n.mapView+.dock button:is(:hover,:focus-visible,[aria-expanded=true]){background:#224461;color:#ffe7a7}\n#practiceHub{padding-top:15px}\n.quickPlay{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}\n.quickPlay button{background:#1d3b5b;color:#ffe6b3;border:1px solid #507697;border-radius:12px;min-height:56px}\n.quickPlay .sprite{width:32px}\n\n/* The story lives in the heading. Keep the question rows compact. */\n.questionShelf.panel{padding:0 22px 8px;border:1px solid #3c5e80;border-radius:15px;box-shadow:0 5px 15px #0015294f;background:#172d4b}\n.questionShelf .chapterHead{display:block;position:relative;padding:18px 0 12px;margin:0}\n.questionShelf .chapterStory{margin:0;padding:0;background:none}\n.chapterStory>summary{display:flex;align-items:center;gap:13px;list-style:none;margin-right:112px;width:fit-content;max-width:calc(100% - 112px)}\n.chapterStory>summary::-webkit-details-marker{display:none}\n.chapterStory>summary b{display:block;font-size:22px;color:#fff4db;line-height:1.4}\n.chapterStory>summary b:after{content:\"\";display:inline-block;transform:rotate(45deg);width:6px;height:6px;vertical-align:middle;margin:-4px 0 0 12px;border-right:2px solid #9ccdce;border-bottom:2px solid #9ccdce}\n.chapterStory[open]>summary b:after{transform:rotate(225deg);margin-top:4px}\n.chapterStory>summary>span>span{font-size:14px;color:#bcd7e9}\n.chapterIntro{margin:14px 0 0;padding:12px 14px;background:#10233e;border-radius:10px;color:#ecf2ff;line-height:1.7}\n.chapterIntro p{margin:0}\n.chapterIntro .cast{background:transparent;padding:0}\n.questionShelf .chapterHead>.cta{position:absolute;top:25px;right:0}\n.questionShelf .sectionPicker,.questionShelf .reviewTitle{display:flex;justify-content:space-between;align-items:center;gap:9px;padding:2px 0 14px}\n.questionShelf .reviewTitle{padding-top:16px}\n.sectionPicker select,.sectionPicker button{min-height:40px;font-size:15px;font-weight:600}\n.sectionPicker select{border:1px solid #456486;border-radius:9px;background:#1d385a;color:#ecf4ff;padding:5px 13px;cursor:pointer}\n.sectionPicker button{color:#8be1d2;padding:3px 6px}\n.sectionPicker .sprite{width:22px}\n.questionShelf .lists{display:block}\n.questionShelf .item[data-q]{\n width:100%;display:flex;gap:16px;align-items:center;background:transparent;border:0;border-top:1px solid #304967;\n padding:13px 6px;min-height:54px;border-radius:0;font-size:16px\n}\n.questionShelf .item[data-q]:is(:hover,:focus-visible){background:#21405f;outline-offset:-3px}\n.questionShelf .item[data-q]>span:first-child{\n display:block;width:auto;min-width:2em;height:auto;flex:none;border:0;border-radius:0;background:transparent;color:#88d4cc;font:600 15px/1.5 system-ui\n}\n.questionShelf .item[data-q]>span:nth-child(2){overflow-wrap:anywhere}\n.questionShelf .item[data-q]>small{margin:0 0 0 auto;text-align:right;font-size:14px;max-width:48%;color:#c2d5eb;overflow-wrap:anywhere}\n.questionShelf .item[data-q]>i{margin:0;flex:none}\n.questionShelf .item[data-q]>i.mistake{color:#ffc78e}\n.questionShelf .caseHistory{margin:0 0 12px}\n@media(max-width:760px){\n #topbar nav{flex-wrap:wrap;gap:5px}\n #topbar nav .brand{font-size:19px;letter-spacing:.5px}\n #topbar nav .brand svg{width:26px}\n #topbar nav .backLabel{font-size:15px}\n #siteOptions>*{padding:4px;font-size:14px;min-height:38px}\n body:has(:is(.mapView,.questionShelf)) #topbar{min-height:58px;padding:5px 0}\n body:has(:is(.mapView,.questionShelf)) #topbar nav{gap:7px}\n body:has(:is(.mapView,.questionShelf)) #topbar nav [data-action=review],body:has(:is(.mapView,.questionShelf)) #topbar #medalCase{font-size:14px;padding:3px}\n .mapView .brief{margin-top:12px;padding:10px 12px;gap:10px}\n .mapView .brief .picture,.questionShelf .chapterStory .picture{width:50px;flex-basis:50px;height:50px}\n .mapView .mission h1,.chapterStory>summary b{font-size:18px}\n .mapView .mission>div{font-size:14px}\n .mapView .brief .cta,.questionShelf .cta{font-size:15px;padding:8px 12px}\n .mapView+.dock{margin-top:8px;gap:7px}\n .mapView+.dock button,.mapView+.dock button:first-child{font-size:14px;padding:5px 8px}\n .questionShelf.panel{padding:0 14px 4px}\n .questionShelf .chapterHead{padding:14px 0}\n .questionShelf .chapterHead>.cta{top:19px;padding:8px 12px;font-size:15px}\n .chapterStory>summary{gap:9px;max-width:calc(100% - 90px);margin-right:90px}\n .questionShelf .item[data-q]{padding:10px 2px;gap:9px;min-height:49px;font-size:15px}\n .questionShelf .item[data-q]>small{display:none}\n .questionShelf .item[data-q]>i{margin-left:auto}\n}\n@media(max-width:380px){\n #topbar nav .brand{font-size:16px}\n body:has(:is(.mapView,.questionShelf)) #topbar nav{gap:4px}\n .mapView .brief{padding:10px;gap:8px}\n .mapView .brief .picture,.questionShelf .chapterStory .picture{width:43px;flex-basis:43px;height:43px}\n .mapView .brief .cta,.questionShelf .chapterHead>.cta{padding:8px;font-size:14px}\n .mapView .mission h1,.chapterStory>summary b{font-size:17px}\n .chapterStory>summary b:after{margin-left:8px}\n .mapView .mission>div{font-size:13px}\n .questionShelf .chapterHead>.cta{top:15px}\n}\n\n/* Read a short solution in the same column as the question. */\n.quiz [data-learn][aria-expanded=true]{color:#92f1dd;background:#163d50}\n#inlineReading{font-size:16px;line-height:1.75;scroll-margin-block:14px;overflow-wrap:anywhere}\n#inlineReading .reading{border-top:1px solid #42617f;padding:14px 2px 0;color:#fff3d5}\n#inlineReading .reading .lnPlain{margin:0;font-size:inherit;line-height:inherit;font-weight:500}\n#inlineReading .cpStudyProof p{font-weight:500}\n#inlineReading .cpLine+.cpLine{margin-top:.35em}\n#inlineReading .lnPlain .cpLine.answerKey,#inlineReading .lnPlain:not(:has(.answerKey)) .cpLine:last-child{font-weight:700}\n#inlineReading .reading>.answerKey{border:0;margin:8px 0 0;padding:0;color:#9ceadc}\n#inlineReading .reading :is(.cpBrief,.cpHint,.cpNote,.cpMore){\n --cp-accent:#92f1dd;--cp-paper:#123450;--cp-ink:#e4fbfa\n}\n#inlineReading .cpReadTools{margin:6px 0 0}\n#inlineReading .cpStudyProof[open]{flex-basis:100%}\n#inlineReading .cpStudyProof{min-width:0;background:none;padding:0;margin:0;font:inherit;color:#ebf3ff}\n#inlineReading .cpStudyProof summary{width:fit-content;padding:7px 0;min-height:38px;line-height:1.6;font-size:15px;font-weight:700;color:#9ceadc}\n#inlineReading .cpStudyProof p{margin:5px 0 8px}\n#inlineReading .cpReady .cpProofBody{--step-color:#9aebdb;--step-ink:#123349;--step-track:#467578}\n.quiz .srGrade{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap}\n.quiz .choice.correct::after{content:\"✓\";margin-left:auto;color:var(--mint);font-size:1.1em;font-weight:800}\n.quiz #response .srGrade+.lnShort{margin-top:0}\n\n\n\n/* Shared difficulty selector. The native picker shows the counts for this view. */\n.levelPick{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:40px;padding:5px 12px;background:#1d385a;border:1px solid #456486;color:#ecf4ff;border-radius:9px;font:600 15px/1.35 system-ui,sans-serif;white-space:nowrap}\n.levelPick::after{content:\"\";width:6px;height:6px;border:solid currentColor;border-width:0 2px 2px 0;transform:translateY(-2px) rotate(45deg)}\n.levelPick select[data-difficulty]{position:absolute;inset:0;width:100%;height:100%;min-height:0;opacity:0;cursor:pointer;appearance:auto;min-width:0;font-size:16px;color:#ecf4ff;background:#1d385a}\n.levelPick.active{color:#a2ffe1;border-color:#55baaf;background:#15474e}\n.levelPick:hover{border-color:currentColor}\n.levelPick:focus-within{outline:2px solid #ffdc85;outline-offset:2px}\n.mapView+.dock{align-items:center}\n.mapView .place.noMatches .placard{filter:saturate(.1);opacity:.62}\n.mapView .place.noMatches:is(:hover,:focus-visible) .placard{opacity:1;filter:none}\n.questionShelf .sectionPicker{justify-content:flex-start}\n.questionShelf .sectionPicker button{margin-left:auto}\n.questionShelf .item[data-q]>small{max-width:41%}\n.questionShelf .item[data-q] .qLevel{margin-left:4px}\n.qLevel{font:600 14px/1.4 system-ui,sans-serif;white-space:nowrap;flex:none;color:#b9cee6}\n.qLevel[data-level=\"2\"]{color:#80e6cd}\n.qLevel[data-level=\"3\"]{color:#ffda83}\n.qLevel[data-level=\"4\"]{color:#ffadac}\n.quiz .routeIndex{display:flex;align-items:center;gap:12px}\n.quiz .routeIndex .qLevel{font-size:15px}\n@media(max-width:640px){\n .quiz .routeIndex{flex-direction:column;gap:0;line-height:1.2}\n .quiz .routeIndex .qLevel{font-size:14px}\n .questionShelf .item[data-q] .qLevel{margin-left:auto}\n .questionShelf .item[data-q]>i{margin-left:0}\n .levelPick{font-size:14px;font-weight:600;padding-inline:10px}\n}\n@media(max-width:410px){\n .questionShelf .sectionPicker{gap:6px}\n .questionShelf .sectionPicker button{width:40px;min-width:40px;padding:0}\n .questionShelf .sectionPicker button span:not(.sprite){display:none}\n .questionShelf .sectionPicker select[data-section]{font-size:14px;padding:5px 6px}\n .levelPick{padding-inline:8px;gap:7px}\n .mapView+.dock{gap:4px;justify-content:space-between}\n .mapView+.dock button,.mapView+.dock button:first-child{padding-inline:2px;gap:3px;white-space:nowrap}\n .mapView+.dock button .sprite{width:23px}\n}\n@media(max-width:345px){\n .mapView+.dock button[data-action=book] .sprite{display:none}\n}\n\n/* web-comic-art */\nhtml[data-web-art]{--chart-art:url(\"assets/thumb/map.webp\")}\n@media(min-width:621px) and (min-resolution:1.5dppx){html[data-web-art]{--chart-art:url(\"assets/thumb/map-hd.webp\")}}\n@media(max-width:620px){html[data-web-art]{--chart-art:url(\"assets/thumb/map-mobile.webp\")}}\nhtml[data-web-art] .pinArt{background-image:url(\"assets/thumb/medals-large.webp\")}\nhtml[data-web-art] #medalCase .pinArt{background-image:url(\"assets/thumb/medals.webp\")}\nhtml[data-web-art] .logbook .dusk{background-image:url(\"assets/thumb/chapter-4.webp\")}\n/* Keep the inline offline map outside var(): its data URL exceeds CSS substitution limits. */\nhtml[data-web-art] .islands{background-image:linear-gradient(#061e4900 86%,#05244836),var(--chart-art)}\n\n.pupil{display:inline-block;flex:none;width:34px;aspect-ratio:1;background:url(classroom.webp) 0 0/200% 200% no-repeat;border-radius:7px}\n.pupil.mood1{background-position:100% 0}\n.pupil.mood2{background-position:0 100%}\n.pupil.mood3{background-position:100% 100%}\n/* The paper and reading desk live outside the game, leaving the stem fully visible. */\n.toolIcon{width:19px;height:19px;flex:none}\n.mate{display:block;flex:none;width:42px;aspect-ratio:1;background-image:url(crew.png);background-size:300% 200%;background-position:0 0;background-repeat:no-repeat}\n.mate1{background-position:50% 0}.mate2{background-position:100% 0}.mate3{background-position:0 100%}.mate4{background-position:50% 100%}.mate5{background-position:100% 100%}\n.studyTools{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n.mainq .studyTools{border-top:1px solid #466281;padding-top:14px;margin:2px 0 0;justify-content:space-between}\n.mainq .studyTools button{margin:0;flex:1 1 auto;font-size:14px;padding:4px 7px;min-height:40px;color:#d4e8ff;background:transparent;border:1px solid transparent;box-shadow:none}\n.mainq .studyTools button:is(:hover,:focus-visible){color:#fff6d3;background:#28486a;border-color:#56799d}\n@media(max-width:600px){\n .mainq .studyTools{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;padding-top:9px}\n .mainq .studyTools button{min-width:0;font-size:14px;padding:4px 2px}\n .mainq .studyTools button [aria-hidden=true]{width:25px;height:25px}\n}\n.studyTools button,.inkLaunch,dialog.study button{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:39px;line-height:1.35;background:#273f64;color:#eff6ff;border:1.5px solid #526f94;border-radius:9px;padding:7px 13px;font-weight:700;font-size:15px;cursor:pointer}\n.inkLaunch{color:#baf5ff;border-color:#478192;background:#21425e}\n.studyTools [data-learn]{color:#99f4d9;background:#184455;border-color:#397677}\n.studyTools .pirateBtn{padding:0 12px 0 5px;color:#ffe2a2;background:#463750;border-color:#99715c}\n.pirateBtn .mate{width:37px}\n\n.inkLaunch{margin:10px 0}\n#tradeTools{justify-content:flex-end;margin:16px 0 8px auto}\nbody:has(.study[open]){overflow:hidden}\ndialog.study{padding:0;width:min(770px,96vw);max-width:100vw;max-height:95dvh;margin:auto;color:#f0f6ff;border:2px solid #49678d;border-radius:19px;box-shadow:0 0 0 4px #0a1a32,0 15px 60px #030817a8;background:#182c4b;overscroll-behavior:contain;overflow:auto;line-height:1.65;scrollbar-color:#5b799c #152640;scrollbar-width:thin;overflow-wrap:anywhere}\ndialog.study::backdrop{background:#060f23d9;backdrop-filter:blur(4px)}\ndialog.study.drawing{width:min(1000px,96vw)}\ndialog.study *{box-sizing:border-box}\ndialog.study :is(h2,h3,p){margin:0;color:inherit;line-height:inherit}\ndialog.study button:disabled{opacity:.45;cursor:default}\ndialog.study button.studyGo{background:#ffda77;border:2px solid #ffe7a1;box-shadow:inset 0 -3px #edaf47,0 2px #67432c;color:#342538}\ndialog.study :focus-visible{outline:3px solid #ffde80;outline-offset:2px}\n.studyHeading,.inkBar,.inkTools,.inkColors,.inkOps,.inkFoot,.comicTop,.comicTop strong,.speech,.stripNav,.voteLine,.presets,.demoHead,.demoControl,.reading h3,.coinNum{display:flex;align-items:center;gap:8px}\n.studyHeading{position:sticky;top:0;z-index:4;padding:9px 16px;background:#132744;border-bottom:2px solid #3a5272}\ndialog.study .studyHeading h2{font-size:19px;line-height:1.35;color:#ffe19c;flex:1}\ndialog.study .sprite{width:26px;height:26px;display:inline-block;flex:none;vertical-align:middle}\n.studyHeading .sprite{width:36px!important;height:36px!important}\ndialog.study button.shut{padding:0;width:38px;min-height:36px;flex:none}\n.study .promptBox{display:block;max-height:21dvh;overflow:auto;padding:7px 13px;background:#10223d;margin:0 0 12px;font-size:15px;line-height:1.65;color:#eaf3ff;border-radius:9px;border:1px solid #314b6c}\n.study .promptBox summary{font-size:14px;color:#b8dcff;cursor:pointer;font-weight:700}\ndialog.study .promptBox p{white-space:pre-line;margin-top:5px}\n.drawing .promptBox{margin:10px 14px 0;max-height:18dvh}\n.inkBar{margin:10px 14px;flex-wrap:wrap;justify-content:space-between}\n.inkOps,.inkTools,.inkColors{gap:5px}\n.study .inkBar button{padding:7px 9px;font-size:14px;min-height:38px;gap:4px}\n.study .inkTools button[aria-pressed=true],.study .runDays button[aria-pressed=true]{background:#7fe5cd;color:#123449;border-color:#b5ffe8}\n.inkTools i{width:15px;height:15px;background:radial-gradient(circle closest-side,#fff calc(var(--n) / 2),transparent calc(var(--n) / 2 + 1px))}\n.study .inkColors button{border-radius:50%;width:32px;min-height:32px;padding:0;background:var(--swatch);border:3px solid #fff1d3}\n.study .inkColors button[aria-pressed=true]{outline:2px solid #ffd267;outline-offset:2px}\n.inkFrame{margin:0 14px;position:relative;border-radius:12px;background:#0d1d39;padding:6px;isolation:isolate}\n.inkFrame{display:flex;align-items:center;justify-content:center;overflow:hidden;--gutter:clamp(0px,calc((100% - 56dvh * var(--ratio)) / 2 - 8px),76px)}\n.inkFrame>.mate{width:var(--gutter);border-radius:50%;margin:0 auto;transform:rotate(-9deg)}\n.inkFrame>.mate:first-child{transform:rotate(10deg)}\n.inkFoot .mate,.speech .mate,.comicTop .mate,.pirateBtn .mate{border-radius:50%;box-shadow:0 0 0 2px #fcda8a}\n.pirateBtn .mate{width:33px;margin-right:3px}.inkFoot .mate{margin-right:4px}\n@media(max-width:790px){.inkFrame>.mate{display:none}}\n.inkFrame .paper{position:relative;margin:auto;width:min(100%,calc(56dvh * var(--ratio)));aspect-ratio:var(--ratio);background:#fffaf0 radial-gradient(circle at 10px 10px,#b6c9d2 1px,transparent 1.1px) 0 0/21px 21px;border-radius:7px;box-shadow:0 2px 0 #d9b881}\n.inkFrame canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;user-select:none;-webkit-touch-callout:none;-webkit-user-select:none}\n.inkFoot{padding:10px 15px;color:#bbd5eb;font-size:14px}\n.inkFoot .studyGo{margin-left:auto;min-width:72px}\n.inkFoot .mate{width:44px}\n.readBody{padding:14px 17px 19px}\n.comicPanel,.experimentBox{padding:14px 15px 16px;border:2px solid #577193;background:radial-gradient(ellipse 110% 60% at 50% 0%,#234b65 10%,transparent),#10243f;border-radius:14px;box-shadow:inset 0 -3px #091c35}\n.comicTop{justify-content:space-between;color:#ffda8a;font-size:15px;font-weight:700}\n.comicTop>span{background:#142a47;border:1px solid #517795;color:#a7f8dd;padding:2px 11px;border-radius:20px}\n.comicTop strong .mate{width:37px}\n.comicTitle{font-size:23px;font-weight:850;line-height:1.4;color:#fff1bf;margin:3px 0 5px}\ndialog.study .comicDesc{font-size:16px;color:#e9f6ff;margin:0 0 13px}\n.crew{display:grid;grid-template-columns:repeat(var(--cats),minmax(0,1fr));align-items:start;gap:7px;width:min(100%,calc(var(--cats) * 144px));margin:0 auto}\n.crewCard{min-width:0;position:relative}\ndialog.study .catVote{width:100%;display:flex;flex-direction:column;gap:3px;min-width:0;color:#e9f4ff;padding:5px 1px 7px;border:2px solid #456180;border-bottom-width:4px;border-radius:10px;background:linear-gradient(#447997 0%,#203a61 52%)}\ndialog.study .catVote[aria-pressed=true]{border-color:#ffd776;background:linear-gradient(#ae8152,#513953 56%);color:#fff4ca}\n.catVote .mate{width:100%;max-width:118px;border-radius:6px 6px 2px 2px;filter:drop-shadow(0 3px 0 #051c3455)}\n.catVote[aria-pressed=true] .mate{transform:translateY(-3px)}\n.catVote small{color:#c8dff5;font-size:13px;font-weight:500;line-height:1.38}\n.catVote[aria-pressed=true] small{color:#fff1dc}\n.coinNum{font-size:20px;font-weight:850;color:#ffda7e;gap:4px}\n.study .coinNum .sprite{width:20px;height:20px}\n.catVote em{font-size:13px;font-style:normal;padding:3px 7px;border-radius:6px;background:#532f47;color:#ffcfbd}\n.inFavor .catVote em{background:#15504d;color:#98ffdd}\n.give{display:flex;gap:3px;margin-top:5px}\ndialog.study .give button{padding:0;flex:1;min-width:0;min-height:36px;font-size:19px;border-radius:7px}\ndialog.study .give button:last-child{color:#ffde85}\n.speech{margin:12px 0 8px;min-height:80px;gap:9px}\n.speech .mate{width:70px}\ndialog.study .speech p{position:relative;color:#2e2b46;background:#fff2ce;border-radius:12px;box-shadow:inset 0 -3px #e4bd81;flex:1;padding:11px 14px;font-size:16px;font-weight:600}\n.speech p:before{content:'';position:absolute;top:38%;left:-9px;border:10px solid transparent;border-left:0;border-right-color:#fff2ce}\n.voteLine{flex-wrap:wrap;justify-content:center;font-size:14px;color:#dbe7f8;gap:2px 12px}\n.voteLine b{font-size:16px}.yay{color:#8ef6cc}.nay{color:#ffa994}\n.stripNav{margin-top:13px;justify-content:space-between}\n.presets{justify-content:center;flex-wrap:wrap;margin-top:10px}\n.study .presets button{font-size:14px;padding:6px 12px}\n.study .reading{margin:15px 0;background:#fff6df;color:#282941;padding:16px 20px;border-radius:12px;box-shadow:inset 0 -4px #e1c591;line-height:1.85}\n.study .reading h3{font-size:19px;font-weight:800}\ndialog.study .reading p{margin-top:13px}\ndialog.study .reading .lead{padding:7px 11px;background:#ffebbb;border-radius:8px;font-size:15px}\n.reading>.answerKey{margin-top:14px;padding-top:12px;border-top:2px dashed #d6bc88;color:#0c665e;font-weight:800}\n.study .returnQ{display:flex;margin:0 auto}\n.demoHead{font-size:18px;font-weight:700;color:#ffdd93}\n.demoView{margin:13px 0;background:#0e1d38;border-radius:9px;padding:12px}\n.demoView b,.demoControl output{color:#83f5d3;font-weight:800}\n.demoControl{justify-content:center;flex-wrap:wrap}\n.demoControl label{flex:1 1 210px;font-size:15px;font-weight:700}\n.demoControl output{float:right}\n.demoControl input{display:block;width:100%;height:32px;accent-color:#76e5c6;cursor:pointer;margin:0}\n.demoControl .presets{margin:0}\n.pairs,.pier{display:flex;gap:5px;margin-bottom:9px}\n.pairs span,.pier span{display:grid;min-width:0;flex:1;place-items:center;padding:6px 0;background:#283f63;border-radius:7px;font-size:15px}\n.pairs .picked,.pier .here{background:#12655b;color:#c7ffed}\n.pairs .removed{opacity:.45;text-decoration:line-through}\n.chance{width:100%;height:16px;border-radius:6px;background:#2c405f;margin-bottom:9px;overflow:hidden}\n.chance i{display:block;height:100%;background:repeating-linear-gradient(120deg,#71e6c5,#71e6c5 12px,#52cdae 12px,#52cdae 20px)}\n.mathGraph{display:block;width:min(100%,470px);height:auto;margin:0 auto 10px}\n.pier{gap:2px;margin-top:31px}\n.pier span{position:relative;background:#825642;border-bottom:3px solid #513636}\n.pier .sprite{position:absolute;bottom:100%}\n@media(hover:hover){.studyTools button:hover,.inkLaunch:hover,.study button:enabled:hover{filter:brightness(1.16)}}\n@media(max-width:950px){.study .inkOps span{display:none}.study .inkOps button{min-width:39px}.inkColors{gap:8px}}\n@media(max-width:790px){.study .inkBar{justify-content:center;gap:9px 21px}.inkFrame .paper{width:min(100%,calc(52dvh * var(--ratio)))}}\n@media(max-width:600px){\n dialog.study,dialog.study.drawing{width:calc(100vw - 10px);max-height:97dvh;border-radius:14px}\n .studyHeading{padding:6px 10px}.studyHeading .sprite{width:30px!important;height:30px!important}\n dialog.study .studyHeading h2{font-size:17px}\n .studyTools{gap:7px}.studyTools button{font-size:14px;padding:6px 10px}\n .readBody{padding:8px 6px 13px}\n .study .promptBox{font-size:14px;margin-bottom:8px;padding:7px 9px}\n .drawing .promptBox{margin:7px 6px 0;max-height:22dvh}\n .study .inkBar{margin:8px 5px;gap:9px 7px;justify-content:space-between}\n .inkTools{width:100%;gap:5px}.study .inkTools button{flex:1;padding:6px 2px}\n .study .inkTools button:last-child{flex:.7}\n .study .inkColors{gap:6px;padding-left:3px}\n .study .inkColors button{width:27px;min-height:27px;border-width:2px}\n .study .inkOps{gap:3px}.study .inkOps button{min-width:33px;padding:4px}\n .inkFrame{margin:0 5px;padding:4px}.inkFoot{padding:6px 9px;font-size:13px;gap:5px}.inkFoot .mate{width:40px}\n .comicPanel,.experimentBox{padding:8px 7px 12px}\n .comicTop,.comicTop>span{font-size:13px}.comicTop strong .mate{width:30px}\n .comicTitle{font-size:19px}dialog.study .comicDesc{font-size:15px;margin-bottom:10px}\n .crew{gap:4px}dialog.study .catVote{padding:4px 0;gap:3px;font-size:13px;border-radius:8px}\n .catVote .name{display:none}.study .coinNum .sprite{height:15px;width:15px}.coinNum{font-size:18px;gap:1px}\n .catVote small{font-size:12px}.catVote em{font-size:12px;padding:3px 0;letter-spacing:-.3px;width:98%}\n .speech{gap:8px;margin:10px 0 8px}.speech .mate{width:48px}\n dialog.study .speech p{padding:8px 9px 10px;font-size:14px}\n .voteLine{font-size:13px}.voteLine b{font-size:15px}\n .study .presets{gap:4px}.study .presets button{font-size:13px;padding:5px 7px}\n .stripNav{gap:4px}.study .stripNav button{flex:1;font-size:14px;padding:6px 2px;min-height:43px}\n .study .reading{font-size:15px;padding:12px 13px}.study .reading h3{font-size:17px}\n .runDays{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}.runDays button{padding:5px}\n .demoHead{font-size:16px}.demoView{font-size:15px;padding:9px}\n}\n@media(max-width:353px){\n .study .inkColors button{width:23px;min-height:23px}.study .inkOps button{min-width:31px}\n .study .stripNav button,.study .presets button{font-size:12px;padding:4px}\n .study .catVote em{font-size:11px}\n .study .give{flex-direction:column}.study .give button{min-height:32px}\n .inkFoot .mate{width:31px}\n}\n@media(prefers-reduced-motion:no-preference){\n .catVote .mate{transition:transform .15s}\n .speech .mate,.comicTitle{animation:peek .22s ease-out}\n @keyframes peek{from{transform:translateY(5px);opacity:.55}to{transform:translateY(0);opacity:1}}\n}\n.crew.many{grid-template-columns:repeat(auto-fit,minmax(74px,1fr));max-width:636px}\n.many .catVote .mate{max-width:62px}.many .catVote small br{display:none}\n.many .catVote small{font-size:12px}\n@media(max-width:600px){.crew.many{grid-template-columns:repeat(4,minmax(0,1fr))}.many .catVote .mate{width:78%}.many .catVote small{font-size:11px}}\n@media(max-width:353px){.many .catVote small br{display:block}}\n@media(max-height:530px) and (orientation:landscape){\n .drawing .studyHeading{position:relative}\n .drawing .promptBox{max-height:100px}\n .inkFrame .paper{width:min(100%,calc(63dvh * var(--ratio)))}\n .inkFrame>.mate{display:none}\n}\n\n/* Short questions shared by the six experiments and both trading modes. */\n.miniTools{display:flex;gap:9px;flex-wrap:wrap}\n.miniTools .inkLaunch{margin:0;min-height:42px}\n.miniTools [data-mentor]{padding:4px 10px 4px 6px;background:#533b4c;border-color:#b4746b;color:#ffdfa6}\n.miniTools .pupil{width:30px}\ndialog.study.mentor{width:min(605px,96vw)}\n.mentorBody{padding:14px}\n.mentor .promptBox{max-height:30dvh}\n.mentorLine{display:flex;gap:14px;align-items:center;position:relative;margin:14px 0;background:#ffedbf;color:#38253b;border:2px solid #ffce7a;box-shadow:0 3px #965f41;border-radius:13px;padding:12px;font-size:17px;font-weight:650}\n.mentorLine .pupil{width:clamp(72px,22vw,116px);border-radius:10px;box-shadow:0 0 0 2px #563543;transform:rotate(-2deg)}\n.mentorLine.reply{background:#d5f9e9;color:#122f3c;border-color:#74dbc0;box-shadow:0 3px #388981;font-weight:500;font-size:16px}\n.mentorLine.reply .pupil{width:clamp(61px,18vw,94px);transform:rotate(2deg)}\n.mentorLine b{display:block;color:#9f411e;font-size:14px;margin-bottom:4px}\n.mentorLine.reply b{color:#156854}\n.mentorActions{display:flex;flex-wrap:wrap;gap:8px;margin-top:15px}\n.mentorActions button{flex:auto}\n.mentorBody .tipLine{border-radius:8px;border:1px dashed #9eb6c8;background:#10233b;padding:10px 13px;color:#ffe7a6}\n.mentorBody [data-mentor-back]{width:100%;margin-top:12px}\n@media(max-width:510px){\n .mentorBody{padding:10px}\n .mentorLine,.mentorLine.reply{font-size:15px;line-height:1.6;gap:10px;padding:9px}\n .mentorActions button{padding:6px 9px}\n .miniTools .inkLaunch{flex:1;white-space:nowrap;font-size:14px}\n}\n\n.mentorBadge{display:flex;flex-wrap:wrap;gap:3px 10px;justify-content:space-between;align-items:baseline;color:#ffde91;font-weight:700;font-size:15px}\n.mentorBadge small{font-size:13px;font-weight:400;color:#bed4ed}\n.mentorPicks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:7px 0 10px}\ndialog.study .mentorPicks button{text-align:left;justify-content:flex-start;gap:9px;padding:10px 9px;font-size:15px;line-height:1.55}\n.mentorPicks b{background:#112641;min-width:24px;line-height:24px;text-align:center;border-radius:7px;color:#acdbff}\ndialog.study .mentorPicks .mentorHit{background:#144d4d;border-color:#79e0bf;opacity:1}\n.mentorPicks .mentorHit b{color:#9bf6db}\ndialog.study .mentorPicks .mentorMiss{background:#613945;border-color:#ffa998;opacity:1}\n.mentorPicks .mentorMiss b{color:#ffab99}\n.mentorClue{font-size:15px;padding:10px 13px;background:#48324a;border:1px solid #bd827c;color:#fff1d6;border-radius:10px;margin-bottom:8px}\n@media(max-width:490px){\n .mentorPicks{grid-template-columns:1fr;gap:6px}\n dialog.study .mentorPicks button{padding:8px}\n}\n\n/* web-comic-art */\nhtml[data-web-art] .mate{background-image:url(\"assets/thumb/crew.webp\")}\nhtml[data-web-art] .pupil{background-image:url(\"assets/thumb/classroom.webp\")}\nhtml[data-web-art] .lnCat{background-image:url(\"assets/thumb/lens.webp\")}\n\n/* Math studio */\n.study .figHeader,.study .sliderRow,.figCmd,.splitCaption,.burnRow,.pinTrip,.pinFilters,.pinProfile,#medalCase{display:flex;align-items:center;gap:10px}\n.study .figHeader{justify-content:space-between;margin:12px 0 8px;font-size:15px;color:#bcdfff}\n.figHeader b{font-size:18px;color:#ffdc82;line-height:1.3}\n.figApp{margin-top:9px}\n.figApp.guessing>:not(.figGuess){display:none!important}\n.figGuess{margin:12px 0 0;padding:11px;border:1px solid #64769b;background:#243858;border-radius:12px}\n.figQuiz{display:flex;align-items:center;gap:12px;line-height:1.55}\n.figQuiz .inkTile{width:clamp(56px,16vw,81px);border:2px solid #f7cf88;border-radius:12px}\n.figQuiz b{display:block;color:#ffe394}\ndialog.study .figQuiz p{margin-top:4px;font-size:15px}\n.figQuiz.hit b{color:#98f3d8}.figQuiz.miss b{color:#ffca99}\n.figPick{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:12px 0 6px}\ndialog.study .figPick button{background:#175859;border-color:#65b9ae;padding:7px 2px;color:#e0fff6}\ndialog.study button[data-predict]{color:#ffe1aa;background:#58404b;border-color:#9b796c}\ndialog.study button[data-give-up]{display:flex;background:none;border:0;margin:auto;min-height:33px;padding:4px;color:#c0dcf9}\ndialog.study .caseRow button.referenceCase{border-color:#d3baff;box-shadow:inset 0 -2px #af8de6}\n.casePair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:10px 0 0;font-size:15px;color:#d7c5fa;line-height:1.65}\n.casePair:not(:has(>div)){display:block;text-align:center;font-size:14px}\n.casePair>div{padding:10px 13px;border-radius:10px;background:#302e56;color:#ece4ff}\n.casePair>div+div{background:#164651;color:#cbffef}\n.casePair b,.casePair strong{display:block}\n.casePair strong{color:#ffdb82;font-size:17px}\n.casePair .matrixGrid{width:max-content;margin:8px auto}\n.casePair .matrixGrid span{min-width:22px;padding:4px 6px}\n.study .casePair p{margin-top:4px;color:#f1f6ff}\n@media(max-width:550px){\n .casePair{grid-template-columns:1fr;gap:6px}\n .casePair>div{padding:8px 10px}\n .figQuiz{gap:9px}\n .figApp .figCmd{gap:5px}\n dialog.study .figApp .figCmd button{font-size:13px;padding:5px 7px}\n}\n.figSurface{background:#0a1c35;border-radius:10px;overflow:hidden;border:1px solid #375275;padding:6px 8px;display:flex;justify-content:center;align-items:center;gap:20px;min-height:56px}\n.figSurface.touchPlot{cursor:crosshair;touch-action:none;user-select:none}\n.qPicture{width:100%;height:auto;max-width:490px;display:block;font-weight:600;font-family:system-ui,\"Microsoft YaHei\",sans-serif;margin:auto}\n.figSurface .qPicture{cursor:pointer}\n.figRange{margin:13px 0 6px;font-size:15px}\n.figRange output{float:right;color:#ffd875;font-size:17px;font-weight:800}\n.figRange label{display:block}\n/* Keep the slider still when its reset control appears. */\n.figReadout{display:grid;grid-template-columns:minmax(0,1fr) max-content 48px;gap:5px;align-items:center;min-height:36px;line-height:1.4}\n.figReadout output{font-variant-numeric:tabular-nums}\ndialog.study .figReadout button{padding:4px;min-height:36px;font-size:14px}\n.compactFig .caseRow~.figSurface{margin-top:12px}\n.compactFig .figDelta{font-size:15px;line-height:1.6;color:#e6f1ff;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}\n.compactFig .figDelta span:first-child{display:block}\n.compactFig .figChange{display:inline-block}\n.compactFig .figDelta b{color:#d7bfff}\n.compactFig .figDelta b+b{color:#ffdc82}\n.compactFig .casePair>div+div{background:#473653;color:#ffe2a2}\n.compactFig .casePair b{text-align:center}\n@media(min-width:320px) and (max-width:550px){\n .compactFig .casePair{grid-template-columns:repeat(2,minmax(0,1fr))}\n .compactFig .casePair>div{padding:8px 6px}\n .compactFig .casePair .matrixGrid{padding:0 4px;gap:2px}\n .compactFig .casePair .matrixGrid span{padding:2px;min-height:26px;min-width:22px}\n}\n.figBadges,.figDice{display:flex;justify-content:center;gap:6px;margin-top:12px}\n.figBadges b{display:grid;place-items:center;background:#ffda79;color:#6b391d;border-radius:50%;width:38px;height:38px;box-shadow:inset 0 -3px #0002}\n.figBadges b.silver{background:#d7e6f8;color:#233b5a}\n.figDice{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));max-width:325px;margin-inline:auto}\n.figDice span{background:#1e3655;color:#b7c6db;font-size:15px;text-align:center;padding:6px 0;border-radius:6px}\n.figDice .lit{background:#8ce7ca;color:#0c3548;font-weight:800}\n.study .sliderRow{clear:both;padding-top:4px}\n.study .sliderRow button{flex:none;min-width:40px;min-height:38px;padding:0;font-size:20px}\n.sliderRow input{display:block;min-width:25px;flex:1;margin:0;height:36px;accent-color:#ffda79;cursor:ew-resize}\n.figCmd{flex-wrap:wrap;justify-content:center;margin-top:10px;gap:7px}\n.study .figCmd button,.study .pinFilters button{min-height:36px;padding:6px 11px;font-size:14px}\n.study .figCmd [aria-pressed=true]{background:#67468e;color:#f9eaff;border-color:#c5aafa}\n.study .figDelta{margin:12px 0 0;font-size:14px;text-align:center;color:#dbccff}\n.figNote{position:relative;background:#152f4d;box-shadow:inset 4px 0 #7be4c8;color:#eff7ff;font-size:16px;padding:11px 15px;border-radius:8px;margin-top:12px;overflow-wrap:anywhere;line-height:1.75}\n.caseRow{display:grid;gap:7px;grid-template-columns:repeat(var(--cases),minmax(0,1fr));margin-top:9px}\n.caseRow.wideCases{grid-template-columns:repeat(2,minmax(0,1fr))}\ndialog.study .caseRow button{display:flex;flex-direction:column;gap:4px;font-size:15px;padding:8px 5px;min-height:56px;border-bottom-width:3px;overflow-wrap:anywhere}\n.caseRow small{display:grid;place-items:center;font-size:12px;font-weight:700;background:#122844;color:#bfdef4;width:20px;height:20px;border-radius:50%}\n.caseRow strong{display:block;max-width:100%;font-size:15px;color:#9af0db;line-height:1.5}\ndialog.study .caseRow [aria-pressed=true]{color:#fff0c6;background:#57405a;border-color:#ffd477}\n.caseRow [aria-pressed=true] strong{color:#ffdb82}.caseRow [aria-pressed=true] small{background:#ffdb82;color:#332235}\n.matrixGrid,.tileSet{display:grid;align-items:stretch;justify-items:stretch;gap:4px;max-width:100%}\n.matrixGrid{grid-template-columns:repeat(var(--nx),minmax(0,1fr));margin:7px 0;padding:1px 9px;border:solid #aac9ef;border-width:0 3px;border-radius:9px}\n.matrixGrid span{display:grid;place-items:center;padding:4px 9px;min-width:34px;min-height:34px;font-weight:700;font-variant-numeric:tabular-nums;color:#adf6e2;background:#1a4753;border-radius:5px}\n.matrixGrid .darkTile{background:#132a49;color:#c3d4ff}.matrixGrid .whiteTile{background:#ffe8b5;color:#4b3522}.matrixGrid .holeTile{background:#552c40;color:#ffbbab}.matrixGrid .zeroTile{background:#162942;color:#9db6ce}\n.tileSet{grid-template-columns:repeat(var(--columns),1fr);padding:5px 0}\n.tileSet i{opacity:.19;filter:grayscale(1)}.tileSet i.on{opacity:1;filter:none}\n.tileTotal{font-size:14px;max-width:45%}.tileTotal b{font-size:19px;color:#ffdc92;white-space:nowrap}\n.miniScene{margin:12px 0 0;padding:11px;border-radius:9px;background:#0e213e}\n.miniScene>b{font-size:14px;color:#ffdf9d;text-align:center;display:block;margin-bottom:9px}\n.miniScene .qPicture{max-width:414px}\n.catBridge,.bankCats,.glowRow,.pickGrid,.lightStrip,.splitLine{display:flex;align-items:center;justify-content:center;gap:5px}\n.catBridge{background:repeating-linear-gradient(90deg,#936342,#936342 10px,#5b413b 10px,#5b413b 12px) 0 83%/100% 9px no-repeat}\n.catBridge>div:nth-child(2){color:#ffda75;font-size:25px}\n.bankCats{flex:1;flex-wrap:wrap;background:#224457;border-radius:8px;padding:4px;min-height:70px}\n.bankCats span{display:grid;justify-items:center;font-weight:bold;font-size:13px}\n.pickGrid{flex-wrap:wrap}\n.pickGrid i,.glowRow i{background:#2d405d;color:#b7c6db;font:inherit;border-radius:6px;padding:6px 9px;text-decoration:line-through}\n.pickGrid i.lit,.glowRow i.lit{background:#8ce7ca;color:#0c3548;text-decoration:none}\n.glowRow i{display:grid;place-items:center;font-size:14px;text-decoration:none}\n.glowRow i:nth-child(2) svg{filter:sepia(1) saturate(6)}.glowRow i:nth-child(3) svg{filter:grayscale(1)}\n.splitLine{gap:0;border-radius:7px;height:16px;overflow:hidden;flex:1;background:#3b5175}\n.splitLine i{display:block;height:100%;color:#172a43;font-weight:700;font-style:normal;text-align:center}.rope{height:29px}\n.burnRow span{min-width:49px}.burnRow,.splitCaption{font-size:14px}\n.splitCaption{justify-content:space-between;margin-top:4px}\n.lightStrip{gap:3px}.lightStrip i{width:2.7%;height:19px;background:#385070;border-radius:3px}.lightStrip i.lit{background:#ffdb83}\n/* Badge case */\n.pinArt{display:block;flex:none;aspect-ratio:1;width:46px;background-image:url(medals.png);background-size:400% 400%;background-position:var(--bx) var(--by);border-radius:50%}\n#medalCase{margin-right:auto;font-weight:750;color:#ffe5a0;gap:7px;padding:3px 9px 3px 4px;background:#192f50;border:1.5px solid #4d6385;border-radius:28px;min-height:40px;white-space:nowrap}\n#medalCase small{margin-left:5px;color:#cce2ff;font-size:13px}\n#medalCase .pinArt{width:34px}\n#medalCase:hover{background:#284362;border-color:#e0b96d}\ndialog.study.trophyRoom{width:min(800px,96vw);background:#11233e}\n.caseContents{padding:15px 18px 20px}\n.pinProfile{background:radial-gradient(ellipse 70% 160% at 18% 46%,#415b83 0%,#203e61 55%,#19324d 83%);border:2px solid #7389a1;border-bottom:4px solid #506786;padding:15px;gap:5%;border-radius:13px}\n.pinHero{width:29%;max-width:151px;margin-left:3%}\n.pinHero .pinArt{width:100%;filter:drop-shadow(0 4px 2px #051631a8)}\n.dimmed .pinArt{filter:grayscale(.84) brightness(.61)}\n.pinDesc{flex:1;min-width:0;color:#d9eaff;font-size:15px}\n.pinRank{font-size:14px;color:#9ef0dc;font-weight:700}\n.study .pinDesc h3{font-size:23px;color:#ffdf8f;font-weight:850}\n.pinMeter{background:#081b34;border-radius:8px;padding:2px;height:10px;margin:8px 0 6px}\n.pinMeter i{display:block;height:100%;background:linear-gradient(90deg,#ffad5b,#ffe082);border-radius:6px}\n.pinDesc small{font-weight:700}\n.study .pinDesc button{margin-left:12px;padding:5px 10px;min-height:33px;font-size:14px}\n.pinTrip{justify-content:space-between;padding:12px 12px;border-radius:10px;background:#1b3a52;margin-top:10px;font-size:15px}\n.pinTrip strong{color:#8ce7d1}\n.islandProgress{display:flex;gap:5px;margin-top:6px}\n.islandProgress i{width:24px;height:22px;display:grid;place-items:center;font-size:12px;background:#102b43;color:#aec2df;border-radius:5px;font-weight:700;font-style:normal}\n.islandProgress i.someLit{color:#143750;background:#7fdfca}.islandProgress i.allLit{color:#51311f;background:#ffd573}\n.pinFilters{justify-content:center;margin:14px 0}\n.study .pinFilters button[aria-pressed=true]{border-color:#7fdfca;color:#a7f6e5;background:#194858}\n.pinGrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}\ndialog.study .pinGrid button{display:flex;flex-direction:column;gap:4px;padding:11px 3px 9px;background:linear-gradient(#284d70,#19344f);border:2px solid #406180}\ndialog.study .pinGrid button[aria-pressed=true]{background:#523f50;border-color:#ffdb7b}\n.pinGrid .pinArt{width:66%;max-width:93px}\n.pinGrid span{font-size:13px;font-weight:600;color:#92f1dc}\n.pinGrid .dimmed span{color:#becde3}\n.pinGrid b{color:#ffe3a6;font-size:15px}\n.pinGrid .dimmed b{color:#d3e1f3}\ndialog.study .pinHelp{margin:14px 0 0;font-size:14px;color:#c5d8ef;text-align:center}\n@media(prefers-reduced-motion:no-preference){#medalCase .pinEarned{animation:pinAppear .45s ease-out}.pinHero .pinArt{animation:pinHero .3s ease-out}.pinGrid button:hover .pinArt{transform:translateY(-2px)}\n @keyframes pinAppear{50%{transform:scale(1.14) rotate(7deg);filter:brightness(1.3)}}\n @keyframes pinHero{from{opacity:.5;transform:rotate(-8deg) scale(.93)}to{opacity:1;transform:none}}}\n@media(max-width:940px){#medalCase small{display:none}header{gap:8px}}\n@media(max-width:790px){#medalCase{font-size:14px}#medalCase .pinArt{width:29px}header nav{gap:4px}header nav>*{padding-left:4px;padding-right:4px}}\n@media(max-width:680px){header{flex-wrap:wrap;gap:0 9px;padding:6px 0}header nav{justify-content:space-between;width:100%;gap:5px}header nav>*{min-height:32px}#medalCase{margin:0 0 0 auto;font-size:13px;padding:1px 7px 1px 3px;min-height:32px}#medalCase .pinArt{width:27px}#medalCase small{display:inline}header nav [data-action=review]{display:inline-flex}header .brand svg{display:block}}\n@media(max-width:600px){\n .caseContents{padding:9px}.pinProfile{gap:11px;padding:10px}.pinHero{width:29%;margin-left:0}\n .pinDesc,.pinRank,.study .pinDesc button{font-size:13px}.study .pinDesc h3{font-size:19px}\n .pinGrid{gap:5px}.pinGrid b{font-size:12px}.pinGrid span{font-size:11px}\n .pinGrid .pinArt{width:86%}.pinTrip{font-size:13px;padding:8px;gap:4px}.study .pinTrip button{font-size:13px;padding:6px}\n .islandProgress i{width:19px;height:20px}\n .study .figHeader{font-size:14px;margin-top:6px}.figHeader b{font-size:16px}\n .figSurface{padding:5px 3px;gap:8px}.figNote{font-size:15px;padding:9px 11px}\n .caseRow{gap:5px;grid-template-columns:repeat(2,minmax(0,1fr))}\n .caseRow:has(>:nth-child(3):last-child):not(.wideCases){grid-template-columns:repeat(3,minmax(0,1fr))}\n .caseRow:has(>:nth-child(5):last-child){grid-template-columns:repeat(6,minmax(0,1fr))}\n .caseRow:has(>:nth-child(5):last-child)>*{grid-column:span 2}\n .caseRow:has(>:nth-child(5):last-child)>:nth-child(n+4){grid-column:span 3}\n dialog.study .caseRow button{font-size:14px;gap:3px;padding:6px 3px}.caseRow strong{font-size:13px}\n .study .figCmd button,.study .pinFilters button{font-size:13px}\n .matrixGrid span{min-width:25px;padding:4px 7px;font-size:14px}\n .study .tileSet .sprite{width:21px;height:21px}.tileTotal{font-size:13px}\n .qPicture text{font-weight:650}\n .miniScene{padding:7px}.pickGrid i,.glowRow i{font-size:14px;padding:4px 6px}\n .bankCats{gap:3px}.bankCats .sprite{width:21px!important;height:21px!important}\n}\n@media(max-width:360px){.pinGrid{grid-template-columns:repeat(3,minmax(0,1fr))}.islandProgress{gap:3px}.islandProgress i{width:17px}header nav>*{padding:3px 1px}}\n\n/* Cat detectives share an eight-portrait sprite sheet. Keep every formula in selectable text. */\n.sleuthLens{width:21px;height:21px;flex:none;vertical-align:middle}\n.sleuthFrame{display:block;flex:none;aspect-ratio:1;width:70px;background:#172342;border:2px solid #f1c780;border-radius:13px;box-shadow:0 3px #0d1d36;overflow:hidden;transform:rotate(-3deg)}\n.sleuthArt{display:block;width:100%;height:100%;background:url(detectives.webp) no-repeat var(--px) var(--py)/400% 200%;transform:scale(1.035)}\n.quiz .choice.wrong{color:#ffd1bc;border-color:#ad6470}\n.quiz .choice.wrong:disabled{opacity:.88}\n.quiz .choice.wrong b{background:#7a3446;color:#ffceb7}\n.quiz .choice.wrong::after{content:\"×\";margin-left:auto;color:#ffb99d;font-size:1.1em;font-weight:800}\n.quiz .choice.wrong[aria-current=true]{opacity:1;background:#6a3446;border-color:#ffab98;box-shadow:inset 0 0 0 1px #ffab98,0 3px #0c1c34}\n.quiz .choice.wrong[aria-current=true] b{background:#ffb69d;color:#402039}\n#response{scroll-margin-block:14px}\n.clueScene,.caseHistory{background:radial-gradient(#b3c9ee18 1px,transparent 1px) 0 0/8px 8px,linear-gradient(110deg,#403452,#203d5b);border-radius:13px;border:1.5px solid #957695;color:#ffdfaa;line-height:1.6;padding:11px 14px}\n.clueTop,.clueTop>span,.clueTalk,.clueFoot,.caseBottom,.caseTitle,.caseRibbon,.caseLinks{display:flex;align-items:center;gap:8px}\n.clueTop,.caseBottom,.caseTitle{justify-content:space-between}\n.clueTop>span{font-weight:800}\n.clueTop small{font-size:13px;color:#f0d0ca}\n.clueTalk{align-items:flex-start;gap:14px;margin-top:10px}\n.clueTalk .sleuthFrame{margin-top:3px}\n.clueBalloon{background:#fff4da;color:#2a2743;position:relative;flex:1;min-width:0;padding:9px 13px 12px;border-radius:12px;box-shadow:inset 0 -3px #e7cb91,0 3px #0a1f36;line-height:1.65;font-weight:550;overflow-wrap:anywhere}\n.clueBalloon:before{content:\"\";display:block;width:14px;height:16px;clip-path:polygon(100% 0,100% 100%,0 60%);background:inherit;position:absolute;top:17px;left:-12px}\n.clueBalloon strong{color:#943f37;display:block;font-size:14px;margin-bottom:2px;font-weight:800}\n.rightClue .clueBalloon strong{color:#0b6750}\n.clueFoot{margin-top:4px}\n.clueFoot button{min-height:40px;padding:4px 8px;font-size:15px}\n.caseLinks{white-space:normal;flex-wrap:wrap;margin-top:12px;gap:9px}\n.caseLinks .learnAgain{margin:0;max-width:100%;flex:1;min-height:45px;padding:8px}\nbutton.caseEntry,dialog.study button.caseEntry{display:inline-flex;gap:10px;background:linear-gradient(115deg,#44344d,#2d4360);color:#ffe4a0;justify-content:flex-start;border:1.5px solid #bd8c77;border-radius:10px;padding:7px 12px;font-size:15px;text-align:left;font-weight:800;line-height:1.45;white-space:normal;min-height:44px}\n.caseLinks .caseEntry{flex:1.28}\n.caseEntry .sleuthFrame{width:37px;border-radius:8px}\n.caseEntry .badgeLine{font-size:13px;color:#e6edf9;display:block;font-weight:500}\n.caseEntry .sleuthLens{margin-left:auto}\ndialog.study .readActions .caseEntry{width:100%;margin-top:13px}\ndialog.study .caseEntry.closedCase,button.caseEntry.closedCase{border-color:#6fbbae;color:#9cf7dd}\n.caseHistory{width:100%;text-align:left;justify-content:flex-start;gap:14px;margin:12px 0}\n.caseHistory .sleuthFrame{width:56px}\n.caseHistory strong{font-size:17px;display:block}\n.caseHistory small{display:block;font-weight:500;color:#deebff}\n.caseHistory i{margin-left:auto;color:#a3f1dc;font-style:normal;white-space:nowrap}\ndialog.study.caseDesk{width:min(96vw,615px);background:#1a2e50;scrollbar-gutter:stable}\n.caseBody{padding:15px 17px 18px;overflow-anchor:none}\n.caseTitle{color:#ffdf93;font-size:17px;font-weight:750}\n.caseTitle small{color:#8cebd9;white-space:nowrap;font-weight:650}\n.caseTitle select{min-width:0;flex:1;border:1px solid #7494bb;border-radius:7px;padding:7px 9px;background:#243e5f;color:#fff3ca;font-family:inherit;font-size:16px}\n.casePrompt,.traceList details{margin-top:10px;padding:9px 12px}\n.casePrompt summary{color:#bad9ff}\ndialog.study .casePrompt p,dialog.study p.traceQuestion{white-space:pre-line;line-height:1.75}\n.caseProof{margin-top:12px}\n.suspectList{display:grid;grid-template-columns:minmax(0,1fr);gap:7px;margin:12px 0}\ndialog.study .suspectList button{justify-content:flex-start;text-align:left;align-items:center;min-height:46px;min-width:0;padding:7px 10px;gap:10px;line-height:1.55;font-weight:600;color:#f6f7ff;overflow-wrap:anywhere}\n.suspectList button>span:nth-child(2){min-width:0;overflow-wrap:anywhere}.caseTag{flex:none;padding:3px 6px;min-width:36px;text-align:center;background:#132642;color:#b6dafa;border-radius:6px;font-size:14px;font-weight:800}\n.suspectList button small{margin-left:auto;white-space:nowrap;font-size:12px;color:#ffcbac}\ndialog.study .suspectList .caseTrue{background:#164b50;border-color:#56bfaa;color:#adf6e3}\ndialog.study .suspectList .caseFalse{background:#4a354c;border-color:#9a6b76}\ndialog.study .suspectList [aria-pressed=true]{box-shadow:inset 0 0 0 1px #ffdb7a;border-color:#ffdf98}\ndialog.study .suspectList [aria-pressed=true] .caseTag{color:#3d2e36;background:#ffde91}\n.caseAnalysis{padding:1px 1px 4px;scroll-margin-top:66px}\n.caseAnalysis .clueTalk{margin-top:5px}\n.caseSummary{margin-top:11px;background:#174549;color:#d5fff4;padding:11px 13px;border:1px solid #4eb3a8;border-radius:9px;font-size:15px}\n.caseRibbon{color:#ffe69e;font-weight:800;margin-bottom:3px}\n.caseBottom{margin-top:16px;gap:6px;color:#c7d7f2;font-size:14px}\n.caseBottom b{color:#ffe0a2}\ndialog.study p.traceQuestion{margin:13px 0;color:#26223d;background:#fff4da;box-shadow:inset 0 -3px #e8c888;border-radius:12px;padding:13px 15px;font-size:16px;font-weight:600}\ndialog.study .traceTip,dialog.study .traceLabel{font-size:14px;color:#c6d8f1}\ndialog.study p.traceTip{margin-top:12px}\n.traceList summary{line-height:1.65}\n.traceList .clueTalk{margin-bottom:6px}\n.traceList .clueBalloon p{margin-top:2px}\n@media(prefers-reduced-motion:no-preference){\n .clueBalloon{animation:detectiveClue .21s ease-out}\n .caseSummary{animation:detectiveClue .3s ease-out}\n @keyframes detectiveClue{from{opacity:.38;transform:translateY(6px)}}\n}\n@media(max-width:600px){\n .caseBody{padding:11px 12px 15px}\n .caseTitle{font-size:15px}\n .caseTitle small,.clueTop small{font-size:12px}\n .caseTitle select{font-size:15px}\n .sleuthFrame{width:56px}\n .clueTalk{gap:12px}\n .clueTop .sleuthLens{width:18px}\n .clueScene{padding:9px 10px}\n .clueBalloon{padding:9px 11px 12px;font-size:15px}\n .caseHistory{padding:10px;gap:9px}\n .caseHistory small{font-size:12px}\n .caseHistory .sleuthFrame{width:49px}\n .caseHistory i{font-size:14px}\n .caseLinks .caseEntry{gap:7px;font-size:14px;padding:5px 8px}\n .caseLinks .learnAgain{font-size:14px;padding:8px 5px;align-self:stretch}\n .caseLinks .caseEntry .sleuthLens{display:none}\n .caseLinks .caseEntry .badgeLine{font-size:12px}\n .traceList details{padding:9px}\n .suspectList{gap:6px}\n dialog.study .suspectList button{padding:6px 8px;gap:8px}\n}\n@media(max-width:365px){\n .caseLinks{gap:6px}\n .caseLinks .caseEntry .sleuthFrame{width:30px}\n .caseLinks .caseEntry,.caseLinks .learnAgain{font-size:13px}\n .clueTop>span{font-size:14px;gap:4px}\n .clueTalk .sleuthFrame{width:43px;border-radius:9px}\n .caseTitle small,.clueTop small{font-size:12px}\n .caseBottom button{padding-inline:8px!important;font-size:14px!important}\n .suspectList button small{flex:none;font-size:12px}\n .caseBody{padding-inline:10px}\n}\n\n#response.feedback:has(.clueScene){padding:0;border:0;background:transparent}\n#response.feedback:has(.clueScene) .learnAgain{margin-top:9px;margin-left:auto}\n.casePrompt[open] p{padding-top:6px}\n.clueTop small{white-space:nowrap}\n/* web-comic-art */\n/* Generated by build-comic-art.cjs. Keep this block last. */\nhtml[data-web-art] [data-ink-cell=\"detective-0\"]{background:url(assets/comic/detective-0.webp) center/100% 100% no-repeat}\nhtml[data-web-art] [data-ink-cell=\"detective-1\"]{background:url(assets/comic/detective-1.webp) center/100% 100% no-repeat}\nhtml[data-web-art] [data-ink-cell=\"detective-2\"]{background:url(assets/comic/detective-2.webp) center/100% 100% no-repeat}\nhtml[data-web-art] [data-ink-cell=\"detective-3\"]{background:url(assets/comic/detective-3.webp) center/100% 100% no-repeat}\nhtml[data-web-art] [data-ink-cell=\"detective-4\"]{background:url(assets/comic/detective-4.webp) center/100% 100% no-repeat}\nhtml[data-web-art] [data-ink-cell=\"detective-5\"]{background:url(assets/comic/detective-5.webp) center/100% 100% no-repeat}\nhtml[data-web-art] [data-ink-cell=\"detective-6\"]{background:url(assets/comic/detective-6.webp) center/100% 100% no-repeat}\nhtml[data-web-art] [data-ink-cell=\"detective-7\"]{background:url(assets/comic/detective-7.webp) center/100% 100% no-repeat}\n\n/* 小铃带读. Marks are inline even when a formula crosses a line break. */\n.mkLine{display:flex;align-items:center;gap:14px}\n.mkLine .miniTrack{flex:auto;min-width:0}\n.mkLaunch,.mkBar,.mkBar>div,.mkAsk,.mkChoices,.mkControls,.mkStart{display:flex;align-items:center;gap:9px}\n.mkCat{position:relative;display:block;isolation:isolate;width:72px;aspect-ratio:1;flex:none;overflow:hidden;border-radius:18px;box-shadow:0 0 0 2px #ffde8a,0 4px #573a40;background:#fff3cf}\n.mkCat:before{content:\"\";position:absolute;inset:-1%;background:url(reader.webp) 0 0/200% 300% no-repeat}\n.mkFace1:before{background-position:100% 0}\n.mkFace2:before{background-position:0 50%}\n.mkFace3:before{background-position:100% 50%}\n.mkFace4:before{background-position:0 100%}\n.mkFace5:before{background-position:100% 100%}\nbutton.mkLaunch,dialog.study button.mkLaunch{display:inline-flex;align-items:center;gap:8px;padding:5px 12px 5px 6px;white-space:nowrap;font-size:15px;color:#bbffea;min-height:40px;border:1.5px solid #71c7ad;border-radius:10px;background:#174c53;font-weight:750;box-shadow:0 2px 0 #0d2436;cursor:pointer}\n.mkLaunch .mkCat{width:30px;border-radius:6px;box-shadow:none}\nbutton.mkLaunch.mkStar,button.mkLaunch[aria-expanded=true],dialog.study button.mkLaunch[aria-expanded=true]{border-color:#ffce81;background:#573c43;color:#ffda89}\n.mkInvite{margin-top:8px}\ndialog.study .readBody>.promptBox:has(.markDesk){max-height:none;overflow:visible}\n.markDesk{--paper:#fff7e6;--text:#25314a;position:relative;color:var(--text);background:radial-gradient(circle,#e1b7804d 1px,transparent 1.4px) 0 0/10px 10px,#ffedcb;line-height:1.65;border:2px solid #f1c37a;box-shadow:0 4px 0 #835143;border-radius:17px;overflow-anchor:none;min-width:0;overflow-wrap:anywhere}\n.promptBox .markDesk{margin:10px 0 7px}\n.markDesk,.markDesk *{box-sizing:border-box}\n.markDesk button,dialog.study .markDesk button{font-family:inherit;font-weight:700;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:7px 13px;min-height:40px;line-height:1.42;border:1.5px solid #c9a770;font-size:15px;border-radius:10px;color:#613822;background:#fffaf1;min-width:0;overflow-wrap:anywhere}\n.markDesk :is(button,.mkPart):focus-visible,dialog.study .markDesk :is(button,.mkPart):focus-visible{outline:3px solid #0d5c84;outline-offset:2px}\n.markDesk [tabindex=\"-1\"]:focus-visible,dialog.study .markDesk [tabindex=\"-1\"]:focus-visible{outline:none}\n.mkBar{justify-content:space-between;border-radius:14px 14px 0 0;background:#155452;color:#dcf7e6;padding:9px 13px}\n.mkBar>div{gap:3px;background:#103d44;border-radius:10px;padding:3px}\n.markDesk .mkBar button,dialog.study .markDesk .mkBar button{background:none;color:#cdf5ed;border:none;font-size:15px;min-height:35px;line-height:1.2;border-radius:8px;padding:6px 12px}\n.markDesk .mkBar button[aria-pressed=true],dialog.study .markDesk .mkBar button[aria-pressed=true]{background:#ffdf91;color:#492f2b;box-shadow:0 2px 0 #976237}\n.markDesk .mkBar button:focus-visible,dialog.study .markDesk .mkBar button:focus-visible{outline-color:#ffd77f}\n.markDesk .mkBar button[data-mark-close],dialog.study .markDesk .mkBar button[data-mark-close]{padding:5px 7px;background:#226665;font-size:14px}\n.mkAsk{gap:19px;margin:16px 17px 15px 19px}\n.mkAsk>div{flex:1;position:relative;min-width:0;background:#fffdfa;border:2px solid #513943;border-radius:17px;box-shadow:0 3px 0 #cf9566;padding:9px 15px;line-height:1.55}\n.mkAsk>div:before{position:absolute;top:calc(50% - 7px);left:-8px;content:\"\";width:12px;height:12px;background:#fffdfa;border-left:2px solid #513943;border-top:2px solid #513943;transform:rotate(-45deg)}\n.mkAsk small,.markDesk small[data-mark-score]{color:#724335;font-size:14px;font-weight:600}\n.mkAsk small{display:block;color:#176459}\n.mkAsk b{display:block;font-size:18px;color:#32283d;position:relative}\n.markDesk .question,dialog.study .promptBox .markDesk>p{color:var(--text);margin:0 13px;padding:12px 16px 15px;box-shadow:0 2px 0 #cb9e60;border:1px solid #f2ce94;border-radius:12px;background:var(--paper);font-size:18px;font-weight:600;line-height:2.05;letter-spacing:.015em;white-space:pre-line;overflow-wrap:anywhere}\n.mkTone0{--mkInk:#174c66;--mkPale:#bfeaf8;--mkEdge:#4685a7}\n.mkTone1{--mkInk:#713414;--mkPale:#ffda92;--mkEdge:#c0692c}\n.mkTone2{--mkInk:#553068;--mkPale:#e9d3ff;--mkEdge:#9661b0}\n.mkPart{display:inline;color:var(--mkInk);border-radius:5px;padding:.12em .13em .08em;background:var(--mkPale);border-bottom:2px solid var(--mkEdge);-webkit-box-decoration-break:clone;box-decoration-break:clone}\n.mkPart[role=button]{cursor:pointer;touch-action:manipulation}\n.mkLead{white-space:nowrap}\n.mkLead:before,.mkCovered:before{content:attr(data-num);font-weight:bold;margin-right:.1em;white-space:nowrap}\n.mkFound{background:#c6f3d8;color:#095c42;border-color:#248067}\n.mkFound .mkLead:before{content:'✓' attr(data-num)}\n.mkOther:not(.mkCovered){background:#ffd3c8;border-color:#b24827;color:#7a291e}\n.mkCovered [hidden]{display:none!important}\n.mkCovered{display:inline-block;min-width:3.25em;line-height:1.5;text-align:center;background:#eee8dd;color:#695b52;border-color:#ab9381}\n.mkWanted{background:#ffda7e;color:#652711;border:2px dashed #9e4d1d;box-shadow:0 0 0 3px #ffdd9d;padding:.03em .25em}\n.mkAfter{padding:13px 14px 14px}\n.mkChoices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch;gap:10px}\n.markDesk .mkChoices button,dialog.study .markDesk .mkChoices button{min-height:43px;padding:8px 9px;font-size:16px;border:1.5px solid var(--mkEdge,#64a99d);color:var(--mkInk,#155652);background:var(--mkPale,#eefffa);box-shadow:0 2px 0 var(--mkEdge,#64a99d)}\n.markDesk .mkChoices button.mkMissed,dialog.study .markDesk .mkChoices button.mkMissed{background:#ffdfd3;color:#7c2b21;border-color:#ba5334;box-shadow:0 2px #ba5334}\n.mkReply,.mkStart{padding:12px 14px;border:1.5px solid #72aa8d;border-radius:11px;color:#184039;background:#edfcef;line-height:1.6;font-size:16px}\n.mkReply b,.mkReply span,.mkStart b,.mkStart span{display:block}\n.mkReply b{color:#06564d}\n.mkMiss{margin-top:13px;color:#673426;background:#fff2e9;border-color:#d48461}\n.mkMiss b{color:#98351f}\n.mkControls:has([data-mark-help]){justify-content:flex-end}\n.mkControls{margin-top:11px;justify-content:space-between;flex-wrap:wrap}\n.markDesk button.mkGo,dialog.study .markDesk button.mkGo{margin-left:auto;background:#155c54;color:#fff9e5;border:2px solid #206358;box-shadow:0 2px #0b393c}\n.mkNotes{display:grid;gap:8px}\n.mkNotes>div{display:grid;grid-template-columns:32% 1fr;gap:12px;align-items:center;background:#fff9eb;border:1px solid #dcc69f;border-radius:10px;padding:8px 12px;font-size:15px;line-height:1.6;color:#432e36}\n.mkNotes b{background:var(--mkPale);color:var(--mkInk);border-radius:7px;display:block;padding:4px 7px}\n.mkStart{display:flex;gap:14px;margin:12px 0 0}\n.mkStart b{color:#075e55}\n.markDesk .mkStart button,dialog.study .markDesk .mkStart button{background:#d3f4e5;color:#125a4d;border-color:#529781;margin-top:7px;padding:5px 10px;font-size:14px;min-height:36px}\ndialog.study .promptBox .mkScratch{display:block;margin:5px 0 6px;background:#ffefc7;color:#582e27;padding:7px 9px;border-radius:7px;font-size:15px;line-height:1.5}\n.mkStart .mkCat{width:53px;border-radius:11px}\n.markDesk small[data-mark-score]{margin-top:10px;display:block;font-size:13px;color:#6d4834}\n@media (hover:hover){\n .markDesk button:hover,.mkLaunch:hover,.mkPart[role=button]:hover{filter:brightness(1.04);outline:2px solid #df8858;outline-offset:1px}\n}\n@media (prefers-reduced-motion:no-preference){\n .mkAsk .mkCat{animation:mkPop .25s ease-out}\n @keyframes mkPop{0%{transform:scale(.92) rotate(-5deg)}70%{transform:scale(1.06) rotate(2deg)}100%{transform:none}}\n}\n@media(max-width:720px){\n .mkLine{gap:8px}\n .mkLine .miniTrack{gap:6px}\n button.mkLaunch,dialog.study button.mkLaunch{font-size:14px;min-height:37px;padding:4px 8px 4px 5px;gap:5px}\n .mkLaunch .mkCat{width:27px}\n .mkAsk{gap:12px;margin:12px}\n .mkAsk .mkCat{width:56px;border-radius:13px}\n .mkAsk>div{padding:8px 10px;border-radius:12px}\n .mkAsk b{font-size:16px}\n .mkAsk small{font-size:13px}\n .markDesk .question,dialog.study .promptBox .markDesk>p{font-size:16px;line-height:2.05;padding:9px 11px;margin:0 8px}\n .mkAfter{padding:10px 9px 12px}\n .mkChoices,.mkControls,.mkBar{gap:7px}\n .markDesk button,dialog.study .markDesk button,.markDesk .mkChoices button,dialog.study .markDesk .mkChoices button{font-size:14px;padding:6px 8px}\n .mkReply,.mkStart{font-size:15px;padding:10px}\n .mkNotes>div{padding:8px;grid-template-columns:1fr;gap:6px;font-size:14px}\n .mkNotes b{justify-self:start}\n .mkWords{grid-template-columns:1fr;gap:8px}\n .mkWords button{font-size:15px!important}\n .mkStart{gap:10px}\n .mkStart .mkCat{width:42px}\n .mkBar{padding:7px 8px}\n .markDesk .mkBar button,dialog.study .markDesk .mkBar button{font-size:14px;padding:6px 8px}\n .markDesk .mkBar button[data-mark-close],dialog.study .markDesk .mkBar button[data-mark-close]{font-size:13px}\n .mkControls button{flex:1 0 auto}\n .mkControls button[data-mark-help]{flex:none}\n .markDesk small[data-mark-score]{font-size:12px}\n}\n@media(max-width:400px){\n .mkLine .miniTrack{font-size:12px;gap:5px}\n .mkLine .miniTrack .sprite{display:none}\n .markDesk .mkControls button,dialog.study .markDesk .mkControls button{font-size:13px;padding:5px 7px}\n .mkAsk b{font-size:15px}\n .mkBar>div{gap:2px}\n .mkAsk .mkCat{width:48px}\n .markDesk .mkBar button,dialog.study .markDesk .mkBar button{padding:5px 7px}\n .mkLaunch .mkCat{width:24px}\n}\n@media(max-width:351px){\n .mkLine .miniTrack{gap:4px}\n button.mkLaunch,dialog.study button.mkLaunch{padding:3px 6px 3px 4px;font-size:13px}\n .mkBar{padding:5px}\n .mkAsk{margin:10px 8px 12px}\n .markDesk .mkBar button,dialog.study .markDesk .mkBar button{font-size:13px;padding:5px 6px}\n .mkStart{display:block}\n .mkStart .mkCat{display:none}\n}\n\n\n/* 小刻的推导慢放 */\n.zkCat{position:relative;display:inline-block;isolation:isolate;overflow:hidden;vertical-align:middle;width:68px;aspect-ratio:1;flex:none;border-radius:15px;box-shadow:0 0 0 2px #432746,0 4px 0 #593650;background:#dfb7fb}\n.zkCat:before{content:\"\";position:absolute;inset:-1%;background:url(tick.webp) 0 0/200% 300% no-repeat}\n.zkFace1:before{background-position:100% 0}.zkFace2:before{background-position:0 50%}.zkFace3:before{background-position:100% 50%}.zkFace4:before{background-position:0 100%}.zkFace5:before{background-position:100% 100%}\n.zkAnchor{cursor:pointer;touch-action:manipulation;font-weight:700;background:#ffe59b;color:#4f284d;border-radius:4px;border-bottom:2px dashed #aa582b;box-decoration-break:clone;-webkit-box-decoration-break:clone}\n.zkAnchor.zkShort{display:inline-block;max-width:100%;overflow-wrap:anywhere;line-height:1.4}\n.zkAnchor:focus-visible,.zkAnchor:hover{outline:2px solid #ec884a;outline-offset:2px}\nbutton.zkInvite,dialog.study button.zkInvite{display:flex;align-items:center;justify-content:flex-start;text-align:left;gap:9px;width:100%;padding:6px 11px;border:1.5px solid #c993c9;border-radius:12px;background:#f4e5ff;color:#39274c;box-shadow:0 3px #c7a3c1;font-size:15px;line-height:1.5;cursor:pointer;margin:12px 0 7px;font-weight:650;overflow-wrap:anywhere}\n.zkInvite .zkCat{width:32px;border-radius:9px;box-shadow:0 0 0 1px #512b59}\n.zkInvite strong,.zkInvite i{display:block;font-style:normal;color:#7a3975}\n.zkInvite strong{font-size:inherit}\n.zkInvite i{font-size:24px;line-height:1;margin-left:auto}\n.explanation button.zkInvite,dialog.proofTable button.zkInvite{background:#49345c;color:#fff7fd;box-shadow:0 3px #251f39;border-color:#a27fbf}\n.explanation .zkInvite :is(strong,i),.proofTable .zkInvite :is(strong,i){color:#ffdd93}\ndialog.study button[data-zoom-album]{width:100%;justify-content:flex-start;gap:12px;padding:9px 13px;margin:10px 0;text-align:left;background:#46315d;color:#ffe7b2;border:2px solid #926ca5;box-shadow:0 3px #0e1b32;font-size:16px;flex-wrap:wrap}\n[data-zoom-album] .zkCat{width:43px;border-radius:10px;box-shadow:0 0 0 1px #ffd587}\n[data-zoom-album] [data-z-count]{margin-left:auto;font-size:14px}\ndialog.study.zkDesk{width:min(804px,96vw);max-height:95dvh;border:2px solid #c79bce;background:#2c2446;scrollbar-color:#9d78af #201834;overflow-anchor:none;color:#fef3f7;line-height:1.6;overflow-wrap:anywhere}\n.zkDesk .studyHeading{background:linear-gradient(120deg,#622e68,#413263);border-color:#a17fb2}\n.zkDesk .studyHeading h2{color:#ffe0a3;letter-spacing:.04em}\n.zkDesk .studyHeading button.shut{background:#463564;border-color:#997faf}\n.zkWrap{padding:13px 18px 18px}\n.zkWrap *, .zkWrap{box-sizing:border-box;min-width:0}\n.zkDesk [hidden]{display:none!important}\n.zkDesk [tabindex=\"-1\"]:focus{outline:none}\n.zkDesk .zkWrap button,.zkDesk .zkWrap :is(select,input){min-height:40px;border:1.5px solid #9178ad;background:#473459;color:#fff6e4;border-radius:9px;cursor:pointer;font-size:15px;line-height:1.42;padding:7px 12px;font-family:inherit}\n.zkDesk .zkWrap :is(button,input,select,summary):focus-visible{outline:3px solid #ff943e;outline-offset:2px}\n.zkWrap :is(p,h4){margin:0;font-size:inherit;color:inherit;line-height:inherit}\n.zkStatus,.zkTopic,.zkActions,.zkFound,.zkPages,.zkFilters{display:flex;align-items:center;gap:10px;justify-content:space-between}\n.zkStatus{color:#ebdafb;font-weight:650;font-size:14px}\n.zkStatus [data-z-total]{color:#ffdc9d}\n.zkDesk .zkWrap :is(.zkTopic,.zkStatus) button{min-height:34px;padding:5px 12px;font-size:14px}\n.zkTopic{margin:13px 0 4px;color:#ffd998;font-size:18px}\n.zkTopic button{flex:none}\n.zkDesk .zkWrap [data-z-pin][aria-pressed=true]{background:#ffde91;color:#522b3a;border-color:#f0c47b}\n.zkWrap [data-z-save]:not(:empty){padding-top:10px;color:#ffdc8c;font-size:14px}\n.zkWrap details.zkText{background:transparent;margin:0 0 9px;padding:0;color:#f7eafe}\n.zkText summary{font-size:14px;cursor:pointer;color:#d9cbf3;padding:5px 0;width:fit-content}\n.zkText>div{background:#241e39;padding:12px 15px;border-radius:10px;margin:4px 0 10px;line-height:1.8}\n.zkText b{color:#ffc779}\n.zkText p{white-space:pre-line}\n.zkText p+b{display:block;margin-top:10px}\n.zkText mark{background:#ffde95;color:#492139;border-radius:4px}\n.zkFilm{border:2px solid #ebbb8b;background:radial-gradient(circle,#e4b99360 1px,transparent 1.4px) 0 0/11px 11px,#fff1d5;color:#332438;border-radius:17px;padding:14px;box-shadow:0 4px #9d6056}\n.zkScene{display:flex;align-items:center;gap:20px;background:radial-gradient(circle,#fff6 1px,transparent 1.4px) 0 0/7px 7px,linear-gradient(135deg,#b481d4,#fec4ae 78%,#ffe7a4);border:2px solid #402a49;border-radius:14px;padding:15px;box-shadow:0 3px #8e5a63}\n.zkScene .zkCat{width:102px;border-radius:18px}\n.zkScene>div{position:relative;flex:1;background:#fffdf4;border:2px solid #492742;border-radius:17px;padding:10px 15px;box-shadow:0 3px #93557266}\n.zkScene>div:before{content:\"\";position:absolute;left:-9px;top:calc(50% - 7px);transform:rotate(-45deg);width:13px;height:13px;background:#fffdf4;border-top:2px solid #492742;border-left:2px solid #492742}\n.zkLine{box-decoration-break:clone;-webkit-box-decoration-break:clone;line-height:1.8;font-size:18px;color:#613143;font-weight:750;background:linear-gradient(transparent 62%,#ffe09a 62%);width:fit-content}\n.zkScene b{margin-top:3px;font-size:19px;line-height:1.45;display:block}\n.zkStep{position:relative;background:#fffdf7;border:1.5px solid #dcbc92;border-radius:12px;padding:12px 15px;box-shadow:0 2px #d6ad81;margin-top:14px}\n.zkStep h4{display:flex;align-items:center;gap:9px;line-height:1.5;font-size:16px;color:#694570}\n.zkStep h4 i,.zkChoices i{font-style:normal;display:grid;place-items:center;border-radius:8px;background:#744982;color:#ffedaa;font-weight:800;font-size:15px;min-width:25px;height:25px}\n.zkStep>p{margin:6px 0 0;font-weight:550;font-size:17px}\n.zkChoices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:stretch;gap:10px;margin-top:11px}\n.zkDesk .zkFilm button{background:#fff9ee;border-color:#c09a76;color:#5b3945;font-size:15px;box-shadow:0 2px #b78b6d}\n.zkDesk .zkChoices button{font-size:16px;padding:11px;gap:10px;text-align:left;justify-content:flex-start;background:#f4e7fb;color:#48284e;border-color:#c297d1;box-shadow:0 3px #a97aa9;line-height:1.5}\n.zkChoices i{background:#5d366d;color:#fcf2ff}\n.zkDesk .zkChoices button.zkStruck{opacity:1;background:#fff0e4;color:#8a3b36;border-color:#d49171;box-shadow:none;cursor:default}\n.zkChoices .zkStruck i{background:#97382b}\n.zkStruck span{text-decoration:line-through}\n.zkReply,.zkBlank,.zkCheck{display:flex;align-items:center;gap:14px;padding:12px 15px;border-radius:11px;margin-top:12px}\n.zkReply{background:#def7e9;color:#164339;border:1.5px solid #9fc6b5}\n.zkReply b{color:#0a6554}\n.zkReply .zkCat{width:63px}\n.zkMiss{background:#ffefe1;color:#6f3530;border-color:#d49777}\n.zkMiss b{color:#94361d}\n.zkRight{font-weight:700!important;color:#144e57}\n.zkActions{margin-top:13px;flex-wrap:wrap}\n.zkDesk .zkActions .zkNext{background:#694074;color:#fff9ea;border-color:#553354;box-shadow:0 3px #43203c;margin-left:auto}\n.zkDesk .zkFilm button[data-z-fold]{position:absolute;right:12px;top:8px;padding:5px 9px;font-size:14px;min-height:33px}\n.zkMethod h4{padding-right:98px;margin-bottom:10px}\n.zkBlank{background:#ffefc9;color:#64364a;padding:10px 14px}\n.zkBlank .zkCat{width:49px}\n.zkCheck{padding:0 1px;margin:9px 0 3px}\n.zkCheck .zkCat{order:1;width:56px;margin-left:auto}\n.zkFilters{margin:13px 0}\n.zkFilters select{flex:1}\n.zkDesk .zkWrap input{flex:1.6;cursor:text;background:#221d35}\n.zkDesk input::placeholder{color:#e5d5f7}\n.zkFound{margin:12px 0;color:#ffe4ae}\n.zkIndex{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}\n.zkDesk .zkIndex button{text-align:left;background:#fff1d5;color:#412946;border-color:#dbb793;justify-content:space-between;padding:11px 13px;line-height:1.6;box-shadow:0 2px #9c6b5e}\n.zkIndex small{display:block;color:#7e3f65;font-size:13px}\n.zkIndex i{font-style:normal;white-space:nowrap;flex:none;color:#782c4b}\n.zkPages{margin-top:16px}\n.zkEmpty{display:flex;align-items:center;gap:14px;padding:22px 10px}\n@media(hover:hover){\n .zkDesk .zkWrap button:enabled:hover,button.zkInvite:hover{filter:none;outline:2px solid #e09455;outline-offset:1px}\n}\n@media(prefers-reduced-motion:no-preference){\n .zkReply,.zkVerify{animation:zkRise .2s ease-out}\n @keyframes zkRise{from{opacity:.35;transform:translateY(5px)}to{opacity:1;transform:none}}\n .zkMiss .zkCat{animation:zkShake .27s ease}\n @keyframes zkShake{30%{transform:rotate(6deg)}70%{transform:rotate(-5deg)}}\n}\n@media(max-width:700px){\n .zkChoices,.zkIndex{grid-template-columns:1fr}\n .zkWrap{padding:10px}\n .zkFilm{padding:9px}\n .zkScene{padding:10px;gap:12px}\n .zkScene .zkCat{width:64px;border-radius:12px}\n .zkScene>div{padding:8px 11px;border-radius:12px}\n .zkScene b,.zkLine{font-size:16px}\n .zkStep{padding:10px 11px}\n .zkStep>p,.zkDesk .zkChoices button{font-size:16px}\n .zkDesk .zkChoices button{padding:9px}\n .zkTopic{margin-top:10px;font-size:16px}\n .zkReply,.zkBlank{gap:11px;padding:10px}\n .zkCheck{gap:10px}\n .zkReply .zkCat,.zkCheck .zkCat{width:46px;border-radius:9px}\n .zkReply,.zkStep,.zkCheck{font-size:15px}\n .zkDesk .zkFilm button:not([data-z-pick]){padding:6px 9px;font-size:14px}\n .zkActions{gap:8px}\n .zkFilters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}\n .zkFilters input{width:100%;grid-column:1/-1}\n .zkStatus{font-size:13px;gap:5px}\n .zkActions button{flex:auto}\n .zkInvite .zkCat{width:35px}\n}\n@media(max-width:450px){\n .zkStatus{font-size:12px}\n .zkDesk .zkWrap .zkStatus button{padding:4px 7px;font-size:13px}\n .zkInvite strong{font-size:13px}\n .zkScene .zkCat{width:49px}\n .zkScene b,.zkLine,.zkDesk .zkChoices button,.zkStep h4,.zkStep>p{font-size:15px}\n .zkMethod h4{padding-right:87px}\n .zkDesk .zkFilm button[data-z-fold]{font-size:13px;padding:5px 7px}\n button.zkInvite,dialog.study button.zkInvite{gap:9px;padding:8px 10px;font-size:14px}\n dialog.study button[data-zoom-album]{font-size:14px;gap:8px;padding:9px}\n .zkDesk .zkWrap .zkActions:has([data-z-next]){display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}\n .zkDesk .zkWrap .zkActions .zkNext{margin-left:0}\n}\n@media(max-width:360px){\n .zkDesk .studyHeading h2{font-size:16px}\n .zkScene{padding:8px}\n .zkScene .zkCat{width:42px}\n .zkScene>div{padding:7px}\n .zkCheck .zkCat{width:38px}\n .zkReply .zkCat{width:39px}\n .zkStep{padding:9px}\n .zkMethod h4{font-size:14px}\n .zkInvite .zkCat{width:30px}\n}\n\n\n/* Keep the reading and the definition together in each frame. */\n.zkFilm :is(.cpHint,.cpNote){--cp-accent:#09586a;--cp-paper:#e1f1f7;--cp-ink:#133f55}\n.zkFilm .cpHint .cpLine{display:block;text-wrap:pretty}\n.zkFilm .cpHint .cpLine+.cpLine{margin-top:.28em}\n.zkFilm .cpNote{font-size:14px;line-height:1.6;padding:7px 9px;text-align:left}\n.zkFilm .zkReply>div,.zkFilm .zkCheck>div,.zkFilm .zkScene>div{min-width:0}\n.zkFilm .zkReply>div,.zkFilm .zkCheck>div{flex:1}\n.zkFilm .zkReply p{margin-top:4px}\n.zkFilm .zkCheck p{margin:0}\n.zkDesk .zkWrap .zkFilm .cpHint .cpLine [data-cp-term]{font:inherit;padding:0;min-height:0;box-shadow:none}\n@media(max-width:500px){\n .zkFilm .zkReply{position:relative;display:block}\n .zkFilm .zkReply .zkCat{position:absolute;top:9px;left:10px;width:36px;border-radius:8px}\n .zkFilm .zkReply b{display:flex;align-items:center;padding-left:45px;min-height:36px;font-size:14px}\n .zkFilm .zkReply p{margin-top:8px}\n .zkFilm .zkCheck{align-items:flex-start}\n}\n\n/* Give just enough help to start. The more technical hint is optional. */\n.cpStart,.cpOriginal{display:block;font-size:15px;font-weight:500;line-height:1.72;text-wrap:pretty;overflow-wrap:anywhere}\n.cpOriginal[hidden]{display:none!important}\n#modal .cpTradeHint .cpStart{font-size:17px;line-height:1.65;font-weight:650;color:#fff3d0}\n#modal .cpTradeHint .cpOriginal{color:#e0edff;margin-top:10px}\n#modal .cpTradeHint .cpNext{margin-top:12px;min-height:40px}\n\n.cpOriginal{margin:5px 0 2px;padding:4px 0 4px 11px;border-left:2px solid currentColor}\n.sidebar .cpStart,.sidebar .cpOriginal{color:#f1f6ff}\nbody button.cpNext,body .clueScene button.cpNext,body dialog.study button.cpNext{\n display:block;width:fit-content;min-height:34px;height:auto;margin:6px 0 0;padding:4px 10px;\n border:1px solid currentColor;border-radius:8px;color:#94f3de;background:transparent;\n box-shadow:none;cursor:pointer;font-size:14px;font-weight:650;line-height:1.55\n}\nbody dialog.study .reading button.cpNext{color:#075d6e}\nbody button.cpNext::after{content:' ＋'}\nbody button.cpNext[aria-expanded=true]::after{content:' −'}\nbody button.cpNext:is(:hover,:focus-visible){text-decoration:underline;text-underline-offset:3px}\nbody button.cpNext:focus-visible{outline:2px solid currentColor;outline-offset:2px}\n/* Keep the main reasoning and answer together. The original solution is one tap away. */\n.study .reading .cpReadTools{display:flex;align-items:flex-start;flex-wrap:wrap;gap:0 20px;margin-top:5px}\n.study .reading .cpReadTools>details{flex:0 1 auto;min-width:0;max-width:100%;margin:0;padding:0;background:transparent;border:0;color:#273550;overflow-wrap:anywhere}\n.study .reading .cpReadTools>details[open]{flex:1 0 100%;padding-bottom:6px}\n.study .reading .cpReadTools summary{font-size:15px;font-weight:700;width:fit-content;color:#145773;padding:7px 0;cursor:pointer;line-height:1.6}\n.study .reading .cpReadTools summary:focus-visible{outline:2px solid currentColor;outline-offset:2px;border-radius:4px}\n.study .reading .cpReadTools summary:hover{text-decoration:underline;text-underline-offset:3px}\n.study .reading .cpReadTools p{margin:3px 0 10px}\n.study .reading .cpReadTools .cpStudyProof[open]{border-bottom:1px dashed #d6bc88}\n.study .reading>.answerKey{margin:9px 0 0;padding:7px 0 0;border-top:1px dashed #d6bc88;line-height:1.6}\n@media (max-width:420px){\n .study .reading .cpReadTools{column-gap:15px}\n .study .reading .cpReadTools summary{min-height:39px}\n}\n/* Keep the short reading visually distinct from the full worked solution. */\n.cpBrief{font-size:16px;line-height:1.72;font-weight:550;overflow-wrap:anywhere}\n.cpLine{display:block;text-wrap:pretty}\n#response .lnShort,.study .reading .lnPlain,#modal .cpBrief:not(.cpClue),#result .cpBrief{font-weight:500}\n:is(#response .lnShort,.study .reading .lnPlain,#modal .cpBrief:not(.cpClue),#result .cpBrief) .cpLine:last-child{font-weight:700}\n:is(#response .lnShort,.study .reading .lnPlain,#modal .cpBrief:not(.cpClue),#result .cpBrief) .cpLine+.cpLine{margin-top:.35em}\n.cpBrief.cpClue{font-size:inherit;line-height:1.65;margin:0}\ndialog.study .cpBrief.cpSpeech{line-height:1.65;margin:0;font-size:16px;font-weight:500}\n.cpSpeech .cpLine:first-child{font-weight:700;color:#134e4d}\n.classBubble,.classHint>div,.mentorLine>div{min-width:0;overflow-wrap:anywhere}\n.mentorLine>div{flex:1}\n.teachHead{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:5px}\ndialog.study .teachHead b{margin:0;font-size:14px;color:#156854}\ndialog.study .teachHead button{display:inline-flex;min-height:32px;padding:3px 9px;font-size:14px;color:#0c5857;background:#e2f6ed;border:1px solid #72b9a8;border-radius:8px;box-shadow:none}\ndialog.study .teachHead button:focus-visible{outline:2px solid #146157;outline-offset:2px}\n@media(max-width:570px){\n dialog.study .classReply,dialog.study .mentorLine.reply{position:relative;display:block;padding:9px}\n dialog.study .mentorLine.reply[hidden]{display:none}\n dialog.study .classReply>div{padding:7px 11px 11px}\n dialog.study .classReply>div:before{display:none}\n dialog.study .classReply .inkTile,dialog.study .mentorLine.reply .pupil{position:absolute;top:14px;left:20px;width:39px;border-radius:10px;transform:rotate(-4deg);box-shadow:0 0 0 2px #28775f,0 3px #153c482b}\n dialog.study .mentorLine.reply .pupil{top:10px;left:12px}\n dialog.study .teachHead{min-height:42px;padding-left:46px;margin-bottom:8px}\n dialog.study .cpBrief.cpSpeech{font-size:15px}\n dialog.study .teachHead button{padding:2px 7px;min-height:34px;font-size:13px}\n dialog.study .mentorLine.reply .cpSpeech{padding:0 2px}\n}\n@media(max-width:360px){\n dialog.study .teachHead{padding-left:42px}\n dialog.study .teachHead b{font-size:13px}\n}\n.cpHint .cpLine{display:inline}\n:is(.inkBalloon,.inkChalk,.lnNote,.lnReply,.lnEnd details) .cpNote{display:block;text-align:left}\n:is(.inkBalloon,.inkChalk,.lnNote,.lnReply,.lnEnd details) .cpNote[hidden]{display:none}\n.inkBalloon .cpHint+.cpNote{padding:6px 8px;font-size:14px;letter-spacing:0}\n.inkBalloon .cpHint .cpCalc{vertical-align:baseline}\n.lnNote>div,.lnReply>div,.inkChalk>div{min-width:0}\n.inkChalk .cpHint+.cpNote,.lnNote .cpHint+.cpNote{--cp-paper:#0b3941}\nbody dialog.study :is(.lnNote,.lnReply,.lnEnd details,.inkBalloon,.inkChalk) .cpHint .cpLine button[data-cp-term]{\n display:inline;width:auto;min-height:0;height:auto;min-width:0;padding:0;margin:0;border:none;\n color:var(--cp-accent);font:inherit;line-height:inherit;white-space:normal;box-shadow:none;transform:none\n}\n.cpHint+.cpNote{font-weight:500;font-size:14px;line-height:1.65;margin:7px 0 2px}\n.cpClue .cpLine+.cpLine{margin-top:.1em}\n.clueBalloon .cpNote,.duOops .cpNote,.trailClue .cpNote{padding:6px 9px;font-size:14px;line-height:1.6}\n.duOops .cpBrief.cpClue{margin-top:4px;color:#542720}\n.cpLine+.cpLine{margin-top:.23em}\n.cpCalc{display:inline-block;vertical-align:baseline;line-height:inherit;max-width:100%;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}\n.cpEnd{display:inline-block;vertical-align:baseline;max-width:100%;overflow-wrap:anywhere;text-wrap:balance}\n.cpEnd>.cpCalc{display:inline}\n.cpBrief,.cpHint,.cpNote,.cpMore{--cp-accent:#92f1dd;--cp-paper:#183c54;--cp-ink:#e4fbfa}\n:is(.reading,.clueBalloon,.newsVerdict,.duOops,.inkBalloon,.lnReply,.lnEnd details,.classBubble,.classReply,.mentorLine) :is(.cpBrief,.cpHint,.cpNote,.cpMore){--cp-accent:#075d6e;--cp-paper:#daf2ef;--cp-ink:#103f50}\nbody :is(.cpBrief,.cpHint) .cpLine button[data-cp-term],\nbody dialog.study :is(.cpBrief,.cpHint) .cpLine button[data-cp-term]{\n display:inline;min-width:0;min-height:0;width:auto;height:auto;box-shadow:none;transform:none;\n border:none;border-radius:2px;padding:0;margin:0;white-space:normal;font:inherit;letter-spacing:inherit;\n color:var(--cp-accent);background:none;vertical-align:baseline;text-decoration:underline dotted;\n text-underline-offset:4px;text-decoration-thickness:1.5px;cursor:help\n}\nbody :is(.cpBrief,.cpHint) .cpLine button[data-cp-term]:is(:focus-visible,:hover,[aria-expanded=true]){\n background:var(--cp-paper);color:var(--cp-ink);filter:none;text-decoration:underline solid;text-underline-offset:3px\n}\nbody :is(.cpBrief,.cpHint) .cpLine button[data-cp-term]:focus-visible{outline:2px solid var(--cp-accent);outline-offset:3px}\n.cpNote{display:block;background:var(--cp-paper);color:var(--cp-ink);border-left:3px solid var(--cp-accent);padding:8px 12px;margin:9px 0 5px;border-radius:6px;font-size:15px;line-height:1.65;font-weight:500;overflow-wrap:anywhere}\n.cpNote[hidden]{display:none!important}\n#result .cpBrief,#modal .cpBrief{color:#fff1cc}\n#modal .entry .cpBrief{margin:10px 0 0}\n#modal .cpMore,#result .cpMore,.newsVerdict .cpMore{padding:0;margin:7px 0 0;border:none;background:none;line-height:1.65}\n#modal .cpMore summary,#result .cpMore summary,.newsVerdict .cpMore summary{color:var(--cp-accent);padding:4px 0;font-size:15px;width:fit-content;font-weight:700}\n#modal .cpMore p,#result .cpMore p,.newsVerdict .cpMore p{margin:5px 0 8px;white-space:pre-line;overflow-wrap:anywhere}\n#result .cpMore p{color:#e1eeff}\n.newsVerdict>div{min-width:0}\n@media(max-width:420px){.cpNote{font-size:14px;padding:7px 10px}.cpLine+.cpLine{margin-top:.3em}}\n\n\n/* Number the reasoning only inside an expanded proof. Numbers are decoration,\n   so a copied equation and the original linked passage keep their text. */\n.cpReady .cpProofBody{--step-color:#9aebdb;--step-ink:#123349;--step-track:#467578;overflow-wrap:anywhere}\n:is(.reading,.newsVerdict,.lnEnd) .cpReady .cpProofBody{--step-color:#176961;--step-ink:#fffbea;--step-track:#9fc7bb}\n.cpProofStep{position:relative;display:block;padding:0 0 .64em 1.95em;line-height:1.78;white-space:normal;text-wrap:pretty}\n.cpProofStep.cpLast{padding-bottom:.1em}\n.cpProofStep::before{\n content:attr(data-step);position:absolute;top:.1em;left:0;width:1.6em;height:1.68em;line-height:1.85em;\n background:var(--step-color);color:var(--step-ink);font-size:.88em;font-weight:800;text-align:center;\n clip-path:polygon(2% 7%,30% 21%,50% 18%,70% 21%,98% 7%,98% 51%,100% 63%,95% 80%,80% 92%,55% 97%,45% 97%,20% 92%,5% 80%,0 63%,2% 51%)\n}\n.cpProofStep:not(.cpLast)::after{content:'';position:absolute;top:1.9em;bottom:.08em;left:.68em;border-left:2px dotted var(--step-track)}\n.cpProofStep .cpCalc{font-weight:600}\n.cpProofStep>.cpHint+.cpNote{margin-bottom:0}\ndialog.study .cpStudyProof.cpReady .cpProofBody{margin:0}\ndialog.study .cpStudyProof.cpReady .cpProofBody:first-of-type{margin-top:7px}\n@media(max-width:360px){\n .cpProofStep{padding-left:1.78em}\n .cpProofStep>.cpHint+.cpNote{padding:7px}\n}\n\n/* Optional manipulatives in the question. No extra lesson gate or score. */\n.gameBoard{position:relative;min-width:0;isolation:isolate;background:#122641;border-radius:12px;color:#f6f8ff;line-height:1.5;font-size:16px;overflow-wrap:anywhere;container-type:inline-size}\n.gameBoard button{min-height:40px;padding:6px 10px;border-radius:9px;background:#27476c;border:1px solid #4976a1;box-shadow:none;font-size:15px;gap:5px;min-width:0;max-width:100%;line-height:1.35}\n.gameBoard button:focus-visible{outline:2px solid var(--gold);outline-offset:1px}\n.gameBoard button.gameGo{color:#392506;background:#ffd16f;border-color:#ffe4aa;box-shadow:inset 0 -3px #efa448}\n.gameBoard button.gameQuiet{color:#a1f0e0;background:none;border-color:transparent}\n.gameBoard button:disabled{cursor:default}\n.gameBoard button:active:not(:disabled){filter:brightness(1.14)}\n.gameBoard .gameActions{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:center}\n.gameBoard .gameStatus{color:#fff4d5;text-align:center;font-size:15px;line-height:1.55}\n.gameBoard .gameCat{display:block;width:42px;max-width:100%;height:auto}\n.gameBoard [hidden]{display:none!important}\n@media(prefers-reduced-motion:reduce){.gameBoard *,.gameBoard *::before,.gameBoard *::after{transition:none!important;animation:none!important}}\n\n.gameBoard button[data-after-play],.gameBoard .gameActions button.gameQuiet:disabled{display:none}\n.gameBoard .gameActions:not(:has(> :not([data-after-play],[hidden],button.gameQuiet:disabled))){display:none}\n.gameBoard .hgFoot button.gameQuiet:disabled{visibility:hidden}\n.gameBoard .hgFoot .gameStatus{grid-column:2}\n.gameBoard .hgFoot:has(button[data-after-play]) .gameStatus{grid-column:1/-1;grid-row:1}\n.gameBoard .hgFoot:has(button[data-after-play]) button:disabled{display:none}\n\n#practiceHub .practiceLinks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:15px 0 18px}\n#practiceHub .practiceLinks button{display:flex;align-items:center;justify-content:center;gap:10px;min-width:0;width:100%;min-height:68px;margin:0;padding:8px;border-radius:11px;border:2px solid #537398;box-shadow:0 3px #061429,inset 0 2px #98e9ff24;background:#183557;color:#ffefbf;font-size:16px;font-weight:bold}\n#practiceHub .practiceLinks button:hover,#practiceHub .practiceLinks button:focus-visible{background:#254769;border-color:#91e3ea}\n.practiceLinks .gameCat{width:46px;flex:none}\n[aria-busy=true]{cursor:progress;animation:catWaiting 1s ease-in-out .15s infinite alternate}\n@keyframes catWaiting{to{opacity:.55}}\n[data-retry]:after{content:attr(data-retry);color:#ffce90;font-size:14px;margin-left:4px}\n@media(prefers-reduced-motion:reduce){[aria-busy=true]{animation:none;opacity:.7}}\n@media(max-width:760px){\n #practiceHub .practiceLinks{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}\n #practiceHub .practiceLinks button{font-size:15px;gap:6px}\n .practiceLinks .gameCat{width:36px}\n}\n@media(max-width:370px){\n #practiceHub .practiceLinks button{padding:5px;font-size:14px}\n .practiceLinks .gameCat{width:29px}\n}\n";document.head.append(s)})()
;
// Hand-drawn sprite sheets. A dot is clear. Each other cell is one game pixel.
(function (root) {
  'use strict';
  const ink = '#09182e';
  const base = {
    k: ink, w: '#fffff4', c: '#fff0c1', y: '#ffce32', a: '#ff9924',
    o: '#e96419', r: '#b93231', p: '#ff837a', f: '#ffbe9b',
    t: '#62e9ec', s: '#268abc', b: '#214a83', i: '#bedef4',
    h: '#783335', m: '#ad5028', l: '#e48a39'
  };
  const icons = Object.create(null);

  // Trace horizontal runs once. The four-neighbour silhouette adds a dark outline.
  function draw(name, art, colors = {}, width = 0, height = 0) {
    const rows = art.trim().split(/\s+/);
    const palette = { ...base, ...colors };
    const w = width || Math.max(...rows.map(row => row.length)) + 2;
    const h = height || rows.length + 2;
    const pixels = Array.from({length:h}, () => Array(w).fill('.'));
    rows.forEach((row, y) => [...row].forEach((c, x) => {
      if (c === '.') return;
      for (const [dx, dy] of [[0,1],[1,0],[0,-1],[-1,0]]) {
        if (pixels[y+1+dy][x+1+dx] === '.') pixels[y+1+dy][x+1+dx] = 'k';
      }
      pixels[y+1][x+1] = c;
    }));
    const paths = {};
    pixels.forEach((row, y) => {
      for (let x = 0; x < w;) {
        const start = x, c = row[x++];
        while (x < w && row[x] === c) ++x;
        if (c === '.') continue;
        const n = x - start;
        paths[c] = (paths[c] || '') + 'M' + start + ' ' + y + 'h' + n + 'v1h-' + n + 'z';
      }
    });
    const svg = Object.keys(paths).map(c =>
      '<path fill="' + palette[c] + '" d="' + paths[c] + '"/>').join('');
    icons[name] = '<svg class="sprite sprite-' + name + '" viewBox="0 0 ' + w + ' ' + h +
      '" aria-hidden="true" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">' +
      svg + '</svg>';
  }

  draw('fish0', `
    ..............................
    ..............................
    ................ttss..........
    ..............ttsss...........
    ...........sstssbbb.........tt
    .......tttttttttssss......ttss
    .....ttwwwwwtttttttsss...ttss.
    ...ttwwtttttstttstttttssttss..
    ..wwkkiwttstttstttssttttssb...
    .wwkwkkwwttttttttttttttttsb...
    wwwkkkkwwtwwwwwttttwwwwwwst...
    ikwwkkwwstwwstttsswwwwiittts..
    .wkkwwwwswwwissttssiiiissstts.
    ..iwwppwwwwwwibbbbiisss...ssts
    ....iiwwwwwwwwiiisss........ss
    .......iiiiiiiiib.ss..........
    ..........ssb......b..........
    ...........b..................
  `, { t:'#55dce7', s:'#138abd', i:'#b3eff7' }, 32, 22);

  draw('fish1', `
    ............a..a..o...........
    ..........aay.aaooa.o.........
    ........ayoyaayoaaaoo.........
    .......oyaaaaaooooooor........
    ......opppppppppppprr....aayy.
    ....ppffwwfffffpppppoo..aaaaa.
    ...pffppppppfpppfppppo.aooaa..
    ..fpcwccfpfppppfpfpppaooaaa...
    .fpcwkkcpppppfppppppppaooa....
    .pckwkkcppoppppppppppppaoo....
    ppckkkkcppofffffppppppooaaa...
    kkcckkccppofyaaaofppppoaaoaa..
    .wkkccffwoofaayaooffpo.ooooaa.
    .fccccwwwccfoooooccco...roooa.
    ..cwwpppwwwwwoocccoo......rooo
    ...fwwwwwwwwwwccooaoo.........
    .....ffccccccffo..roo.........
    .......aaoooo.................
    ........roo...................
  `, { p:'#ff8480', f:'#ffc8af', o:'#e64a30', a:'#ff7130' }, 32, 22);

  draw('fish2', `
    ...c..........................
    ...w...........ccyya.....c....
    .cwwwc.......cyyya.......w....
    ...w.......cyyyyya.....cwwwc..
    ...c......cyaaaao........w....
    .......cycwwcccyyya......c....
    .....cywcccwyycyyyyaa.....ccyy
    ....cwycyyyyycyycyyya...cyyya.
    ...cyyyyyycyyycyyycyyacyyaao..
    ..cywwcyyyyyyyyycyyyyaayaa....
    .cywkkkcyoaycyyyyyyyaayyyo....
    ccckwkkcyoycccyyyyyyaayyyyo...
    ycckkkkcyoyyaacyyycyaooyyyya..
    .kcckkcwyocyaaaacccao..oayyya.
    .wkkcccwwcccoooacyaao....oyyya
    ..cwcffwwwwwwcooaa.aya.....oya
    ....ycccccccyaaoo...oa.......o
    ......aayyyyao........w.......
    ....ayyyya...........cwc......
    ...cyya...............w.......
  `, { y:'#ffda28', c:'#fff79e', a:'#ff9910', o:'#df5410' }, 32, 22);

  draw('cat', `
    ..yy..............yy..
    .ycay............yacy.
    .yfoay..........yaofy.
    .yppoayyaoaaoayyaoppy.
    .ypppaaaaoaaoaaaapppy.
    .yppayyoaoaaoaoyyappy.
    .yaayyyyaoaaoayyyyaay.
    .ayyyyyyayyyayyyyyyaa.
    ooooyyyyyyyyyyyyyyoooo
    ayyyykkyyyyyyyykkyyyya
    wyyykwkkyyyyyykwkkyyyw
    ooaykkkkwwwwwwkkkkyaoo
    wyyykkkkwwhhwwkkkkyyyw
    wwpppwwwwwkkwwwwwpppww
    .wwwwwwwkkwwkkwwwwwww.
    ..cwwwwwwkrrkwwwwwwc..
    ...ccwwwwkppkwwwwcc...
    .....ccwwwkkwwwcc.....
    .......cccccccc.......
  `, { y:'#ffa72a', a:'#fa811b', o:'#c95218', h:'#d95136' });

  draw('coin', `
    ....cccccc....
    ..ccyyyyyyca..
    .cwyyaaaayyca.
    .cyyaoyyyayya.
    cyyaoyccyyayya
    cycoyyccyyayaa
    cyyoyyccyyayaa
    cyyoyyccyyayao
    cyyoyyccyyayao
    ayyaoyyyyyayao
    .ayyaaaooayyao
    .aayyyyyyyyao.
    ..oaaayyyyao..
    ....oooooo....
  `);

  draw('star', `
    ......cc......
    ......cy......
    .....cwyy.....
    .....cyyy.....
    ....cyyyya....
    ccccwyyyyyyyya
    .cyyyyyyyyyya.
    ..cyyyyyyyaa..
    ...yyyyyyya...
    ...yyyyyyya...
    ..cyyyyyyyaa..
    ..cyyyaayyaa..
    ..yyaa..aayo..
    ..aa......ao..
  `);

  draw('bulb', `
    ......y.......
    .y....a.....y.
    ..a.......a...
    .....cccy.....
    ...ccyyyyya...
    ..cwwyyyyyya..
    ..cwycyycyya..
    y.cyyaaaayya.y
    ..cyyyayyyya..
    ...ayyaaaya...
    ....ayaaaa....
    ....kkiiik....
    ....wiisss....
    ....bbbiib....
    .....sssb.....
  `);

  draw('boat', `
    ..........b.............
    ..........bppp..........
    ..........brooo.........
    ..........b.............
    ..........b..bb.........
    .......wwwwwiii.........
    ......rrrrrrrrrr........
    .......wiwttbitw........
    ......wtiwttbittw.......
    ..w...wwwwwiwwwww...w...
    .wwwwwwwwwwwwwwwwwwwwwii
    .wwwbwwwpppwwbwwwwwwwii.
    ..siwwwpwwypwwwwwwwwis..
    ...sssspwwypsssssssss...
    ....bbbbaaabbbbbbbbb....
    .tt..wwwww...iiii...ttt.
    wwtttttttwwwtttttwwttsss
  `);

  draw('chest', `
    ...ccyaaaaaayccaa...
    .ccyywlllylllyyyyya.
    .cyaolommmmmolyaayo.
    cyyaolllllllloyaaayo
    cyyaommmmmmmmoyaaayo
    cyaaoommmmmmmoaaaayo
    cyyyyyyycccyyyyyyyya
    oaooooockkkyooooooao
    cyammmmykkkammmmmyya
    cyaalllyakallllllaya
    cyaommmmaaaammmmmaya
    cyaolllllllllllllaya
    aaoohhmmmhmmmmhhhooa
    oaaaaaayyyyaaaaaaaoo
    .oo..............oo.
  `);

  root.sprite = name => icons[name] || '';
})(globalThis);

;
// Hands-on activities have their own short-lived state, independent of quiz answers.
(()=>{
'use strict';
const games=new Map();
const loaded=new Set();
let dispose=null,generation=0;
function register(id,name,play){
 if(games.has(id))throw Error('Game already registered: '+id);
 games.set(id,{name,play});
}
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
const coats=[
 ['#f39943','#c6622d','#fff2c4','#4bc4af'],
 ['#eee8db','#9da8c5','#fffaf0','#fa6c69'],
 ['#555372','#33324f','#fff4e4','#fabb45'],
 ['#d49162','#784738','#fff1c7','#90aff9'],
 ['#b7bac7','#68769d','#fafaff','#f78baa'],
 ['#f2c37c','#fff1c2','#ffefd2','#cf81fa']
];
// Tiny original sailors, drawn on a shared 32 × 32 grid.
function cat(i=0){
 const n=Math.abs(i)%coats.length,[fur,shade,cream,scarf]=coats[n],ink='#161b39';
 return `<svg class="gameCat" viewBox="0 0 32 32" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">
 <ellipse cx="16" cy="29" rx="13" ry="2.5" fill="#0a173a" opacity=".45"/>
 <path d="M22 27H27Q31 27 29 21L28 19" fill="none" stroke="${ink}" stroke-width="6"/><path d="M22 27H27Q31 27 29 21L28 19" fill="none" stroke="${fur}" stroke-width="3"/>
 <path fill="${fur}" stroke="${ink}" stroke-width="1.6" d="M10 17H21L24 26V29H7V25Z"/><path d="M12 22H19V28H12Z" fill="${cream}"/>
 <path fill="${cream}" stroke="${ink}" d="M8 26h6v3H8zM17 26h6v3h-6z"/>
 <path fill="${scarf}" stroke="${ink}" d="M7 18h16v4h-4l-4 3-4-3H7z"/>
 <path d="M5 11V3H8L12 6H19L23 3H26V11L28 14V18L25 21H6L3 18V14Z" fill="${fur}" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>
 <path d="M7 6V10L10 8ZM24 6L21 8L24 10Z" fill="#ff9592"/>
 <path d="${n===1?'M5 11V4H7L12 7L15 7V10L11 13H6Z':n===3?'M6 12H12L15 15L18 12H25V17L19 19H12L6 17Z':'M11 7H13V10H11ZM15 7H17V11H15ZM19 7H21V10H19ZM4 14H7V16H4ZM24 14H27V16H24Z'}" fill="${shade}"/>
 <path d="M9 20V17H12V15H19V17H22V20Z" fill="${cream}"/>
 <g class="catEyes" fill="${n===2?'#fff4a1':ink}"><path d="M9 12H12V16H9ZM19 12H22V16H19Z"/><path fill="#fff" d="M9 12h1v1H9zM19 12h1v1h-1z"/></g>
 <path d="M6 16h3v2H6zM22 16h3v2h-3z" fill="#ff938e"/>
 <path fill="${ink}" d="M14 15h3v1h-1v1h-1v-1h-1zM13 17h2v1h-2zM16 17h2v1h-2z"/></svg>`;
}
function clear(){
 generation++;
 const last=dispose;
 dispose=null;
 last?.();
}
function mount(before,q){
 clear();
 const assets=window.CatAssets,key=assets?.games?.[q.key];
 if(!key||loaded.has(key))return show(before,q);
 const ticket=generation;
 const current=()=>ticket===generation&&before.isConnected;
 // If the player is already interacting, add the late board below the
 // answers. Inserting above a pressed choice can swallow the pointer-up.
 const host=before.parentElement;
 let answering=false;
 const touched=()=>{answering=true};
 const settle=()=>{
  before.removeAttribute('data-game-pending');
  host.removeEventListener('pointerdown',touched,true);
  host.removeEventListener('focusin',touched,true);
 };
 before.setAttribute('data-game-pending','');
 host.addEventListener('pointerdown',touched,true);
 host.addEventListener('focusin',touched,true);
 dispose=settle;
 // The page can switch questions (and reuse the same options node) mid-download.
 // Wait for the stylesheet too, even if the controller registered before a failed CSS request.
 Promise.resolve().then(()=>current()&&assets.load(key)).then(()=>{
  if(!current())return;
  if(!games.has(q.key))throw Error('Missing game: '+q.key);
  loaded.add(key);
  settle();
  show(before,q,answering);
 }).catch(()=>{
  if(!current())return;
  settle();
  const retry=document.createElement('button');
  retry.type='button';
  retry.textContent='重试小游戏';
  retry.onclick=()=>{if(current())mount(before,q)};
  if(answering)host.append(retry);else before.before(retry);
  dispose=()=>retry.remove();
 });
}
function show(before,q,afterAnswers=false){
 const game=games.get(q.key);
 if(!game)return;
 const root=document.createElement('section');
 root.className='gameBoard';root.dataset.game=q.key;
 root.setAttribute('aria-label',game.name);
 if(afterAnswers)before.parentElement.append(root);else before.before(root);
 // Hide only housekeeping buttons that cannot change the initial position.
 // Shuffle, change example and other controls with a distinct effect stay visible.
 function deferIdleControls(){
  for(const el of root.querySelectorAll('button.gameQuiet')){
   if(/^(重来|复位)$/.test(el.textContent.trim()))el.setAttribute('data-after-play','');
  }
 }
 let explored=false;
 function explore(){
  for(const el of root.querySelectorAll('[data-after-play]'))el.removeAttribute('data-after-play');
  if(explored||!root.isConnected)return;
  explored=true;
  window.CatMedals?.event('explore',q.key);
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button:enabled');
  if(!b)return;
  explore();
  if(b.matches('.gameQuiet')&&/^(重来|复位)$/.test(b.textContent.trim()))queueMicrotask(deferIdleControls);
 },true);
 root.addEventListener('change',explore);
 root.addEventListener('input',explore);
 try{
  const cleanup=game.play(root,q,{cat,escape,motion,explore});
  dispose=()=>{root.remove();if(typeof cleanup==='function')cleanup()};
  deferIdleControls();
 }catch(err){
  root.remove();
  console.error('Cannot start '+q.key,err);
 }
}
function has(id){return games.has(id)||!!window.CatAssets?.games?.[id]}
function keys(){return [...new Set([...Object.keys(window.CatAssets?.games||{}),...games.keys()])]}
window.CatGames={register,mount,clear,has,keys,cat,parts:Object.create(null)};
})();

;
/* Optional teaching tools. Ink and reading never award progress. */
(() => {
'use strict';
const html = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const glyph = name => window.sprite?.(name) || '';
const icons = {
 pen:'M3 21l5-1L21 7l-4-4L4 16z M14 6l4 4 M4 16l4 4',
 erase:'M3 14l11-11 7 7-11 11H9z M7 10l7 7 M10 21h11',
 undo:'M9 5L3 11l6 6M3 11h11q7 0 7 8',
 redo:'M15 5l6 6-6 6m6-6H10q-7 0-7 8',
 line:'M3 19l2 2L21 5l-2-2z', close:'M5 5l14 14M5 19L19 5',
 book:'M12 6Q6 3 2 5v14q4-2 10 1 6-3 10-1V5q-4-2-10 1v14M6 9l2 1m8 0l2-1',
 clean:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',
 image:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5'
};
const svg=k=>'<svg class="toolIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
const portrait = (n,label='') => '<span class="mate mate'+n+'" '+(label?'role="img" aria-label="'+html(label)+'"':'aria-hidden="true"')+'></span>';
function pop(title,kind,body){
 const d=document.createElement('dialog');
 d.className='study '+kind;
 const hid='studyTitle'+(++dialogNumber);
 d.setAttribute('aria-labelledby',hid);
 d.innerHTML='<div class="studyHeading">'+glyph('cat')+'<h2 id="'+hid+'">'+html(title)+'</h2><button autofocus class="shut" aria-label="关闭">'+svg('close')+'</button></div>'+body;
 document.body.append(d);
 d.querySelector('.shut').onclick=()=>d.close();
 d.addEventListener('close',()=>{if(!d.open)d.remove()});
 // Keep tool clicks separate from the game and the trading lab.
 d.addEventListener('click',event=>event.stopPropagation());
 d.showModal();
 return d;
}
let dialogNumber=0;
const promptBox=(q,open=false)=>'<details class="promptBox" '+(open?'open':'')+'><summary>原题</summary><p>'+html(q.q)+'</p></details>';

// Per-question vector strokes, separate from the much smaller game save.
// A failed write leaves a recoverable copy in the current tab.
const cache=new Map();
let connection;
function db(){
 if(!connection)connection=new Promise((resolve,reject)=>{
  const req=indexedDB.open('quant-cat.sketchbook',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('ink');
  req.onerror=req.onblocked=()=>reject(new Error('storage unavailable'));
  req.onsuccess=()=>resolve(req.result);
 });
 return connection;
}
function transaction(conn,mode,key,val){
 return new Promise((resolve,reject)=>{
  const tx=conn.transaction('ink',mode),store=tx.objectStore('ink');
  const op=mode==='readonly'?store.get(key):val.strokes.length?store.put(val,key):store.delete(key);
  tx.oncomplete=()=>resolve(op.result);
  tx.onerror=tx.onabort=()=>reject(tx.error);
 });
}
const prefix='quant-cat.sketch.v1.';
// Reject broken canvas dimensions and skip malformed strokes individually.
function validInk(data){
 if(!data||!Array.isArray(data.strokes))return null;
 const ratio=Number.isFinite(data.ratio)&&data.ratio>=.5&&data.ratio<=3?data.ratio:1.82;
 const strokes=data.strokes.filter(s=>s&&['pen','line','erase'].includes(s.tool)&&
  typeof s.color==='string'&&/^#[0-9a-f]{6}$/i.test(s.color)&&
  Number.isFinite(s.width)&&s.width>0&&s.width<=1600&&Array.isArray(s.pts)&&
  s.pts.length>=2&&s.pts.length%2===0&&s.pts.every(v=>Number.isFinite(v)&&Math.abs(v)<1e6));
 return data.strokes.length&&!strokes.length?null:{ratio,strokes};
}
async function readInk(key){
 if(cache.has(key))return validInk(cache.get(key));
 let local;
 try {local=validInk(JSON.parse(localStorage.getItem(prefix+key)));}catch{}
 try{
  const saved=await transaction(await db(),'readonly',key);
  return local||validInk(saved);
 }catch{return local||null}
}
async function writeInk(key,data){
 cache.set(key,data);
 try{
  await transaction(await db(),'readwrite',key,data);
  try{localStorage.removeItem(prefix+key)}catch{}
 }catch{
  try{
   // Keep a cleared page empty even if an older IndexedDB copy comes back.
   localStorage.setItem(prefix+key,JSON.stringify(data));
  }catch{return false}
 }
 // Keep only unsaved or in-flight work. Another tab may edit this page next.
 if(cache.get(key)===data)cache.delete(key);
 return true;
}
// Queue only editors of this question. Release after the last stroke commits.
async function reserveInk(key,d,status){
 const unlocked=()=>{};
 let locks;
 try{locks=window.navigator?.locks}catch{return unlocked}
 if(!locks)return unlocked;
 const stop=new AbortController();
 const cancel=()=>stop.abort();
 const leave=()=>{cancel();d.close()};
 d.addEventListener('close',cancel,{once:true});
 window.addEventListener('pagehide',leave,{once:true});
 const timer=setTimeout(()=>{status.textContent='另一页正在画这道题。等那边关掉草稿，这里就会自动打开。'},350);
 try{
  return await new Promise(resolve=>{
   locks.request(prefix+key,{signal:stop.signal},()=>
    new Promise(release=>resolve(release))
   ).catch(()=>resolve(unlocked));
  });
 }catch{return unlocked}
 finally{
  clearTimeout(timer);d.removeEventListener('close',cancel);
  window.removeEventListener('pagehide',leave);
 }
}
const colors=['#23375a','#c7453e','#107968','#6745b1','#b0640b'];
const colorNames=['墨蓝','珊瑚红','松绿','葡萄紫','焦糖'];
const tools=[['pen','画笔'],['line','直线'],['erase','橡皮'],['undo','撤销'],['redo','重做'],['clean','清空'],['image','导出图片']];
const inkButton=([t,label])=>'<button type="button" data-tool="'+t+'" title="'+label+'" aria-label="'+label+'">'+svg(t)+'<span>'+label+'</span></button>';
async function draw(q,firstLine='',caption='小铃的第一步'){
 const d=pop('猫爪草稿纸','drawing',promptBox(q,!window.matchMedia('(max-height:530px) and (orientation:landscape)').matches)+
  '<div class="inkBar"><div class="inkTools">'+tools.slice(0,3).map(inkButton).join('')+
  '<button type="button" data-tool="size" aria-label="切换笔尖粗细"><i></i><span>细</span></button></div>'+
  '<div class="inkColors">'+colors.map((v,i)=>'<button aria-label="'+colorNames[i]+'" title="'+colorNames[i]+'" style="--swatch:'+v+'" data-color="'+i+'"></button>').join('')+'</div>'+
  '<div class="inkOps">'+tools.slice(3).map(inkButton).join('')+'</div></div>'+
  '<div class="inkFrame">'+portrait(2)+'<div class="paper"><canvas tabindex="0" aria-label="手绘草稿区，支持鼠标、触控笔和手指"></canvas></div>'+portrait(1)+'</div>'+
  '<div class="inkFoot">'+portrait(4)+'<span role="status">正在翻开草稿…</span><button class="studyGo">完成</button></div>');
 const $=s=>d.querySelector(s);
 if(firstLine){
  const note=document.createElement('span');
  note.className='mkScratch';note.textContent=caption+'　'+firstLine;
  $('.promptBox summary').after(note);
 }
 const canvas=$('canvas'),ctx=canvas.getContext('2d'),status=$('.inkFoot [role=status]'),ops=$('.inkBar');
 const key=q.key;
 $('.studyGo').onclick=()=>d.close();
 canvas.inert=ops.inert=true;
 const release=await reserveInk(key,d,status);
 if(!d.open){release();return}
 status.textContent='正在翻开草稿…';
 let pending=Promise.resolve();
 const closeInk=()=>{
  finish();
  d.removeEventListener('close',closeInk);
  window.removeEventListener('pagehide',hideInk);
  pending.finally(release);
 };
 const hideInk=()=>{d.close();closeInk()};
 window.addEventListener('pagehide',hideInk);
 d.addEventListener('close',closeInk,{once:true});
 let active=null,pointer=null;
 const saved=await readInk(key);
 if(!d.open)return;
 let strokes=saved?.strokes||[],future=[];
 let ratio=saved?.ratio|| (window.innerWidth<600?1.03:1.82);
 const paper=$('.paper');
 paper.parentElement.style.setProperty('--ratio',ratio);
 const W=1600,H=Math.round(W/ratio);
 canvas.width=W;canvas.height=H;
 let tool='pen',color=0,size=0,revision=0;
 function line(c,stroke,p=stroke.pts){
  if(stroke.tool==='clean'){c.clearRect(0,0,W,H);return}
  c.globalCompositeOperation=stroke.tool==='erase'?'destination-out':'source-over';
  c.strokeStyle=stroke.color;c.lineWidth=stroke.width;c.lineCap=c.lineJoin='round';
  c.beginPath();c.moveTo(p[0],p[1]);
  if(p.length===2)c.lineTo(p[0]+.01,p[1]);
  else for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.stroke();c.globalCompositeOperation='source-over';
 }
 function restore(){
  ctx.clearRect(0,0,W,H);
  for(const s of strokes)line(ctx,s);
 }
 function update(){
  for(const b of d.querySelectorAll('[data-color]'))b.setAttribute('aria-pressed',String(+b.dataset.color===color&&tool!=='erase'));
  for(const b of d.querySelectorAll('.inkTools button:not([data-tool="size"])'))b.setAttribute('aria-pressed',String(b.dataset.tool===tool));
  $('[data-tool="undo"]').disabled=!strokes.length;
  $('[data-tool="redo"]').disabled=!future.length;
  $('[data-tool="clean"]').disabled=!strokes.length||strokes.at(-1).tool==='clean';
  const sz=$('[data-tool="size"]');
  sz.querySelector('i').style.setProperty('--n',[4,7,11][size]+'px');
  sz.querySelector('span').textContent=['细','中','粗'][size];
  canvas.style.cursor=tool==='erase'?'cell':'crosshair';
 }
 async function persist(){
  const id=++revision;
  update();
  status.textContent='保存中…';
  // Undo/redo remains available in this session, including after clearing the page.
  const start=strokes.findLastIndex(s=>s.tool==='clean')+1;
  pending=writeInk(key,{ratio,strokes:strokes.slice(start)});
  const ok=await pending;
  if(id!==revision)return;
  status.textContent=ok?(!strokes.length?'已撤销全部笔画，可以重做':start===strokes.length?'画布已清空，可以撤销':'已保存到本机 · '+q.key):'仅本次有效，请导出图片';
 }
 const point=e=>{
  const box=canvas.getBoundingClientRect();
  return [Math.round((e.clientX-box.left)*W/box.width),Math.round((e.clientY-box.top)*H/box.height)];
 };
 function move(e){
  if(e.pointerId!==pointer||!active)return;
  const p=active.pts;
  if(active.tool==='line'){
   p.splice(2,2,...point(e));restore();line(ctx,active);return;
  }
  const batch=e.getCoalescedEvents?.()||[];
  for(const a of batch.length?batch:[e]){
   const [x,y]=point(a),n=p.length;
   if(p[n-2]===x&&p[n-1]===y)continue;
   p.push(x,y);line(ctx,active,p.slice(-4));
  }
 }
 function finish(e){
  if(!active||e&&pointer!==e.pointerId)return;
  if(e?.type==='pointerup')move(e);
  if(active.tool!=='erase')window.CatMedals?.event('ink');
  strokes.push(active);active=null;pointer=null;future=[];persist();
 }
 canvas.onpointerdown=e=>{
  if(active||(![0,5].includes(e.button)))return;
  e.preventDefault();
  const mode=e.button===5?'erase':tool;
  pointer=e.pointerId;
  canvas.setPointerCapture(pointer);
  active={tool:mode,color:colors[color],width:Math.round((mode==='erase'?[15,28,45]:[2,4,7])[size]*W/canvas.getBoundingClientRect().width),pts:point(e)};
  line(ctx,active);
 };
 canvas.onpointermove=move;
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=finish;
 function savePNG(){
  const pic=document.createElement('canvas');pic.width=W;pic.height=H;
  const c=pic.getContext('2d');c.fillStyle='#fffaf0';c.fillRect(0,0,W,H);c.drawImage(canvas,0,0);
  const a=document.createElement('a');a.href=pic.toDataURL();a.download='Quant-Cat-'+key+'.png';a.click();
 }
 function action(t){
  if(active)return;
  if(t==='image'){savePNG();return;}
  if(t==='size'){size=(size+1)%3;}
  else if(['pen','line','erase'].includes(t))tool=t;
  else{
   if(t==='undo'&&strokes.length)future.push(strokes.pop());
   else if(t==='redo'&&future.length)strokes.push(future.pop());
   else if(t==='clean'&&strokes.length){strokes.push({tool:'clean'});future=[];}
   else return;
   restore();persist();return;
  }
  update();
 }
 ops.onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.hasAttribute('data-color')){color=+b.dataset.color;if(tool==='erase')tool='pen';update();}
  else action(b.dataset.tool);
 };
 d.onkeydown=e=>{
  if(!(e.ctrlKey||e.metaKey)||!['z','y'].includes(e.key.toLowerCase()))return;
  e.preventDefault();action(e.key.toLowerCase()==='y'||e.shiftKey?'redo':'undo');
 };
 restore();update();canvas.inert=ops.inert=false;
 status.textContent='';
}

// Each subgame uses its own captain's cheapest winning coalition.
// The vote threshold is ceil(n/2), counting the captain's vote.
function allocations(n,total){
 const rounds=[null,[total]];
 for(let i=2;i<=n;i++){
  const next=rounds[i-1];
  const team=next.map((v,k)=>({v,k})).sort((a,b)=>a.v-b.v).slice(0,Math.ceil(i/2)-1);
  const offer=next.map(()=>0);
  for(const {k,v} of team)offer[k]=v+1;
  rounds.push([total-offer.reduce((a,b)=>a+b,0),...offer]);
 }
 return rounds;
}
const changed=box=>box.dispatchEvent(new Event('trail-change',{bubbles:true}));
const pirates=new Set(['2-1','2-38','2-55']);
function comic(box,q,last,backLabel){
 const count=q.key==='2-55'?11:5,total=q.key==='2-55'?60:q.key==='2-38'?40:30;
 const stacks=allocations(count,total);
 const who=i=>count===5?'甲乙丙丁戊'[i]:(i+1)+'号';
 const names=['阿橘','白帆','小黑','灰灰','花卷'];
 const full=i=>count===5?who(i)+'·'+names[i]:who(i);
 let round=1,focus=0,plan=[],practice=false;
 // Keep all recipients if the player chose a complete proposal.
 const picked=String(last??'').split('、').map(Number);
 const exact=picked.length===count&&picked.every(x=>Number.isInteger(x)&&x>=0)&&picked.reduce((a,b)=>a+b,0)===total;
 const captain=last==null?NaN:parseInt(last,10);
 const canReplay=exact||Number.isInteger(captain)&&captain>=0&&captain<=total;
 function replay(){
  if(exact)return [...picked];
  const amount=[...stacks[count]];
  let diff=amount[0]-captain;
  amount[0]=captain;
  // A captain-only choice specifies a budget. Demonstrate one feasible allocation.
  for(let j=count-1;j>0&&diff<0;j--)if(amount[j]){amount[j]--;diff++}
  if(diff>0)amount[count-2]+=diff;
  return amount;
 }
 const example=canReplay?replay():null;
 const story=n=>{
  if(n===1)return [(count===5?'五':'十一')+'张选票，先看最后两只','如果船长下船，下一只猫会怎么分？从最后两只猫开始推，每次把一只资历更老的猫请回甲板。'];
  const a=count-n,need=Math.ceil(n/2);
  if(n===2)return ['两只猫，一票就够',who(a)+'投自己，刚好占一半。就算'+who(a+1)+'反对，'+who(a)+'也能留下全部 '+total+' 枚。这里的规则是“至少一半”。'];
  const cheap=stacks[n].flatMap((x,i)=>x&&i?[who(i+a)]:[]).join('、');
  if(n===3)return ['谁在等下一轮？',who(a+1)+'接手就能拿 '+total+' 枚，没法让它拿得更多。'+who(a+2)+'却只能拿 0 枚，给它 1 枚，它就会支持'+who(a)+'。加上自己，刚好两票。'];
  if(n===4)return ['一枚金币换谁的票？','四只猫仍然只要两票。如果'+who(a)+'下船，'+who(a+2)+'分不到钱，而'+who(a+3)+'已能拿到 1 枚。给'+who(a+2)+'一枚就够，给'+who(a+3)+'一枚却只能打平。'];
  return [n+' 只猫，要凑齐 '+need+' 票',who(a)+'先投自己，还差 '+(need-1)+' 票。下一轮拿 0 枚的是'+cheap+'，各给 1 枚就能通过。想再多留 1 枚，就会少一票。'];
 };
 function voice(i){
  const next=stacks[round-1],j=focus;
  if(round===1)return '我叫'+full(i)+'。'+(i===0?'我先提案。提案没过，我就得下船。':i===1?'要是'+who(0)+'下船，就由我提案。':i===count-1?'我资历最浅，但我的票也可能决定胜负。':'我只会支持比下一轮拿得更多的方案。');
  if(!j)return '我是本轮船长。提案被否决我就得下船，所以一定投自己一票。';
  const v=plan[j],r=next[j-1];
  return '我是'+full(i)+'。现在给我 '+v+' 枚，否决后我能拿 '+r+' 枚。'+(v>r?'多了 '+(v-r)+' 枚，我赞成！':v===r?'一样多，按约定我投反对票。':'下一轮更划算，我反对。');
 }
 function render(){
  const intro=round===1,start=intro?0:count-round,amount=intro?Array(count).fill(0):plan;
  const next=stacks[round-1],need=Math.ceil(round/2),votes=amount.filter((v,j)=>!j||v>next?.[j-1]).length;
  const passed=votes>=need,optimal=passed&&plan[0]===stacks[round][0];
  const [heading,desc]=story(round);
  const positions=amount.map((v,j)=>{
   const i=start+j,yes=!j||v>next?.[j-1];
   return `<div class="crewCard ${intro?'':yes?'inFavor':'oppose'}">
    <button class="catVote" data-mate="${j}" aria-label="询问${full(i)}" aria-pressed="${j===focus}">
     ${portrait(i%5)}<strong>${who(i)}${count===5?'<span class="name">·'+names[i]+'</span>':''}</strong>
     ${intro?'<small>'+(i===0?'先提案':i===count-1?'最年幼':'第 '+(i+1)+' 位')+'</small>':
        '<span class="coinNum">'+glyph('coin')+v+'</span><small>否决后 <br>'+(j?next[j-1]+' 枚':'下船')+'</small><em>'+(yes?'✓ 赞成':'× 反对')+'</em>'}
    </button>
    ${practice&&j?'<div class="give"><button data-pay="'+j+'" data-step="-1" aria-label="从'+who(i)+'收回一枚" '+(!v?'disabled':'')+'>−</button><button data-pay="'+j+'" data-step="1" aria-label="给'+who(i)+'一枚" '+(!plan[0]?'disabled':'')+'>＋</button></div>':''}
   </div>`;
  }).join('');
  const foot=practice?(optimal?'通过！已经是船长能留下的最多金币。':passed?'能通过。试着收回多给的金币，看哪一票还在。':'还差 '+(need-votes)+' 票。谁在下一轮会拿 0 枚？'):'';
  box.innerHTML=`<div class="comicTop"><span>${practice?'自由分配':'第 '+round+' 幕 / '+count}</span><strong>${portrait(5)}${total} 枚金币</strong></div>
  <div class="comicTitle">${practice?'你来当船长':heading}</div>
  <p class="comicDesc">${practice?(example&&plan.every((v,i)=>v===example[i])?(exact?'这是你选过的分法。':'按你选的 '+captain+' 枚试分一次。'):'')+'剩下的金币归船长。':desc}</p>
  <div class="crew ${amount.length>5?'many':''}" style="--cats:${Math.min(5,amount.length)}">${positions}</div>
  <div class="speech" aria-live="polite">${portrait((start+focus)%5)}<p>${voice(start+focus)}</p></div>
  <div class="voteLine">${intro?'按资历从左到右，否决后由下一位接手。':'<b class="'+(passed?'yay':'nay')+'">'+votes+' 票赞成 / 需要 '+need+' 票 · '+(passed?'通过':'否决')+'</b>'}${foot?'<span>'+foot+'</span>':''}</div>
  ${practice?'<div class="presets">'+(canReplay?'<button data-preset="replay">再试我的方案</button>':'')+'<button data-preset="zero">重新分</button><button data-preset="best">看最优分法</button>'+(count===5?'<button data-preset="short">少给一枚</button><button data-preset="extra">多给一枚</button>':'')+'</div>':''}
  <div class="stripNav">
  ${intro||practice?'':'<button data-turn="-1">上一幕</button>'}
  <button data-practice ${round===count&&!practice?'class="studyGo"':''}>${practice?'回看分法':'自己分金币'}</button>
  ${practice?'<button class="studyGo" data-turn="1" data-exit-comic>'+backLabel+'</button>':round!==count?'<button class="studyGo" data-turn="1">'+(intro?'从两只开始':'请回'+who(start-1))+'</button>':''}</div>`;
 }
 function go(n,play=false,preset='zero'){
  round=n;practice=play;plan=[...stacks[n]];
  if(practice){
   if(preset==='replay')plan=[...example];
   if(preset==='zero')plan=[total,...Array(n-1).fill(0)];
   if(preset==='short'){plan[0]++;plan[4]--;}
   if(preset==='extra'){plan[0]--;plan[3]++;}
  }
  focus=practice&&preset==='extra'?3:practice&&preset==='short'?4:round>2?plan.findIndex((v,i)=>i&&v>0):0;
  if(practice&&preset==='replay'){
   const best=stacks[n];
   const off=plan.findIndex((v,j)=>j>0&&v>best[j]);
   focus=off>0?off:plan.findIndex((v,j)=>j>0&&v<best[j]);
  }
  if(focus<0)focus=0;
  render();changed(box);
 }
 const trySplit=()=>go(count,true,canReplay?'replay':'zero');
 box.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const t=b.dataset;
  if(t.mate!==undefined){
   focus=+t.mate;
   box.querySelectorAll('[data-mate]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.mate===focus)));
   const i=(round===1?0:count-round)+focus;
   box.querySelector('.speech').innerHTML=portrait(i%5)+'<p>'+voice(i)+'</p>';
  }else if(t.pay){
   const j=+t.pay,a=+t.step;if(plan[j]+a<0||plan[0]-a<0)return;
   plan[j]+=a;plan[0]-=a;focus=j;render();
   const next=box.querySelector('[data-pay="'+j+'"][data-step="'+a+'"]');
   (next.disabled?box.querySelector('[data-mate="'+j+'"]'):next).focus({preventScroll:true});
  }else if(t.preset){
   go(count,true,t.preset);
   box.querySelector('[data-preset="'+t.preset+'"]').focus({preventScroll:true});
  }
  else if('practice'in t){if(practice)go(count);else trySplit();box.closest('dialog').scrollTop=0;}
  else if(t.turn){
   if(practice&&t.turn==='1'){box.closest('dialog').close();return;}
   go(round+Number(t.turn));box.closest('dialog').scrollTop=0;
  }
 });
 go(1);
 return {
  value:()=>practice?null:round,go:n=>go(n),
  label:n=>n===1?'第 1 幕 · 全员登船':'第 '+n+' 幕 · '+who(count-n)+'当船长',
  snapshot:()=>[plan.map((v,i)=>who(count-round+i)+' '+v).join('、'),box.querySelector('.comicDesc').textContent]
 };
}

const visuals={
 '1-4':'筛掉不可能的抛币结果','4-16':'看亮灯后剩几种鱼箱','4-18':'看看连抽几次会怎样',
 '3-61':'拖动切点，比较峰和谷','4-57':'看看何时撞号过半','5-11':'换个起点走木桥',
 '6-80':'拖动股价，拆开三档支付','7-48':'自己选一段营业日'
};
const fmt=x=>String(+x.toFixed(4));
function visualize(box,q){
 const id=q.key;
 box.innerHTML='<div class="demoHead">'+glyph('bulb')+visuals[id]+'</div><div class="demoView" aria-live="polite"></div><div class="demoControl"></div>';
 const display=box.querySelector('.demoView'),tools=box.querySelector('.demoControl');
 function range(label,min,max,step,v,show,points){
  tools.innerHTML=`<label>${label}<output></output><input type="range" aria-label="${label}" min="${min}" max="${max}" step="${step}" value="${v}"></label><div class="presets">${points.map(x=>'<button data-v="'+x+'">'+x+'</button>').join('')}</div>`;
  const input=tools.querySelector('input');
  const set=n=>{input.value=n;tools.querySelector('output').textContent=n;display.innerHTML=show(n);changed(box);};
  input.oninput=()=>set(+input.value);
  tools.onclick=e=>{if(e.target.dataset.v)set(+e.target.dataset.v)};
  set(v);
  if(display.querySelector('.mathGraph')){
   // The SVG is redrawn on each move. Capture on its stable parent.
   display.classList.add('draggableDemo');
   let drag=null;
   function point(e){
    const graph=display.querySelector('svg.mathGraph');
    const {x}=new DOMPoint(e.clientX,e.clientY).matrixTransform(graph.getScreenCTM().inverse());
    const k=Math.round(Math.min(1,Math.max(0,(x-20)/320))*(max-min)/step);
    const next=Number((min+step*k).toFixed(6));
    if(next!==+input.value){input.value=next;input.dispatchEvent(new Event('input',{bubbles:true}))}
   }
   display.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||!e.target.closest('.mathGraph'))return;
    drag=e.pointerId;display.setPointerCapture(drag);point(e);
   };
   display.onpointermove=e=>{if(e.pointerId===drag)point(e)};
   display.onlostpointercapture=display.onpointercancel=display.onpointerup=e=>{if(e.pointerId===drag)drag=null};
  }
  return {value:()=>+input.value,go:set,label:n=>label+' = '+n,
   snapshot:()=>{
    const n=+input.value,short={
     '4-18':2**n+'/'+(2**n+9),
     '4-57':'撞号 '+display.querySelector('b')?.textContent,
     '3-61':'斜率 '+fmt(3*n*n-3)+' · 二阶导数 '+fmt(6*n),
     '5-11':n*(10-n)+' 步',
     '6-80':display.querySelector('b')?.textContent+' 币'
    };
    return [short[id],display.querySelector('p').innerText];
   }};
 }
 const chart=(x0,x1,y0,y1,f,x,mark)=>{
  const X=n=>20+(n-x0)*320/(x1-x0),Y=n=>140-(n-y0)*126/(y1-y0);
  const curve=Array.from({length:161},(_,i)=>{const u=x0+(x1-x0)*i/160;return fmt(X(u))+','+fmt(Y(f(u)))}).join(' ');
  const axis=X(Math.max(x0,0));
  return `<svg class="mathGraph" viewBox="0 0 360 164" aria-label="${visuals[id]}" role="img">
   <path d="M12 ${Y(0)}H350 M${axis} 6V145" stroke="#7a9fbd" fill="none"/>
   <polyline points="${curve}" fill="none" stroke="#7df4d0" stroke-width="3" stroke-linejoin="round"/>
   ${mark.map(n=>'<text x="'+X(n)+'" y="159" text-anchor="middle" fill="#dae6ff" font-size="12">'+n+'</text>').join('')}
   <path d="M${X(x)} 140 V${Y(f(x))}" stroke="#ffdc7a" stroke-dasharray="3 3"/>
   <circle r="5" cx="${X(x)}" cy="${Y(f(x))}" fill="#ffd061" stroke="#79442a" stroke-width="2"/></svg>`;
 };
 if(id==='1-4'||id==='4-16'){
  const fish=id==='4-16',labels=fish?['金金','金银','银金','银银']:['正正','正反','反正','反反'];
  const filter=()=> {
   const b=tools.querySelector('button'),on=b.getAttribute('aria-pressed')==='true';
   display.innerHTML='<div class="pairs">'+labels.map((s,i)=>'<span class="'+(i===3&&on?'removed':i===0?'picked':'')+'">'+(fish?glyph(i===0?'fish2':'fish0'):glyph('coin'))+s+'</span>').join('')+'</div><p>'+ (on?'最后一种被排除。剩下三种仍然等可能，目标只占一种，所以是 1/3。':'还没有得到消息时，四种结果等可能，目标占 1/4。')+'</p>';
   b.textContent=on?'撤回这条消息':fish?'仪器亮灯了':'至少有一个正面';
   changed(box);
  };
  tools.innerHTML='<button class="studyGo" aria-pressed="false"></button>';
  tools.querySelector('button').onclick=e=>{const b=e.target;b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));filter()};
  filter();
  const value=()=>Number(tools.querySelector('button').getAttribute('aria-pressed')==='true');
  return {value,go:n=>{if(value()!==n)tools.querySelector('button').click()},
   label:n=>fish?(n?'仪器亮灯后':'还没看仪器'):(n?'听见“有正面”':'船长开口前'),
   snapshot:()=>[labels[0]+' · '+(value()?'1/3':'1/4'),display.querySelector('p').textContent]};

 }
 if(id==='4-18')return range('连续抽到金签的次数',0,9,1,3,n=>{
  const s=2**n,p=s/(s+9);
  return '<div class="chance"><i style="width:'+p*100+'%"></i></div><p>特殊筒和九个普通筒合计的相对权重为 <b>'+s+' ∶ 9</b>。知道抽签结果后，手中这个筒是特殊筒的概率为 '+s+'/'+(s+9)+'，约 '+(100*p).toFixed(1)+'%。</p>';
 },[0,1,3,6]);
 if(id==='4-57')return range('购买张数',1,21,1,6,n=>{
  let p=1;for(let k=1;k<n;k++)p*=1-k/20;
  // Rounding must not make a collision look certain before ticket 21.
  const digits=p>0&&p<.000005?10:3;
  return '<div class="chance"><i style="width:'+(1-p)*100+'%"></i></div><p>所有票号都不同的概率是 '+(100*p).toFixed(digits)+'%。至少撞一次的概率是 <b>'+(100*(1-p)).toFixed(digits)+'%</b>，'+(p<.5?'已经':'还没')+'超过一半。</p>';
 },[2,5,6,10]);
 if(id==='3-61')return range('横坐标 x',-2,2,.1,-1,x=>{
  const f=t=>t*t*t-3*t,m=3*x*x-3;
  const half=Math.min(.375,(2.5-Math.abs(f(x)))/Math.max(1,Math.abs(m)));
  const tangent=t=>fmt(180+80*(x+t))+' '+fmt(77-25.2*(f(x)+t*m));
  return chart(-2,2,-2.5,2.5,f,x,[-2,-1,0,1,2]).replace('</svg>',`<path d="M${tangent(Math.max(-half,-2-x))} L${tangent(Math.min(half,2-x))}" stroke="#ffcf55" stroke-width="2"/></svg>`)+
   '<p>斜率 '+fmt(m)+'，二阶导数 '+fmt(6*x)+'。<b>'+(x===-1?'切线水平，向下弯，是峰顶。':x===1?'切线水平，向上弯，是谷底。':m>0?'这一段向右上升。':'这一段向右下降。')+'</b></p>';
 },[-1,0,1]);
 if(id==='5-11')return range('起点所在格',0,10,1,3,n=>{
  const g=x=>x*(10-x);
  return '<div class="pier">'+Array.from({length:11},(_,i)=>'<span class="'+(n===i?'here':'')+'">'+(n===i?glyph('cat'):'')+i+'</span>').join('')+'</div><p>'+(n===0||n===10?'已经在桥头，不需要再走。':'先走一步，之后两边平均还要走 '+g(n-1)+' 或 '+g(n+1)+' 步。')+'<br><b>期望步数 '+(g(n)?'＝ 1 ＋ ('+g(n-1)+' ＋ '+g(n+1)+') / 2 ':'')+'＝ '+g(n)+'</b></p>';
 },[0,3,5,7,10]);
 if(id==='6-80')return range('到期股价',30,70,1,50,x=>{
  const pay=(s,k)=>Math.max(s-k,0),f=s=>pay(s,40)-2*pay(s,50)+pay(s,60);
  return chart(30,70,-1,11,f,x,[30,40,50,60,70])+'<p>买入 40 档、卖出两张 50 档、买入 60 档。到期支付<br><b>'+pay(x,40)+' − 2 × '+pay(x,50)+' ＋ '+pay(x,60)+' ＝ '+f(x)+'</b> 币。</p>';
 },[35,45,50,55,65]);
 if(id==='7-48'){
  const values=[4,-7,6,-2,5,-10],sum=i=>values.slice(0,i).reduce((a,b)=>a+b,0);
  let a=0,b=5;
  const paint=()=>{
   tools.innerHTML=values.map((v,j)=>'<button data-pos="'+j+'" aria-pressed="'+(j>=a&&j<=(b??a))+'">第'+(j+1)+'天<br>'+(v>0?'+':'')+v+'</button>').join('');
   display.innerHTML='<p>'+(b==null?'从第 '+(a+1)+' 天开始。再点一天作为终点。':'第 '+(a+1)+' 至 '+(b+1)+' 天，累计收益之差为 <b>'+sum(b+1)+' − ('+sum(a)+') ＝ '+(sum(b+1)-sum(a))+'</b> 币。')+'</p>';
   changed(box);
  };
  tools.className+=' runDays';
  tools.onclick=e=>{const t=e.target.closest('button');if(!t)return;const j=+t.dataset.pos;
   if(b!=null||j<a){a=j;b=null;}else b=j;
   paint();tools.querySelector('[data-pos="'+j+'"]').focus({preventScroll:true});
  };
  paint();
  return {
   value:()=>b==null?null:(a+1)+'-'+(b+1),
   go:s=>{[a,b]=s.split('-').map(i=>i-1);paint()},
   label:s=>'第 '+s.replace('-',' 至 ')+' 天',
   snapshot:()=>[(sum(b+1)-sum(a))+' 币',display.textContent]
  };
 }
}
// These short explanations already contain the entire calculation.
const briefOnly=q=>!!window.CatPlain?.[q.key]&&!!window.CatCompleteBrief?.includes(q.key);
function statesAnswer(line,answer){
 // The option may use a full-width slash or spaces around operators.
 const normal=s=>s.replace(/\s+/g,'').replaceAll('／','/');
 const text=normal(line).replace(/[。！？.!]$/u,'');
 answer=normal(answer);
 const tail=text.endsWith(answer)?text:text.replace(/ *(?:枚|度|天|只|币|分钟|次|种|人|元|步|面|格|轮|条|张|小时|年|秒|个)$/u,'');
 return !!answer&&tail.endsWith(answer)&&!/[\d.\-−/+×÷]/.test(tail.slice(0,-answer.length).slice(-1));
}
const parts=q=>window.CatLessonParts?.[q.key]||'';
const replaysChoice=q=>pirates.has(q.key)&&parts(q).includes('e');
const experimentLabel=q=>pirates.has(q.key)?'分金币':window.CatGames?.has(q.key)?(q.key==='2-3'?'看走法':'图解'):'动手试';
function activities(q){
 const views=parts(q);
 const button=(i,label)=>'<button type="button" data-open-lesson="'+i+'" aria-haspopup="dialog">'+label+'</button>';
 return (views.includes('c')?button(0,'漫画'):'')+(views.includes('e')?button(1,experimentLabel(q)):'');
}
// The same phrase can cross a formula span or a glossary button. Highlight
// only the text, keeping those controls and the original sentence intact.
function markParts(brief,phrases){
 const text=brief.textContent,ranges=[];
 let offset=0;
 for(const phrase of phrases){
  const at=text.indexOf(phrase,offset);
  if(at<0)return;
  offset=at+phrase.length;
  ranges.push([at,offset]);
 }
 const walker=document.createTreeWalker(brief,NodeFilter.SHOW_TEXT);
 const nodes=[];
 while(walker.nextNode())nodes.push(walker.currentNode);
 offset=0;
 for(const node of nodes){
  const start=offset;
  offset+=node.length;
  // Split from right to left so earlier offsets remain valid.
  for(let i=ranges.length-1;i>=0;i--){
   const [a,b]=ranges[i];
   if(a>=offset||b<=start)continue;
   const end=Math.min(b,offset)-start;
   if(end<node.length)node.splitText(end);
   const piece=a>start?node.splitText(a-start):node;
   const span=document.createElement('span');
   span.className='answerPart';
   piece.replaceWith(span);
   span.append(piece);
  }
 }
 return brief.querySelector('.answerPart')?.closest('.cpLine');
}
function answerSentence(brief,q,quiz){
 if(!brief)return;
 const phrases=quiz&&window.CatAnswerParts?.[q.key];
 if(phrases)return markParts(brief,phrases);
 const lines=brief.querySelectorAll(':scope > .cpLine');
 const last=lines[lines.length-1];
 if(last&&statesAnswer(last.textContent,q.options[0]))return last;
 return lines[window.CatAnswerLines?.[q.key]-1];
}
function markSolution(box,q){
 const brief=box.querySelector('.lnShort');
 if(!brief||window.CatCompareChoices?.includes(q.key))return false;
 const line=answerSentence(brief,q,true);
 if(line)line.classList.add('solvedAnswer');
 else{
  const result=document.createElement('div');
  result.className='solvedAnswer';
  result.textContent=q.options[0];
  brief.after(result);
 }
 return true;
}
function fillReading(box,q,short,quiz=false){
 const plain=window.CatPlain?.[q.key];
 const proof=short?'':q.explain.split(/\n+/).filter(Boolean).map(s=>'<p>'+html(s)+'</p>').join('');
 box.innerHTML='<section class="reading">'+
  (plain?'<p class="lead lnPlain cpBrief">'+(window.CatPlainView?.inline(plain,q.key)||html(plain))+'</p>':
  '<p class="lead">'+html(q.hint)+'</p>')+
  (short?'':'<div class="answerKey">答案　'+html(q.options[0])+'</div>')+
  (proof&&plain?'<div class="cpReadTools"><details class="cpStudyProof" data-cp-proof="'+html(q.key)+'"><summary>'+(quiz?'推导':'看完整推导')+'</summary>'+proof+'</details></div>':proof)+
  '</section>';
 const answer=answerSentence(box.querySelector('.lnPlain'),q,quiz);
 if(answer){
  box.querySelector('.answerKey')?.remove();
  answer.classList.add('answerKey');
 }
 if(proof)window.CatZoom?.lesson(box,q);
}
function lesson(q,last,options={}){
 const inline=options.inline;
 if(inline){
  fillReading(inline,q,briefOnly(q),true);
  const links=activities(q);
  if(links){
   const tools=inline.querySelector('.cpReadTools');
   if(tools)tools.insertAdjacentHTML('beforeend',links);
   else inline.querySelector('.reading').insertAdjacentHTML('beforeend','<div class="cpReadTools">'+links+'</div>');
  }
  return inline;
 }
 const parent=Array.from(document.querySelectorAll('dialog[open]')).at(-1);
 const backLabel=parent?.matches('.duDesk')?'回到对照课':parent?.matches('.reelDesk')?'回到剧场':parent?.matches('.newsroom')?'回到报社':parent?.matches('.chalkDesk')?'回到黑板':parent?.matches('.trailAlbum')?'回到实验册':parent?.matches('.caseDesk')?'回到错选回放':parent?.matches('.classroom')?'回到小猫举爪':parent?.matches('.mailDesk')?'回到来信':'回到题目';
 // The quiz already shows the explanation. Only open the requested activity.
 const single=options.activity;
 const views=single??options.parts??parts(q);
 const experiment=views.includes('e');
 const story=experiment&&pirates.has(q.key),demo=experiment&&visuals[q.key],figure=experiment&&window.CatFigures?.data.has(q.key);
 const d=pop(q.title,story?'comic':'lesson',
  '<div class="readBody">'+
  (story?'<section class="comicPanel"></section>':demo||figure?'<section class="experimentBox"></section>':'')+
  (single?'':'<div class="readingSlot"></div>')+promptBox(q)+
  (parent?'<button class="studyGo returnQ">'+backLabel+'</button>':'')+'</div>');
 d.classList.add('hasEpisode');
 const slot=d.querySelector('.readingSlot');
 if(slot){
  fillReading(slot,q,briefOnly(q)&&!parent&&!views);
  slot.replaceWith(slot.firstElementChild);
 }
 const lab=d.querySelector('.comicPanel,.experimentBox');
 const controls=story?comic(lab,q,last,backLabel):demo?visualize(lab,q):figure?window.CatDiagrams.draw(lab,q,{compact:!!single}):null;
 if(story||demo){
  const record=()=>window.CatMedals?.event('explore',q.key);
  lab.addEventListener('input',record);
  lab.addEventListener('click',e=>{
   const b=e.target.closest('button');
   if(b&&!b.disabled&&!b.hasAttribute('data-exit-comic'))record();
  },true);
 }
 window.CatMark?.lesson(d,q);
 const back=d.querySelector('.returnQ');
 if(back)back.onclick=()=>d.close();
 // Only build views that have a role in this question or were explicitly opened from an activity.
 const reading=d.querySelector('.reading');
 const card=views.includes('c')?window.CatManga?.bind(d,q,!!single):null;
 if(!lab&&!card){d.classList.add('readingOnly');return d}
 let experimentPage=null;
 if(lab){
  experimentPage=document.createElement('div');
  experimentPage.className='experimentPage';
  lab.before(experimentPage);experimentPage.append(lab);
  if(controls&&options.worksheet)window.CatTrail?.bind(d,q,lab,controls);
 }
 if(single){
  if(story){
   lab.tabIndex=-1;
   lab.addEventListener('click',e=>{
    if(e.target.closest('[data-turn],[data-practice]')&&d.open)lab.focus({preventScroll:true});
   });
  }
  return d;
 }
 const pages=[card,experimentPage,reading],labels=['漫画',experimentLabel(q),'讲解'];
 const nav=document.createElement('div');nav.className='storyNav';
 nav.setAttribute('role','group');
 nav.setAttribute('aria-label','讲解方式');
 const buttons=[];
 for(const i of [2,0,1]){
  if(!pages[i])continue;
  const b=document.createElement('button');
  b.dataset.strip=i;b.textContent=labels[i];b.onclick=()=>jump(i);
  nav.append(b);buttons[i]=b;
 }
 d.querySelector('.studyHeading').append(nav);
 function jump(n,focus=true){
  pages.forEach((page,i)=>{
   if(!page)return;
   page.hidden=i!==n;
   buttons[i].setAttribute('aria-pressed',String(n===i));
  });
  const target=n===1?lab:pages[n];
  if(focus){target.tabIndex=-1;target.focus({preventScroll:true})}
  d.scrollTop=0;
 }
 jump(pages[options.initial]?options.initial:2,false);
 if(story)lab.addEventListener('click',e=>{
  if(e.target.closest('[data-turn],[data-practice]')&&d.open)jump(1);
 });
 return d;
}
function originalComic(q){
 return lesson(q,null,{parts:parts(q).includes('e')?'ce':'c',initial:0});
}
function buttons(){
 return '<button data-learn>讲解</button>';
}
function quizTools(glossary,hide){
 const panel=(id,name)=>'<button data-show-panel="'+id+'" aria-controls="'+id+'">'+name+'</button>';
 return '<div id="moreStudy" role="group" aria-label="本题工具">'+
  '<button data-draw>画草稿</button>'+panel('qDraft','文字草稿')+
  (glossary?panel('qTerms','术语'):'')+
  '<button data-action="hide">'+(hide?'显示选项':'隐藏选项')+'</button></div>';
}
function mentor(q){
 const key=q.mentorKey||q.key;
 const [ask,hint,why]=window.CatMentor[key];
 const say=text=>window.CatPlainView?.phrase(text,key)||html(text);
 const [yes,no,rethink]=window.CatMentorChoices[key];
 const options=Math.random()<.5?[yes,no]:[no,yes];
 const d=pop('小猫举爪','mentor','<div class="mentorBody">'+promptBox(q,true)+
  '<div class="mentorLine"><span class="pupil" aria-hidden="true"></span><div><b>阿橘举爪</b><p>'+say(ask)+'</p></div></div>'+
  '<div class="mentorTry">'+
  '<div class="mentorPicks">'+options.map((s,i)=>'<button data-mentor-pick="'+i+'" aria-pressed="false"><b>'+'AB'[i]+'</b><span>'+html(s)+'</span></button>').join('')+'</div>'+
  '<div class="mentorClue" role="status" hidden>'+say(rethink)+'</div></div>'+
  '<p hidden class="tipLine" tabindex="-1">'+say(hint)+'</p>'+
  '<div class="mentorActions"><button data-mentor-hint aria-expanded="false">给点提示</button><button data-mentor-show class="studyGo">看示范回答 ↓</button></div>'+
  '<div hidden class="mentorLine reply" tabindex="-1"><div><div class="teachHead"><b>可以这样讲</b><button type="button" data-mentor-repeat>遮住再讲</button></div>'+
  (window.CatPlainView?.sample(why,key)||'<p>'+html(why)+'</p>')+'</div><span class="pupil mood2" aria-hidden="true"></span></div>'+
  '<button data-mentor-back>回去试一试</button></div>');
 const $=s=>d.querySelector(s);
 function show(el){
  el.focus({preventScroll:true});
  const top=d.querySelector('.studyHeading').getBoundingClientRect().bottom+8;
  const gap=$('[data-mentor-back]').getBoundingClientRect().bottom-d.getBoundingClientRect().bottom+12;
  d.scrollTop+=Math.min(el.getBoundingClientRect().top-top,Math.max(0,gap));
 }
 const picks=[...d.querySelectorAll('[data-mentor-pick]')];
 picks.forEach((b,i)=>b.onclick=()=>{
  const hit=options[i]===yes;
  picks.forEach((p,j)=>{
   p.setAttribute('aria-pressed',String(j===i));
   p.classList.toggle('mentorHit',hit&&j===i);
   p.classList.toggle('mentorMiss',!hit&&j===i);
   p.querySelector('b').textContent=j===i?(hit?'✓':'×'):'AB'[j];
  });
  $('.mentorClue').hidden=hit;
  if(hit){$('[data-mentor-show]').click();return}
  $('.pupil').className='pupil mood1';
  const gap=$('.mentorClue').getBoundingClientRect().bottom-d.getBoundingClientRect().bottom+14;
  if(gap>0)d.scrollTop+=gap;
 });
 $('[data-mentor-hint]').onclick=e=>{
  const tip=$('.tipLine');
  if(!tip.hidden)tip.querySelector('[data-cp-term][aria-expanded=true]')?.click();
  tip.hidden=!tip.hidden;
  $('.pupil').classList.toggle('mood1',!tip.hidden);
  e.currentTarget.textContent=tip.hidden?'给点提示':'收起提示';
  e.currentTarget.setAttribute('aria-expanded',String(!tip.hidden));
  if(!tip.hidden)show(tip);
 };
 $('[data-mentor-show]').onclick=()=>{
  $('.mentorActions').hidden=true;
  $('.tipLine').hidden=true;
  $('.mentorClue').hidden=true;
  $('[data-mentor-hint]').setAttribute('aria-expanded','false');
  $('[data-mentor-hint]').textContent='给点提示';
  picks.forEach((b,i)=>{
   b.disabled=true;
   if(options[i]===yes){
    b.classList.add('mentorHit');
    b.querySelector('b').textContent='✓';
   }
  });
  $('.pupil').className='pupil mood3';
  $('.mentorLine.reply').hidden=false;
  show($('.mentorLine.reply'));
 };
 $('[data-mentor-repeat]').onclick=()=>{
  for(const term of d.querySelectorAll('[data-cp-term][aria-expanded=true]'))term.click();
  $('.mentorLine.reply').hidden=true;
  $('.mentorActions').hidden=false;
  $('.pupil').className='pupil';
  picks.forEach((b,i)=>{
   b.disabled=false;
   b.classList.remove('mentorMiss','mentorHit');
   b.setAttribute('aria-pressed','false');
   b.querySelector('b').textContent='AB'[i];
  });
  picks[0].focus({preventScroll:true});
  const top=d.querySelector('.studyHeading').getBoundingClientRect().bottom+8;
  d.scrollTop+=Math.min(0,$('.mentorLine').getBoundingClientRect().top-top);
 };
 $('[data-mentor-back]').onclick=()=>d.close();
}
// A link explicitly labelled 完整推导 opens the proof. The normal reading tab stays brief.
function showProof(dialog){
 const full=dialog.querySelector('.reading .cpStudyProof');
 if(full)full.open=true;
 dialog.querySelector('[data-strip="2"]')?.click();
 if(!full)return;
 const head=dialog.querySelector('.studyHeading');
 const top=getComputedStyle(head).position==='sticky'?head.getBoundingClientRect().bottom:dialog.getBoundingClientRect().top;
 // On a short screen, leave the summary and the first few lines of proof in view.
 if(full.getBoundingClientRect().top+104>dialog.getBoundingClientRect().bottom)
  dialog.scrollTop+=full.getBoundingClientRect().top-top-8;
}
window.CatStudy={draw,lesson,parts,experimentLabel,activities,briefOnly,markSolution,replaysChoice,originalComic,showProof,buttons,quizTools,allocations,pop,mentor};
})();

;
// Extra views selected for each question. Unlisted questions go straight to the explanation.
// c compares two lines of reasoning, e lets the reader vary a condition.
window.CatLessonParts=Object.freeze({
 // Chapter 1
 '1-3':'e', '1-4':'e',
 // Chapter 2
 '2-1':'ce', '2-3':'e', '2-4':'e', '2-6':'c', '2-8':'c', '2-9':'c', '2-11':'e', '2-18':'e',
 '2-24':'c', '2-26':'e', '2-28':'e', '2-30':'c', '2-32':'e', '2-33':'c', '2-35':'c', '2-38':'e',
 '2-39':'c', '2-40':'e', '2-42':'ce', '2-48':'c', '2-49':'e', '2-50':'e', '2-52':'c', '2-55':'e',
 '2-57':'e', '2-60':'c', '2-61':'c', '2-62':'e', '2-64':'c',
 // Chapter 3
 '3-2':'e', '3-3':'e', '3-4':'c', '3-8':'c', '3-9':'c', '3-11':'e', '3-12':'c', '3-13':'e',
 '3-16':'c', '3-17':'c', '3-19':'c', '3-20':'c', '3-21':'e', '3-23':'c', '3-25':'c',
 '3-28':'c', '3-32':'c', '3-36':'c', '3-37':'c', '3-40':'c', '3-41':'c', '3-47':'e',
 '3-50':'e', '3-52':'e', '3-55':'e', '3-58':'c', '3-61':'e',
 '3-71':'e', '3-72':'e', '3-74':'e', '3-77':'c',
 // Chapter 4
 '4-3':'e', '4-4':'e', '4-5':'c', '4-6':'c', '4-7':'c', '4-9':'e', '4-14':'c',
 '4-15':'c', '4-16':'e', '4-17':'e', '4-18':'e', '4-19':'e', '4-20':'c', '4-21':'e', '4-23':'c',
 '4-25':'c', '4-26':'c', '4-30':'e', '4-32':'e', '4-36':'e', '4-40':'c',
 '4-42':'e', '4-43':'c', '4-47':'c', '4-49':'e', '4-53':'c', '4-55':'c', '4-56':'e',
 '4-57':'e', '4-58':'e', '4-64':'e', '4-65':'c', '4-66':'c', '4-69':'c',
 '4-71':'e', '4-72':'c', '4-82':'e', '4-89':'ce', '4-91':'c', '4-93':'c', '4-94':'e',
 '4-96':'e',
 // Chapter 5
 '5-4':'c', '5-5':'e', '5-6':'c', '5-9':'e', '5-11':'e', '5-12':'c', '5-15':'c', '5-17':'e',
 '5-18':'e', '5-19':'e', '5-20':'c', '5-24':'e', '5-26':'c', '5-29':'c',
 '5-31':'c', '5-32':'c', '5-33':'e', '5-34':'c', '5-35':'e', '5-36':'e', '5-37':'c', '5-38':'e',
 '5-41':'c', '5-49':'e', '5-50':'c', '5-54':'e', '5-56':'c', '5-62':'e',
 // Chapter 6
 '6-3':'c', '6-4':'ce', '6-7':'c', '6-9':'c', '6-10':'c',
 '6-15':'c', '6-18':'e', '6-23':'e', '6-26':'e', '6-27':'c',
 '6-29':'e', '6-32':'c', '6-35':'c', '6-44':'e', '6-46':'e',
 '6-48':'c', '6-49':'c', '6-53':'c', '6-54':'c', '6-57':'c',
 '6-58':'c', '6-59':'e', '6-63':'ce', '6-64':'e', '6-67':'c', '6-68':'e', '6-70':'c',
 '6-78':'e', '6-79':'e', '6-80':'e', '6-82':'c', '6-84':'c', '6-87':'c',
 // Chapter 7
 '7-1':'c', '7-2':'e', '7-3':'e', '7-7':'c', '7-8':'e', '7-9':'c', '7-11':'c',
 '7-15':'c', '7-16':'e', '7-19':'c', '7-21':'c', '7-23':'c', '7-29':'e',
 '7-31':'e', '7-35':'c', '7-38':'e', '7-40':'c', '7-43':'e', '7-46':'e',
 '7-48':'e', '7-49':'e', '7-51':'c', '7-52':'c', '7-58':'e',
 '7-61':'e', '7-62':'e', '7-66':'ce',
});

// The first hint stands alone unless the book hint is clearer or adds a new step.
window.CatHintSteps=Object.freeze({
 '1-2':'original', '1-4':'both',
 '2-1':'both', '2-3':'both', '2-4':'both', '2-6':'both', '2-11':'both', '2-12':'both',
 '2-14':'both', '2-15':'original', '2-16':'original', '2-17':'both', '2-20':'original', '2-21':'original',
 '2-22':'both', '2-23':'original', '2-24':'both', '2-25':'original', '2-28':'both', '2-29':'both',
 '2-31':'original', '2-33':'both', '2-34':'original', '2-36':'original', '2-38':'both', '2-39':'both',
 '2-40':'both', '2-44':'original', '2-45':'original', '2-46':'original', '2-47':'both', '2-48':'both',
 '2-49':'both', '2-50':'original', '2-52':'both', '2-54':'both', '2-55':'both', '2-56':'both',
 '2-57':'both', '2-58':'original', '2-59':'both', '2-60':'both', '2-61':'both', '2-62':'both',
 '2-63':'original',
 '3-2':'both', '3-3':'original', '3-4':'original', '3-5':'original', '3-7':'original', '3-8':'both',
 '3-9':'both', '3-10':'original', '3-12':'both', '3-14':'original', '3-15':'both', '3-17':'both',
 '3-18':'original', '3-20':'original', '3-21':'both', '3-25':'original', '3-28':'both', '3-29':'original',
 '3-30':'original', '3-31':'original', '3-34':'both', '3-35':'both', '3-36':'both', '3-37':'both',
 '3-38':'both', '3-40':'both', '3-42':'original', '3-43':'both', '3-44':'original', '3-45':'both',
 '3-47':'both', '3-49':'original', '3-53':'both', '3-55':'both', '3-56':'both', '3-57':'both',
 '3-58':'both', '3-59':'original', '3-60':'both', '3-62':'original', '3-63':'both', '3-66':'original',
 '3-68':'both', '3-69':'original', '3-70':'original', '3-71':'both', '3-74':'original', '3-75':'both',
 '3-77':'both',
 '4-2':'both', '4-3':'both', '4-4':'both', '4-5':'both', '4-6':'both', '4-10':'original',
 '4-11':'both', '4-12':'both', '4-14':'both', '4-15':'both', '4-16':'original', '4-17':'both',
 '4-18':'original', '4-21':'both', '4-24':'both', '4-25':'both', '4-26':'both', '4-27':'both',
 '4-32':'original', '4-33':'both', '4-34':'original', '4-35':'both', '4-36':'both', '4-38':'original',
 '4-39':'both', '4-40':'both', '4-41':'both', '4-44':'both', '4-45':'both', '4-46':'both',
 '4-47':'both', '4-52':'both', '4-54':'both', '4-55':'both', '4-57':'both', '4-58':'original',
 '4-59':'original', '4-60':'both', '4-61':'both', '4-62':'original', '4-63':'original', '4-64':'both',
 '4-67':'both', '4-68':'both', '4-69':'both', '4-72':'both', '4-73':'original', '4-76':'original',
 '4-78':'both', '4-81':'original', '4-82':'both', '4-83':'original', '4-84':'original', '4-88':'both',
 '4-89':'both', '4-90':'both', '4-91':'both', '4-92':'both', '4-93':'both', '4-94':'both',
 '4-95':'both', '4-96':'original',
 '5-1':'both', '5-2':'original', '5-3':'original', '5-4':'original', '5-8':'both', '5-11':'both',
 '5-12':'both', '5-13':'original', '5-15':'both', '5-16':'original', '5-17':'both', '5-18':'both',
 '5-19':'both', '5-20':'both', '5-21':'both', '5-22':'original', '5-23':'both', '5-24':'original',
 '5-25':'both', '5-27':'both', '5-28':'both', '5-29':'original', '5-30':'both', '5-32':'original',
 '5-33':'both', '5-35':'both', '5-38':'both', '5-40':'both', '5-41':'original', '5-42':'both',
 '5-43':'original', '5-44':'both', '5-45':'original', '5-46':'original', '5-48':'both', '5-51':'both',
 '5-52':'both', '5-53':'both', '5-54':'both', '5-55':'both', '5-56':'both', '5-59':'both',
 '5-60':'both', '5-61':'both', '5-63':'both', '5-64':'original', '5-65':'both', '5-66':'both',
 '6-2':'both', '6-4':'both', '6-5':'original', '6-9':'both', '6-10':'both', '6-12':'original',
 '6-13':'both', '6-14':'original', '6-15':'both', '6-16':'both', '6-21':'both', '6-22':'original',
 '6-25':'original', '6-26':'both', '6-28':'both', '6-30':'original', '6-31':'both', '6-32':'both',
 '6-33':'both', '6-35':'both', '6-38':'original', '6-41':'both', '6-43':'original', '6-44':'both',
 '6-45':'original', '6-46':'original', '6-47':'original', '6-49':'both', '6-51':'both', '6-52':'original',
 '6-53':'both', '6-55':'both', '6-56':'both', '6-58':'both', '6-60':'both', '6-62':'both',
 '6-63':'both', '6-65':'both', '6-66':'both', '6-67':'both', '6-68':'both', '6-70':'both',
 '6-74':'both', '6-76':'original', '6-79':'original', '6-81':'original', '6-82':'both', '6-84':'both',
 '6-85':'original',
 '7-1':'original', '7-4':'original', '7-5':'original', '7-7':'original', '7-8':'both', '7-11':'both',
 '7-12':'original', '7-15':'both', '7-16':'both', '7-18':'both', '7-21':'original', '7-22':'both',
 '7-24':'original', '7-25':'both', '7-28':'both', '7-29':'both', '7-33':'original', '7-34':'both',
 '7-43':'both', '7-44':'original', '7-47':'both', '7-48':'both', '7-49':'both', '7-50':'original',
 '7-51':'both', '7-52':'both', '7-57':'both', '7-58':'original', '7-59':'original', '7-61':'both',
 '7-64':'original', '7-65':'both', '7-66':'both', '7-67':'both',
});

// A full derivation adds no steps here. Comics and experiments remain independent.
window.CatCompleteBrief=Object.freeze([
 '1-1', '1-2',
 '2-2', '2-5', '2-13', '2-14', '2-15', '2-16', '2-17', '2-18', '2-19', '2-20',
 '2-23', '2-25', '2-33', '2-34', '2-37', '2-43', '2-44', '2-46', '2-63',
 '3-10', '3-13', '3-22', '3-26', '3-46', '3-53',
 '4-3', '4-4', '4-8', '4-9', '4-10', '4-13', '4-16', '4-22', '4-23', '4-25',
 '4-28', '4-29', '4-30', '4-33', '4-34', '4-43', '4-51', '4-59', '4-61', '4-63',
 '4-71', '4-75', '4-77', '4-78', '4-80', '4-85', '4-86', '4-90', '4-91',
 '5-1', '5-2', '5-7', '5-16', '5-42', '5-45', '5-58', '5-64',
 '6-14', '6-24', '6-25', '6-33', '6-86',
 '7-15', '7-20', '7-39', '7-50', '7-60', '7-61', '7-63', '7-64',
]);

// Once solved, keep the alternatives only when the question asks about them
// or the explanation compares them. The original order is retained.
window.CatCompareChoices=Object.freeze([
 '1-2', '1-3', '1-4',
 '2-11', '2-27', '2-39', '2-44', '2-46', '2-50', '2-54', '2-56', '2-59', '2-60',
 '2-61', '2-65',
 '3-20', '3-45', '3-46', '3-47', '3-52', '3-56', '3-57', '3-58', '3-68', '3-72',
 '3-73', '3-75',
 '4-19', '4-85', '4-89', '4-94', '4-96',
 '5-10', '5-23', '5-27', '5-35', '5-39', '5-49', '5-50', '5-52', '5-54', '5-56',
 '5-60', '5-65',
 '6-1', '6-4', '6-7', '6-17', '6-20', '6-36', '6-37', '6-38', '6-39', '6-43',
 '6-44', '6-45', '6-46', '6-48', '6-52', '6-53', '6-61', '6-63', '6-64', '6-73',
 '7-3', '7-9', '7-16', '7-22', '7-33', '7-37', '7-44', '7-46', '7-47', '7-49',
 '7-51', '7-55', '7-58',
]);

// Hints that restate the question or give away the answer.
window.CatSkipHints=Object.freeze([
 '1-1', '1-2',
 '2-11', '2-16', '2-47', '2-63',
 '3-52',
 '4-79', '4-96',
 '5-2', '5-16', '5-39', '5-45',
 '6-3', '6-7', '6-36', '6-52', '6-61', '6-73', '6-81', '6-85', '6-88',
 '7-3', '7-14', '7-45', '7-46',
]);

// A choice-specific explanation covers the hint after a miss.
window.CatHintBeforeMiss=Object.freeze([
 '1-4',
 '2-7', '2-8', '2-10', '2-13', '2-15', '2-19', '2-20', '2-23', '2-25', '2-26',
 '2-29', '2-31', '2-32', '2-37', '2-39', '2-43', '2-44', '2-48', '2-51', '2-52',
 '2-58', '2-60', '2-62', '2-64',
 '3-7', '3-14', '3-19', '3-24', '3-26', '3-29', '3-46', '3-48', '3-49', '3-53',
 '3-59', '3-62', '3-63', '3-64', '3-66', '3-68', '3-70', '3-72', '3-76',
 '4-3', '4-7', '4-8', '4-11', '4-15', '4-16', '4-18', '4-19', '4-20', '4-21',
 '4-26', '4-29', '4-30', '4-33', '4-34', '4-37', '4-38', '4-42', '4-49', '4-51',
 '4-53', '4-56', '4-58', '4-62', '4-63', '4-70', '4-73', '4-75', '4-77', '4-80',
 '4-83', '4-85', '4-86', '4-88', '4-92',
 '5-1', '5-4', '5-6', '5-7', '5-8', '5-9', '5-10', '5-14', '5-19', '5-22',
 '5-24', '5-31', '5-34', '5-36', '5-43', '5-46', '5-57', '5-58', '5-60', '5-61',
 '5-62',
 '6-5', '6-6', '6-8', '6-9', '6-11', '6-12', '6-14', '6-18', '6-19', '6-23',
 '6-24', '6-26', '6-27', '6-33', '6-35', '6-37', '6-42', '6-45', '6-54', '6-62',
 '6-64', '6-69', '6-71', '6-72', '6-75', '6-76', '6-77', '6-78', '6-79', '6-80',
 '6-82', '6-83', '6-86', '6-87',
 '7-4', '7-5', '7-6', '7-7', '7-9', '7-11', '7-12', '7-13', '7-17', '7-19',
 '7-20', '7-22', '7-23', '7-26', '7-27', '7-30', '7-32', '7-33', '7-37', '7-38',
 '7-39', '7-42', '7-50', '7-56', '7-60', '7-62', '7-63', '7-64',
]);

;
// These briefs already give the answer, sometimes with a unit or equivalent wording.
// Values are 1-based sentence numbers from CatPlainView.inline, including the conclusion of a multi-sentence argument.
window.CatAnswerLines=Object.freeze({
 '1-1':2, '1-3':2, '1-4':3, '1-5':2,
 '2-2':4, '2-5':3, '2-8':4, '2-12':4, '2-13':2, '2-14':3, '2-15':3, '2-16':2, '2-18':3, '2-19':2, '2-20':2, '2-21':3, '2-22':4, '2-23':3, '2-24':4, '2-25':2,
 '2-26':3, '2-28':2, '2-29':4, '2-30':4, '2-32':3, '2-35':3, '2-36':4, '2-37':3, '2-41':3,
 '2-44':1, '2-47':3, '2-48':2, '2-49':4, '2-52':1, '2-54':1, '2-59':1, '2-60':1, '2-61':1,
 '2-62':1, '2-64':3, '2-65':3,
 '3-3':3, '3-7':3, '3-8':4, '3-16':3, '3-22':3, '3-27':3, '3-28':3, '3-34':3, '3-36':3, '3-40':3,
 '3-41':3, '3-52':1, '3-55':4, '3-64':3, '3-65':3, '3-68':2, '3-69':1, '3-71':3, '3-72':4, '3-73':1,
 '3-75':3,
 '4-10':3, '4-19':2, '4-41':4, '4-42':3, '4-46':3, '4-57':4, '4-59':3, '4-60':4, '4-66':3, '4-67':4,
 '4-68':4, '4-70':3, '4-96':3,
 '5-2':2, '5-10':4, '5-16':1, '5-19':4, '5-22':3, '5-23':4, '5-25':3, '5-29':4, '5-36':4, '5-39':1, '5-41':4,
 '5-45':1, '5-48':4, '5-49':4, '5-50':3, '5-58':2, '5-61':3, '5-62':3, '5-63':4, '5-65':4, '5-66':3,
 '6-1':1, '6-3':3, '6-4':1, '6-5':3, '6-7':3, '6-8':3, '6-10':3, '6-12':3, '6-14':3, '6-17':1,
 '6-18':3, '6-19':3, '6-20':2, '6-21':4, '6-24':3, '6-27':3, '6-31':3, '6-34':3, '6-35':3, '6-36':1,
 '6-37':1, '6-38':2, '6-39':1, '6-42':3, '6-43':3, '6-44':1, '6-46':3, '6-48':3, '6-50':3,
 '6-52':2, '6-57':1, '6-58':4, '6-59':2, '6-60':3, '6-61':2, '6-62':1, '6-64':1, '6-65':4, '6-67':4,
 '6-71':2, '6-72':3, '6-73':1, '6-80':2, '6-82':3, '6-85':3, '6-87':4, '6-88':1,
 '7-5':2, '7-9':1, '7-12':3, '7-13':1, '7-17':2, '7-18':3, '7-20':2, '7-24':3, '7-28':2, '7-33':2,
 '7-37':4, '7-38':4, '7-40':2, '7-42':2, '7-46':2, '7-48':3, '7-49':1, '7-50':3, '7-52':3,
 '7-54':1, '7-55':3, '7-56':2, '7-58':1, '7-61':2,
});

// A single number at the end would hide part of a multi-part answer.
// Mark these phrases in reading order, including units where they matter.
window.CatAnswerParts=Object.freeze({
 '2-43':['亮且热','灭了还热','亮了还凉','没亮也没热'],
 '2-51':['留下白螺','最后剩红螺'],
 '3-42':['2.5','2.2','2.25'],
 '3-50':['−0.28','得 1'],
 '3-59':['7＋h 米/秒','7 米/秒'],
 '3-61':['局部极大点','局部极小点'],
 '3-66':['1 阶','(1＋√5)/2','2 阶'],
 '3-74':['x＝(1,2)ᵀ','＝12'],
 '4-27':['4/7','7/13'],
 '4-62':['输的机会一样','先吃更容易输'],
 '4-63':['选重转','选前进'],
 '4-66':['12 分钟','12 分钟'],
 '4-71':['最低 50%','最高 70%'],
 '4-73':['xⁿ','n/(n＋1) 小时'],
 '4-74':['n(1−x)ⁿ⁻¹','1/(n＋1) 小时'],
 '4-77':['9/2','35/12'],
 '4-78':['＝2e⁻²','也是 2'],
 '4-79':['9/64','4 竿'],
 '4-80':['3/16','6 次'],
 '4-81':['1/6','＝3'],
 '4-82':['＝2','e⁻²/(3√(2π))'],
 '4-83':['Gamma(4,2)','均值 2 小时','方差 1 小时²'],
 '4-84':['2/5','1/25'],
 '4-90':['＝0.4','概率为 0'],
 '4-91':['1/2 枚','√2/6 千克'],
 '4-93':['7 箱','＝6'],
 '4-95':['2uv−u²','密度 2'],
 '5-31':['＝8','通常不等于当前读数'],
 '5-34':['14 秒','8 秒'],
 '5-40':['b/(a＋b)','ab 分钟'],
 '5-47':['(U＋D)/2 币','(U−D)/2 币'],
 '5-51':['a＝1','9/2'],
 '5-55':['均值仍是 0','＝t²','不是鞅'],
 '5-61':['仍是鞅','期望就是 1'],
 '5-64':['方差 2','＝1/2'],
 '6-26':['0.5 币','不用赔','付零'],
 '6-49':['N(d₂)','S N(d₁)'],
 '6-55':['卖空更多股票','存款增加'],
 '6-56':['Gamma 相同','趋于正无穷','趋于零'],
 '6-70':['净值也是 100 币','1.405 年'],
 '6-75':['填 2%','填 4%'],
 '6-77':['30 张期权','卖 15 股'],
 '6-78':['min(S,50)','max(S,50)'],
 '6-79':['买行权价 60','卖一张行权价 45'],
 '6-81':['付零','5 币'],
 '6-84':['＝1%','漂移 0%'],
 '6-85':['三个权重加起来就是 1','4%w₁＋8%w₂＋12%w₃＝9%','组合方差 wᵀΣw 最小'],
 '6-86':['VaR＝0 币','20 币'],
 '7-19':['1/3','8/3 次'],
 '7-29':['＝0.5','＝0.1'],
 '7-35':['n 张','(1＋n)/2'],
 '7-36':['Θ(n)','Θ(n log n)','Θ(n²)'],
 '7-39':['乘 n 次','一个寄存器'],
 '7-40':['m−n＋1 个','先加前 n 条','减去最早一条、加上最新一条'],
 '7-41':['n(n−1)/4 次','n(n−1)/2 对'],
 '7-43':['Θ(n log n)','Θ(n²)'],
 '7-53':['0.25','0.5'],
 '7-62':['结果是 0','答案是 −2'],
 '7-63':['＝8 币','期权值 6 币'],
});

;
/* SVG math diagrams. Each mark has an equivalent button or range control. */
(() => {
'use strict';
const html=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const num=(v,p=6)=>{
 if(typeof v!=='number')return html(v);
 if(v===0)return '0';
 if(Math.abs(v)<1e-5||Math.abs(v)>=1e8)return v.toExponential(3).replace(/\.?0+e/,'e');
 return String(+v.toPrecision(p));
};
const fmt=n=>+n.toFixed(2);
// Use a relative error budget. Symmetric samples can differ in their last few
// bits, but an absolute tolerance would flatten genuine tails (e.g. 3-33).
function direction(from,to){
 const roundoff=64*Number.EPSILON*Math.max(Math.abs(from),Math.abs(to));
 return Math.abs(to-from)<=roundoff?0:Math.sign(to-from);
}
function revealControl(el){
 const d=el.closest('dialog');
 el.focus({preventScroll:true});
 const top=Math.max(d.getBoundingClientRect().top,d.querySelector('.studyHeading').getBoundingClientRect().bottom)+10;
 const bottom=d.getBoundingClientRect().bottom-10;
 const rect=el.getBoundingClientRect();
 if(rect.top<top||rect.bottom>bottom)d.scrollTop+=Math.min(rect.top-top,rect.bottom-bottom);
}
const glyph=k=>window.sprite?.(k)||'';
const svg=(body,w=420,h=178)=>`<svg class="qPicture" viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`;
const label=(x,y,text,anchor='middle',color='#cce2fa',size=14)=>`<text x="${fmt(x)}" y="${fmt(y)}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${html(text)}</text>`;
const line=(x,y,u,v,c='#537092',width=1.5,dash='')=>`<path d="M${fmt(x)} ${fmt(y)}L${fmt(u)} ${fmt(v)}" fill="none" stroke="${c}" stroke-width="${width}" stroke-dasharray="${dash}"/>`;
const dot=(x,y,r,c)=>`<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${r}" fill="${c}"/>`;
const mint='#75e6c9',gold='#ffd374',purple='#bba8ff';
function graph(points,{discrete=false,chart=false,bar=false}={}){
 const ys=points.map(p=>p.y);
 let lo=Math.min(...ys),hi=Math.max(...ys);
 if(bar){lo=Math.min(lo,0);hi=Math.max(hi,0);}
 if(lo===hi){const k=Math.max(Math.abs(hi)*.2,1);lo-=k;hi+=k}
 const left=76,w=322,top=18,h=125,n=points.length;
 const X=j=>left+(j+(bar?.5:0))*w/(bar?n:n-1),Y=v=>top+(hi-v)/(hi-lo)*h;
 const coords=ys.map((v,j)=>[fmt(X(j)),fmt(Y(v))]);
 // Keep nonzero tails visible, including the negative limit in 3-33.
 const tick=v=>{
  const text=num(v,4);
  return text.length<=7?text:v.toExponential(2).replace('e+','e');
 };
 const grid=[lo,(hi+lo)/2,hi].map(v=>line(left,Y(v),left+w,Y(v),'#335177',1,'4 4')+label(left-8,Y(v)+5,tick(v),'end','#b4cde9',tick(v).length>7?11:13)).join('');
 let back=grid+line(left,top,left,top+h);
 if(lo<=0&&hi>=0)back+=line(left,Y(0),left+w,Y(0),'#81a1bb',1.6);
 if(!chart&&points[0].x<0&&points[n-1].x>0){
  const x0=X(-points[0].x*(n-1)/(points[n-1].x-points[0].x));back+=line(x0,top,x0,top+h,'#6885a4');
 }
 const ticks=chart?points.map((_,i)=>i):[...new Set([0,Math.floor((n-1)/2),n-1])];
 back+=ticks.map(k=>label(X(k),166,chart?k+1:num(points[k].x),!chart&&k===n-1?'end':'middle')).join('');
 if(bar){
  const bw=Math.min(54,w/n*.61);
  back+=coords.map(([x,y],i)=>`<rect x="${fmt(x-bw/2)}" y="${Math.min(y,Y(0))}" width="${bw}" height="${Math.max(1,Math.abs(Y(0)-y))}" rx="3" fill="${ys[i]>=0?mint:'#ff9a8e'}" opacity=".76"/>`).join('');
 }else if(!discrete){
  back+=`<polyline points="${coords.map(c=>c.join(',')).join(' ')}" fill="none" stroke="${mint}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
 }
 if(discrete||chart&&!bar||n<=15&&!bar){
  back+=coords.map(([x,y])=>(discrete&&n<=54?line(x,y,x,Y(lo),'#4b8a99',2):'')+dot(x,y,discrete&&n>54?2.2:4,mint)).join('');
 }
 const mark=(i,col,rr)=>{
  const [x,y]=coords[i];
  return line(x,top,x,top+h,col,1.6,'4 4')+dot(x,y,rr+3,'#092139')+dot(x,y,rr,col)+dot(x,y,2.2,'#152845');
 };
 return {nearest:f=>Math.max(0,Math.min(n-1,Math.round((f*420-left)/w*(bar?n:n-1)-(bar?.5:0)))),
  draw:(i,ref,compact=false)=>svg(back+(ref!=null?mark(ref,purple,6):'')+mark(i,compact&&i===ref?purple:gold,7))};
}
function handlePointer(area,act){
 let pointer=null;
 const take=e=>{
  const pic=area.querySelector('svg');if(!pic)return;
  const r=pic.getBoundingClientRect();act((e.clientX-r.left)/r.width);
 };
 area.onpointerdown=e=>{if(e.button!==0)return;pointer=e.pointerId;area.setPointerCapture(pointer);take(e)};
 area.onpointermove=e=>{if(pointer===e.pointerId)take(e)};
 area.onpointerup=area.onpointercancel=area.onlostpointercapture=()=>{pointer=null};
}
// Only these lessons need two simultaneous readings. The experiment album
// still offers comparisons and predictions for every diagram.
const comparePoints=new Set([
 '2-26','3-2','3-50','3-55','4-21','4-49','4-64','4-71','4-76',
 '5-23','5-65','6-11','6-16','6-18','6-62'
]);
const compareTables=new Set([
 '2-11','2-42','3-52','3-57','3-68','3-71','3-73','4-96','7-54','7-55'
]);
function makeRange(box,d,record,compact){
 const points=window.CatFigures.samples(d),end=points.length-1;
 const initial=Math.min(end,Math.max(0,Math.round((d.start-d.min)/d.step)));
 const chart=graph(points,{discrete:d.discrete});
 const canCompare=!compact||comparePoints.has(d.key);
 const name=html(d.label);
 const pinButton=canCompare?'<button data-compare aria-pressed="false">固定此点作对照</button>':'';
 let idx=initial,ref=null,lastTarget=-1;
 box.innerHTML=`<div class="figHeader"><span>${html(d.axis)}</span><b class="figY"></b></div>
  <div class="figSurface touchPlot"></div>
  <div class="figRange">${compact?
   `<div class="figReadout"><span>${name}</span><output aria-live="off"></output><button data-origin hidden aria-label="重置${name}">重置</button></div>`:
   `<label>${name} <output></output></label>`}
  <div class="sliderRow"><button data-stepx="-1" aria-label="减小${compact?name:'参数'}">−</button>
  <input type="range" aria-label="${name}" min="${d.min}" max="${d.max}" step="${d.step}">
  <button data-stepx="1" aria-label="增大${compact?name:'参数'}">＋</button></div></div>
  ${compact?(canCompare?'<div class="figCmd">'+pinButton+'</div>':''):
   `<div class="figCmd">${pinButton}<button data-origin>恢复初值</button><button data-predict>猜一猜 ↗</button></div>
    <div class="figGuess" hidden tabindex="-1"></div>`}
  ${canCompare?'<p class="figDelta" aria-live="polite" hidden></p>':''}
  <div class="extraFig"></div><div class="figNote" aria-live="polite"></div>`;
 const $=s=>box.querySelector(s);
 const input=$('input'),surface=$('.figSurface'),guess=$('.figGuess');
 const reset=$('[data-origin]'),pinControl=$('[data-compare]'),line=$('.figDelta');
 function set(i,user=true){
  if(guess){box.classList.remove('guessing');guess.hidden=true;guess.replaceChildren()}
  idx=Math.min(end,Math.max(0,i));
  const {x,y}=points[idx];
  input.value=x;
  if(compact){
   input.setAttribute('aria-valuetext',num(x,9)+'，'+d.axis+' '+num(y,8));
   reset.hidden=idx===initial;
  }
  $('output').textContent=num(x,9);
  $('.figY').textContent=num(y,8);
  surface.innerHTML=chart.draw(idx,ref,compact);
  $('.figNote').textContent=d.note(x);
  $('[data-stepx="-1"]').disabled=!idx;
  $('[data-stepx="1"]').disabled=idx===end;
  if(pinControl){
   line.hidden=ref===null||compact&&idx===ref;
   if(!line.hidden){
    const pin=points[ref],change=y-pin.y;
    const delta=!direction(pin.y,y)?'不变':(change>0?'增加 ':'减少 ')+num(Math.abs(change));
    if(compact){
     const row=(label,from,to)=>'<span>'+html(label)+'　<b>'+from+'</b> → <b>'+to+'</b></span>';
     line.innerHTML=row(d.label,num(pin.x,9),num(x,9))+
      row(d.axis,num(pin.y,8),num(y,8))+'<span class="figChange">（'+delta+'）</span>';
    }else line.textContent='紫点 '+num(pin.x)+' → '+num(pin.y,8)+'　与紫点相比，纵轴读数'+delta;
   }else line.textContent='';
   pinControl.textContent=ref==null?(compact?'固定此点':'固定此点作对照'):'取消对照';
   pinControl.setAttribute('aria-pressed',String(ref!=null));
  }
  $('.extraFig').innerHTML=scene(d,x,y);
  if(user)record();
 }
 input.oninput=()=>set(Math.round((Number(input.value)-d.min)/d.step));
 box.querySelectorAll('[data-stepx]').forEach(b=>b.onclick=()=>{
  set(idx+Number(b.dataset.stepx));
  if(compact&&b.disabled)input.focus({preventScroll:true});
 });
 if(pinControl)pinControl.onclick=()=>{ref=ref===null?idx:null;set(idx)};
 reset.onclick=()=>{
  if(compact)input.focus({preventScroll:true});
  ref=null;set(initial);
 };
 if(guess)$('[data-predict]').onclick=()=>{
  const from=idx,a=points[from];
  // Prefer a visible step. Vary direction and include plateaus and ties.
  const gap=Math.max(1,Math.floor(end/6));
  let pool=points.map((_,i)=>i).filter(i=>Math.abs(from-i)>=gap);
  if(pool.length>1)pool=pool.filter(i=>i!==lastTarget);
  const target=pool[Math.floor(Math.random()*pool.length)],b=points[target];
  lastTarget=target;
  const sign=direction(a.y,b.y),words=['变小','不变','变大'];
  box.classList.add('guessing');guess.hidden=false;box.dispatchEvent(new Event('trail-change',{bubbles:true}));
  guess.innerHTML=`<div class="figQuiz">${window.CatManga?.face(0,1)||''}<div>
   <b>${html(d.label)}　${num(a.x,9)} → ${num(b.x,9)}</b>
   <p>「${html(d.axis)}」现在是 ${num(a.y,8)}。换到新位置，读数会怎样？</p>
   </div></div><div class="figPick">${words.map((s,j)=>'<button data-guess="'+(j-1)+'">'+s+'</button>').join('')}</div>
   <button data-give-up>回到图上</button>`;
  $('[data-give-up]').onclick=()=>{
   box.classList.remove('guessing');guess.hidden=true;guess.replaceChildren();
   box.dispatchEvent(new Event('trail-change',{bubbles:true}));
   revealControl($('[data-predict]'));
  };
  for(const button of guess.querySelectorAll('[data-guess]'))button.onclick=()=>{
   const hit=+button.dataset.guess===sign;
   box.classList.remove('guessing');ref=from;set(target);
   guess.hidden=false;
   guess.innerHTML=`<div class="figQuiz ${hit?'hit':'miss'}">${window.CatManga?.face(0,hit?2:3)||''}
    <div><b>${hit?'猜对啦！':'再看一眼两点的高度。'}读数${words[sign+1]}</b>
    <p>${num(a.x,9)} → ${num(b.x,9)}　读数 ${num(a.y,8)} → ${num(b.y,8)}</p></div></div>`;
   revealControl(guess);
  };
  revealControl(guess);
 };
 handlePointer(surface,f=>set(chart.nearest(f)));
 set(initial,false);
 // Expose the exact sampled coordinate, including fractional steps.
 return {
  value:()=>!box.classList.contains('guessing')?points[idx].x:null,
  go:x=>set(points.findIndex(p=>p.x===x)),
  label:x=>d.label+' = '+num(x,9),
  snapshot:()=>[d.axis+'  '+num(points[idx].y,8),$('.figNote').textContent]
 };
}
function matrix(m,caption){
 const description=caption?' role="img" aria-label="'+html(caption+'，'+m.map((row,i)=>'第 '+(i+1)+' 行，'+row.join('，')).join('。'))+'"':'';
 return '<div class="matrixGrid"'+description+' style="--nx:'+m[0].length+'">'+m.flat().map(x=>'<span class="'+(x==='黑'?'darkTile':x==='白'?'whiteTile':x==='×'?'holeTile':+x===0?'zeroTile':'')+'">'+html(x)+'</span>').join('')+'</div>';
}
function weigh(a,b,k){
 const delta=Math.sign(a-b)*17;
 let s=`<path d="M180 157L210 50L240 157Z" fill="#568699" stroke="#96dfcb" stroke-width="3"/>`;
 s+=line(78,52+delta,342,52-delta,gold,6)+dot(210,52,9,gold)+dot(210,52,4,'#613558');
 for(let j=0;j<2;j++){
  const x=j?342:78,y=52+(j?-delta:delta),color=k===j?gold:mint;
  s+=line(x,y,x-55,y+64,color,2)+line(x,y,x+55,y+64,color,2)+`<path d="M${x-61} ${y+62}h122q-60 46 -122 0" fill="${color}"/>`;
  s+=label(x,y-12,(j?'② ':'① ')+num(j?b:a),'middle',color,17);
 }
 return svg(s,420,165);
}
function strand(cases,idx,branch){
 const n=cases.length,w=420/n,h=branch?75:57;
 let out='';
 if(branch){
  out+=dot(210,10,8,gold);
  for(let j=0;j<n;j++){
   const x=(j+.5)*w;
   out+=`<path d="M210 10 Q210 24 ${x} 30 L${x} 53" stroke="${j===idx?gold:'#638fac'}" stroke-width="3" fill="none"/>`;
  }
 }else out+=line(w/2,33,420-w/2,33,'#77b1ce',3,'7 5');
 for(let j=0;j<n;j++){
  const x=(j+.5)*w,y=branch?53:33;
  out+=dot(x,y,18,j===idx?gold:'#355677')+label(x,y+5,j+1,'middle',j===idx?'#122744':'#eefbff',16);
 }
 return svg(out,420,h);
}
function makeCases(box,d,record,compact){
 const cases=d.cases,n=cases.length,type=d.type;
 const values=cases.map(c=>c[1]);
 const quantitative=values.every(Number.isFinite);
 const chart=quantitative&&['bars','plot'].includes(type)?graph(values.map((y,x)=>({x,y})),{chart:true,bar:type==='bars'}):null;
 const table=type==='matrix',tiles=type==='tiles';
 const canCompare=!compact||compareTables.has(d.key);
 // The case buttons already show the sequence or branches. When a scene
 // illustrates the objects themselves, a second row of stars adds no detail.
 const hasDiagram=!compact||chart||table||type==='scale'||tiles&&d.key==='2-40';
 const units={'1-3':'%','2-4':' 天','2-40':' 艘','4-9':' 种','4-17':' 枚','4-58':' 种','5-9':' 种抽法','5-33':' 种'};
 let active=0,pinned=null;
 const layout=cases.some(([name,v])=>name.length>9||!table&&String(v).length>12);
 const surface=hasDiagram?'<div class="figSurface"></div>':'';
 const showNumber=!compact||chart||type==='scale';
 const showValue=!table&&(!compact||d.key!=='4-36');
 box.innerHTML=`${compact&&table?'':surface}
  <div class="caseRow ${layout?'wideCases':''}" style="--cases:${n}">${cases.map(([name,v],i)=>
   `<button data-case="${i}" aria-pressed="false">${showNumber?'<small>'+(i+1)+'</small>':''}${html(name)}${showValue?'<strong>'+num(v,7)+(compact?units[d.key]||'':'')+'</strong>':''}</button>`).join('')}</div>
  ${canCompare?'<div class="figCmd"><button data-pin-case aria-pressed="false">固定这一格作对照</button></div>':''}
  ${compact&&table?surface:''}
  ${canCompare?'<div class="casePair" aria-live="polite" hidden></div>':''}
  <div class="extraFig"></div>
  <div class="figNote" aria-live="polite"></div>`;
 const area=box.querySelector('.figSurface');
 const buttons=box.querySelectorAll('[data-case]');
 const pair=box.querySelector('.casePair'),pin=box.querySelector('[data-pin-case]');
 function compare(){
  pin.setAttribute('aria-pressed',String(pinned!==null));
  pin.textContent=pinned===null?(compact?'固定这一组':'固定这一格作对照'):'取消对照';
  buttons.forEach((button,j)=>button.classList.toggle('referenceCase',pinned===j));
  pair.hidden=pinned===null||compact&&pinned===active;
  if(compact)area.hidden=!pair.hidden;
  box.querySelector('.figNote').hidden=pinned!==null&&pinned!==active;
  if(pair.hidden){pair.replaceChildren();return}
  if(pinned===active){pair.textContent='已固定第 '+(pinned+1)+' 格';return}
  const [name,value,why]=cases[pinned];
  // Never subtract different quantities just because both labels contain numbers.
  pair.innerHTML='<div><b>'+(compact?'':'对照 '+(pinned+1)+' · ')+html(name)+'</b>'+
   (table?matrix(value,compact&&'对照'):'<strong>'+num(value,7)+'</strong>')+'<p>'+html(why)+'</p></div>'+
   '<div><b>'+(compact?'':'当前 '+(active+1)+' · ')+html(cases[active][0])+'</b>'+
   (table?matrix(cases[active][1],compact&&'当前'):'<strong>'+num(cases[active][1],7)+'</strong>')+'<p>'+html(cases[active][2])+'</p></div>';
 }
 if(pin)pin.onclick=()=>{pinned=pinned===null?active:null;compare();record()};
 function set(i,user=true){
  active=i;
  const [name,v,why]=cases[i];
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
  if(area){
   if(chart)area.innerHTML=chart.draw(i);
   else if(table)area.innerHTML=matrix(v,compact&&name);
   else if(tiles){
    const size=Math.max(...values);
    area.innerHTML='<div class="tileSet" style="--columns:'+Math.min(5,size)+'">'+Array.from({length:size},(_,j)=>'<i class="'+(j<v?'on':'')+'">'+glyph(j<v?'star':'coin')+'</i>').join('')+'</div>'+
     (compact?'':'<div class="tileTotal">'+html(name)+'　<b>× '+num(v)+'</b></div>');
   }else if(type==='scale'&&n===2&&quantitative)area.innerHTML=weigh(values[0],values[1],i);
   else area.innerHTML=strand(cases,i,type!=='flow');
  }
  box.querySelector('.extraFig').innerHTML=scene(d,i,v,compact);
  box.querySelector('.figNote').textContent=why;
  if(pin)compare();
  if(user)record();
 }
 buttons.forEach((b,i)=>b.onclick=()=>set(i));
 if(chart){area.classList.add('touchPlot');handlePointer(area,f=>set(chart.nearest(f)))}
 else if(area&&!table&&!tiles)area.onclick=e=>{
  const r=area.querySelector('svg').getBoundingClientRect();
  set(Math.max(0,Math.min(n-1,Math.floor(n*(e.clientX-r.left)/r.width))));
 };
 set(0,false);
 return {
  value:()=>active,go:i=>set(i),
  label:i=>'第 '+(i+1)+' 格 · '+cases[i][0],
  snapshot:()=>[table?cases[active][1].map(row=>row.join(' ')).join('\n'):String(quantitative?num(values[active],7):values[active]),cases[active][2]]
 };
}
function draw(host,q,{compact=false}={}){
 const d=window.CatFigures.data.get(q.key);
 host.innerHTML=`<div class="demoHead">${glyph('bulb')}${html(d.title)}</div><div class="figApp${compact?' compactFig':''}"></div>`;
 const record=()=>{
  window.CatMedals?.event('explore',q.key);
  host.dispatchEvent(new Event('trail-change',{bubbles:true}));
 };
 return (d.type==='range'?makeRange:makeCases)(host.querySelector('.figApp'),d,record,compact);
}
window.CatDiagrams={draw};

// Extra manipulable sketches for problems where the object itself clarifies the math.
function scene(d,x,y,compact=false){
 const key=d.key;
 const strip=(title,body)=>'<div class="miniScene"><b>'+html(title)+'</b>'+body+'</div>';
 const row=(a,check)=>'<div class="pickGrid">'+a.map((v,i)=>'<i class="'+(check(i)?'lit':'')+'">'+v+'</i>').join('')+'</div>';
 const bar=(n,col,txt)=>'<i style="width:'+n+'%;background:'+col+'">'+html(txt)+'</i>';
 const split=(a,b,aText,bText)=>'<div class="splitLine">'+bar(a,mint,'')+bar(b,gold,'')+'</div><div class="splitCaption"><b>'+html(aText)+'</b><b>'+html(bText)+'</b></div>';
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 if(compact&&key==='4-17'){
  const badges=[['金'],['银','银','金'],['金','银','银','金']][x];
  return '<div class="figBadges">'+badges.map(v=>'<b'+(v==='银'?' class="silver"':'')+'>'+v+'</b>').join('')+'</div>';
 }
 if(compact&&key==='5-33'){
  // Each cell is one of the 16 equally likely ordered dice outcomes.
  return '<div class="figDice">'+repeat(16,i=>{
   const a=1+Math.floor(i/4),b=1+i%4,sum=a+b;
   const match=x===0?sum===8:x===1?sum===5:sum!==8&&sum!==5;
   return '<span'+(match?' class="lit"':'')+'>'+a+'＋'+b+'</span>';
  })+'</div>';
 }
 if(key==='2-35'||key==='2-50'){
  const legs=key==='2-35'?[-3,1,-2,6,-2]:[-3,1,-2,4],n=legs.length;
  let fuel=0,halt=false;
  const trail=repeat(n+1,i=>{
   const j=(x+i)%n;
   if(i)fuel+=legs[(j+n-1)%n];
   const tag=halt?'—':fuel+' 升',color=halt?'#7590a9':fuel<0?'#ff9e96':mint;
   if(fuel<0)halt=true;
   const u=37+i*345/n;
   return (i?line(u-345/n,30,u,30,color,2,'5 3'):'')+dot(u,30,19,color)+label(u,36,j+1,'middle','#102540',17)+label(u,74,tag,'middle',color,15);
  });
  return strip('从 '+(x%n+1)+' 号岛空箱出发 · 抵达下一岛时的余油',svg(trail,420,88));
 }
 if(key==='2-3'){
  const right=[[1,3],[3],[3,8,12],[8,12],[1,3,8,12]][x];
  const bank=r=>'<div class="bankCats">'+[1,3,8,12].filter(k=>right.includes(k)===r).map(i=>'<span>'+glyph('cat')+i+'</span>').join('')+(r===(x%2===0)?glyph('bulb'):'')+'</div>';
  return strip('走完这一步 · 已用 '+y+'钟','<div class="catBridge">'+bank(false)+'<div>'+(x%2?'←':'→')+'</div>'+bank(true)+'</div>');
 }
 if(key==='2-4'){
  const options=['3/1','3/2','3/3','4/1','4/4','5/2','5/3','5/4','5/5'];
  return strip('还可能靠岸的日期（月 / 日）',row(options,i=>x===0||x===1&&i<5||x===2&&[1,2,4].includes(i)||x===3&&i===4));
 }
 if(key==='2-6'){
  const amount=[Math.max(0,48-2*x),y];
  return strip('橙色部分已消耗 · 长度表示燃烧量',amount.map((v,i)=>'<div class="burnRow">'+(i?'乙':'甲')+'<div class="splitLine">'+bar(100-v/48*100,'#fc966a','')+bar(v/48*100,mint,'')+'</div><span>剩 '+v+'</span></div>').join(''));
 }
 if(key==='2-16')return strip('走进仓库的那一刻','<div class="glowRow">'+['亮灯','余温','冷灯'].map((s,i)=>'<i class="'+(x===i?'lit':'')+'">'+glyph('bulb')+s+'</i>').join('')+'</div>');
 if(key==='3-7'){
  const side=Math.sqrt(Math.max(0,y))*28,cx=90+x*31;
  return strip('左边是切面位置，右边是正方形截面',svg(`<circle cx="90" cy="73" r="62" fill="#295474" stroke="#83dfcf" stroke-width="2"/>`+line(cx,73-side*31/56,cx,73+side*31/56,gold,4)+line(90,73,90,73,'#fff',3)+`<rect x="${295-side/2}" y="${73-side/2}" width="${side}" height="${side}" fill="#386778" stroke="${gold}" stroke-width="3"/>`+label(90,158,'x = '+num(x))+label(295,158,'面积 '+num(y)),405,166));
 }
 if(key==='3-16')return strip('两块配重始终合计 12',split((12-x)*100/12,x*100/12,'x = '+num(12-x),'y = '+num(x)));
 if(key==='3-43'){
  const sx=204+x*20;return strip('锚点移动时，垂直距离保持不变',svg(line(26,120,392,120)+line(204,20,204,120,mint,2,'4 3')+line(204,20,sx,120,gold,3)+line(204,110,214,110)+line(214,110,214,120)+dot(sx,120,5,gold)+dot(204,20,5,mint)+label(x<0?222:186,75,'5')+label(sx,147,num(x))+label(205,166,'锚绳长 '+num(y)),420,175));
 }
 if(key==='4-23')return strip('每格代表珍珠的一种藏法，第一箱是你的初选',row(['初选箱','另箱甲','另箱乙','另箱丙'],i=>x===0?i===0:i!==0));
 if(key==='4-35'){
  const k=140*x/30;
  return strip('横纵轴是两只猫的到达时间 · 绿色区域能见到面',svg(`<rect x="128" y="9" width="140" height="140" fill="#50374e" stroke="#df98a1"/><polygon points="128,149 128,${149-k} ${268-k},9 268,9 268,${9+k} ${128+k},149" fill="#357c77" stroke="#86facc" stroke-width="2"/>`+line(128,149,268,9,gold,1.5,'4 3')+label(114,22,'30','end')+label(120,163,'0')+label(270,165,'30')+label(341,77,num(100*y,4)+'%','middle',mint,19)+label(341,101,'能碰面'),410,175));
 }
 if(key==='4-36'){
  const cuts=[[.65,.85],[.15,.35],[.15,.85],[.34,.67]][x],L=[cuts[0],cuts[1]-cuts[0],1-cuts[1]];
  return strip('试切一根绳 · 三段长度占比','<div class="splitLine rope">'+L.map((v,i)=>bar(v*100,[mint,gold,purple][i],Math.round(100*v)+'%')).join('')+'</div>');
 }
 if(key==='4-51')return strip('亮起的泊位满足当前条件',row([1,2,3,4,5,6,7,8],i=>[[2,4],[5,7],[6,8],[1,3]][x].includes(i+1)));
 if(key==='4-58')return strip('哪只箱子能让验箱员看到金鱼？',row([...d.cases[x][0]],i=>d.cases[x][0][i]==='金'));
 if(key==='5-1')return strip('第 '+x+' 天的天气',split(100*(1-y),100*y,'晴 '+num(100*(1-y),4)+'%','雾 '+num(100*y,4)+'%'));
 if(key==='5-10')return strip('从 '+x+' 出发，两条路机会相同',svg(line(210,30,100,91)+line(210,30,320,91)+dot(210,26,22,'#694d39')+label(210,32,x,'middle',gold,18)+label(115,55,'向左')+label(305,55,'向右')+label(98,114,'('+num(x-1)+')² = '+num((x-1)**2),'middle',mint,20)+label(322,114,'('+num(x+1)+')² = '+num((x+1)**2),'middle',mint,20),420,130));
 if(key==='7-5')return strip('五笔窗口 · 移走最早的 9 币',row(['9 出窗','原四笔共 51','加入 '+x],i=>i>0));
 if(key==='7-12')return strip('候选区间的长度 · 每次只留一半','<div class="lightStrip">'+repeat(32,i=>'<i class="'+(i<y?'lit':'')+'"></i>')+'</div>');
 if(key==='7-17')return strip('先取八箱，再拿走一箱',row(Array(8).fill(x),i=>i<7));
 if(key==='7-46')return strip('翻倍探灯 · 首个亮起的探测点为 '+y,row([1,2,4,8,16,32,64],i=>2**i===y));
 if(key==='1-1')return strip('三类题里，哪些练过了？',row(['定价','统计','算法'],j=>j<y));
 if(key==='1-3'){
  const paths=[[-1,-2],[-1,0],[1,0],[1,2]];
  const roads=paths.map(([a,b],i)=>{
   const live=x===1||x===0&&b!==0||x===2&&b===0;
   const col=live?(b===0?gold:mint):'#324461';
   return line(38,85,170,85+a*35,col,live?3:1)+line(170,85+a*35,321,85+b*35,col,live?3:1)+dot(321,85+b*35,6,col);
  });
  return strip('亮线是可能的路线，金色表示走回原点',svg(roads.join('')+dot(38,85,6,gold)+label(38,110,'出发')+label(364,21,'左两格')+label(364,90,'原点')+label(364,160,'右两格'),420,177));
 }
 if(key==='2-14'){
  const lock=(cx,txt,c)=>`<path d="M${cx-12} 41v-9a12 12 0 0 1 24 0v9" stroke="${c}" stroke-width="6" fill="none"/><rect x="${cx-22}" y="41" width="44" height="39" rx="5" fill="${c}"/>`+label(cx,67,txt,'middle','#12324a',18);
  return strip('每次过河，箱子上都有锁',svg(`<rect x="129" y="30" width="162" height="64" fill="#825241" stroke="#ba8658" stroke-width="3" rx="7"/>`+line(129,56,291,56,'#d8953f',3)+(x<2?lock(175,'甲',gold):'')+(x>0?lock(245,'乙',mint):'')+label(48,61,'甲岸')+label(372,61,'乙岸')+label(210,120,x===1?'← 返回甲岸':'寄到乙岸 →','middle',gold,17),420,128));
 }
 if(key==='2-19'||key==='2-52'){
  const answers=key==='2-19'?['全虾','混装','全蟹']:x===0?['全虾','混装','全蟹']:x===1?['全蟹','全虾','混装']:['？','？','非全虾'];
  return strip('上方是错标签，下方是实际内容',svg(repeat(3,i=>{
   const u=77+133*i,known=key==='2-52'||i<=x;
   return label(u,23,['混装','全蟹','全虾'][i],'middle','#fba899',17)+line(u-22,16,u+22,16,'#ff9999',2)+`<path d="M${u-54} 38h108l-9 55h-90Z" fill="#735142" stroke="#d8a979" stroke-width="3"/>`+label(u,74,known?answers[i]:'？','middle',gold,19);
  }),420,106));
 }
 if(key==='2-25'){
  const colors=['#ff9582',gold,mint,'#72afff',purple];
  return strip('每列一种颜色 · 按最分散的情况摆旗',svg(repeat(5,i=>{
   const u=28+80*i,n=Number(y[i]);
   return line(u,8,u,102,'#c3d6e6',3)+repeat(n,j=>`<path d="M${u} ${8+j*32}h49l-11 12 11 12h-49Z" fill="${colors[i]}"/>`)+label(u+20,124,n,'middle',colors[i],17);
  }),420,132));
 }
 if(key==='2-32'){
  return strip('颜色变了，水母总数仍然是 21',svg(y.split(' · ').map((v,i)=>label(32,24+34*i,['红','绿','蓝'][i])+repeat(+v,j=>dot(74+30*j,19+34*i,10,['#fe907d',mint,'#87bfff'][i]))).join(''),420,107));
 }
 if(key==='2-43')return strip('灯的两种状态分别传递线索',row(['亮着','熄灭','发热','凉的'],i=>i===(x%2)||i===2+Math.floor(x/2)));
 if(key==='2-49')return strip('报告的总余数是 1，缺哪一顶帽子？',row(['红 0','白 1','蓝 2'],i=>i===(4-x)%3));
 if(key==='4-2')return strip('再挂一面旗，哪些情况会赢？',row(['补红旗','补蓝旗'],i=>x===0||x===1&&i===0));
 if(key==='4-4')return strip('用 6 号座代表中间的一张空座',row(Array.from({length:12},(_,i)=>i+1),i=>i===[0,5,11][x]));
 if(key==='4-10')return strip('选中的猫都不会这项技能，连线代表缺这项技能的搭档',svg(repeat(x+1,i=>repeat(i,j=>i-j===1?line(56+i*76,44,56+j*76,44,gold,5):'<path d="M56 44Q132 -31 208 44" fill="none" stroke="#ffd374" stroke-width="3"/>'))+repeat(5,i=>dot(56+i*76,44,23,i<=x?gold:'#406483')+label(56+i*76,50,i+1,'middle',i<=x?'#1f2b3b':'#fff',17)),420,87));
 if(key==='5-2'||key==='5-58'){
  const four=key==='5-58',ports=four?['甲','乙','丙','丁']:['甲','乙','丙'];
  const next=four?[[1,3],[2],[1],[3]]:[[1,2],[0],[2]];
  const future=new Set(next[x].flatMap(j=>next[j]));
  const steps=[[x],next[x],Array.from(future)];
  return strip('亮起的港口表示这一步可能到达的地方',svg(repeat(3,j=>label(76,29+j*41,['出发','一步后','两步后'][j])+repeat(ports.length,i=>{
   const u=155+i*72,v=24+j*41,on=steps[j].includes(i);
   return dot(u,v,18,on?(i===x?gold:mint):'#294562')+label(u,v+6,ports[i],'middle',on?'#172842':'#a8c7e7',17);
  })),420,132));
 }
 if(key==='5-5'||key==='5-6'){
  const s=d.cases[x][0].split('＋').join(''),target=key==='5-5'?'红蓝红':'红蓝蓝';
  const lights=(word,v)=>repeat(word.length,i=>dot(166+81*i,v,17,word[i]==='红'?'#ee826c':'#71b9ff')+label(166+81*i,v+5,word[i],'middle','#092139',15));
  return strip('上排是要凑齐的灯号，下排是刚看到的灯号',svg(label(80,32,'目标')+lights(target,27)+label(80,81,'实际')+lights(s,76),420,107));
 }
 if(key==='7-2'||key==='7-38'){
  const pair=y.split('，');
  return strip('两个寄存器里的内容',svg(repeat(2,i=>{
   const u=114+i*192;
   return label(u,19,i?'y':'x')+`<rect x="${u-82}" y="30" width="164" height="48" rx="7" fill="#284864"/>`+label(u,61,pair[i],'middle',i?gold:mint,20)+(key==='7-2'?label(u,106,(+pair[i]).toString(2).padStart(4,'0').split('').join(' '),'middle','#bdeaff',18):'');
  }),420,key==='7-2'?117:94));
 }
 if(key==='7-4')return strip('从左到右，亮起的是已经用过的系数',row(['3','−2','＋5','−4'],i=>i<=x));
 if(key==='7-19')return strip('四种结果等可能，每格占 1/4',row(['正正','正反','反正','反反'],i=>i===x));

 if(key==='2-5'){
  const tickets=(n,cy,c)=>repeat(n,i=>{
   const px=30+i*21,off=i<2*x;
   return `<rect x="${px}" y="${cy}" width="16" height="23" rx="3" fill="${off?'#35526b':c}"/>`+
    (off?line(px+3,cy+18,px+13,cy+5,'#9db4c6',2):i%2===0?line(px,cy+27,px+37,cy+27,c,2):'');
  });
  return strip('灰色是作废的票 · 每条短线连起一对',svg(tickets(14,10,'#77c6ff')+tickets(10,55,'#f5ecd5')+label(369,28,(7-x)+' 对','middle','#77c6ff',17)+label(369,73,(5-x)+' 对','middle','#f5ecd5',17),420,96));
 }
 if(key==='2-28'){
  const a=50,b=10,w=132,c=a+w/2,h=b+w/2;
  const corners=[[a,b],[a+w,b],[a,b+w],[a+w,b+w]];
  const ps=x?[...corners,[c,h]]:[[71,32],[151,47],[82,107],[126,87],[172,130]];
  let s=`<rect x="${a}" y="${b}" width="${w}" height="${w}" fill="#23425e" stroke="#83dfcf" stroke-width="2"/>`;
  if(!x)s+='<rect x="116" y="76" width="66" height="66" fill="#765832"/>';
  s+=line(a,h,a+w,h,'#8fa5be',2,'5 4')+line(c,b,c,b+w,'#8fa5be',2,'5 4');
  s+=x?corners.map(([u,v])=>line(u,v,c,h,gold,2)).join(''):line(c,h,a+w,b+w,gold,2,'4 3');
  s+=ps.map(([u,v],i)=>dot(u,v,5.3,i>=3&&!x||i===4?gold:mint)).join('');
  return strip(x?'试把四点放在角上，一点放在中心':'把正方形分成四格，看哪一格放了两点',svg(s+label(294,52,x?'中心到任一角':'小格最长的对角线','middle',mint,16)+label(294,83,'3√2 米','middle',gold,23)+label(294,114,x?'最近的一对也这么远':'同格两点不会更远','middle','#deecfa',16),410,155));
 }
 if(key==='2-33'){
  const cell=i=>{const a=i<x,k=a?i:i-x,n=a?x:12-x;return [108+(k-(n-1)/2)*18,a?17:75]};
  let s='';
  for(let i=0;i<x;i++)for(let j=x;j<12;j++)s+=line(...cell(i),...cell(j),i%2?mint:purple,1,'3 4');
  s+=repeat(12,i=>{const [u,v]=cell(i);return dot(u,v,8.8,'#10253a')+dot(u,v,7.2,i<x?mint:gold);});
  return strip('两种颜色代表两堆 · 每条虚线是一对刚拆开的金币',svg(s+label(285,31,x+' × '+(12-x)+' ＝ '+y,'middle',gold,22)+label(285,66,'这次拆开 '+y+' 对','middle','#deecfa',16),400,96));
 }
 if(key==='2-45'){
  const cx=105,cy=91,r=81,colors=[gold,mint,purple],u=Math.cos(Math.PI/12),v=Math.sin(Math.PI/12);
  let s=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#243a58" stroke="#81a4c2" stroke-width="3"/>`;
  for(const offset of [-31,31]){
   const dx=Math.sqrt(r*r-offset*offset),px=cx-offset*v,py=cy+offset*u;
   s+=line(px-u*dx,py-v*dx,px+u*dx,py+v*dx,'#97aec4',1.8,'4 3');
  }
  s+=repeat(12,i=>{
   const t=i*Math.PI/6,k=i>=5&&i<=8?0:i>=11||i<3?1:2,px=cx+64*Math.sin(t),py=cy-64*Math.cos(t);
   return (k===x?dot(px,py,14,colors[k]):'')+label(px,py+5,i||12,'middle',k===x?'#172b44':colors[k],16);
  });
  return strip('两条分割线平行，每块的数字加起来都是 26',svg(s+label(300,63,['下方圆弧','上方圆弧','中间两段'][x],'middle',colors[x],18)+label(300,99,['5＋6＋7＋8','11＋12＋1＋2','3＋4＋9＋10'][x],'middle','#f8f1d6',19)+label(300,131,'＝ 26','middle',colors[x],20),410,184));
 }
 if(key==='2-47'){
  const enough=y>=2;
  let s=`<circle cx="106" cy="85" r="${x*52}" fill="#376b72" stroke="${gold}" stroke-width="2"/><rect x="54" y="33" width="104" height="104" fill="none" stroke="#e0ebf7" stroke-width="2"/>`;
  s+=line(106,85,158,33,gold,2,'4 3')+dot(106,85,4,gold)+[[54,33],[54,137],[158,33],[158,137]].map(([a,b])=>dot(a,b,5,enough?mint:'#ff8985')).join('');
  return strip('放大其中一个 2 米见方的小格',svg(s+label(296,51,'中心到角约 1.414 米','middle','#e0ebf7',16)+label(296,84,'光斑半径 '+num(x)+' 米','middle',gold,17)+label(296,119,enough?'四角都在光内':'角落还在光外','middle',enough?mint:'#ff9c96',18),414,170));
 }
 if(key==='2-59'){
  const coins=(n,front,cy,flipped=false)=>repeat(n,i=>{
   const up=flipped?i>=n-front:i<front;
   const px=24+(i%12)*17,py=cy+Math.floor(i/12)*17;
   return dot(px,py,7,up?gold:'#3b5a79')+(up?line(px,py-3,px,py+3,'#896821',2):'');
  });
  return strip('只看拿出的那一堆 · 金色表示正面朝上',svg(coins(x,4,13)+coins(x,y,63,true)+label(307,30,'翻前 4 枚正面','middle','#ecf5ff',16)+label(307,75,'翻后 '+y+' 枚正面','middle',gold,16)+label(205,116,'留在原地的另一堆，正面恒为 9 枚','middle',mint,16),408,127));
 }
 if(key==='3-11'){
  const yy=151-67*x,xx=24+67*x;
  let s='<path d="M24 151H158V17Z" fill="#245a6b" stroke="#86e7d4" stroke-width="2"/>';
  s+=line(24,151,24,10)+line(24,151,181,151)+line(24,yy,xx,yy,'#a2c7e6',1.5,'4 3');
  s+=line(xx,yy,158,yy,gold,4)+dot(xx,yy,4,gold)+dot(158,yy,4,gold);
  s+=label(12,157,'0')+label(158,170,'2')+label(12,21,'2')+label(40,16,'y')+label(180,170,'x');
  return strip('沿着三角帆移动金色横条',svg(s+label(299,48,'左端 x＝'+num(x),'middle',mint,17)+label(299,81,'右端 x＝2','middle','#e0ebf7',17)+label(299,118,'横条长 '+num(2-x),'middle',gold,20),416,178));
 }
 if(key==='3-12'){
  const rings=repeat(26,i=>{
   const r=(26-i)*2.9,heat=Math.exp(-2*(r/30)**2);
   return dot(100,84,r,'rgb('+Math.round(29+226*heat)+','+Math.round(52+183*heat)+','+Math.round(81+99*heat)+')');
  });
  const r=x*30;
  return strip('星云越靠外越暗，圈内的累计亮度仍在增加',svg(rings+`<circle cx="100" cy="84" r="${r}" fill="none" stroke="${gold}" stroke-width="2"/>`+line(100,84,100+r,84,gold,2)+dot(100,84,3,'#473329')+dot(100+r,84,3,gold)+label(292,53,'半径 '+num(x),'middle','#e0ebf7',17)+label(292,89,'圈内占 '+num(100*(1-Math.exp(-2*x*x)),7)+'%','middle',gold,18)+label(292,122,'周长 '+num(2*Math.PI*x,4),'middle',mint,16),406,169));
 }
 if(key==='3-21'){
  const X=90,Y=115,k=16,px=X+k*x,py=Y-2*k*x;
  let s=line(X-k*1.15,Y+2*k*1.15,X+k*3.3,Y-2*k*3.3,'#8cabcd',2,'4 3')+line(X,Y,X+5*k,Y,mint,3);
  s+=line(X,Y,px,py,gold,4)+line(px,py,X+5*k,Y,purple,3);
  if(Math.abs(x-1)<1e-8)s+='<path d="M102 91L110 95L114 87" fill="none" stroke="#f5f9ff" stroke-width="1.8"/>';
  s+=dot(X,Y,4,'#fff')+dot(X+5*k,Y,5,mint)+dot(px,py,5,gold)+label(170,137,'(5,0)','middle',mint,15);
  return strip('沿着虚线移动金点，让紫线最短',svg(s+label(305,36,'青色 · 原风速','middle',mint,16)+label(305,67,'金色 · 试选向量','middle',gold,16)+label(305,98,'紫色 · 剩余风速','middle',purple,16)+label(305,134,'剩余长度 '+num(Math.sqrt(y),4),'middle','#e0ebf7',17),414,164));
 }
 if(key==='3-23'){
  let s=line(30,159,207,159)+line(30,159,30,6)+line(30,159,192,159-57*x,mint,3);
  s+=[2,3,6].map((v,i)=>{
   const px=30+54*(i+1),py=159-19*v,fy=159-19*x*(i+1);
   return line(px,py,px,fy,gold,3)+dot(px,fy,3,mint)+dot(px,py,5,gold)+label(px,176,i+1);
  }).join('');
  return strip('青线是拟合直线，金色竖线是纵向误差',svg(s+label(14,164,'0')+label(14,50,'6')+label(307,54,'误差平方和','middle','#e0ebf7',17)+label(307,91,num(y,5),'middle',gold,23)+label(307,133,'最优斜率 13/7','middle',mint,16),410,185));
 }
 if(key==='3-25'){
  const pts=x?[[45,154],[97,50],[175,24],[123,128]]:[[45,154],[71,154],[71,128],[45,128]];
  const s=repeat(6,i=>line(45,154-26*i,175,154-26*i,'#365471',1)+line(45+26*i,24,45+26*i,154,'#365471',1))+
   `<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="#397a78" fill-opacity=".75" stroke="${mint}" stroke-width="2"/>`+
   line(...pts[0],...pts[1],gold,3)+line(...pts[0],...pts[3],purple,3)+dot(...pts[0],4,'#eef8ff')+dot(...pts[1],4,gold)+dot(...pts[3],4,purple);
  return strip('每个小格面积为 1，看看单位方块的形状',svg(s+label(291,49,x?'第一列 (2,4)':'第一列 (1,0)','middle',gold,16)+label(291,83,x?'第二列 (3,1)':'第二列 (0,1)','middle',purple,16)+label(291,125,x?'新面积 10':'原面积 1','middle',mint,19),406,170));
 }
 if(key==='3-35'){
  const t=x*Math.PI/180,px=36+95*Math.cos(t),py=119-95*Math.sin(t),cy=119-95*Math.tan(t);
  const s='<path d="M36 24A95 95 0 0 1 131 119" fill="none" stroke="#56829a" stroke-width="2"/>'+line(36,119,161,119)+line(36,119,36,10)+line(131,cy,131,119,purple,3)+line(36,119,131,cy,gold,3)+dot(36,119,4,mint)+dot(px,py,4,mint)+dot(131,cy,4,gold)+label(84,140,'1');
  return strip('单位圆上转动一根光线，延长到竖直切线',svg(s+label(281,44,'斜边 sec θ ≈ '+num(1/Math.cos(t),4),'middle',gold,16)+label(281,77,'竖边 tan θ ≈ '+num(Math.tan(t),4),'middle',purple,16)+label(281,114,'两边相加后再取对数','middle','#deeafb',16),412,151));
 }
 if(key==='3-36'){
  const h=20*Math.sqrt(Math.max(0,9-x*x)),cy=76-20*x;
  const s='<circle cx="90" cy="76" r="60" fill="#285067" stroke="#78dfcb" stroke-width="2"/>'+line(90,10,90,142,'#9cbbd4',1.5,'4 4')+line(90-h,cy,90+h,cy,gold,4)+dot(90+h,cy,3,gold)+dot(90-h,cy,3,gold)+
   `<rect x="${295-h}" y="${76-h}" width="${2*h}" height="${2*h}" stroke="${gold}" stroke-width="2" fill="#386c77"/>`+dot(295,76,3,mint);
  return strip('同一高度，两根圆管在各自方向上都截出等长的弦',svg(s+label(90,163,'高度 '+num(x)+' 米','middle',mint,16)+label(295,163,'截面边长 '+num(h/10,4)+' 米','middle',gold,16),410,175));
 }
 if(key==='3-39'||key==='3-72'){
  const angle=x*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle),unit=key.endsWith('-39'),px=102+67*c,py=90-67*s;
  let pic='<circle cx="102" cy="90" r="67" fill="#1b3856" stroke="#72afbd" stroke-width="2"/>'+line(22,90,182,90)+line(102,11,102,169);
  if(!unit)pic+=line(52,140,152,40,purple,2,'4 3')+line(52,40,152,140,purple,2,'4 3');
  pic+=line(px,90,px,py,mint,1.7,'4 3')+line(102,90,px,py,gold,3)+dot(px,py,5,gold)+dot(102,90,3,'#edf4fa')+label(186,95,'1')+label(102,15,unit?'i':'1');
  return strip(unit?'金点绕单位圆移动，朝正上方时就是 i':'虚线是两条特征方向，金色线段长度恒为 1',svg(pic+label(308,45,'角度 '+x+'°','middle',gold,18)+label(308,84,(unit?'实部 ':'横分量 ')+num(Math.abs(c)<1e-10?0:c,4),'middle',mint,16)+label(308,118,(unit?'虚部 ':'纵分量 ')+num(Math.abs(s)<1e-10?0:s,4),'middle',mint,16),410,179));
 }

 if(key==='4-1'){
  const ink=['#9bbdfa','#f7b476',purple,mint],names=['只有雾','只检修','两者都有','准点'];
  const qty=[30-x,20-x,x,50+x];
  const marks=repeat(100,i=>dot(19+(i%10)*14,14+Math.floor(i/10)*14,5.5,ink[i<30-x?0:i<50-2*x?1:i<50-x?2:3]));
  return strip('按 100 次出航折算 · 每点代表一次',svg(marks+repeat(4,i=>dot(215,25+i*35,7,ink[i])+label(235,31+i*35,names[i],'start',ink[i],17)+label(374,31+i*35,qty[i],'end',ink[i],18)),405,156));
 }
 if(key==='4-5'||key==='4-52'){
  const n=key==='4-5'?x:4,p=key==='4-5'?.5:x;
  const point=(r,a)=>[108+r*Math.sin(a),86-r*Math.cos(a)];
  const end=point(69,2*Math.PI*p);
  const arc='<path d="M108 86 L108 17 A69 69 0 0 1 '+end.join(' ')+' Z" fill="#195854" stroke="'+mint+'" stroke-width="2"/>';
  const spacing=2*69*Math.sin(Math.PI*p/n);
  const floats=repeat(n,i=>dot(...point(69,2*Math.PI*p*i/n),Math.min(i?4.6:6,.42*spacing),i?mint:gold));
  return strip('一种成功的布网位置 · 金点是起点',svg(dot(108,86,71,'#263f66')+arc+floats+label(292,54,n+' 个浮标','middle',gold,18)+label(292,87,'网宽 '+num(p*100,4)+'% 圆周','middle',mint,16)+label(292,119,'指定起点后，另 '+(n-1)+' 个入网'),408,170));
 }
 if(key==='4-9'){
  const sizes=[[1,1,1,1,1,1,1],[1,3,1,1,1],[3,1,3]][x];
  let k=0;
  const steps=repeat(8,i=>line(20+i*51,133-i*13,62+i*51,133-i*13,'#78a2c9',4)+label(41+i*51,154-i*13,i));
  const jumps=sizes.map(j=>{
   const a=41+k*51,b=133-k*13;k+=j;
   return '<path d="M'+a+' '+(b-6)+' q'+(25.5*j)+' '+(-24-13*j)+' '+(51*j)+' '+(-13*j)+'" fill="none" stroke="'+(j===3?gold:mint)+'" stroke-width="3"/>'+dot(41+k*51,127-k*13,4,j===3?gold:mint);
  }).join('');
  return strip('示例跳法 · 金色跳三级，绿色跳一级',svg(steps+jumps,430,162));
 }
 if(key==='4-20'){
  const rank=[[1,2,3],[1,3,2],[3,1,2]][x];
  return strip('按远近摆落点 · 数字是投掷顺序',svg(dot(103,84,78,'#32507b')+dot(103,84,53,'#456999')+dot(103,84,28,'#6a547c')+dot(103,84,6,'#fff2c0')+rank.map((v,i)=>{
   const [a,b]=[[122,84],[79,51],[65,137]][i],c=[gold,purple,mint][v-1];
   return dot(a,b,12,c)+label(a,b+5,v,'middle','#11253f',16)+label(290,51+i*39,['最近','居中','最远'][i]+'　 第 '+v+' 投','middle',c,17);
  }).join(''),410,171));
 }
 if(key==='4-29'){
  const start=x?5:2;
  const pos=(i,r=62)=>[106+r*Math.sin(Math.PI*i/4),88-r*Math.cos(Math.PI*i/4)];
  const spin=repeat(8,i=>{
   const [a,b]=pos(i);
   return dot(a,b,16,i>=6?'#e47b68':i===start?gold:'#386d7a')+label(a,b+5,i>=6?'辣':i===start?'起':'普','middle',i===start?'#19283d':'#fff6df',14);
  });
  const [a,b]=pos(start,38),[u,v]=pos(start+1,38);
  return strip('转盘示例 · 沿顺时针前进一格',svg(spin+line(a,b,u,v,gold,3)+dot(u,v,5,gold)+label(299,75,x?'跨入芥末区':'仍然安全','middle',x?'#ffac99':mint,19)+label(299,108,x?'危险起点只有这一个':'五个安全起点之一'),411,178));
 }
 if(key==='4-31'||key==='4-64'){
  const capacity=key==='4-31'?8:6;
  const boxes=repeat(capacity,i=>{
   const a=32+i*356/capacity,w=356/capacity-5;
   return '<rect x="'+a+'" y="13" width="'+w+'" height="40" rx="7" stroke="#79bde9" stroke-width="2" fill="'+(x>i?'#5ac6d1':'#203859')+'"/>'+label(a+w/2,39,i+1,'middle',x>i?'#133449':'#94b5d1',16);
  });
  return strip('冰仓里现有 '+x+' 箱 · 亮色表示有冰',svg(boxes+label(31,81,'空仓','start')+label(210,81,key==='4-31'?'增加和减少各一半':'增加 1/3，减少 2/3','middle',gold,16)+label(384,81,'满仓','end'),420,95));
 }
 if(key==='4-44'){
  const k=142*(1-x);
  return strip('前两杯水量的组合 · 绿色三角形不溢出',svg('<rect x="39" y="10" width="142" height="142" fill="#35466d" stroke="#91b8dc"/><polygon points="39,152 39,'+(152-k)+' '+(39+k)+',152" fill="#2e796f" stroke="'+mint+'" stroke-width="2"/>'+label(27,23,'1')+label(27,159,'0')+label(181,170,'1')+label(303,55,'剩余 '+num(1-x)+' 升','middle',gold,17)+label(303,92,'合格面积','middle',mint,15)+label(303,121,num(y),'middle',mint,19),410,178));
 }
 if(key==='5-24'){
  const zone=x===0?'M107 88 L107 12 A76 76 0 0 1 107 164 Z':'M107 88 L160.74 141.74 A76 76 0 0 1 107 164 Z';
  return strip('横轴是前三分钟增量，纵轴是后三分钟增量',svg(dot(107,88,76,'#253e60')+'<path d="'+zone+'" fill="#23776f" stroke="'+mint+'" stroke-width="2"/>'+line(21,88,193,88,'#7fadd1')+line(107,3,107,171,'#7fadd1')+line(48,29,166,147,gold,2,'4 3')+label(299,52,x?'x > 0 且 y < −x':'x > 0','middle',gold,18)+label(299,89,x?'45° / 360°':'180° / 360°','middle',mint,18)+label(299,124,'金色虚线为 y = −x'),414,177));
 }


 if(key==='6-8'){
  const arm=(a,k,price,col)=>line(90,69,250,a,col,1+6*k/100)+dot(250,a,24,col)+label(250,a+6,price,'middle','#132441',18)+label(298,a+6,k+'%','start',col,18);
  return strip('上涨和下跌各有多大机会？',svg(arm(30,x,30,mint)+arm(108,100-x,15,gold)+dot(90,69,26,purple)+label(90,75,20,'middle','#132441',18)+label(209,162,'股票均值 '+num(y)+'　存款 21','middle','#fff2c6',17),420,172));
 }
 if(key==='6-24'){
  const price=v=>40+(v-30)*8.5;
  return strip('43 和 57 保本，两个保本点之间的橙色区亏损',svg(line(40,63,380,63,mint,12)+line(price(43),63,price(57),63,'#ff9879',12)+[43,50,57].map(v=>line(price(v),51,price(v),75,'#ecf8ff',2)+label(price(v),98,v,'middle','#d5e3ff',16)).join('')+label(price(x),24,x,'middle',gold,18)+line(price(x),31,price(x),58,gold,2)+dot(price(x),63,7,gold)+label(210,129,'看跌收 '+Math.max(0,50-x)+'　看涨收 '+Math.max(0,x-50),'middle','#f0f9ff',18),420,142));
 }
 if(key==='6-26'){
  const u=42+(x-48)*84,v=113-86*y,w=x>50?27:113;
  return strip('绿线是数字券 · 金线是两张看涨组成的价差',svg(line(42,113,210,113,mint,4)+line(210,27,378,27,mint,4)+line(42,113,126,113,gold,2)+line(126,113,294,27,gold,3)+line(294,27,378,27,gold,2)+dot(210,27,6,mint)+dot(210,27,4,'#16284a')+dot(210,113,5,mint)+line(u,8,u,124,purple,2,'4 3')+dot(u,w,8,mint)+dot(u,v,5,gold)+label(22,32,'1')+label(22,118,'0')+repeat(5,i=>label(42+i*84,146,48+i,'middle','#dcecff',16)),420,153));
 }
 if(key==='6-68')return strip('同一笔钱分成 14 份 · 绿色归第一队',svg(repeat(14,i=>'<rect x="'+(9+i*29)+'" y="9" rx="5" width="24" height="32" fill="'+(i<x?mint:purple)+'"/>')+label(100,70,'第一队 '+x+' 份','middle',mint,18)+label(315,70,'第二队 '+(14-x)+' 份','middle',purple,18),420,82));
 if(key==='7-3'){
  const input=[2,2,4,4,4,9],result=[...new Set(input.slice(0,x))];
  const tape=(a,k,j)=>repeat(6,i=>{
   const cx=122+i*51,c=i===j?gold:i<a.length&&k===92?mint:'#334e70';
   return '<rect x="'+(cx-21)+'" y="'+(k-22)+'" width="42" height="42" rx="7" fill="'+c+'"/>'+label(cx,k+6,a[i]??'·','middle',c==='#334e70'?'#f7faff':'#12304c',19);
  });
  return strip('金色为当前读取位置，绿色为保留的货号',svg(label(49,37,'原序列','middle',gold,16)+tape(input,31,x-1)+label(49,98,'已写入','middle',mint,16)+tape(result,92,-1),420,122));
 }
 if(key==='7-8'){
  const cx=i=>50+i*80,yes=x===0||x===4;
  return strip('金色是最先选中的基准 · 关注第 3、第 7 箱',svg((yes?'<path d="M50 55Q210 -34 370 55" stroke="'+mint+'" stroke-width="3" fill="none"/>':line(cx(x),9,cx(x),106,'#ff9988',4,'5 4'))+repeat(5,i=>dot(cx(i),59,25,i===x?gold:yes||i<x?mint:purple)+label(cx(i),65,i+3,'middle','#17283d',19))+label(210,130,yes?'碰面！两端直接比较':'基准把两端分到不同组','middle',yes?mint:'#ffc8ae',18),420,142));
 }
 if(key==='7-15'){
  const a=[-3,5,-2,6,-8,4,2],begin=x===1?0:1;
  return strip('在第 '+x+' 天结束，最佳一段从第 '+(begin+1)+' 天开始',svg(repeat(7,i=>{
   const c=i>=begin&&i<x?mint:'#355071';
   return '<rect x="'+(9+i*58)+'" y="12" width="52" height="45" rx="6" fill="'+c+'"/>'+label(35+i*58,41,(a[i]>0?'+':'')+a[i],'middle',c===mint?'#182843':'#ebf5ff',19)+label(35+i*58,81,'第'+(i+1)+'天','middle','#d0e6ff',15);
  }),420,93));
 }
 if(key==='7-16'){
  const bits=(v,h)=>repeat(5,i=>{const on=(v>>(4-i))&1,cx=134+58*i;return dot(cx,h,17,on?mint:'#304a68')+label(cx,h+6,on,'middle',on?'#122744':'#dae7fd',17)});
  return strip(x?'同一列都为 1，最下面的灯才亮':'零要单独排除 · 此处只显示最低五位',svg(label(58,29,'n','middle',gold,17)+bits(x,23)+label(58,72,'n − 1','middle',gold,17)+bits(x-1,66)+line(24,92,399,92)+label(58,125,'按位与','middle',gold,17)+bits(y,119),420,144));
 }
 if(key==='7-50'){
  return strip('由右向左 · 金灯的权重才会计入编号',svg(repeat(10,i=>{
   const j=10-i,cx=30+i*40,on=[1,4,7,9].includes(j),known=j<=x;
   return label(cx,18,j,'middle',j===x?gold:'#ccdef1',15)+dot(cx,47,15,!known?'#203451':on?gold:'#476785')+label(cx,53,known?Number(on):'·','middle',known&&on?'#152641':'#ecf7ff',17)+label(cx,89,2**(j-1),'middle',on&&known?gold:'#9db5d1',15);
  })+label(210,123,'上排是灯号，下排是权重','middle','#dfeeff',16),420,136));
 }
 if(key==='7-61'){
  const pos=n=>[13+Math.min(11,19-n)*21,8+Math.min(7,n-1)*21];
  let cells=repeat(96,i=>'<rect x="'+(13+i%12*21)+'" y="'+(8+Math.floor(i/12)*21)+'" width="18" height="18" fill="'+(i===84?gold:'#304d70')+'" rx="3"/>');
  cells+=repeat(x,i=>{const [u,v]=pos(i+1);return dot(u+9,v+9,i+1===x?8:4,i+1===x?purple:mint)});
  return strip('沿绿点前进 · 金色目标在左下角',svg(cells+label(341,45,'第 '+Math.min(x,8)+' 行','middle',mint,17)+label(341,76,'第 '+Math.min(12,20-x)+' 列','middle',mint,17)+label(341,114,'当前 '+y,'middle',purple,17)+label(341,146,x===19?'已找到':x<8?'向下 ↓':'← 向左','middle',gold,18),420,184));
 }
 return '';
}
})();
/* Collectible medals. Solved questions always come from the original save.
   Learning actions use a separate record. Opening a lesson never checks an answer. */
(() => {
'use strict';
const storageKey='quant-cat.medals.v1';
let bank,progress,showDialog,jump;
const explored=new Set();
let drawn=false,repaired=false,equipped=-1,persisted=true;
let known=[],refreshGallery;
const medals=[
 ['橘港新星','完成入职大厅'],['黑帆船长','完成海盗码头'],['追星学者','完成星盘学院'],
 ['鱼市神算','完成概率鱼市'],['守灯人','完成潮汐灯塔'],['金秤掌柜','完成期权交易所'],['机房小天才','完成算法机房'],
 ['扬帆啦','答对任意一道题'],['百题飞鱼','答对 100 道不同的题'],['七海之冠','在七座岛各操作一次互动讲解'],
 ['线索猎手','动手探索 10 道不同的题'],['实验室长','完成全部 6 个实验室挑战'],['猫爪笔记','在画板上写下第一笔'],
 ['漂亮翻盘','重新进入一道错题，没看讲解就一次答对'],['满载而归','完成一次三题寻宝'],['量化大师','答对全部 464 道题']
];
const order=[7,12,10,13,0,1,2,3,4,5,6,14,11,8,9,15];
const badge=i=>`<i class="pinArt" style="--bx:${(i%4)*100/3}%;--by:${Math.floor(i/4)*100/3}%" aria-hidden="true"></i>`;
function load(){
 try{
  const raw=JSON.parse(localStorage.getItem(storageKey))||{};
  drawn=drawn||raw.drawn===true;repaired=repaired||raw.repaired===true;
  if(Number.isInteger(raw.equipped))equipped=raw.equipped;
  if(Array.isArray(raw.explored)){
   const allowed=new Set(bank.map(q=>q.key));
   for(const key of raw.explored)if(allowed.has(key))explored.add(key);
  }
 }catch{}
}
function save(changeBadge=false){
 try{
  // Do not discard a second tab's badges or explored questions.
  const choice=equipped;
  load();
  if(changeBadge)equipped=choice;
  localStorage.setItem(storageKey,JSON.stringify({drawn,repaired,equipped,explored:[...explored]}));
  persisted=true;
 }catch{persisted=false}
}
function totals(){
 const done=new Set(progress.won);
 const islands=new Set([...explored].map(k=>k.split('-')[0]));
 const chapter=Array.from({length:7},()=>[0,0]);
 for(const q of bank){
  chapter[q.ch-1][1]++;
  if(done.has(q.key))chapter[q.ch-1][0]++;
 }
 return [...chapter,[done.size,1],[done.size,100],[islands.size,7],[explored.size,10],[progress.labs.length,6],
    [Number(drawn),1],[Number(repaired),1],[progress.treasures,1],[done.size,bank.length]];
}
function update(silent=false){
 if(!bank)return;
 const unlocked=totals().map(([v,n])=>v>=n);
 const earned=!silent&&unlocked.some((v,i)=>v&&!known[i]);
 known=unlocked;
 if(!known[equipped])equipped=-1;
 const n=known.filter(Boolean).length;
 const button=document.querySelector('#medalCase');
 button.innerHTML=badge(equipped<0?15:equipped)+'<span>成就<small>'+n+'/16</small></span>';
 button.title=(equipped<0?'我的成就':'佩戴中 · '+medals[equipped][0])+' · 已获得 '+n+' 枚';
 if(silent)refreshGallery?.();
 else if(earned)button.querySelector('.pinArt')?.classList.add('pinEarned');
}
function event(kind,key){
 if(!bank)return;
 if(kind==='explore'){
  if(explored.has(key)||!bank.some(q=>q.key===key))return;
  explored.add(key);
 }else if(kind==='ink'&&!drawn)drawn=true;
 else if(kind==='repair'&&!repaired)repaired=true;
 else return;
 save();update();
}
window.addEventListener?.('storage',e=>{
 if(e.key===storageKey&&bank){load();update(true)}
});
function gallery(){
 const d=showDialog('橘港成就馆','trophyRoom','<div class="caseContents"></div>');
 const body=d.querySelector('.caseContents');
 const available=()=>bank.filter(q=>!explored.has(q.key)&&window.CatDifficulty?.allows(q.key)!==false);
 let selected=equipped>=0?equipped:order.find(i=>known[i])??7;
 let filter='all';
 function render(){
  const counts=totals(),n=known.filter(Boolean).length;
  const still=available();
  const open=known[selected],pair=counts[selected],active=equipped===selected;
  const rate=v=>Math.min(100,v[0]*100/v[1]);
  const shown=order.filter(i=>filter==='all'||known[i]===(filter==='lit'));
  body.innerHTML=`<section class="pinProfile">
   <div class="pinHero ${open?'':'dimmed'}">${badge(selected)}</div>
   <div class="pinDesc"><div class="pinRank">已获得 ${n} / 16　·　${active?'佩戴中':open?'已解锁':'未解锁'}</div>
    <h3>${medals[selected][0]}</h3><p>${medals[selected][1]}</p>
    <div class="pinMeter"><i style="width:${rate(pair)}%"></i></div>
    <small>${Math.min(pair[0],pair[1])} / ${pair[1]}</small>
    ${open?'<button class="studyGo" data-wear>'+(active?'摘下徽章':'佩戴徽章')+'</button>':''}
   </div></section>
   <div class="pinTrip"><div><b>互动足迹　${explored.size} / ${bank.length}</b><div class="islandProgress">${counts.slice(0,7).map((_,i)=>{
    const a=bank.filter(q=>q.ch===i+1),v=a.filter(q=>explored.has(q.key)).length;
    return '<i class="'+(v===a.length?'allLit':v?'someLit':'')+'" title="第 '+(i+1)+' 章 · '+v+' / '+a.length+'">'+(i+1)+'</i>';
   }).join('')}</div></div>
   ${still.length?'<button data-try>探索新题 →</button>':explored.size===bank.length?'<strong>全图鉴完成！</strong>':'<strong>这组题已探索</strong>'}</div>
   ${window.CatManga?.cardButton()||''}
   ${window.CatPuzzle?.door()||''}
   ${window.CatTrail?.door()||''}
   ${window.CatZoom?.door()||''}
   ${window.CatLens?.door()||''}
   <div class="pinFilters">${[['all','全部'],['lit','已点亮'],['off','待解锁']].map(([id,name])=>'<button data-filter="'+id+'" aria-pressed="'+(filter===id)+'">'+name+'</button>').join('')}</div>
   <div class="pinGrid">${shown.map(i=>`<button data-pin="${i}" class="${known[i]?'':'dimmed'}" aria-pressed="${i===selected}" aria-label="${medals[i][0]}，${known[i]?'已获得':'未解锁'}">${badge(i)}<b>${medals[i][0]}</b><span>${i===equipped?'★ 佩戴中':known[i]?'✓ 已获得':Math.min(counts[i][0],counts[i][1])+' / '+counts[i][1]}</span></button>`).join('')}</div>
   ${shown.length?'':'<p class="pinHelp">'+(filter==='lit'?'先答对一题，拿到第一枚徽章吧。':'16 枚徽章已经集齐！')+'</p>'}
   ${persisted?'':'<p role="status" class="pinHelp">当前浏览器无法保存新成就。</p>'}`;
 }
 refreshGallery=render;
 d.addEventListener('close',()=>{if(refreshGallery===render)refreshGallery=null},{once:true});
 body.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-zoom-album')){window.CatZoom.open();return;}
  if(b.hasAttribute('data-l-album')){window.CatLens.open('',b);return;}
  if(b.hasAttribute('data-open-album')){window.CatManga?.album();return;}
  if(b.hasAttribute('data-trail-album')){window.CatTrail.album();return;}
  if(b.hasAttribute('data-puzzle-album')){window.CatPuzzle.album();return;}
  if(b.hasAttribute('data-try')){
   const fresh=available();
   const touched=new Set([...explored].map(k=>Number(k.split('-')[0])));
   const first=fresh.find(q=>q.key===progress.last)||fresh.find(q=>!touched.has(q.ch)&&!progress.won.includes(q.key))||fresh.find(q=>!progress.won.includes(q.key))||fresh[0];
   d.close();if(first)jump(first.key);return;
  }
  if(b.hasAttribute('data-wear')){
   if(!known[selected])return;
   equipped=equipped===selected?-1:selected;save(true);update(true);
  }else if(b.dataset.filter){
   filter=b.dataset.filter;
   selected=order.find(i=>filter==='all'||known[i]===(filter==='lit'))??selected;
  }else if(b.dataset.pin!=null)selected=Number(b.dataset.pin);
  render();d.scrollTop=0;
  body.querySelector(b.dataset.filter?'[data-filter="'+filter+'"]':b.hasAttribute('data-wear')?'[data-wear]':'[data-pin="'+selected+'"]')?.focus({preventScroll:true});
 };
 render();
}
function start(questions,state,pop,go){
 bank=questions;progress=state;showDialog=pop;jump=go;load();update(true);
 document.querySelector('#medalCase').onclick=gallery;
}
window.CatMedals={start,update,event,seen:key=>explored.has(key)};
})();


;
/* Existing albums store arrays of IDs. On sync a snapshot replaces the last
   successful snapshot. Only awards that have not been saved may carry over. */
(()=>{
'use strict';
function collection(key,valid,read=k=>localStorage.getItem(k),write=(k,s)=>localStorage.setItem(k,s)){
 const items=new Set(),pending=new Set();
 function load(){
  let text;
  try{text=read(key)}catch{return false}
  let ids;
  try{ids=JSON.parse(text)}catch{ids=null}
  items.clear();
  if(Array.isArray(ids))for(const id of ids)if(typeof id==='string'&&Object.hasOwn(valid,id))items.add(id);
  for(const id of pending)items.add(id);
  return true;
 }
 function add(id){
  if(!Object.hasOwn(valid,id))return false;
  const available=load();
  pending.add(id);items.add(id);
  if(!available)return false;
  try{write(key,JSON.stringify([...items]));pending.clear();return true}catch{return false}
 }
 load();
 return {items,load,add};
}
if(typeof module!=='undefined'&&module.exports)module.exports=collection;
else window.CatCollection=collection;
})();

;
// Each row follows the original three distractors, before shuffling.
window.CatClues={"1-1":["定价已经练熟了。再练两轮，统计和算法怎么办？","第一轮就能补上统计。第二轮还练它，算法就空着了。","两轮都给算法，统计就没机会练了。"],
"1-2":["照着读时，书替你安排好了每一步。合上书还能讲清吗？","便签上只有公式和答案。同伴能看出这个公式为什么适用吗？","默写快只说明记得牢。同伴能靠你的讲解算出来吗？"],
"1-3":["假设两步独立。总往左走和每步左右各半，回来的机会一样吗？","若第一步左右各半，第二步总跟着走呢？改成总往回走呢？","抛硬币选方向，第二步照着走。每一步平均位移都是 0，猫却能回来吗？"],
"1-4":["船长没说哪一次是正面。把正反和反正分开列一列。","船长已经排除了反反，分母里还应该算上它吗？","正反和反正都只有一个正面，题目要的是两个正面。"],
"1-5":["同时出发的两艘船可能一起遇雾。要是雾一来就都晚点呢？","同速的船可能一起等闸，总是同时到港。一艘准时，另一艘还有一半机会迟到吗？","若不可能同时准点，两艘都准点的概率就是零，和 25% 不符。"],
"2-1":["留 27 枚要分出去 3 枚。给下轮分不到钱的猫各 1 枚，看看够不够票。","留 29 枚只能再争取一票。算上自己，两票够一半吗？","船长全拿，其他猫都拿 0 枚。打平时它们会赞成吗？"],
"2-2":["排头拿完还剩十六只。先想想只剩两只时，谁敢先抢？","如果下一只会抢，排头知道自己会变木偶，还会出手吗？","每只猫都想安全戴到最后。换个顺序，排头身后还是 16 只。"],
"2-3":["要凑 20 分钟，两次送灯回来都得只花 1 分钟。慢猫过桥后，谁在对岸接灯？","让两只快猫先过，留一只在对岸接应，慢猫就不用往回走。","8 分钟和 12 分钟的猫若结伴过桥，这趟只用多久？"],
"2-4":["如果甲只知道是 3 月，乙说「我知道了」能让甲排除 3 日吗？","排除 5 月后，乙拿到 2 日也能猜中。甲能分清 2 日和 3 日吗？","只有 5 月有 5 日。若乙拿到 5 日，哪还用等甲开口？"],
"2-5":["蓝票多 4 张，但要两张才算一对。多出来的能凑几对？","试试把同色的票都配在一起，七对蓝票和五对白票差几对？","每次作废都恰好少一蓝一白，蓝白两色的张数差会变吗？"],
"2-6":["24 分钟时甲刚烧完。乙只从一头烧了 24 分钟，另一头这才点着。","乙还够从一头烧 24 分钟。两头同时烧 8 分钟，能烧完吗？","乙剩下的部分从一头烧要 24 分钟，两头一起烧还要 16 分钟吗？"],
"2-7":["一次只有左重、右重、平衡三种结果，两次最多区分九颗。","先称 5 颗对 5 颗，剩 5 颗可疑。再称 2 颗对 2 颗呢？","平衡也有用！把珍珠平分三组，第一称就能排除两组。"],
"2-8":["25＝5×5，光数 5 的倍数却只算了它一次。哪些数还得再算？","125＝5×5×5。数过 5 和 25 的倍数，还漏了一个 5。","137÷5 余 2，余数不算。数 25 和 125 的倍数时也一样。"],
"2-9":["A2、A3 只输过同组的船。它们有没有可能比 B1 还快？","别把 A1 也算进去。再检查你列的船里，有谁已输给至少 3 艘？","C2 比 C1 慢，C1 又输给 A1、B1。C2 还能进前三吗？"],
"2-10":["稳定后有 x^(3/2)＝3/2。再取 3/2 次幂，左边的指数能变回 1 吗？","开平方能把 x² 还原成 x。这里要还原的是 x 的几次方？","底数若是 9/4，再取 3/2 次幂只会更大，怎会回到 3/2？"],
"2-11":["体积够还要能配对。试给相邻格涂不同颜色，看木条占哪两色。","64 格挖掉 2 格，还剩 62 格，是偶数。","把挖角那一层涂成棋盘格。少的两格同色，每根木条却要一黑一白。"],
"2-12":["若只有一枚有 0，另一枚得能显示 1 到 9。就算 6 和 9 共用一面，够吗？","30 日和 31 日只用一个 3。日历上有 33 日吗？","试摆 22 日。只有一枚有 2，怎么同时摆出两个 2？"],
"2-13":["若问到诚实的海鸥，它会如实转述同伴的谎话，左边还可信吗？","题目说只有一条路通往港口。分别试问两只海鸥，看会指哪边。","转述时恰好经过一次说谎。两种身份最后指的方向有区别吗？"],
"2-14":["寄过去时挂着甲的锁，钥匙又不能寄，乙拿什么开锁？","寄两趟，箱子又回到了甲岸。乙还得等它再过河。","偶数趟结束箱子在甲岸。让乙加锁寄回后，甲就能摘自己的锁。"],
"2-15":["若只剩白螺，红螺就得从 13 枚减到 0 枚。每次少 0 或 2 枚，能做到吗？","摸两红，红螺少 2 枚，其他情况都不变。这样能从 13 枚变到 0 枚吗？","分别试摸两红、两白和一红一白。哪种摸法能让红螺从奇数变偶数？"],
"2-16":["乙刚刚被打开，它管的灯此刻应该还亮着。","丙从头到尾没有打开过，它管的灯怎么会有余温？","两盏灭掉的灯还能靠温度分辨。哪盏刚才亮了很久？"],
"2-17":["若平均 20 币，总薪水应是 100 币。五个报数加起来是 100 吗？","每个秘密数都加减各一次。五个报数相加有 25×5 币吗？","单只猫的工资确实猜不出。把五份报告加起来，秘密数还在吗？"],
"2-18":["如果拿走的九枚全是鱼面，翻完后小堆里还有几枚鱼面？","若九枚鱼面全被摸走，大堆一枚鱼面都不剩，怎会多九枚？","拿走的 9 枚里有 k 枚鱼面，翻完就有 9−k 枚。此时大堆还剩几枚鱼面？"],
"2-19":["标「混装」的筐贴错了，摸到虾说明它全是虾。还有第二个全虾筐吗？","每张标签都贴错了，写着蟹的那一筐不能只装蟹。","摸出虾已能认出纯虾筐。剩下两筐里，哪筐绝不能是纯蟹？"],
"2-20":["记满六次只证明六只同伴来过，第七只可能还在门外。","阿橘负责关灯，自己不开灯。能开灯报到的一共有几只？","每只同伴只开一次灯。灯起初是灭的，不需要重复确认。"],
"2-21":["填 13 后这堆有 32 点。四堆都这么多，和总点数相符吗？","填 14 后这堆有 33 点。把最小牌和最大牌配对，再算总点数。","填 16 后这堆有 35 点。总点数够分出 4 堆 35 点吗？"],
"2-22":["5＋8 的和对了。5²＋8²＝89，和缺少的 650−553 相等吗？","1 到 12 的平方和是 650。补上 3²＋10² 得 553＋109，超了。","6＋7 的和对了，但 6²＋7²＝85，补不齐 650−553。"],
"2-23":["全是真币时重 36×6 克。秤上的 211 克比它重还是轻？","第 7 袋拿了 7 枚，每枚轻 1 克，应该比全真时少 7 克。","第 3 袋若每枚轻 1 克，秤上应是 36×6−3 克。和 211 克对得上吗？"],
"2-24":["若第一下就碎，只剩 5 次逐档查，起点最多第 6 档。后面每次最多再跨几档？","每试一次，就少一次查漏的机会。最多覆盖 7＋6＋…＋1＝28 档，够吗？","试从第八档开始。若没碎，每次前进的档数比上次少一档。"],
"2-25":["每种颜色各拿两面，正好十面，哪种颜色凑到三面了？","四种颜色各拿两面，最后一种只拿一面，就已经有九面了。","不用每种颜色都凑够三面。五种颜色各拿两面后，再拿一面试试。"],
"2-26":["有只猫一次都没碰过杯，其他猫最多碰 7 次。谁能记 8 次？","给猫编号 0 到 8，编号和大于 8 才碰杯。算算有几种次数，别漏了 0。","给九只猫编号 0 到 8，编号和大于 8 才碰杯。能列出超过六种次数吗？"],
"2-27":["如果这六只猫今天才第一次见面，哪三只会彼此都认识？","把猫分成两组，每组 3 只。组内都认识，跨组都陌生，还能挑出那 4 只吗？","若甲谁都不认识，其余五只却彼此都认识，甲能凑成哪一种三人组？"],
"2-28":["把五个点放在四个角和中心。中心到任一角的路程比三米长。","六米确实够，但还能缩小。把浮台平分成四块，量一块的对角线。","把点标在四个角和中心。最近两点也隔着半条对角线，比 2√2 米远。"],
"2-29":["每枚按 10 克算，共 400 克。这组多出 −1＋3＋27 克，超了。","每枚按 10 克算，共 400 克。再加上 1−9＋27 克，够吗？","这组比 400 克多出 27−3＝24 克。离 425 克还差多少？"],
"2-30":["约好队尾看见奇数盏红灯就喊红。它喊红，倒数第二只却只见 4 盏红灯，自己是哪色？","约好队尾喊红表示前方红灯数为奇数，喊蓝表示偶数。下一只数数前面的红灯，还得猜吗？","单独换掉队尾的灯色，它看到的情况完全一样，怎么保证自己猜中？"],
"2-31":["填 4 后，数字之和是 17。它能被 9 整除吗？","填 6 后，数字之和是 19，除以 9 还余 1。","填 9 后，数字之和从 13 变成 22。除以 9 的余数变了吗？"],
"2-32":["蓝色数量减绿色数量，起初是 2。每次加减 3 或不变，能变成 0 吗？","蓝色数量减红色数量，起初是 4。每次加减 3 或不变，能变成 0 吗？","绿色数量减红色数量，起初是 2。每次加减 3 或不变，能变成 0 吗？"],
"2-33":["每对金币只分开一次。算 12×11 时，每对算了几次？","一枚金币不能和自己分开。试算 11＋10＋…＋1 对。","两枚金币一旦被分到不同堆，以后还能再分开一次吗？"],
"2-34":["整饼上确实有十条格线。掰开后，同一条线可能分散在好几块上。","每次只能让总块数多一块。掰十二次，桌上只有十三块。","一开始桌上就有一整块。要从一块增加到三十五块，差多少块？"],
"2-35":["从 1 号岛空箱出发，第一段就差 3 升油。","第一段攒下 1 升，下一段却要多耗 2 升。船能撑到 4 号岛吗？","从 5 号岛到 1 号岛，耗油比加油多 2 升。空箱出发能到吗？"],
"2-36":["3 和 5 都是奇数，可 3/5 已经是最简分数了。","2/3 就是最简分数。只知道分子是偶数，还不能把上下都除以 2。","3/4 的分母是偶数，也不能约分。得找出分子和分母大于 1 的公因子。"],
"2-37":["两只都猜中，真实总和除以五就得同时有两个不同的余数。","五个编号覆盖了全部余数。真实总和的余数一定能找到对应的猫。","零号和一号的目标余数已经不同，真实总和怎么同时满足两只？"],
"2-38":["乙下一轮能当船长，丁下一轮也有一枚。现在各给一枚能说服谁？","甲和丙加起来才两票。五位船员投票，两票够一半吗？","丁下一轮本来就有一枚，打平不会支持。给丁这一枚能省下吗？"],
"2-39":["第二次称量时，E 在左盘。若 E 偏轻，左盘还会更重吗？","C 在右盘，E 在左盘。右边变重或左边变轻，都与第二次结果相反。","这三枚第二次都没上秤。若异常只在其中，第二次应该平衡。"],
"2-40":["让五个组的冠军再赛一场。冠军那组的第二名和别组冠军，还没比过谁快吧？","冠军已确定，再划掉已知输给至少三艘船的选手。剩下的能同场比吗？","不必再比所有小组的第二名。连组冠军都进不了前三的组可以整组划掉。"],
"2-41":["双方对称不代表各赢一半。若总是打平，你还能拿到奖金吗？","配到一对金票就一定能赢吗？把混色对都拿走，再比两边的票数。","把所有混色对先拿走，余下的金票和银票仍然一样多，谁能多得分？"],
"2-42":["较少的颜色有 13×8 格，每根梁占这种颜色 2 格。够 53 根用吗？","54 根用尽全部 216 格，但两种颜色的格数不同。每根梁各占几格？","51 根只用掉这种颜色的 102 格，还剩 2 格。只看格数，还够几根用？"],
"2-43":["乙刚关掉，余温还在。丁一直没开，热量从哪里来？","甲开了很久，丙刚打开。无论归谁管，灯都会亮，但哪种情况下灯泡已经发热？","刚关掉的是乙，刚打开的是丙。若灯归乙管，此刻还会亮吗？"],
"2-44":["自己的秘密数加一次，右邻又加一次。把所有报数相加，它会消失吗？","每只猫只减去自己的秘密数，谁来把少算的部分补回来？","自己加两次，右邻只减一次。若每只都选一，总数会多多少？"],
"2-45":["1 和 12 在钟面上挨着。你选的四个数是另一端那块，中间剩下谁？","从 5 往回数，依次是 4、3、2。把 4 和 2 留在中间，怎么单独切走 3？","从 5 往 1 数，3 和 1 之间还隔着 2。怎么只把 2 切到外面？"],
"2-46":["每只猫都跟船长握过手。包括船长在内，谁还能记零次？","每只至少握 1 次，最多握 25 次。26 只猫能各占一个不同的次数吗？","船长自己握了二十五次，这是奇数。全体次数之和才一定是偶数。"],
"2-47":["小格边长两米，灯放在格心，只需照到半条对角线那么远。","若每小格最多两个标记，二十五格只能容下五十个。","把甲板分成 25 个相等的小正方形。每个格心到角只有 √2 米，照最挤那格呢？"],
"2-48":["81 枚总重从 729 到 891 克。读数够区分 3⁵ 种搭配吗？","总重从 1080 到 1320 克。最多 241 种读数，够分 3⁵ 种吗？","243 是要分清的重量种数。取 N 枚，重量从 9N 到 11N，能有几种？"],
"2-49":["把三色记成 0、1、2。第一只报出眼前数字之和除以 3 的余数，谁还得猜？","第一只报出眼前帽色编号之和除以 3 的余数。第二只看得见其中几顶？","如果只把第一只猫的帽子换色，它眼前的景象一点没变，怎么保证猜对？"],
"2-50":["试试两段净变化为＋1、−1。累计值最高点之后，第一段就缺油。","一段多一升、下一段少一升，总油量刚好够，却没有一段正好持平。","两岛存油 5 升、3 升，耗油 6 升、2 升。存油多的岛够跑下一段吗？"],
"2-51":["第一局有 16 枚红螺。每次少 0 或 2 枚，最后能剩 1 枚吗？","第二局红螺有十五枚，红螺数始终是奇数，能减到零吗？","第一局有 16 枚红螺，每次只会少 2 枚或不变。能剩下 1 枚红螺吗？"],
"2-52":["若摸到蟹，筐里可能全是蟹，也可能是混装。怎样靠这一下区分？","从标着全蟹的筐里摸到虾，全虾和混装都说得通。","试从标着「全虾」的筐里摸到一只蟹。这能排除筐里还有虾吗？"],
"2-53":["填 0 后，隔位相加得 9 和 10，差 1，不能被 11 整除。","填 5 后，隔位相加得 14 和 10。差 4 是 11 的倍数吗？","填 9 后，隔位相加得到 18 和 10。差 8 能被 11 整除吗？"],
"2-54":["这个式子把每层按 k 块算。第二层实际有四块，代入两层验一验。","两层一共五块，这个式子在 n＝2 时却给出九块。","只放第一层就有一块，代入 n＝1 后这个式子给出多少？"],
"2-55":["船长自己也有一票。需要六票通过，真的还要花钱争取六票吗？","只剩四枚可以分，最多多争取四票。加上船长，够十一只的一半吗？","不用说服其余十只。先算缺几票，再找下一轮拿零枚的猫。"],
"2-56":["两根都从两头烧，各用二十分钟，而且同时烧完，离鸣笛还早。","两段各烧二十分钟，先后烧完已经过去四十分钟了。","长度占四分之一，燃烧时间未必也占四分之一。想想粗细不均的引线。"],
"2-57":["首称不平，重盘可能藏重珠，轻盘可能藏轻珠。两盘颗数一样，能剩 27 种可能吗？","41 颗珠子有 82 种轻重情况。称 4 次最多分出 3⁴＝81 种。","81 是最多能区分的情况数。每颗珠子都得分清偏轻还是偏重。"],
"2-58":["六份工资平分时，混进去的 r 也分成了六份，每份该扣多少？","除阿橘外虽有五只猫，总数里也已经加了阿橘自己的工资。","起初就加过一次 r，再加一次，秘密数会变成几份？"],
"2-59":["若 13 枚正面全在小堆，翻完大堆就有 47 枚正面。两堆相等吗？","若 13 枚正面恰好都在第一堆，翻完后它有 17 枚正面。另一堆有几枚？","总共十三枚正面，若不翻，怎么把奇数平分成两堆？"],
"2-60":["同一只猫可以和阿橘轮流进塔。这样数到九次，其他猫来过吗？","第一次进塔若灯已亮，这只猫就再没机会报到，计数可能永远差一次。","第二次进塔也可能碰上亮灯。错过这一次，阿橘怎么收到它的信号？"],
"2-61":["个数固定，知道总和就能算平均值。缺 1 和 4，或缺 2 和 3，能分清吗？","缺 1 和 5，或缺 2 和 4，都剩 n−2 个号。剩下的号码总和也相同。","缺 2 和 3，或缺 3 和 4，最小号都是 1，最大号都是 n。"],
"2-62":["每袋最多取 90 枚。试着分别取 1、3、9、27、81 枚，一起称。","每枚和 8 克最多差 1 克。每袋取前一袋的 3 倍，各袋的差值会混吗？","每枚按8克算，前两袋取1枚和3枚。第二袋比预计重3克，第一袋能比预计轻3克吗？"],
"2-63":["四只猫的数字和是 5。补 0 后除以 3 余 2，和报出的余数不同。","1 是总和的余数。若阿橘的灯是 1，5＋1 就能被 3 整除。","领航员报的是它看见的五盏灯，它自己的灯不计入这个和。"],
"2-64":["把 4 枚分成 1 枚和 3 枚，还能继续拆那 3 枚。后续怎么会得 0 分？","n(n−1)/2 已经包含第一次的得分。再加 ab，第一次算了几遍？","这两项只计入两堆内部的拆分。第一次把两堆分开，还能得多少分？"],
"2-65":["每只都猜 −S，就都认定总和除以 4 余 0。若总和是 1，谁能猜中？","若每只都猜自己的编号，试把帽色依次排成 1、2、3、0。谁能猜中？","试把帽色全设成一。每只看到的和都是三，会有谁猜中一？"],
"3-1":["底数固定为 2 才能这样算。这里底数也变，试对 x ln x 求导。","4 是 x² 在 2 处的导数。这里连指数也会变，漏算了它的影响。","对数求导得到 f′/f。要乘回的 f(2) 是 2 还是 2²？"],
"3-2":["两边先取对数，再同除以 3π。试比较 (ln 3)/3 和 (ln π)/π。","若一样亮，(ln x)/x 在 3 和 π 处就相等。这段的导数是什么符号？","只需知道 e＜3＜π。看 (ln x)/x 的导数在 x＞e 时是正是负。"],
"3-3":["x＝1 时，导数里的 1−x/2 仍是正数。再加一点功率会怎样？","把 x＝4 代入导数，1−x/2 已经是负数。往回调一点，光会照得更远。","把功率从 4 调到 8，照明距离会乘上 2/exp(2)。这个倍数大于 1 吗？"],
"3-4":["把 cos(3x) 展开到平方项。算 (3x)² 时，3 也得平方。","首次求导后是 3sin(3x) 和 2x。两者仍趋近 0，再各求一次导呢？","分子二阶导在零处是九，分母 x² 的二阶导又是多少？"],
"3-5":["e−1 只算了 exp(x) 的积分。乘上小于 1 的 x 后会怎样？","分部积分的第一项是 e。还要减掉从 0 到 1 对 exp(x) 的积分。","只积 x 才得到 1/2。只要 x＞0，就有 exp(x)＞1，乘上它会怎样？"],
"3-6":["换成 u＝1＋x² 也要换上限。x＝2 时，u 是 1＋2 还是 1＋2²？","2x dx 已经一起换成了 du。还要再乘一次 2 吗？","4/5 是终点的线密度。整段有多重，要把每一小段的重量加起来。"],
"3-7":["从 0 算到 2，只算了半个冰舱。另一半的截面和它一样大。","截面是正方形。知道边长，算面积会用到 π 吗？","16 是冰舱正中间的截面积。要求体积，还得把各处的截面积沿 x 轴积分。"],
"3-8":["9 千米是按车速均匀下降算的。雪深均匀增加，车速与雪深成反比，也会均匀下降吗？","若用 6/(2＋t) 算车速，代入 t＝0，初速怎么只有 3？","一直以每小时 6 千米行驶，才走得完 12 千米。实际车速一直在降。"],
"3-9":["这是把负数都改成 0 后的均值。只保留正数，参与平均的数量还剩几成？","完整的正态分布两边对称。现在负数全被删除，还能互相抵消吗？","只看正半边，Z² 的平均值仍是 1。平均值的平方能比平方的平均值还大吗？"],
"3-10":["12 只算了 x 增加的影响。y 每秒还减少 1，会让读数降低多少？","除了 y²，前面的 x²y 也随 y 变。对 y 求偏导时别漏掉 x²。","两个偏导直接相减，等于把 x 的速度当成 1。题里 x 每秒增加多少？"],
"3-11":["这一块位于 y＝x 下方。越往上，横条应越短，宽度是 y 还是 2−y？","2 是帆的面积。求质量时，每条横带的面积还要乘它所在高度 y。","4 是整块方布的质量。斜边另一侧的半块布也算进帆里了吗？"],
"3-12":["把 −r² 换成 −2r²，除了原点都变暗了。总亮度还会是 π 吗？","这只算了沿一条轴的亮度。再看另一条轴，积分结果还要乘一次。","圆环周长是 2πr，换成 u＝2r² 后，du＝4r dr。别漏掉这个 4。"],
"3-13":["这是保留到平方项的近似。题目还要求加上三次项，符号应为正。","你在 0.255 上加了 0.018。三次项 0.3³÷3 有这么大吗？","在零附近，ln(1＋x) 的二次项带负号。正的 x 代入后结果还应小于 x。"],
"3-14":["正弦展开只有奇数次幂，四次项为 0。从三次项往后找，哪个非零项最先出现？","五次项的分母是 5!。要从 1 乘到 5，不能只除以 5。","从三次跳到七次，中间还有一个非零项。误差要从最先漏掉的项估算。"],
"3-15":["7/3 只是 7 除以初值。还要把它和初值 3 取平均。","x＝3 时，函数值为 2，切线斜率为 6。沿切线回到横轴要退多少？","√7 是精确值。只算一步，得到的是 3−(3²−7)/(2×3)，会是无理数吗？"],
"3-16":["y² 前面有个 2。试把 (6,6) 改成 (7,5)，看看损失有没有变小。","y² 前多了一个 2。把 4 和 8 对调，损失会变大还是变小？","把一单位从 x 挪给 y，比较 9²＋2×3² 和 8²＋2×4²。"],
"3-17":["4 ln 2 分钟只够温差减半一次。从 24 降到 6 要减半几次？","八分钟后还剩原温差的 exp(−2) 倍。这与四分之一相等吗？","十六分钟会让温差乘上 exp(−4)。要降到六度，应该保留几分之几？"],
"3-18":["按这个式子，水量最后接近 6。把 y＝6、y′＝0 代回方程，两边相等吗？","代入 t＝0 得到三，和水箱起初全空的条件冲突了。","刚开始 y＝0，方程要求 y′＝6。对这个式子求导，代入 t＝0 却只得到 3。"],
"3-19":["代入 t＝0，算出 y(0)＝1。题里指针起初在哪个刻度？","把指数里的 2 代进特征方程。2²＋4×2＋4 能等于 0 吗？","这个式子满足初始位置，但求导后在零处的速度是二，快了一倍。"],
"3-20":["sin t 求两次导变成 −sin t。两项相加能得到 cos t 吗？","二阶导数再加上原函数，得到 −sin t。代入 t＝0，左边等于 1 吗？","拿 t＝0 检验，左边得到负一，而波浪的推动力是正一。"],
"3-21":["点积是 5，但 u 的长度不是 1。投影系数还要除以 u 的长度平方。","投影向量必须沿航道。它的纵坐标应该是横坐标的两倍。","把它与航道向量做点积，结果是 0。它是顺着航道的风，还是横风？"],
"3-22":["第一列开头是 1，第二列开头是 0。第二列乘一个数能变成第一列吗？","把第一列乘二、第二列乘三再相加，看看能否拼出最后一列。","只选第一列，它乘 0 才会变成零向量。这样的单独一列也算线性无关。"],
"3-23":["平均斜率忽略了 x 的影响。斜率差 1 时，x＝1 和 x＝3 处各差多高？","斜率二能穿过首尾两点，可中间点在下方。稍微减小斜率试试。","这条线只穿过中间点，另外两点都在线上方。稍微抬高能否减小误差？"],
"3-24":["4 是第二列沿第一列方向的投影长度。去掉投影，剩下那段的长度平方是多少？","5 是第二列的原长。先减去它在第一列方向上的投影，剩下的向量还有这么长吗？","Q 的列长才是 1。R 右下角记的是去掉投影后，调成单位长度前的列长。"],
"3-25":["负号表示图形的朝向翻转了。面积要取缩放倍数的绝对值。","行列式的两个交叉乘积要相减。算一算 2×1−3×4。","10 是面积变成原来的几倍。小岛原来的面积是 7，还要乘进去。"],
"3-26":["每轮都翻倍。连续三轮是 2＋2＋2，还是 2×2×2？","沿着 (1,1) 的方向才会放大四倍。把 (1,−1) 代进去试一轮。","初始两分量互为相反数。把 y＝−x 代入，看这个关系是否会改变。"],
"3-27":["若第二、三台都和第一台完全反着变，它们彼此还会反着变吗？","把各台方差调成 1，读数之和的方差是 3＋6ρ。代入 −1/3，降到 0 了吗？","每次等概率挑一台读 1，其余读 0。两台读数的乘积总是 0，减去均值的乘积后呢？"],
"3-28":["取 b＝6，式子变成 (2x＋3y)²。能找到非零的一对数使它为零吗？","取 x＝3、y＝−2，损失变成 72−12b。b＞6 时还大于 0 吗？","交叉项会抵消平方项。试令 b＝−6、x＝3、y＝2，看看还严格为正吗？"],
"3-29":["3 是消掉左下角的 6 时用的倍数，记在 L 里。U 要看消完后还剩多少。","第二行减两倍第一行，左边还剩 6−2×2。要变成 0，得减几倍？","11 是消元前的数。第一列减去几个 2，第二列就得减去几个 3。"],
"3-30":["第一行是 (2,0)，和 (2,√6) 的点积是 4。题目要求多少？","第二行长度的平方是 1＋10＝11，超过了右下角的 10。","(3,1) 与第一行 (2,0) 的点积是 6。矩阵右上角要求的却是 2。"],
"3-31":["你算到了对 u 的导数。u＝ln x，换回 x 还要乘 1/x。","令 u＝ln x。对 u ln u 求导，别漏了 u×(1/u)。","x＝e² 时，f(x)＝2²。求出 ln f 的导数后，该乘回几？"],
"3-32":["分母虽然越来越大，分子的增长更快。把 exp(2x) 展开到四次项看看。","求导三次后分母成了常数，分子里还有 exp(2x)，不能只留系数。","x 和 x² 也都趋向无穷，比值却不趋向 1。试把分子分母各求三次导。"],
"3-33":["对数趋向负无穷，x³ 却趋向 0。改写成 ln(2x)÷x⁻³ 试试。","写成 ln(2x)÷x⁻³。分子分母各求一次导得 −x³/3，别漏了 x³。","当 0＜x＜1/2 时，对数为负。负数的极限能是正的三分之一吗？"],
"3-34":["每处每米最多 1 克。沙带只有 e−1 米长，能有 e 克吗？","只有终点的密度达到每米 1 克。全程都按每米 1 克算，会不会多算？","原函数 x ln x−x 在上限确实为零。还要减去它在下限的值。"],
"3-35":["ln sec θ 的导数是 tan θ。把导数与要积的 sec θ 对照一下。","sec θ 求导得到 sec θ×tan θ。题里有 tan θ 这个因子吗？","你算的是 tan θ 在两端的差。它的导数是 sec² θ，题里有平方吗？"],
"3-36":["从 0 积到 3 只算了上半部。高度在 −3 到 0 时还有多少重叠？","同一高度上，一根管子限制宽，另一根限制长。截面是圆形吗？","高度 z 处的正方形边长是 2√(9−z²)。先平方，再从 −3 积到 3。"],
"3-37":["路程比是 ln 3 比 ln(5/3)。若为两倍，3 能等于 (5/3)² 吗？","路程比是 ln 2 比 ln(3/2)。若为两倍，2 能等于 (3/2)² 吗？","设出发前下了 a 小时雪，应有 a²＋a＝1。你选的 a 已经大于 1 了。"],
"3-38":["算第一象限的二重积分时，把同一个积分乘了两遍。得到 π/8 后，还要做什么？","这是整条实轴上的总亮度。灯带从零出发，向哪一边延伸？","令 u＝√2 x，指数就变成 −u²。别忘了 dx 也要换成 du/√2。"],
"3-39":["主值对数 Log i 是 iπ/2。再乘一个 i，指数前面的符号是什么？","−1 是 i²。题目要算 i 的 i 次方，指数里要用 i×Log i。","把 Log i 乘以 i 后，指数变成实数。实数的指数函数能等于 i 吗？"],
"3-40":["试试增长率刚好为零，实际倍数与简单估算会不会重合？","只取两个季度，差就等于 x²。即使增长率为负，平方会变负吗？","取三个季度，每季增长率为一。实际倍数是八，简单估算只有四。"],
"3-41":["4.125 只算了一步。再把 4.125 和 17÷4.125 取平均。","第二步要算 (4.125＋17/4.125)/2。保留足够位数后再舍入。","x 和 17/x 的平均至少是 √17。4.1225² 够 17 吗？"],
"3-42":["割线斜率是 5，起点切线斜率是 4。要升高 1，哪台得向右走得更远？","二分法只看区间两端，把二和三取平均，与函数值无关。","牛顿法起点处的函数值是负一、导数是四。横坐标应当增加多少？"],
"3-43":["7 是法向量的长度。算距离还得用平面方程右侧的 35 除以它。","若你算出了最小距离的平方，换成锚绳长度还要开方。","2＋3＋6 是三个分量的和。算向量长度要先平方、相加，再开方。"],
"3-44":["对 −4t² 求导会得到 −8t。原方程要求 y′/y 等于多少？","对这个式子求导，得到 y′＝−4y。题目要求 y′＝−4ty，少了哪个因子？","把 t 设成零，这个式子给出 e³。初值三应该放在指数里还是外面？"],
"3-45":["令 z＝x＋y，原方程要求 z(1＋y′)＝2x。这个选项算出来却是 x。","把起点 (0,2) 代入方程，斜率是 −1。这个选项在起点却向上走。","这条直线斜率恒为负一。走到 (1,1) 时，方程要求的斜率是多少？"],
"3-46":["两边乘 x，左边变成 (xy)′。积分后得到 xy，求 y 还差哪一步？","把 xy 求导会得到 −3/x，和方程两边乘 x 后的右端符号相反。","两边乘 x 得到 (xy)′＝3/x。积分后左边是 xy 还是 x²y？"],
"3-47":["特征方程的根是 −1±2i。指数看实部，三角函数里的频率看虚部的绝对值。","乘 t 的形式适合两个根重合时。这里判别式小于 0，会出现振动。","试把 −1 代进 r²＋2r＋5。结果是 0 吗？"],
"3-48":["常数 15 代回去会变成 5×15，比右边的 15 大了。","把 3t 代回左边得到 6＋15t。它会一直等于右边的 15 吗？","常数的导数为零。代入负三后只剩负十五，与风力方向相反。"],
"3-49":["代入 2t，左边是 4＋10t。要让多出的 4 消失，需给 y 加上什么常数？","导数项已经多出 4。再加 5×(4/5) 会抵消它吗？","只有 5y 会产生一次项。若 y 里有 10t，代回去一次项就变成 50t。"],
"3-50":["去掉共同的 0.6X，剩余部分可以完全反向。算算 0.6²−0.8² 的符号。","令 Y 和 Z 完全相同，仍能同时与 X 相关 0.6。此时两者相关多少？","共同部分贡献 0.36。其余部分完全反向时，再减去 0.64，还剩正数吗？"],
"3-51":["先看最后一行。若第二个数是 2，3×2 能得到 9 吗？","第一行是 2β₁＋β₂＝7。直接把 7 除以 2，漏了哪一项？","(7,9)ᵀ 是 Rβ 的值。若 β₂＝9，第二行 3×9 能等于 9 吗？"],
"3-52":["正态误差之间也可能相关，甚至方差各不相同。单靠分布形状还不够。","解释变量不相关，各次误差的方差也可能不同。还得看误差本身。","残差平方和只看这批数据。系数的方差要看反复换一批数据时，估计值波动多大。"],
"3-53":["24 只乘了主对角线上的数。沿第一行展开，第一项要算 2×(3×4−2×1)。","20 只算了首行第一项。第二项还得减去 1×(1×4−2×0)。","沿第一行展开，先算 2 对应的那一项，再减去 1 对应的那一项。"],
"3-54":["先算 A 乘 (1,1)ᵀ，两个分量都是 3＋2。它对应的特征值该排在前面。","两个特征值之和要等于对角线之和。3＋2 和 3＋3 一样吗？","把一正一负的向量乘进去，第一项是 3−2。符号翻转了吗？"],
"3-55":["若 Y 和 Z 完全正相关，它们和 X 的相关系数也应相同。题里相同吗？","先把三路读数标准化。你只算了去掉 X 后的部分，还要加回 0.6×0.8。","去掉 X 的影响后，两份残差能完全同向或反向。题目允许这种情况，端点该排除吗？"],
"3-56":["独立分量的方差要按系数平方相加。0.8²＋0.2² 够一吗？","方差虽然是一，与 X 共用的 U 项系数却为正。相关系数的符号反了。","X 就是 U。负号放在独立的 V 前面，不会让 Y 和 X 负相关。"],
"3-57":["RZ 的协方差是 RRᵀ。把 R 和 Rᵀ 调换次序，结果一定相同吗？","直接乘 Σ，协方差变成 ΣΣᵀ。试试 Σ＝4I，方差会变成 4 还是 16？","先把 μ 加进括号，就连它也乘上了 Rᵀ。均值变成 Rᵀμ，还保证等于 μ 吗？"],
"3-58":["取 U＝I，D＝4I，算出 4Z。标准差变成 4 后，方差还是 4 吗？","先转动标准正态向量，它的协方差仍是单位阵。最后只会得到对角阵 D。","取 U＝I，D＝4I，这个式子给出 Z/2。每项方差只有 1/4，目标却是 4。"],
"3-59":["4＋h 只算了平方项。3t 还让船多走 3h 米，除以 h 后还要加多少？","这是位移，单位是米。要求米每秒，还要除以过去的时间 h。","十米是第二秒末的位置。速度要看这段时间走了多远，再除以时长。"],
"3-60":["写成 x/(x＋1) 乘 (x²＋1)³。只对后半段求导，漏了哪一项？","16 只算了分子变化的影响。分母 x＋1 也在变，还得减一项。","分母要用 (x＋1)²。代入 x＝1，得到 4 还是 2？"],
"3-61":["二阶导数是 6x。在负一处曲线向下弯，像山顶还是谷底？","在负一处，二阶导数为负，曲线向下弯，不符合谷底的形状。","一阶导数为零还需再判断。两个点的二阶导数都非零，符号各是什么？"],
"3-62":["先对 x 求导，得到 2xy＋y³。接着要对两项都求 y 的偏导。","5 只算了对 x 的偏导。先别代入坐标，还要对 y 再求一次导。","对 x 求导后是 2xy＋y³。再对 y 求导时，别漏了 y³ 的系数 3。"],
"3-63":["0.0045 只是 0.3³/3!。题目指定了三阶导数的上限，还得乘进去。","分母是 3!＝6。只除以 3 会把误差上界算成两倍。","先算 0.3³＝0.027。再乘 1.35 除以六，核对小数点的位置。"],
"3-64":["kx 和另一个 x 已经合成 (k＋1)x。多出来的项来自两项相乘。","平方项来自 kx 乘 x。两个系数 k 和 1 该相加还是相乘？","展开后的一次项恰好与目标抵消。相减后不应再留有 −kx。"],
"3-65":["第二步回到了 x＝0。要成为零点，还得看 f(0) 是不是 0。","x＝0 时，3x² 这一项为 0，但导数里还有 −2，可以继续算。","从零出发第一步到了正数一。再算 f(1) 和 f′(1)，下一步往哪边走？"],
"3-66":["牛顿法用根附近的切线，误差近似按平方缩小。再看割线法用几个旧点。","区间每步缩短一半，新长度与旧长度成正比，怎么会是二阶？","割线法用前两次误差的乘积估算新误差。缩小的比例会一直不变吗？"],
"3-67":["起点对了，但初速是 −4＋3。题目要求起步时速度为 0。","这个形式适合重根。把 r²＋5r＋6 分解一下，两个根相同吗？","两项系数之和是 1，可初速却是 −9＋4。它起步时静止吗？"],
"3-68":["非零也可以是负数。把 Q 的一列和 R 对应的一行同时变号，乘积会变吗？","单位向量取相反方向后长度仍为一，单靠长度能选出方向吗？","把 R 的一行和 Q 对应的一列同时变号。乘积没变，R 下方的 0 也没变。"],
"3-69":["只用 x 和 y 时，两列都能提供信息。加入 z 后，哪一列能靠其余两列算出来？","只有截距的回归就有唯一解，它是样本均值。这里是哪一列重复了信息？","把 z 换回 x＋y，能拟合出的结果并没增加。原来的误差会自动消失吗？"],
"3-70":["转置不改变行列式，求逆则取倒数。两个负因子相乘后还带负号吗？","求逆后的行列式应是 −1/3。把它和原行列式相乘应当得到一。","−6 只算了前两个因子。最后的逆矩阵还要贡献一个倒数。"],
"3-71":["A 已经是对角矩阵。再解 (B−2I)v＝0，看看 v 的哪个分量必须为 0。","B 的特征向量第二个分量只能是 0。能找到两个不平行的吗？","重特征值不一定妨碍对角化。A 的两个坐标轴方向都能作特征向量。"],
"3-72":["两项一正一负时，第一项变成原来的 4−1 倍。和 5 倍相符吗？","方向对了，但题目要单位向量。算算 (1,1) 的长度是不是 1。","这是较小特征值的配对。再试试两个分量同号时，矩阵会放大多少倍。"],
"3-73":["这是单位矩阵。两路独立且方差为一的读数，恰好能给出这个协方差。","同一个方差为 1 的读数记两次，四个数就都是 1。这种情况确实能出现。","右下角虽然是负的，但行列式也是负的，程序会直接把它拦下来。"],
"3-74":["x 没错。三角矩阵的行列式要把对角线上的数相乘，能直接相加吗？","把这组 x 代回，第一行得到 3×2＋1，和题目的 5 对不上。","(5,8)ᵀ 是 Ux 的值。看 U 的第二行，4x₂＝8，x₂ 等于几？"],
"3-75":["若两个三角矩阵都可逆，左上角都非零。它们的乘积左上角怎么会是零？","把行列式算一遍。0×0−1×1 等于 0 吗？","把两行交换后正好得到单位阵。能不能用两个单位阵相乘得到它？"],
"3-76":["U 有 4 列，D 只有 2 行，两个矩阵能直接相乘吗？","乘积的行数由最左边的 U 决定。题目里的 X 有几行？","这个乘积有 4 列，原矩阵 X 却只有 2 列。"],
"3-77":["二维标准正态的中心密度是 1/(2π)。再除以 2×3，分母里的 2 还能丢吗？","行列式是 36，但密度公式的分母里要用 √36。","这是两个方向方差都为 1 时的中心密度。误差更分散，中心还能一样高吗？"],
"4-1":["大雾和检修会撞在同一天。直接相加，那天就被扣了两次。","如果大雾和检修互不影响，同时发生的概率应是 30%×20%。这和 8% 一样吗？","42% 算的是至少遇上一件麻烦。船要准时，两件都得避开。"],
"4-2":["7/15 是小白的旗数占比。先让双方各挂 7 面，再看第 8 面能改变哪种结果。","8/15 只看了旗子数量。前七面红旗数打平时，第八面有多大机会帮阿橘赢？","如果前七面落后一面红旗，第八面即使是红色也只能追平。"],
"4-3":["两只猫确实对称，可抽到相同号码时谁都没赢。先把平局扣掉。","阿橘抽完，剩下 14 张里有 2 张同号。平局的机会还是 1/5 吗？","第一张抽走后，14 张里有 2 张同号。扣掉平局，剩下的才由两只猫平分。"],
"4-4":["试试第一只坐 2 号，第二只坐 1 号。最后一只还能坐回自己的位置吗？","第一只没抢 12 号座，座位被占的猫仍可能抢。看看哪些猫还会随机选座。","只盯住 1 号和 12 号座。只要两座都空着，随机入座的猫更容易挑中哪一个？"],
"4-5":["这只算了从指定浮标起网。看完落点才下网，四枚都能当候选起点。","从指定浮标开始，能罩住其余三枚的概率是 1/8。换一枚做起点，也算成功吗？","从浮标顺时针撒网就够了。同一段网从另一端反着撒，别重复算。"],
"4-6":["两种花纹有 6 种搭配。选定花纹后，每种都能从 3 枚里挑 2 枚，拿法要相乘。","两对地位一样，先挑条纹还是先挑圆点，都可能得到同一手徽章。","这个比例相当于 90 种拿法。选好两种花纹后，每种能挑出几对？"],
"4-7":["三枚条纹配两枚圆点，和两枚条纹配三枚圆点，是两种不同的拿法。","选哪种花纹拿三枚时，已经分清谁多谁少。再交换两组的顺序，手里的徽章变了吗？","出现三枚的花纹必须全拿，只有一种拿法。挑两枚的花纹才有三种拿法。"],
"4-8":["先选集齐哪种花纹，再从其余 8 张里挑 1 张。第五张的花纹还要再选一次吗？","这是集齐某个指定花纹的机会，题中允许集齐任意一种。","第五张得来自剩下的牌。凑齐四张后，手里的四张不能再选。"],
"4-9":["试试把七级全走成小步。这条路也要和含有大步的跳法一起算。","最后一跳只能从第四级或第六级起跳。从第五级到第七级要跳两级。","一次只能走 1 级或 3 级。试着按走了几次 3 级来分组。"],
"4-10":["两对不同的搭档至少有三只猫。它们都缺同一项技能，三只一起上还能干完活吗？","若三只猫都不会修船，它们搭班就修不了船。每项技能最多能有几只猫不会？","甲乙和乙甲是同一对搭档。数搭档时，你把这对算了几次？"],
"4-11":["第一名先占了一个位置。现在再看两个半区，空位数还一样吗？","三个空位和第一名在同一半区，第二名进这里就会提前遇到它。","另一半区的四个空位都行。第二强的船在那里肯定能赢到决赛。"],
"4-12":["六种四家循环送错的情况之外，两对店铺各自互换货物也能全错。","4 家店有 24 种送法，1/3 就是 8 种。把四家轮换和两两互换分开数。","每家单看有四分之三的机会收错，但送出一箱后，下一家的可选货物就变了。"],
"4-13":["这是四张票颜色全不同的机会。题目要的是剩下的那些情况。","共有 5⁴ 种颜色顺序。先减掉四张全不同的 5×4×3×2 种。","最后一张能和前三张撞色，前三张之间也可能早已撞色。"],
"4-14":["加上 (1−√2)¹² 才凑成整数。加的是个小正数，原数在整数的哪一边？","从整数里减去一个不到 0.001 的小数，试试 1−0.0002。","原数和下一个整数相差不到 0.001。千分位若填 8，还能离它这么近吗？"],
"4-15":["个位是 1 只过了第一关。把票号写成 10k＋1，再检查立方的十位。","票号写成 10k＋1，立方的十位是 3k 的个位。k 有几种尾数能让它等于 3？","票号末位是 1。十位从 0 到 9 各试一次，乘 3 后几个以 3 结尾？"],
"4-16":["灯没告诉你哪一箱是金鱼。金银和银金这两种顺序都要留下。","四分之一是灯亮前的机会。灯亮以后，银银这一格已经排除了。","两种混色确实都能亮灯，题目问的却是两个箱子全是金鱼。"],
"4-17":["每船只拿到一枚金章，银章却可能不止一枚。先算平均每船开几箱。","平均开 x 箱，第一箱必开，开到银章后还得重来。试把 3 代入 x＝1＋x/2。","每艘船最后一枚都是金章，之前开出的银章也会一起倒进徽章堆。"],
"4-18":["1/10 是没抽签前的机会。普通筒连出三支金签有多难？","连出三金，特殊筒的机会是一个普通筒的 8 倍。普通筒一共是 8 个吗？","8∶9 比的是特殊筒和普通筒。要算特殊筒占全部的几成，分母得把两边加起来。"],
"4-19":["若红光占九成，两红比两蓝常见得多。丢掉异色也改变不了这点。","若十次里平均有九次红光，第一下就决定先后会让甲占尽优势。","试试红光占九成的灯。两下同色有 82% 的机会，异色远没有这么多。"],
"4-20":["按远近排好三投，划掉第二投比第一投近的排法。剩下的排法里，第一投有几次最近？","三分之一是事先看第一投最近的机会。现在只保留第一投比第二投近的排列。","给三投按远近排名。划掉第一投比第二投远的排法，还剩几种？"],
"4-21":["第 3 位免单的概率是 0.18。和第 4 位的 0.9×0.8×0.3 比比。","要轮到第五位，第四位就不能撞号。试算前四位图案都不同的概率，再乘 0.4。","轮到第六位时确实有一半机会撞号，可前五位必须先全部抽到不同图案。"],
"4-22":["六种次序等可能的前提是三个价都不同。重复报价也可能出现。","选出三个不同价格，只有一种次序从低到高。这样的选法有几种？","125 种报价等可能。若有 1/10 合格，岂不是有 12.5 种？"],
"4-23":["船长知道哪些箱子是空的，特意避开了珍珠。留下两箱不代表机会就各半。","四分之一是第一次就选对的机会。恰好在这种情况下，换箱会输。","起初有四只箱子，三只是空箱。换箱能赢的条件就是第一下选中了空箱。"],
"4-24":["从 0 开始，反复把消失概率 q 代入 1/4＋3q²/4。能越过较小的根吗？","四分之一只算了第一代就消失。即使生下两条，它们也可能都没后代。","把 q＝2/3 代入 1/4＋3q²/4。算出的结果还等于 q 吗？"],
"4-25":["摸到红贝时，两色都已摸光，说明红贝排最后。这种情况占 1/6，能直接相乘吗？","5/12 算的是蓝贝或白贝已经摸光的机会。题目要求两色都还有剩。","红贝排在最后一枚蓝贝之前还不够。如果白贝已摸光，一样不合格。"],
"4-26":["第一下凑不成红蓝。先数等到第一盏红灯用了几拍，再数等到蓝灯又用了几拍。","一奇一偶有两种排法。等红用奇数拍时，等蓝要用偶数拍，反过来也行。","两段等待同奇或同偶，总拍数就是偶数。按下偶数拍的是小白。"],
"4-27":["第一局共七个位置，阿橘负责四个奇数位。第二局补回寿司后就不再限七口了。","第二局若两只猫都没吃到芥末，就回到开局。每轮小白得先等阿橘没吃中才有机会。","这两个比例对应后吃的小白。阿橘先吃，连第一口的风险也要算上。"],
"4-28":["四分之一是重新随机转一次的风险。现在明确知道有一格安全，下一格不会是它。","只有芥末挨着摆，才只有一个普通格能一步走到芥末。这里芥末也可能分开。","芥末有两份。已经知道当前格安全，还剩几格能放这两份？"],
"4-29":["重新转才是从八格里任选。顺移一步前，已知起点只能是六个普通格之一。","两格芥末紧挨着。站在普通格上，往前一步能踩到后面那格芥末吗？","危险入口只有一个，但起点已知安全。数起点时要排除两格芥末。"],
"4-30":["第二盏金灯只剩 8 个位置可选，其中 6 个不在第一艘船上。再看第三盏。","一共八十四种位置组合。三艘船各选一个位置，合格组合数会是二十八吗？","画三行，每行代表一艘船的 3 个位置。每行圈一格，共有 3×3×3 种圈法。"],
"4-31":["3/8 是先装满的概率。题目问先清空，两个概率加起来应该是多少？","增减各半，起点却没有正好居中。离空仓只有三步，离满仓还有五步。","连减三次就空仓，概率已有 1/8。先加一次再连减四次，也能先空仓吗？"],
"4-32":["若第一只新海鸥选了东船，东船就有 2 只。下一只选东船的机会还是一半吗？","按东、东、西、西算一次。共有六种各去两只的顺序，它们的概率相同。","最终东船至少有一只，西船也至少有一只。东船不可能独占六只。"],
"4-33":["三个时段都可能响汽笛，直接相加会重复算。试试先算三段都安静的概率。","1/8 是整整 15 分钟都安静的机会。哪个数连乘 3 次才会得到它？","若每段响的概率是 3/4，三段都安静就占 (1/4)³。和 1/8 一样吗？"],
"4-34":["这只算了一对指定的鱼有银鳞，其余没有。换一对也算，一共能选几对？","两条有银鳞还不够，另外三条都不能有。要把三次没有银鳞的概率乘进去。","五条鱼里能挑出十对。固定一对后，其余三条都要没有银鳞。"],
"4-35":["先到的可能是任意一只猫。以阿橘为准，小白早十分钟或晚十分钟都能碰面。","若阿橘十二点整就到，小白不能再早十分钟来。靠近两端时，能碰面的窗口会缩短。","4/9 是两只猫到达时间相差超过 10 分钟的概率。先到的还会等吗？"],
"4-36":["即使两个切点分居两半，中段仍可能太长。比如切在十分之一和十分之九处。","三段长度地位对称，只能说明哪一段最长的机会相同。还得看最长段有没有超过一半。","四分之三覆盖的是有一段过长的情况。要围成三角形，三段都得短于半根。"],
"4-37":["前 20 分钟没来船，不会让接下来 5 分钟来船的机会变大。","三十五分钟连已经等的二十分钟也算进去了。题目只问从现在起还要等多久。","已经等过的时间不会改变到港速度。仍按每小时 4 艘算平均间隔。"],
"4-38":["写成 X＝2Z，Z 的标准差是 1。16 是 2⁴，还得乘上 Z⁴ 的平均值。","把 X 写成 2Z。取四次方时，前面的 2 也要连乘四次。","3 是标准差为 1 时的结果。误差放大到 2 倍，四次方会放大几倍？"],
"4-39":["一个港口多赚时，另一个往往少赚。直接算 4＋9，漏掉了这部分抵消。","展开 (a＋b)²，中间是 2ab。协方差在这里也得算两次。","协方差是负数。两地收入相加时，这一项会把总方差往下拉。"],
"4-40":["最后一结一定成环。前两结平均再添 1/5＋1/3 个环，这正好是 1/2 吗？","先选好一个绳头，只剩 5 个可以配对。哪一个能跟它直接围成圈？","最后一结必定成环，但第一结就有机会把同一根绳的两头系起来。"],
"4-41":["要让剩余盈亏和 Y 的协方差为 0。把 h＝2/3 代入 6−4h 试试。","两家店往往一起涨跌。h 若为负，减去 hY 就成了再加一份波动。","展开方差，含 h 的两项是 4h²−12h。求导后代入 h＝3，结果是 0 吗？"],
"4-42":["两枚半只算了第一箱。拿到四枚还可再开，后面那段收入也得算。","首箱平均拿 2.5 枚，有 1/4 机会重开。2.5＋5/4 等于 5 吗？","4 枚是能再开一箱的条件。若整局平均是 4 枚，2.5＋4÷4 也该等于 4。"],
"4-43":["先翻出普通卡，余下 11 张里有 3 张金鳞卡。下一张的机会还是 1/4 吗？","三张金鳞卡把普通卡分成四段。第一段平均有 9÷4 张，之后还得翻一张金鳞卡。","九除以四只数了金鳞卡前的普通卡。让你停下来的那张也要计入。"],
"4-44":["三杯都少于半升也可能溢出，比如每杯 0.4 升。要看三杯的总量。","固定第三杯时，头两杯合格的区域是三角形。底乘高之后别忘了除以二。","只倒两杯水时，有一半机会不溢出。加入第三杯后，留给前两杯的空间会缩小。"],
"4-45":["只算等到第二、第三款的时间，会漏掉最开始必得新款的那一枚。","手里只有一款时，下一枚有三分之二的机会是新款，平均不用等整整两次。","只有等最后一款时才平均要三枚。刚开始抽到哪款都能用。"],
"4-46":["若前两箱重复，第三箱仍有四分之三的机会开出新款，不能总按一半算。","第三箱要同时避开前两箱已有的款式。前两箱不同的时候，新款只剩两种。","这个数是平均没抽到的款数。四款减去没露面的，才是手里的不同款数。"],
"4-47":["直接把两个 20% 相乘，等于假设两家互不影响。题里两家逾期却有正相关。","若两家互不影响，相关系数为 0。一家逾期后，另一家逾期的机会也会变成 0 吗？","两家的标准差都是 0.4。先算 0.25×0.4²，再加上独立时的概率。"],
"4-48":["五币是最低报价的平均值。还要把它从平均最高报价里减去。","15 币是平均最高价。要算价差，还得减去平均最低价。","三个报价把 0 到 20 分成四段。最低价与最高价之间隔着几段？"],
"4-49":["最早一家若很晚才开，最后一家也只能更晚。排序会把独立的时刻关联起来。","若最早一家在第 30 分钟开门，另两家各自平均在第 45 分钟。只看较晚那家呢？","最早开门的时间越晚，最后一家通常也越晚。这个关系应该用正号还是负号？"],
"4-50":["四秒是单只小蟹直走时的平均用时。要等桥清空，得看四个时间里最长的。","8 秒是最迟离桥的时间。四只蟹也可能提前离桥，平均用时会更短。","两蟹掉头就像互换身份。四个直走离桥的时刻把 0 到 8 秒分成几段？"],
"4-51":["一道闸单独看确实放行一半。再把另一道闸不放行的号码划掉。","这个比例把只过了一道闸的也算进去了。两道闸都点头才记一分。","五到八号中有两个偶数。它们都满足条件，各有八分之一的机会。"],
"4-52":["固定一个起点才有这个概率。落定后才选起点，任意一枚浮标都可能带头。","起点那枚已经在网里。每多一枚要落进网，才多乘一个 x。","这个式子算的是固定的弧里至少有一枚。题目要求能找到一段弧把所有浮标罩住。"],
"4-53":["两种对子选定后，第三种花纹还有两种选择，每种都有三张可作散牌。","三张同纹加一对不符合要求。两对之外还得出现第三种花纹。","挑出两种花纹之后，每种能选三种对子。最后的散牌别漏掉另一种可选花纹。"],
"4-54":["试一试走到第三格。能走 111、12、21 三种，而 F₃ 只有二。","走 1 格和走 2 格都算一步。走到同一终点，步数却可能不同。","不能把每一格当成可任意排列的东西。按最后一步走一格或两格来拆分。"],
"4-55":["固定阿橘，再挑两只猫和它一起缺同一项技能。15 数的是阿橘要学的，还是不用学的？","三十五项是整个码头的技能数。每一项都恰好有三只猫不用学。","每项技能恰有 3 只猫不会。若阿橘会这项，能从另外 6 只里选出多少组三只猫？"],
"4-56":["先试八艘船。第一轮避开对手的机会是 6/7，第二轮再乘 2/3。","这是两强第一轮就碰上的机会。要留到决赛，每一轮都得先避开彼此。","这里只让两强躲过第一轮。剩下的船还要重新配对，四强时也可能碰头。"],
"4-57":["五张都不同的机会仍有 58.14%。把它从一里扣掉，看是否已经过半。","7 张够了，6 张呢？把 5 张都不同的概率乘 15/20，再和一半比。","任意两张都能撞号，无须和指定的一张相同。先算六张全不同的机会。"],
"4-58":["“至少一条金鱼”和“随机开箱看到金鱼”不同。两条都是金鱼时，随便开哪箱都行。","这是开箱前两条都是金鱼的机会。现在一条已经确认，只剩没开的那箱要猜。","把硬币选左或选右也列出来。两箱都是金鱼时，不管硬币哪面朝上都能看到金鱼。"],
"4-59":["这是新投挤到最前面的机会。题目问的是它落在原来第一名之后。","第一投已经在前 n 投里胜出。拿它和新投比，双方起点并不对称。","把前 n 投按远近排好，留出中间的空隙。算上两头，新的一投能插在哪几处？"],
"4-60":["四分之一只算下一拍就安静。有了新回声，后面仍然可能全部消失。","试把 1/2 代进 (1＋q＋q²＋q³)/4。结果还是 1/2 吗？","下一拍就安静的概率是 1/4。把 1/2 代入递推式，算出来还是 1/2 吗？"],
"4-61":["若最后一枚就是红贝，蓝贝和白贝都已摸光。这种情况被扣了两遍，要补回一次。","四分之一是整队最后一枚为红贝的机会。那时袋里连一枚贝壳也没有了。","七分之三是只看红蓝时红贝排最后的概率。那时蓝贝已经摸光，恰好不合格。"],
"4-62":["不补时八口平分给两只猫。补回时若第一口就中招，后手连吃的机会都没有。","不补时把芥末排进八个位置。先手负责四个奇数位，后手也有四个偶数位。","补回时，每口遇到芥末的机会都一样。后手得等先手安全吃完才轮得到。"],
"4-63":["随机摆放时，剩七格里有两格危险。挨着摆时，六个安全起点只有一个会挪进危险格。","芥末挨着时，6 个普通格里只有一格往前会踩中。比比 1/6 和 2/8。","随机摆放时，挪一步不会回到现在的安全格。比一比 2/7 和 2/8 的风险。"],
"4-64":["加冰的机会只有 1/3。增减机会不同，胜率还能按箱数平分吗？","连加两箱也只有 4 箱，还没满。中途减过冰，后来也可能装满。","从一箱出发，得先加一箱才有机会满仓。已有两箱时，机会还会和只有一箱时一样吗？"],
"4-65":["两船各有一只海鸥。东船最终能有 1 到 79 只，能有 80 只吗？","两船有名字，东船三十九只和四十一只要分开计，别把两种结果合成一格。","两船对称只保证两边平均数相同。恰好各占一半只是许多分法中的一种。"],
"4-66":["每隔 12 分钟准时来一艘，才方便直接除以 2。随机到码头，更容易碰上长间隔。","往回看和往前看，同样长的时间内没船的概率相同，平均等待也应相同。","到港时间没有固定班次。刚到码头的人，还要按每小时 5 艘算等待时间。"],
"4-67":["Z² 均值是 1，但也会变。求 Z⁴ 的均值，得在 1² 上加 Z² 的方差。","Z³ 在正负两侧大小相等、符号相反。把正负数配对，看三次方能否抵消。","标准正态的中心在零。标准差等于一，不能直接当成第一个读数的均值。"],
"4-68":["1/3 只告诉你两者的相关程度。鱼和冰的波动大小不同，还要乘上 6/4。","冰铺本身也有波动。展开方差后，别漏掉 h² 乘冰铺方差这一项。","试着把 h＝2 代入 36−16h＋16h²。方差真的会降到 16 吗？"],
"4-69":["只倒 3 桶时，不溢出的机会是 1/6。多加一桶，机会反而能升到 1/4 吗？","每桶都不到半升也可能装不下。四桶各有 0.4 升时，加起来就已经溢出了。","一桶水不超过 x 升的概率是 x。从 1 桶增加到 n 桶，还需要做几次积分？"],
"4-70":["每个篓子都要被 6 条鱼避开。6 是连乘的次数，最后要把几个篓子的概率相加？","四分之一是鱼游进指定鱼篓的机会。想让它一直空着，每条鱼都得游去别处。","用 1 减去一直空着的概率，算出的就是篓里有鱼的概率。题目要数空篓。"],
"4-71":["光鱼铺一家就有五成断货机会。即使冰铺每次都跟它一起断货，也不可能更低。","六成是独立时的结果。让冰铺断货的日子全避开鱼铺，能覆盖更多天。","至少一家包含两家都断货的情况。鱼铺断货的那五成日子，没有一天该被划掉。"],
"4-72":["要完全正相关，两家零一记录就得完全相同，可两家的断货率明明不同。","若两家从不同时断货，一家断货就说明另一家有货。它们会不会负相关？","试试把两家断货的日子完全错开。此时协方差为 −0.1，要除以 0.4×0.5。"],
"4-73":["至少一艘在 x 之前到，只能保证最早的船到了。最晚的船也到了，需要几艘到港？","分布函数对了。最后一艘至少和任意一艘一样晚，平均会早于半小时吗？","这是只看一艘船的结果。每多一艘也得在 x 之前到，概率要再乘一次 x。"],
"4-74":["这个密度在接近一小时处更高，适合最后一盏。第一盏应更容易提前亮。","密度算对了，n 个亮灯时刻把一小时分成几段？别漏掉最后一盏亮起后的那段。","1−(1−x)ⁿ 算的是到 x 时已有灯亮的概率。要得到密度，试试对它求导。"],
"4-75":["四分之三只算了一座水池过关。两池各自都要落在缩短后的合格区间里。","每池水位都不超过 0.8 米。合格的 0.6 米该除以 1 还是 0.8？","四分之一表示单池在新范围中低于 0.2 的机会。先改成达标，再让两池一起达标。"],
"4-76":["原来两瓶的位置独立。可排完序，左瓶若靠近右端，右瓶也只能待在右端附近。","四分之一是乘积的期望。先减两个均值的乘积，再除以两者标准差的乘积。","左瓶越靠右，右瓶平均也越靠右。想想左瓶超过 0.9 米时，右瓶能在哪儿。"],
"4-77":["25/12 适用于连续区间。这里只能选 6 个整数，试算它们离中心多远。","把两头配对。2＋7、3＋6、4＋5 的和都一样，每对平均是多少？","三个不同的距离为 0.5、1.5、2.5。把它们各自平方再平均，别提前取整。"],
"4-78":["把 2 代入泊松公式，2² 后面还得除以 2!。你算上这个分母了吗？","恰好两单的概率对了。泊松计数的方差就是该时段的平均单数，不用再平方。","这是 1 小时的结果。20 分钟只占 1/3 小时，平均订单数也要跟着变。"],
"4-79":["三竿是平均落空次数，题目还要把真正钓上鱼的那一竿算进去。","前两竿都得落空，要连乘两次四分之三，只有第三竿乘四分之一。","27/64 是前三竿全落空的机会。第三竿要钓到鱼，最后一个因子应该乘多少？"],
"4-80":["五次里恰好三次成功，还可能第四次就点亮第三盏了。第五次必须固定为成功。","三次是最快的情况，每次都得成功。每次成功率只有一半，平均也能这么快吗？","前四次有六种方法点亮两盏。第五次是指定完成时刻，和平均完成时刻要分开算。"],
"4-81":["浮标可以落在 2.3 米处。这里要量整段的长度，不能只数两端之间的整数。","35/12 是 6 个连续整数的方差。浮标也能停在整数之间，平均时得用积分。","六米是区间长度。方差要把每个位置离五米的距离平方，再取平均。"],
"4-82":["这是把读数标准化后的密度。还原单位时横轴拉宽三倍，高度要跟着缩小。","6 是读数与均值之差。再除以标准差，才知道离平均值有几个标准差。","恰好取到一个指定值的概率为零。密度看曲线高度，正态曲线在这里仍高于零。"],
"4-83":["第二个参数表示每小时来几艘。速率为二，单段平均等待应是半小时。","先数要等几段，再看每小时平均来几艘。题目把这两个数按什么顺序放？","等下一艘才用一段指数等待时间。等四艘要把四段等待时间相加，方差也要相加。"],
"4-84":["五分之三是未损耗比例的均值。损耗比例的均值用第一个参数除以两参数之和。","你只算了 2/5×3/5。求方差还得除以两个参数之和加 1。","Beta 分布的均值是第一个参数除以参数之和。分母该写 3 还是 2＋3？"],
"4-85":["只抽一面旗，红和蓝无法同时出现。知道抽到红，抽到蓝的机会就变成了零。","两件事若独立，同时发生的概率应为两个正数相乘。这里能一面旗同时抽中两色吗？","互斥只问能不能同时发生。红蓝分属不同的旗，一次只能拿走一面。"],
"4-86":["去程选好后，回程除了两条可坐的船，还有四条栈道可以重新挑。","只有渡船不能重复。去程走过的那条栈道，回程仍然可以选。","去程和回程各选十二种，会把两次坐同一条船的路线也算进去。"],
"4-87":["光是从六个位置选出三个闪红，就已经有二十种。剩余三个位置还要放白光。","两次蓝光颜色完全相同。互换它们的位置，收到的信号不会变。","720 把同色的闪光也分开计数了。交换两次红光，信号会变吗？"],
"4-88":["10 只数出了三次蓝光的位置。每个蓝光位置还能在两种蓝色中选一种。","乘一次 2 只选了一次蓝色。三个蓝光位置都能独立决定用哪一种蓝。","写开 (2x)³ 看看。凑出三次蓝光时，系数 2 也要跟着乘三遍。"],
"4-89":["i 小于 N，N/i 就大于 1。概率能超过 1 吗？","增减各半只说明方向公平。若从一箱起步，仓库越大，先装满的机会就越小。","把起点放到满仓边界试试。这个式子在满仓时给零，更像是先清空的概率。"],
"4-90":["0.7 把不到两箱的也算进来了。鱼长的 0.4 是曲线高度，求概率要看面积。","箱数算对了。鱼长是连续的，单独一个点没有宽度，曲线高度不等于概率。","0.3 数的是不到两箱的情况。从“最多两箱”里扣掉它，剩下的是几箱？"],
"4-91":["4/9 是平均重量的平方。每箱按自己的重量平方结账，要先平方再平均。","十八分之一是方差，单位是千克的平方。要变回千克，还要开平方。","三分之二是平均重量。要算平均收入，先算 x² 乘上密度 2x 的积分。"],
"4-92":["两笔账都用到了 X 和 Y。X 贡献 2×4，Y 贡献 −9，能正好抵消吗？","X 的系数相乘是正二，Y 的系数相乘是负一。先算 2×4，再减去 9。","第二笔账里 Y 带负号。两笔账受 Y 的影响方向相反，要减去它的方差。"],
"4-93":["3 只算了天气不变时的波动。换一种天气，平均箱数也变了，这部分不能漏。","直接把 8 和 4 取平均，相当于假设两种天气各占一半。晴天实际占多少？","4 是晴天的方差。还要看两种天气各自的平均箱数离总平均数有多远。"],
"4-94":["取 y 大于 z 试试。两池都不超过 z，较低的那池怎么还能达到 y？","试试 y＝0，水位一定达标。取 z＝1/2，你的式子还能算出概率 1 吗？","这个比例只检查了一池。较低的水位也要达标，意味着两池都不能低于 y。"],
"4-95":["uv 只算甲不超过 u、乙不超过 v。若乙在左、甲在 u 和 v 之间呢？","这个平方只算两瓶都在 u 和 v 之间。靠左那瓶也超过 u，能达标吗？","一瓶在 u 左边，另一瓶落在 u 和 v 之间，也合格。你算进去了吗？"],
"4-96":["假如小蟹刚好全挤在左半边，两个极端位置之和就小于一。翻转只保证分布对称。","只要小蟹没挤在同一点，最左的位置就更小。把许多次结果取平均，差距会抵消吗？","最左的小蟹若在 0.8 右边，最右的还能在 0.8 左边吗？"],
"5-1":["四分之一是明天起雾的概率。后天还隔着一次天气变化，先分明天晴或雾两种。","明天晴和起雾的概率是 3/4 和 1/4。算后天起雾时，两种情况能各占一半吗？","八分之一只算了明后两天都有雾。明天晴、后天才起雾也符合要求。"],
"5-2":["从乙出发虽会回到甲，可下一站若转去丙，就再也见不到乙了。","船到了丙就一直停在那里。按每一步记录位置，它以后每一步都还在丙。","试试从丙出发。船每一步都留在丙，怎么会再也见不到丙？"],
"5-3":["3/4 只是第一步向上的概率。到了第 2 格，还可能一路下移到 0。","起点除以总格数适用于上下等可能。这里往上比往下更容易。","9/16 只算了连续上移两步。“上、下、上、上”这条路也会成功。"],
"5-4":["拿头两箱比较，银银能让小白赢。金开头能让阿橘赢，那银金呢？","开出一条银鱼还不能判小白赢。下一箱如果是铜鱼，连银的进度就清零。","若已经开出一条银鱼，下一箱再出银就输了。出铜才会回到开局。"],
"5-5":["指定三闪命中的概率确实是八分之一，可相邻的三闪会重叠。末尾的红还能当开头。","若开头连闪两次红，第二次红还可以接着用。这时还需要从头开始等吗？","若已经看到红蓝，下一闪又是蓝，末尾还能留下红或红蓝吗？"],
"5-6":["红蓝后又闪红，刚闪的红就是下一次的开头。还要重新等第一盏红吗？","红后再红，进度仍有一盏红。红蓝后再红，也回到同一个状态。","等红蓝蓝时，红红和红蓝红都没成功。它们末尾的红能否接着当开头？"],
"5-7":["两种三闪序列单看一样常见，但红后只要连出两蓝，小白就会抢先结束游戏。","开头两蓝还不够。第三下若是红，往后再连出两蓝，小白就先赢了。","第一盏红亮过以后，任何新一串蓝光前面都是红。试找一条此后阿橘能赢的路线。"],
"5-8":["两种序列的重叠方式不同。看见第一对连红时，若前一盏是蓝，你已经赢了。","开头两红的概率已有 1/4。接着不管再来多少红，第一下蓝光都会让船长赢。","最初两闪有四种等可能结果。只要没从两红开场，第一对连红的前面就一定是蓝。"],
"5-9":["三轮是已有两枚同色之后的平均等待。最初三色各异，还要先用一轮。","变成二比一后，先抽到落单那枚就一定成功。若两色数量对调，仍是二比一。","假设有一红两蓝，先抽红。再抽任意一枚蓝的都能成功，两种选择都算了吗？"],
"5-10":["即使潮位没有偏向，下一秒潮位的平方平均也会增加一。试试从零出发。","潮位平方平均多 1，秒数又多 1。两者相加后，读数平均会多多少？","潮位下一秒的平均值和现在一样。可每秒都要多减 1，读数还能保持原来的平均值吗？"],
"5-11":["七步是一路向右到桥头的距离。小猫可能反复折返，也能从左端离桥。","走一步就到第 2 或第 4 格。两处的剩余步数取平均，还要加上刚走的一步。","49 是把两个桥头都当成离你 7 格。小猫往左只要走几格就能停？"],
"5-12":["6 条只算了收工前的收获。最后那一网还会捕到 1 条或 2 条。","每网都有 2/5 的机会收工。平均网数是 1÷(2/5)，不用凑成整数。","第一网平均有 3 条。还有 3/5 的机会能接着撒，后面的收获也要算。"],
"5-13":["七十种钞票队列等可能。若成功率为四分之一，成功队列数就不会是整数。","第一位交一币只是开头顺利。后面若紧跟两张二币，第二次找零就会失败。","收零钱记＋1，找零记−1。把开头到首次缺钱的符号全翻转，最后余额是多少？"],
"5-14":["指定四闪全绿的概率是十六分之一。但只要中间一红，已经积累的绿灯就全没了。","三连绿平均要等十四闪。再试一闪若遇红，还得重新等完整的四连绿。","先等到三连绿，再多看一闪。若这次是红灯，还得从头等四连绿。"],
"5-15":["红蓝红蓝的末两盏也能当开头。相邻两组闪光会重叠，不能当成独立尝试。","试着把两组红蓝红蓝写在一起。第一组末尾的“红蓝”能同时当第二组的开头吗？","红蓝红蓝的首尾只能重合两盏。已有红蓝红再闪红，最后一盏红仍能保留。"],
"5-16":["东港去程便宜，西港后程便宜，可它们不能直接拼起来。两段要在同一个港口衔接。","走东港花 1＋6，走西港花 3＋2。两个结果都是奇数，哪条路能刚好花 4 币？","这是全程走东港的费用。比较一下走西港多花的第一段和省下的第二段。"],
"5-17":["三币是只剩两轮时的平均收入。多出第一轮后，遇到四币就能直接卖。","两币半只算了必须成交的最后一轮。前两轮的低价都可以放弃。","不能回头挑三次中的最高价。第一轮若只有一币或两币，剩下两轮平均能卖三币。"],
"5-18":["首局投 2 币，赢后有 10 币。下一局要变成 16 或 8，赚和亏能一样多吗？","首局投六币，输后只剩两币。下一局即使翻倍，也凑不够决胜局需要的八币。","第一局若全押又输，余额就归零。橘队还有连赢两局夺冠的可能，手里却没钱了。"],
"5-19":["有 2 币时再玩一轮就走，可能带走 3、4、0 币。平均下来比现在多还是少？","余额 3 币时，再玩一轮就走，可能拿到 4、5、0 币。平均比直接走多吗？","余额 5 币时再玩一轮，可能赚 1、赚 2 或亏 5。值得等到 6 币吗？"],
"5-20":["有 2 币再赚 2 币，能带走 4 币。超过 3 币的部分也归你。","有 2 币时，下一轮会带走 3、4 或 0 币。再倒推有一币和零币时的均值。","16/9 是已有 1 币时的结果。开局还可能赚 2 币或直接清零。"],
"5-21":["把四张全翻完确实收支相抵。可若只剩黑卡，提前停手就能保住已有收益。","若首张是红卡，当场停就能保住 1 币。若首张是黑卡，还能靠剩下两红一黑多赚点吗？","首张红卡能保住一币，首张黑卡却先亏一币。后续收益要扣掉这笔亏损再平均。"],
"5-22":["没看到读数时才从 0 算起。现在已知第 2 小时的潮位，只要估计之后的变化。","第 2 小时的潮位已经确定。算方差时，应从第 0 小时还是第 2 小时开始计时？","未来 3 小时平均涨跌为 0。要报第 5 小时的潮位，还要加上现在的读数。"],
"5-23":["知道第一块表的读数，就能把它平方得到第二块表的读数。两者怎会互不影响？","完全正相关时，一个读数升高，另一个也跟着升。试试潮位从 −2 变到 −1。","若两次读数完全负相关，第一块表涨，另一块就得跌。试试潮位从 1 涨到 2。"],
"5-24":["试试前 3 分钟涨 2，后 3 分钟跌 1。虽先涨后跌，最后低于 0 吗？","一半只保证了第三分钟高于零的机会。后面三分钟还有可能继续涨，那样就不合格。","3/8 比“先涨后跌”的 1/4 还大。要跌到零以下，光是先涨后跌够吗？"],
"5-25":["3 是距离。标准布朗运动经过 t 个时间单位，潮位的标准差是 √t。","6 是两条报警线之间的距离。无论碰到哪一条，报警时潮位的平方是多少？","报警线相距 6。每个单位时间都有固定的机会涨过 6，只要涨这么多就一定会碰线。"],
"5-26":["这只算了最后还在二以上的轨迹。中途摸到二又落回来的，也要算进去。","时刻四的方差是四，标准差是二。查标准正态表前，门槛还要除以标准差。","Φ(1) 算的是最后低于 2 的概率。先涨到 2 再落回 1，算不算碰过 2？"],
"5-27":["2 是目标高度。很久以后，仍没到达的概率约为常数除以 √t，累加起来会有限吗？","碰到 ±2 任一条线就停，才平均等 4。这里只等 ＋2，潮位可以往下走很远。","某一刻高于 0 的机会是一半。要看以后能否碰到 ＋2，时间可以一直往后延长。"],
"5-28":["正四比负二远。没有漂移时，较远的边界反而更难先到，检查两种颜色是否放反。","虽然潮位上下对称，两条边界离起点的距离却不同。先到较近一侧更容易。","若绿灯占 1/4，平均潮位是 4×1/4−2×3/4。它等于起点 0 吗？"],
"5-29":["小艇平均往上走，更容易先到 ＋1。你选的概率却比一半还小。","成功线和失败线一样远，但小艇有向上的趋势。往两边走的机会还一样吗？","试用 e⁻ˣ 记位置，两端读数是 1/e 和 e。按所选概率算，平均是 1 吗？"],
"5-30":["试用 e⁻²ˣ，系数 a＝−2 得满足 a/2＋a²/2＝0。代入验算一下。","没有漂移的布朗运动会反复回来。这里还有向上的趋势，有些路线会一直避开负三。","小艇平均向上漂。先算它在到达 +3 前碰到 −3 的机会，再把上边界逐渐移远。"],
"5-31":["读数乘 2，方差要乘 4。预测下一刻时，潮位前的倍数也会变。","方差对了。若第一小时潮位是一，第二小时潮位的预测仍是一，仪表却要再乘二。","二是原始潮位的方差。仪表在时刻二把潮位放大两倍，方差要按倍数的平方变。"],
"5-32":["展开 (B＋dB)³。含 (dB)² 的项要按 dt 来算。","这是 dB 前的系数。题目要找 dt 前的系数，要用到二阶导数。","三次方的二阶导数确实是六倍潮位，伊藤公式里还要乘上二分之一。"],
"5-33":["单轮出八和指定两轮连出五的概率相同，可一个五被打断后小白得重新积累。","掷出一次 5 还不能赢。下一轮如果既没出 5 也没出 8，两只猫又回到起点。","4/9 是小白先连出两个 5 的概率。两只猫的胜率加起来该是多少？"],
"5-34":["同样三闪，失败后的进度不同。连蓝被红打断得从头来，红蓝蓝却能留下这盏红。","三连蓝要先等两连蓝，平均六秒。再试一秒若亮红，就得重新等三连蓝。","两场都先闪“红蓝红”。等红蓝蓝时，最后这盏红可以接着用，等三连蓝时呢？"],
"5-35":["蓝蓝红能赢过一半。再找一种，只要先出现连红，就几乎肯定能抢在船长前面。","选蓝红蓝，双方机会各半。若已闪出红红，选什么能在下一次蓝光时立刻赢？","开头若是红红蓝，三连红就断了，船长却只差一红。你能利用这两盏连红吗？"],
"5-36":["若先手选三连红，后手确实能赢到 7/8。可先手也会挑最难被针对的灯语。","后选能看到对手的组合。若先选红红蓝，开头一旦是蓝，蓝红红会不会先出现？","单独看每组三闪都等可能，抢先完成却不公平。试比较三连红和蓝红红谁更快。"],
"5-37":["先用两枚浮标检验。第一轮必定同色，这个式子却要等两轮。","代入 n＝2，只用一轮就能同色。这个式子却给出了三轮。","每轮未必都能少一种颜色。三枚中已有两枚同色时，抽到同色的两枚就白忙一轮。"],
"5-38":["4/15 是还不知道结局时的概率。第一轮多一枚红浮标，后来全红的机会也会变大。","1/3 算的是最终全红的机会。现在已经知道全红，要反推第一轮发生了什么。","首轮增红且最终全红占 (4/15)×(3/6)＝2/15。再除以最终全红的概率。"],
"5-39":["要在蓝灯前一秒停笔，就得在这一秒知道下一盏是蓝色。现有记录还不够。","第五秒闪红时，你还无法断定后五秒不会再有红灯。等到第十秒判断就晚了。","第一秒就可能要求停笔，可那时还没看到第二盏灯，无法判断两盏是否同色。"],
"5-40":["把灯塔往远处移，先碰到它的机会应当下降。看看这个分式会随 a 怎么变。","令 a 和 b 都等于一，第一步必定停。两段距离直接相加就会多算一分钟。","若左边只隔一格，右边很远，先碰到两边的机会就不同。算平均时间时还能各占一半吗？"],
"5-41":["用两艘送冰、两艘取冰试试。六种排法里，只有送送取取和送取送取能顺利完成。","试试两送两取，6 种顺序里有 4 种会缺冰。2/3 算的是成功还是失败？","各次取冰是否顺利取决于前面的库存。先连送两箱，接下来两次取冰就都有保障。"],
"5-42":["把起点到第一次碰 0 的那段上下翻转。起点变成 −2，终点仍是 2，要净升几格？","碰过 0 和碰过 4 的机会一样。试试上下交替走 8 步，两边都没碰到吧？","八步回到原处共有七十条等可能路径。乘上这个比例，得到的合格路径数不是整数。"],
"5-43":["试试 n＝2。绿灯后接红灯，之前等到的那盏绿灯还算吗？","先试 n＝2。等一盏绿灯平均要 2 分钟，再等一分钟，若遇红灯还得重来。","这个式子在两连绿时碰巧成立。试算三连绿，遇到红灯后前面的进度会全部作废。"],
"5-44":["末尾的红和红红都能接上开头。检查这两种重叠，各该加上 2 的几次方？","你算了末尾两盏红和开头的重合。最后一盏红单独也能做开头，还得加 2。","开头三盏是红红蓝，末尾三盏是蓝红红。它们对不上，不能多加 2³ 秒。"],
"5-45":["上小时油价相同，一艘船空舱，另一艘满舱。这小时能卖的油会一样多吗？","同样的历史均价下，手里的现金可能连手续费都不够。想想下单时需要检查什么。","同样交易一次，买一桶和卖一桶，手里的钱和油都不同。只记次数够吗？"],
"5-46":["首轮拒绝后还能听两次，平均能拿到 8.5 币。现在就接下八币，会放弃这份机会。","第二轮若报八币，拒绝就只剩最后一轮，平均七币。八币该不该现在接？","首轮若报十币，继续等只能平均拿到 8.5 币。没必要把门槛抬到十二币。"],
"5-47":["试试决胜局，U 为六十四，D 为零。如果一币也不投，输球后余额怎么归零？","本局开始的余额应在两个目标中间。若 U 和 D 都为正，这个方案投入会超过余额。","赢时加一次投入，输时减一次投入。两个结果之间的差距是投入的两倍。"],
"5-48":["再转一次，五种奖励是 1 到 5 枚，清空会亏 12 枚。加起来是赚还是亏？","只要继续和离场的期望持平，就已经可以走了。再往下试一枚。","五枚是单次最高奖励。要判断继续是否划算，需要把五种可能的奖励都加起来比较。"],
"5-49":["试试剩三黑一红。原本红黑一样多，现在抽出的红签多了两张，余额该是正还是负？","剩三黑两红时，停手赚 1 币。若再抽，抽红就停赚 2 币，抽黑则剩两黑两红。","抽过的签不放回。若只剩三黑一红，下一张翻出黑签的机会就已经高于一半。"],
"5-50":["只抽一次标准正态数 Z，每次报 √t·Z。涨跌都由同一个 Z 决定。","看一秒内的变化量。题中第二个参数写的是方差，这里比标准布朗运动大一倍。","潮位一直是 0，均值也符合。还得检查每段的涨跌有多大、不同段是否独立。"],
"5-51":["过一秒，exp(3B) 的均值是 exp(9/2)。除以 e³ 后是 1 吗？","时间增加 h，潮位平方的条件均值只增加 h。扣掉两倍的 h 就减过头了。","试从 0 走一秒。潮位平均还是 0，但潮位平方的平均值呢？"],
"5-52":["这是时刻 t 的潮位密度。首次到达要看 t 之前有没有碰过 3。","3/√t 的导数是 −3/(2t√t)。检查系数里的 1/2 和分母里的 √t。","碰过三又掉回去的轨迹也算。反射原理会给终点高于三的概率再乘二。"],
"5-53":["若从两条线的正中间出发，两侧才都是四格。眼下负二更近，停在两侧的机会不同。","4 只算了停在 −2 时的平方。虽然先到 6 的机会小，算平均时也不能漏。","36 只算了停在 6 时的平方。还有不少路线会先碰到 −2。"],
"5-54":["展开 p(x＋Δx)，二次项前的 1/2 要保留到最后。","取 μ＝1，小艇平均向右走。展开 p(x＋Δx)，p′ 前的平均系数是正是负？","从上边界出发就已经成功，从下边界出发就已经失败。检查两端的函数值是否放反。"],
"5-55":["均值为 0 还不够。假设第 1 秒潮位是 1，预测第 4 秒读数时该乘几？","乘以 √t 会使方差再乘 t。这个随时间变大的倍数也会改变下一刻的条件均值。","固定时刻的 √t 是常数。它乘在均值为零的变量上，乘完均值仍然为零。"],
"5-56":["正负潮位的三次方平均能抵消。但如果已经知道当前潮位是 1，下一秒还能这样算吗？","若现在潮位是 2，下一秒潮位的三次方平均会增加 3×2。只减 3 够吗？","算算 tB 的微分。其中有一项 Bdt，乘三再加上去，就和原来的漂移同方向了。"],
"5-57":["3/20 只算了从东港去西港再返回。第一天停在东港的概率算进去了吗？","从东港到西港这一步不能跳过。除了初始位置，还要乘上两次转港的条件概率。","到了西港，下一站要回东港。检查末一步用的是回东港的概率，还是留在西港的概率。"],
"5-58":["从丁港出发，下一站仍在丁港。它满足“下一站会离开”吗？","看看丁港。题目同时要求一定回来和下一步先离开，永远停在原地并不合格。","从甲出发后，航线里没有任何一条能回甲。看看哪两港能来回往返。"],
"5-59":["只有在甲区，下一分钟才可能出雾。到了乙区，还得先回甲。","在乙区有一半机会原地停留。回甲平均要两分钟，回甲以后又得从头开始。","六分钟是从乙区起步的平均时间。从甲出发，第一分钟就可能直接出雾。"],
"5-60":["判断下一步只需知道当前位置。再比较东、西两边的机会，平均会往哪边走？","假设现在站在 0。下一步平均位置是 1×3/4−1×1/4，和现在一样吗？","方向偏东并不要求记住以前怎么走。只用当前位置就能写出下一步的两个去处和概率。"],
"5-61":["固定步数时平均潮位为 0。这里一碰到 ＋1 就停，停下时还能读到别的数吗？","停表前涨跌机会相同，停表后读数不动。哪种情况下，下一步平均读数会变？","停表以后读数不再变。先想想触发停表的读数，再看下一步会不会偏高或偏低。"],
"5-62":["东线平均 6 币算对了。再跟西线的固定费用比一比，哪条更省？","要拿到这个均价，得先看风向再换线。下决定的那一刻，风向还没揭晓。","两币只在顺风时才有。逆风也占一半机会，十币的花费不能漏掉。"],
"5-63":["投 10 枚赢后有 42 枚。42 在 64 和 32 正中间吗？","现在还没到决胜局。若全投又输，橘队仍可能连胜夺冠，但账户已经清零。","48 枚是橘队赢下这局后才需要的。现在还是平手，还要考虑本局输掉的情况。"],
"5-64":["前两分钟和后六分钟的增量独立，可第八分钟的读数仍包含前两分钟的变化。","先算两个读数的标准差，分别是 √2 和 √8。相关系数的分母是它们的乘积。","6 是后面那段独立变化的方差。两次读数共同经历的只有前几分钟？"],
"5-65":["试把 a＝−1 代入 a＋a²/2。后面那一项只补回了一半。","指数系数 a 为正时，a 和 a²/2 都为正。相加能得到 0 吗？","把 −1/2 代入 a＋a²/2，得到 −1/2＋1/8。两项能抵消吗？"],
"5-66":["波动项算对了。展开 X² 时，(2dB)² 还会贡献 4dt，外面另有一个 t。","即使 X 不动，t 也在变。对 tX² 中的 t 求导，还剩什么？","先看 2X×2dB，再看 (2dB)²。第二项应当等于几倍的 dt？"],
"6-1":["股价升高，按约定价卖出的权利会变得没那么值钱。","行权价越高，按约定价买入就越吃亏。看涨会更贵吗？","利率越高，看跌行权时收到的钱折到今天还值那么多吗？"],
"6-2":["52−49 算的是看涨比看跌贵多少。还得从 8 币里扣掉这个差。","股价 52 高于行权价现值 49，看涨该更贵。11 比 8 高还是低？","两张期权同价需要股票价格恰好等于行权价的现值。"],
"6-3":["10 只算了今天行权的价差。等到期再付款，今天要备多少？","存着买股票的钱才能赚利息。期权本身会付利息吗？","今天行权按合约交 50。48 是为将来付款而预存的金额。"],
"6-4":["先算开仓收支。卖出收 16，买入得付 18，今天会倒贴。","今天买一张花 8，卖一张只收 6，没能净收钱。","试试到期价 50。买的那张拿不到钱，卖的却要赔 10。"],
"6-5":["利率为零时，时间损益要抵消波动收益。Gamma 为正，Theta 呢？","把 0.2×50 整体平方，乘 0.04 后只除一次 2。","0.04×(0.2×50)² 算得 4。公式前面的 −1/2 乘了吗？"],
"6-6":["44.8 只计入了股票这一边。行权时还要付钱，得扣一项。","35.2 是公式里要减去的那一项。前面的股票价值 80×0.56 算了吗？","两个 80 的权重不同。比较 0.56 和 0.44 再作差。"],
"6-7":["经典模型允许免手续费交易。再找找哪种变化会让股价突然跳一下。","模型正是靠随时调整持股，来抵消期权的价格波动。","模型允许利率固定。看看哪个选项会让股价曲线断开。"],
"6-8":["70% 是船长的预测。定价用的概率要让期末均价等于 20×1.05。","按 35% 算，期末均价是 20.25。存款本息却是 21。","各占一半会得到 22.5。拿它和今天存入 20 的本息比一比。"],
"6-9":["再求一次导数时，1/S 的导数为负，留意一阶项的符号。","第一次求导得到 u′/S。再求导时，分母也会跟着变。","对 u′ 求导还得乘 dx/dS。x＝ln S，这个因子是多少？"],
"6-10":["只有碰到 15 才收 5 币。期限无限也可能一直碰不到。","0.4 是碰到目标的概率。真碰到了，每次能领几币？","3 币买半股，到时值 7.5 币。凑够 5 币需要几股？"],
"6-11":["试试票价 5 币和 15 币各占一半。先算两笔付款再平均，会是 10 吗？","鱼票从 10 跌到 5，合约多付 10 币。涨到 15，也会少付 10 币吗？","14.4 是把 1.2 乘了两次。题给的 1.2 已算进整年的波动。"],
"6-12":["卖 26 股只够抵消 40 张期权的影响。原有的 5 股呢？","股价上涨时，期权和股票都涨。再买股票，两边能相互抵消吗？","5 股和看涨期权都随股价上涨而增值。算总数该加还是减？"],
"6-13":["股价低于行权价一截时，Delta 会趋近 0。这里两价相等。","若始终高于行权价一截，才会趋近 1。这里价差一直为零。","看涨的 Delta 是正态曲线下的一部分面积。总面积才 1。"],
"6-14":["期权只相当于 38 股，你已卖空 55 股。再卖会更接近目标吗？","要保留 38 股空头。原来卖空 55 股，买回 38 股后还剩几股？","Delta 变小了。已卖空 55 股，还要加到 93 股吗？"],
"6-15":["三个月是 1/4 年。波动幅度要乘 √(1/4)，直接乘 1/4 就少了。","8 币接近按一年算的结果。只剩三个月，波动幅度要缩小。","10 币只是这三个月的股价波动幅度。估算券价还要乘约 0.4。"],
"6-16":["剩余时间在分母里还要开方。把 1/4 开方再取倒数。","剩余时间的平方根确实减半了，但它出现在分母里。","Gamma 的分母里有剩余时间的平方根。时间变短，分母会不变吗？"],
"6-17":["股价很高时，看涨券约值股价减行权款现值。越接近到期，扣得越多。","股价刚好等于行权价时，看涨券还得等股价涨。时间越短，机会越少。","股价还远低于行权价。时间越少，涨过门槛的机会就越小。"],
"6-18":["算 Gamma 的影响要把跌幅平方。−3 的平方还是负数吗？","二阶泰勒展开要除以 2。检查 0.8 乘 9 之后还差哪一步。","Delta 为零只抵消了一阶变化。再算算 Gamma 乘跌幅平方的一半。"],
"6-19":["波动率从 22% 到 25%，变了 3 个百分点。代入时要写成 0.03。","Vega 为正，波动率也上升，两个正数相乘会让组合增值。","25% 是现在的波动率。Vega 要乘的是它从 22% 涨了多少。"],
"6-20":["21% 是从今天的一张报价反推的参数，未来实际波动仍不确定。","行权价本身也会改变价格，只比较波动率排不出三张期权的贵贱。","先算一买两卖的到期收支。只凭波动率高低，能保证每种情况都不亏吗？"],
"6-21":["波动率从 10% 到 20% 时涨价更多。中间价会低于两端均价吗？","价格曲线向下弯。连接两端，直线的中点还在曲线上吗？","两人的公式都乘了同一个正股价。去掉它，会改变谁高谁低吗？"],
"6-22":["0.018 已经乘过 0.9。要还原原来的数，该再乘还是除？","0.018 是折到今天的密度，别漏掉题里给的 0.9。","1 减去一边的概率，才是另一边的概率。密度只是曲线的高度。"],
"6-23":["12 是到期最多收到的差额。题目问今天的上限，还得贴现。","39.9 只把 42 折回今天。股价到 50，买的收 20，卖的要付多少？","28.5 只把 30 折回了今天。试试股价到 50 时两张券合计能领多少。"],
"6-24":["11 币是看跌期权的到期支付。两张票合计花了多少？","鱼价跌到 39，看跌能拿回 11。和花出去的 7 比，哪边更多？","看涨拿不到钱。看跌能按 50 卖掉值 39 的鱼，差价是多少？"],
"6-25":["2.8 是到期的平均支付。折回今天，还要用上 0.95。","5.2 用了领不到钱的概率。能拿到 8 币的是哪种情况？","7.6 对应一定能领到 8 币。只有鱼价过线才会付款。"],
"6-26":["行权价 49 的券每张能领 1 币，阿橘买了几张？","刚好 50 没有跨过门槛，倒是 49 那张看涨已经能领钱。","数字期权只在严格高于 50 时给 1，踩线时没有半份奖励。"],
"6-27":["试试 A 比 B 贵时，交换有收益，B÷A 却小于 1。这个式子能给出正数吗？","一股 B 值 B 币。把 A 币换成 B 的股数，要用 A 除以多少？","取 A＝6、B＝3 试试。交换有收益时，这个式子却给了零。"],
"6-28":["两股往往同涨同跌，比值的变化会抵消一部分。不能直接把两份 30% 相加。","0.5 用来算协方差。先把两股收益的方差相加，再减去两倍协方差。","波动率相同还不够。只有两边完全同步，随机波动才会抵消。"],
"6-29":["第一个渔场更稳。两个收益不相关时，最小方差组合应更偏向它。","对半分时，第二个渔场带来的方差是第一个的四倍。往哪边挪钱能降风险？","你用的是 10% 和 20% 的反比。求最小方差，要先把这两个数平方。"],
"6-30":["50 币能应付最坏的一天。题目只要求覆盖 95%，能少留些吗？","一分钱都不留，只能覆盖没损失的那 90% 的日子。","1.85 是平均损失。遇到损失 5 币的日子，这笔钱仍然不够。"],
"6-31":["单船有 96% 的机会平安。两船都平安的概率 0.96² 还够 95% 吗？","要亏 20 币得两船都出事。这个概率是 4%×4%，有 5% 吗？","0.8 是两船的平均损失。留这么多连一艘船的事故都赔不起。"],
"6-32":["96 只算了久期的影响。还要加上凸性带来的 100×20×0.01²÷2。","凸性为正，收益率变动又要平方，二阶修正应当往上加。","收益率上升会让债券跌价。检查久期项前面的负号。"],
"6-33":["10.5 只算了 3 张固定债。卖空的 2 张浮息债该加还是减？","浮息债是卖空的，它的金额久期在组合里要用负号。","3.5 只对应一张固定债。先算 3×350−2×50，再除以债价。"],
"6-34":["期货结算时可能收钱，也可能付钱。每天结算就一定更有利吗？","远期晚结算，收钱和付钱都会推迟。利率已知，就能把两边都折到今天比。","利率为正也能算出每笔钱到期时值多少。关键是每天的利率都已知。"],
"6-35":["远期减期货等于协方差除以 E[D]。分母为正，分子呢？","要同价，E[DS] 就得等于 E[D]×E[S]。协方差为负时可能吗？","E[DS]−E[D]×E[S] 就是协方差。它的正负题里已经给了。"],
"6-36":["Vasicek 确实会回到均值附近，但随机项系数不随利率变。","Ho–Lee 的漂移只看时间。利率偏高时，模型会自动把它往回拉吗？","利率从 1% 涨到 4%，波动幅度得翻倍。固定波动率能做到吗？"],
"6-37":["利率是 1% 还是 8%，同一时刻的 θ(t) 都一样。它能专门压低高利率吗？","固定的 b 不随利率变。它能在利率低时往上推，高时往下拉吗？","利率越高，＋ar 越大。它会把偏高的利率拉回来，还是继续往上推？"],
"6-38":["市价涨了，约定的买价没涨。按约定价买入是不是更划算了？","股价大跌时，看跌能赚更多。股价大涨时，买方可以不行权。","试试不分红的欧式看涨。利率升高时，未来行权款的现值会下降。"],
"6-39":["欧式只能等到期。若两次到期之间有大额分红，长期看涨可能更便宜。","想想利率为正、股票几乎不值钱时，越晚收到行权款，现值越低。","试试零利率、无分红的平值期权。若股价持续波动，期限长些，两张券都可能更贵。"],
"6-40":["48 减 41 漏掉了分红。直接持股能领到分红，期权组合领不到。","算成 10 币，是把 3 币分红加上去了。持有这两张期权能领分红吗？","这是要付的钱。先从 48 扣掉分红，再和行权款现值 41 比大小。"],
"6-41":["54 减 46 给出的是上界。看跌若因提前行权更值钱，价差会缩小。","题目用看涨减看跌。股票现价高于行权价，下界也为正。","8 是欧式期权的价差。美式看跌可以提前行权，若它更贵，价差会怎样？"],
"6-42":["期权保证最多花 K 就能补回股票。银行里的 K 还会生利息。","S−K 是今天已经拿走的部分。到期还剩多少得从存款本息算。","银行里确实有这么多钱，可还欠着一股股票，得先买回来。"],
"6-43":["若股价已跌到零，看跌可以马上兑现行权款。等到期会少赚一段利息。","除息之后已经错过了分红。想靠持股领到这笔钱，应在何时行权？","不分红时，晚付款还能多赚利息。股价刚超过行权价，就急着买合算吗？"],
"6-44":["试试到期价 40。卖出的三张都要赔钱，买的五张却拿不到钱。","两档都买入，今天得付 3＋5 币，不满足零成本。","两张都卖，今天先收 3＋5 币。到期股价若是 20，两边都要赔钱。"],
"6-45":["组合里还有卖空的 Δ 股，每股值 S。算利息时，能只看期权价值 V 吗？","卖空股票抵消了含 μ 的那一项。还有哪一项来自股价波动的平方？","股价变动的平方给出 σ²S²dt。乘上 Γ/2 时，前面该加还是减？"],
"6-46":["试试到期固定付 1 币的合约。利率为正时，越接近到期，现值还会不变吗？","乘 exp(rt) 会把利息再算一遍。要折回今天，该乘什么？","资产本身有漂移 b。想想 b 恒为 1 时，条件均值还会保持原样吗？"],
"6-47":["3.08 算的是看涨。看跌用 50×(1−0.38)−48×(1−0.46)。","2 币只算了 50−48。股价涨得很高时，持有人还可以放弃卖出。","不能把两边本金都当作 50。股票一边要用 48 乘上 1−0.46。"],
"6-48":["对冲后，股票的预期涨幅会抵消，不必等于存款利率。","复制看涨时可能要借款买股票，禁止借款反而会限制交易。","股票涨 1%，期权可能涨得更多。调好持股数和现金就能复制。"],
"6-49":["对 S_T＞K 两边取对数，再把 Z 单独放左边。右边是 −d₁ 还是 −d₂？","股价越高，拿到的股票越值钱。只算行权概率再乘现价，漏了这一点。","负号对应终价低于行权价的情形。看涨买方在哪一侧才会行权？"],
"6-50":["期限翻倍，方差也只翻倍。τ² 却会变成原来的几倍？","只乘一个数，曲线的尖角还在。股价有波动时，取平均会把尖角磨圆。","平移只能挪动尖角。把不同股价下的支付取平均，尖角还在吗？"],
"6-51":["这是到期平均能领的钱。还要把这笔钱折回今天。","试试终价为 1 和 3，各占一半。先取倒数再平均，和先平均再取倒数一样吗？","同一条路径上，利率越高，终价越高，倒数越小。折回今天还要再打一次折。"],
"6-52":["Vega 看波动率变动的影响。题里只调了利率。","Delta 看股价变化的影响。题中股价动了吗？","Theta 衡量过了一段时间的影响。这里时钟没动，只改了利率。"],
"6-53":["φ(d₁)/φ(d₂) 的指数是 (d₂²−d₁²)/2。检查两个平方的顺序。","d₁ 比 d₂ 大 σ√T。两个数左侧的正态曲线下面积能一样大吗？","若两项本来就相等，看涨价格将恒为零。求导后要比较的是密度。"],
"6-54":["两价相同只让 ln(S/K) 变成 0。利率和波动率那两项呢？","0.401 是正态曲线另一侧的面积。看涨用的是 d₁ 左侧的面积。","0.25 是算出的 d₁，还要用它去查一次标准正态分布表。"],
"6-55":["股价涨，看涨券的 Delta 也变大。少卖股票还能抵消它吗？","卖股所得减去期权价格，才是存款 SΔ−V。对 S 求导，哪两项能抵消？","股价变化时 Delta 也会变。原来的卖空股数无法继续抵掉它。"],
"6-56":["看涨价减看跌价，得到一条直线。直线的二阶导数是多少？","股价离行权价很远时，越接近到期，价格曲线越直。弯曲程度会变大吗？","两张券的价差是股价的一次函数。对股价求两次导数，Gamma 相差多少？"],
"6-57":["股价远低于行权价时，φ(d₁) 比 √T 更快降到零。两者相除还会变大吗？","股价远高于行权价时，券价接近股价减行权款现值，变化速度有限。","试试股价远高于行权价。券价几乎只随行权款现值变化，速度会无限大吗？"],
"6-58":["Theta 看时间往前走时券价怎么变。过一天，剩余期限是增加还是减少？","越接近到期，股票和行权款这两项的现值都在涨。行权款是要付的，该加还是减？","离到期越近，股票这部分的现值越高。它对应的变化应该记正还是负？"],
"6-59":["卖空让斜率变负，直线却还是直线。直线的二阶导数是多少？","Delta 只在此刻抵消了一阶变化。股价继续变、时间继续走，盈亏也会变。","看涨期权随股价上涨而增值。要找抵消收益的因素，试着让时钟走一格。"],
"6-60":["15.6 对应波动率变动 1.00。上升一个百分点要再乘 0.01。","看涨价减看跌价不受波动率影响。若一张涨一张跌，价差还能不变吗？","价格变化要乘 √0.25。把它当 1，会多算一倍。"],
"6-61":["这几张券同日到期。横轴从左到右变的是行权价，时间并没有往后走。","这些数是从期权报价反推出来的，计算中没有用到过去的收益记录。","对称微笑在高行权价那头应重新上翘。这里向右走一直在下降。"],
"6-62":["试试零利率且股价等于行权价。价格曲线向下弯，先算价再平均反而更便宜。","股价远低于行权价、波动率很低时，曲线向上弯，抽样定价可能更贵。","看涨价对波动率并非直线。先算价格再平均，和先平均再算价格可能不同。"],
"6-63":["9 币是现金给出的上限。股价到 40 时，四分之一股够付吗？","10 币是到期最多要付的钱。把它折到今天，还是 10 币吗？","6 币能覆盖支付，只说明上限。股价低于 30 时能领到钱吗？"],
"6-64":["若鱼价跌到 40，卖出的看跌要赔 10。题目要求跌了也有收入。","两张都卖出后，鱼价偏离 50 越远，向买方赔的钱越多。","若鱼价跌到 40，你想领 10 币。两张看涨能领到多少？"],
"6-65":["N(d₁) 对应普通看涨的 Delta。这张过线后只领固定的 1 币。","这个式子是数字期权的价格。要算对冲股数，得再对股价求一次导数。","d₂ 的分母有 σ√T。对股价求导时，√T 是常数，怎么变成了 T？"],
"6-66":["两档行权价相距 2ε。每档拿 1/ε 张，过线后会付到 2 币。","价差越窄，每组能领的钱越少，要多拿几组才能凑够 1 币。","每档拿半张时，总支付是 ε。若 ε 改变，就不再固定为 1 币。"],
"6-67":["28.97 只算了拿到 A 的那部分价值。行权时还要交出一股 B。","你只算了 0 到 0.2 的面积。还有 −0.2 到 0 这一段。","两股今天同价，一年后仍可能拉开差距。届时不合算就能放弃交换。"],
"6-68":["第一支船队波动更小。你算的 3/14 是给哪一支的？","5/8 按标准差的反比分钱。算方差得先把标准差平方，还得算两队的协方差。","25/34 对应零相关。题里两队的协方差是 0.2×15%×25%。"],
"6-69":["9 币是升 10 个基点的跌幅。题里只升 1 个基点。","90 币对应利率上升 1 个百分点。这相当于 100 个基点，题目只升了几个？","一个基点写成小数是 0.0001。你是不是多写了一个 0？"],
"6-70":["0.943 年对应固定债。试把 16%−r 拆成两份 8% 减一份 r。","0.481 年对应普通浮息债。半年后若加息，这张债第二期反而少付利息。","108 只把本息相加。按当前曲线估，两次收款 4 和 104 都得折现。"],
"6-71":["仓储费会增加成本，持有收益会抵掉一部分成本。再看 u 和 y 的正负号。","只有收益刚好抵消融资和仓储成本时，报价才会等于现货价。","利率已知，结算款到期值多少能提前算。每天结算就一定更贵吗？"],
"6-72":["盈利推迟到账，反而错过了高利率时再投资的机会。","比较盈利和补款时的利率。先收的钱能生息，先付的钱可能要借。","利率高时多头收到钱，正好可以存起来。要补钱时才需要借款。"],
"6-73":["Vasicek 直接模拟的只有短利率，其他期限的利率要再推算。","CIR 让短利率的波动随利率高低而变。整条远期曲线还得另外算。","Ho–Lee 可以匹配初始曲线，但直接模拟的仍是短利率。"],
"6-74":["60 减 50 用了两个不同时间点的钱。将来的行权款今天值多少？","60 是现价。先用 60÷0.9 算到期均价，再扣 50 并折回今天。","试让终价恒等于 60÷0.9。这个例子满足均值条件，价格却低于 20。"],
"6-75":["存外币赚的是外币利息。第一个 q 能直接填本币利率吗？","模型中期货的平均涨幅要为零。若填 q＝0，r−q 还剩多少？","外币可以存在外币账户赚利息。先找出这一笔持有收益。"],
"6-76":["6 币是碰到 30 时才付的钱。股票今天只值 12，复制用不着先备齐 6 币。","0.2 是持仓的股数。题目问的是现在买这些股票要花多少币。","凑够 6 币，每股能卖 30 币。先用 6÷30 求股数，再按现价算花费。"],
"6-77":["卖期权已抵消一半 Delta。再卖 30 股，会不会多卖了？","买入期权会继续增加正 Gamma。股票的 Gamma 为零，补不回这一项。","卖 15 张只消掉 3 个单位的 Gamma。无论再卖多少股票也消不干净。"],
"6-78":["股价涨到 70 时，阿橘必须按 50 交出股票。想想谁的收益有上限。","股价涨到 70，阿橘持股值 70。还要扣掉卖出看涨应赔的 20。","阿白买了看跌。即使股价跌到 30，她仍能按 50 卖出股票。"],
"6-79":["试试股价为 50。卖出的 60 档要赔 10，买的 45 档能收钱吗？","跌破 45 后，两张看跌都会增值，收入无法停在 15。","卖出看跌需要在下跌时掏钱，和题目要求的收款方向相反。"],
"6-80":["全都买入后，股价高于 60 时每涨 1 币，组合还会多收 4 币。","设股价为 60。低档能收 20，卖出一张中档只能抵消 10。","只留下两端时，股价到 60 已经能领 20，无法回到零。"],
"6-81":["第二次收盘已经到过 70。触发作废条件后，再跌回来也不能恢复。","15 币对应最高价 70 减去 55。第二张用的是三次收盘的平均数。","先查 70 有没有让第一张作废。再把三次收盘价的平均数和 55 比一比。"],
"6-82":["拿现价和 50 比会忽略付款时间。今天要和行权价的现值比较。","同价要求现价等于行权价现值。48 和 46 之间还有差额。","50 减 46 是行权款折现的差额。平价公式还要用到股票现价。"],
"6-83":["500 用的是 0.25−0.20。要比较方差，两个数各自该先做什么？","先相减再平方，和合约要求的先平方再相减，结果一样吗？","实现方差更大。你收的是实现方差，减去约定方差后该是正还是负？"],
"6-84":["两股平均涨幅相同，A/B 的均值仍可能变。先对 1/B 用伊藤公式。","对分母取倒数带来的方差项为正。用 B 的方差减两股协方差。","换成 B 计价后，A/B 是鞅。未来的平均值还会比现在多 1% 吗？"],
"6-85":["全投第一支船队，权重和也是 1。可预期收益只有 4%，漏了哪条限制？","船队之间也会一起涨跌。只看各自的方差，漏掉了它们之间的协方差。","两条限制都满足了。现在要挑的是波动最大的组合，还是最小的？"],
"6-86":["发生亏损的只有三天。取最差五天时，还要补上两天零损失。","损失为零的日子已有 97 天，累计概率在这里就跨过了 95%。","80 是最坏的一天。预期短缺要把最坏五天都算进平均数。"],
"6-87":["市值相同，久期却是 5 年和 2 年。两边会跌一样多吗？","收益率上升时，多头亏，空头赚。久期更长的是哪一边？","债价下跌，卖空那边赚钱。把两边都当成损失，哪一笔的符号错了？"],
"6-88":["Hull–White 也让利率回到均值附近。它还能随日期调整哪个参数？","两种模型都能用高斯短利率给零息债定价，难点在同时匹配多种期限。","把未来一段时间的短利率累积起来，就可以给更长期的现金流折现。"],
"7-1":["log₂n 只数了翻倍几次。最后一轮就得检查 n 个箱子。","最后一轮才查 n 个箱子。前面的轮次需要查这么多吗？","试试 n＝8。前几轮合计只查 1＋2＋4 个，比最后一轮还少。"],
"7-2":["这是三步都做完的结果。第二步只写入 y，x 还没做最后一次异或。","12 是 y 的初值。第二步要用刚更新的 x 和原来的 y 再异或一次。","第一步把 5⊕12 存进 x。第二步只改 y，最后别写反顺序。"],
"7-3":["例子里的 9 只有一个，找不到相同的下一项，但它也得留下。","拿连续三个 4 试试。隔一个留一个，开头和末尾的 4 都会被留下。","例子里的 2 出现两次，也要留下最先出现的那个 2。"],
"7-4":["二次项是 −2x²。第一步应该算 3×2−2，别漏了负号。","得到 4 以后，要先乘 2 再加 5。霍纳法每一步都要乘一次 x。","从常数项 −4 开始会把系数顺序倒过来。先找 x³ 的系数。"],
"7-5":["若均价涨了 4，五笔总额就得涨 20。实际只换了一笔，差多少？","新来的 19 比换掉的 9 多了 10 币。总价增加，均价会下降吗？","均价涨 1 只对应总额涨 5。先算新旧两笔的差，再平分给五笔。"],
"7-6":["插入第 8 个箱子时，只有前 7 个要右移。新箱子也算进去了吗？","插入最便宜的箱子就得挪七次，前几个箱子的移动也要累加。","贵箱给便宜箱让一次路，这一对就排好了。你是不是把每对数了两次？"],
"7-7":["16 次只够合并一层。每组从 1 箱变到 16 箱，需要翻倍几次？","写入 32 次只合了两层，这时每组才四个箱子。还得合到 16 个。","每层都写 16 次。沿着 16→8→4→2→1 数一数，一共拆了几层？"],
"7-8":["第 3 名先当基准就能直接比较。换成第 7 名先当呢？","如果第 4、5、6 名中的一个先当基准，两端就分开了。这样的选法有几种？","第 1、2 名先当基准，都分不开第 3 和第 7 名。它们也该算进分母吗？"],
"7-9":["若第五张永远不能与自己交换，最后一个位置就不可能保留原票。","第一轮只能把前两张票放到最后。其他三张还能排在最后吗？","五张票按 1 到 5 排好。每轮都选第一张，重来一次能换个结果吗？"],
"7-10":["1/3 是第三条刚到达时入选的机会。还要避开后面五次替换。","3/8 是从第四条到第八条都未替换的概率。第三条最初还得先入选。","第 8 条有 1/8 的机会换掉旧消息。想保留第 3 条，最后一步该乘多少？"],
"7-11":["30 次要把 16 箱完整扫两遍。配对后，最轻和最重各只剩 8 个候选。","每组有 8 箱。先拿第一箱当参照，剩几箱要和它比？","15 次只够找一个极值。配对后，轻组和重组各有 8 箱，各要比几次？"],
"7-12":["还剩 32 个可能的位置。每查一次都能减半，查到只剩一个还要再查吗？","检查中间一盏可以一口气排除半段，不必从 33 开始逐个查看。","32 是候选位置数。每次检查有亮暗两种结果，能把候选范围对半分。"],
"7-13":["往左看价格会下降，完全可能从 63 降到 50，第一行还得保留。","左上角只知道小于 63，可能正好是 50。整列都能排除吗？","最后一行右端确实大于 63，但往左还会减小，整行不能都删。"],
"7-14":["这 50 秒里，算第 n−1 项就占了一半以上。重算它只要 1 秒吗？","两次递归一大一小。第 n 项花 50 秒，第 n−1 项也要这么久吗？","算下一项时还得完整重算当前项，光这一部分就要约 50 秒。"],
"7-15":["17 把所有正收益都加了起来。日子要连续，夹着的亏损不能直接跳过。","从第 2 天连到第 4 天，5−2＋6 能超过 7 吗？","6 是单日最高收益。把那天和前两天连在一起试试。"],
"7-16":["把 n＝0 代进去，按位与仍然会得零。题目却要求排除零。","6 是正偶数却不是 2 的幂，这条规则还会漏掉 1。","末位为 1 只能说明是奇数。试试 3 和 4，两个都会判错。"],
"7-17":["左移两位相当于乘 4，再加一个 x，只凑出了五箱。","左移三位已经算了八箱。要凑成七箱，接下来该加还是减？","每左移一位就翻一倍。左移七位相当于把单价乘 128。"],
"7-18":["抛 3 次只有 8 种等可能结果。要占 5/16，得选两种半，办得到吗？","抛 5 次能选 10 种结果中奖。少抛一次，中奖的种数减半后还是整数吗？","16 是需要区分的等可能结果数。每多抛一次，结果数就翻一倍。"],
"7-19":["你只算了第一轮。两枚都朝下时还会重来，中奖概率和平均次数都会增加。","每轮有 1/4 的机会重来。平均轮数 E＝1＋E/4，能达到 2 吗？","去掉重来后，两正只有一种，一正一反却有两种不同的顺序。"],
"7-20":["九盏灯的亮暗组合只有 512 种，无法给 700 个航标各分一种。","把检测器减掉一个，仍有 1024 种亮暗组合，足够区分全部航标。","同一航标能接多盏灯。3 盏就有 8 种亮暗组合，再多几盏呢？"],
"7-21":["2.75 是四条路径的到期平均支付，今天的价格还要乘贴现因子。","要逐条路径判断是否行权。41 和 50 这两条路径都能拿到钱。","鱼价 30 和 37 的两条路径都付零。算平均时，分母还得算上它们。"],
"7-22":["9 是方差。标准正态乘 9 后方差会变成 81，先对目标方差开方。","Φ 把数值换成概率。手里已经有概率 U，要往哪个方向查？","这个式子的均值是 9，方差是 12²。和题目要的一样吗？"],
"7-23":["曲线在 0.7 处高 1.4，包络高 2。你是不是除以 2 除了两次？","50% 是随机候选的平均接受率。这次已知横坐标，得看该处的高度。","0.7 处的曲线高 1.4，包络高 2。落在 1.4 和 2 之间的点能接受吗？"],
"7-24":["模拟次数变成三倍，标准误只会缩到原来的 1/√3，还不够小。","样本量变为 4 倍，标准误才减半。0.6 减半能到 0.2 吗？","标准误从 0.6 降到 0.2 得除以 3。√8 够大吗？"],
"7-25":["8 对应两笔收益不相关。这里相关系数为负，会抵掉更多波动。","协方差是 −0.5×4×4。算 X＋Y 的方差时，要加两倍这个负数。","16 是单笔的方差。两笔负相关的收益相加再平均，起伏会小得多。"],
"7-26":["所有数只除以 2，新均值还是 1.5。怎么让它变成 0？","7−3 是它离均值多远。再算算这段距离有几个标准差。","原来的 7 比均值高 4。标准差从 2 缩成 1，这个差距也要跟着缩小。"],
"7-27":["参考期权的模拟均价比理论价低半币，误差为负。减去负数会让目标均价上调。","参考期权的模拟均价是9.5币，比理论价10币低半币。修正时只用差额的八成。","参考期权的模拟均价比理论价低半币，目标均价该怎么调？修正时还要乘0.8。"],
"7-28":["风暴出现的机会从 2% 提到 20%。每次仍算 100 币，就会高估赔款。","2 币是所有天气的平均赔款。单看遇到风暴的样本，它的权重是多少？","风暴已经比原来常见 10 倍。再把每次赔款也放大 10 倍会怎样？"],
"7-29":["现货从 48 涨到 52，共跨了两步。算 Delta 时，分母用 2 还是 4？","0.4 是二阶差分的分子。单边步长是 2，还得除以它的平方。","0.4 和 0.6 是两段斜率。算 Gamma，用斜率之差除以步长 2。"],
"7-30":["先算 1566÷2000。用这个占比乘正方形的面积 4，再看小数位。","0.783 是圆占正方形的面积比例。由比例求圆面积，还要乘正方形面积。","边长确实为 2，但从占比还原圆面积要乘正方形的面积。"],
"7-31":["直接平均得到8度，相当于三点各占三分之一。这里左右各占四分之一，中间占多少？","左边比中间低 4 度，右边比中间低 8 度。两个温差各取四分之一，中间要降几度？","6 度是左右两点的平均温度。中间原来的 12 度也要占一半。"],
"7-32":["空间步长减半，分母就要除以 4。分子只除以 2，比值还会不变吗？","分母已经缩小，再把分子放大，比值只会离原值更远。","时间不变，空间步长减半，分母就只剩四分之一。比值会从 0.4 涨到 1.6。"],
"7-33":["前向欧拉只用当前时刻的邻点温度，没用到下一时刻的那一半。","后向欧拉只用下一刻的温差。这里还用到了哪一刻的温差？","蛙跳法会用到前一刻、现在和下一刻。题里只用到两个时刻。"],
"7-34":["不管给 n 乘多大的固定数，n 足够大时，3n² 都能超过它。","T(n)÷n² 不超过 7。它能像 log n 那样一直变大吗？","n³ 确实够大，但增长太快。T(n)÷n³ 会越来越接近 0。"],
"7-35":["试试只有一张票。平均也要看一张，n/2 合适吗？","只剩最后一张时也必须翻开看，不能靠排除法提前结束。","这里每次只能查看下一张，没有一次排除剩余一半的步骤。"],
"7-36":["拆到最后有 n 个小任务，每个至少花 1 步。第一种总共只要 log n 步吗？","合并 n 个数要 n 步。换成两组，每组各合并 n/2 个数，合计要花几步？","若合并花 n² 步，光最后一次就超过 n log n。各层总开销未必相同。"],
"7-37":["看完中间的船号，已经排除了一半。为什么还要两边都查？","查完中点能排除半段。下一轮留下的船号远少于 n−1 个。","可以直接读中间那一个船号。哪一步需要扫过全部 n 个？"],
"7-38":["试试 x＝2、y＝3。两步后 x＝5、y＝2，算 y−x 能得 3 吗？","两步后，y 已经是原来的 x。若再改 y，x 里仍是两个数的和。","x 已经装着两数之和，再加 y 会把原来的 x 多算一次。"],
"7-39":["最高次系数直接记下，无须先乘 x。每次算出的新值也能盖掉旧值。","逐项重算各次幂才会累加出这么多乘法。霍纳法每读一个新系数只乘一次。","最高次系数直接记下。三次多项式还剩几个系数要读，每读一个要乘几次 x？"],
"7-40":["当 m＝n 时，正好有一个完整窗口。若从第二组开始，唯一的结果就丢了。","开头的报价还没凑满 n 条，补零会引入题目中不存在的价格。","试试 6 条报价，每 2 条算一组。只看头尾，第二、三条的平均数去哪了？"],
"7-41":["倒序时，每对箱子只换一次先后。每对都数了两次吗？","倒序放 4 箱，要依次挪 1、2、3 次。每箱只算一次够吗？","任取两个箱子有一半机会排反。先数有多少对，再乘 1/2。"],
"7-42":["每一层都要合并全部船号，即使已经排好也不省略。别只算一层的工作。","每层共处理 n 个船号。每次对半拆，拆到单个船号需要 n 层吗？","即使每次合并都比到最后，对半拆分的层数也不会随输入顺序增加。"],
"7-43":["每轮都选到最小数，要比 n−1、n−2、…、1 次。加起来试试。","每次都挑到最小数的机会很小，但仍有可能。最坏情况要算上它。","若基准落在中间，两边就分开了。平均情况能当作每轮都抽到最小数吗？"],
"7-44":["每张票抽数的机会一样。把两张票的原位置交换，谁更容易抽到小数？","每轮只要随机挑一张票，交换一次。哪一步需要把剩下的票看一遍？","试试只有两张票。排序或交换都有机会颠倒次序，这就是奇排列。"],
"7-45":["第 2 箱和第 3 箱比完，轻的和重的还要各跟第 1 箱比一次。","第一个箱子直接兼任最重和最轻，不用和自己比较。随后每对只比三次。","逐箱和最重、最轻都比才要 32 次。先两两配对，每对能省一次。"],
"7-46":["若第 k 盏才亮，逐个查就要问 k 次。位置翻倍时，代价也跟着翻倍。","只查平方数也要约 √k 次。k 很大时，这远超 log k。","每次跳 100 盏，仍要约 k/100 次才碰到亮灯。耗时跟 k 一起长。"],
"7-47":["算 F₅ 要算 F₄ 和 F₃。算 F₄ 时又得算 F₃，哪些项还会重复？","只保留最近两项能节省空间，但仍然得从头往后加近 n 次。","缓存消掉了重复计算，仍要算出前面每一项。想想怎样一次跨过多项。"],
"7-48":["前两天加起来亏了 3 币。把这段开头去掉，剩下的连续区间会更赚钱。","第 4 天亏 2，第 5 天赚 5。连上这两天，总收益更高还是更低？","从第三天连到第五天，中间第四天的 2 币亏损也得一起算进去。"],
"7-49":["两个首位相同的机会总是 1/2，和 p 无关。后面的位还没比呢。","固定十位只有 1024 种结果，像 1/3 这样的概率无法精确表示。","第一处不同时 U 的位更大，就说明 U＞p。这个区间占的是 1−p。"],
"7-50":["最右边第一盏也亮着，个位权重是 1。故障编号应当是个奇数。","右数第四位的权重是 2³。位数从一开始，指数要少一。","第 7 盏也亮了。你把它代表的 2⁶ 加进去了吗？"],
"7-51":["把正态随机项取指数，平均值会大于 1。直接用 rT 会把平均股价算高。","期限翻倍，布朗运动的方差也翻倍。若用 σT Z，方差却会变成几倍？","试试让 Z 取很大的负数。这个加法公式会算出负股价。"],
"7-52":["接受后的候选值仍然非负。标准正态的负半轴也要分到一半概率。","减一后样本不会低于负一，标准正态却有一部分落在负一左边。","平方后仍然没有负数，而且候选值离零的距离也被改变了。"],
"7-53":["前面是方差，后面是标准误。后面的数平方，能得到前面的数吗？","方差等于标准误的平方。0.5 的平方能有 2.5 吗？","25 是单条路径的方差。先把它除以 100，再开平方求标准误。"],
"7-54":["取绝对值后一个负数也没有了。标准正态有一半机会取负数。","第一步抽到 0.8，后面就都得用 0.8。各步还独立吗？","每个数乘 2，方差就乘 4。它还能保持标准正态分布吗？"],
"7-55":["若被积函数恒为 1，取任意多个点都能算准，误差会是零。","Sobol 点会填补彼此的空隙，不能直接当成互相独立的点。","增加点数后，误差还取决于函数形状和维度，未必按固定比例下降。"],
"7-56":["今天的价格还不知道。哪个时刻能直接从合约里读出该付多少？","行权价只是支付公式中的门槛。到期时不同股价对应的支付通常不同。","算下一层某一点的温度，要用到两边的温度。只填一个点，旁边的数据从哪里来？"],
"7-57":["代入旧温度 12，算的是前向欧拉。后向欧拉要把新温度也写进等式。","若新温度是 0，两边温差就都是 0。按新温差算，怎么会降了 12？","设新温度为 x，左侧温差是 −x。右侧的温差也算了吗？"],
"7-58":["时间步数翻倍，每步时间减半，比值降到 0.15，仍在稳定范围。","空间步长平方与时间步长都缩到四分之一，比值仍为 0.3。","每步时间缩到四分之一，比值降到 0.075。超过稳定上限 0.5 了吗？"],
"7-59":["你只算了第一层。第二层有 4 个规模为 n/2 的任务，合计要花多少步？","单是最顶层就需要 n² log₂n 步，已经超过这个量级。","往下一层，任务数乘 4，每个任务的规模平方却除以 4。还剩哪个因子在变？"],
"7-60":["把 i＝2 代进去，每次都换掉第一条，两条消息的机会就不相等了。","第 9 条独占 8/10，前 8 条合起来只剩 2/10。每条机会一样吗？","读到第二条时，这条规则只给它三分之一的机会。两条消息并不公平。"],
"7-61":["起点只看一次。最多左移 11 格、下移 7 格后仍在表内，越界就不再查看。","12 只够横着走完一行。遇到偏小的数，还可能向下移动多次。","每次比较都能排除一整行或一整列，无须挨个检查所有格子。"],
"7-62":["第一天就把历史最小值更新成 −8。用 −8 减它自己，会得到多少？","当天的累计值减自己，相当于一天都没选。题目允许吗？","连续亏损，累计值每天都创新低。只挑一天的话，哪天亏得最少？"],
"7-63":["要平均拿 8 币，今天就得知道明天是 0 还是 10。做得到吗？","5 币只算了等待。今天能直接拿 6 币，程序却在每条路径上先挑较大值。","程序先将 0 和 10 分别与 6 比较，再取平均。直接平均明天的收入漏了一步。"],
"7-64":["向右走时斜率为正，分布函数应该从 0.5 往上增加。","0.399 是每单位长度的斜率，这一步只走了 0.1 个单位。","0.0399 是这一步增加的量。出发时已经有 0.5，要把它加回来。"],
"7-65":["这是在 x＝0 时的密度比。把 x＝1 代进去，看看包络还盖得住吗？","分母是 exp(−x)。除过去，指数里的 −x 应该变成什么符号？","M＝2 够大，还能再降吗？把 f(x)/g(x) 的指数配成平方，找最大值。"],
"7-66":["这是两笔支付之差的方差。最后还要把支付差除以 2h，方差怎么变？","支付差要除以 2h。算方差时，分母 2h 也得平方。","共用随机数，支付差仍可能是 0 或 1。结果有变化，方差就不会是 0。"],
"7-67":["旧温差之和是 −24。设新温度为 x，还要把 −24 和 −2x 取平均。","这是只用新温度计算散热的结果。两端为零时，旧温度产生的散热更大。","中间点向两端散热。新温度是 x，左右温差之和就应是 −2x。"]};

/* The identities here are indices into the original question, never A/B/C/D. */
(()=>{
'use strict';
const safe=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const guide=['阿橘','白爪','海盗船长','阿七','小满','灰尾','可可','卷毛'];
const clue=(q,i)=>window.CatClues[q.key]?.[i-1]||q.hint;
const summary=q=>window.CatPlain?.[q.key]||window.CatEpisodes?.[q.key]?.[7]||q.hint;
const icon=`<svg class="sleuthLens" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3"><circle cx="13" cy="13" r="9"/><path stroke-linecap="round" d="m20 20 8 8M9 13q0-4 4-4"/></svg>`;
const portrait=ch=>{
 const i=ch?ch-1:7;
 return `<span class="sleuthFrame" aria-hidden="true"><span class="sleuthArt" data-ink-cell="detective-${i}" style="--px:${i%4*100/3}%;--py:${i<4?0:100}%"></span></span>`;
};
const balloon=(ch,caption,body,key='',tone='')=>{
 const content=key&&window.CatPlainView?window.CatPlainView.feedback(body,key):'<p>'+safe(body)+'</p>';
 return `<div class="clueTalk ${tone}">${portrait(ch)}<div class="clueBalloon">${caption?'<strong>'+safe(caption)+'</strong>':''}${content}</div></div>`;
};
const trackKey='quant-cat.detectives.v1';
const shelf=window.CatCollection(trackKey,window.CatClues),examined=shelf.items;
let saved=true;
function refresh(){
 for(const el of document.querySelectorAll('[data-case-key]')){
  const ready=examined.has(el.dataset.caseKey);
  el.classList.toggle('closedCase',ready);
  el.setAttribute('aria-label',ready?'对比选项，已结案':'对比选项');
 }
}
window.addEventListener('storage',e=>{if(e.key===trackKey||e.key===null){shelf.load();refresh()}});
function finish(key){
 saved=shelf.add(key);
 refresh();
}
function wrong(host,q,order,attempts){
 const quiz=host.closest('.mainq');
 const options=quiz.querySelectorAll('#options .choice');
 const replay=attempts.length>1;
 const experiment=(window.CatTrail||window.CatAssets)&&window.CatStudy.replaysChoice(q);
 host.innerHTML=`<div class="clueScene" data-case-wrong>
  <div class="clueNow" id="wrongClue"></div>
  ${experiment?'<div class="clueFoot"><button data-trail-wrong>分金币</button></div>':''}
 </div>`;
 const note=host.querySelector('.clueNow'),test=host.querySelector('[data-trail-wrong]');
 function show(j){
  const id=order[j];
  // A pending answer still owns aria-pressed. Only the clue uses aria-current.
  for(const n of attempts){
   if(n===j)options[n].setAttribute('aria-current','true');
   else options[n].removeAttribute('aria-current');
  }
  if(test){
   test.setAttribute('aria-label','分金币，检验选项 '+'ABCD'[j]);
   test.onclick=()=>window.CatTrail.launch(q,id,order,attempts.map(n=>order[n]));
  }
  note.innerHTML=balloon(q.ch,'',clue(q,id),q.key);
 }
 for(const j of attempts){
  const b=options[j];
  b.setAttribute('aria-label',b.textContent+'，'+(replay?'回看错因':'答错'));
  if(!replay)continue;
  b.disabled=false;
  b.setAttribute('aria-controls',note.id);
  b.onclick=e=>{
   e.stopPropagation();
   if(host.hidden){
    const hint=quiz.querySelector('[data-hint-box]');
    if(hint)hint.open=false;
    quiz.querySelector('[data-learn][aria-expanded=true]')?.click();
    host.hidden=false;
   }
   show(j);
   host.scrollIntoView({block:'nearest'});
  };
 }
 show(attempts.at(-1));
}
function finishWrong(host){
 for(const b of host.closest('.mainq').querySelectorAll('#options .choice.wrong')){
  b.onclick=null;
  b.disabled=true;
  b.removeAttribute('aria-controls');
  b.removeAttribute('aria-current');
  b.setAttribute('aria-label',b.textContent+'，答错');
 }
}
function fit(d,el){
 const bottom=d.getBoundingClientRect().bottom-16;
 const top=d.querySelector('.studyHeading').getBoundingClientRect().bottom+8;
 const rect=el.getBoundingClientRect();
 if(rect.bottom>bottom||rect.top<top)d.scrollTop+=rect.top<top?rect.top-top:Math.min(rect.bottom-bottom,rect.top-top);
}
function investigate(q,order,seenWrong){
 const d=window.CatStudy.pop('猫探长 · 选项调查','caseDesk','<div class="caseBody"></div>');
 const box=d.querySelector('.caseBody');
 const ids=order||[0,1,2,3].map((_,j)=>(j+q.ch+(q.n||0))%4);
 const seen=new Set();
 const rows=ids.map((i,j)=>`<button data-suspect="${j}" aria-pressed="false"><span class="caseTag">${'ABCD'[j]}</span><span>${safe(q.options[i])}</span>${seenWrong?.includes(i)?'<small>错选过</small>':''}</button>`).join('');
 box.innerHTML=`<div class="caseTitle"><span>${safe(q.key)}　${safe(q.title)}</span><small data-clue-progress>已看 0 / 4</small></div>
 <details class="casePrompt"><summary>回看题目</summary><p>${safe(q.q)}</p></details>
 <div class="suspectList">${rows}</div><div class="caseAnalysis" aria-live="polite"></div>
 <div class="caseSummary" hidden></div>
 <div class="caseBottom"><button class="studyGo" data-case-back>回到题目</button></div>`;
 const result=box.querySelector('.caseAnalysis'),end=box.querySelector('.caseSummary');
 const buttons=[...box.querySelectorAll('[data-suspect]')];
 const back=box.querySelector('[data-case-back]');
 back.textContent=document.querySelector('.hasEpisode[open]')?'返回讲解':'回到题目';
 back.onclick=()=>d.close();

 refresh();
 buttons.forEach((button,j)=>button.onclick=()=>{
  const i=ids[j],right=i===0;
  const fresh=!seen.has(i);
  seen.add(i);
  buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===j)));
  button.classList.add(right?'caseTrue':'caseFalse');
  button.querySelector('.caseTag').textContent='ABCD'[j]+(right?' ✓':' ×');
  box.querySelector('[data-clue-progress]').textContent='已看 '+seen.size+' / 4';
  const answer=right?summary(q):clue(q,i);
  result.innerHTML=balloon(right?0:q.ch,'ABCD'[j]+' · '+(right?'为什么选它':'哪里想错了'),answer,q.key,right?'rightClue':'');
  if(right)result.insertAdjacentHTML('beforeend',`<details class="casePrompt caseProof" data-cp-proof="${safe(q.key)}"><summary>展开完整推导</summary><p>${safe(q.explain)}</p></details>`);
  if(right)window.CatZoom?.attach(result.querySelector('.caseProof p'),q,true);
  if(seen.size===4&&fresh){
   const known=examined.has(q.key);
   finish(q.key);
   end.hidden=false;
   end.innerHTML=`<div class="caseRibbon">${icon} ${saved?(known?'复盘完成':'结案 · 收下破案笔记'):'已结案 · 仅本次有效'}</div><p>${window.CatPlainView?.phrase(window.CatFirstHints?.[q.key]||q.hint,q.key)||safe(window.CatFirstHints?.[q.key]||q.hint)}</p>`;
  }
  fit(d,result);
  if(seen.size===4&&fresh&&result.offsetHeight+end.offsetHeight+32<d.clientHeight-d.querySelector('.studyHeading').offsetHeight)fit(d,end);
 });
}
function addButton(host,q,order,wrongIds=[]){
 if(!host||!window.CatClues[q.key])return;
 const el=document.createElement('button');
 el.className='caseEntry';el.dataset.caseKey=q.key;
 el.textContent='对比选项';
 el.setAttribute('aria-haspopup','dialog');
 el.onclick=()=>{
  // Closing the dialog should return focus to the visible menu trigger.
  document.querySelector('[data-quiz-menu]')?.focus({preventScroll:true});
  investigate(q,order,wrongIds);
 };
 host.append(el);refresh();
}
function records(box,questions,trails,onPlay){
 const list=questions.filter(q=>trails[q.key]?.length);
 if(!list.length||!box)return;
 const el=document.createElement('button');
 el.className='caseHistory';
 el.innerHTML=`${portrait(0)}<span><strong>错选回放</strong></span><i aria-hidden="true">›</i>`;
 box.before(el);
 el.onclick=()=>{
  const d=window.CatStudy.pop('猫探长 · 错选回放','caseDesk','<div class="caseBody"></div>');
  const body=d.querySelector('.caseBody');
  function render(at){
   const q=list[at],misses=trails[q.key];
   body.innerHTML=`<div class="caseTitle"><select aria-label="选择错题">${list.map((item,i)=>`<option value="${i}" ${i===at?'selected':''}>${item.key} · ${safe(item.title)}</option>`).join('')}</select><small>${at+1} / ${list.length}</small></div><p class="traceQuestion">${safe(q.q)}</p>
    <div class="traceList">${misses.map(i=>`<details><summary>${safe(q.options[i])}</summary>${balloon(q.ch,guide[q.ch]+'的线索',clue(q,i),q.key)}${window.CatTrail||window.CatAssets?'<button data-check-clue="'+i+'">用实验查一查 →</button>':''}</details>`).join('')}</div>
    <div class="caseBottom"><button data-older ${!at?'disabled':''}>上一题</button><button data-replay class="studyGo">重新做题</button><button data-newer ${at+1===list.length?'disabled':''}>下一题</button></div>
    `;
   d.scrollTop=0;
   body.querySelector('select').onchange=e=>{render(+e.target.value);body.querySelector('select').focus({preventScroll:true})};
   body.querySelector('[data-older]').onclick=()=>render(at-1);
   body.querySelector('[data-newer]').onclick=()=>render(at+1);
   body.querySelector('[data-replay]').onclick=()=>{d.close();onPlay(q.key)};
   for(const b of body.querySelectorAll('[data-check-clue]'))b.onclick=()=>window.CatTrail.launch(q,+b.dataset.checkClue,null,misses,'回到错选回放');
   body.querySelectorAll('details').forEach(t=>t.addEventListener('toggle',()=>{if(t.open)fit(d,t)}));
  }
  render(0);
 };
}
window.CatDetective={wrong,finishWrong,records,addButton};
})();


;
/* The stem is canonical. Every mark must be an exact, unambiguous range. */
(()=>{
'use strict';
const ids=[0,1,2];
function locate(stem,row){
 if(!Array.isArray(row)||row.length!==10||!row.every(v=>typeof v==='string'&&v.trim()))return null;
 const parts=ids.map(id=>{
  const text=row[3*id],start=stem.indexOf(text);
  return {id,text,start,end:start+text.length,ask:row[3*id+1],why:row[3*id+2]};
 }).sort((a,b)=>a.start-b.start);
 if(parts.some((p,i)=>p.start<0||p.start!==stem.lastIndexOf(p.text)||i&&parts[i-1].end>p.start))return null;
 return parts.map((part,pos)=>({...part,pos}));
}
function shuffle(list){
 const a=list.slice();
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];
 }
 return a;
}
const store='quant-cat.mark.v1';
// Only two badges per question are persisted. Draft answers stay on the page.
// A stale tab merges independent badges before the next storage write.
function journal(allowed,read,write){
 const pending=new Map();
 let marks=new Map();
 const add=(id,bit)=>marks.set(id,(marks.get(id)||0)|bit);
 function load(){
  let raw;
  try{raw=read(store)}catch{return}
  let value;
  try{value=JSON.parse(raw)}catch{value=null}
  marks=new Map();
  if(value&&typeof value==='object'&&!Array.isArray(value)){
   for(const [id,n] of Object.entries(value))if(allowed.has(id)&&[1,2,3].includes(n))marks.set(id,n);
  }
  for(const [k,n] of pending)add(k,n);
 }
 function badge(k,bit){
  if(!allowed.has(k)||![1,2].includes(bit))return;
  load();add(k,bit);
  pending.set(k,(pending.get(k)||0)|bit);
  try{write(store,JSON.stringify(Object.fromEntries(marks)));pending.clear()}catch{/* Retry on the next award. */}
 }
 const count=bit=>[...marks.values()].filter(x=>x&bit).length;
 load();
 return {load,badge,count,at:k=>marks.get(k)||0,pending:()=>pending.size>0};
}
const api={locate,shuffle,store,journal};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else window.CatMarkModel=api;
})();

;
/* 小铃带读. The original question node and main answer buttons stay intact.
   In recall mode hidden fragments remain in the DOM as inaccessible text
   so reading tools, search and the normal game still see the original stem. */
(()=>{
'use strict';
const {locate,shuffle,store,journal}=window.CatMarkModel;
const entries=new Map();
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const cat=m=>'<span class="mkCat mkFace'+m+'" aria-hidden="true"></span>';
const nums=['①','②','③'];
const num=i=>nums[i]||'';
let progress,ring=()=>{};
function start(questions,sound){
 ring=sound;
 for(const q of questions){
  if(window.CatAssets?.marks.has(q.key)){entries.set(q.key,null);continue}
  const row=window.CatMarks?.[q.key];
  const parts=locate(q.q,row);
  if(parts)entries.set(q.key,{parts,tip:row[9]});
 }
 progress=journal(entries,k=>localStorage.getItem(k),(k,v)=>localStorage.setItem(k,v));
 window.addEventListener('storage',e=>{
  if(e.key!==store&&e.key!==null)return;
  progress.load();refresh();
 });
}
function stamp(button){
 const mask=progress.at(button.dataset.markOpen);
 button.classList.toggle('mkStar',!!(mask&2));
 button.classList.toggle('mkRead',!!(mask&1));
 button.querySelector('span:last-child').textContent=button.getAttribute('aria-expanded')==='true'?'收起带读':mask&2?'★ 圈题眼':mask&1?'✓ 圈题眼':'圈题眼';
}
function refresh(){
 for(const b of document.querySelectorAll('[data-mark-open]'))stamp(b);
 for(const b of document.querySelectorAll('[data-mark-score]')){
  b.textContent=progress.pending()?'记录暂存在本页，下次会重试保存。':'圈题眼 '+progress.count(1)+' / '+entries.size+' 题　回忆星 '+progress.count(2)+' 颗';
 }
}
function fit(el,tail=el,focus=false){
 if(!el.isConnected)return;
 if(focus)el.focus({preventScroll:true});
 const d=el.closest('dialog');
 const title=d?.querySelector('.studyHeading');
 const top=(title&&getComputedStyle(title).position==='sticky'?title.getBoundingClientRect().bottom:d?.getBoundingClientRect().top||0)+10;
 const bottom=(d?d.getBoundingClientRect().bottom:innerHeight)-14;
 const from=el.getBoundingClientRect().top-top;
 const end=tail.getBoundingClientRect().bottom-bottom;
 if(from<0||end>0){
  const delta=Math.min(from,end);
  if(d)d.scrollTop+=delta;
  else window.scrollBy(0,delta);
 }
}
function mount(stem,q,slot){
 if(!entries.has(q.key)||!stem||!slot)return;
 let parts,tip;
 const button=document.createElement('button');
 button.type='button';button.className='mkLaunch';button.dataset.markOpen=q.key;
 button.setAttribute('aria-expanded','false');
 button.innerHTML=cat(0)+'<span>圈题眼</span>';
 slot.append(button);stamp(button);
 const desk=document.createElement('section');
 desk.className='markDesk';desk.setAttribute('aria-label','小铃带读');
 desk.innerHTML='<div class="mkBar"><div role="group" aria-label="练习方式"><button data-mark-mode="read">圈题眼</button><button data-mark-mode="recall">遮词回忆</button></div>'+
  '<button data-mark-close aria-label="收起带读">收起 ×</button></div>'+
  '<div class="mkAsk" tabindex="-1"></div><div class="mkAfter"></div>';
 const find=s=>desk.querySelector(s),ask=find('.mkAsk'),after=find('.mkAfter');
 let mode='read',game;
 const rounds={};
 function fresh(){
  return {order:shuffle(parts),index:0,choices:shuffle(parts),selected:null,assisted:false,clean:true,done:false};
 }
 function begin(which,reset=false){
  mode=which;
  if(reset||!rounds[mode])rounds[mode]=fresh();
  game=rounds[mode];
  draw();
 }
 function toggle(on,saveSpot=false){
  button.setAttribute('aria-expanded',String(on));stamp(button);
  if(on){
   document.dispatchEvent(new CustomEvent('quant-card-open',{detail:q.key}));
   stem.before(desk);after.before(stem);begin(mode);fit(desk,game.done?ask:after);
  }else if(desk.isConnected){
   stem.textContent=q.q;desk.replaceWith(stem);
   if(saveSpot){
    const origin=button.closest('#topbar')?document.querySelector('[data-quiz-menu]'):button;
    fit(origin||button,stem,true);
   }
  }
 }
 button.onclick=()=>{
  if(!parts){
   let info=entries.get(q.key);
   if(!info){
    const row=window.CatMarks?.[q.key],found=locate(q.q,row);
    if(!found)return;
    info={parts:found,tip:row[9]};
    entries.set(q.key,info);
   }
   ({parts,tip}=info);
  }
  if(button.closest('#topbar')){
   const menu=document.querySelector('[data-quiz-menu]');
   menu?.setAttribute('aria-expanded','false');
   menu?.focus({preventScroll:true});
  }
  toggle(!desk.isConnected);
  if(desk.isConnected)ask.focus({preventScroll:true});
 };
 function paint(){
  const frag=document.createDocumentFragment();
  const {order,index,selected,done}=game;
  const active=order[index];
  const correct=selected===active;
  let from=0;
  for(const p of parts){
   frag.append(q.q.slice(from,p.start));
   const part=document.createElement('span');
   const found=done||order.indexOf(p)<index||(correct&&p===active);
   const concealed=mode==='recall'&&!found;
   part.className='mkPart mkTone'+p.pos+(found?' mkFound':'')+(selected===p&&!correct?' mkOther':'');
   part.dataset.num=num(p.pos);
   if(concealed){
    part.classList.add('mkCovered');
    if(p===active)part.classList.add('mkWanted');
    part.setAttribute('role','img');
    part.setAttribute('aria-label','第 '+(p.pos+1)+' 空'+(p===active?'，请补齐':''));
    const hidden=document.createElement('span');
    hidden.hidden=true;hidden.textContent=p.text;part.append(hidden);
   }else{
    // Keep the number and the first character on the same line.
    const lead=document.createElement('span');
    lead.className='mkLead';lead.dataset.num=part.dataset.num;
    lead.textContent=[...p.text][0];
    part.append(lead,p.text.slice(lead.textContent.length));
    if(mode==='read'&&!correct&&!done){
     part.setAttribute('role','button');part.tabIndex=0;
     part.dataset.markPart=p.pos;
     part.setAttribute('aria-label',num(p.pos)+' '+p.text);
    }
   }
   frag.append(part);from=p.end;
  }
  frag.append(q.q.slice(from));stem.replaceChildren(frag);
 }
 function draw(){
  const {order,index,selected,done,assisted,choices,clean}=game;
  const p=order[index],reading=mode==='read',correct=selected===p;
  desk.classList.toggle('mkRecall',!reading);
  for(const b of desk.querySelectorAll('[data-mark-mode]'))b.setAttribute('aria-pressed',String(b.dataset.markMode===mode));
  const badge=reading?'三处线索都读懂啦！':clean?'★ 三处一次补齐！':'三处都补回来了！';
  const step=done?'':(reading?'':'第 '+(p.pos+1)+' 空 · ')+(index+1)+' / 3';
  ask.innerHTML=cat(done?5:correct?3:selected?2:reading?0:1)+'<div>'+(step?'<small>'+step+'</small>':'')+'<b>'+
   esc(done?badge:(reading||correct)?p.ask:p.why)+'</b></div>';
  paint();
  if(done){
   const notes=parts.map(a=>'<div><b class="mkTone'+a.pos+'">'+num(a.pos)+' '+esc(a.text)+'</b><span>'+esc(a.why)+'</span></div>').join('');
   after.innerHTML='<div class="mkNotes">'+notes+'</div><div class="mkStart">'+cat(4)+
    '<div><b>第一笔，可以这样写</b><span>'+esc(tip)+'</span><button data-mark-draw>带去草稿纸 →</button></div></div>'+
    '<div class="mkControls"><button data-mark-restart>再来一次</button>'+
    (reading?'<button data-mark-test>遮词试试</button>':'')+
    '<button data-mark-return class="mkGo">'+(stem.closest('dialog')?'回到讲解':'自己算 →')+'</button></div>'+
    '<small data-mark-score></small>';
   refresh();return;
  }
  let message='';
  if(selected){
   const lead=correct?(reading?(assisted?'这句是线索':'找到了！'):(assisted?'小铃帮你补上啦':'补对了！')):
    (reading?'这句话有别的用处':'这句要放在别处');
   message='<div class="mkReply '+(correct?'mkGood':'mkMiss')+'" tabindex="-1" role="status"><b>'+lead+'　'+
    (reading||correct?num(selected.pos)+' ':'')+esc(selected.text)+'</b><span>'+esc(selected.why)+'</span></div>';
  }
  const buttons=reading?parts:choices;
  const prompts=correct?'':'<div class="mkChoices '+(reading?'mkNumbers':'mkWords')+'">'+buttons.map((a,i)=>
   '<button data-mark-pick="'+a.pos+'" class="'+(reading?'mkTone'+a.pos:'')+(a===selected?' mkMissed':'')+'">'+
   (reading?num(a.pos)+' 线索':esc(a.text))+'</button>').join('')+'</div>';
  after.innerHTML=prompts+message+'<div class="mkControls">'+(correct?
   '<button data-mark-next class="mkGo">'+(index===2?'看第一步 →':'下一条 →')+'</button>':
   '<button data-mark-help>'+(reading?'圈给我看':'帮我填')+'</button>')+'</div>';
 }
 function choose(pos,help=false){
  const target=game.order[game.index];
  if(game.done||game.selected===target||!parts[pos])return;
  game.selected=parts[pos];game.assisted=help;
  if(help||game.selected!==target)game.clean=false;
  if(!help&&game.selected===target)ring([660,784]);
  draw();
  const reply=find('.mkReply');
  if(game.selected===target)fit(reply,after,true);
  else{
   const b=find('[data-mark-pick="'+pos+'"]');
   b?.focus({preventScroll:true});fit(find('.mkChoices'),reply);
  }
 }
 function advance(){
  if(game.done||game.selected!==game.order[game.index])return;
  if(game.index===2){
   game.done=true;
   if(mode==='read'||game.clean)progress.badge(q.key,mode==='read'?1:2);
   if(mode==='recall'&&game.clean)ring([523,659,784,1047]);
  }else{
   game.index++;game.selected=null;game.assisted=false;
   game.choices=shuffle(parts);
  }
  draw();fit(ask,game.done?find('.mkNotes'):after,true);
 }
 desk.addEventListener('keydown',e=>{
  if(!e.target.hasAttribute('data-mark-part')||!['Enter',' '].includes(e.key))return;
  e.preventDefault();if(!e.repeat)e.target.click();
 });
 desk.addEventListener('click',e=>{
  const b=e.target.closest('button,[data-mark-part]');
  if(!b)return;
  const t=b.dataset;
  if('markMode' in t){
   if(t.markMode!==mode){begin(t.markMode);fit(desk,game.done?ask:after)}
  }else if('markPart' in t)choose(+t.markPart);
  else if('markPick' in t)choose(+t.markPick);
  else if('markHelp' in t)choose(game.order[game.index].pos,true);
  else if('markNext' in t)advance();
  else if('markDraw' in t)window.CatStudy.draw(q,tip);
  else if('markClose' in t||'markReturn' in t)toggle(false,true);
  else if('markRestart' in t||'markTest' in t){
   begin('markRestart' in t?mode:'recall',true);fit(ask,after,true);
  }
 });
}
function attach(host,q,tools=host?.querySelector('#moreStudy')){
 if(!host||!entries.has(q.key))return;
 const track=host.querySelector('.miniTrack'),stem=host.querySelector('.question');
 if(tools)return mount(stem,q,tools);
 if(!track||!stem)return;
 const line=document.createElement('div');line.className='mkLine';
 track.before(line);line.append(track);
 mount(stem,q,line);
}
function lesson(dialog,q){
 const box=dialog.querySelector('.readBody>.promptBox');
 if(!box||!entries.has(q.key))return;
 const slot=document.createElement('div');slot.className='mkInvite';
 const p=box.querySelector('p');
 p.before(slot);mount(p,q,slot);
}
window.CatMark={start,attach,lesson};
})();


;
/* Exact links into the original solution. The key is the chapter-local ID. */
(()=>{
'use strict';
const key='quant-cat.zoom.v1';
const READ=1,STAR=2,AGAIN=4,PIN=8;
function locate(text,row){
 if(typeof text!=='string'||!Array.isArray(row)||row.length!==7||
   !row.every(s=>typeof s==='string'&&s.trim())||row[3]===row[4])return null;
 return linkQuote(text,row[0]);
}
function linkQuote(text,quote){
 if(!quote)return null;
 const start=text.indexOf(quote);
 if(start<0||start!==text.lastIndexOf(quote)||/[\n\r]/.test(quote))return null;
 return {start,end:start+quote.length,quote};
}
// Each update changes only the flags it owns. A new pin must not undo a
// successful retry in another tab, including after an interrupted write.
function journal(ids,get,set,storageKey=key){
 let log=new Map();
 const dirty=new Map();
 const at=k=>log.get(k)||0;
 function merge(id,mask,bits){
  const next=(at(id)&~mask)|(bits&mask);
  if(next)log.set(id,next);else log.delete(id);
 }
 function load(){
  let raw;
  try{raw=get(storageKey)}catch{return false}
  let obj;
  try{obj=JSON.parse(raw)}catch{obj=null}
  log=new Map();
  if(obj&&typeof obj==='object'&&!Array.isArray(obj)){
   for(const [k,v] of Object.entries(obj)){
    if(ids.has(k)&&Number.isInteger(v)&&v>0&&v<=15&&(!(v&STAR)||(v&READ)))log.set(k,v);
   }
  }
  for(const [k,[mask,v]] of dirty)merge(k,mask,v);
  return true;
 }
 function change(id,mask,bits){
  if(!ids.has(id))return;
  const available=load();
  merge(id,mask,bits);
  dirty.set(id,[(dirty.get(id)?.[0]||0)|mask,at(id)]);
  if(!available)return;
  try{set(storageKey,JSON.stringify(Object.fromEntries(log)));dirty.clear()}catch{}
 }
 load();
 return {load,at,unsaved:()=>dirty.size>0,count:flag=>[...log.values()].filter(v=>v&flag).length,
  revisit:id=>change(id,AGAIN,AGAIN),
  finish:(id,clean)=>clean?change(id,READ|STAR|AGAIN,READ|STAR):change(id,READ|AGAIN,READ|AGAIN),
  pin:(id,yes)=>change(id,PIN,yes?PIN:0)};
}
function session(row,flip=Math.random()<.5){
 let phase='ask',miss=false,demo=false;
 const answers=flip?[row[4],row[3]]:[row[3],row[4]];
 function act(event){
  if(phase==='ask'){
   if(event==='demo'){demo=true;phase='why';return 'demo'}
   if(event!==0&&event!==1)return;
   if(event!==Number(flip)){
    if(miss)return;
    miss=true;return 'wrong';
   }
   phase='why';return 'right';
  }
  if(phase==='why'&&event==='verify'){phase='done';return 'finish'}
 }
 return {answers,act,read:()=>({phase,miss,demo,clean:!miss&&!demo})};
}
const api={key,READ,STAR,AGAIN,PIN,locate,linkQuote,journal,session};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else window.CatZoomModel=api;
})();

;
/* 小刻的推导慢放. All entry points share one annotation on the original solution. */
(()=>{
'use strict';
const {key,READ,STAR,AGAIN,PIN,locate,linkQuote,journal,session}=window.CatZoomModel;
const entries=new Map();
let book,ring,wrong;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const portrait=m=>'<span class="zkCat zkFace'+m+'" aria-hidden="true"></span>';
const heading=q=>q.key+' · '+esc(q.title);
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[−–—]/g,'-').replace(/\s/g,'');
function searchable(entry){
 const {q,row}=entry;
 return entry.search??=norm([q.key,q.title,q.topic,q.q,q.explain,...row].join('\n|\n'));
}
const labels=['全部七岛','入职大厅','海盗码头','星盘学院','概率鱼市','潮汐灯塔','期权交易所','算法机房'];
const modes={all:'全部进度',pin:'我的书签',again:'再试一次',new:'尚未读完',done:'已读完',star:'已摘星',wrong:'主线错题'};
const options=map=>Object.entries(map).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('');
function start(questions,sound,missed){
 for(const q of questions){
  const preview=window.CatAssets?.quotes[q.key],row=window.CatZoomRows?.[q.key];
  const spot=preview?linkQuote(q.explain,preview[0]):locate(q.explain,row);
  if(spot)entries.set(q.key,{q,spot,get row(){return window.CatZoomRows?.[q.key]||preview}});
 }
 ring=sound;wrong=missed;
 book=journal(entries,k=>localStorage.getItem(k),(k,v)=>localStorage.setItem(k,v));
 window.addEventListener('storage',e=>{
  if(e.key!==null&&e.key!==key&&e.key!=='quant-cat.routes.v1')return;
  book.load();refresh();
  document.querySelector('.zkDesk[open]')?.dispatchEvent(new Event('zk-sync'));
 });
}
function badge(k){
 const v=book.at(k);
 return '慢放这一步'+(v&AGAIN?' · 再练':v&STAR?' ★':v&READ?' ✓':'');
}
function count(){return book.count(READ)+' / '+entries.size}
function refresh(){
 for(const el of document.querySelectorAll('[data-z-count]'))el.textContent=count();
 for(const b of document.querySelectorAll('[data-z-open]'))b.querySelector('strong').textContent=badge(b.dataset.zOpen);
 for(const el of document.querySelectorAll('[data-z-save]'))el.textContent=book.unsaved()?'暂存在本页，下一次保存时会重试。':'';
 for(const b of document.querySelectorAll('[data-z-pin]')){
  const active=!!(book.at(b.dataset.zPin)&PIN);
  b.setAttribute('aria-pressed',String(active));b.textContent=active?'已收藏':'收藏';
 }
}
function door(){
 return '<button data-zoom-album>'+portrait(0)+'<b>推导慢放册</b><span data-z-count>'+count()+'</span></button>';
}
function invite(entry){
 const b=document.createElement('button'),k=entry.q.key;
 b.dataset.zOpen=k;b.type='button';b.className='zkInvite';b.setAttribute('aria-description',entry.row[1]);
 b.innerHTML=portrait(0)+'<strong>'+badge(k)+'</strong><i aria-hidden="true">›</i>';
 b.onclick=()=>open(k,b);return b;
}
// Do not split on punctuation or recreate nodes that contain existing controls.
function annotate(node,entry){
 if(!node||node.childNodes.length!==1||node.firstChild.nodeType!==3)return false;
 const text=node.textContent,span=linkQuote(text,entry.spot.quote);
 if(!span)return false;
 const a=document.createElement('span');
 a.textContent=span.quote;a.className='zkAnchor'+(span.quote.length<=9?' zkShort':'');a.dataset.zQuote=entry.q.key;
 a.setAttribute('role','button');a.tabIndex=0;a.setAttribute('aria-label','慢放这一步，'+span.quote);
 a.onclick=()=>open(entry.q.key,a);
 a.onkeydown=e=>{
  if(![' ','Enter'].includes(e.key))return;
  e.preventDefault();if(!e.repeat)a.click();
 };
 node.replaceChildren(text.slice(0,span.start),a,text.slice(span.end));
 return true;
}
function attach(node,q,compact=false){
 const entry=entries.get(q.key);
 if(!entry||!node||!annotate(node,entry))return;
 if(!compact)node.after(invite(entry));
}
function lesson(d,q){
 const entry=entries.get(q.key);if(!entry)return;
 const tools=d.querySelector('.reading .cpReadTools');
 const paragraphs=tools?tools.querySelectorAll('.cpStudyProof > p'):d.querySelectorAll('.reading>p:not(.lead)');
 for(const p of paragraphs){
  // The marked calculation itself opens the walkthrough.
  if(annotate(p,entry))break;
 }
}
function puzzle(steps,prize,q){
 const entry=entries.get(q.key);if(!entry)return;
 for(const p of steps.querySelectorAll('.placed p'))if(annotate(p,entry))break;
 prize.prepend(invite(entry));
}
function quote(item){
 const {spot:{start,end,quote},q}=item;
 return esc(q.explain.slice(0,start))+'<mark>'+esc(quote)+'</mark>'+esc(q.explain.slice(end));
}
function open(origin,opener){
 if(!entries.size||(origin&&!entries.has(origin))||document.querySelector('.zkDesk[open]'))return;
 book.load();
 const d=window.CatStudy.pop('小刻的推导慢放','zkDesk',
  '<div class="zkWrap"><div class="zkStatus"><button data-z-menu>慢放册</button><span>已读 <span data-z-count></span></span><span data-z-total></span></div>'+
  '<div data-z-save role="status"></div><div class="zkShelf" hidden><div class="zkFilters">'+
  '<select data-z-ch aria-label="选择岛屿">'+options(labels)+'</select><select data-z-mode aria-label="练习状态">'+options(modes)+'</select>'+
  '<input type="search" data-z-search placeholder="题号、关键词、公式" aria-label="搜索题号、关键词或公式"></div><div class="zkRows"></div></div>'+
  '<div class="zkLesson"></div></div>');
 const one=s=>d.querySelector(s),shelf=one('.zkShelf'),lesson=one('.zkLesson'),menu=one('[data-z-menu]');
 const all=[...entries.values()];
 let item,game,page=0,deck=all,folded=false,replaying=false;
 const pageSize=10;
 function score(){
  refresh();one('[data-z-total]').textContent='★ '+book.count(STAR)+'　书签 '+book.count(PIN);
 }
 function goTop(){
  d.scrollTop=0;
  const el=shelf.hidden?one('.zkTopic'):one('.zkFound');
  if(el){el.tabIndex=-1;el.focus({preventScroll:true})}
 }
 function focus(el,end=el){
  if(!el)return;
  if(!el.matches('button'))el.tabIndex=-1;
  el.focus({preventScroll:true});
  const top=el.getBoundingClientRect().top-one('.studyHeading').getBoundingClientRect().bottom-9;
  const extra=end.getBoundingClientRect().bottom-d.getBoundingClientRect().bottom+20;
  if(top<0||extra>0)d.scrollTop+=Math.min(top,extra);
 }
 function pool(){
  const mode=one('[data-z-mode]').value,ch=+one('[data-z-ch]').value;
  const search=norm(one('[data-z-search]').value);
  const error=new Set(wrong());
  return all.filter(entry=>{
   const {q}=entry;
   if(window.CatDifficulty?.allows(q.key)===false||ch&&q.ch!==ch)return false;
   const v=book.at(q.key);
   if(search&&!searchable(entry).includes(search))return false;
   return mode==='all'||mode==='wrong'&&error.has(q.key)||mode==='pin'&&v&PIN||mode==='new'&&!(v&READ)||
     mode==='again'&&v&AGAIN||mode==='star'&&v&STAR||mode==='done'&&v&READ;
  });
 }
 function list(){
  const a=pool(),last=Math.max(0,Math.ceil(a.length/pageSize)-1);
  page=Math.min(last,Math.max(0,page));
  const line=({q,row})=>{
   const val=book.at(q.key);
   return '<button data-z-id="'+q.key+'"><span><small>'+heading(q)+'</small>'+esc(row[1])+'</span>'+
    '<i>'+((val&PIN)?'◆ ':'')+((val&AGAIN)?'再试':(val&STAR)?'★':(val&READ)?'✓':'›')+'</i></button>';
  };
  const rows=one('.zkRows'),active=document.activeElement;
  const saved=rows.contains(active)&&['id','random','page','clear'].find(k=>active.hasAttribute('data-z-'+k));
  const selector=saved&&'[data-z-'+saved+'="'+active.getAttribute('data-z-'+saved)+'"]:enabled';
  rows.innerHTML='<div class="zkFound"><b>找到 '+a.length+' 题</b>'+
    (a.length?'<button data-z-random>抽一题</button>':'<button data-z-clear>清除筛选</button>')+'</div>'+
    (a.length?'<div class="zkIndex">'+a.slice(page*pageSize,(page+1)*pageSize).map(line).join('')+'</div>':
     '<div class="zkEmpty">'+portrait(1)+'<span>没有匹配的题目</span></div>')+
    (last?'<div class="zkPages"><button data-z-page="-1" '+(!page?'disabled':'')+'>上一页</button><span>'+(page+1)+' / '+(last+1)+'</span><button data-z-page="1" '+(page===last?'disabled':'')+'>下一页</button></div>':'');
  if(selector){
   const target=rows.querySelector(selector);
   if(target)focus(target);else goTop();
  }else if(active?.classList.contains('zkFound'))goTop();
 }
 function browse(on){
  shelf.hidden=!on;lesson.hidden=on;
  menu.textContent=on?(item?'回到本题':'回到成就'):'慢放册';menu.setAttribute('aria-expanded',String(on));
  if(on)list();
  goTop();
 }
 function next(){
  const candidates=new Set(pool());
  const pos=deck.indexOf(item);
  return [...deck.slice(pos+1),...deck.slice(0,Math.max(0,pos))].find(n=>n!==item&&candidates.has(n));
 }
 // Keep the note outside the paragraph so copying the step to scratch paper
 // never includes the definition. Choices are already buttons.
 // Underline a concept just once across the visible panels.
 const firstTerms=new Set();
 let frameTerms;
 function reading(words,cls=''){
  return '<p class="cpHint '+cls+'">'+window.CatPlainView.inline(words,item.q.key,frameTerms)+'</p>';
 }
 function play(id){
  firstTerms.clear();frameTerms=firstTerms;
  item=entries.get(id);game=session(item.row);deck=pool();folded=false;replaying=false;
  document.dispatchEvent(new CustomEvent('quant-card-open',{detail:id}));
  const {q,row}=item;
  lesson.innerHTML='<div class="zkTopic"><strong>'+heading(q)+'</strong><button data-z-pin="'+q.key+'">收藏</button></div>'+
    '<details class="zkText" data-cp-proof="'+esc(q.key)+'"><summary>核对原题与完整推导</summary><div><b>原题</b><p>'+esc(q.q)+'</p>'+
     '<b>推导原文</b><p>'+quote(item)+'</p></div></details>'+
    '<section class="zkFilm"><div class="zkScene">'+portrait(0)+'<div>'+
    '<span class="zkLine">'+esc(row[0])+'</span><b>'+esc(row[1])+'</b></div></div>'+
    '<section class="zkStep zkGiven"><h4><i>1</i> 从这里出发</h4>'+reading(row[2])+'</section>'+
    '<div class="zkAction"></div></section>';
  draw();browse(false);score();
 }
 function line(n,caption,content,cls=''){
  return '<section class="zkStep '+cls+'"><h4><i>'+n+'</i>'+caption+'</h4>'+content+'</section>';
 }
 function speech(face,caption,words,cls){
  return '<div class="zkReply '+cls+'" role="status">'+portrait(face)+'<div><b>'+caption+'</b>'+reading(words)+'</div></div>';
 }
 function idLabel(id){return id===origin?'回到原文':'返回 '+origin}
 function draw(){
  const {phase,miss,demo,clean}=game.read();
  const {row,q}=item;
  const area=one('.zkAction');
  frameTerms=new Set(firstTerms);
  if(phase==='ask'){
   const choices=game.answers.map((v,i)=>{
    const blocked=miss&&v===row[4];
    return '<button data-z-pick="'+i+'" '+(blocked?'disabled class="zkStruck"':'')+'><i>'+('AB'[i])+'</i><span>'+esc(v)+'</span></button>';
   }).join('');
   area.innerHTML=line(2,'你会怎么选？','<div class="zkChoices">'+choices+'</div>'+
    (miss?speech(2,'再想想这一步',row[5],'zkMiss'):'')+
    '<div class="zkActions"><button data-z-show>'+(book.at(q.key)&READ&&!miss?'重温笔记':'小刻示范')+'</button>'+
    '<button data-z-draw>画草稿</button></div>','zkPick');
   return;
  }
  const step=folded?'':reading(row[3],'zkRight');
  const reason=folded?'':speech(3,replaying?'这句话怎么来的':demo?'小刻来示范':miss?'接上了！':'这一步对啦！',row[5],'zkGood');
  if(phase==='why'){
   area.innerHTML=line(2,'补上中间一步',step+reason,'zkMethod')+
    '<div class="zkActions"><button data-z-draw>画草稿</button><button class="zkNext" data-z-check>验一验 →</button></div>';
   return;
  }
  area.innerHTML=line(2,'补上中间一步','<button data-z-fold aria-expanded="'+(!folded)+'">'+(folded?'翻开核对':'遮住这一步')+'</button>'+
   (folded?'<div class="zkBlank">'+portrait(1)+'<span>…</span></div>':step+reason),'zkMethod')+
   line(3,clean&&!replaying?'验一验 ★':'验一验','<div class="zkCheck">'+portrait(4)+'<div>'+reading(row[6])+'</div></div>','zkVerify')+
   '<div class="zkActions"><button data-z-retry>再试一次</button><button data-z-draw>去验算</button>'+
    '<button data-z-back>'+(origin?idLabel(q.key):'回慢放册')+'</button>'+
    (next()?'<button data-z-next class="zkNext">下一题 →</button>':'')+'</div>';
 }
 function respond(event){
  const prev=game.read(),result=game.act(event);
  if(!result)return;
  const id=item.q.key;
  if(result==='demo'&&(book.at(id)&READ)&&!prev.miss){
   replaying=true;game.act('verify');draw();focus(one('.zkMethod'),one('.zkVerify'));return;
  }
  if(result==='wrong'||result==='demo'){book.revisit(id);score()}
  if(result==='finish'){
   const {clean}=game.read();book.finish(id,clean);score();
   if(clean)ring([523,659,784,1047]);
  }
  if(result==='right')ring([660,784]);
  draw();
  if(result==='wrong'){
   const reason=one('.zkMiss'),retry=one('[data-z-pick]:enabled');
   reason.id='zkReason';retry.setAttribute('aria-describedby',reason.id);
   focus(one('.zkChoices'),reason);retry.focus({preventScroll:true});
  }
  else if(result==='finish')focus(one('.zkVerify'),one('.zkActions'));
  else focus(one('.zkMethod'),one('.zkActions'));
 }
 function change(){page=0;list()}
 one('[data-z-ch]').onchange=change;one('[data-z-mode]').onchange=change;one('[data-z-search]').oninput=change;
 d.addEventListener('zk-sync',()=>{score();if(!shelf.hidden)list()});
 d.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  const t=b.dataset;
  if('zMenu' in t){
   if(!shelf.hidden&&!item)d.close();else browse(shelf.hidden);
  }else if('zPage' in t){page+=+t.zPage;list();goTop()}
  else if('zClear' in t){
   one('[data-z-ch]').value='0';one('[data-z-mode]').value='all';one('[data-z-search]').value='';change();goTop();
  }else if('zRandom' in t){const a=pool();if(a.length)play(a[Math.floor(Math.random()*a.length)].q.key)}
  else if('zId' in t)play(t.zId);
  else if('zPin' in t){book.pin(t.zPin,!(book.at(t.zPin)&PIN));score()}
  else if('zPick' in t)respond(+t.zPick);
  else if('zShow' in t)respond('demo');
  else if('zCheck' in t)respond('verify');
  else if('zRetry' in t)play(item.q.key);
  else if('zNext' in t){const n=next();if(n)play(n.q.key);else browse(true)}
  else if('zBack' in t){if(origin)d.close();else browse(true)}
  else if('zDraw' in t){
   const step=item.row[{ask:2,why:3,done:6}[game.read().phase]];
   window.CatStudy.draw(item.q,step,'小刻的演算纸');
  }else if('zFold' in t){
   folded=!folded;draw();focus(one('[data-z-fold]'),one('.zkVerify'));
  }
 });
 if(opener)d.addEventListener('close',()=>{
  if(opener.isConnected)opener.focus({preventScroll:true});
 },{once:true});
 score();if(origin)play(origin);else browse(true);
}
window.CatZoom={start,attach,lesson,puzzle,open,door};
})();

;
Object.assign(window.CatPlain??={}, {
'1-1':"定价已经练过了，剩下两轮要补齐另外两类。统计和算法各练一轮，先练哪类都行。",
'1-2':"合上书，把题目的条件和每一步的理由讲给同伴听。请同伴照着算一遍，再对答案，就知道哪里没讲清。",
'1-3':"两步若总是同向，就回不来。每步走 1 格，左右机会各半，第二步的方向不受第一步影响。四种走法同样可能，只有先左后右、先右后左能回来，概率是 2/4＝1/2。",
'1-4':"船长见过正面，先划掉「反反」。剩下「正正」「正反」「反正」，三种结果同样可能。只有「正正」是两次都正面，所以概率是 1/3。",
'1-5':"如果两船总是一起到，两船都准时的概率就有 50%。要直接相乘，得保证第一艘准时后，第二艘准时的机会仍是 50%。这时才有 50%×50%＝25%。",
'2-1':"五只猫要三票，船长自己有一票。下一轮只剩四只猫，新船长只需再拉一票，另两只猫一枚也拿不到。现在给这两只各 1 枚就能凑够三票，船长留 30−2＝28 枚。",
'2-2':"剩 1 只猫时，它敢抢。剩 2 只时，谁抢都会被另一只抢走，所以都不动。剩 3 只时，排头抢完只剩 2 只，反而安全。每添一只，结果就反过来，所以 17 只时排头会抢，能戴到最后。",
'2-3':"先让最快的两只过桥，最快的把灯送回来。让最慢的两只一起过桥，只花 12 分钟。第二快的回来接最快的，两只再一起过桥。共 3＋1＋12＋3＋3＝22 分钟。",
'2-4':"5 日只在 5 月出现，乙若知道是 5 日就能猜中。甲敢说乙猜不到，排除 5 月。乙能猜到了，排除 3 月和 4 月共有的 1 日。3 月还剩两天，甲能确定的只有 4 月 4 日。",
'2-5':"先把所有一蓝一白的票拿走。每次两色各少 1 张，剩下的蓝票还是比白票多 14−10＝4 张。两张同色票算一对，所以阿橘多 4÷2＝2 对。",
'2-6':"两头一起烧，每分钟就能烧掉原来要烧 2 分钟的香。甲用 48÷2＝24 分钟烧完，这时乙单头烧还需 24 分钟。乙改成两头烧，只需再等 12 分钟，共 24＋12＝36 分钟。",
'2-7':"每次称有三种结果，两次最多分清 9 颗。两边各放 5 颗，哪边重就查哪边，平衡就查盘外。再各放 2 颗，平衡就选剩下那颗。否则再比较重那边的两颗，最多 3 次。",
'2-8':"每个末尾的 0 都靠 2×5 凑成，因子 2 足够。5 的倍数有 27 个，各算一个 5。25 的倍数各多算一个，125 再补一个。共 27＋5＋1＝33 个 0。",
'2-9':"若有三艘船更快，就进不了前三。A 组除冠军外只剩 A2、A3。B 组都慢于 A1，只剩 B1、B2。C 组都慢于 A1、B1，只剩 C1，D 组全出局，共 5 艘。",
'2-10':"读数稳定后，指数和结果都趋近 3/2，所以 x^(3/2)＝3/2。两边取 2/3 次方，指数就变回 1，得 x＝(3/2)^(2/3)。",
'2-11':"相邻格涂不同颜色，黑白各 32 格。沿边走 3＋3＝6 步能到对角，换色 6 次，所以两角同色。挖掉后，一色剩 30 格，另一色剩 32 格。每根木条都要一黑一白，填不满。",
'2-12':"摆 11、22，两枚都要有 1 和 2。若只有一枚有 0，另一枚要写全 1 到 9。即使 6 和 9 共用一面也得八面。写成 012345 和 012678，只重复 0、1、2。",
'2-13':"真话海鸥会转述同伴的假话，假话海鸥会把同伴的真话说反。问谁都得到错路，所以听到「左」就往右走。",
'2-14':"第一趟甲上锁寄给乙，乙打不开。乙加上自己的锁，第二趟把箱子寄回给甲。甲取下自己的锁，第三趟只挂着乙的锁寄给乙，乙就能打开。",
'2-15':"两红换一白，红螺少 2 枚。两白换一白、红白换一红，红螺数都不变。红螺数从 13 开始，一直是奇数，最后只能剩红螺。",
'2-16':"甲开了很久又刚关掉，甲管的灯灭了还热。乙管的灯还亮着，丙管的灯一直是凉的，所以选甲。",
'2-17':"比如甲传给乙 3，甲报数时加 3，乙报数时减 3。每个传出的数都这样抵消。总日薪是 11＋29＋17＋33＋15＝105 币。平均每只每天挣 105÷5＝21 币。",
'2-18':"假如拿走的 9 枚里有 3 枚鱼面朝上，桌上就剩 6 枚朝上。小堆有 6 枚朝下，翻过来也是 6 枚朝上。无论拿到几枚朝上的，两堆最后都是 9 减去这个数，一样多。",
'2-19':"「混装」标签是错的，摸出虾就说明整筐都是虾。标「蟹」的不能全是蟹，只能是混装。标「虾」的那筐才是全蟹。",
'2-20':"每位伙伴只开一次灯，阿橘每关一次就能确认一位新伙伴来过。关满 7 次，加上阿橘自己，8 只猫就都来过了。只关 6 次，可能还有一只没来。",
'2-21':"把 1 到 16 首尾配成 8 对，每对 17 点。四堆平分，每堆要 8×17÷4＝34 点。阿橘已有 2＋5＋12＝19 点，还差 34−19＝15 点。",
'2-22':"两个缺号的和是 78−65＝13。平方和是 650−553＝97。两数之和的平方比平方和多两倍乘积，乘积是 (13²−97)÷2＝36。两数就是 4 和 9。",
'2-23':"共取 1＋…＋8＝36 枚，全是真币应重 216 克。实际少 216−211＝5 克，每枚假币轻 1 克。只有第 5 袋取了 5 枚，所以这袋是假币，偏轻。",
'2-24':"只剩一个浮标时得逐档试。若有 8 次，先试第 8 档，碎了还够查前 7 档。没碎就跳 7 档，再跳 6 档，每次少跳一档。7 次最多查 7＋…＋1＝28 档，8 次能查 36 档。",
'2-25':"5 种颜色各拿 2 面，拿了 5×2＝10 面也凑不齐 3 面同色。第 11 面无论什么颜色，都会凑齐 3 面。",
'2-26':"一只猫没碰过杯，其他猫最多碰 7 次，只能记 0 到 7。给猫编号 0 到 8，编号相加大于 8 才碰杯。次数依次是 0、1、2、3、4、4、5、6、7，正好 8 种。",
'2-27':"另五只猫按是否认识甲分两组，至少三只同组。若三只都认识甲，其中有一对相识，就能和甲凑成三位朋友。找不到这样的一对，三只就互不认识。若都不认识甲，把认识和陌生对调即可。",
'2-28':"分成 4 个边长 3 米的小方格，5 个点里必有两点同格。它们最远也只隔一条对角线，长 3√2 米。五点放在四角和中心时，最近也有这么远。",
'2-29':"按每枚 10 克算，多了 25 克。前三袋最多多出 13 克，第四袋必多 27 克。前三袋合计少 2 克，只能第一袋多 1 克、第二袋少 3 克。依次重 11、9、10、11 克。",
'2-30':"队尾数前方的红灯，奇数喊红，偶数喊蓝。其余猫把看到的红灯和听到的红色答案加起来，队尾的暗号除外。若奇偶和暗号不同，自己就戴红灯，否则戴蓝灯。只有队尾靠猜，能保证 11 只猜对。",
'2-31':"能被 9 整除，各位数字之和就得是 9 的倍数。已知 4＋7＋2＝13，再加一位数只能凑到 18，所以填 5。",
'2-32':"两色各少 1 只，第三色多 2 只，两色数量相减的差不变或增减 3。红减绿、绿减蓝、蓝减红原本是 −2、−2、4，都不是 3 的倍数。差变不到 0，两色不能同时清零，无法全池同色。",
'2-33':"两边各挑一枚有 a×b 种选法，即每分开一对得 1 分。金币分开就不再合并，每对只算一次。先挑一枚有 12 种，再挑有 11 种。交换顺序算同一对，共 12×11÷2＝66 分。",
'2-34':"每掰一次，总块数就多 1。掰成 5×7＝35 块，要掰 35−1＝34 次。先掰 4 次分成 5 条，每条再掰 6 次，正好 34 次。",
'2-35':"空箱出发，第一段就缺油的岛不能选，只剩 2 号和 4 号。从 2 号到 3 号只剩 1 升，下一段却缺 2 升。从 4 号出发依次剩 6、4、1、2、0 升，正好跑完。",
'2-36':"设 √2＝a/b，就有 a²＝2b²。奇数的平方是奇数，所以 a 只能是偶数。代入 a＝2k 得 b²＝2k²，b 也是偶数。a、b 都是偶数，能同除以 2，和最简分数矛盾。",
'2-37':"五顶帽子的数字相加，除以 5 只有一个余数。每只猫把自己的帽色从 0 试到 4，只有一种能让余数等于自己的编号。只有编号等于真实余数的猫会猜对，恰好 1 只。",
'2-38':"从后往前算，剩两人时丁独拿，戊拿零。丙给戊 1 枚就够票，丁拿零。乙再给丁 1 枚就够票，丙、戊拿零。甲给丙、戊各 1 枚就能通过，分 38、0、1、0、1 枚。",
'2-39':"两次都不平衡，唯一的异常砝码肯定两次都上了秤。若偏重，就得两次都在左盘，只有 A、B 符合。若偏轻，就得两次都在右盘，只有 F 符合。",
'2-40':"分五组各赛一场，第 6 场让组冠军比，按名次给各组编号 A 到 E。A1 最快，落后至少三艘的都淘汰。只剩 A2、A3、B1、B2、C1，再赛一场决出第二、第三，共 7 场。",
'2-41':"每翻出一金一银，两色各少一张。余下的票数仍相等，凑出的同色对数就一样。每局都打平，没有奖金，入场券值 0 币。",
'2-42':"每层 9 块，深浅两色各占 5 块和 4 块，下一层反过来。较少的颜色占 4＋5＋4＝13 块，每块 8 格。每根梁占两深两浅共 4 格。只算格数，够 13×8÷2＝52 根。",
'2-43':"甲早已打开，灯亮且热。乙刚关，灯灭了还热。丙刚开，灯亮了还凉。丁从没开过，灯没亮也没热。",
'2-44':"每只猫报 s＋a−b。比如你传出 3，报数时加 3，右邻报数时减 3。传过的数都抵消了，五个报数相加就是总日薪。再除以 5，得到平均日薪。",
'2-45':"每块的数字之和都是 78÷3＝26。另一端切下的数字也要在钟面上连成一段，12 和 1 挨着。剩下的数字里只有 11、12、1、2 连着且和为 26。中间剩 3、4、9、10。",
'2-46':"船长和每只猫都握过手，所以大家至少握过 1 次，最多 25 次。26 只猫只有 25 种次数，至少两只相同。",
'2-47':"把甲板分成 25 个边长 2 米的小方格。每格只放两个，最多放 50 个，所以至少一格有三个标记。灯对准格心，最远的角也只离 √2 米，小于 1.43 米，能照全。",
'2-48':"取 N 枚，重 9N 至 11N 克，最多 2N＋1 种读数。分清 3⁵＝243 种至少取 121 枚。各取 1、3、9、27、81 枚。总重除以 3 看余数，能逐箱推回重量。",
'2-49':"三色记作 0、1、2。第一只报其余 14 顶的数字和除以 3 的余数。其余猫都能看到这组中另外 13 顶，只有一种颜色能补出这个余数。第一只靠猜，能保证 14 只猜对。",
'2-50':"在 P₀ 到 Pₙ₋₁ 中找最低的 Pₖ，从第 k＋1 座岛出发。把最低余额当作 0，之后各段的余额都不会为负。一圈加油和耗油正好抵消，绕回 1 号岛后也不会缺油。",
'2-51':"只有两红换一白时红螺才会减少，一次少两枚。所以红螺数的奇偶不变。第一局从 16 枚开始，最后只能剩 0 枚红螺，留下白螺。第二局从 15 枚开始，最后剩红螺。",
'2-52':"摸标着「混装」的筐。标签全错，它只装一种海鲜。比如摸到虾，这筐就全是虾。标「蟹」的不能全是蟹，只能混装，最后一筐全是蟹。",
'2-53':"判断能否被 11 整除，可以把各位数字交替加减。算得 1−3＋7−□＋2−6＝1−□。结果在 −8 到 1 之间，只有 0 是 11 的倍数，所以填 1。",
'2-54':"试用 F(n)＝n(n＋1)(2n＋1)/6，空库时 F(0)＝0。相邻两层的总量相减，展开得 F(n)−F(n−1)＝n×6n÷6＝n²。起点和每层增加的块数都对，公式成立。",
'2-55':"船长要六票，算上自己还缺五票。下一轮只需五票，新船长只给另外四只猫分钱，剩下五只拿零。现在给这五只各 1 枚就能通过，船长最多留 60−5＝55 枚。",
'2-56':"先点甲的两头和乙的一头。两头烧用时减半，甲在 40÷2＝20 分钟后烧完。乙还要烧 20 分钟，点上另一头就只需 10 分钟。共 30 分钟。",
'2-57':"后三次最多分清 3³＝27 种情况。若左重，可能左有重珠或右有轻珠，两盘总数是偶数，最多 26 颗。若平衡，盘外每颗有轻重两种可能，最多 13 颗。总共最多 39 颗。",
'2-58':"传回来的 T 包含六份日薪和额外加的 r。先扣掉 r 再平分成 6 份，平均日薪就是 (T−r)/6。",
'2-59':"随手拿出 13 枚另放一堆，把这 13 枚全部翻面。若拿出的有 k 枚正面，桌上就剩 13−k 枚正面。拿出的 13−k 枚反面翻成正面，正好和桌上一样多。",
'2-60':"每只伙伴首次见灯灭就开灯，此后不再碰。阿橘关灯 9 次，就说明 9 只伙伴都来过。连续 m 次没抽到某只猫的概率是 (9/10)^m，越来越接近 0。所以最终报齐的概率是 1。",
'2-61':"扫描时只记号码的和与平方和。用全套号码的和、平方和分别减去记录值，得到缺号的和 S、平方和 Q。S² 比 Q 多两倍乘积，所以乘积是 (S²−Q)/2。知道和与积，就能找回两数。",
'2-62':"五袋各取 1、3、9、27、81 枚，称一次。后四袋总重能被 3 整除。总重除以 3 余 1、2、0，首袋每枚就重 7、8、9 克。扣掉首袋再除以 3，重复即可。",
'2-63':"领航员看不到自己的灯，看到的是阿橘的灯和另外四盏。已知四盏的数字相加是 0＋1＋2＋2＝5。补 0、1、2 分别得 5、6、7。只有 7 除以 3 余 1，所以阿橘的灯是 2。",
'2-64':"第一次把 n 枚分成 a 枚和 b 枚，得 ab 分。两堆都更小，后续得分分别套用公式。总分是 ab＋a(a−1)/2＋b(b−1)/2。代入 a＋b＝n 得 n(n−1)/2。",
'2-65':"四只猫各猜一个余数，总有一只猜中帽色总和除以 4 的余数。编号 i 的猫要让自己的答案加上 S 后除以 4 余 i。取 i−S 除以 4 的非负余数，1 号看到 7 就猜 2。",
'3-1':"底数和指数都在变，先把指数移到前面。令 y＝x^x，取对数得 ln y＝x ln x。两边求导得 y′/y＝ln x＋1。代入 x＝2、y＝4，得 y′＝4(1＋ln 2)。",
'3-2':"两边取对数再除以 3π，就比 ln 3/3 和 ln π/π。(ln x)/x 的导数是 (1−ln x)/x²，在 x＞e 时为负。因为 e＜3＜π，前者更大，A 塔更亮。",
'3-3':"距离先增后减，转折点就是最远处。距离的导数是 exp(−x/2)(1−x/2)。指数项始终为正，导数在 x＝2 处由正变负，所以功率选 2。",
'3-4':"代入 0 得到 0/0，可用洛必达法则。分子分母分别求导，得 3sin(3x)/(2x)，还是 0/0 型。再各求一次导，得 9cos(3x)/2，极限为 9/2。",
'3-5':"要对 xeˣ 积分，先试着对它求导。结果是 xeˣ＋eˣ，多出 eˣ，所以改用 (x−1)eˣ。代入终点减起点，得 0−(−1)＝1。",
'3-6':"把堤坝切成小段，每段的重量约等于线密度乘段长。分子 2x 是分母的导数，积分得 ln(1＋x²)。两端相减得 ln 5−ln 1＝ln 5 吨。",
'3-7':"把冰舱切成薄片，体积就是把截面积沿 x 轴积分。截面积是边长的平方 4(4−x²)。只算右半再翻倍，得 8[4x−x³/3]₀²＝128/3 立方米。",
'3-8':"车速减半，说明雪深翻倍。出发时的雪和两小时新增的雪一样厚。出发 t 小时后，车速是 6×2/(2＋t)＝12/(2＋t)。把车速从 0 积到 2，路程是 12 ln 2 千米。",
'3-9':"误差左右对称，只保留正的一半。把每个正值乘上密度 φ(z)，从 0 积到无穷。由 zφ(z)＝−φ′(z)，积分得 φ(0)。再除以保留比例 1/2，得 √(2/π)。",
'3-10':"先分别看 x 和 y 对读数的影响。在 (2,1) 处，两个偏导数是 2xy＝4 和 x²＋2y＝6。分别乘上变化速度再相加，读数每秒增加 4×3−6×1＝6。",
'3-11':"把帆横着切成细条。高度 y 处，横条宽 2−y，密度是 y。宽乘密度得 y(2−y)，从底到顶积分就能算出总重。代入上下限，得 [y²−y³/3]₀²＝4/3。",
'3-12':"同一圆周上亮度相同，可以一圈圈加。薄圈面积约为 2πr dr，乘上亮度 exp(−2r²)。令 u＝2r²，得到 (π/2)exp(−u)du。从 0 积到无穷，得 π/2。",
'3-13':"在 0 处，函数值为 0，前三阶导数为 1、−1、2。各阶导数除以对应的阶乘，得 x−x²/2＋x³/3。代入 0.3 得 0.3−0.045＋0.009＝0.264。",
'3-14':"正弦展开没有四次项，下一项是 x⁵/5!。各项正负交替，绝对值越来越小，误差不会超过这一项的大小。代入 0.2，上界是 0.2⁵/120。",
'3-15':"在 x＝3 处，曲线高度为 3²−7＝2，切线斜率为 6。沿切线向左走 2÷6，正好降到横轴。新估计是 3−2/6＝8/3。",
'3-16':"把 x 换成 12−y，损失是 (12−y)²＋2y²。配方得 3(y−4)²＋96。平方项最小是 0，这时 y＝4，x＝8。",
'3-17':"先把温差的变化率除以温差，得 y′/y＝−1/4。左边正好是 ln y 的导数。温差从 24 降到 6，积分得 ln(6/24)＝−t/4。解得 t＝4 ln 4 分钟。",
'3-18':"水量越接近 3，涨得越慢。把还差的水量记作 d＝3−y，原式给出 d′＝−2d。起初差 3，所以 d＝3exp(−2t)。用 3 减去它，得 y＝3(1−exp(−2t))。",
'3-19':"试代 exp(rt)，得 (r＋2)²＝0。重根 −2 对应的解是 (A＋Bt)exp(−2t)。起点为 0，得 A＝0。初速为 1，得 B＝1，所以 y＝t·exp(−2t)。",
'3-20':"试 t sin t，求导得 sin t＋t cos t。再求导得 2 cos t−t sin t。加回原函数，剩下的 2 cos t 是目标的两倍。减半就得 t sin(t)/2。",
'3-21':"设沿航道的风是 c(1,2)，剩下的风就是 (5−c,−2c)。剩下的风与航道垂直，点积 5−c−4c＝0。解得 c＝1，所以投影是 (1,2)。",
'3-22':"前两列互相不是倍数，能表示两个独立方向。第一列的 2 倍加上第二列的 3 倍，正好等于第三列。第三列没增加新方向，所以最多选 2 列。",
'3-23':"直线在三处的高度分别是 a、2a、3a。把它们与 2、3、6 的差平方后相加，得 14a²−52a＋49。抛物线开口向上，最低点满足 28a−52＝0。解得 a＝13/7。",
'3-24':"第一列长 5，沿它的单位向量是 (3/5,4/5)。第二列在这个方向的投影长 5×4/5＝4。R 的右下角是剩下的垂直分量长度，即 √(5²−4²)＝3。",
'3-25':"面积放大的倍数是行列式的绝对值。2×1−3×4＝−10，负号只表示方向翻转。面积放大 10 倍，得到 7×10＝70。",
'3-26':"第一次代入得 (3−1,1−3)＝(2,−2)。两个数互为相反数时，3x＋y＝2x，x＋3y＝2y。每次都翻倍，第二次是 (4,−4)，第三次是 (8,−8)。",
'3-27':"各读数除以自身标准差，方差变为 1，协方差为 ρ。三对协方差各算两次，总和的方差 3＋6ρ≥0。故 ρ≥−1/2。等概率选一台读 1，其余读 0，就能取到下限。",
'3-28':"配方得 4(x＋by/4)²＋(9−b²/4)y²。第一项能为 0，所以 y≠0 时第二项必须为正。解 9−b²/4＞0 得 −6＜b＜6。若 y＝0，剩下的 4x² 已为正。",
'3-29':"要把第二行的 6 消掉，就减去第一行的 6÷2＝3 倍。第二行变成 (0,11−3×3)＝(0,2)，所以 U 右下角是 2。",
'3-30':"设 L 两行为 (c,0)、(a,b)。看 LLᵀ 的第一行，c²＝4，取 c＝2，故 2a＝2。解得 a＝1，右下角给出 1＋b²＝10。取正根 b＝3，第二行是 (1,3)。",
'3-31':"令 u＝ln x，取对数把指数移下来，得 ln f＝u ln u。对 x 求导得 f′/f＝(1＋ln u)/x。代入 x＝e²、u＝2、f＝4，得斜率 4(1＋ln 2)/e²。",
'3-32':"分子分母都趋向无穷，用洛必达法则分别求导。分母从 x³ 依次变成 3x²、6x、6。分子变成 8exp(2x)，仍无限增大，所以比值趋向正无穷。",
'3-33':"一项趋近 0，另一项趋向负无穷，不能直接相乘。改写成 ln(2x)/x⁻³，用洛必达法则。分子分母分别求导后相除，得 −x³/3，极限为 0。",
'3-34':"求沙的总重量，要把 ln x 从 1 积到 e。对 x ln x 求导会多出 1，所以原函数用 x ln x−x。代入上下限相减，得 0−(−1)＝1 克。",
'3-35':"令 u＝sec θ＋tan θ，求导得 u′＝sec θ·u。所以 sec θ＝u′/u，正是 ln u 的导数。把 u 从 1 代到 √2＋1，得 ln(√2＋1)。",
'3-36':"在高度 z，两根管子分别要求 x²、y² 不超过 9−z²。重叠截面是正方形，面积为 4(9−z²)。上下对称，算上半再翻倍，得 8[9z−z³/3]₀³＝144 立方米。",
'3-37':"出发前下雪 a 小时，车速为 k/(a＋t)。积分得首小时路程 k ln[(a＋1)/a]。是第二小时的两倍，得 (a＋1)³＝a(a＋2)²。解得 a＝(√5−1)/2 小时。",
'3-38':"把总亮度 I 平方，就能在第一象限按四分之一圆环积分。薄环面积约为 (π/2)r dr，乘上 exp(−2r²)。令 u＝2r²，得 I²＝π/8，取正根得 √(π/8)。",
'3-39':"i 在复平面上离原点 1，角度为 π/2，所以 Log i＝iπ/2。指数里再乘一个 i，因 i²＝−1，结果是 exp(−π/2)。",
'3-40':"曲线在 0 处高度为 1，斜率为 n，所以切线是 1＋nx。范围内二阶导数为正，曲线向上弯，除切点外都在切线上方。所以差值非负，只有 x＝0 时为 0。",
'3-41':"牛顿法每步都把估计值 x 和 17/x 取平均。从 4 开始，第一步得 (4＋17/4)/2＝4.125。再算一步约为 4.123106，取三位小数是 4.123 米。",
'3-42':"二分法取 2 和 3 的中点，得 2.5。另两种方法从 (2,−1) 出发，要升高 1 到横轴。割线斜率为 5，得 2＋1/5＝2.2。切线斜率为 4，得 2＋1/4＝2.25。",
'3-43':"锚绳垂直于平面时最短。垂直方向的向量 (2,3,6) 长 √(4＋9＋36)＝7。用点到平面的距离公式，得 35÷7＝5。",
'3-44':"移项再除以 y，得 y′/y＝−4t。左边正好是 ln y 的导数。从 0 积到 t，代入起始密度 3，得 ln(y/3)＝−2t²。还原得 y＝3exp(−2t²)。",
'3-45':"把分母记作 z＝x＋y，得 z′＝1＋y′＝2x/z。两边乘 2z，得 (z²)′＝4x。积分并代入 z(0)＝2，得 z²＝2x²＋4。取正根，得 y＝√(2x²＋4)−x。",
'3-46':"两边乘 x，由乘积法则得 (xy)′＝3/x。积分得 xy＝3 ln x＋C。代入 y(1)＝2，因 ln 1＝0，得 C＝2。除以 x，得 y＝(2＋3 ln x)/x。",
'3-47':"试 y＝exp(rt)，代入得 r²＋2r＋5＝0，解得 −1±2i。−1 决定衰减速度，2 决定摆动快慢。通解为 exp(−t)(A cos 2t＋B sin 2t)。",
'3-48':"先试常数 c，它的导数都是 0，只需 5c＝15，得 c＝3。再加上代入后左边等于 0 的 H(t)，得到通解 H(t)＋3。",
'3-49':"要让 5y 产生 10t，先试 y＝2t。但此时 2y′ 多出 4，把 y 减去 4/5 就正好抵消。加上齐次解，得到 H(t)＋2t−4/5。",
'3-50':"Y 和 Z 都含有 0.6X，这部分贡献 0.36。减去它，两段信号的方差都是 1−0.36＝0.64。两段完全反向时最低，得 0.36−0.64＝−0.28。完全同向时得 1。",
'3-51':"误差最小时，误差向量与 Q 的各列垂直，所以 Rβ＝Qᵀy。第二行给出 3β₂＝9，得 β₂＝3。代回第一行，2β₁＋3＝7，得 β₁＝2。因此 β＝(2,3)ᵀ。",
'3-52':"给定 X 后，误差要平均为 0，方差相同，两两不相关。后两条是说协方差矩阵为 σ²I，对角线填 σ²，其他格填 0。这样就够了，不要求误差服从正态分布。",
'3-53':"沿第一行算，每次遮住所选数的行和列，符号依次为正、负、正。第一项是 2×(3×4−2×1)＝20。第二项是 −1×(1×4−2×0)＝−4，第三项为 0。合计 20−4＝16。",
'3-54':"(1,1) 变成 (5,5)，长度变为原来的 5 倍。(1,−1) 变成 (1,−1)，长度不变。两个方向都没变，特征值依次是 5 和 1。",
'3-55':"标准化后，把信号看成单位向量。Y、Z 沿 X 的分量贡献 0.6×0.8＝0.48。剩余分量长 0.8 和 0.6，点积从 −0.48 到 0.48。相加得 [0,0.96]。",
'3-56':"设 Y＝aU＋bV，因 U、V 独立，方差是 a²＋b²。标准差都为 1，相关系数就是协方差 a。取 a＝−0.8，得 b²＝1−0.8²＝0.36。可选 −0.8U＋0.6V。",
'3-57':"把 Z 乘上矩阵 A，协方差从单位矩阵 I 变成 AIAᵀ＝AAᵀ。要得到 RᵀR，就让 A＝Rᵀ。若直接乘 R，次序就反了。再加 μ 调整均值，得到 μ＋RᵀZ。",
'3-58':"把一个数乘 k，方差就乘 k²。要把每项方差从 1 变成 d，就乘 √d。先按 D 的对角元开方缩放，再用 U 改变方向，选 UD^(1/2)Z。",
'3-59':"第 2 秒末离岸 10 米，再过 h 秒离岸 10＋7h＋h² 米。多走的 7h＋h² 米除以 h 秒，平均速度是 7＋h 米/秒。当 h 趋近 0，瞬时速度为 7 米/秒。",
'3-60':"分子求导得 (x²＋1)³＋3x(x²＋1)²·2x。代入 1，分子是 8，导数是 8＋3×4×2＝32。分母是 2，导数是 1。用商法则得 (32×2−8×1)/2²＝14。",
'3-61':"两处切线都水平，再看二阶导数 6x。在 −1 处为负，曲线向下弯，是局部极大点。在 1 处为正，曲线向上弯，是局部极小点。",
'3-62':"先把 y 当常数，对 x 求导得 2xy＋y³。再把 x 当常数，对 y 求导得 2x＋3y²。代入 (2,1) 得 4＋3＝7。",
'3-63':"第一项没写出来的是三次项，所以余项要看三阶导数。exp(t) 求三次导还是 exp(t)，在这段区间里最多是 1.35。误差最多为 1.35×0.3³÷3!＝0.006075。",
'3-64':"x＞−1，所以乘 1＋x 不改变不等号方向。展开右边得 1＋x＋kx＋kx²。中间两项合成 (k＋1)x，多出的 kx² 一定非负。",
'3-65':"牛顿法每次算 x−f(x)/f′(x)，这里 f′(x)＝3x²−2。从 0 出发，先到 0−2/(−2)＝1，再到 1−1/1＝0。这两点都不是根，计算器只会一直来回跳。",
'3-66':"二分法每步把区间减半，是 1 阶。割线法的新误差近似正比于前两次误差的乘积。阶数满足 p²＝p＋1，得 p＝(1＋√5)/2。牛顿法的新误差近似正比于上次误差的平方，是 2 阶。",
'3-67':"试 y＝exp(rt)，得 (r＋2)(r＋3)＝0。两根给出 y＝Aexp(−2t)＋Bexp(−3t)。起点和初速要求 A＋B＝1、−2A−3B＝0。解得 A＝3、B＝−2。",
'3-68':"把 Q 的一列和 R 对应的一行都乘 −1，乘积 QR 不变。规定 R 的对角元全为正，就能消除这种歧义。",
'3-69':"任意两列都不完全相关，但第三列 z 就是 x＋y。把 x 和 y 的系数各加 1，把 z 的系数减 1。每条预测只多了 x＋y−z，正好是 0。系数变了，预测值和误差都不变。",
'3-70':"转置不改变行列式，取逆会让行列式变成倒数。三个行列式相乘，得 (−3)×2×(−1/3)＝2。",
'3-71':"A 本身就是对角矩阵。B 的特征向量满足 2x＋y＝2x，所以 y＝0。它们全在横轴上，找不到两个独立方向，因此只有 A 能对角化。",
'3-72':"用矩阵乘 (1,1)ᵀ，两项都变成 5。再乘 (1,−1)ᵀ，得到 (3,−3)ᵀ。两个方向对应的特征值是 5 和 3。取较大的 5，单位特征向量为 (1,1)ᵀ/√2。",
'3-73':"选 [[0,0],[0,−1]]。左上角和行列式都是 0，程序会放行。可右下角代表第二个变量的方差，它不可能是 −1。",
'3-74':"令 y＝Ux，先解 Ly＝(5,18)ᵀ。得 y₁＝5，y₂＝18−2×5＝8。再解 Ux＝y，得 x＝(1,2)ᵀ。对角元相乘，得 det(A)＝1×1×3×4＝12。",
'3-75':"可逆三角矩阵的对角元都不为 0。LU 的左上角是两者左上角的乘积，不可能等于 0。所以不换行做不到，换行后就是单位矩阵。",
'3-76':"秩为 2，U 和 V 各保留两列，D 放两个奇异值。乘积要有 4 行，U 就有 4 行。乘积有 2 列，Vᵀ 就有 2 列，V 有 2 行。依次是 4×2、2×2、2×2。",
'3-77':"方差开方得标准差 2 和 3。两分量联合正态且协方差为 0，所以独立。标准差为 σ 时，均值处的密度是 1/(σ√(2π))。两项相乘得 1/(2π×2×3)＝1/(12π)。",
});

;
Object.assign(window.CatPlain??={}, {
'4-1':'按 100 次出港算，平均 30 次遇雾、20 次检修。两种都碰上的 8 次算重了，所以晚点的有 30＋20−8＝42 次。准时的剩 100−42＝58 次，概率是 58%。',
'4-2':'先各挂 7 面，两边机会相同，没打平时阿橘赢一半。再挂一面，领先的仍赢，落后的最多追平。打平时，阿橘挂到红旗才赢，机会也是一半。所以总胜率是 1/2。',
'4-3':'阿橘抽完，剩下 14 张里有 2 张同号，平局占 2/14。不同号时，互换两张牌就换了赢家，所以双方机会各半。阿橘胜率是 (1−2/14)÷2＝3/7。',
'4-4':'每次有猫随机选座，只要 1 号和 12 号都空着，选中它们的机会就一样。先占 1 号，剩下的猫都能按号坐。先占 12 号，最后一只猫就坐不对了。两种结果各占 1/2。',
'4-5':'能全罩住时，顺时针把网边移到网内第一枚浮标上。除非两枚恰好相对，这样的起点只有一个。从指定浮标起网，另三枚都在半圈内的概率是 1/8。四个起点合计 4/8＝1/2。',
'4-6':'从 4 种花纹中选 2 种，有 6 种选法。每种拿两枚，等于挑一枚留下，各有 3 种选法。共 C(12,4)＝495 种拿法。合格的占 6×3×3÷495＝6/55。',
'4-7':'三枚全拿的花纹有 4 种可选，拿两枚的还剩 3 种。后者还要挑一枚留下，有 3 种选法。共 C(12,5)＝792 种拿法。合格的占 4×3×3÷792＝1/22。',
'4-8':'先挑一种花纹，4 张全拿，剩下的 1 张从其余 8 张里挑。这样有 3×8＝24 种拿法，全部拿法有 C(12,5)＝792 种。概率是 24/792＝1/33。',
'4-9':'大步跨 3 级，跳三次就会超过 7 级。全走小步只有 1 种。一个大步配四个小步，大步有 5 个位置。两个大步配一个小步，小步有 3 个位置，共 1＋5＋3＝9 种。',
'4-10':'若有三只猫都不会某项技能，它们搭班就做不完。每对猫都得缺一项技能，且不能有两对缺同一项。给每对猫设一项只有它俩不会的技能，共 5×4÷2＝10 项。',
'4-11':'最强的两艘船要在决赛相遇，就得分到不同半区。先固定最强船的位置。第二强的船有 7 个位置可选，其中 4 个在另一半区。相遇概率是 4/7。',
'4-12':'全送错分两类。两两互换，第一家有 3 个搭档可选，另两家互换。四家绕圈送，固定第一家后有 3×2＝6 种顺序。共 4!＝24 种送法，概率是 (3＋6)÷24＝3/8。',
'4-13':'先算四张都不同。首张随意，后面三张依次还剩 4、3、2 色可选。全不同的概率是 4×3×2÷5³＝24/125。剩下都有重色，占 1−24/125＝101/125。',
'4-14':'给原数加上 (1−√2)¹²，展开后根号项相消，和是整数。加上的数为正，且小于 (1/2)¹²。原数离下一个整数不到 0.001，前三位小数都是 9。',
'4-15':'立方的个位是 1，票号个位也只能是 1。展开 (10k＋1)³，去掉整百的项，剩 30k＋1。末两位要是 31，k 的个位就得是 1。每百张仅尾号 11 合格，概率为 1/100。',
'4-16':'两箱按左右排，有金金、金银、银金、银银四种，机会均等。亮灯只排除了银银。剩下三种里，只有金金是两条金鱼，所以概率是 1/3。',
'4-17':'每船最后都拿到 1 枚金章。每箱有一半机会出金，所以平均要开 1÷(1/2)＝2 箱。每箱一枚徽章，船多了，金章占比就趋近 1/2。',
'4-18':'假设每筒试 8 组，每组抽 3 次。特殊筒 8 组全是金签。普通筒每组全金概率是 (1/2)³＝1/8，9 筒平均有 9 组全金。只看全金的组，特殊筒占 8÷(8＋9)＝8/17。',
'4-19':'每次看两下。红蓝让甲先走，蓝红让乙先走，同色就重来。两种顺序的概率都是红灯概率乘蓝灯概率，所以公平。',
'4-20':'把三次投掷按从近到远排，用序号记下顺序。已知第 1 投比第 2 投近，只剩 123、132、312，机会一样。前两种里第 3 投都比第 1 投远，概率是 2/3。',
'4-21':'第 4 位免单，前三张须不同，第四张再重复一种。概率是 9/10×8/10×3/10＝21.6%。第 3 位为 18%，第 5 位为 20.16%，之后更低。所以选第 4 位。',
'4-22':'连涨要求三个价格各不相同。从 5 个价格里挑 3 个，有 C(5,3)＝10 种选法。每组只有从低到高的顺序合格。三次报价共 5³＝125 种，概率为 10/125＝2/25。',
'4-23':'先挑对，换箱就输。先挑错，船长再开掉两个空箱，剩下那箱就一定有珍珠。所以换箱的胜率就是先挑错的概率，1−1/4＝3/4。',
'4-24':'设鱼群消失的概率为 q。没后代就消失，生两条就得两支都消失。所以 q＝1/4＋3q²/4，解得 1/3 或 1。逐代消失概率从 0 起，代入上式始终不超过 1/3，故选 1/3。',
'4-25':'只看红蓝，红排最后才会摸光蓝贝，概率是 1/3。白贝摸光的概率同理是 1/4。若红在六枚中垫底，两次都扣了，要补回一次。所求是 1−1/3−1/4＋1/6＝7/12。',
'4-26':'阿橘在奇数次按键。先等红，再等蓝，每段要按奇数次的概率都是 1/2＋1/8＋…＝2/3。总次数要是奇数，两段就得一奇一偶。阿橘胜率为 2×(2/3)×(1/3)＝4/9。',
'4-27':'不补时阿橘吃第 1、3、5、7 份，中招概率是 4/7。补回时设先吃者中招概率为 p。没中就换对方先吃，自己中招概率为 1−p。解 p＝1/7＋(6/7)(1−p) 得 7/13。',
'4-28':'当前格没有芥末，两份芥末都在剩下的 7 格里。随机摆放，每格机会相同，所以下一格有芥末的概率是 2/7。',
'4-29':'两格芥末相邻，从普通格顺时针走一步，只有一个起点会碰到芥末。已知停在普通格，6 个普通格的机会都一样。所以前进一步中招的概率是 1/6。',
'4-30':'每船画 3 个灯位，一共 9 个。选 3 个位置放金灯，共 C(9,3)＝84 种放法。每船恰好一盏，就要各选一个位置，有 3³＝27 种。概率是 27/84＝9/28。',
'4-31':'存取机会各半，停下时冰的箱数均值仍是 3。空仓剩 0 箱，满仓有 8 箱。设先满仓概率为 p，平均就有 8p 箱。解 8p＝3 得 p＝3/8，先空仓概率是 5/8。',
'4-32':'四只新海鸥里选两只去东船，有 6 种顺序。按东、东、西、西落脚的概率是 1/2×2/3×1/4×2/5＝1/30。调整先后只会改变分子的顺序。合计 6/30＝1/5。',
'4-33':'15 分钟都安静的概率是 1−7/8＝1/8。三段互不影响，每段安静的概率都为 1/2，因为 (1/2)³＝1/8。所以前 5 分钟听到汽笛的概率是 1−1/2＝1/2。',
'4-34':'五条鱼里选两条长银鳞，有 5×4÷2＝10 种选法。另三条都不长银鳞。每种概率是 (1/3)²×(2/3)³＝8/243。十种情况互不重叠，合计 10×8/243＝80/243。',
'4-35':'用两猫到达时间当横纵坐标，画 30×30 的正方形。相差超过 10 分钟就会错过，对应两个角上的三角形。拼起来正好是边长 20 的正方形。见面概率是 1−20²/30²＝5/9。',
'4-36':'每段要短于半根绳，两刀得分居左右，概率为 1/2。要让中段也够短，右切点到中点的距离须小于左切点到左端的距离。两个距离谁短都一样可能，所以概率是 1/2×1/2＝1/4。',
'4-37':'泊松过程里，前后两个时段的来船数互不影响。已经等了 20 分钟也一样。每小时平均来 4 艘，从现在起平均还要等 60÷4＝15 分钟。',
'4-38':'把误差除以 2，得到标准正态变量 Z。分部积分可知，Z⁴ 的平均值是 Z² 平均值的 3 倍，即 3×1＝3。换回原来的误差，四次方要乘 2⁴，所以结果是 16×3＝48。',
'4-39':'两地收入各自减去均值，记作 a、b。总方差就是 (a＋b)² 的平均值。展开后有两项 ab，每项平均都是协方差 −2。总方差是 4＋9＋2×(−2)＝9。',
'4-40':'先挑一个绳头，只有同一根绳子的另一头能和它结成环。三次打结分别有 5、3、1 个搭档可选。把三次成环的概率相加，平均环数是 1/5＋1/3＋1＝23/15。',
'4-41':'鱼铺的方差不变，只看减去 hY 后多了多少。冰铺带来 4h²，协方差那一项减去 2×6h。合起来是 4(h−1.5)²−9。取 h＝1.5，平方项为零，方差最小。',
'4-42':'第一箱平均有 (1＋2＋3＋4)÷4＝2.5 枚。开到 4 枚就能再玩一局，机会是 1/4。所以整局平均收入 E＝2.5＋E/4，解得 E＝10/3 枚。',
'4-43':'一张普通卡排在 3 张金卡之前才会被翻到。4 张卡谁排第一都一样可能，所以这张卡有 1/4 的机会。9 张普通卡平均翻到 9/4 张，再加 1 张金卡，共 13/4 张。',
'4-44':'第三杯有 z 升，前两杯最多再倒 1−z 升。把前两杯水量当坐标，能装下的区域是直角边长 1−z 的三角形。面积为 (1−z)²/2。对 z 从 0 到 1 积分，得 1/6。',
'4-45':'第一枚必是新款。还差两款时，每次有 2/3 的机会抽中新款，平均再抽 1.5 次。只差一款时，机会降到 1/3，平均再抽 3 次。共 1＋1.5＋3＝11/2 枚。',
'4-46':'先看一款贴纸，三箱都没抽到它的概率是 (3/4)³＝27/64。抽到过这一款的概率是 1−27/64＝37/64。四款机会相同，平均拿到 4×37/64＝37/16 款。',
'4-47':'两项相乘，只有同时逾期才得 1。每家标准差是 √(0.2×0.8)＝0.4。协方差是 0.25×0.4×0.4＝0.04。加回均值乘积，同时逾期占 0.04＋0.2²＝8%。',
'4-48':'三个独立均匀的报价把 0 到 20 分成四段。四段平均一样长，每段 20÷4＝5 币。最高价和最低价相隔两段，平均差 2×5＝10 币。',
'4-49':'最早第 u 分钟开门，另两家把剩余时间分成平均等长的三段。最晚开门的平均时刻是 40＋u/3。协方差是最早时刻方差的 1/3。时间倒转可知两者方差相等，相关系数为 1/3。',
'4-50':'两蟹相撞时交换名字，就像各自直走。四个离桥时刻独立且均匀分布在 0 到 8 秒。它们把 8 秒分成平均等长的五段。最后一只在第四段末离桥，平均用 8×4/5＝6.4 秒。',
'4-51':'在 2、4、6、8 这 4 个偶数中，只有 6 和 8 也能通过乙闸。8 个号码里有 2 个记 1，其余记 0，平均是 2/8＝1/4。',
'4-52':'能罩住全部浮标时，顺时针把网边移到网内第一枚浮标上。网最多半圈，这个起点几乎总是唯一的。指定起点，另 n−1 枚都在网内的概率是 xⁿ⁻¹。共 n 个起点，合计 n×xⁿ⁻¹。',
'4-53':'从四种花纹里挑两种配对，有 6 种选法。每对各有 3 种拿法，单张从另两种的 6 张里挑。共 C(12,5)＝792 种拿法。合格的占 6×3×3×6÷792＝9/22。',
'4-54':'最后一步跨一格或两格，所以走法数是前两格的走法数之和。第 0 格不动算一种，第 1 格也只有一种。从起点数就是 1、1、2、3…，正好从 F₁ 开始。第 n 格有 Fₙ₊₁ 种。',
'4-55':'若四只猫都不会某项技能，它们搭班就做不完。每组三只猫都得缺一项只有这三只不会的技能。阿橘要学的技能，对应所有不含它的三猫组。另六只里选三只，得 C(6,3)＝20 项。',
'4-56':'可以先抽签，决定哪两场的赢家碰面，跟每轮再随机抽一样。最强两船分在不同半区，才能在决赛相遇。固定最强船，剩下 N−1 个位置，另半区有 N/2 个。概率是 N/[2(N−1)]。',
'4-57':'5 张全不同的概率是 19×18×17×16÷20⁴＝58.14%。第 6 张要避开前 5 个号。全不同的概率乘 15/20，降至 43.605%。至少买 6 张，撞号概率才过半。',
'4-58':'掷硬币选箱，跟鱼的颜色无关。两箱互不影响，看到一箱有金鱼，另一箱有金鱼的机会仍是 1/2。',
'4-59':'把前 n 投从近到远排好，第一投在最前。最后一投可以插进 n＋1 个位置，每个位置机会相同。只有插到最前才更近，其余 n 个位置都更远，概率是 n/(n＋1)。',
'4-60':'设回声最终消失的概率是 q。若留下两道，两道都消失的概率是 q²。平均得 q＝(1＋q＋q²＋q³)/4。从 0 逐拍代入不会超过 √2−1，排除根 1，所以取 √2−1。',
'4-61':'只看红蓝，最后一枚是红贝，蓝贝就比红贝先摸完，概率是 3/7。白贝比红贝先摸完的概率是 3/8。整袋最后是红贝时多减了一次，要加回。1−3/7−3/8＋3/12＝25/56。',
'4-62':'不补时两人各占四个位置，输的机会一样。补回时设先吃者输的概率为 p。没中就换对方先吃，自己输的概率变成 1−p。解 p＝1/8＋(7/8)(1−p) 得 8/15，先吃更容易输。',
'4-63':'重转的风险固定是 2/8＝1/4。随机摆时，芥末都在其余七格里，前进风险是 2/7，选重转。挨着摆时，六个普通格里只有一个紧挨芥末前面。前进风险是 1/6，选前进。',
'4-64':'取冰的机会是存冰的两倍。要让先满仓的概率平均不变，每存一箱的增幅就得是取一箱降幅的两倍。从空仓到满仓，增幅依次占 1、2、4、8、16、32 份。两箱占 3/63＝1/21。',
'4-65':'新来的 78 只里选 39 只去东船。分母是落脚前的总数，从 2 到 79。分子是船上已有的海鸥数，各从 1 到 39。合计 C(78,39)×(39!)²/79!＝1/79。',
'4-66':'向前、向后看同样长的时间，没船到港的概率相同。每小时平均来 5 艘，等下一艘平均要 60÷5＝12 分钟。上一艘也平均在 12 分钟前到港。',
'4-67':'误差正负对称，Z 和 Z³ 平均都为 0。Z² 的均值是方差 1。标准正态分布里，Z⁴ 的均值是 Z² 均值的 3 倍。四个结果依次是 0、1、0、3。',
'4-68':'鱼和冰的协方差是 (1/3)×6×4＝8。组合方差为 36−16h＋16h²。配方后是 32＋16(h−1/2)²。平方项最小是 0，所以 h＝1/2 时方差最小，等于 32。',
'4-69':'设剩余容量为 x 升，最后一桶装得下的概率是 x。多倒一桶，就要对剩余容量从 0 到 x 积分一次。依次得 x²/2、x³/6、…、xⁿ/n!。空缸有 1 升，代入得 1/n!。',
'4-70':'盯住一个鱼篓，每条鱼都有 3/4 的机会绕过它。6 条都绕过的概率是 (3/4)⁶。4 个鱼篓各算一次，平均有 4×(3/4)⁶ 个空篓。',
'4-71':'假设十天里冰铺断货两天，鱼铺断货五天。两天都重叠，至少一家断货的共五天，最低 50%。完全错开就有 2＋5＝7 天，最高 70%。',
'4-72':'两家断货可错开，也可在冰铺断货时重合。同时断货概率 p 从 0 到 0.2。协方差是 p−0.2×0.5。除以标准差之积 0.4×0.5，范围为 [−1/2，1/2]。',
'4-73':'最后一艘在 x 小时内到，说明每艘都在这段时间到。每艘的概率是 x，独立相乘得 xⁿ。到港时刻把一小时分成平均等长的 n＋1 段。等完前 n 段，平均用 n/(n＋1) 小时。',
'4-74':'过了 x 小时，灯全没亮的概率是 (1−x)ⁿ。用 1 减去它再求导，密度是 n(1−x)ⁿ⁻¹。亮灯时刻把一小时分成平均等长的 n＋1 段。首段平均长 1/(n＋1) 小时。',
'4-75':'已知每池水位都在 0 到 0.8 米之间。达标的部分从 0.2 到 0.8 米，占 0.6÷0.8＝3/4。两池独立，都达标的概率是 (3/4)²＝9/16。',
'4-76':'左瓶在 u 时，右瓶均匀落在 u 到 1 之间，平均在 (u＋1)/2。常数不影响协方差，所以协方差是左瓶方差的一半。左右翻转可知两瓶方差相等，相关系数为 1/2。',
'4-77':'2 到 7 的均值是 4.5，即 9/2。离它 0.5、1.5、2.5 的号码各有两个。方差是这三个距离的平方取平均。算得 (0.5²＋1.5²＋2.5²)÷3＝35/12。',
'4-78':'20 分钟是 1 小时的三分之一，平均接 6÷3＝2 单。代入泊松公式，恰好两单的概率是 e⁻²×2²/2!＝2e⁻²。泊松分布的方差等于均值，也是 2。',
'4-79':'前两竿都没钓到，第三竿才中，概率是 (3/4)²×1/4＝9/64。每竿有 1/4 的机会成功，平均要抛 1÷(1/4)＝4 竿。',
'4-80':'第五次必须成功，前四次恰好成功两次，有 C(4,2)＝6 种排法。五次共 2⁵＝32 种等可能结果，概率为 6/32＝3/16。每次成功率一半，每盏平均试 2 次，三盏共 6 次。',
'4-81':'从 2 到 8 米，区间宽 6 米。曲线下的总面积是 1，所以密度是 1÷6＝1/6。均匀分布的方差是宽度的平方除以 12，得 6²÷12＝3。',
'4-82':'比均值高几个标准差，就算 z＝(18−12)÷3＝2。标准正态曲线在这里高 e⁻²/√(2π)。换回原单位，横轴拉长三倍。面积不变，高度得除以 3，得 e⁻²/(3√(2π))。',
'4-83':'等第四艘船，要等四段独立的时间。每段服从速率为 2 的指数分布，相加得 Gamma(4,2)。每段均值半小时，方差 1/4 小时²。合计均值 2 小时，方差 1 小时²。',
'4-84':'两个参数相加得 5。均值是第一个参数占的比例，即 2/5。方差用两个参数的乘积除以 5²×(5＋1)，得 6÷150＝1/25。',
'4-85':'只抽一面旗，红蓝不可能同时出现，所以互斥。知道抽中红旗后，抽中蓝旗的概率从 2/8 变成 0，所以不独立。',
'4-86':'去程有 3 条渡船线路、4 条栈道可选。回程栈道不限，渡船线路只剩 2 条。往返共 3×4×4×2＝96 种。',
'4-87':'6 个位置里挑 3 个闪红，有 C(6,3)＝20 种选法。剩下 3 个位置中挑 1 个闪白，另外 2 个就闪蓝。共有 20×3＝60 种。',
'4-88':'要得到 x³，五下里得有三下闪蓝光。先选哪两下闪白光，有 5×4÷2＝10 种选法。剩下三处各有两种蓝光可选，所以系数是 10×2³＝80。',
'4-89':'满仓概率是存取后两种概率的加权平均。每多一箱，增幅是上次的 r 倍，即 1、r、r²…份。前 i 项占 (1−rⁱ)/(1−rᴺ)。当 r 趋近 1，各项趋于相等，极限为 i/N。',
'4-90':'从「最多两箱」里去掉「少于两箱」，剩恰好两箱。概率是 0.7−0.3＝0.4。鱼长的 0.4 是密度曲线的高度，概率要看曲线下的面积。单点没有宽度，恰好 2 厘米的概率为 0。',
'4-91':'按密度算平均收入，得 ∫₀¹x²×2x dx＝1/2 枚。平均重量是 ∫₀¹2x²dx＝2/3 千克。重量方差是 1/2−(2/3)²＝1/18。开平方得标准差 √2/6 千克。',
'4-92':'两摊独立，只需要把同一摊在两笔账里的系数相乘，再乘它的方差。东摊算出 2×1×4＝8，西摊算出 1×(−1)×9＝−9。相加得协方差 8−9＝−1。',
'4-93':'日均收到 (3×8＋4)÷4＝7 箱。晴天均值比 7 多一箱，相对 7 的平均平方偏差是 4＋1²＝5。雾天是 (4−7)²＝9。按天气取平均，方差是 (3×5＋9)÷4＝6。',
'4-94':'已知两池水位都在 0 到 z 之间。若 y≤z，每池达标的部分占 (z−y)/z。两池相互独立，都达标的概率是 (1−y/z)²。若 y＞z，水位不可能达标，概率为 0。',
'4-95':'两瓶都落在 [0,v] 的概率是 v²。若都在 (u,v]，左瓶就超过了 u，得扣掉。剩下 v²−(v−u)²＝2uv−u²。对 u 求导得 2v−2u，再对 v 求导得密度 2。',
'4-96':'左右翻转后，最右边的小蟹到了最左边，位置变成 1−V。翻转前后落点分布不变，所以 U 和 1−V 同分布。翻转不改变分散程度，U 与 V 的方差也相同。',
'5-1':'明天晴、后天转雾的概率是 (3/4)×(1/4)＝3/16。明后天都有雾的概率是 (1/4)×(1/2)＝2/16。合起来是 5/16。',
'5-2':'甲可能直接去丙，乙也能经过甲到丙。一到丙就出不来，所以甲和乙都有可能一去不返，都是暂态。丙是吸收态。',
'5-3':'从第 1 格下移就到 0，连上两步就到 3。连上的概率是 9/16，先上后下回起点占 3/16。回起点后，先到 3 的概率仍为 x。解 x＝9/16＋3x/16 得 9/13。',
'5-4':'出金或先银后金，阿橘赢，概率是 1/4＋(1/2)×(1/4)＝3/8。连出两条银鱼，小白赢，概率是 (1/2)²＝2/8。出铜就重来，分出胜负时阿橘占 3÷(3＋2)＝3/5。',
'5-5':'等到红灯，再等到蓝灯，平均各用 2 秒。连闪几次红也没关系，最后一盏红灯能接上蓝灯。再等 1 秒，闪红就结束，闪蓝就从头再等。平均用时 T＝5＋T/2，解得 10 秒。',
'5-6':'先等红再等蓝，平均各用 2 秒。再看 1 秒，闪蓝就结束，闪红就能用它当新开头。从头等平均用 T 秒，已有红灯就能省去等红的 2 秒。所以 T＝5＋(T−2)/2，解得 8 秒。',
'5-7':'亮过红灯后，每串连续蓝灯前面紧挨着的都是红灯。刚连闪两下蓝灯，小白就先凑齐了「红蓝蓝」。阿橘只能靠开头三次全蓝取胜，概率是 (1/2)³＝1/8。',
'5-8':'如果开头两下都是红灯，下一次蓝灯一亮船长就赢。否则，第一次连闪两下红灯时，前面紧挨着的一定是蓝灯，你先凑齐蓝红红。你的胜率是 1−(1/2)²＝3/4。',
'5-9':'第一轮后，两枚同色，一枚落单。先抽到落单的那枚就能统一颜色，否则仍是两枚同色。此后每轮成功率都是 1/3，平均再等 3 轮。加上第一轮，共 4 轮。',
'5-10':'当前潮位为 s，下一秒升降各占一半。把 (s＋1)² 和 (s−1)² 取平均，得 s²＋1。潮位平方每秒平均多 1，减去秒数正好抵消。所以 Sₙ²−n 是鞅。',
'5-11':'把小猫到两个桥头的距离相乘，起点是 3×7＝21。走一步后，往左是 2×8，往右是 4×6，平均是 20。这样每走一步，乘积平均少 1。到桥头时乘积为 0，所以平均要走 21 步。',
'5-12':'每网平均捕到 (1＋2＋3＋4＋5)÷5＝3 条鱼。只有捕到 3、4、5 条才继续，概率是 3/5，接下来又跟开局一样。整局平均条数 E＝3＋3E/5，解得 7.5 条。',
'5-13':'收零钱记 ＋，找零记 −，共 C(8,4)＝70 种。首次缺钱时负号多一个。把开头到这里的符号对调，失败就对应五个正号。失败有 C(8,5)＝56 种，成功占 14/70＝1/5。',
'5-14':'先等到一次绿灯，平均要闪 2 次。想多连一次，就再等一下，闪红则从头来。接上绿灯的概率是一半，平均要试两轮。平均次数先加 1 再翻倍，依次得 2、6、14、30 次。',
'5-15':'设平均等 T 秒，先等红蓝平均用 4 秒。接着闪蓝就重来，闪红就再看一秒。此时蓝结束，红可省去等首盏红的 2 秒。T＝5＋T/2＋[1＋(T−2)/2]/2，得 20 秒。',
'5-16':'经东港要 1＋6＝7 币，经西港要 3＋2＝5 币。走西港第一段多花 2 币，第二段却省了 4 币，所以选西港。',
'5-17':'最后一轮平均报 2.5 币，第二轮报 1、2 就等。第二轮起平均得 (2.5＋2.5＋3＋4)/4＝3 币。所以首轮低于 3 就等，平均卖 (3＋3＋3＋4)/4＝3.25 币。',
'5-18':'赢了赚多少，输了就亏多少，赛前余额是两种结果的平均。打成 1 比 1 备 (16＋0)/2＝8 币。首局赢后需备 (16＋8)/2＝12 币。所以首局投 12−8＝4 币。',
'5-19':'有 n 币时，再玩平均多赚 (1＋2−n)÷3 币。不到 3 币就继续，超过 3 币就停。正好 3 币时，下一轮要么清零，要么超过 3 币。平均不赚不亏，有 3 币就能走。',
'5-20':'倒推各余额下的平均收入。有 2 币时，平均得 (3＋4＋0)/3＝7/3 币。有 1 币时得 (7/3＋3)/3＝16/9 币。起初得 (16/9＋7/3)/3＝37/27 币。',
'5-21':'赚到 1 币就可以停。首张红时停下得 1 币，继续至多平均得 (2＋1＋0)/3＝1 币。首张黑时，剩下三种排法里只有红红黑能赚 1 币。平均赚 (1＋1/3)÷2＝2/3 币。',
'5-22':'第 2 小时的潮位已知，只有后 3 小时的变化还不确定。标准布朗运动在这段时间的变化均值是 0，方差就是时长 3。所以第 5 小时的条件均值为 1.5＋0＝1.5，条件方差为 3。',
'5-23':'两个读数相乘就是潮位的三次方。正负潮位对称，潮位和它的三次方平均都为 0。所以协方差和相关系数都是 0。知道潮位就能算出平方，两者并不独立。',
'5-24':'把 6 分钟分成两段，各看这段的净变化。前段净涨、后段净跌的概率是 1/2×1/2＝1/4。还要跌幅大过涨幅，两段等长，这个机会是一半。合计 1/4×1/2＝1/8。',
'5-25':'报警时潮位是 3 或 −3，平方都是 9。标准布朗运动的潮位平方平均每单位时间增加 1。从 0 增到 9，平均要 9 个时间单位。',
'5-26':'时刻 4 的潮位标准差是 2，高于 2 的概率是 1−Φ(1)。碰到 2 之后涨跌对称，最后留在上方的只占一半。所以碰过 2 的概率要翻倍，得 2×[1−Φ(1)]。',
'5-27':'一直等下去，没碰到 ＋2 的概率趋于 0，所以碰到的概率是 1。可等得够久后，时间延长到 4 倍，没碰到的概率才大约减半。它按 1/√t 下降，慢到让平均等待时间变成无穷大。',
'5-28':'停下前潮位有上下限，涨跌又对称，所以停下时平均潮位仍是 0。绿灯时潮位是 4，红灯时是 −2。设绿灯概率为 p，解 4p−2(1−p)＝0，得 p＝1/3。',
'5-29':'小艇向上漂，改看 exp(−X)，让平均涨跌抵消。它是鞅，停船前有界，停船时均值仍为 1。成功读 1/e，失败读 e。解 p/e＋(1−p)e＝1，得成功率 p＝e/(1＋e)。',
'5-30':'先加一条上界，碰到任一边就停。改看 exp(−X) 来抵消漂移，停船时平均读数仍是 1。碰到 −3 时读 e³，上界越远，读数越接近 0。到达 −3 的概率是 1÷e³＝e⁻³。',
'5-31':'时刻 2 的潮位方差是 2，仪器把潮位翻倍，方差变成 2²×2＝8。已知时刻 1 的潮位，下一时刻的平均潮位仍是 B(1)。但平均读数是 2B(1)，通常不等于当前读数。',
'5-32':'对标准布朗运动用伊藤公式，dt 前的系数是二阶导数的一半。B³ 求一次导得 3B²，再求一次得 6B。除以 2，系数就是 3B(t)。',
'5-33':'等到 8 或 5，各有 1 和 4 种掷法。计入下轮的 16 种，先 8 或先 5 后 8 都赢，共 16＋4 种。连出 5 输，有 16 种。其余重来，胜率 20/36＝5/9。',
'5-34':'连等蓝灯时，多等一盏要多看一秒，遇红就重来。平均试两轮，所以时间先加 1 再翻倍，依次是 2、6、14 秒。等红蓝蓝时，中途的红灯也能当开头。先等红再等两连蓝，共 2＋6＝8 秒。',
'5-35':'选红红蓝，先等红灯。再闪红，接下来第一次闪蓝就赢，机会是 1/2。若先闪蓝，再红就输，再蓝就重来，重来占 1/4。所以胜率 x＝1/2＋x/4，解得 2/3，高于其余选法。',
'5-36':'先取对方第二下的反色，再接对方前两下。对方选红红红或红红蓝，我们分别能赢 7/8 或 3/4。对方选红蓝红或红蓝蓝，我们能赢 2/3。红蓝互换也一样，选后手胜率至少是 2/3。',
'5-37':'倒推每枚浮标的颜色来源。剩 k 个来源时，抽到的两枚都在其中，来源才少一个。概率 p＝k(k−1)/[n(n−1)]，平均等 1/p 轮。从 n 累加到 2，共 (n−1)² 轮。',
'5-38':'每枚浮标成为最终颜色来源的机会相同。先抽非红再抽红，概率为 4/15。全红概率随之从 2/6 升到 3/6。只看全红的局，首轮增红占 (4/15)×(3/6)÷(2/6)＝2/5。',
'5-39':'看到连续两个红灯就停，只需看刚才和现在的灯，能当场决定。比如要在蓝灯前一秒停，就得先知道下一秒的颜色，做不到。',
'5-40':'前后各半，终点平均位置是 0。设到灯塔概率为 p，解 ap−b(1−p)＝0 得 p＝b/(a＋b)。位置平方每分钟平均多 1。平均用时是 pa²＋(1−p)b²＝ab 分钟。',
'5-41':'送冰记 ＋，取冰记 −。首次缺冰后反转余下符号，终点变为 −2。失败对应 n−1 个 ＋，占 C(2n,n−1)/C(2n,n)。失败占 n/(n＋1)，成功占 1/(n＋1)。',
'5-42':'回原地有 C(8,4)＝70 种。把起点到首次碰 0 的路翻转，变成从 −2 走到 2。这些路必经 0，都能翻回去。六升两降有 C(8,6)＝28 种，概率为 28/70＝2/5。',
'5-43':'多连一盏绿灯要再看 1 分钟，闪红便重来。接上绿灯的概率是一半，平均用时先加 1 再翻倍。得到 2、6、14…，各加 2 都是 2 的幂。连闪 n 次平均等 2ⁿ⁺¹−2 分钟。',
'5-44':'每秒来只猫，带 1 分从头猜目标，猜对翻倍，错就归零。停表时猜中红、红红和整串的猫共剩 2¹＋2²＋2⁷＝134 分。猜灯平均不亏不赚，每秒带来 1 分，平均等 134 秒。',
'5-45':'还要知道库存和余额。库存决定能卖多少、还能装多少，余额决定够不够付油款和手续费。各小时的油价独立，不用记过去的报价。',
'5-46':'末轮平均 7 币，第二轮至少报 8 才卖。第二轮起平均 (3×7＋8＋10＋12)/6＝8.5 币。首轮至少报 10 才卖。整局平均 (4×8.5＋10＋12)/6＝28/3 币。',
'5-47':'投 x 币，赢了多 x，输了少 x。赛前余额正好在 U 和 D 中间，要备 (U＋D)/2 币。两种结果相差两份投入，所以投 (U−D)/2 币。',
'5-48':'手里有 n 枚，拨到 6 就亏 n 枚，其余合计赚 15 枚。再拨一次平均多赚 (15−n)÷6 枚。不满 15 枚值得继续，多于 15 枚就吃亏。攒到 15 枚正好打平，就能走。',
'5-49':'原本红黑一样多，剩下黑签比红签多几张，就已赚几币。现在停得 b−r 币，继续就按黑红签数取平均。平均得 [bF(b−1,r)＋rF(b,r−1)]/(b＋r) 币。两者取较大值。',
'5-50':'分段看潮位变了多少。各段时间互不重叠，变化就要彼此独立。任意长度为 h 的一段，变化量都要服从 N(0,h)。也就是均值为 0、方差为 h 的正态分布。',
'5-51':'过 h 个时间单位，潮位平方平均多 h，所以取 a＝1。由正态分布公式，exp(3B) 平均扩大 exp(3²h/2) 倍。要抵消增长，取 b＝3²/2＝9/2。',
'5-52':'碰过 3 后涨跌对称，最后仍在上方的占一半。此时标准差是 √t，碰过 3 的概率为 2[1−Φ(3/√t)]。用 Φ′＝φ 求导，得密度 3φ(3/√t)/(t√t)。',
'5-53':'涨跌对称，终点均值为 0。设先碰 6 的概率为 p，解 6p−2(1−p)＝0，得 p＝1/4。潮位平方每单位时间平均多 1。平均用时是 6²×1/4＋(−2)²×3/4＝12。',
'5-54':'到 −b 就输，到 a 就赢，所以 p(−b)＝0、p(a)＝1。走一小步后，把各处的成功率按概率取平均，应等于现在的成功率。用伊藤公式让平均变化为零，得 μp′＋p″/2＝0。',
'5-55':'潮位乘上 √t，均值仍是 0，方差变成 (√t)²×t＝t²。比如用第 1 秒的潮位预测第 2 秒的读数，平均是 √2×B(1)。这通常不等于现在的 B(1)，所以不是鞅。',
'5-56':'要成为鞅，下一步的平均变化得为 0。按伊藤公式，B³ 的变化里有 3B dt，tB 的变化里有 B dt。减去三倍 tB 正好抵消，所以显示 B(t)³−3tB(t)。',
'5-57':'第一天就停在东港的概率是 2/3。接着去西港的概率是 1/4，再回东港的概率是 3/5。按顺序相乘，得 (2/3)×(1/4)×(3/5)＝1/10。',
'5-58':'乙和丙之间来回走，两步必定回到原港。甲是离开就回不来，丁是根本不离开，所以只有乙、丙符合。',
'5-59':'从甲出发先走 1 分钟，一半机会出雾，一半机会绕去乙再重试。在乙每分钟都有一半机会回甲，平均要 2 分钟。所以从甲出雾平均用时 T＝1＋(2＋T)/2，得 4 分钟。',
'5-60':'只看当前位置，就能算出下一步到各处的概率，所以是马尔可夫链。每步平均向东走 3/4−1/4＝1/2 格。下一步的平均位置和现在不同，所以不是鞅。',
'5-61':'停前涨跌各半，停后读数不变。下一步的平均读数始终等于当前值，所以仍是鞅。停表那一刻一定在 ＋1，期望就是 1。',
'5-62':'得先选路，不能看风向再改。东线平均花 (2＋10)÷2＝6 币。选西线只花 5 币，平均能省 1 币。',
'5-63':'赛前余额取输赢后余额的平均。3∶3 时备 32 枚。橘队 3∶2 领先时备 48 枚，2∶3 落后时备 16 枚。现在备 32 枚，投 16 枚，赢有 48，输剩 16。',
'5-64':'B(8)＝B(2)＋后 6 分钟的增量。增量与 B(2) 独立，协方差为 0。所以两次读数的协方差就是 B(2) 的方差 2。相关系数是 2÷(√2×√8)＝1/2。',
'5-65':'试着显示 exp(aX)。按伊藤公式，漂移让平均增长率多 a，波动再加 a²/2。要抵消就得 a＋a²/2＝0。取 0 只能显示常数，所以选 −2，显示 exp(−2X)。',
'5-66':'按伊藤公式，dY＝X²dt＋2tX dX＋t(dX)²。代入 dX 时，别漏掉 (2dB)²＝4dt。所以 dt 的系数是 X²＋2tX＋4t，dB 的系数是 4tX。',
});

;
Object.assign(window.CatPlain??={}, {
'6-1':'调高年化波动率。股价大涨对看涨期权有利，大跌对看跌期权有利。两边碰到不利行情都能放弃行权，所以都更值钱。',
'6-2':'买一股再买看跌期权，到期可以留股，也能按行权价卖掉。买看涨期权再存 49 币，到期也能选价值更高的那项。两种买法今天应当同价，所以看跌期权值 8＋49−52＝5 币。',
'6-3':'现在行权只拿到 60−50＝10 币。保留期权再存 48 币，到期一定买得起一股。两者合计至少值一股的现价，期权就至少值 60−48＝12 币。',
'6-4':'买两张行权价 60 的看跌期权，卖三张行权价 40 的。今天净收 3×6−2×8＝2 币。股价 S≤40 时净收 2(60−S)−3(40−S)＝S。S＞40 时卖出的三张不用赔。',
'6-5':'按 BS 公式，利率为零时，时间流逝带来的损失正好抵消波动收益。波动这一项为 (0.2×50)²×0.04÷2＝2 币/年。所以股价不动时，Theta＝−2 币/年。',
'6-6':'行权时拿到股票，付出行权款。按 BS 公式，收股这部分值 80×0.56＝44.8 币。付钱这部分值 80×0.44＝35.2 币。相减得 9.6 币。',
'6-7':'模型要求股价连续变化。从 100 涨到 120 可以很快，但一定经过 110。在随机时刻瞬间跳涨 20%，就跳过了中间的价格。',
'6-8':'定价时要让股票的平均终值等于存款本息 20×1.05＝21。设上涨概率为 p，则 30p＋15(1−p)＝21。解得 40%，船长预测的 70% 不参与定价。',
'6-9':'因为 x＝ln S，对 S 求导得 1/S，所以 V′＝u′/S。再求导时，u′ 变为 u″/S，1/S 变为 −1/S²。按乘积法则，S²V″＝u″−u′。',
'6-10':'股价到 15 时要付 5 币，卖掉 5÷15＝1/3 股刚好够。若一直没到 15，股价几乎必然趋于零，合约也不用付钱。所以今天只要花 6÷3＝2 币买股票。',
'6-11':'票价跌到 5，合约多付 10 币。涨到 15 却只少付约 3.33 币。波动会提高平均支付，题中的 1.2 就是放大倍数。利率为零，现值为 100÷10×1.2＝12 币。',
'6-12':'股价小幅变动时，40 张看涨期权相当于 40×0.65＝26 股。加上原有的 5 股，共相当于 31 股。要卖出 31 股，先卖掉手里的 5 股，再卖空 26 股。',
'6-13':'股价等于行权价，d₁ 里的对数项为零。剩下的部分正比于剩余时间的平方根，快到期时趋于零。正态分布左右对称，Delta 趋于 N(0)＝0.5。',
'6-14':'100 张期权的 Delta 合计是 100×0.38＝38。要抵消这部分 Delta，卖空数量只需保留 38 股。原先卖空了 55 股，所以要买回 55−38＝17 股。',
'6-15':'波动率按时间的平方根换算。3 个月的波动率是 20%×√0.25＝10%。按短期平值公式，期权约值 0.4×100×10%＝4 币。',
'6-16':'快到期且股价等于行权价时，Gamma 的分子几乎不变。分母和剩余时间的平方根成正比。时间缩到 1/4，分母缩到 √(1/4)＝1/2。Gamma 约变成 2 倍。',
'6-17':'股价远低于行权价时，欧式看跌期权几乎肯定会行权。离收钱的日子越近，这笔钱的现值越高，期权也可能跟着升值。',
'6-18':'Delta 为零，鱼价涨跌对盈亏的一阶影响抵消了。再算 Gamma 这一项，要把跌幅平方，所以结果为正。鱼价跌 3 币，约赚 0.8×(−3)²÷2＝3.6 币。',
'6-19':'组合价值的变化约等于 Vega 乘以波动率的变化量。这里波动率用小数表示，增加了 0.25−0.22＝0.03。组合约涨 16×0.03＝0.48 币。',
'6-20':'如果同一个波动率能算准三笔报价，从价格倒推的隐含波动率就该一样。实际是 31%、21%、30%，所以一个固定值不够用。',
'6-21':'这里波动率越高，期权涨价越慢。波动率从 20% 降到 10% 时，价格降得多。反过来从 20% 升到 30%，价格涨得少。两端报价一平均就低于中间价，所以阿橘报得更低。',
'6-22':'行权价升高，只有行权时才少收钱。一阶导数是行权概率乘 −0.9。行权概率下降的速率就是密度，所以二阶导数是密度乘 0.9。密度为 0.018÷0.9＝0.020。',
'6-23':'股价涨到 42 时，组合收到 42−30＝12 币。股价再涨，买入那张多赚多少，卖出那张就多赔多少。最多收 12 币，折到今天值 12×0.95＝11.4 币。',
'6-24':'鱼价只有 39 币，不必按 50 币买。行使看跌期权按 50 币卖，赚 50−39＝11 币。扣掉两张期权的成本，净赚 11−7＝4 币。',
'6-25':'只有 35% 的机会领到 8 币，其余时候领零。平均能领 8×35%＝2.8 币。折算到今天值 2.8×0.95＝2.66 币。',
'6-26':'鱼价为 50，买入的半张付 (50−49)÷2＝0.5 币。卖出的半张行权价是 51，不用赔。数字期权要求鱼价严格高于 50，所以付零。',
'6-27':'把钱换成 B 的股数，要除以每股价格 B。若 A 更贵，能换到 (A−B)/B＝A/B−1 股。否则一股也换不到，合起来是 max(A/B−1,0) 股 B。',
'6-28':'价格相除，取对数后就变成相减。同涨同跌的部分抵消，要减两倍协方差。方差是 0.3²＋0.3²−2×0.5×0.3²＝0.09。开平方得波动率 30%。',
'6-29':'两渔场收益不相关，按方差的倒数分配资金时，组合方差最小。第二个渔场的方差是第一个的 (20%÷10%)²＝4 倍。资金按 4 比 1 分，第一个占 4÷5＝80%。',
'6-30':'留不到 5 币，只能应付当天没亏钱的情况，概率为 90%。留 5 币就能再覆盖亏 5 币的那 7%。合计 97%，达到了 95% 的要求，所以最少留 5 币。',
'6-31':'单船平安的概率是 96%，各留 0 币就够。两船都平安的概率仅 0.96²＝92.16%。合算要多留 10 币，只有两船都亏才不够。够付的概率是 1−0.04²＝99.84%。',
'6-32':'收益率上升 0.01，按久期估算要跌 100×4×0.01＝4 币。按凸性加回 100×20×0.01²÷2＝0.1 币。债券约值 100−4＋0.1＝96.1 币。',
'6-33':'两边的现金流一样，利率变动时，价格也该变动同样多。买入的金额久期相加，卖空的扣掉，得到 3×350−2×50＝950。除以现价，就得到修正久期 950÷100＝9.5。',
'6-34':'按定价用的概率算，期货报价是到期价格的平均值。远期要先把每种到期价格折回今天，取平均后再换回到期的钱。利率已知，每种情况乘的折扣都一样，最后又除掉了，所以两者同价。',
'6-35':'贴现因子越小，这个价格在远期报价里占的分量越小。协方差为负，高价往往配上小的贴现因子。高价算得轻，远期报价就更低。',
'6-36':'选 CIR。它用 a(b−r) 把利率 r 拉回长期均值 b。波动幅度是 σ√r，正好随利率的平方根增大。',
'6-37':'选 θ(t)−ar。调节 θ(t)，能让不同期限的利率贴合今天的曲线。利率 r 越高，减去的 ar 越大，利率就越有回落的趋势。',
'6-38':'行权价越高，按约定价买入越不划算，卖出越划算。所以看涨价不升，看跌价不降，不论哪天允许行权都一样。',
'6-39':'美式期权延长期限，原来能行权的日子一个没少，看涨和看跌都不会降价。欧式期权只能在到期日行权，延长期限反而错过了原来的行权日。',
'6-40':'不管股价高低，这一买一卖都相当于到期按约定价买一股。期间拿不到分红，股款也到期才付。扣掉两者的现值，今天净付 48−3−41＝4 币。',
'6-41':'不分红时，美式看涨与欧式同价，美式看跌不会更便宜。价差最多是 54−46＝8。看涨加 50 币足以覆盖持股加看跌，价差至少是 54−50＝4。所以范围是 [4,8]。',
'6-42':'到期存款有 K exp(rT)。市价低就直接买，市价高就行权，最多花 K。这样至少能剩下利息 K[exp(rT)−1]。',
'6-43':'假设股票不分红，跌到零后一直是零。美式看跌期权无论何时行权，都能拿到约定的行权价。早点拿到还能赚利息，所以提前行权可能更好。',
'6-44':'买三张行权价 50 的，卖五张行权价 30 的。今天收付各 15 币。股价 S≤30 时净收 3(50−S)−5(30−S)＝2S。30＜S＜50 时净赚，S≥50 时收付为零。',
'6-45':'卖空 Δ 股，抵消期权随股价变化的 Δ dS。按伊藤公式，每单位时间剩下 Θ＋σ²S²Γ/2。组合值 V−SΔ，所以这笔收益应等于无风险利息 r(V−SΔ)。',
'6-46':'各时刻的价格都乘 exp(−rt)，就把同一笔到期款折回了第 0 时刻。按现在的信息，未来估价的平均值等于现在的估价。所以 exp(−rt)V(t,X_t) 是鞅。',
'6-47':'看跌行权时收钱交股，用行权款减股票价值。由对称性，N(−d₂)＝1−0.38＝0.62。同理 N(−d₁)＝0.54。相减得 50×0.62−48×0.54＝5.08 币。',
'6-48':'如果要配 0.37 股，买 0 股或 1 股都不对。所以股票得能拆成任意份额。复制期权还要调配现金，卖空所得必须能再投资，缺钱时也能按无风险利率借入。',
'6-49':'行权要求终价超过 K，取对数得 Z＞−d₂。由正态分布的对称性，概率为 N(d₂)。算股票现值时，高价情形权重更大。用 d₁＝d₂＋σ√T，得 S N(d₁)。',
'6-50':'换坐标后得到热方程，求某一点的值要把初值加权平均。离这点越近，权重越大，权重按均值 0、方差 σ²τ 的正态密度算。这种算法叫用高斯核做卷积。',
'6-51':'对数正态股价的倒数均值，等于平均股价的倒数乘 exp(σ²T)。平均股价是 S exp(rT)，取倒数时指数减去 rT。折现再减一次，得 exp((σ²−2r)T)/S。',
'6-52':'只改变利率 r，看价格 V 变多少。这个偏导数 ∂V/∂r 就叫 Rho。若 Rho＝12，利率升 0.01，价格约涨 12×0.01＝0.12。',
'6-53':'两个 d 对股价的导数相同，只需比较系数。平方差 d₁²−d₂²＝2 ln(S/B)。代入正态密度得 φ(d₁)/φ(d₂)＝B/S。即 Sφ(d₁)＝Bφ(d₂)。',
'6-54':'股价等于行权价，d₁ 里的对数项为零。还剩一年，d₁＝(0.03＋0.2²/2)÷0.2＝0.25。看涨期权的 Delta＝N(0.25)≈0.599。',
'6-55':'股价越高，看涨期权的 Delta 越大，要卖空更多股票。卖股的钱扣掉期权价格，全存起来才能让净值归零。按 BS 公式，存款等于行权价现值乘以行权概率。概率也上升，所以存款增加。',
'6-56':'看涨和看跌的价差对股价求两次导得零，两者的 Gamma 相同。临近到期，平值时 Delta 变化极快，Gamma 趋于正无穷。非平值时 Delta 几乎不变，Gamma 趋于零。',
'6-57':'股价等于行权价时，越接近到期，d₁ 越接近零，φ(d₁) 越接近最大值。此时 −Sσφ(d₁)/(2√T) 的分母趋于零。另一项有限，所以 Theta 趋于负无穷。',
'6-58':'几乎肯定行权，所以用股票现值减行权款现值。前者每年约增 8%×100＝8 币。后者每年约增 5%×40＝2 币。因此 Theta 约为 8−2＝＋6 币/年。',
'6-59':'股价涨跌都可能带来收益，但时间流逝也会让期权贬值。股价几乎不动时，赚的钱不够补损失，仍可能亏钱，所以不算套利。',
'6-60':'看涨和看跌的价差与波动率无关，所以两张涨一样多。每张 Vega 约为 80×√0.25×0.39＝15.6。波动率增加 0.01，每张约涨 15.6×0.01＝0.156 币。',
'6-61':'行权价越高，倒推出的波动率越低，这叫负偏斜。每个行权价对应的波动率不同，BS 模型就不能用同一个波动率算准所有报价。',
'6-62':'只知道平均波动率是 25%，无法判断价格谁高。还要看抽到的波动率落在哪段曲线上。如果这段曲线向上弯，先算价格再平均就比直接用 25% 算更高。向下弯时正好相反。',
'6-63':'到期付 0 至 10 币，今天存 9 币就够。股价为 40 时，支付额占股价的比例最高，达 10÷40＝1/4。买 1/4 股就够付，只花 6 币。价格范围是 0 至 6 币。',
'6-64':'买入一张看涨期权和一张看跌期权。鱼价高于 50 时，看涨期权付差价。鱼价低于 50 时，看跌期权付差价。两张合计正好是 |鱼价−50|。',
'6-65':'卖空股数等于 Delta。对 exp(−rT)N(d₂) 求导。固定 K，d₂ 对 S 求导得 1/(Sσ√T)。用 N′＝φ，得 exp(−rT)φ(d₂)/(Sσ√T) 股。',
'6-66':'到期股价高于 K＋ε 时，两档看涨期权都能行权。低档买一张、高档卖一张，净收两档行权价之差 2ε。要净收 1 币，就各买卖 1/(2ε) 张。',
'6-67':'用 B 计价，相当于看涨期权。两股同价，d₁＝0.4÷2＝0.2，d₂＝−0.2。由对称性，N(−0.2)≈0.4207。约值 50×(0.5793−0.4207)＝7.93 币。',
'6-68':'协方差为 0.2×0.15×0.25＝0.0075。第一队占 w，组合方差是 0.07w²−0.11w＋0.0625。令导数为零，得 w＝0.11÷0.14＝11/14。',
'6-69':'一个基点是 0.0001。修正久期为 4.5，价格约跌 4.5×0.0001＝0.045%。下跌金额约为 2000×0.045%＝0.90 币。',
'6-70':'买两张 8% 固定债，卖空一张浮息债，净年息是 16%−r。每张值 100 币，净值也是 100 币。浮息只锁半年，久期较短。合计约 2×0.943−0.481＝1.405 年。',
'6-71':'融资要付 r，仓储要付 u，持货能赚 y，所以净成本率为 r＋u−y。按连续复利算，持货到交割日的成本是 S exp((r＋u−y)T)。利率确定，远期和期货报价都等于这个成本。',
'6-72':'期货买方往往在利率高时收到钱，拿去存能多赚利息。需要补钱时利率往往低，借款也便宜。远期要等到期才结算，少了这份好处，所以期货报价更高。',
'6-73':'选 HJM。它直接模拟每个到期日对应的远期利率，把所有期限排在一起就是整条曲线。',
'6-74':'跌破 50 可以不买，所以支付至少是终价减 50。取平均再折现，至少值 60−0.9×50＝15 币。若终价始终等于平均值 60÷0.9，就恰好值 15 币。',
'6-75':'持有外币能赚 2% 利息，所以外币期权的 q 填 2%。定价公式里的平均增长率是本币利率减 q。利率固定时，期货报价的平均增长率为零，所以要解 4%−q＝0，填 4%。',
'6-76':'股价第一次碰到 30 时，卖掉 6÷30＝0.2 股刚好够付 6 币。今天买这些股票只花 12×0.2＝2.4 币。',
'6-77':'股票不影响 Gamma，要抵消它就得卖 6÷0.2＝30 张期权。此时 Delta 还剩 30−30×0.5＝15。再卖 15 股就能让两项都归零。',
'6-78':'阿橘卖了看涨期权，股价超过 50 就得按 50 卖股票。组合最多值 50，即 min(S,50)。阿白买了看跌期权，能按 50 卖股票。组合至少值 50，即 max(S,50)。',
'6-79':'买行权价 60 的看跌期权，股价跌破 60 就能收钱。再卖一张行权价 45 的看跌期权。股价跌破 45 后，买入那张多收多少，卖出那张就多赔多少。净收固定为 60−45＝15 币。',
'6-80':'S≥60 时，两端合计付 (S−40)＋(S−60)＝2(S−50)。卖出两张行权价 50 的期权，刚好抵消这笔钱。股价为 50 时只有最低档付 50−40＝10 币。',
'6-81':'第二次收盘价 70 超过 65，第一张作废，付零。三次均价是 (50＋70＋60)÷3＝60。第二张按均价结算，付 60−55＝5 币。',
'6-82':'买看涨、卖看跌，到期无论涨跌都相当于按 50 买一股。股票今天值 48 币，到期要付的钱今天值 46 币。所以看涨比看跌贵 48−46＝2 币。',
'6-83':'合约按方差结算，先把两个波动率分别平方。实现方差比约定方差高 0.25²−0.20²＝0.0225。净收 10000×0.0225＝225 币。',
'6-84':'两股平均增速相同，相减抵消。按伊藤公式，取 B 的倒数加方差，乘 A 减协方差。漂移为 0.2²−0.5×0.3×0.2＝1%。用 B 计价并换测度，A/B 是鞅，漂移 0%。',
'6-85':'钱全部投完，三个权重加起来就是 1，允许做空就可以有负权重。要赚到预期的 9%，需满足 4%w₁＋8%w₂＋12%w₃＝9%。再从符合条件的方案里，选组合方差 wᵀΣw 最小的。',
'6-86':'按损失从小到大排，第 95 天没亏，所以 VaR＝0 币。最差 5 天里还有两天没亏，也要算进去。平均损失 ES＝(80＋10＋10＋0＋0)÷5＝20 币。',
'6-87':'收益率升 1 个基点，债券价格下跌。买入的约亏 1000×5×0.0001＝0.50 币。卖空的约赚 1000×2×0.0001＝0.20 币。相抵后约亏 0.30 币。',
'6-88':'Vasicek 的参数固定，能画出的利率曲线形状有限。Hull–White 的漂移项里有 θ(t)。它能随时间调整，更容易贴合今天各期限的债券价格。',
'7-1':'把总次数记作 S＝1＋2＋4＋…＋n。翻倍后是 2S＝2＋4＋…＋2n。两行相减，中间项都抵消，得 S＝2n−1。箱子翻倍，耗时也大约翻倍，所以是 Θ(n)。',
'7-2':'按位异或，两位相同得 0，不同得 1。先算 x＝0101⊕1100＝1001，也就是 9。再用新 x 算 y＝1001⊕1100＝0101。两步后是 (9,5)。',
'7-3':'排好序后，相同货号都挨在一起。保留第一个 2，跳过第二个 2。后面也一样，每次遇到新货号才留下，得到 [2,4,9]。',
'7-4':'先记最高次项的系数 3。每步乘 2，再加下一个系数。依次算出 3×2−2＝4、4×2＋5＝13、13×2−4＝22。所以记录是 3 → 4 → 13 → 22。',
'7-5':'新成交比换掉的那笔多 19−9＝10 币。分摊到五笔，均价就涨 2 币，从 12 变成 14。',
'7-6':'鱼箱原来从贵到便宜排，每个新箱子都要插到最前面。插第 2 箱要右移 1 箱，插第 3 箱要右移 2 箱。直到插第 8 箱，共右移 1＋2＋…＋7＝28 次。',
'7-7':'每组从 1 箱变成 2、4、8、16 箱，共合并 4 层。每层都要写入 16 箱，总共 16×4＝64 次。',
'7-8':'先看第 3 至第 7 名中谁最先当基准。若选中第 4、5 或 6 名，第 3 和第 7 名就分开了。只有先选中第 3 或第 7 名，这两箱才会直接比较。所以概率为 2/5。',
'7-9':'每轮独立地从前 i 张里等概率选一张，包括第 i 张。要洗成指定顺序，末位有 1/5 的机会选对，倒数第二位有 1/4。每种顺序的概率都是 1÷(5×4×3×2)＝1/120。',
'7-10':'读到第 3 条时，它有 1/3 的机会入选。第 4 条到来时，第 3 条有 3/4 的机会留下。一直留到第 8 条的概率是 1/3×3/4×…×7/8＝1/8。',
'7-11':'16 箱两两配对，先比 8 次。每对中较轻的进轻组，较重的进重组。轻组找最轻，重组找最重，各要比 7 次。总共比 8＋7＋7＝22 次。',
'7-12':'第一盏亮灯在第 33 到 64 盏中，共 32 种可能。每次只有亮和暗两种结果，查 4 次最多区分 16 种。从第 48 盏开始，每次排除一半，查 5 次就够。',
'7-13':'最右列最小的数就是右上角的 63，下面只会更大。这整列都没有 50，可以往左继续查。',
'7-14':'每次都要重算前两项，所以耗时大致是前两项耗时之和。设每次变为上次的 r 倍，就有 r²≈r＋1。取正根得 r≈1.618，所以下一项约用 50×1.618≈81 秒。',
'7-15':'如果前一段总共亏钱，今天重新开始更划算。把每天当作结束日，最高收益依次是 −3、5、3、9、1、5、7 币。第 2 到第 4 天赚得最多，共 5−2＋6＝9 币。',
'7-16':'先排除 0。正整数恰好只有一个二进制位是 1 时，它才是 2 的幂。把 n 和 n−1 按位与，会消掉最右边的 1。结果为 0，说明原来只有这一个 1。',
'7-17':'二进制每左移 1 位，数值就翻倍。把 x 左移 3 位得到 8x，再减掉 x，正好是 7x。',
'7-18':'抛 3 次有 2³＝8 种等可能的结果。中奖率只能是 1/8 的整数倍，凑不出 5/16。抛 4 次有 16 种结果，选其中 5 种中奖就行。',
'7-19':'反反就重来，剩下三种结果机会相同，只有正正中奖，胜率为 1/3。设平均要抛 E 次。先抛 2 次，有 1/4 的机会重来。所以 E＝2＋E/4，解得 E＝8/3 次。',
'7-20':'9 盏灯只有 2⁹＝512 种亮灭组合，分不清 700 个航标。10 盏灯有 2¹⁰＝1024 种组合，够用。把航标号写成二进制，哪一位是 1，就接对应的灯。亮灯组合就是故障编号。',
'7-21':'到期只领鱼价超过 40 的部分，四次分别领 0、0、1、10 币。先取平均，再折算到今天，得 (1＋10)÷4×0.96＝2.64 币。',
'7-22':'把 U 当作曲线左侧的面积，查出对应的横坐标 Φ⁻¹(U)。这是标准正态样本，乘 √9＝3 就有了所需的标准差。再加 12 让均值变成 12，得 12＋3Φ⁻¹(U)。',
'7-23':'曲线 2x 最高为 2，所以水平线画在高度 2。抽到 0.7 时，曲线高 2×0.7＝1.4。在 0 到 2 之间随机挑一个高度，落在曲线下就接受。接受概率是 1.4÷2＝70%。',
'7-24':'标准误要降到原来的 0.2÷0.6＝1/3。它跟样本数的平方根成反比，航线数要乘 3²＝9。共需 4096×9＝36864 条。',
'7-25':'标准差都是 4，协方差为 −0.5×4×4＝−8。相加时，方差为 16＋16＋2×(−8)＝16。取平均要把和除以 2，所以方差除以 2²，得 16÷4＝4。',
'7-26':'每个数减 3，平均值就变成 0，间距不变。再除以 2，标准差从 2 变成 1。原来的 7 变成 (7−3)÷2＝2。',
'7-27':'参考期权的模拟误差是 9.5−10＝−0.5 币。减去负数相当于加回来，所以要给目标期权补上 0.8×0.5＝0.4 币。修正后为 13.4＋0.4＝13.8 币。',
'7-28':'风暴概率从 2% 提到 20%，平均出现次数变成 10 倍。要保持平均赔款不变，每次只记 100÷10＝10 币。这样 20%×10 和 2%×100 都是 2 币。',
'7-29':'现货涨 4，期权涨 2，Delta＝2÷4＝0.5。左右斜率是 0.8÷2＝0.4 和 1.2÷2＝0.6。斜率变化除以中点间距，Gamma＝(0.6−0.4)÷2＝0.1。',
'7-30':'内切圆半径是 1，面积是 π，正方形面积是 4。圆内标记占比约为 π/4，所以 π≈4×1566÷2000＝3.132。',
'7-31':'左边比中间低 12−8＝4 度。右边比中间低 12−4＝8 度。两边的温差各算四分之一，中间降了 (4＋8)×0.25＝3 度。中间的新温度是 12−3＝9 度。',
'7-32':'空间间距减半，平方就只剩四分之一。要保持比值不变，时间步长也要缩到原来的四分之一。',
'7-33':'前向欧拉用当前的温度，后向欧拉用下一刻的温度。把这两次的空间差分各取一半，就是 Crank–Nicolson 格式。因为下一刻的温度还不知道，通常要解方程。',
'7-34':'把耗时除以 n²，结果始终在 3 和 7 之间。上下只差固定倍数，所以耗时的增长阶为 Θ(n²)。',
'7-35':'目标排在第几张就查几张，最坏要查 n 张。每个位置的机会相同，平均次数就是 1 到 n 的平均值 (1＋n)/2。',
'7-36':'共合并 n−1 次，每次 1 步得 Θ(n)。每层 n 步，共 log₂n 层，得 Θ(n log n)。按平方算，各层步数从 n² 起逐层减半。总和不到 2n²，得 Θ(n²)。',
'7-37':'看中间船号只花固定时间。因为已经排好序，没找中也能排除一半，只需查另一边。所以 T(n)＝T(⌊n/2⌋)＋Θ(1)。约对半分 log₂n 次就剩一项，最坏耗时 Θ(log n)。',
'7-38':'例如原来 x＝2，y＝3。第一步把和存进 x，得到 5，第二步把 y 改成 5−3＝2。这时 y 是原来的 x，x 仍是两数之和。最后执行 x←x−y，得到 5−2＝3。',
'7-39':'n 次多项式有 n＋1 个系数，先存最高次项的系数。之后每读一个系数，就把旧结果乘 x 再加上它，一共乘 n 次。每步都能写回原位，所以只要一个寄存器。',
'7-40':'第 n 条开始就能报均价，共 m−n＋1 个。先加前 n 条，之后每次减去最早一条、加上最新一条，用新总和除以 n。只需扫一遍。',
'7-41':'前面一箱比后面一箱贵，插入时前一箱就要右移一格。随机排列时每对都有一半机会要移，平均移 n(n−1)/4 次。从贵到便宜排，全部 n(n−1)/2 对都要移。',
'7-42':'不管原来排得多整齐，每层都要处理全部 n 个数。共约 log₂n 层，所以平均和最坏都是 Θ(n log n)。',
'7-43':'排名相差 d 的一对，连两端有 d＋1 个数。先选中一端才会比较，概率是 2/(d＋1)。每个 d 有 n−d 对，求和得 Θ(n log n)。总选最小值要比 Θ(n²) 次。',
'7-44':'随机数几乎不会相同，按它们排序时每种顺序机会相等。逐轮等概率抽票，每种顺序也一样可能。归并排序耗时 Θ(n log n)，逐张交换只要 Θ(n)。',
'7-45':'先把第 1 箱同时当作最轻和最重的箱子。其余 16 箱分成 8 对，每对先比一次。较轻的挑战最轻纪录，较重的挑战最重纪录。每对共比 3 次，合计 8×3＝24 次。',
'7-46':'按 1、2、4、8… 翻倍查，直到碰到亮灯。第 1 盏亮就结束，否则在最后一暗一亮之间每次排除一半。翻倍和对半查都只需 O(log(k＋1)) 次。',
'7-47':'矩阵 [[1,1],[1,0]] 把 (a,b) 变成 (a＋b,a)。从 (1,0) 走 n 步，第二项是 Fₙ。快速幂每次把指数减半，奇数补乘一次，共 O(log n) 步。',
'7-48':'一段的收益等于结束时的累计收益减去开始前的累计收益。第 5 天累计赚 6 币，此前最低是第 2 天累计亏 3 币。选第 3 至 5 天，赚 6−(−3)＝9 币。',
'7-49':'逐位比较 U 和 p，第一次不同时，U 这位小就赢，大就输。U 在 0 到 1 之间均匀分布，胜率就是 p。每多比一位，未分胜负的概率减半，最终趋于 0。',
'7-50':'第一盏亮代表 1，往左每移一位就翻倍。第 1、4、7、9 盏亮，对应 2⁰、2³、2⁶、2⁸。把它们加起来，坏的是 1＋8＋64＋256＝329 号。',
'7-51':'对数收益的均值为 (r−σ²/2)T。标准差为 σ√T，所以随机波动是 σ√T Z。两项相加，取指数再乘现价。到期股价为 S₀ exp((r−σ²/2)T＋σ√T Z)。',
'7-52':'接受的 X 只覆盖正态曲线的右半边。正态曲线左右对称，所以正负号各用一半的概率来选。另抽一个独立的均匀数，小于 0.5 取 −X，否则取 X。',
'7-53':'各条路径独立，收益相加，方差也相加，得 100×25＝2500。取平均要除以 100，方差就除以 100²，得 0.25。标准误是平均收益的标准差，开平方得 0.5。',
'7-54':'把第一条路径上的每个随机数都换成相反数。标准正态分布左右对称，取反后分布不变。如果两条路径的收益常常一高一低，取平均就能减小波动。',
'7-55':'随机撒点，有的地方挤，有的地方空。Sobol 点排得更均匀，可能算得更准。但这些点的位置彼此有关，不能直接套用独立样本的标准误公式。',
'7-56':'到期时还剩 0 天，合同也写清了各个股价下要付多少钱。先把到期支付换到新坐标，填入 τ＝0 这一层，再一层层算回今天。',
'7-57':'后向欧拉法要用新温度 v 算散热。两端都是 0，各比中间低 v，温差加起来是 −2v。题给的比值是 1，所以 v−12＝1×(−2v)，解得 v＝4。',
'7-58':'只把空间格数翻倍，间距就减半，间距平方只剩四分之一。时间步长没变，比值就变成 0.3×4＝1.2。显式格式要求这个比值不超过 0.5，所以这次调整会出问题。',
'7-59':'任务数乘 4，规模平方除以 4，正好抵消。设 k＝log₂n，各层再乘 k、k−1、…、1。求和得 n²k(k＋1)/2。加上末层 n² 步，得 Θ(n²(log n)²)。',
'7-60':'第 i 条消息只有这一次入选机会，替换概率必须是 1/i。每条旧消息之前被保留的概率是 1/(i−1)。再乘上这次不被替换的概率 (i−1)/i，也得到 1/i。',
'7-61':'从右上角出发，最多左移 11 步、下移 7 步。算上起点，最多查 11＋7＋1＝19 格。按行填入 1 到 96，查找 85。先走到底再走到最左，刚好查满 19 格。',
'7-62':'每天都亏，累计收益每天都创新低。程序先更新最低值，就会用今天的累计收益减去它自己，结果是 0。这相当于一天也没选。必须选一天或更多，单选第二天亏得最少，答案是 −2。',
'7-63':'程序偷看明天，若得 0 就选今天的 6，否则选明天的 10。平均是 (6＋10)÷2＝8 币。等到明天平均得 (0＋10)÷2＝5 币。今天行权更划算，所以期权值 6 币。',
'7-64':'显式欧拉法用起点的斜率来估算这一步的变化。向右走 0.1，函数值约增加 0.1×0.399＝0.0399。加上原来的 0.5，得到 0.5399。',
'7-65':'要让 Mg 盖住 f，就找 f/g 的最大值。比值为 √(2/π) exp(−x²/2＋x)。指数为 1/2−(x−1)²/2，在 x＝1 时最大。M 最小为 √(2e/π)。',
'7-66':'支付差只有 0 和 1，均值为 2h，平方后均值不变。所以方差是 2h−(2h)²。支付差除以 2h，方差就要除以 (2h)²。化简得 1/(2h)−1。',
'7-67':'两端为零，中间温度为 v 时，两边温差之和是 −2v。旧温度 12 对应 −24。新旧温差取平均再乘 0.5，得 v−12＝0.5×(−24−2v)÷2。解得 v＝4。',
});

;
// Start with one concrete question before showing the method.
window.CatFirstExtra={
 "lab-2": "两只慢猫一起过桥，和分开过相比，光去程能省几分钟？",
 "lab-3": "先试宽 4、高 8。把宽调到 5，面积是变大还是变小？",
 "lab-4": "假设收了 10 箱鱼。按题里的比例，三种鱼平均各有几条？",
 "lab-5": "船在第 2 格，下一步只会去第 1 格或第 3 格。两边机会一样吗？",
 "lab-6": "一箱鱼涨时值 14 币，跌时值 6 币。券在这两种情况下差多少？",
 "lab-7": "先算头两天一共亏多少。从第 3 天才开摊，能少亏多少？",
 "trade-0": "平均每 10 箱有 5 条沙丁鱼、4 条红鲷鱼和 1 条黄金鱼。合计能卖多少？",
 "trade-1": "有 50 箱沙丁鱼，每箱有 10% 的机会亮灯。平均有几箱会亮？",
 "trade-2": "如果两箱里一条是沙丁鱼，一条是红鲷鱼，你会拿哪条？",
 "trade-3": "假如第二网捞到红鲷鱼，放回去就只剩一网。最后一网平均值几币？",
 "trade-4": "从第 6 格走到第 8 格，向上要比向下多走几拍？",
 "trade-5": "先试「上上下下」。最后回到了第 6 格，路上有没有碰过铃？",
 "trade-6": "画出第 0 格到第 5 格，标上两端的胜率。从头到尾一共几段？",
 "trade-7": "让 10 艘船从第 2 格各走一步。平均几艘上移，几艘下移？",
 "trade-8": "试着把现金加 1 币。涨、跌两列都多 1 币，差额变了吗？",
 "trade-9": "鱼价从 16 币降到 8 币，保底券却更值钱了。买入鱼能做到吗？",
 "trade-10": "一箱鱼在两种行情下相差 10 币。买一整箱，这个差额比奖金大还是小？",
 "trade-11": "先不动现金。涨到 16 币和跌到 8 币时，已有的券各付多少？",
 "trade-12": "每 10 箱平均有 6 条沙丁鱼、3 条红鲷鱼。三种鱼各能卖多少？",
 "trade-13": "100 箱里平均有 70 箱沙丁鱼和 10 箱黄金鱼。两种鱼各有几箱会亮灯？",
 "trade-14": "每箱有九成机会没黄金鱼。两箱都没有的概率是多少？",
 "trade-15": "最后一网不能放回。按今天的概率算，这一网平均能卖多少钱？",
 "trade-16": "六拍都向上会到第 12 格。把一拍换成向下，终点会低几格？",
 "trade-17": "按最后一拍算，停在第 8 格或更高的船都碰过铃。还漏了哪些船？",
 "trade-18": "从第 3 格到家还差几格？到海鸥那边又差几格？",
 "trade-19": "先看第 3 格。若 4 艘船上移、6 艘船下移，哪一边的胜率要变得更多才能抵消？",
 "trade-20": "券在两种行情下相差 6 币。若买一箱鱼，两列会差多少？",
 "trade-21": "借一箱鱼卖掉，明天再买回来还。价跌时，买回这箱鱼能少花几币？",
 "trade-22": "先把现金调到 0，试着买一箱鱼。两列的差额和目标的差额各是多少？",
 "trade-23": "跌到 6 币时，券会补几币？想让两边一样多，该在哪边多赚一点？"
};

/* Short readings for the six experiments and the two versions of each trading game. */
window.CatPlainExtra={
 'lab-2':'先让两只快猫（1、3）过桥，1 带灯回来。两只慢猫（8、12）一起过，只花 12 分钟。3 回来接 1，一起过桥。共 3＋1＋12＋3＋3＝22 分钟。',
 'lab-3':'周长是 24，所以长和宽加起来是 12。把 4×8 改成 5×7，面积就从 32 变成 35。长和宽越接近，面积越大，最大是 6×6＝36。',
 'lab-4':'平均每 10 箱有 5 条沙丁鱼、4 条红鲷鱼和 1 条黄金鱼。共能卖 5×2＋4×6＋1×16＝50 币。平均每箱值 50÷10＝5 币。',
 'lab-5':'上下机会各半，每格的胜率就是相邻两格的平均数。所以每往上一格，胜率都增加同样多。从必输到必赢要走 5 格，第 2 格的胜率是 2÷5＝40%。',
 'lab-6':'一箱鱼涨跌两种售价差 8 币，券只差 4 币，买半箱就够了。跌时半箱卖 3 币，刚好还清借的 3 币。涨时还完剩 7−3＝4 币。今天净花 10÷2−3＝2 币。',
 'lab-7':'头两天都亏，从第 3 天开摊。第 4 天虽亏 2 币，接着两天能赚 7 币，值得继续。最后两天合计亏 3 币，第 6 天收摊最好。共赚 5−2＋4＋3＝10 币。',
 'trade-0':'平均每 10 箱有 5 条沙丁鱼、4 条红鲷鱼和 1 条黄金鱼。合计能卖 5×2＋4×6＋16＝50 币。每箱出 50÷10＝5 币，长期刚好回本。',
 'trade-1':'按 100 箱算，平均有 50×10%＝5 箱沙丁鱼亮灯。红鲷鱼亮 40×20%＝8 箱，黄金鱼亮 10×90%＝9 箱。只看亮灯的 22 箱，黄金鱼占 9÷22≈41%。',
 'trade-2':'只要有黄金鱼就选它，概率是 1−(80%)²＝36%。两箱都是沙丁鱼才选它，占 25%。剩下 39% 选红鲷鱼。票值 2×25%＋6×39%＋16×36%＝8.6 币。',
 'trade-3':'最后一网平均值 5 币。第二网要是捞到沙丁鱼，就放回去再捞。这样平均能拿 5×50%＋6×40%＋16×10%＝6.5 币。第一网只有黄金鱼比 6.5 币贵，值得留。',
 'trade-4':'从 6 到 8，向上的步数要比向下多 2。共走四步，只能三上、一下。向下的那一步有 4 种位置。四步共 2⁴＝16 种走法，成功率是 4÷16＝25%。',
 'trade-5':'前两拍都向上就碰铃，后两拍随意，有 4 种走法。第四拍才碰铃的有「上下上上」和「下上上上」。四拍共 2⁴＝16 种走法，成功率是 6÷16＝37.5%。取整得 38%。',
 'trade-6':'第 0 格必输，第 5 格必赢。上下机会各半，所以每上移一格，胜率都增加 20 个百分点。从第 2 格出发，胜率是 2×20%＝40%。',
 'trade-7':'船有六成机会上移，四成机会下移。要让胜率平均不变，每格的增幅是前一格的 4/6。五段依次占 81、54、36、24、16 份。第 2 格占前两段，135/211≈64%。',
 'trade-8':'一箱鱼两种售价差 8 币，券只差 4 币，买 4÷8＝0.5 箱。明天卖半箱得 7 币或 3 币，还掉 3 币就剩 4 币或 0 币。今天净花 5−3＝2 币。',
 'trade-9':'鱼价越低券赔得越多，先借鱼卖掉，跌时就能赚。鱼价差 8 币，赔款差 4 币，卖空半箱。留 8 币买回，涨时用完，跌时剩 4 币。今天净花 8−0.5×12＝2 币。',
 'trade-10':'一箱鱼两种售价差 10 币，奖金差 3 币，买 3÷10＝0.3 箱。跌时卖 3 币，刚好还清借款。涨时还完剩 6−3＝3 币。今天净花 0.3×14−3＝1.2 币。',
 'trade-11':'涨时券多付 6 币，买回鱼也要多花 6 币才能抵消。先卖空 6÷(16−8)＝0.75 箱，留 9 币。涨时买回剩 9＋6−12＝3 币。跌时买回剩 9−6＝3 币。',
 'trade-12':'平均每 10 箱有 6 条沙丁鱼、3 条红鲷鱼和 1 条黄金鱼。合计能卖 6×2＋3×8＋18＝54 币。每箱出 54÷10＝5.4 币，长期刚好回本。',
 'trade-13':'按 100 箱算，平均有 70×10%＝7 箱沙丁鱼亮灯。红鲷鱼亮 20×20%＝4 箱，黄金鱼亮 10×70%＝7 箱。亮灯的 18 箱里，黄金鱼占 7÷18≈39%。',
 'trade-14':'只要有黄金鱼就选它，概率是 1−(90%)²＝19%。两箱都是沙丁鱼才选它，占 36%。剩下 45% 选红鲷鱼。票值 2×36%＋7×45%＋17×19%＝7.1 币。',
 'trade-15':'最后一网平均值 2×40%＋6×40%＋16×20%＝6.4 币。第二网只有黄金鱼比它贵，其他鱼都放回。平均能拿 16×20%＋6.4×80%＝8.32 币。第一网也只留黄金鱼。',
 'trade-16':'从 6 走到 8，六拍要四上两下。选两拍向下有 6×5 种选法，但先选哪拍都一样。去掉重复，剩 6×5÷2＝15 种。成功率是 15÷64≈23%。',
 'trade-17':'两拍向下，到第 8 格有 6×5÷2＝15 种。停得更高有 1＋6＝7 种。把这 7 条路首次碰铃后的方向反过来，就是响铃后退回的走法。概率是 (15＋7＋7)÷64≈45%。',
 'trade-18':'第 0 格必输，第 5 格必赢。上下机会各半，所以 5 段平分 100% 的胜率。从第 3 格出发，胜率是 3÷5＝60%。',
 'trade-19':'船有四成机会上移，六成机会下移。要让胜率平均不变，每格的增幅是前一格的 6/4。五段依次占 16、24、36、54、81 份。第 3 格占前三段，76/211≈36%。',
 'trade-20':'一箱鱼两种售价差 8 币，券差 6 币，买 6÷8＝0.75 箱。跌时卖 6 币，刚好还清借款。涨时还完剩 12−6＝6 币。今天净花 0.75×11−6＝2.25 币。',
 'trade-21':'鱼价跌 8 币，券多赔 6 币。先借 6÷8＝0.75 箱卖掉，跌时买回就能省 6 币。留 12 币买回，涨时用完，跌时剩 6 币。今天净花 12−7.5＝4.5 币。',
 'trade-22':'一箱鱼两种售价差 10 币，奖金差 7 币，买 0.7 箱。跌时卖 10.5 币，刚好还清借款。涨时还完剩 17.5−10.5＝7 币。今天净花 12.6−10.5＝2.1 币。',
 'trade-23':'涨时券少付 3 币，买 3÷(18−6)＝0.25 箱鱼来补。涨时鱼值 4.5 币。跌时鱼和券共值 1.5＋3＝4.5 币。再放 0.5 币现金，两边都能拿到 5 币。'
};

;
// One first move per question. Keep the original hint available as the next step.
window.CatFirstHints={
 "1-1": "把三类题各写一行，给已经练熟的那行打个勾。剩下两轮，每轮能再勾掉几行？",
 "1-2": "假如你漏讲了一步，同伴还能只听你的讲解就把题算出来吗？",
 "1-3": "假设每步都走一格。第二步要是总和第一步同向，还可能走回来吗？",
 "1-4": "按先后顺序写，抛两次硬币一共有哪几种结果？",
 "1-5": "假设两艘船总是同时到港。得知一艘准时，另一艘准时的机会还是一半吗？",
 "2-1": "先列张小表。船上有 5、4、3、2 只猫时，各要几票才算通过？",
 "2-2": "先把队伍缩成两只猫。排头抢了，排在后面的那只还敢抢吗？",
 "2-3": "8 分钟和 12 分钟的猫分开走，要花多久？一起走呢？",
 "2-4": "乙如果只听到「1 日」，能猜出月份吗？换成「5 日」呢？",
 "2-5": "假设翻出一蓝一白。剩下的蓝票和白票，张数之差跟原来比变了多少？",
 "2-6": "香有的地方烧得快，有的地方烧得慢。从两头一起点，要多久才能烧完一整根？",
 "2-7": "称一次能分出左重、右重、平衡。连称两次，最多有几种不同的记录？",
 "2-8": "试着把 10 拆成两个质数。一路乘到 137，哪个质数更难凑齐？",
 "2-9": "先看 B3。光是 B 组前两名和 A1，就有几艘排在它前面？",
 "2-10": "假设星盘已经稳定在 3/2。再按一次，x 的指数是多少，算出来的结果又是多少？",
 "2-11": "像棋盘那样涂黑白两色，让共用一个面的格子颜色不同。一根木条能盖住两个同色的格子吗？",
 "2-12": "先摆出 11 和 22。两枚骰子上分别得写哪些数字？",
 "2-13": "假如左边通往港口，说谎的海鸥会指哪边？诚实的海鸥会怎样转述？",
 "2-14": "甲的锁只能由甲打开。箱子送到乙那儿后，要去哪一岸才能卸下这把锁？",
 "2-15": "试摸一红一白，再按规则补一枚。袋里红螺的数目变了吗？",
 "2-16": "没亮过的灯和刚关掉的灯都不亮。哪盏摸着还热？",
 "2-17": "假如阿橘传给右邻的数从 0 改成 5，这两只猫报的数各会怎样变？",
 "2-18": "假设摸出的 9 枚里有 4 枚鱼面朝上。大堆还剩几枚鱼面，小堆翻过来后又有几枚？",
 "2-19": "如果写着「混装」的筐里真的有虾也有蟹，那张标签还算贴错了吗？",
 "2-20": "一只猫已经开过一次灯，下回再碰到灯灭，它还会帮阿橘多记一次吗？",
 "2-21": "先把最小的牌和最大的牌配成一对。照这样一直配下去，每对的和相同吗？",
 "2-22": "先算一块也没丢时，12 块牌的号码加起来是多少。再减掉 65，能知道什么？",
 "2-23": "先不看秤，数数一共拿了多少枚。假如都重 6 克，秤该显示多少？",
 "2-24": "假设第一次就试碎了一个浮标，只剩一个能用。刚才跳过的档位还能跳着测吗？",
 "2-25": "先给每种颜色各拿两面。再伸手拿一面，还能避开第三面同色旗吗？",
 "2-26": "先把没碰过杯的猫单独画在一旁。剩下的猫里，每只最多能和几只碰杯？",
 "2-27": "把另外五只猫按认不认识甲分成两组。能让每组都不超过两只吗？",
 "2-28": "沿两条中线把浮台切成四块。五个点能各占一块、谁都不挤吗？",
 "2-29": "先按每枚 10 克算总重。光看取了 27 枚的那袋，能让总重多几克或少几克？",
 "2-30": "队尾能看到前面所有的灯。能用「红」和「蓝」告诉下一位，红灯数是单数还是双数吗？",
 "2-31": "把看得清的 4、7、2 加起来。再添一个数字，能凑到哪个 9 的倍数？",
 "2-32": "先让一红一绿相遇，算算红的比绿的少几只。再让一红一蓝相遇，差距怎样变？",
 "2-33": "挑两枚金币盯着看。它们一旦分到不同堆，以后还能再被拆开一次吗？",
 "2-34": "第一下掰成两块，第二下只能拿起其中一块掰。桌上现在有几块？",
 "2-35": "从 1 岛开始列张油量表，暂时允许欠油。跑完哪一段时欠油最多？",
 "2-36": "对角线的平方是 2。若对角线等于 a/b，那 a 的平方是奇数还是偶数？",
 "2-37": "假设五顶帽子的数字加起来是 12。哪只猫的编号刚好是总和除以 5 的余数？",
 "2-38": "假设只剩丁和戊，丁想把钱全留给自己。只投自己这一票够不够？",
 "2-39": "假设 C 偏重，第一次左边重就说得通。第二次 C 换到右边，左边还会更重吗？",
 "2-40": "五艘船跑一场，第几名开始肯定进不了总榜前三？分成五组各跑一场，还有谁可能最快？",
 "2-41": "试着先把一金一银的组合都拿走。剩下的金票比银票多、少，还是一样多？",
 "2-42": "沿一条直线给六个格子涂色，每两格换一次颜色。圈出连续四格，数数两种颜色各占几格。",
 "2-43": "先只看甲和丙，进仓时它们都开着。假如各自管灯，灯泡会一样热吗？",
 "2-44": "阿橘传给右邻一个 7，自己报数时加上 7。右邻要怎么做才能把它抵消？",
 "2-45": "先把 5、6、7、8 加起来。钟面上和这四个数正对着的四个数，加起来也一样吗？",
 "2-46": "把每只猫的握手次数从小到大写一排。第一位能是 0 吗，最后一位能超过 25 吗？",
 "2-47": "把甲板画成 25 个小方格。若每格最多放 2 个标记，第 51 个还能放在哪儿？",
 "2-48": "五箱各有三种重量。秤要能分清所有情况，至少得显示多少种不同的读数？",
 "2-49": "假如用 0、1、2 代表三种帽色，把看到的数全加起来。除以几能恰好有三种余数？",
 "2-50": "在油量账本上找到最低的那一笔。如果把那里当作新的零点，后面的余额还会低于零吗？",
 "2-51": "把红红、红白、白白三种摸法列出来。哪一种会让袋里的红螺变少？",
 "2-52": "如果从写着「蟹」的筐里摸到一只虾，能确定整筐都是虾吗？",
 "2-53": "10 比 11 少 1，100 比 99 多 1。试着把个位、十位、百位交替相加、相减。",
 "2-54": "先试 n＝2 和 n＝3。多出第 3 层时，公式算出的总数应该增加多少？",
 "2-55": "11 只猫至少要几票才能通过？扣掉船长自己的一票，还得说服几只猫？",
 "2-56": "试着从两头烧完一根引线。用掉多久，离鸣笛还差几分钟？",
 "2-57": "一次称量只有三种结果。第一次称完后，剩下三次最多能分清多少种情况？",
 "2-58": "把阿橘加的数暂时定成 6。最后传回来的总数比六只猫的工资总和多多少？",
 "2-59": "假如拿出的一小堆里恰好有 5 枚正面，另一堆还剩几枚正面？小堆翻面前该有几枚反面？",
 "2-60": "同一只猫去了两次，碰巧两次都看到灯灭。如果它每回都开灯，阿橘会多算谁？",
 "2-61": "缺 2 和 5，或缺 3 和 4，剩下的号码总和、最小值、最大值都一样。再记什么能分清这两种情况？",
 "2-62": "前两袋分别取 1 枚和 2 枚，先按每枚 8 克算。总共多 1 克，有几种解释？",
 "2-63": "领航员能看见阿橘。先把另外四个已知数字加起来，再试着填上阿橘的灯色。",
 "2-64": "先只拆一次，能得几分？再把 a 枚那堆和 b 枚那堆各自还能得的分加回来。",
 "2-65": "把四顶帽子的颜色码相加，除以 4 只有四种余数。如果每只猫各猜一种余数，怎么倒推自己的帽色？",
 "3-1": "x 既是底数又是指数。先试试 ln(2³)＝3 ln 2，再把 2 和 3 都换成 x。",
 "3-2": "取自然对数不改变大小顺序。这样两座塔就能改比 π ln 3 和 3 ln π 了。",
 "3-3": "把功率再调高一点，距离是变远还是变近？找出距离从增加转为减少的位置。",
 "3-4": "把 x＝0 代进去，分子和分母各是多少？直接相除行得通吗？",
 "3-5": "把水道切成小段，累加每段光能。x 和 exp(x) 哪个求导后会变成 1？",
 "3-6": "先只看分母 1＋x²。对它求导，看看结果和分子有什么关系。",
 "3-7": "先在 x＝0 处切一刀，正方形的面积是多少？换到任意位置 x 呢？",
 "3-8": "车速从每小时 6 千米降到 3 千米。两小时里，雪的厚度变成了原来的几倍？",
 "3-9": "只保留正数，相当于只看钟形曲线的右半边。先算留下的记录占全部的几成。",
 "3-10": "先让一个方向动，另一个方向不动。分别算出两个方向每秒造成的变化，再合起来。",
 "3-11": "在 y＝1 处横切一条细带，左右两端的 x 各是多少？把 1 换成任意高度 y 呢？",
 "3-12": "离中心一样远的地方一样亮。把整片星云切成一圈圈窄环，每一圈的亮度怎么算？",
 "3-13": "试着对 ln(1＋x) 求三次导。每求完一次，就把 x＝0 时的值记下来。",
 "3-14": "把 6 写成 3!，再看看正弦展开式。排在三次项后面的第一个非零项是几次项？",
 "3-15": "把 3 代入 x²−7，离 0 还差多少？再算这条曲线在 3 处的斜率。",
 "3-16": "把 x 换成 12−y，就只剩一个未知数了。试着把损失写成一个平方加上常数。",
 "3-17": "从 24 度降到 6 度，温差要连续减半几次？想想每次减半用的时间是否一样。",
 "3-18": "先把 t＝0 代进每个选项，看哪个水箱一开始就是空的。再检查水量变化是否符合方程。",
 "3-19": "先看起点是不是 0，初速是不是 1。再把符合条件的选项代回原方程检查。",
 "3-20": "挑一个选项求两次导，再加上这个选项本身。能不能刚好得到 cos t？",
 "3-21": "把风拆成沿航道和垂直航道的两部分。减去沿航道的风后，剩下的风和航道成几度？",
 "3-22": "先只看第三列开头的 2 和 3。前两列各要乘几再相加，才能凑出这两个数？",
 "3-23": "斜率取 a 时，三个预测值是 a、2a、3a。把它们和实测值的差分别平方，再加起来。",
 "3-24": "把第二列看成一支箭。去掉它沿第一列方向的那一段，还剩多长？",
 "3-25": "从原点分别往右、往上走 1 格。把这两个终点换到新图上，坐标各是多少？",
 "3-26": "把 1 和 −1 分别代进 x 和 y。算完一次后，两个数各变成原来的几倍？",
 "3-27": "把每台的读数都调到方差为 1，再相加。就算波动会互相抵消，总和的方差能小于 0 吗？",
 "3-28": "先展开 (2x＋ky)²。要让中间那项刚好是 2bxy，k 该取多少？",
 "3-29": "盯住左下角的 6。要把它消成 0，得减去几个左上角的 2？",
 "3-30": "把 L 的两行写成 (a,0) 和 (b,c)。先算 LLᵀ 的第一行，看看能确定哪两个数。",
 "3-31": "底数和指数都是 ln x。不妨都写成 u，看看 f 变成了什么。",
 "3-32": "试着对分子、分母各求一次导。要是两边还都趋于无穷，就再来一次。",
 "3-33": "x³ 越来越小，ln(2x) 却往负无穷走。试着把 x³ 挪到分母，指数该怎么改？",
 "3-34": "给 ln x 找个搭档 1，把它写成 1×ln x。对 ln x 求导会变成什么？",
 "3-35": "把 sec θ 和 tan θ 分别求导再相加。能把 sec θ 提到括号外面吗？",
 "3-36": "把两根管子在同一高度横切。一个限制宽，另一个限制长，重叠的截面是什么形状？",
 "3-37": "每分钟清走的雪一样多。如果雪厚了一倍，车每分钟走的路程会变成原来的几分之几？",
 "3-38": "把总亮度乘以它自己，第二份用 y 表示。两份亮度相乘，指数里能凑出 x²＋y² 吗？",
 "3-39": "在复平面上标出 i。它离原点多远，从正实轴转过去要转多少弧度？",
 "3-40": "先试 n＝2。把 (1＋x)² 展开，减掉 1＋2x，剩下的那项会小于 0 吗？",
 "3-41": "4 的平方比 17 小 1。曲线在 4 处的斜率是 8，沿切线要往右走多远才能补上这 1？",
 "3-42": "先算 2²−5 和 3²−5。连起这两个点的直线，和曲线在 2 处的切线，斜率一样吗？",
 "3-43": "从原点把绳子拉到平面上。垂直拉和斜着拉，哪种更短？",
 "3-44": "把 4ty 移到右边。接着两边同除以什么，能让右边只剩下 −4t？",
 "3-45": "试着算 1＋y′。通分后，分子里的 y 还在吗？",
 "3-46": "先对 xy 求导。得到的两项和方程左边相比，差了一个什么因子？",
 "3-47": "先试 y＝exp(rt)。每求一次导就多乘一个 r，代回去后能约掉哪一项？",
 "3-48": "如果桅杆停在某个固定位置不动，y′ 和 y″ 就都是 0。这时原方程还剩哪两项？",
 "3-49": "右边的 10t 是一条直线。试着让 y 也是一条直线，再算 y′ 和 y″。",
 "3-50": "从 Y 和 Z 中各减去 0.6X。剩下的两部分各有多大方差，能完全同向或反向吗？",
 "3-51": "先写出 Rβ＝Qᵀy。第二行只有一个未知数，从这一行开始算。",
 "3-52": "固定 X 后，误差的平均值该是多少？再看各项误差的方差和它们之间的关系。",
 "3-53": "第一行的第三个数是 0，可以跳过。先遮住第一行、第一列，剩下的四个数是多少？",
 "3-54": "先用矩阵乘 (1,1)ᵀ，也就是把每一行的两个数相加。新向量是原来的几倍？",
 "3-55": "把未知的相关系数记作 ρ。先写出三行三列的相关矩阵，主对角线全填 1。",
 "3-56": "把 Y 写成 aU＋bV。哪一项和 X 一起变，另一项要补多少方差？",
 "3-57": "Z 的每个分量平均都是 0。先把各选项取平均，哪一项连 μ 也乘上了矩阵？",
 "3-58": "先看 D 里的一个数。要把方差从 1 变成 9，原来的随机数应该乘 9 还是乘 3？",
 "3-59": "先算小船在第 2 秒末离岸多远。再把 2 换成 2＋h，两次距离差多少？",
 "3-60": "先只看分子里的 (x²＋1)³。把 x²＋1 记成 u，对 u³ 求导会得到什么？",
 "3-61": "想象山顶和碗底，哪一个向上弯？二阶导数大于 0 就表示向上弯。",
 "3-62": "先假设 y 是固定的数。对 x 求导时，x²y 和 xy³ 各会变成什么？",
 "3-63": "写到 x² 就停了。第一项没写出来的，应该含 x 的几次方？",
 "3-64": "把两个括号展开，先别合并同类项。哪两项能合成 (k＋1)x？",
 "3-65": "从 x＝0 开始，先算 f(0) 和 f′(0)。用 0 减去它们的比值，会跳到哪里？",
 "3-66": "假设二分法一开始的区间长 8，走两步后还剩多长？每步缩小的比例变了吗？",
 "3-67": "先找两个形如 exp(rt) 的解。用初始位移和初始速度各列一个式子。",
 "3-68": "先试只有一行一列的矩阵。6＝1×6＝(−1)×(−6)，哪个符号还没定下来？",
 "3-69": "想让预测值多出一份 z。除了直接用 z，还能把哪两列加起来？",
 "3-70": "把 A 的行和列互换，行列式变不变？再想想 A 乘自己的逆矩阵后，行列式是多少？",
 "3-71": "找两支不平行的箭头，看它们乘上矩阵后能不能都只变成原来的两倍。",
 "3-72": "先试试两个方向 (1,1) 和 (1,−1)。乘上矩阵后，哪个被放大得更多？",
 "3-73": "协方差矩阵的对角线上写的是各自的方差。程序检查了两处方差吗？",
 "3-74": "把 Ux 暂时看成一个新的向量 y。先用 L 解出 y，再回头找 x。",
 "3-75": "把 L 的第一行写成 (a,0)，U 的第一列写成 (b,0)ᵀ。两者相乘，哪一项会留下？",
 "3-76": "先看最终结果 X 的外形。它有 4 行、2 列，最左和最右的矩阵分别要保留哪个尺寸？",
 "3-77": "刚好取到平均位置时，离中心的距离是 0。再看两个方向各自的标准差是多少。",
 "4-1": "先数遇雾的船，再数要检修的船。既遇雾又要检修的船，会被你数几次？",
 "4-2": "假如两只猫挂的红旗一样多，谁的蓝旗会多一面？",
 "4-3": "阿橘抽到 3 号后，牌堆还剩几张牌？其中还有几张 3 号？",
 "4-4": "假如第一只猫坐了 5 号，轮到 5 号猫时，它坐哪儿能让后面都按号坐？",
 "4-5": "从一个浮标开始，顺时针围半圈。另一个浮标落在网里的机会有多大？",
 "4-6": "同一花纹的 3 枚徽章里拿走 2 枚，等于挑 1 枚留下。这样有几种选法？",
 "4-7": "假如 3 枚星星纹的徽章都拿走了，另外一对有几种花纹可选？",
 "4-8": "假如已经拿齐了 4 张星星牌，第 5 张有几种选法？",
 "4-9": "先试试只爬 4 级。最后跳 1 级和跳 3 级，分别要从哪一级起跳？",
 "4-10": "假如只有阿橘和小白不会补网，让哪两只猫搭班就补不了网？",
 "4-11": "要让两艘最强的船都当上赛区冠军，能让它们在同一区吗？",
 "4-12": "给箱子和店铺都编上号。假如 1 号箱送对了，剩下 3 箱有几种送法？",
 "4-13": "第一张票是红色，第二张有几种颜色能避开红色？第三张要避开两种颜色呢？",
 "4-14": "试着把 (1＋√2)² 和 (1−√2)² 展开相加，还剩根号吗？",
 "4-15": "先只看个位。0 到 9 中，哪个数连乘三次，最后一位会是 1？",
 "4-16": "第一箱金、第二箱银，和第一箱银、第二箱金，都能让灯亮吗？",
 "4-17": "想想一艘船能开出两枚金章吗？能一枚金章都没开到就停吗？",
 "4-18": "先只看普通签筒。抽一次出金签的机会是一半，连抽三次都是金签呢？",
 "4-19": "试着把红光的概率定为七成，连看两次。四种颜色顺序里，哪两种出现的机会相同？",
 "4-20": "先按从近到远写下「一、二」。第三次可以插进哪几个位置？",
 "4-21": "站第 3 位想免单，前两只得抽到不同图案。轮到你时，有几种图案能让你免单？",
 "4-22": "假如三次报的价格是 1、3、5 币，把它们打乱，有几种顺序会一直涨？",
 "4-23": "假如你一开始挑的是空箱，船长再打开两个空箱，珍珠还能藏在哪儿？",
 "4-24": "如果生下两条小鱼，只要一条的后代一直活下去，鱼群还会消失吗？",
 "4-25": "想想哪两种情况会失败。摸到红贝时，蓝贝或白贝可能已经被摸光了。",
 "4-26": "试试「蓝、红、红、蓝」，第几下按出第一个红灯？再按几下才分出胜负？",
 "4-27": "第一局，芥末排在第几口才轮到阿橘？第二局，第一口吃完普通寿司，盘里会有几份？",
 "4-28": "先划掉已经确认是普通寿司的那一格。剩下几格可以放那两份芥末寿司？",
 "4-29": "画个圈，把两格芥末涂黑。从哪些白格顺时针走一步会踩到黑格？",
 "4-30": "给每艘船画 3 个空格。第一艘船的金灯可以放在哪几个格子里？",
 "4-31": "从空仓到满仓，一共相差 8 箱。每多一箱，先满仓的机会会增加同样多吗？",
 "4-32": "还会飞来几只海鸥？要让两边最后各有 3 只，还要有几只飞到东船？",
 "4-33": "先算一算，整整 15 分钟都没听到汽笛的概率是多少？",
 "4-34": "先假设只有前两条鱼长银鳞。后面三条都不长银鳞的概率是多少？",
 "4-35": "假如阿橘在 12 点 05 分到，小白最迟几点到还能碰上它？",
 "4-36": "假设绳子长 10 米，剪出的一段长 6 米。剩下两段接起来，比这段长还是短？",
 "4-37": "前 20 分钟没船来，会让下一分钟来船的机会变大吗？想想这两段时间的船数是否独立。",
 "4-38": "先把误差写成 X＝2Z，Z 的标准差是 1。算四次方时，前面的 2 也要算几次方？",
 "4-39": "东港多赚时西港往往少赚，两边的波动会互相抵消一部分吗？",
 "4-40": "先拿起一个绳头。剩下 5 个绳头里，有几个和它一系就能围成一圈？",
 "4-41": "先把减去 hY 后的方差写出来。h² 前面是冰铺的方差，h 前面要用到哪一个数？",
 "4-42": "先算第一箱平均有几枚鱼币。拿到哪一种结果，还能再玩一局？",
 "4-43": "把 3 张金卡排成一行，普通卡能插在几处？别漏掉最前面和最后面。",
 "4-44": "假如第三杯有半升水，前两杯加起来最多能有多少升？",
 "4-45": "第一枚肯定是新的。已经有两款时，下一枚正好是缺的那款，机会有多大？",
 "4-46": "如果有一款是橘猫，开一箱没拿到橘猫的概率是多少？连开三箱呢？",
 "4-47": "两家店的记录相乘，什么情况下才会得到 1？这个乘积的平均数代表什么？",
 "4-48": "把 3 个报价标在 0 到 20 的数轴上，一共分成几段？最高价和最低价之间占几段？",
 "4-49": "假如最早的渡口在第 20 分钟开门，另外两个还可能在哪段时间开门？",
 "4-50": "遮住两只小蟹的花纹。相遇时它们掉头走，和彼此穿过继续走，你还分得清吗？",
 "4-51": "先写下乙闸能放行的 4 个号码。甲闸会拦住其中哪些？",
 "4-52": "先把网的一端固定在第一个浮标上，往顺时针方向围。第二个浮标落在网里的概率是多少？",
 "4-53": "假如星星牌和月亮牌各拿两张，最后一张还能选几种花纹？",
 "4-54": "先试试走到第 3 格。最后一步走 1 格或 2 格，分别要从哪一格出发？",
 "4-55": "假如有 4 只猫都不会缝帆，正好让它们一起值班，会出什么问题？",
 "4-56": "假如有 8 艘船，第一轮头号船能碰上几个不同的对手？它要避开哪一艘？",
 "4-57": "第一张票是 7 号，第二张有几个号码不会撞号？若前两张不同，第三张呢？",
 "4-58": "假如硬币选中了左箱，换掉右箱里的鱼，会影响验箱员看到的结果吗？",
 "4-59": "先试 n＝5。前五次里第一投最近，第六投得排第几才会比它更近？",
 "4-60": "假设这一拍留下两道回声。最后要彻底安静，只消失其中一支够吗？",
 "4-61": "先把白贝放一边，只看红贝和蓝贝。摸完红贝后还有蓝贝，最后一枚必须是什么颜色？",
 "4-62": "假如前两口都安全，两种玩法各剩几份寿司？接下来又轮到谁？",
 "4-63": "先把普通格涂白。两份芥末挨着放和隔开放，前进一步会碰到芥末的白格一样多吗？",
 "4-64": "如果现在有 2 箱，下一轮只会变成 3 箱或 1 箱。用这两种情况下的胜率怎么算现在的胜率？",
 "4-65": "算一算接下来两只海鸥先落东船、再落西船的概率。换成先西后东，结果一样吗？",
 "4-66": "到码头前的 5 分钟和到码头后的 5 分钟，没船来的概率一样吗？",
 "4-67": "先比较读数为 2 和 −2 时的四个结果。哪些项一正一负能抵消，哪些会相加？",
 "4-68": "先算出鱼和冰的盈亏一起变动的程度。把 1/3 乘上两者的标准差，得到哪个量？",
 "4-69": "假如最后一桶倒进了 t 升水，前面的桶合起来最多能倒多少才不会溢出？",
 "4-70": "给一个鱼篓画颗星，一条鱼有几种选择能避开它？六条鱼都要避开呢？",
 "4-71": "在十格日历上标出鱼铺断货的五天。再给冰铺挑两天，试试让两家尽量重叠或错开。",
 "4-72": "想象有 100 天，冰铺断货 20 天，鱼铺断货 50 天。两家同时断货的天数最少和最多各是多少？",
 "4-73": "假如只有两艘船，第一艘在第 10 分钟到。第二艘最晚几分钟到，才算半小时内到齐？",
 "4-74": "一盏灯过了半小时还没亮的概率是多少？两盏都没亮呢？",
 "4-75": "在 0 到 0.8 米的水尺上涂出至少 0.2 米的那段。这段占整把水尺的几分之几？",
 "4-76": "先不管哪个瓶子靠左。把两个位置从小到大排序后再相乘，结果会变吗？",
 "4-77": "把最小号和最大号配一对，再把第二小和第二大的配一对。每对的平均数相同吗？",
 "4-78": "把 1 小时分成三段，每段 20 分钟。平均每小时有 6 单，每段预计有几单？",
 "4-79": "先记下每一竿是「中」还是「空」。哪些记录符合第三竿才第一次钓到鱼？",
 "4-80": "假如前四次已经亮了三盏灯，第五次还能点亮第三盏吗？如果只亮了一盏呢？",
 "4-81": "从 2 米到 8 米，每隔 1 米画条线。一共分成几段？",
 "4-82": "先看这个数离平均值有多远，再把距离换算成几个标准差。",
 "4-83": "从现在等到第一艘，再从第一艘等到第二艘。像这样一直等到第四艘，共等了几段？",
 "4-84": "先算平均损耗。Beta(2,3) 里，第一个数占两个数之和的几分之几？",
 "4-85": "没抽之前，抽到蓝旗有多大机会？如果已知抽到的是红旗，机会会变吗？",
 "4-86": "假如去程坐了 1 号船、走了 2 号栈道，回来各有几种选择？",
 "4-87": "画 6 个空格。写好 3 个「红」后，还剩几个位置可以放「蓝」？",
 "4-88": "假如只有前三下是蓝光。每下都能选两种蓝光中的一种，这三下共有几种排法？",
 "4-89": "先想最简单的两种情况。已经空仓和已经满仓时，各自的成功率是多少？",
 "4-90": "少于 2 箱和最多 2 箱，差的是哪一种情况？再想想，长度能不能用同样的办法数。",
 "4-91": "试试两箱鱼，分别重 0.2 和 0.8 千克。先平方再平均，和先平均再平方，结果一样吗？",
 "4-92": "分别看两笔账里的 X 和 Y。X 在两笔账里都加钱，Y 在两笔账里也都加钱吗？",
 "4-93": "先算平均每天收几箱。再想想，除了晴天的箱数会变，天气本身会不会也让箱数变动？",
 "4-94": "试试 z＝0.6，y＝0.2。两池的水位都得落在哪个范围里？",
 "4-95": "如果两只瓶子都落在 u 和 v 之间，靠右的符合要求，靠左的呢？",
 "4-96": "假如有三只小蟹，位置是 0.1、0.3、0.6。翻转以后，哪一只跑到了最左边？",
 "5-1": "试着画一条路，今天晴、明天晴、后天雾。还有哪条路也能让后天起雾？",
 "5-2": "如果船从甲港直接去了丙港，它还有机会再回到甲港吗？",
 "5-3": "站在第 1 格，往下走就输了。往上走到第 2 格，是已经赢了，还是要接着走？",
 "5-4": "前三箱依次开出银鱼、铜鱼、银鱼。小白能把这两条银鱼算作连续开出的吗？",
 "5-5": "想等到红、蓝、红，却先等来了红、红。刚亮的第二盏红灯还能当作开头吗？",
 "5-6": "想等到「红蓝蓝」，却看到了「红蓝红」。最后这盏红灯能接着用吗？",
 "5-7": "试着写下「红蓝蓝蓝」。在阿橘等到第三次蓝光之前，小白等到了什么？",
 "5-8": "试试「红蓝红红蓝」。要是看到这串灯光，你和船长谁会先喊停？",
 "5-9": "假如第一轮把红色涂成蓝色，剩下两蓝一黄。第二轮先抽哪种颜色才有机会立刻结束？",
 "5-10": "下一秒，潮位变成 Sₙ＋1 或 Sₙ−1，时间也变成 n＋1。把两种结果取平均，能回到原来的值吗？",
 "5-11": "从第 3 格出发，先走一步，接下来可能站在哪两格？这一步本身算不算在总步数里？",
 "5-12": "第一网捕到几条鱼就能收工？一网就收工的机会有多大？",
 "5-13": "手里每多一张 1 币纸钞，就多一次找零机会。有人拿 2 币来买票时，这个数怎么变？",
 "5-14": "如果已经连亮了三次绿灯，下一闪是红灯，还能保留几次连绿的记录？",
 "5-15": "已经看到红、蓝、红，下一盏如果又是红灯，最后一盏还能当作新一轮的开头吗？",
 "5-16": "先试走东港。带上 6 币，付完从渔村到东港的钱，还够去灯塔吗？",
 "5-17": "先假设只剩最后一次报价。把 1、2、3、4 币取平均，能卖多少？",
 "5-18": "假如两队打成 1 比 1，最后一局输掉就要归零，赢了要有 16 币。此时手里该有多少币？",
 "5-19": "手里有 2 币时再玩一轮，三种结果平均能带走多少？和现在离场比，哪个更划算？",
 "5-20": "先假设已经有 2 币。下一轮赚 1 币、赚 2 币、被抢光，分别能带走多少钱？",
 "5-21": "从只剩一张卡想起。知道它一定是红卡或一定是黑卡时，你还翻不翻？",
 "5-22": "第 2 小时的读数已经确定。到第 5 小时还有几小时的潮位变化没看到？",
 "5-23": "假如第一台读到 2 或 −2，第二台分别会显示什么？",
 "5-24": "假如前 3 分钟涨了 2 米，后 3 分钟只跌 1 米，能回到零以下吗？",
 "5-25": "报警时，潮位可能是 3 或 −3。把两种读数都平方，会得到同一个数吗？",
 "5-26": "想一条先碰到 2，最后落在 1 的路线。把碰到 2 之后的涨跌反过来，终点在哪儿？",
 "5-27": "假如到时间 t 时潮位是 1，它之前有没有可能碰过 2？把这样的路线也算进去。",
 "5-28": "停下时潮位只有 ＋4 和 −2。若两种灯亮的机会各一半，平均潮位还是起点 0 吗？",
 "5-29": "把 ＋1 和 −1 分别代入 exp(−X)，结果各是多少？再算算起点的值。",
 "5-30": "先假设另一边还有一道终点线，碰到它就停。算出先到 −3 的概率，再把那条线越移越远。",
 "5-31": "时刻 2 的读数是 2B(2)。把 B(2) 乘以 2，方差要乘几？",
 "5-32": "先把 B(t) 当成普通变量 x。对 x³ 连续求两次导，看看剩下什么。",
 "5-33": "先看两枚骰子的点数之和为 5 的情况。第一枚掷出 1、2、3、4 时，第二枚各要掷出几？",
 "5-34": "试试两次都先看到「蓝蓝红」。接下来，两种实验各能把末尾几盏灯接着用？",
 "5-35": "船长刚等到「红蓝」，还差一盏就赢了。你的组合能不能以这两盏结尾，抢先一步？",
 "5-36": "假如对方选了「红红红」，你能不能趁它刚凑到两红就赢？前面得先亮什么颜色？",
 "5-37": "甲刚照着乙改了颜色。倒回到这轮之前，想知道这两枚的颜色来自谁，还要追踪几枚？",
 "5-38": "先暂时忘掉结局。要让红色从 2 枚变成 3 枚，第一枚得抽什么色，第二枚呢？",
 "5-39": "假如规定「下一盏是红灯，就在这一秒停笔」。只看已经亮过的灯，你能做到吗？",
 "5-40": "设先到灯塔的概率是 p。前进、后退机会相同，所以两个终点位置按概率取平均，应该回到哪里？",
 "5-41": "先拿两艘送冰船和两艘取冰船试试。排队时，什么情况下会第一次有人取不到冰？",
 "5-42": "从第 2 格出发，走 8 步又回到第 2 格。先不管碰没碰过 0，向上和向下各要几步？",
 "5-43": "先试 n＝2。已经等到第一盏绿灯，下一盏亮红和亮绿分别会怎样？",
 "5-44": "把两串相同的灯语首尾叠起来。末尾的「红红」能和开头重合，再多叠一盏还行吗？",
 "5-45": "假如两艘船都想再买一桶油，一艘油舱满了，另一艘没钱。它们各缺什么？",
 "5-46": "如果第二轮的报价是 6 币，拒绝后还剩几次机会？最后一次平均能卖多少？",
 "5-47": "假如赢后有 40 币，输后有 20 币。两种结果相差的 20 币，等于投入的几倍？",
 "5-48": "假如手里有 10 枚鱼币，再拨一次就走。拨到 1 到 6，手里的钱分别多了或少了多少？",
 "5-49": "假如只剩 2 张黑签和 1 张红签，已经抽走的红签和黑签哪种更多？多几张？",
 "5-50": "已知前一分钟的潮位变化，能帮助预测下一分钟的变化吗？再想想，观察时间翻倍，方差会怎样变？",
 "5-51": "从 t＝0 开始看。两个式子的平均值如果始终不变，各自应该一直等于多少？",
 "5-52": "先算到时间 t 为止碰过 3 的概率。碰到 3 又退下来的路，也要算进去。",
 "5-53": "停表时只可能是 6 或 −2。要让这两个数按概率取平均后等于 0，先到 6 的概率是多少？",
 "5-54": "如果起点就是 a，成功率是多少？换成 −b 呢？",
 "5-55": "固定一个时刻，√t 就是普通的倍数。所有读数都乘这个数，方差会变成原来的几倍？",
 "5-56": "现在的潮位是 x，下一刻变成 x＋Δ。把 (x＋Δ)³ 展开，哪些项取平均后不会消失？",
 "5-57": "先写下「东→西→东」。第一个「东」和两个箭头分别对应多大的概率？",
 "5-58": "给每个港口画出通往下一站的箭头。试着从每个港口出发，沿箭头走两步。",
 "5-59": "先只看乙区。每分钟有一半机会回甲，平均要等几分钟？",
 "5-60": "只走一步，向东记 ＋1，向西记 −1。把两个数分别乘上各自的概率再相加，结果是几？",
 "5-61": "还没停表时，下一步两个可能的读数平均是多少？已经停表时呢？",
 "5-62": "假如两趟都走东线，正好一次顺风一次逆风。平均一趟花多少钱？",
 "5-63": "假如打成 3 比 3，赢了得有 64 枚，输了要归零。最后一局开始前该有几枚？",
 "5-64": "把 8 分钟拆成前 2 分钟和后 6 分钟。两次盖章都记录到了哪一段的变化？",
 "5-65": "把位置记成 x。对 exp(ax) 求一次导和两次导，结果分别是原式的几倍？",
 "5-66": "时间 t 自己在变，海面读数 X 也在变。先展开 X² 的变化，再把前面 t 的变化补进去。",
 "6-1": "股价涨了，对看涨和看跌的影响一样吗？再试试只让股价更容易大涨大跌。",
 "6-2": "持有一股股票和一张看跌期权。到期市价低于约定价时，按哪个价卖更划算？",
 "6-3": "现在行权就要立刻付 50 币。如果等到期再付，今天只需留出多少钱？",
 "6-4": "先试股价跌到 0。行权价 40 和 60 的两种券，各用几张能让收和付恰好相等？",
 "6-5": "先算 50×20%，再把它平方。乘上 Gamma 的一半后，Theta 要怎样把它抵消？",
 "6-6": "行权时一手拿股票，一手付钱。代入公式后，哪一部分应该减掉？",
 "6-7": "画一条股价曲线。从 100 涨到 120，能跳过中间所有价格吗？",
 "6-8": "把 20 币存进银行，下期会有多少？定价用的概率要让股票的平均终值也等于这个数。",
 "6-9": "先算 x＝ln S 对 S 的导数。再求一次导时，别忘了 1/S 也会变。",
 "6-10": "股价刚好涨到 15 币时，卖多少股能拿到 5 币？今天买这些股票要花多少钱？",
 "6-11": "先试个小例子，票价 5 币和 15 币各占一半。先除再平均，和先平均再除一样吗？",
 "6-12": "先把 40 张券换算成相当于多少股。账上本来就有的 5 股也会跟着股价涨跌。",
 "6-13": "股票现价和行权价相等，S÷K 就是 1。先算 ln 1，再看 d₁ 里还剩哪些项。",
 "6-14": "每张券现在相当于 0.38 股。要抵消 100 张券的影响，一共得卖空多少股？",
 "6-15": "3 个月占一年的几分之几？算出这个比例的平方根，再乘年波动率。",
 "6-16": "把剩余时间缩到四分之一，时间的平方根缩到几分之几？再看它在 Gamma 公式的分子还是分母。",
 "6-17": "假设到期几乎肯定能按约定价卖出股票。利率为正，越快收到这笔钱，它今天越值钱吗？",
 "6-18": "Delta 已经是 0，先看 Gamma 那一项。把跌价的 −3 平方后，结果是什么符号？",
 "6-19": "先把 22% 和 25% 各写成小数。两者相差多少？",
 "6-20": "假如三张券都是按 21% 定的价，从报价反推，得到的三个数应该一样吗？",
 "6-21": "波动率从 10% 升到 20%，再升到 30%。两次涨幅都是十个百分点，期权涨价也一样多吗？",
 "6-22": "测到的二阶导数已经把未来的价值折算到了今天。要还原密度，该乘还是除以 0.9？",
 "6-23": "到期股价从 42 涨到 43，你买的券多收多少？卖的券又要多付多少？",
 "6-24": "市价是 39 币。按 50 币买鱼和按 50 币卖鱼，哪个划算？",
 "6-25": "假设有 100 次机会，恰好 35 次鱼价高于 70。加起来能领多少币？",
 "6-26": "鱼价是 50，行权价是 49，一整张看涨能拿多少？换成半张呢？",
 "6-27": "一股 B 值 B 币。手里有一笔钱，想知道够买几股 B，该怎么换算？",
 "6-28": "两只股票如果一起涨跌，价格之比的变化会变大还是变小？先把比值的对数写成两个对数相减。",
 "6-29": "假设第一处放 w，第二处就放 1−w。各自占的比例要先平方，再乘各自的方差。",
 "6-30": "一分钱也不留，只有哪种情况能应付？它占的比例达到 95% 了吗？",
 "6-31": "单看一艘船，留 0 币够不够稳妥？再算两艘都没损失的概率，和 95% 比一比。",
 "6-32": "收益率涨了 1 个百分点，写成小数是多少？先用久期估算会跌多少，再用凸性修正。",
 "6-33": "把买入的 3 张和卖空的 2 张分开算。两笔对利率变化的反应是相加还是相减？",
 "6-34": "期货今天收到的钱能存到交割日。假如利率一路都已知，现在能否算出到时连本带息有多少？",
 "6-35": "D 和 S 倾向于一个高、一个低。E[DS] 会比 E[D]×E[S] 大还是小？",
 "6-36": "先让利率变成原来的 4 倍。按题意，随机波动的幅度应该变成几倍？",
 "6-37": "先固定时间，只把 r 调高。如果利率有回落的趋势，哪一项应该跟着变小？",
 "6-38": "假设鱼价是 50 币。手上有张买鱼券，你想让约定的买价高些还是低些？",
 "6-39": "挑一个短期美式期权能行权的日子。换成长期美式期权，那天还能行权吗？",
 "6-40": "分别试试股价高于和低于行权价的情况。两种情况下，最后是不是都要按约定价买一股？",
 "6-41": "分别试试今天付 50 币和到期付 50 币。从现价 54 里减去的数一样吗？",
 "6-42": "存入的 K 到期能变成多少钱？有看涨期权在手，买回一股最多要花多少？",
 "6-43": "假设股价已经跌到 0。再等一天，看跌期权行权时拿到的钱还能更多吗？",
 "6-44": "只买卖整张券，一张 3 币，另一张 5 币。两边各交易几张能让收支相抵？",
 "6-45": "一张券值 V，卖空的股票值 ΔS。先算这笔组合净值是多少，再看它应该赚多少利息。",
 "6-46": "明年的 100 币折到今天值 95 币。和今天的报价比，该用哪个数？",
 "6-47": "正态曲线左右对称。若 d₁ 左边的面积是 0.46，那 −d₁ 左边的面积是多少？",
 "6-48": "假设一张券的 Delta 为 0.4。只准卖空整股，能把总 Delta 调到零吗？",
 "6-49": "先写出到期股价高于 K 这个条件，代入终价公式。两边取对数后，把 Z 单独留下。",
 "6-50": "一年里对数股价的方差是 σ²。把一年换成 τ 年，方差要乘 τ 还是 √τ？",
 "6-51": "试把终价写成 S×exp(a)。取倒数后，前面的 S 和指数里的 a 各怎么变？",
 "6-52": "假设只能动一个旋钮，要调利率该动 S、r、σ 还是 t？",
 "6-53": "N(d₁) 和 N(d₂) 都会随股价变。对 S 求导后，哪些因子可以提出来？",
 "6-54": "股价除以行权价等于 1。试着把 ln 1 算出来，再把 3% 和 20% 写成小数。",
 "6-55": "卖空的股数负责把 Delta 抵消掉。股价升高后，看涨期权的 Delta 变大还是变小？",
 "6-56": "快到期时，股价刚好等于行权价，或离它很远。哪一种情况下，股价动一点就可能改变行权决定？",
 "6-57": "剩余时间趋近 0 时，分母里的 √T 也趋近 0。什么情况下分子里的正态密度还不会变小到 0？",
 "6-58": "看题里两笔现值 100 和 40。算它们现在的变化速度，哪笔用 8%，哪笔用 5%？",
 "6-59": "试想股价一整天都没动。哪怕账户里的股票没亏，看涨期权还值昨天那么多吗？",
 "6-60": "波动率上升 1 个百分点，代入公式要写成 0.01。再看两张券的 Vega 是否相同。",
 "6-61": "横轴画行权价，纵轴画隐含波动率。从左往右看，这条线是向上还是向下？",
 "6-62": "试试 15% 和 35% 各占一半。两个报价的平均值，一定等于用 25% 算的价格吗？",
 "6-63": "到期股价是 40 时，买的券能领多少，卖的券要付多少？涨到 41，合计还会增加吗？",
 "6-64": "试试鱼价是 40 或 60 的两种情况。各要收多少币，哪张券能付这笔钱？",
 "6-65": "买券时 S 恰好等于 K。假如明天股价上涨，合同上的 K 也要跟着改吗？",
 "6-66": "先取 K＝50、ε＝1，假设到期股价是 55。买一张低档券、卖一张高档券，净收多少？",
 "6-67": "把一股 B 当作一枚金币。到期可以花这枚金币换一股 A，什么情况下才值得换？",
 "6-68": "先把 0.2 和两队的标准差相乘。算出的协方差是正的还是负的？",
 "6-69": "1 个基点是 0.01%。把百分号去掉时，前面的数还得除以几？",
 "6-70": "把 16%−r 里的 16% 拆成两份 8%。哪部分是固定利息，哪部分会随市场利率变？",
 "6-71": "假设借钱买货，存进仓库一年。把 r、u、y 分成两组，哪些要付，哪些能收？",
 "6-72": "赚到的钱可以马上存起来，亏的钱得马上借。利率高时收钱、低时借钱，对多头有利吗？",
 "6-73": "看每个模型第一步在算什么。是只算眼下一个利率，还是同时算每个到期日的利率？",
 "6-74": "把平均到期股价乘 0.9，就能折回今天的 60。到期股价的平均值该比 60 高还是低？",
 "6-75": "存外币能赚哪种利息？定价时，期货报价平均不涨不跌，4%−q 应该是多少？",
 "6-76": "先假装买了整整一股。涨到 30 币卖掉，收的钱是合同要付的几倍？",
 "6-77": "买卖股票能改变哪一个数，不能改变哪一个？先用期权把股票管不了的那项调成 0。",
 "6-78": "假设到期股价涨到 60 币。谁得按 50 币交出股票，谁还能按市价卖？",
 "6-79": "假设手里只有一张行权价 60 的看跌。股价跌到 44 时，会比目标多收多少钱？",
 "6-80": "试把到期股价定在 60。两端的券一共能收多少，中间一张券又值多少？",
 "6-81": "三次收盘里，最高价是多少？第一张券还能留到最后吗？",
 "6-82": "今天只能选券，还不能行权。要和今天的 48 币比，约好的 50 币今天值多少？",
 "6-83": "结算单上写的是方差。给你波动率 0.25，应该填 0.25 还是它的平方？",
 "6-84": "把一股 B 当成一枚钱。换了单位，A/B 就是 A 的价格，按新单位定价会有漂移吗？",
 "6-85": "手里有 100 币，只拿 75 币投第三队。算算预期能赚多少，还有多少钱没投？",
 "6-86": "把 100 天按亏损从小到大排。第 95 天亏多少，最后 5 天又各亏多少？",
 "6-87": "收益率上升，两张债券都会跌价。一张买入、一张卖空，哪边亏，哪边赚？",
 "6-88": "要同时算准各个期限的债券价格。如果所有参数都固定，还能不能按期限灵活调整？",
 "7-1": "先试 8 个箱子，写出每轮要查几个，再相加。耗时算的是总共查了几次。",
 "7-2": "先把 5 和 12 写成二进制，逐位比较。两位相同就写 0，不同就写 1。",
 "7-3": "货号已经排好，相同的号会挨在一起。读到下一项时，只要和哪个已经留下的号比？",
 "7-4": "先把 3x³−2x² 写成 (3x−2)x²。代入 2，括号里等于多少？",
 "7-5": "均价是 12 币，一共 5 笔。先算旧总额，再看把 9 换成 19 会多出多少钱。",
 "7-6": "放第二个箱子时，得挪开几个箱子？放第三个时呢？",
 "7-7": "每轮都把两小组合成一组。试写出每轮合并后，每组有几个箱子。",
 "7-8": "如果先拿第 5 名当基准，第 3 名和第 7 名会被分到哪两边？它们以后还能直接比较吗？",
 "7-9": "假设第一轮不准抽第 5 张票。洗完后，它还有机会留在最后吗？",
 "7-10": "第 3 条刚来时，入选的概率是多少？再算第 4 条来了却没把它换掉的概率。",
 "7-11": "先算两两配对要比几次。再想想，找最轻时，每比一次能排除几个箱子？",
 "7-12": "第 32 盏还没亮，第 64 盏已经亮了。第一盏亮灯还有几个可能的位置？",
 "7-13": "从 63 往左走一步，再试试从 63 往下走一步。哪个方向只会离 50 越来越远？",
 "7-14": "算第 n＋1 项，除了重算第 n 项，还得重算哪一项？两部分耗时要相加。",
 "7-15": "第一天亏了 3 币。到了第二天，带着这笔亏损继续算，和从第二天开始算，哪个更赚？",
 "7-16": "把 1、2、4、8 都写成二进制。这些数和 0 各有几个 1？",
 "7-17": "左移一位，相当于把箱数翻倍。从 1 箱开始翻倍，第一次超过 7 箱是多少箱？",
 "7-18": "试着把抛 3 次的结果全列出来。总数乘以 5/16，得到的是整数吗？",
 "7-19": "写下正正、正反、反正、反反。遇到哪一种结果，要从头再抛两枚硬币？",
 "7-20": "先拿两个检测器试试。每盏灯只有亮和灭，两盏灯能拼出几种信号？",
 "7-21": "鱼价是 30 币时，你愿意按 40 币买吗？换成 41 币，行权能拿多少？",
 "7-22": "Φ 把一个数变成概率。现在手里已经有了概率 U，想找回那个数，应该把 Φ 往哪个方向用？",
 "7-23": "先看看 2x 在 0 到 1 之间最高有多高。再看 x＝0.7 处的高度占它几成。",
 "7-24": "模拟次数翻到 4 倍，标准误才会减半。这次想把标准误缩小到原来的几分之一？",
 "7-25": "两笔收益的方差都是 16，各自的标准差是多少？用这两个数和 −0.5 算出协方差。",
 "7-26": "7 比平均数 3 高多少？这个差相当于几个标准差？",
 "7-27": "参照的模拟值是 9.5，理论值是 10。用前者减后者，误差是正还是负？",
 "7-28": "试算 100 条航线。按原模型平均有几条遇到风暴，改成 20% 后呢？",
 "7-29": "先用两端的报价算整体涨得多快。再分开看左半段和右半段，涨速有什么变化？",
 "7-30": "算算圆内的 1,566 个标记占全部标记的几成。这个比例可以估计哪个面积比？",
 "7-31": "中间比左边高几度，中间比右边高几度？把这两个温差相加，再乘 0.25。",
 "7-32": "假设原来两点相距 2 米，现在相距 1 米。距离的平方变成了原来的几分之几？",
 "7-33": "若两次差分分别是 4 和 8，题里的方法会用哪个数？再排除只用一个时刻的方法。",
 "7-34": "把不等式三边同时除以 n²。剩下的上下两个界还会随 n 变吗？",
 "7-35": "假设只有 4 张票。目标票放在第 1、2、3、4 位时，各要查几张？",
 "7-36": "一个大任务拆成两个规模减半的任务。把两个小任务的合并耗时加起来，和大任务比一比。",
 "7-37": "排好 8 个船号，先查第 4 个。如果它比目标小，下一步还剩几个船号要找？",
 "7-38": "试着让 x＝3，y＝5，照着做前两步。现在的 x 和 y 各是多少？",
 "7-39": "先用 3x²＋5x＋2 试算。把它写成 (3x＋5)x＋2，数数要乘几次 x。",
 "7-40": "先画 5 个格子，圈住连续的 3 格。圈能放在几个位置，每次右移一格要换掉哪条报价？",
 "7-41": "挑两个箱子，只有贵的排在便宜的前面时，它们才需要交换先后。随机摆放时，这种情况占多少？",
 "7-42": "试着把 8 个船号反复对半分。把每轮所有小组的船号数加起来，会比 8 少吗？",
 "7-43": "如果每次都挑到最小的数当基准，下一轮还要处理多少个数？",
 "7-44": "先固定第一张票，再看剩下每张票排在第二位的机会是否相同。两种方法都能这样一直选下去吗？",
 "7-45": "先留出第一个箱子。余下的能配成几对，每对除了互相比，还要挑战几次纪录？",
 "7-46": "要是第 100 万盏才亮，逐盏查太慢。试着让每次查的编号都是上次的两倍。",
 "7-47": "假设手里有相邻两项 3 和 5。往后挪一位，该保留哪个数，再添上哪个数？",
 "7-48": "先任选一天当终点。用这天的累计收益减去起点前一天的累计收益，怎么选起点才能让差最大？",
 "7-49": "先用二进制小数试试。若 p 以 0.101 开头，U 以 0.100 开头，哪一位先不同？",
 "7-50": "先把 10 盏灯排成一排，第 1 盏放在最右边。亮灯写 1，灭灯写 0，会读到什么数？",
 "7-51": "时间变成 4 倍，对数股价的平均变化变成 4 倍。随机波动的标准差也会变成 4 倍吗？",
 "7-52": "−ln U 只能产生非负数。标准正态分布还有哪一半是现在抽不到的？",
 "7-53": "把 100 条独立路径的收益先相加，总方差是多少？再想想，把总收益除以 100 后，方差该除以多少？",
 "7-54": "标准正态曲线上，1 和 −1 两处一样高。要给 2.5 配一个同样高的点，可以选哪里？",
 "7-55": "一批点排得很均匀，能说明每个点的位置都不受其他点影响吗？",
 "7-56": "看一眼合同，哪一天不用预测未来，就知道每个股价对应的支付额？",
 "7-57": "把下一步的中间温度记成 v。新温度从左到右是 0、v、0，左右各比中间低多少？",
 "7-58": "只把空间分得更细，分母会变大还是变小？再看整个比值会不会超过 0.5。",
 "7-59": "第二层有 4 个任务，每个规模只有一半。把这 4 份开销相加，平方那部分缩小了吗？",
 "7-60": "假设现在刚收到第 3 条。想让三条消息机会相同，新来的这条应该占几分之几？",
 "7-61": "从右上角走到左下角，最多能在表内往左走几步？往下呢？",
 "7-62": "第一天亏 8 币，程序先把最小值更新成 −8。再用 −8 减去自己，相当于选了几天？",
 "7-63": "假设明天拿到 0 币，程序能回头选今天的 6 币。你真的能等到明天再做这个选择吗？",
 "7-64": "起点的斜率是 0.399。沿着这条切线向右走 0.1，高度大约增加多少？",
 "7-65": "两边都除以 g(x)。要让 M 处处够大，该看 f(x)/g(x) 最高处还是最低处？",
 "7-66": "支付差只有 0 和 1。它的平均值和平方后的平均值各是多少？",
 "7-67": "把下一步的中间温度记成 v。旧温度和新温度各算一次左右两边带来的变化，再取平均。"
};

;
/* Short explanations and question-specific word meanings. Keep formal derivations intact. */
(()=>{
'use strict';
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const words=[
 ['贝叶斯公式|贝叶斯','有了新消息，再算原来的事有多可能。把两件事同时发生的概率，除以收到这条消息的概率。'],
 ['全概率公式','先按情况分组。每组出现的概率乘以该组的成功率，再把结果加起来。'],
 ['容斥原理|容斥','两组人数直接相加会把同时在两组的人算两次。减掉一次重复的人数，就能算出总人数。'],
 ['加权平均','不同数占的份数可以不同。2 有三份，6 有一份，平均就是 (2×3＋6)÷4＝3。'],
 ['等比数列','后一项总是前一项乘同一个数。比如 8、4、2、1，每次都乘 1/2。'],
 ['几乎必然','指发生的概率为 1。比如一直独立地抛公平硬币，最终会出现正面。'],
 ['有界鞅','已知到目前为止的信息，下一步的平均值等于当前值，而且整个过程始终在固定范围内。'],
 ['正规方程','做最小二乘时，让误差向量与每一列都垂直，写成方程就是 XᵀXβ＝Xᵀy。'],
 ['矩阵乘法','左边取一行，右边取一列。对应数字相乘后加起来，比如 (1,2) 乘 (3,4)ᵀ 得 11。'],
 ['均值回复','数值偏高时倾向于回落，偏低时倾向于上升。单次变化仍有随机性。'],
 ['反向浮息债','利息随参考利率反向变动。比如票面年利率为 16%−r，r 越高，拿到的利息就越少。'],
 ['浮息债|浮动利率债券','利率会定期重设，之后的利息随参考利率而变。'],
 ['固定债|固定利率债券','发行时就约好了票面利率。比如面值 100，年息 8%，每半年付 4。'],
 ['上界','一个保证不会超过的数。比如骰子最大掷出 6，6 和 7 都是上界，6 更紧。'],
 ['下界','一个保证不会低于的数。比如骰子最小掷出 1，0 和 1 都是下界，1 更紧。'],
 ['平方差公式|平方差','先平方，再相减。比如 5²−3²＝16，也能算成 (5＋3)×(5−3)＝16。'],
 ['积分因子','把方程两边都乘上它，就能把左边合成一个乘积的导数。比如 xy′＋y 就是 (xy)′。'],
 ['高斯–马尔可夫定理|高斯–马尔可夫条件|高斯-马尔可夫定理','这个定理比较回归估计的精度。在它的条件下，最小二乘法在线性无偏估计中方差最小。'],
 ['无偏估计|无偏','同样的实验做很多次，每次估计可能偏高或偏低。这些估计值的期望等于真值，就叫无偏。'],
 ['残差','实测值减去预测值。比如实际卖了 8 箱，预测卖 6 箱，残差就是 2。'],
 ['单位向量','长度为 1 的向量。比如 (3,4) 长 5，两个数各除以 5，就得到 (3/5,4/5)。'],
 ['上三角矩阵','从左上到右下的对角线下方全是 0。解方程时可以先算最后一行，再往上代。'],
 ['对角矩阵','只有从左上到右下那条对角线可以有非零的数，其余位置都是 0。'],
 ['对角元','矩阵里从左上到右下那条对角线上的数。比如第一行第一个、第二行第二个。'],
 ['单位矩阵','主对角线全是 1，其余全是 0。乘上它，原来的向量或矩阵不变。'],
 ['QR 分解|QR','把矩阵写成 Q 乘 R。Q 的各列长为 1，彼此垂直。R 的主对角线下方全是 0。'],
 ['LU 分解|LU','把矩阵拆成下三角矩阵 L 乘上三角矩阵 U。解方程时分两次算，先从上往下，再从下往上。'],
 ['极坐标','用离原点多远、往哪个方向来表示位置。比如点 (0,2) 距离原点 2，方向是正上方。'],
 ['条件期望|条件均值','只把符合已知条件的结果拿来算平均。比如公平骰子已知掷出偶数，就把 2、4、6 平均，得到 4。'],
 ['条件方差','只看符合条件的结果，算它们在这组平均数周围有多分散。比如只看晴天的到货量。'],
 ['独立同分布','每次的概率规则一样，而且互不影响。比如每次都把抽到的球放回去、摇匀再抽。'],
 ['互斥事件|互斥','两件事不能同时发生。比如只抛一次硬币，不可能既是正面又是反面。'],
 ['协方差矩阵','把多个量列成表。第 i 行第 i 列写第 i 个量的方差，其余格子写对应两个量的协方差。'],
 ['标准化','这里先减去平均数，再除以标准差。比如平均 10，标准差 2，读数 14 就变成 (14−10)÷2＝2。'],
 ['暂态','从这里出发，有可能以后一次都不回来。比如离开甲港后，船可能一直留在丙港。'],
 ['首达时间','第一次到达目标位置要花的时间。之后离开再回来，不会改变这个时间。'],
 ['贴现因子|折现因子','未来的金额乘上这个数，就得到今天的价值。比如因子是 0.9，未来 10 币今天值 9 币。'],
 ['无套利','在题目的交易规则下，不能零成本起步、保证不亏，还能有机会赚钱。'],
 ['几何布朗运动','价格按比例随机变化。比如同样涨 10%，10 币涨 1 币，50 币涨 5 币。模型里的价格路径连续。'],
 ['二进制','只用 0 和 1 记数。整数部分从右往左各位代表 1、2、4、8……比如 101 表示 4＋1＝5。'],
 ['Sobol','一种按顺序选点的方法。它尽量让各小块都分到点，减少点全挤在一起的情况。'],
 ['显式差分|显式欧拉','用当前已知的数直接算下一步。比如知道现在的位置和速度，就能估算下一秒的位置。'],
 ['后向欧拉法|后向欧拉','用下一刻的变化率来算这一步。下一刻的值还不知道，所以需要列方程求它。'],
 ['中心差分','用左右等距的两点来估算中心的变化。算斜率时，用两端的高度差除以两点的横向距离。'],
 ['支配收敛定理','这题里，所有读数都在 0 到 15 之间，又几乎必然趋近各自的终值。所以先求平均再取极限，和先取极限再求平均，结果一样。','6-10'],
 ['收敛','继续算下去，结果会越来越接近某个固定值。比如 1、1/2、1/4、1/8……趋近于 0。'],
 ['Rho','只让利率变一点，看期权价格会变多少。比如 Rho 为 10，利率上升 0.01，价格约涨 0.1 币。'],
 ['乘积法则','两个函数相乘，对一个求导时保留另一个，再把两项相加。比如 (xy)′＝x′y＋xy′。'],
 ['标准化价差','把价格差距换成波动的倍数。临近到期时，剩余波动越来越小，同样的价差就显得更大。','6-57'],
 ['对数收益率','先用期末价除以期初价，再取自然对数。比如价格从 1 涨到 2，对数收益率是 ln 2。'],
 ['阶乘','把这个整数一直乘到 1。比如 4!＝4×3×2×1＝24。规定 0!＝1。'],
 ['C(','从几个里选出几个，顺序不影响结果。比如 C(4,2) 表示从 4 只猫里选 2 只，共 6 种。'],
 ['N(|Φ(','标准正态分布中，括号里这个数左侧的面积。曲线左右对称，所以 N(0)＝Φ(0)＝0.5。'],
 ['φ(','标准正态曲线在这里的高度。要算一段区间的概率，看这段曲线下的面积。'],
 ['标准误','同样的实验做很多遍，估计值会变。标准误就是这些估计值的标准差，越小说明估计越稳定。'],
 ['混合偏导数|混合偏导','对不同的变量依次求导。比如先把 y 当常数，对 x 求导，再把 x 当常数，对 y 求导。'],
 ['二阶导数','看变化有多快，再看这个速度怎么变。比如位置对时间求一次导是速度，求两次就是加速度。'],
 ['转移矩阵','从哪儿出发就看哪一行，要去哪儿就看哪一列。交叉处是这一步的概率。'],
 ['伊藤公式|伊藤引理|伊藤','用来算随机变化。除了普通的变化，还要计入波动的平方。对标准布朗运动，(dB)² 按 dt 算。'],
 ['负二项分布','每次独立尝试，成功概率相同。这里关心的是要试几次，才能凑够指定的成功次数。'],
 ['二项分布','独立地试固定次数，每次成功的概率一样。二项分布描述总共会成功几次。'],
 ['无记忆性','假设等船时间有这个性质。已经等了 10 分钟，再等 5 分钟还没船来的概率，和刚到码头时一样。'],
 ['指数分布','常用来描述等到下一次事件要多久。比如按每小时 2 艘的泊松过程到港，平均再等半小时就有一艘船。'],
 ['泊松分布','描述一段时间里某件事会发生几次。比如平均每小时来 2 艘船，也可能一整小时都没船来。'],
 ['枢轴|基准值','排序时先挑一个数作比较。小的放一边，大的放另一边，再分别处理两边。'],
 ['内积|点积','两个向量中，位置相同的数先相乘，再把结果加起来。比如 (1,2) 和 (4,−2) 的点积是 4−4＝0。'],
 ['投影','把向量沿指定方向或平面的部分留下。像垂直照射时，箭头落在直线或平面上的影子。'],
 ['斜率','高度的变化除以横向距离。比如沿直线 y＝2x 向右走 1 格，就上升 2 格，斜率是 2。'],
 ['迭代','把上一次算出的结果当作下一次的输入，反复做同样的计算。'],
 ['切线','在曲线上的这一点，沿着曲线此刻的方向画出的直线。'],
 ['牛顿法','画出曲线在当前点的切线，把切线与横轴交点的横坐标当成下一次猜测。'],
 ['正交矩阵','每列长度都是 1，不同列互相垂直。用这种矩阵变换向量，长度和夹角都不会变。'],
 ['正交','这里是说两根圆柱的轴线互相垂直。','3-36'],
 ['正交','两个向量的对应分量相乘再相加，结果是 0。比如 (1,1) 和 (1,−1) 互相垂直。'],
 ['初值|初始值','开始时的数值。比如 y(0)＝3，表示在时刻 0，y 等于 3。'],
 ['链式法则','从外到里求导，再把各层的导数相乘。比如 (3x＋1)² 的导数是 2(3x＋1)×3。'],
 ['配方|配成完全平方','把二次式改写成一个平方再加减一个数。比如 x²＋2x＝(x＋1)²−1。'],
 ['相互独立|互相独立|彼此独立|独立事件|独立性','知道一件事的结果，不会改变另一件事发生的概率。比如第一次抛硬币是正面，第二次仍有一半机会是正面。'],
 ['独立增量','互不重叠的时段里，各段的变化量互不影响。比如知道前一分钟涨了多少，也猜不到下一分钟的涨跌。'],
 ['计价单位','用什么来标价。比如一股 B 值 5 币，一股 A 值 10 币。用 B 标价，一股 A 就值两股 B。'],
 ['测度','这里指计算平均值时，给每种结果分配概率的规则。换了计价单位，定价用的这组概率也可能改变。'],
 ['连续复利','随时把利息加入本金，接着算利息。按年利率 r 算，1 币经过 t 年会变成 exp(rt) 币。'],
 ['按位异或|异或|⊕','逐位比较二进制数。相同写 0，不同写 1。比如 101 ⊕ 110＝011。'],
 ['对数时间|log₂','log₂ n 就是问 2 的几次方等于 n。比如 2³＝8，所以 log₂ 8＝3。'],
 ['归并排序','先把一排数拆成小组。合并两个有序小组时，反复比较各组排头，先取更小的数。'],
 ['插入排序','像整理手里的牌。每拿到一张新牌，就把它插到已经排好顺序的牌中。'],
 ['远期合约|期货合约|远期与期货','两种合约都先约好未来的交易条件。这里的远期到期结算，期货每天结算盈亏。'],
 ['行权款','按事先约好的价格交易时，买方要付的钱。'],
 ['平价关系|看涨看跌平价','同一股票、行权价和到期日的欧式期权，买看涨、卖看跌，到期相当于按约定价买股。'],
 ['不变量','怎么按规则操作，这个量都不变。'],
 ['抽屉原理','把 5 个球放进 4 个盒子，至少有一个盒子里会有两个或更多球。'],
 ['取模|同余','取模就是求余数。两个数除以同一个正整数，余数相同，就叫同余。'],
 ['逆向归纳','从最后一步开始想。知道下一位会怎么选，再决定这一步怎么做。'],
 ['强归纳','要证明第 n 步成立，可以用前面每一步已经证明的结论。'],
 ['递推','用前面算出的结果求下一项。比如每项都等于前两项之和。'],
 ['特征值','矩阵把某个非零向量变成原来的 k 倍，这个 k 就是它对应的特征值。'],
 ['半正定|正定','拿任意非零向量 x 去算 xᵀAx。结果总是正数叫正定，允许为零但从不为负叫半正定。'],
 ['行列式','绝对值表示面积或体积变成几倍。负数表示方向翻转，零表示面积或体积被压成了零。'],
 ['转置|ᵀ','把矩阵的行和列互换。右上角的 ᵀ 就表示这个操作。'],
 ['最小二乘','每个预测值都减去实际值，把这些差平方后相加。选让总和最小的参数。'],
 ['泰勒','在某点附近，用函数在这点的值和各阶导数写出一个多项式，近似原函数。'],
 ['单根','函数在这里等于 0，但一阶导数不等于 0。'],
 ['导数|求导','导数描述一个量此刻变化得有多快。比如路程对时间的导数就是速度。'],
 ['偏导数|偏导','只让一个变量变化，其他变量保持不变，再看结果的变化率。'],
 ['积分','把许多很小的贡献累加起来。比如把每小段的质量加起来，就能求出总质量。'],
 ['换元','用一个新变量替换复杂的式子。算定积分时，上下限也要换成新变量的值。'],
 ['自然对数|ln','ln(x) 问的是 e 的几次方等于 x。比如 ln(e²)＝2。'],
 ['exp','exp(x) 就是 e 的 x 次方。比如 exp(0)＝1。'],
 ['极限','让输入越来越接近某个值，看结果会靠近哪个数。'],
 ['密度','帆上每单位面积有多重。比如 y＝1.5 附近，面积为 0.01 的一小片帆约重 0.015。','3-11'],
 ['密度','沙带上每单位长度有多少克沙。比如每米 2 克，半米就有 1 克。','3-34'],
 ['密度|概率密度|联合概率密度','这里有两个量。把它们画在平面上，小块区域内的概率约等于当地的密度乘以面积。','3-77'],
 ['密度|联合密度','这里把两只瓶子的位置画在平面上。小块区域内的概率约等于当地的密度乘以面积。','4-95'],
 ['线密度','单位长度有多重。比如某处是 2 吨/米，那里 0.01 米长的一小段约重 0.02 吨。'],
 ['鱼群密度','鱼群有多密集。这里用 y 表示密度，y 越大，鱼就越密。'],
 ['BS 模型|BSM|Black–Scholes|布莱克–斯科尔斯|BS 公式|BS','一种估算期权价格的模型。基础版本假设股价连续变化，波动率和无风险利率保持不变。'],
 ['平值','这里指股价刚好等于行权价。'],
 ['上触','价格从下方第一次碰到约定的价位。'],
 ['到期支付','合约到期时能拿到多少钱，还没扣掉买合约的成本。'],
 ['隐含波动率','已知市场给出的期权价格，倒推模型里的波动率该填多少。'],
 ['一阶矩','就是平均值。把每个可能的结果乘以它出现的概率，再加起来。'],
 ['三阶矩','每个数先求三次方，再按出现的概率求平均。比如 −2 和 2 各占一半，三次方平均是 0。'],
 ['四阶矩','先算每个数的四次方，再按出现的概率求平均。比如 1 和 2 各占一半，就是 (1＋16)÷2＝8.5。'],
 ['二阶矩','把数平方，再按出现的概率求平均。比如 1 和 2 各占一半，就是 (1＋4)÷2＝2.5。'],
 ['期望','把每种结果乘以它的概率，再相加。比如一半机会得 6 币，一半得 0，期望是 3 币。'],
 ['均值','平均数。有多种可能时，每种结果要按它出现的概率来算。'],
 ['方差','看数据有多分散。每个数先减去平均数，再把差平方，最后取平均。比如 1 和 5 各占一半，平均是 3，方差是 (4＋4)÷2＝4。'],
 ['标准差','把方差开平方，单位就和原来的数一样了。比如方差是 9 平方米，标准差就是 3 米。'],
 ['协方差','看两个量怎样一起变。各自减去平均数，把两个差相乘再求平均。结果为正，倾向于同涨同跌。为负，倾向于一涨一跌。'],
 ['相关系数','把协方差除以两个标准差的乘积。越接近 1 或 −1，两个量之间的直线关系越强。'],
 ['条件概率','先把范围缩小到已知条件成立的情况，再看其中有多少符合要求。'],
 ['分布函数','F(x) 表示结果小于或等于 x 的概率。'],
 ['概率密度|密度','密度是曲线的高度。一段区间内的概率，要看这段曲线下的面积。'],
 ['标准正态|正态分布','正态分布的曲线左右对称，形状像钟。标准正态分布的平均数是 0，标准差是 1。'],
 ['均匀分布','离散时，每个可能的结果机会相同。连续时，范围内等长的区间机会相同。'],
 ['无放回|不放回','抽出来的东西放到一旁，不放回去。下次能抽到的东西就少了。'],
 ['泊松过程','这里指事件以固定平均速率随机发生。不重叠时段内发生的次数相互独立。'],
 ['Gamma 分布|Gamma','这里用它描述等船要花多久。第一个数是要等几艘船，第二个数是每小时平均来几艘。','4-83'],
 ['随机游走','每一步随机决定往哪儿走。当前位置等于起点加上每步走的距离，反方向记负数。'],
 ['吸收态|吸收状态','一旦进入，就再也不会离开。'],
 ['常返','从这里出发，将来至少会再回来一次的概率是 1。'],
 ['马尔可夫','知道现在的状态，就能算出下一步各种结果的概率。再看过去的经历也不会改变它们。'],
 ['鞅','知道目前的情况后，下一步可能涨也可能跌，但平均值仍等于现在的值。'],
 ['停时','每一步只看已经发生的事，就能判断该不该停，不用预知未来。'],
 ['布朗运动|布朗','标准布朗运动从 0 出发，连续起伏。互不重叠的时段里，变化量彼此独立。经过 t 时间，变化量服从均值为 0、方差为 t 的正态分布。'],
 ['漂移','平均每单位时间往哪个方向走、走多少。比如 dX＝2dt＋dB，漂移就是 2。'],
 ['行权价|执行价','合约提前约好的买卖价格。到期时，市场价可能比它高，也可能比它低。'],
 ['行权','使用合约给你的权利，按约定条件买入、卖出或领取款项。'],
 ['看涨期权|看跌期权|看涨券|看跌券|看涨|看跌','看涨期权让买方有权按约定价买，看跌期权让买方有权按约定价卖。买方也可以放弃。'],
 ['美式|欧式','欧式期权只能在到期时行权。美式期权在到期前也能行权。'],
 ['现值|贴现|折现','未来的钱今天值多少。比如按年利率 5% 算，一年后的 105 币现在值 100 币。'],
 ['头寸|做空|做多','头寸指持有多少以及方向。做多通常希望价格涨，做空通常希望价格跌。'],
 ['卖空','先借来卖掉，以后再买回来归还。价格越低，买回来花的钱越少。'],
 ['现货','现在就能买卖、交付的东西。比如实战台里的鱼箱。'],
 ['对冲','让两笔交易的盈亏相互抵消，减少某种风险。'],
 ['Γ','和 Gamma 是同一个量。股价变化时，它告诉你 Delta 变得有多快。','options'],
 ['希腊字母','这里用它们表示期权价格对不同因素有多敏感。比如股价的影响看 Delta。'],
 ['Delta','股价小幅变动时，期权价格大约变多少。比如其他条件不变，Delta 为 0.5，股价涨 0.1 币，期权约涨 0.05 币。'],
 ['Gamma','股价变动时，Delta 变得有多快。它是期权价格对股价的二阶导数。','options'],
 ['Theta','只让时间往前走，看期权价格变得有多快。负数表示它在贬值。'],
 ['Vega','其他条件不变，波动率变化一点，期权价格会变多少。计算时先核对波动率的单位。'],
 ['波动率','衡量收益率波动的大小，通常用收益率的标准差表示。年化就是换算到一年的尺度。'],
 ['风险中性测度|风险中性','定价时假设把分红也投回去，资产的平均增长率等于无风险利率。这样算出的概率只用来定价。'],
 ['基点','1 个基点是 0.01 个百分点，也就是 0.0001。'],
 ['凸性','这里看债券价格随收益率变化时，曲线弯得有多明显。按久期算出变化后，用凸性再修正一点。','6-32'],
 ['高斯核|高斯卷积','用钟形曲线决定各点的权重。距离越近，权重越大。再按这些权重求平均。'],
 ['修正久期|久期','收益率变动时，债券价格大约变多少。比如修正久期为 2 年，收益率升 0.1 个百分点，价格约跌 0.2%。'],
 ['VaR|在险价值','把损失从小到大排。95% 的 VaR 是能覆盖至少 95% 情况的最小损失上限。'],
 ['预期短缺|ES','看最坏的一部分情况平均亏多少。比如 95% 的 ES 就看最差的 5%。'],
 ['前缀和','从第一个数一直加到当前位置的总和。'],
 ['Θ(','看运算量随数据量怎么增长。Θ(n) 表示按数据量增长，Θ(n²) 表示按它的平方增长。'],
 ['渐近|复杂度','数据量变大时，运算量增长多快。O 给上界，Ω 给下界，Θ 表示同一数量级。'],
 ['蒙特卡洛','让计算机反复做随机试验，用这些结果估计答案。'],
 ['霍纳法','从最高次的系数开始，每次把已有结果乘 x，再加上下一个系数。'],
 ['二分查找|二分法','每次看中间位置，排除不可能的那一半，再去剩下的一半里找。'],
 ['二阶差分','把相邻两段的变化量相减。比如 2、5、9 先增加 3，再增加 4，二阶差分就是 4−3＝1。'],
 ['差分','相邻两项相减，就能看出增加或减少了多少。除以步长，就能用来近似变化率。']
];
// Prefer the whole concept, e.g. 协方差 should not also trigger 方差.
const lookup=new Map();
words.forEach(([keys],i)=>{
 for(const term of keys.split('|')){
  if(!lookup.has(term))lookup.set(term,[]);
  lookup.get(term).push(i);
 }
});
const matcher=new RegExp('\\d+!|n!|'+[...lookup.keys()].sort((a,b)=>b.length-a.length)
 .map(t=>t.replace(/[.*+?^$\x7B\x7D()|[\]\\]/g,'\\$&')).join('|'),'g');
function explainTerm(i,term){
 const distribution=term.match(/^N\(([^,，()]+)[,，]([^,，()]+)\)$/);
 if(distribution)return '这里的 N 表示正态分布。第一个数是均值 '+distribution[1]+'，第二个是方差 '+distribution[2]+'。';
 const choose=term.match(/^C\(([^,()]+),([^,()]+)\)$/);
 if(choose)return '从 '+choose[1]+' 个里选 '+choose[2]+' 个，算有多少种选法。只看选中了谁，不管先后顺序。';
 if(term.startsWith('C('))return '这里用 C 表示看涨期权的价格。括号里填的是用来定价的波动率。';
 const time=term.match(/^Θ\((.+)\)$/)?.[1];
 if(time){
  const growth={'1':'数据再多，耗时也有固定的上下限。比如直接读取数组里第一个数。','n':'数据量翻倍，运算量大致也翻倍。比如把所有数加一遍。','n²':'数据量翻倍，运算量大致变成 4 倍。比如每个数都要和所有数各比较一次。','log n':'数据量每翻一倍，只多做固定数量的步骤。比如每次排除一半的二分查找。','n log n':'大致做 log n 层，每层处理 n 个数。比如归并排序。','n²(log n)²':'先算 n 乘以 log n，再把整体平方。这里用它表示运算量随 n 增长的速度。'};
  if(growth[time])return growth[time];
 }
 return words[i][1];
}
function meanings(text,key){
 const matches=[],used=new Set();
 for(const m of text.matchAll(matcher)){
  let term=m[0];
  const at=m.index,alias=term.endsWith('!')?'阶乘':term;
  if(term.endsWith('(')){
   // Mark a short expression as a whole, leaving complex formulas intact.
   const full=text.slice(at).match(/^[CNΘΦφ]\((?:[^()。！？]|\([^()。！？]*\)){1,24}\)/u);
   if(!full)continue;
   term=full[0];
  }
  if(term==='差分'&&text.startsWith('差分别',at))continue;
  if(term==='停时'&&/[风不暂]/.test(text[at-1]||''))continue;
  if(term.startsWith('C(')&&!term.includes(',')&&key!=='6-21'&&key!=='6-62')continue;
  if(term==='n!'&&/[a-zA-Z]/.test(text[at-1]||''))continue;
  if(['BS','LU','QR','ES'].includes(term)&&(/[a-zA-Z]/.test(text[at-1]||'')||/[a-zA-Z]/.test(text[at+term.length]||'')))continue;
  if(term.endsWith('阶矩')&&text[at+term.length]==='阵')continue;
  if(term==='密度'&&(key==='3-6'||key==='3-44'))continue;
  if(term==='ln'&&/[A-Za-z]/.test(text[at-1]||''))continue;
  if(term==='期望'&&text[at-1]==='希')continue;
  if(matches.length&&at<matches.at(-1).at+matches.at(-1).term.length)continue;
  const i=lookup.get(alias).find(j=>{
   const only=words[j][2];
   return !only||only===key||only==='options'&&key!=='4-83';
  });
  if(i==null||used.has(i))continue;
  matches.push({term,at,i,meaning:explainTerm(i,term)});
  used.add(i);
 }
 return matches;
}
function sidebar(q){
 const entries=meanings(q.topic+' '+q.q,q.key);
 if(!entries.length)return '';
 return '<details class="terms"><summary>术语</summary>'+
  entries.map(({term,i,meaning})=>{
   const keys=words[i][0];
   const label=keys==='看涨期权|看跌期权|看涨券|看跌券|看涨|看跌'?'看涨和看跌':keys==='美式|欧式'?'美式和欧式':term;
   return '<p><em>'+esc(label)+'</em>　'+esc(meaning)+'</p>';
  }).join('')+'</details>';
}
function textFor(key){
 return window.CatPlain?.[key]||window.CatPlainExtra?.[key]||'';
}
// Don't break a short calculation at an operator, especially before the result.
// Keep short vectors and parenthesized expressions with the rest of the equation.
const atom=String.raw`[−+-]?(?:[\dA-Za-zΑ-Ωα-ω₀-₉]*\([−+\dA-Za-zΑ-Ωα-ω₀-₉²³.,＋×/ -]{1,18}\)[ᵀ²³]?|[\dA-Za-zΑ-Ωα-ω₀-₉ᵀ′″.%²³⁴⁵⁶]+)`;
const calculation=new RegExp(atom+'(?: *[÷/×⊕＝=≈＋+−–-] *'+atom+')+','gu');
function piece(text){
 return esc(text).replace(calculation,
  t=>'<span class="cpCalc">'+t+'</span>');
}
const priority=new Set(['Delta','Gamma','Theta','Vega','ES','VaR','鞅','导数','偏导数','求导','协方差','标准差','方差','协方差矩阵','平方差','平方差公式','贴现','贴现因子','漂移','二阶导数','标准误']);
// Speech bubbles, single diagram notes and hints use the same compact, tappable terms.
function phrase(text,key){
 return '<span class="cpHint">'+inline(text,key)+'</span>';
}
function hint(q){
 const first=window.CatFirstHints?.[q.key]||window.CatFirstExtra?.[q.key];
 const step=text=>phrase(text,q.key);
 if(!first)return step(q.hint);
 const mode=window.CatFirstHints?.[q.key]&&window.CatHintSteps?(window.CatHintSteps[q.key]||'first'):'both';
 const start='<span class="cpStart">'+step(mode==='original'?q.hint:first)+'</span>';
 if(mode!=='both')return start;
 return start+
  '<button type="button" class="cpNext" aria-expanded="false">再看一步</button>'+
  '<span hidden class="cpOriginal">'+step(q.hint)+'</span>';
}
function toggleHint(button){
 const original=button.nextElementSibling;
 if(!original?.classList.contains('cpOriginal'))return;
 const show=original.hidden;
 // A closed step should not leave its definition on screen or reopen with stale help.
 const previous=show?button.previousElementSibling:original;
 const active=previous?.querySelector('[data-cp-term][aria-expanded=true]');
 if(active)toggle(active);
 original.hidden=!show;
 button.setAttribute('aria-expanded',String(show));
 button.textContent=show?'收起第二步':'再看一步';
}
// Closing a hint should let the learner start from the small question again.
function resetHint(root){
 const next=root.querySelector('.cpNext[aria-expanded=true]');
 if(next)toggleHint(next);
 for(const b of root.querySelectorAll('[data-cp-term][aria-expanded=true]'))toggle(b);
}
if(typeof document!=='undefined')document.addEventListener('toggle',e=>{
 if(e.target.matches?.('details[data-cp-proof]')){
  if(e.target.open)prepareProof(e.target);
  else{
   for(const b of e.target.querySelectorAll('.cpProofStep [data-cp-term]'))b.setAttribute('aria-expanded','false');
   e.target.querySelectorAll('.cpProofStep .cpNote').forEach(n=>n.remove());
  }
 }
 if(e.target.matches?.('details[data-hint-box],details[data-lab-hint],details.lnTip')&&!e.target.open)resetHint(e.target);
},true);
// Keep paragraphs and the linked slow-motion quote intact. Short proofs with
// no paragraph breaks can use sentence boundaries instead. Never split 3.14 or n!.
function proofParts(text,link='',single=true){
 const parts=[],at=link?text.indexOf(link):-1;
 const lines=text.match(/[^\n]*\n|[^\n]+$/g)||[];
 let from=0;
 for(const line of lines){
  let start=0;
  if(line.trim().length>105||(single&&lines.length===1)){
   let quoted=false;
   for(let i=0;i<line.length;i++){
    if(line[i]==='“')quoted=true;
    if(line[i]==='”')quoted=false;
    if(quoted||!/[。！]/.test(line[i])||!line.slice(i+1).trim())continue;
    if(at>=0&&from+i>=at&&from+i+1<at+link.length)continue;
    if(line.length>105&&(i-start<35||line.length-i<15))continue;
    parts.push(line.slice(start,i+1));start=i+1;
   }
  }
  parts.push(line.slice(start));from+=line.length;
 }
 return parts;
}
function termButton({i,term}){
 return '<button type="button" data-cp-term="'+i+'" aria-expanded="false" aria-label="'+esc(term)+'是什么意思？">'+esc(term)+'</button>';
}
function prepareProof(box){
 if(!box.open||box.classList.contains('cpReady'))return;
 const key=box.dataset.cpProof;
 const rows=box.querySelectorAll(':scope > p,:scope > [data-z-source],:scope.zkText > div > p:last-child');
 const used=new Set(),steps=[];
 for(const row of rows){
  // Move the original linked element, including its keyboard and click handlers.
  const anchor=row.querySelector('[data-z-quote],mark'),link=anchor?.textContent||'';
  // A fast Tab can reach the link before the browser dispatches toggle.
  const restoreFocus=anchor===document.activeElement;
  const parts=proofParts(row.textContent,link,rows.length===1);
  const nodes=parts.map(part=>{
   const pos=link?part.indexOf(link):-1;
   const before=pos<0?part:part.slice(0,pos),after=pos<0?'':part.slice(pos+link.length);
   // One definition per step, at most three in the proof. Avoid nested controls.
   const term=used.size<3&&[...meanings(before,key),...meanings(after,key).map(t=>({...t,after:true}))]
    .filter(t=>!used.has(t.i)&&t.term!=='ᵀ')
    .sort((a,b)=>Number(important(b.term))-Number(important(a.term)))[0];
   if(term)used.add(term.i);
   function render(text,isAfter){
    const content=!term||!!term.after!==isAfter?piece(text):
     piece(text.slice(0,term.at))+termButton(term)+piece(text.slice(term.at+term.term.length));
    // Carry closing punctuation with the calculation on narrow screens.
    return content.replace(/<\/span>([。！？、，])/g,'$1</span>');
   }
   const step=document.createElement('span');
   step.className='cpProofStep';
   step.dataset.step=steps.length+1;
   step.innerHTML='<span class="cpHint"><span class="cpLine">'+render(before,false)+
     (pos<0?'':'<span data-link-slot></span>'+render(after,true))+'</span></span>';
   if(pos>=0)step.querySelector('[data-link-slot]').replaceWith(anchor);
   steps.push(step);
   return step;
  });
  row.replaceChildren(...nodes);
  row.classList.add('cpProofBody');
  if(restoreFocus&&anchor?.isConnected)anchor.focus({preventScroll:true});
 }
 if(steps.length){
  steps.at(-1).classList.add('cpLast');
  box.classList.add('cpReady');
 }
}
function important(term){return priority.has(term)||/^[CNΘΦφ]\(/.test(term)}
function inline(text,key,shown){
 const used=new Set();
 // Keep the two most useful terms clickable even if they come after basic terms.
 const marked=new Set(meanings(text,key).filter(m=>m.term!=='ᵀ'&&!shown?.has(m.i))
  .sort((a,b)=>Number(important(b.term))-Number(important(a.term)))
  .slice(0,2).map(m=>m.i));
 const clauses=text.match(/[^。！？]+[。！？]*|[。！？]+/g)||[];
 return clauses.map(line=>{
  let start=0,s='';
  for(const {term,i,at} of meanings(line,key)){
   if(used.size===2)break;
   if(used.has(i)||!marked.has(i))continue;
   used.add(i);
   shown?.add(i);
   s+=piece(line.slice(start,at))+termButton({term,i});
   start=at+term.length;
  }
  // Keep a result together with its unit and punctuation. Longer equations
  // can still wrap inside the group when the screen is narrow.
  const content=(s+piece(line.slice(start))).replace(
   /<span class="cpCalc">[^<]+<\/span>(?: *(?:币|箱|分钟|元|次|张|个|步|条|格|秒|人|种|套|倍|天|艘|份|股|分|米|枚|小时|千米|克|平方米|立方米|根|点|局|只|颗|盏|面|竿|组|款|拍|段|个百分点))?[。！？、，]/g,
   '<span class="cpEnd">$&</span>');
  return '<span class="cpLine">'+content+'</span>';
 }).join('');
}
function sample(text,key){
 return '<p class="cpBrief cpSpeech">'+inline(text,key)+'</p>';
}
function feedback(text,key){
 return '<p class="cpBrief cpClue">'+inline(text,key)+'</p>';
}
function brief(key,cls=''){
 const text=textFor(key);
 return text?'<div class="cpBrief '+cls+'">'+inline(text,key)+'</div>':'';
}
function review(key,proof,cls=''){
 const simple=brief(key);
 const body='<p class="'+cls+'">'+esc(proof)+'</p>';
 return simple?simple+'<details class="cpMore" data-cp-proof="'+esc(key)+'"><summary>看完整推导</summary>'+body+'</details>':body;
}
function toggle(b){
 const box=b.closest('.cpBrief,.cpHint');
 if(!box)return;
 const open=b.getAttribute('aria-expanded')==='false';
 for(const btn of box.querySelectorAll('[data-cp-term]'))btn.setAttribute('aria-expanded',String(btn===b&&open));
 let note=box.nextElementSibling;
 if(!note?.classList.contains('cpNote')){
  note=document.createElement('span');note.className='cpNote';
  note.setAttribute('role','status');
  box.after(note);
 }
 note.hidden=!open;
 note.textContent=open?b.textContent+'　'+explainTerm(+b.dataset.cpTerm,b.textContent):'';
 if(open){
  const d=box.closest('dialog');
  const bottom=d?d.getBoundingClientRect().bottom:window.innerHeight;
  if(note.getBoundingClientRect().bottom>bottom-8)note.scrollIntoView({block:'nearest'});
 }
}
if(typeof document!=='undefined')document.addEventListener('click',e=>{
 const next=e.target.closest?.('button.cpNext');
 if(next){
  e.stopPropagation();toggleHint(next);
  const hint=next.closest('.quiz [data-hint-box]');
  if(hint&&next.getAttribute('aria-expanded')==='true'){
   // The second clue replaces its reveal button. The main summary closes both.
   const second=next.nextElementSibling;
   second.tabIndex=-1;
   second.focus({preventScroll:true});
   hint.scrollIntoView({block:'nearest'});
  }
  return;
 }
 const b=e.target.closest?.('[data-cp-term]');
 if(!b)return;
 e.stopPropagation();toggle(b);
},true);
const api={meanings,sidebar,brief,review,inline,hint,feedback,phrase,sample,resetHint,proofParts};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else window.CatPlainView=api;
})();

;
