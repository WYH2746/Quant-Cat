/* Reassemble the published solution. This is a reading game, never a test
   of whether there is only one valid derivation. */
(()=>{
'use strict';
const storeKey='quant-cat.photo.v1', shelf=window.CatCollection(storeKey,window.CatEpisodes),solved=shelf.items;
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const face=(i,m)=>window.CatManga.face(i,m);
const chapters=['全部七岛','入职大厅','海盗码头','星盘学院','概率鱼市','潮汐灯塔','期权交易所','算法机房'];
const total=Object.keys(window.CatEpisodes).length;
let stored=true,bank;
function questions(){
 if(!bank){
  const seq=Array(8).fill(0);
  bank=JSON.parse(document.getElementById('bank').textContent);
  for(const q of bank){q.n=++seq[q.ch];q.key=q.ch+'-'+q.n}
 }
 return bank;
}
function refresh(){
 for(const el of document.querySelectorAll('[data-photo-score]'))el.textContent=solved.size+' / '+total;
 for(const el of document.querySelectorAll('[data-story-puzzle]')){
  el.classList.toggle('lit',solved.has(el.dataset.storyPuzzle));
  el.querySelector('b').textContent=solved.has(el.dataset.storyPuzzle)?'再拼一次':'拼推导';
 }
 document.querySelectorAll('.photoAlbum[open]').forEach(d=>d.dispatchEvent(new Event('sync-photo')));
}
window.addEventListener('storage',e=>{if(e.key===storeKey||e.key===null){shelf.load();refresh()}});
function earn(key){
 const fresh=!solved.has(key);
 stored=shelf.add(key);
 refresh();
 return fresh;
}
function shuffle(count){
 const ids=Array.from({length:count},(_,i)=>i);
 for(let i=count-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [ids[i],ids[j]]=[ids[j],ids[i]];
 }
 // Even a two-piece proof can begin with the first sentence in either position.
 if(count>2&&ids.every((i,j)=>i===j))ids.unshift(ids.pop());
 return ids;
}
function play(q){
 const parts=window.CatProofPieces(q),n=parts.length;
 const d=window.CatStudy.pop('阿橘的推导拼图','proofTable','<div class="proofBody"></div>');
 const box=d.querySelector('.proofBody');
 document.dispatchEvent(new CustomEvent('quant-card-open',{detail:q.key}));
 box.innerHTML=`<div class="proofTopic"><strong>${q.key} · ${escape(q.title)}</strong><span data-step-count></span></div>
 <details class="promptBox proofQuestion" open><summary>题目</summary><p>${escape(q.q)}</p></details>
 <div class="proofMeters" aria-hidden="true">${parts.map(()=>'<i></i>').join('')}</div>
 <div class="proofCoach"><span class="proofPortrait"></span><p role="status"></p></div>
 <div class="proofSteps"></div><div class="proofDeck"></div><div class="proofPrize"></div>
 <div class="proofControls"><button data-proof-undo>撤回一格</button><button data-proof-hint>给点提示</button><button data-proof-exit>返回</button></div>`;
 const $=s=>box.querySelector(s);
 const deck=$('.proofDeck'),steps=$('.proofSteps'),prize=$('.proofPrize');
 const undo=$('[data-proof-undo]'),hint=$('[data-proof-hint]'),prompt=$('.proofQuestion');
 let order,at,help,prior;
 function coach(msg,mood=1,who=0){
  $('.proofPortrait').innerHTML=face(who,mood);
  $('.proofCoach p').textContent=msg;
 }
 function focusOn(el){
  el.focus({preventScroll:true});
  const min=d.querySelector('.studyHeading').getBoundingClientRect().bottom+7;
  const max=d.getBoundingClientRect().bottom-9;
  const a=el.getBoundingClientRect();
  if(a.top<min||a.bottom>max)d.scrollTop+=a.top-min;
 }
 function show(){
  const done=at===n;
  $('[data-step-count]').textContent=at+' / '+n+' 格';
  box.querySelectorAll('.proofMeters i').forEach((m,i)=>m.classList.toggle('lit',i<at));
  undo.disabled=!at;undo.hidden=hint.hidden=done;
  if(!done)$('.proofCoach').hidden=false;
  steps.innerHTML=parts.slice(0,at).map((s,i)=>`<div class="proofPiece placed"><span>${i+1}</span><p>${escape(s)}</p></div>`).join('');
  deck.innerHTML=order.filter(i=>i>=at).map((i,j)=>`<button class="proofPiece" data-proof-card="${i}"><span>${'ABCDEF'[j]}</span><span>${escape(parts[i])}</span></button>`).join('');
  prize.replaceChildren();
  help=0;hint.textContent='给点提示';
  if(!done){
   coach(at?'下一步是哪张？':'按原讲解的顺序，哪张排第一？',at?3:0,at%2?q.ch:0);
   return;
  }
  const fresh=earn(q.key);
  $('.proofCoach').hidden=stored;
  if(!stored)coach('进度暂时只在本页有效。',1);
  prize.innerHTML=`<div class="proofFinish">${face(0,2)}<div><strong>${fresh?'毕业照点亮一格！':'推导复盘完成！'}</strong>${escape(window.CatEpisodes[q.key][7])}</div></div>
   <div class="proofFinal">答案　${escape(q.options[0])}</div>
   <div class="proofReward"><button data-see-photo class="studyGo">看毕业照 · ${solved.size} / ${total}</button><button data-remix>重拼</button></div>`;
  window.CatZoom?.puzzle(steps,prize,q);
  $('[data-see-photo]').onclick=()=>album(q.key,d);
  $('[data-remix]').onclick=reset;
  focusOn($('[data-see-photo]'));
 }
 function reset(){
  at=0;prior=null;order=shuffle(n);prompt.open=true;show();d.scrollTop=0;
  prompt.querySelector('summary').focus({preventScroll:true});
 }
 deck.onclick=e=>{
  const b=e.target.closest('button');if(!b||!deck.contains(b))return;
  const id=Number(b.dataset.proofCard);
  if(id!==at){
   if(prior)prior.classList.remove('later');
   b.classList.add('later');prior=b;
   const line='原讲解把这张放在第 '+(id+1)+' 格。';
   $('.proofCoach').hidden=true;
   deck.querySelector('.proofAside')?.remove();
   b.insertAdjacentHTML('afterend','<span class="proofAside" role="status" tabindex="-1">'+line+'</span>');
   const aside=b.nextElementSibling;
   const bottom=aside.getBoundingClientRect().bottom-d.getBoundingClientRect().bottom+10;
   if(bottom>0)d.scrollTop+=bottom;
   return;
  }
  at++;prior=null;show();
  if(at<n){
   const last=steps.lastElementChild;
   last.tabIndex=-1;focusOn(last);
   const min=d.querySelector('.studyHeading').getBoundingClientRect().bottom+8;
   if(deck.firstChild.getBoundingClientRect().bottom>d.getBoundingClientRect().bottom-8)
    d.scrollTop+=Math.max(0,last.getBoundingClientRect().top-min);
  }
 };
 undo.onclick=()=>{if(!at)return;at--;prior=null;show();focusOn(deck.querySelector('[data-proof-card="'+at+'"]'))};
 hint.onclick=()=>{
  const next=deck.querySelector('[data-proof-card="'+at+'"]');if(!next)return;
  $('.proofCoach').hidden=false;
  deck.querySelector('.proofAside')?.remove();
  if(!help++){
   coach(q.hint,3,q.ch);
   hint.textContent='指给我看';
   const el=$('.proofCoach');el.tabIndex=-1;focusOn(el);
  }else{
   next.classList.add('suggested');
   coach('这张为什么能接上？',3);
   focusOn(next);
  }
 };
 $('[data-proof-exit]').onclick=()=>d.close();
 reset();
}
// Reveal a compact patch around the central kitten first. Every solved ID
// contributes exactly one cell, regardless of the order chapters were played.
const positions=Array.from({length:29*16},(_,i)=>i);
const distance=i=>(i%29-14)**2+(Math.floor(i/29)-8)**2;
positions.sort((a,b)=>distance(a)-distance(b)||a-b);
function album(focus,origin=null){
 const d=window.CatStudy.pop('七岛毕业照','photoAlbum','<div class="photoBody"></div>');
 const box=d.querySelector('.photoBody'),$=s=>box.querySelector(s);
 const all=questions();
 box.innerHTML=`<div class="proofTopic"><strong>橘港的夏天</strong><span data-photo-score></span></div>
 <div class="photoArt" role="img"><div class="photoGrid"></div></div>
 <p class="photoText"></p>
 <div class="photoFilters"><select data-proof-ch aria-label="选择岛屿">${chapters.map((t,i)=>`<option value="${i}">${t}</option>`).join('')}</select>
 <select data-proof-mode aria-label="拼图进度"><option value="todo">还没拼</option><option value="done">已拼好</option><option value="all">全部题目</option></select></div>
 <div class="photoFilters"><select data-proof-q aria-label="选择推导题目"></select><button class="studyGo" data-start-puzzle>去拼图</button></div>
 <button class="photoBack" data-close-photo>返回</button>`;
 const chapter=$('[data-proof-ch]'),mode=$('[data-proof-mode]'),select=$('[data-proof-q]'),go=$('[data-start-puzzle]');
 if(solved.size===total)mode.value='done';
 function list(){
  const current=select.value;
  const rows=all.filter(q=>(!+chapter.value||+chapter.value===q.ch)&&(mode.value==='all'||solved.has(q.key)===(mode.value==='done')));
  select.innerHTML=rows.length?rows.map(q=>`<option value="${q.key}">${q.key} · ${escape(q.title)}</option>`).join(''):'<option>这一组暂时没有题目</option>';
  if(rows.some(q=>q.key===current))select.value=current;
  go.disabled=select.disabled=!rows.length;
 }
 function update(){
  const count=solved.size;
  $('[data-photo-score]').textContent=count+' / '+total;
  $('.photoArt').setAttribute('aria-label','阿橘和七位伙伴在码头的毕业合照，已点亮 '+count+' 格');
  const picked=positions[[...solved].indexOf(focus)];
  const revealed=new Set(positions.slice(0,count));
  // Keep a single desaturated background, then reveal one contiguous area.
  // The radial order guarantees that each occupied row is a single interval.
  const rows=[];
  for(let y=0;y<16;y++){
   const cells=Array.from({length:29},(_,x)=>x).filter(x=>revealed.has(y*29+x));
   if(cells.length)rows.push([cells[0],cells.at(-1)+1,y]);
  }
  const point=(x,y)=>x*100/29+'% '+y*100/16+'%';
  const polygon=rows.flatMap(([a,b,y])=>[point(b,y),point(b,y+1)])
    .concat(rows.reverse().flatMap(([a,b,y])=>[point(a,y+1),point(a,y)]));
  $('.photoArt').style.setProperty('--lit-area',count?'polygon('+polygon.join(',')+')':'inset(100%)');
  $('.photoGrid').innerHTML=positions.map((_,i)=>'<i class="'+(revealed.has(i)?'lit':'')+(i===picked&&count<total?' newTile':'')+'"></i>').join('');
  $('.photoText').textContent=(count===total?'毕业啦！八只猫猫在橘港等到了你。':'')+(stored?'':' 进度暂时只在本页有效。');
  list();
 }
 chapter.onchange=mode.onchange=list;
 go.onclick=()=>{
  const q=all.find(q=>q.key===select.value);
  if(!q)return;
  // Avoid a growing chain of nested puzzle and photo dialogs.
  if(origin?.open){d.close();origin.close()}
  play(q);
 };
 $('[data-close-photo]').onclick=()=>d.close();
 d.addEventListener('sync-photo',update);
 update();
}
function attach(d,q){
 const h=d.querySelector('#moreStudy')||d.querySelector('.readActions,.studyTools');if(!h||!window.CatEpisodes[q.key])return;
 const b=document.createElement('button');b.dataset.storyPuzzle=q.key;
 b.innerHTML=window.CatManga.seal('scroll')+'<b>'+(solved.has(q.key)?'再拼一次':'拼推导')+'</b>';
 b.classList.toggle('lit',solved.has(q.key));b.onclick=()=>play(q);h.append(b);
}
function door(){
 return `<button data-puzzle-album>${face(0,2)}<b>七岛毕业照</b><span data-photo-score>${solved.size} / ${total}</span></button>`;
}
window.CatPuzzle={door,attach,album};
})();