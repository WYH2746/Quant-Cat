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
