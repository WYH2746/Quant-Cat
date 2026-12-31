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
