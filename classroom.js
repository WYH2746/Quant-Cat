/* A short teach-back exercise. Self-assessment is entirely separate from grading.
   The player's own wording lives only in this tab, never in a save or URL. */
(()=>{
 'use strict';
 const lessons=window.CatTeach||{};
 const islands=['全部七岛','入职大厅','海盗码头','星盘学院','概率鱼市','潮汐灯塔','期权交易所','算法机房'];
 const saveKey='quant-cat.teach.v1',drafts=new Map(),pending=new Map();
 const html=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const say=(t,key)=>window.CatPlainView?.phrase(t,key)||html(t);
 const kitten=(mood=0)=>'<span class="pupil mood'+mood+'" aria-hidden="true"></span>';
 const questions=new Map();
 let rated=new Map(),ring=()=>{};
 function load(){
  try{
   const raw=JSON.parse(localStorage.getItem(saveKey));
   const entries=raw&&!Array.isArray(raw)&&typeof raw==='object'?Object.entries(raw):[];
   rated=new Map(entries.filter(([id,r])=>questions.has(id)&&(r==='clear'||r==='again')));
  }catch{/* Keep the last known state if read access fails. */}
  pending.forEach((r,id)=>rated.set(id,r));
 }
 function save(id,r){
  pending.set(id,r);load();
  try{
   localStorage.setItem(saveKey,JSON.stringify(Object.fromEntries(rated)));
   pending.clear();
  }catch{/* Pending changes remain usable and will be retried on the next rating. */}
  update();
 }
 const count=(ids,r)=>ids.filter(id=>rated.get(id)===r).length;
 function tally(){
  const ids=[...questions.keys()];
  const clear=count(ids,'clear');
  return '<b>小猫举爪</b>'+
   '<strong'+(clear?'':' hidden')+'>★ 讲清 '+clear+' / '+ids.length+'</strong>';
 }
 function door(){
  if(!questions.size)return '';
  return '<button class="classDoor" data-class-door>'+kitten()+'<span data-class-tally>'+tally()+'</span></button>';
 }
 function update(){
  for(const t of document.querySelectorAll('[data-class-tally]'))t.innerHTML=tally();
  for(const b of document.querySelectorAll('[data-teach]'))badge(b);
  for(const d of document.querySelectorAll('dialog.classroom[open]'))d.dispatchEvent(new Event('teach-sync'));
 }
 function badge(b){
  const r=rated.get(b.dataset.teach);
  b.classList.toggle('taught',r==='clear');
  b.querySelector('.pupil').className='pupil mood'+(r==='clear'?3:r==='again'?1:0);
  b.title='小猫举爪 · '+(r==='clear'?'已讲清，可以重温':r==='again'?'再讲一次':'把思路讲给阿橘听');
 }
 function attach(host,q){
  if(!host||!questions.has(q.key)||document.querySelector('dialog.classroom[open]'))return;
  const b=document.createElement('button');
  b.dataset.teach=q.key;
  b.innerHTML=kitten()+'<span>小猫举爪</span>';
  badge(b);
  b.onclick=()=>open(q.key);
  host.append(b);
 }
 function start(bank,sound){
  for(const q of bank)if(lessons[q.key])questions.set(q.key,q);
  ring=sound;load();
  window.addEventListener('storage',e=>{
   if(e.key===saveKey||e.key===null){load();update()}
  });
 }
 function open(key){
  load();
  const fixed=questions.has(key),parent=document.querySelector('.hasEpisode[open]');
  const d=window.CatStudy.pop('小猫举爪','classroom','<div class="classBody"></div>');
  const box=d.querySelector('.classBody'),$=s=>box.querySelector(s);
  let ch=0,scope='all',id=null,revealed=false;
  const inputId=d.getAttribute('aria-labelledby')+'-thought';
  const group=()=>[...questions.keys()].filter(k=>(!ch||questions.get(k).ch===ch)&&(fixed||window.CatDifficulty?.allows(k)!==false));
  const inScope=k=>scope==='all'||(scope==='new'?!rated.has(k):rated.get(k)===scope);
  const list=()=>group().filter(inScope);
  const first=ids=>ids.find(k=>rated.get(k)==='again')||ids.find(k=>!rated.has(k))||ids[0];
  const tools=fixed?'':`<div class="classFilters">
   <select data-teach-ch aria-label="选择岛屿">${islands.map((name,n)=>'<option value="'+n+'">'+name+'</option>').join('')}</select>
   <select data-teach-mode aria-label="按自评筛选"><option value="all">全部追问</option><option value="new">未自评</option><option value="again">想再练</option><option value="clear">已讲清</option></select>
   <select data-teach-q aria-label="选择题号"></select>
  </div>`;
  box.innerHTML=tools+'<div class="classMeta"></div><div class="classPage"></div>';
  const page=$('.classPage'),selector=$('[data-teach-q]');
  const status=k=>rated.get(k)==='clear'?'★ 已讲清':rated.get(k)==='again'?'想再练':'未自评';
  function refresh(){
   const ids=group();
   $('.classMeta').innerHTML='<b>★ 讲清 '+count(ids,'clear')+' / '+ids.length+'</b>'+(pending.size?'<span role="status">暂时只记在本页</span>':'');
   if(!fixed){
    // Pin the current page until the reader advances, even if it just left the filter.
    const visible=ids.filter(k=>k===id||inScope(k));
    selector.disabled=!visible.length;
    selector.innerHTML=visible.map(k=>'<option value="'+k+'">'+k+' · '+html(questions.get(k).title)+'</option>').join('')||'<option>暂时没有题目</option>';
    if(id)selector.value=id;
   }
   if(!id)return;
   $('[data-class-status]').textContent=status(id);
   const next=$('[data-class-next]');
   if(next)next.textContent=list().some(k=>k!==id)?'下一题 →':!inScope(id)?'看进度 →':'重新讲';
   if(revealed){
    for(const b of page.querySelectorAll('[data-rate]'))b.setAttribute('aria-pressed',String(b.dataset.rate===rated.get(id)));
    $('.classAsk .pupil').className='pupil mood'+(rated.get(id)==='clear'?3:2);
   }
  }
  function focus(el){
   el.focus({preventScroll:true});
   const top=d.querySelector('.studyHeading').getBoundingClientRect().bottom+8;
   const rect=el.getBoundingClientRect(),bottom=d.getBoundingClientRect().bottom-8;
   if(rect.top<top||rect.bottom>bottom)d.scrollTop+=Math.min(rect.top-top,rect.bottom-bottom);
  }
  function turn(k,focusPage=true){
   id=k;revealed=false;
   d.scrollTop=0;
   if(!id){
    page.innerHTML='<div class="classEmpty">'+kitten(3)+'<h3>'+(!group().length?'本章没有符合难度的追问。':scope==='new'?'这一组都自评过啦！':scope==='again'?'这组没有要重讲的题啦！':'这一组还没有讲清的题。')+'</h3><button class="studyGo" data-class-all>看全部追问</button></div>';
    refresh();if(focusPage)focus($('[data-class-all]'));return;
   }
   const q=questions.get(id),[ask,hint]=lessons[id];
   // Opening a follow-up may reveal a crucial assumption. Respect independent review.
   document.dispatchEvent(new CustomEvent('quant-card-open',{detail:id}));
   page.innerHTML=`<details open class="classStem">
    <summary><span>${id} · ${html(q.title)}</span><small data-class-status></small></summary><p>${html(q.q)}</p>
   </details>
   <section class="classAsk" tabindex="-1">
    ${kitten()}<div class="classBubble"><b>阿橘举爪</b><p>${say(ask,id)}</p></div>
   </section>
   <div class="classHint" hidden>${window.CatManga.seal('light')}<div><b>往这儿想</b><p>${say(hint,id)}</p></div></div>
   <section class="classTry">
    <label for="${inputId}">换你当老师</label>
    <textarea rows="2" id="${inputId}" maxlength="1200" placeholder="写下你的解释（草稿不保存）"></textarea>
   </section>
   <div class="classSteps">
    <button data-class-hint aria-expanded="false">给点提示</button>
    <button data-class-show class="studyGo">看示范回答 ↓</button>
   </div>
   <div class="classSample" hidden></div>
   <div class="classEnd">
    <button data-class-back>${fixed?(parent?'回到讲解':'回到题目'):'回到海图'}</button>
    ${parent?'':'<button data-class-manga>原题漫画</button>'}
    ${fixed?'':'<button class="studyGo" data-class-next>下一题 →</button>'}
   </div>`;
   const field=$('textarea');
   field.value=drafts.get(id)||'';
   field.oninput=()=>field.value?drafts.set(k,field.value):drafts.delete(k);
   refresh();
   if(focusPage)$('summary').focus({preventScroll:true});
  }
  function show(){
   const sample=$('.classSample');
   revealed=true;
   sample.hidden=false;
   sample.innerHTML=`<div class="classReply" tabindex="-1">
    <div><div class="teachHead"><b>可以这样讲</b><button type="button" data-class-repeat>遮住再讲</button></div>
    ${window.CatPlainView?.sample(lessons[id][2],id)||'<p>'+html(lessons[id][2])+'</p>'}</div>${window.CatManga.face(questions.get(id).ch,3)}
   </div>
   <div class="classRates"><button data-rate="again">想再练</button><button data-rate="clear">★ 讲清了</button></div>`;
   $('.classHint [data-cp-term][aria-expanded=true]')?.click();
   $('.classHint').hidden=true;
   $('[data-class-hint]').setAttribute('aria-expanded','false');
   $('[data-class-hint]').textContent='给点提示';
   $('.classSteps').hidden=true;
   $('.classTry').hidden=!$('textarea').value.trim();
   refresh();focus($('.classReply'));
   const gap=$('.classEnd').getBoundingClientRect().bottom-d.getBoundingClientRect().bottom+14;
   if(gap>0)d.scrollTop+=Math.min(gap,Math.max(0,$('.classReply').getBoundingClientRect().top-d.querySelector('.studyHeading').getBoundingClientRect().bottom-8));
  }
  function next(){
   const ids=list();
   const after=ids.find(k=>questions.get(k).index>questions.get(id).index);
   turn(after||ids[0]);
  }
  d.addEventListener('teach-sync',()=>{
   if(!id&&list().length)turn(first(list()),false);else refresh();
  });
  if(!fixed){
   $('[data-teach-ch]').onchange=e=>{ch=+e.target.value;turn(first(list()),false)};
   $('[data-teach-mode]').onchange=e=>{scope=e.target.value;turn(first(list()),false)};
   selector.onchange=()=>turn(selector.value,false);
  }
  box.onclick=e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return;
   const a=b.dataset;
   if('classBack' in a)d.close();
   else if('classManga' in a){
    const lesson=window.CatStudy.originalComic(questions.get(id));
    lesson.querySelector('.returnQ').textContent='回到小猫举爪';
   }else if('classAll' in a){
    if(!group().length){ch=0;$('[data-teach-ch]').value='0'}
    $('[data-teach-mode]').value=scope='all';turn(first(list()));
   }else if('classHint' in a){
    const hint=$('.classHint');
    if(!hint.hidden)hint.querySelector('[data-cp-term][aria-expanded=true]')?.click();
    hint.hidden=!hint.hidden;
    b.setAttribute('aria-expanded',String(!hint.hidden));
    b.textContent=hint.hidden?'给点提示':'收起提示';
    $('.classAsk .pupil').className='pupil mood'+(hint.hidden?0:1);
    if(!hint.hidden){hint.tabIndex=-1;focus(hint)}
   }else if('classShow' in a)show();
   else if('classRepeat' in a){
    // Keep the student's own words and rating. Only the demonstration is removed.
    revealed=false;
    $('.classAsk [data-cp-term][aria-expanded=true]')?.click();
    $('.classSample').hidden=true;
    $('.classSample').replaceChildren();
    $('.classTry').hidden=false;
    $('.classSteps').hidden=false;
    $('.classAsk .pupil').className='pupil mood0';
    focus($('.classAsk'));
   }else if(a.rate&&revealed){
    const fresh=rated.get(id)!==a.rate;
    save(id,a.rate);
    if(fresh&&a.rate==='clear')ring([659,784,988]);
    focus(b);
    const gap=$('.classEnd').getBoundingClientRect().bottom-d.getBoundingClientRect().bottom+14;
    if(gap>0)d.scrollTop+=Math.min(gap,Math.max(0,b.getBoundingClientRect().top-d.querySelector('.studyHeading').getBoundingClientRect().bottom-8));
   }else if('classNext' in a)next();
  };
  turn(fixed?key:first(list()),false);
 }
 document.addEventListener('click',e=>{
  if(e.target.closest('[data-class-door]'))open();
 });
 window.CatClassroom={start,door,attach,open};
})();
