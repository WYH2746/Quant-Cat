(()=>{const s=document.createElement("style");s.textContent="/* The solution remains on its page even when the optional puzzle is closed. */\n.study .reading h3{flex-wrap:wrap;gap:6px}\ndialog.study button[data-story-puzzle]{margin-left:auto;padding:3px 9px 3px 5px;background:#354465;color:#ffedb3;border-color:#253752;font-size:14px;min-height:35px}\ndialog.study button[data-story-puzzle].lit{background:#16565b;color:#dcfff1}\n[data-story-puzzle] .inkToken{width:24px;border-radius:5px;box-shadow:none}\ndialog.study [data-puzzle-album]{display:flex;width:100%;background:linear-gradient(105deg,#1b545b,#25395c);border-color:#549894;color:#baffec;margin-top:9px;padding:8px 13px;gap:12px;flex-wrap:wrap}\n[data-puzzle-album] .inkTile{width:34px;border-radius:7px;box-shadow:0 0 0 2px #84eacc}\n[data-puzzle-album] [data-photo-score]{margin-left:auto}\n[data-photo-score]{color:#fff1bc;font-size:14px;font-weight:700}\ndialog.study.proofTable,dialog.study.photoAlbum{width:min(690px,96vw);background:#122643;overflow-anchor:none}\n.proofBody,.photoBody{padding:12px 16px 16px;background:radial-gradient(#7097ca26 1px,transparent 1.2px) 0 0/9px 9px}\n.proofTopic,.proofMeters,.proofCoach,.proofFinish,.proofReward,.proofControls,.photoFilters{display:flex;align-items:center;gap:8px}\n.proofTopic{justify-content:space-between;font-size:16px;color:#ffe5a5;line-height:1.5;margin-bottom:9px}\n.proofTopic span{flex:none;color:#93ebdd;font-size:14px;font-weight:750}\ndialog.study .proofQuestion{max-height:25dvh;margin:0 0 10px;background:#20395b}\n.proofMeters{gap:4px}\n.proofMeters i{flex:1;height:7px;border:1px solid #6581a3;border-radius:6px;background:#223755}\n.proofMeters .lit{background:#73e9bf;border-color:#b0ffdb;box-shadow:0 0 6px #83ffe463}\n.proofCoach{margin:12px 1px 7px;gap:14px;color:#ffedce;font-weight:bold;font-size:15px}\n.proofPortrait{width:59px;flex:none;overflow:hidden;border-radius:13px;box-shadow:0 0 0 2px #ffd893,0 4px #66516b;transform:rotate(-4deg)}\ndialog.study .proofCoach p{background:#543c54;border:1px solid #b98085;border-radius:12px;padding:9px 13px;position:relative}\n.proofCoach p::before{content:\"\";position:absolute;top:calc(50% - 7px);left:-8px;border:1px solid #b98085;border-top:0;border-right:0;width:12px;height:12px;background:#543c54;transform:rotate(45deg)}\n.proofSteps,.proofDeck{display:grid;gap:8px;grid-template-columns:minmax(0,1fr)}\n.proofSteps:not(:empty){margin-top:13px}\n.proofDeck:not(:empty){margin-top:13px;padding-top:11px;border-top:2px dashed #7696b980}\ndialog.study .proofPiece{display:grid;grid-template-columns:25px minmax(0,1fr);align-items:start;gap:9px;padding:10px 12px 12px;border:1.5px solid #eacb8d;box-shadow:inset 0 -3px #dfba86,0 2px 0 #091731;border-radius:10px;color:#262946;background:#fff4d8;line-height:1.67;text-align:left;font-size:16px;font-weight:520;white-space:pre-line;overflow-wrap:anywhere}\n.proofPiece>span:first-child{display:grid;place-items:center;background:#564660;color:#fff1ba;border-radius:6px;line-height:25px;min-height:25px;font-weight:800;font-size:15px}\ndialog.study .proofPiece.placed{border-color:#458e8d;background:#173f50;color:#dcfff4;box-shadow:0 2px #091731}\n.proofPiece.placed>span{background:#7ae3c5;color:#0e3841}\ndialog.study .proofPiece.later{background:#f7e3e6;border-color:#f0a3ab;box-shadow:inset 0 -3px #e4aeb0}\ndialog.study .proofPiece.suggested{background:#ceffeb;border-color:#24aa8e;box-shadow:0 0 0 3px #7ef0bc}\n.proofAside{font-size:14px;color:#ffd4b9;margin:0 4px}\n.proofControls,.proofReward{justify-content:space-between;margin-top:15px;flex-wrap:wrap}\ndialog.study .proofControls button{padding:7px 10px;flex:1 0 max-content;font-size:14px}\ndialog.study [data-proof-hint]{background:#694653;color:#ffefba;border-color:#c28986}\ndialog.study [data-proof-exit]{flex:0 0 auto}\ndialog.study .photoText:empty{display:none}\ndialog.study .photoText{color:#b8d0ec;font-size:14px;margin:12px 0 0}\n.proofFinish{background:#164c4b;border:2px solid #dba168;border-radius:11px;box-shadow:0 3px #82533f;margin:13px 0 10px;padding:10px 14px;gap:14px;color:#ffefbc;font-weight:700;font-size:17px}\n.proofFinish>.inkTile{width:56px;border-radius:11px;box-shadow:0 0 0 2px #ffd780}\n.proofFinish strong{display:block;color:#9effd7;font-size:14px}\n.studyTools [data-story-puzzle]{background:#1b5058;color:#b3ffde;border-color:#478b85;padding:4px 10px 4px 6px;min-height:41px}\n.studyTools [data-story-puzzle].lit{background:#3f4555;color:#ffe099;border-color:#ad9064}\n@media(max-width:600px){\n .mainq .studyTools{gap:6px}\n .mainq .studyTools button{font-size:14px;gap:4px;padding:4px 7px;min-height:41px}\n .mainq .studyTools .withComic{padding-left:4px}\n .mainq .studyTools .withComic .inkTile{width:28px}\n}\n@media(max-width:370px){\n .mainq .studyTools button{font-size:13px;padding:4px 6px}\n .mainq .studyTools .inkToken{display:none}\n}\n.proofFinal{color:#baffeb;font-weight:700;padding:5px}\n.proofReward .studyGo{flex:1}\n.proofTable [hidden]{display:none!important}\n.photoArt{position:relative;border:4px solid #fff0c8;box-shadow:0 4px #b9895d,0 7px #0c182f;border-radius:9px;overflow:hidden;background:#26455c;aspect-ratio:1672/941}\n.photoArt::before,.photoArt::after,.photoGrid{position:absolute;inset:0}\n.photoArt::before,.photoArt::after{content:\"\";background:url(graduation.webp) center / 100% 100% no-repeat}\n.photoArt::before{filter:grayscale(1)}\n.photoArt::after{clip-path:var(--lit-area,inset(100%))}\n.photoGrid{z-index:1;display:grid;grid-template-columns:repeat(29,minmax(0,1fr));grid-template-rows:repeat(16,minmax(0,1fr))}\n.photoGrid i:not(.lit){background:#152a4abe;box-shadow:inset 1px 1px #bcd5ff24}\n.photoGrid .newTile{outline:2px solid #ffe58e;box-shadow:0 0 20px 4px #ffe58e;z-index:1}\n.photoFilters{margin-top:12px}\n.photoFilters select{padding:9px 5px;min-width:0;flex:1;color:#fff5dd;background:#223d63;border:1px solid #6885ad;border-radius:8px;font:inherit;font-size:15px;min-height:41px}\n.photoFilters button{flex:none}\ndialog.study .photoBack{display:flex;margin:14px auto 0}\n@media(prefers-reduced-motion:no-preference){\n .proofSteps .placed:last-child,.proofPrize:not(:empty){animation:proof-in .24s ease-out}\n .newTile{animation:light-photo 1s ease-out 2}\n @keyframes light-photo{50%{box-shadow:0 0 9px 2px #ffe16f;outline-color:white}}\n @keyframes proof-in{from{opacity:.4;transform:translateY(5px)}to{opacity:1;transform:none}}\n}\n@media(max-width:500px){\n .proofBody,.photoBody{padding:9px 9px 12px}\n .proofPortrait{width:45px}\n dialog.study .proofPiece{padding:8px 9px 10px;font-size:15px;gap:7px}\n dialog.study .proofReward button{font-size:14px;padding:7px}\n dialog.study .proofControls button{padding:7px;font-size:13px}\n dialog.study [data-puzzle-album]{font-size:14px;gap:7px;padding:7px}\n [data-puzzle-album] .inkTile{width:28px}\n [data-puzzle-album] strong,[data-puzzle-album] [data-photo-score]{font-size:12px}\n .study .reading h3{font-size:16px}\n}\n@media(max-width:355px){.readActions [data-story-puzzle] .inkToken{display:none}.proofFinish{font-size:15px}.photoFilters select{font-size:14px}}\n.hasEpisode.study{overflow-anchor:none}\n.hasEpisode :is(.inkStory,.comicPanel,.experimentBox,.reading):focus{outline:none}\n@media(max-height:530px) and (orientation:landscape){\n .study.drawing{max-height:99dvh}\n .drawing .studyHeading{padding:3px 8px}\n .drawing .promptBox{padding:3px 9px;margin:3px 6px;max-height:31dvh}\n .drawing .inkTools{width:auto}\n .drawing .inkTools button:not([data-tool=size]) span,.drawing .inkOps button span{display:none}\n .drawing .inkTools,.drawing .inkColors,.drawing .inkOps{gap:4px}\n .drawing .inkBar{gap:5px 9px;margin:5px 6px;justify-content:space-evenly}\n .drawing .inkBar button:not([data-color]){min-width:34px;padding:4px 6px;min-height:35px}\n .drawing .inkColors button{width:26px;min-height:26px}\n .drawing .inkFrame{margin:0 6px;padding:4px}\n .drawing .inkFrame .paper{width:min(100%,calc((98dvh - 132px) * var(--ratio)))}\n .drawing .inkFoot{padding:5px 8px}\n .proofTable .studyHeading{padding:4px 8px}\n}\n@media(max-height:280px){.drawing .inkFrame .paper{width:min(100%,calc(54dvh * var(--ratio)))}}\n";document.head.append(s)})()
;
// Build one ordered set of cards from the original proof, retaining all punctuation
// and whitespace. Only Chinese sentence endings can be cuts, never decimal points,
// factorials, or punctuation inside a quotation. Keep a question with its answer.
(() => {
  'use strict';
  // These long proofs have natural case boundaries that matter more than length.
  // Use sentence numbers only while the original sentence count still matches.
  const cuts = {
    '2-39': [2, 6, 9, 12, 15, 18], // Weighings, conclusion, other branches.
    '2-55': [2, 4, 6, 8, 10, 12]   // Two rounds per card, then the vote and bound.
  };
  window.CatProofPieces = function ({ key, explain }) {
    const ends = [0];
    let quoted = false;
    for (let i = 0; i < explain.length; i++) {
      const ch = explain[i];
      if (ch === '“') quoted = true;
      if (ch === '”') quoted = false;
      if (quoted || !'。！'.includes(ch)) continue;
      while (i + 1 < explain.length && /\s/.test(explain[i + 1])) i++;
      ends.push(i + 1);
    }
    if (ends.at(-1) !== explain.length) ends.push(explain.length);
    const count = ends.length - 1;
    if (!count) return [];
    const plan = cuts[key];
    if (plan?.at(-1) === count) {
      return plan.map((end, i) => explain.slice(ends[plan[i - 1] ?? 0], ends[end]));
    }

    // For each prefix and number of cards keep the best grouping so far.
    // Prefer paragraph breaks, then balance the space the cards need on a phone.
    const best = Array.from({length: count + 1}, () => []);
    best[0][0] = { cost: 0, parts: [] };
    for (let end = 1; end <= count; end++) {
      for (let start = 0; start < end; start++) {
        const piece = explain.slice(ends[start], ends[end]);
        const text = piece.trim(), n = text.length;
        const penalty = (n - 38) ** 2 + 14 * Math.max(0, 19 - n) ** 2
          + 6 * Math.max(0, n - 76) ** 2 + (text.includes('\n') ? 2400 : 450);
        best[start].forEach(({ cost, parts }, k) => {
          if (k === 6 || cost + penalty >= (best[end][k + 1]?.cost ?? Infinity)) return;
          best[end][k + 1] = { cost: cost + penalty, parts: [...parts, piece] };
        });
      }
    }
    return best[count].slice(Math.min(3, count)).reduce((a, b) => a.cost <= b.cost ? a : b).parts;
  };
})();

;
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
;
