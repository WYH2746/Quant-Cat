/* 橘港日报. The first and second facts are sound. The third needs editing.
   Facts are assigned to reporters independently of the repair choices. */
(()=>{
'use strict';
const rows=window.CatEdits,bank=new Map();
const names=['阿橘','栗子','墨点'];
const islands=['全部七岛','入职大厅','海盗码头','星盘学院','概率鱼市','潮汐灯塔','期权交易所','算法机房'];
const filters={all:'全部稿件',new:'待校对',again:'再练一次',printed:'已刊登',mistakes:'主线错题'};
const storage='quant-cat.press.v1',pending=new Map();
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const face=(i,m)=>'<span aria-hidden="true" class="newsCat" '+(window.CatPressArt?
 'style="--nc:'+m*50+'%;--nr:'+i*50+'%"':window.CatPaper.tile('press-'+i+'-'+m))+'></span>';
const opt=(k,v)=>'<option value="'+k+'">'+escape(v)+'</option>';
const shuffled=a=>{
 const b=a.slice();
 for(let i=b.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];
 }
 return b;
};
let state=new Map(),sound=()=>{},mistakes=()=>[];
// Status is per question. A printed issue never disappears on a retry.
const printed=k=>['printed','review'].includes(state.get(k));
const again=k=>['again','review'].includes(state.get(k));
function load(){
 try{
  const raw=JSON.parse(localStorage.getItem(storage));
  state=new Map(Object.entries(raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{}).filter(([k,v])=>bank.has(k)&&['again','review','printed'].includes(v)));
 }catch{/* Storage may be blocked. Continue with the last in-memory state. */}
 pending.forEach((v,k)=>state.set(k,v));
}
function refresh(){
 const all=[...bank.keys()],count=all.filter(printed).length,repeat=all.filter(again).length;
 for(const t of document.querySelectorAll('[data-press-total]'))t.textContent=count+' / '+bank.size;
 for(const t of document.querySelectorAll('[data-press-intro]')){
  t.title=repeat?'待复查 '+repeat+' 篇':'漫画找错';
  t.querySelector('strong').hidden=!count;
 }
 for(const b of document.querySelectorAll('[data-news-lesson]'))stamp(b);
 document.querySelector('dialog.newsroom[open]')?.dispatchEvent(new Event('press-sync'));
}
function record(k,finished,clean){
 load();const first=finished&&!printed(k);
 const v=finished&&clean?'printed':finished||printed(k)?'review':'again';
 pending.set(k,v);state.set(k,v);
 try{
  localStorage.setItem(storage,JSON.stringify(Object.fromEntries(state)));
  pending.clear();
 }catch{/* Pending records are included in the next attempt to save. */}
 refresh();
 if(first)sound([523,659,784,1047]);
}
function start(questions,ring,wrong){
 for(const q of questions)if(rows[q.key])bank.set(q.key,q);
 sound=ring;mistakes=wrong;load();
 if(window.CatPressArt)document.documentElement.style.setProperty('--news-sheet','url("'+window.CatPressArt+'")');
 window.addEventListener('storage',e=>{if(e.key===storage||e.key===null){load();refresh()}});
 document.addEventListener('click',e=>{if(e.target.closest('[data-press-door]'))open()});
}
function door(){
 const ids=[...bank.keys()],n=ids.filter(printed).length,review=ids.filter(again).length;
 return '<button data-press-door data-press-intro class="pressDoor" title="'+(review?'待复查 '+review+' 篇':'漫画找错')+'">'+face(1,0)+'<span><b>漫画找错</b>'+
  '<strong'+(n?'':' hidden')+'>✎ <span data-press-total>'+n+' / '+bank.size+'</span></strong></span></button>';
}
function stamp(b){
 const k=b.dataset.newsLesson;
 b.title=again(k)?'再练一次':printed(k)?'已刊登':'漫画找错';
}
function attach(host,q,d){
 if(!bank.has(q.key)||document.querySelector('dialog.newsroom[open]'))return;
 const b=document.createElement('button');
 b.dataset.newsLesson=q.key;
 b.innerHTML='<span class="newsTrio">'+face(0,0)+face(1,0)+face(2,0)+'</span><span>漫画找错</span>';
 stamp(b);b.onclick=()=>open(q.key,d);host.append(b);
}
function feedback(host,q){
 if(!bank.has(q.key))return;
 const b=document.createElement('button');
 b.className='pressTry';b.innerHTML=face(2,0)+'漫画找错';
 b.dataset.pressTry=q.key;
 b.onclick=()=>open(q.key);
 host.append(b);
}
function open(single,parent){
 if(document.querySelector('dialog.newsroom[open]'))return;
 load();
 const d=window.CatStudy.pop('橘港日报 · 漫画找错','newsroom','<div class="pressBody"></div>');
 const root=d.querySelector('.pressBody'),$=s=>root.querySelector(s);
 const keys=[...bank.keys()];
 let chapter=0,filter='all',r;
 const menu='<div class="newsFilters"><select data-news-island aria-label="选择报社区域">'+islands.map((v,i)=>opt(i,v)).join('')+'</select>'+
 '<select data-news-filter aria-label="选择稿件状态">'+Object.entries(filters).map(([i,v])=>opt(i,v)).join('')+'</select>'+
 '<select data-news-key aria-label="选择漫画题目"></select></div>';
 root.innerHTML=(single?'':menu)+'<div class="pressStage"></div>'+
 '<div class="newsFoot"><small data-press-save></small><b>已刊登 <span data-press-total></span></b></div>';
 const stage=$('.pressStage');
 const pool=()=>{
  const review=new Set(mistakes());
  return keys.filter(k=>window.CatDifficulty?.allows(k)!==false&&(!chapter||bank.get(k).ch===chapter)&&
   (filter==='all'||(filter==='mistakes'?review.has(k):filter==='again'?again(k):filter==='new'?!printed(k):printed(k))));
 };
 function focus(el){
  if(!el)return;
  el.focus({preventScroll:true});
  const rect=el.getBoundingClientRect(),top=d.querySelector('.studyHeading').getBoundingClientRect().bottom+7;
  const end=d.getBoundingClientRect().bottom-14;
  if(rect.top<top||rect.bottom>end)d.scrollTop+=Math.min(rect.top-top,rect.bottom-end);
 }
 function sync(){
  $('[data-press-save]').textContent=pending.size?'记录暂存在本页，下一次会重试保存。':'';
  $('[data-press-total]').textContent=keys.filter(printed).length+' / '+keys.length;
  const issue=$('[data-news-saved]');
  if(issue)issue.hidden=!printed(r.id)||r.done;
  if(single)return;
  const sel=$('[data-news-key]'),list=pool();
  if(r&&!list.includes(r.id))list.unshift(r.id);
  sel.innerHTML=list.length?list.map(k=>opt(k,(again(k)?'↻ ':printed(k)?'✓ ':'')+k+' · '+bank.get(k).title)).join(''):opt('','暂无稿件');
  sel.disabled=!list.length;
  if(r)sel.value=r.id;
  const next=$('[data-news-next]');
  if(next){
   const other=list.some(k=>k!==r.id);
   next.textContent=other?'下一篇 →':'看全部稿件';
   next.dataset.all=String(!other);
  }
 }
 function choose(){
  const list=pool();
  turn(filter==='all'?list.find(k=>!printed(k))||list[0]:list[0],filter==='printed');
 }
 function allIssues(){
  chapter=0;filter='all';
  $('[data-news-island]').value='0';$('[data-news-filter]').value='all';
  choose();
 }
 function next(){
  const at=keys.indexOf(r.id),eligible=new Set(pool());
  const id=keys.slice(at+1).concat(keys.slice(0,at)).find(k=>eligible.has(k));
  if(id)turn(id,filter==='printed');else allIssues();
 }
 function frame(i){
  const {row,order,actors,seen,found,done}=r;
  const fact=order[i],actor=actors[i],bad=fact===4,selected=found&&bad;
  const checked=!bad&&(seen.has(fact)||found);
  const mood=done?2:selected?1:checked?2:0;
  const seal=selected?(done?'✓ 已改好':'✎ 待修改'):checked?'✓ 成立':'';
  return '<span class="newsPortrait">'+face(actor,mood)+'<b>'+names[actor]+'</b></span>'+
   '<span class="speechPaper"><span class="newsLine">'+escape(row[done&&bad?5:fact])+'</span></span>'+
   '<span class="newsNo">'+(i+1)+'</span><span class="newsSeal">'+seal+'</span>';
 }
 function drawFrames(){
  const frames=[...stage.querySelectorAll('[data-news-frame]')];
  frames.forEach((b,i)=>{
   const k=r.order[i];
   b.innerHTML=frame(i);
   b.setAttribute('aria-pressed',String(r.active===i));
   b.classList.toggle('flagged',k===4&&r.found&&!r.done);
   b.classList.toggle('sound',r.done||k!==4&&(r.seen.has(k)||r.found));
  });
  $('.newsDirections').textContent=r.done?'校对完成':r.found?'选出正确改法':'哪句话错了？';
 }
 function turn(id,read=false){
  if(!id){
   r=null;stage.innerHTML='<div class="newsBlank">'+face(2,2)+'<b>这里暂时没有稿件</b><button data-news-reset>看全部稿件</button></div>';
   sync();d.scrollTop=0;return;
  }
  const q=bank.get(id);
  document.dispatchEvent(new CustomEvent('quant-card-open',{detail:id}));
  // Shuffle speakers separately so their expressions never give the answer away.
  r={id,q,row:rows[id],order:shuffled([0,2,4]),actors:shuffled([0,1,2]),options:shuffled([5,6]),
   seen:new Set(),active:-1,found:read,done:read,clean:true,miss:false};
  stage.innerHTML='<details class="newsPrompt" open><summary>'+id+'　'+escape(q.title)+'</summary><p>'+escape(q.q)+'</p></details>'+
   '<div class="newsHead"><b class="newsDirections"></b><button data-news-saved hidden>翻看刊物</button></div>'+
   '<div class="panels3" role="group" aria-label="三位小记者的说法">'+[0,1,2].map(i=>'<button data-news-frame="'+i+'"></button>').join('')+'</div>'+
   '<div class="newsRuling" role="status" tabindex="-1" hidden></div><div class="newsCut" hidden></div>'+
   '<div class="newsPrint" hidden></div>'+
   '<div class="newsActions"><button data-news-back>'+(parent?'回到漫画':single?'回到原题':'回海图')+'</button>'+
    '<button data-news-proof>看完整推导</button><button data-news-reset-line hidden>再校一次</button>'+
    (single?'':'<button data-news-next class="studyGo">下一篇 →</button>')+'</div>';
  drawFrames();
  if(read)published(false);
  sync();
  d.scrollTop=0;$('.newsPrompt summary').focus({preventScroll:true});
 }
 function assisted(){
  if(!r.clean)return;
  r.clean=false;record(r.id,false,false);
 }
 function ruling(label,why,reveal=true){
  const b=$('.newsRuling');
  b.hidden=false;b.innerHTML='<b>'+escape(label)+'</b> '+escape(why);
  if(reveal)focus(b);
 }
 function published(reveal){
  r.done=r.found=true;
  r.active=r.order.indexOf(4);
  const {row}=r;
  drawFrames();
  $('.newsCut').hidden=true;
  $('[data-news-saved]').hidden=true;
  $('[data-news-reset-line]').hidden=false;
  const out=$('.newsPrint');
  out.hidden=false;
  out.innerHTML='<div><b>✓ 已刊登</b></div>'+
    '<details><summary>对照改前和改后</summary><del>'+escape(row[4])+'</del><ins>'+escape(row[5])+'</ins></details>'+
    '<button data-news-export class="studyGo">保存小报</button>';
  r.quiz=shuffled([0,1,2,3]);
  out.insertAdjacentHTML('beforeend','<details class="newsReview"><summary>再做一遍原题</summary><p>'+escape(r.q.q)+'</p><div>'+
   r.quiz.map((id,j)=>'<button data-news-test="'+j+'" aria-pressed="false"><b>'+('ABCD'[j])+'</b><span>'+escape(r.q.options[id])+'</span></button>').join('')+
   '</div><div class="newsVerdict" role="status" tabindex="-1" hidden></div></details>');
  out.querySelector('.newsReview').ontoggle=e=>{if(e.target.open&&d.open)focus(e.target.querySelector('summary'))};
  ruling('改稿理由',row[7],false);
  if(reveal)focus(out.querySelector('button'));
 }
 function testOriginal(b){
  const id=r.quiz[+b.dataset.newsTest];
  const why=id?window.CatClues?.[r.id]?.[id-1]||r.q.hint:r.q.explain;
  const box=$('.newsVerdict');
  for(const a of root.querySelectorAll('[data-news-test]'))a.setAttribute('aria-pressed',String(a===b));
  b.classList.add(id?'newsNope':'newsYes');
  box.hidden=false;
  const review=!id&&window.CatPlainView?.review(r.id,why,'cpProof');
  box.innerHTML=face(r.actors[r.active],id?1:2)+'<div><b>'+(id?'再想想这一步':'答对啦！')+'</b>'+(review||'<p>'+escape(why)+'</p>')+'</div>';
  if(!id)window.CatZoom?.attach(box.querySelector('p'),r.q,true);
  focus(box);
 }
 function inspect(i){
  const f=r.order[i];
  r.active=i;
  if(f!==4||r.done){
   if(!r.found)assisted();
   r.seen.add(f);
   drawFrames();
   ruling(names[r.actors[i]]+(f===4?' · 改稿理由':r.found?' · 这句成立':' · 这句成立，再找找'),r.row[f===4?7:f+1]);
   return;
  }
  r.found=true;
  drawFrames();
  $('.newsRuling').hidden=true;
  const box=$('.newsCut');
  box.hidden=false;
  if(!r.miss)box.innerHTML='<b tabindex="-1">第 '+(i+1)+' 格抓到了！帮'+names[r.actors[i]]+'改一句</b><div>'+
   r.options.map((f,j)=>'<button data-news-fix="'+j+'"><b>'+('AB'[j])+'</b>'+escape(r.row[f])+'</button>').join('')+'</div>'+
   '<p role="status" tabindex="-1" hidden></p>';
  focus(box.firstElementChild);
  const rect=box.getBoundingClientRect();
  d.scrollTop+=Math.max(0,Math.min(rect.bottom-d.getBoundingClientRect().bottom+15,rect.top-d.querySelector('.studyHeading').getBoundingClientRect().bottom-10));
 }
 function amend(b){
  if(r.options[Number(b.dataset.newsFix)]===5){
   record(r.id,true,r.clean);
   published(true);
  }else{
   r.miss=true;assisted();
   b.classList.add('inkBlot');b.setAttribute('aria-disabled','true');
   const why=$('.newsCut p');
   why.hidden=false;why.textContent='这条改法还不对。想想看，'+r.row[7];
   focus(why);
  }
 }
 root.onclick=e=>{
  const b=e.target.closest('button');
  if(!b||b.getAttribute('aria-disabled')==='true'||b.closest('[hidden]'))return;
  const t=b.dataset;
  if('newsReset'in t)allIssues();
  else if('newsFrame'in t)inspect(+t.newsFrame);
  else if('newsFix'in t&&!r.done)amend(b);
  else if('newsTest'in t&&r.done)testOriginal(b);
  else if('newsNext'in t)next();
  else if('newsSaved'in t)published(true);
  else if('newsResetLine'in t)turn(r.id);
  else if('newsBack'in t)d.close();
  else if('newsExport'in t)window.CatPaper.preview(r.q,[0,2,4].map(f=>r.actors[r.order.indexOf(f)]));
  else if('newsProof'in t){
   if(!r.done)assisted();
   if(parent?.open)d.close();
   const lesson=parent?.open?parent:window.CatStudy.lesson(r.q,null);
   window.CatStudy.showProof(lesson);
  }
 };
 d.addEventListener('press-sync',sync);
 if(single)turn(single);
 else{
  $('[data-news-island]').onchange=e=>{chapter=Number(e.target.value);choose()};
  $('[data-news-filter]').onchange=e=>{filter=e.target.value;choose()};
  $('[data-news-key]').onchange=e=>turn(e.target.value,filter==='printed');
  choose();
 }
 return d;
}
window.CatPress={start,door,attach,feedback,open};
})();

