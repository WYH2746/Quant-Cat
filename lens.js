/* 小绘的猫爪图解. The plot and its keyboard controls share the same part IDs. */
(()=>{
'use strict';
const {parse,round,axis,types,numeric}=window.CatLensModel;
const {READ,STAR,AGAIN,PIN,journal}=window.CatZoomModel;
const boards=new Map(),bonus=new Map(),mainKey='quant-cat.lens.v1',bonusKey='quant-cat.lens.extra.v1';
let book,missed=()=>[],ring=()=>{};
const initBook=(keys,key)=>journal(keys,k=>localStorage.getItem(k),(k,v)=>localStorage.setItem(k,v),key);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const colors=['#f69b73','#63d8c6','#ffce59','#afa8ff','#88c6f4'];
const avatar=n=>'<span class="lnCat lnFace'+n+'" aria-hidden="true"></span>';
const letter=n=>'ABCDE'[n-1];
const extraId=q=>q.mentorKey||q.key;
for(const [id,row] of Object.entries(window.CatLensExtra||{})){
 const g=parse(row);if(g)bonus.set(id,g);
}
const other=initBook(bonus,bonusKey);
function start(bank,sound,wrong){
 for(const q of bank){
  const g=parse(window.CatLensRows?.[q.key]);if(!g)continue;
  boards.set(q.key,{q,g});
 }
 book=initBook(boards,mainKey);ring=sound;missed=wrong;
}
function label(v){return v&AGAIN?'再练':v&STAR?'★':v&READ?'✓':''}
function refresh(){
 for(const e of document.querySelectorAll('[data-l-count]'))e.textContent=book.count(READ)+' / '+boards.size;
 for(const b of document.querySelectorAll('[data-l-open] small'))b.textContent=label(book.at(b.parentElement.dataset.lOpen));
}
window.addEventListener('storage',e=>{
 if(e.key!==null&&![mainKey,bonusKey,'quant-cat.routes.v1'].includes(e.key))return;
 book?.load();other.load();refresh();
 document.querySelector('.lnDesk[open]')?.dispatchEvent(new Event('ln-sync'));
});
function door(){
 if(!boards.size)return '';
 return '<button data-l-album>'+avatar(1)+'<b>猫爪图鉴</b><span data-l-count>'+book.count(READ)+' / '+boards.size+'</span></button>';
}
function attach(host,q,comic=false){
 if(!host||!boards.has(q.key))return;
 const b=document.createElement('button');b.dataset.lOpen=q.key;
 b.innerHTML=avatar(0)+'猫爪图解'+(comic?'':'<small>'+label(book.at(q.key))+'</small>');
 b.onclick=()=>open(q.key,b);
 const chalk=host.querySelector('[data-chalk-key]');
 if(chalk){
  const row=document.createElement('div');row.className='lnDuo';
  chalk.before(row);row.append(chalk,b);
 }else host.append(b);
}
function extra(host,read){
 if(!host||!bonus.size)return;
 const b=document.createElement('button');b.className='inkLaunch';b.dataset.lExtra='';
 b.innerHTML=avatar(0)+'猫爪图解';
 b.onclick=()=>{const q=read();if(bonus.has(extraId(q)))open(extraId(q),b,q)};
 host.append(b);
}
function disk(x,y,n){
 return '<g class="lnDot" transform="translate('+x+' '+y+')"><circle r="12" fill="'+colors[n-1]+'"/><text y="5">'+letter(n)+'</text></g>';
}
function circle(g){
 const {units,total}=g;
 const xy=(a,r)=>[154+Math.sin(a)*r,105-Math.cos(a)*r];
 let t=0;
 const paths=units.map((v,i)=>{
  const a=t/total*Math.PI*2,b=(t+=v)/total*Math.PI*2,n=i+1;
  const big=b-a>Math.PI?1:0;
  const shape='M'+xy(a,94)+' A94 94 0 '+big+' 1 '+xy(b,94)+' L'+xy(b,52)+' A52 52 0 '+big+' 0 '+xy(a,52)+'Z';
  return '<g data-l-plot="'+n+'"><path class="lnSlice" d="'+shape+'" fill="'+colors[i]+'" stroke-width="'+Math.min(1.8,v/total*100)+'"/>'+
    (b-a>.37?disk(...xy((a+b)/2,73),n):'')+'</g>';
 });
 return paths.join('')+'<text class="lnSumName" x="154" y="94">已选合计</text><text data-l-sum x="154" y="122"></text>';
}
function scale(g){
 const {zero,points}=axis(g),line=g.type==='line';
 const guides=[25,57.5,90,122.5,155].map(y=>'<path d="M30 '+y+'h264" stroke="#c6dbd5" stroke-dasharray="3 4"/>').join('');
 const axisLine='<path stroke="#435975" d="M30 15V165M25 '+zero+'H298"/><text x="13" y="'+(zero+5)+'">0</text>';
 const curve=line?'<polyline stroke="#355476" stroke-width="3" stroke-linejoin="round" fill="none" points="'+points.map(p=>p.x+','+p.y).join(' ')+'"/>':'';
 const w=264/points.length;
 return guides+axisLine+curve+points.map(({x,y},i)=>{
  const raised=g.values[i]>=0,n=i+1,fill=colors[i],v=g.parts[i][1];
  const plot=line?'<circle class="lnDatum" cx="'+x+'" cy="'+y+'" r="7" fill="'+fill+'"/>':
   (y===zero?'<path class="lnDatum" d="M'+(x-w*.28)+' '+y+'h'+w*.56+'"/>':
    '<rect class="lnDatum" x="'+(x-w*.28)+'" y="'+Math.min(zero,y)+'" width="'+w*.56+'" height="'+Math.abs(y-zero)+'" fill="'+fill+'"/>');
  return '<g data-l-plot="'+n+'"><rect x="'+(x-w*.5)+'" y="0" width="'+w+'" height="211" fill="transparent"/>'+plot+
    (v.length<=Math.floor((w-5)/9)?'<text class="lnNumber" x="'+x+'" y="'+(y+(raised?-12:19))+'">'+esc(v)+'</text>':'')+disk(x,193,n)+'</g>';
 }).join('');
}
function node(g,i){
 const [name,value]=g.parts[i],n=i+1;
 return '<button data-l-part="'+n+'" style="--shade:'+colors[i]+'" aria-pressed="false" aria-describedby="lnFeedback">'+
  '<i>'+letter(n)+'</i><span><b>'+esc(name)+'</b><em>'+esc(value)+'</em></span><strong aria-hidden="true"></strong></button>';
}
function plot(g){
 const items=g.parts.map((_,i)=>g.type==='path'?'<div class="lnRouteStep">'+node(g,i)+'</div>':node(g,i)).join('');
 if(numeric(g.type)){
  return '<div class="lnChart"><svg viewBox="0 0 308 212" aria-hidden="true">'+(g.type==='share'?circle(g):scale(g))+'</svg>'+
   '<div class="lnLegend">'+items+'</div></div>';
 }
 return '<div class="lnNodes ln-'+g.type+' lnN'+g.parts.length+'" style="--n:'+g.parts.length+'">'+items+'</div>';
}
// Tiny, data-specific thumbnails in the field guide.
function glyph(g){
 const n=g.parts.length;
 const at=(i,y)=>[12+i*(72/(n-1)),y];
 let body='';
 if(g.type==='share')return '<span class="lnRing" style="background:conic-gradient('+g.units.map((v,i)=>colors[i]+' 0 '+(g.units.slice(0,i+1).reduce((a,b)=>a+b,0)/g.total*100)+'%').join(',')+')"></span>';
 if(g.type==='bars'){
  const {points,zero}=axis(g);
  body=points.map((p,i)=>'<path stroke="'+colors[i]+'" stroke-width="10" d="M'+at(i,zero/4)+'V'+p.y/4+'"/><circle fill="'+colors[i]+'" cx="'+at(i)[0]+'" cy="'+p.y/4+'" r="2"/>').join('');
 }else{
  const pts=g.parts.map((_,i)=>g.type==='loop'?[48+Math.sin(2*Math.PI*i/n)*29,24-Math.cos(2*Math.PI*i/n)*15]:at(i,g.type==='line'?axis(g).points[i].y/4+2:g.type==='fork'?35:g.type==='rack'?24:i%2?11:34));
  if(g.type==='fork')body=pts.map(p=>'<path stroke="#f4e6bc" d="M48 7L'+p+'"/>').join('');
  else if(g.type!=='rack')body='<polyline points="'+pts.join(' ')+(g.type==='loop'?' '+pts[0]:'')+'" stroke="#f4e6bc" fill="none" stroke-width="2"/>';
  body+=pts.map(([x,y],i)=>g.type==='rack'?'<rect fill="'+colors[i]+'" x="'+(x-7)+'" y="10" width="14" height="28" rx="3"/>':'<circle fill="'+colors[i]+'" cx="'+x+'" cy="'+y+'" r="5.5"/>').join('');
 }
 return '<svg aria-hidden="true" viewBox="0 0 96 48">'+body+'</svg>';
}
const clean=s=>s.normalize('NFKC').toLowerCase().replace(/[−–—]/g,'-').replace(/\s+/g,'');
const opts=obj=>Object.entries(obj).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('');
function open(origin,opener,training){
 if(document.querySelector('.lnDesk[open]'))return;
 const journal=training?other:book;
 if(!journal||origin&&!(training?bonus:boards).has(origin))return;
 journal.load();
 const d=window.CatStudy.pop('小绘的猫爪图解','lnDesk',
  '<div class="lnWrap"><div class="lnBar">'+(training?'<b>实操图解</b>':'<button data-l-menu>图鉴</button>')+
  '<span data-l-score></span><button data-l-pin hidden></button></div>'+
  '<div role="status" class="lnSave"></div><div class="lnShelf" hidden>'+
  '<div class="lnFilters"><input data-l-find type="search" aria-label="找图解" placeholder="题号、关键词、公式">'+
  '<select data-l-ch aria-label="选择章节">'+opts(['七岛','入职大厅','海盗码头','星盘学院','概率鱼市','潮汐灯塔','期权交易所','算法机房'])+'</select>'+
  '<select data-l-type aria-label="图形类别">'+opts({all:'各种图',...types})+'</select>'+
  '<select data-l-mode aria-label="练习状态">'+opts({all:'全部进度',pin:'收藏',again:'再练',new:'未读',read:'已读',star:'已摘星',wrong:'主线错题'})+'</select></div><div class="lnList"></div></div>'+
  '<div class="lnLesson"></div></div>');
 const one=s=>d.querySelector(s),lesson=one('.lnLesson'),shelf=one('.lnShelf'),menu=one('[data-l-menu]'),pin=one('[data-l-pin]');
 const all=[...boards.values()];
 let page=0,id,g,q,game;
 const size=8;
 function focus(node,top=false){
  if(!node)return;
  if(top)d.scrollTop=0;
  if(!node.matches('button'))node.tabIndex=-1;
  node.focus({preventScroll:true});
  if(top)return;
  const a=node.getBoundingClientRect(),min=one('.studyHeading').getBoundingClientRect().bottom+9,max=d.getBoundingClientRect().bottom-13;
  if(a.top<min||a.bottom>max)d.scrollTop+=Math.min(a.top-min,a.bottom-max);
 }
 function status(){
  one('.lnSave').textContent=journal.unsaved()?'暂存在本页，下次操作时重试保存。':'';
  one('[data-l-score]').textContent=training?'★ '+journal.count(STAR)+' / '+bonus.size:'已读 '+journal.count(READ)+' / '+boards.size+'　★ '+journal.count(STAR);
  pin.hidden=!shelf.hidden||!id||!!training;
  if(!pin.hidden){
   const on=!!(journal.at(id)&PIN);pin.textContent=on?'已收藏':'收藏';pin.setAttribute('aria-pressed',String(on));
  }
  refresh();
 }
 function pool(){
  const ch=+one('[data-l-ch]').value,mode=one('[data-l-mode]').value,type=one('[data-l-type]').value;
  const term=clean(one('[data-l-find]').value),wrong=new Set(missed());
  return all.filter(entry=>{
   const {q,g}=entry;
   if(window.CatDifficulty?.allows(q.key)===false||ch&&ch!==q.ch||type!=='all'&&type!==g.type)return false;
   const v=journal.at(q.key);
   if(term){
    entry.search??=clean([q.key,q.title,q.topic,q.q,q.explain,g.title,g.ask,g.summary,...g.parts.flat()].join('|'));
    if(!entry.search.includes(term))return false;
   }
   return mode==='all'||mode==='new'&&!(v&READ)||mode==='pin'&&v&PIN||mode==='again'&&v&AGAIN||mode==='read'&&v&READ||
     mode==='star'&&v&STAR||mode==='wrong'&&wrong.has(q.key);
  });
 }
 function list(){
  const arr=pool(),last=Math.max(0,Math.ceil(arr.length/size)-1);
  page=Math.min(last,Math.max(0,page));
  const host=one('.lnList'),old=document.activeElement,had=host.contains(old),uid=old?.dataset.lRow;
  const cards=arr.slice(page*size,page*size+size).map(({q,g})=>{
   const v=journal.at(q.key);
   return '<button data-l-row="'+q.key+'"><span class="lnMini">'+glyph(g)+'</span><span><small>'+q.key+'　'+types[g.type]+'　'+(v&PIN?'◆ ':'')+(v&7?label(v):'')+'</small>'+esc(q.title)+'</span></button>';
  }).join('');
  host.innerHTML='<div class="lnTotal"><b>找到 '+arr.length+' 张图</b>'+(arr.length?'<button data-l-random>随机一张</button>':'<button data-l-reset>清除筛选</button>')+'</div>'+
   (arr.length?'<div class="lnIndex">'+cards+'</div>':'<div class="lnNone">'+avatar(2)+'没有匹配的图解</div>')+
   (last?'<div class="lnPages"><button data-l-page="-1" '+(!page?'disabled':'')+'>上一页</button><span>'+(page+1)+' / '+(last+1)+'</span><button data-l-page="1" '+(page===last?'disabled':'')+'>下一页</button></div>':'');
  if(had){
   const target=uid&&one('[data-l-row="'+uid+'"]');
   if(target)focus(target);else focus(one('.lnTotal'),true);
  }
 }
 function browse(on){
  shelf.hidden=!on;lesson.hidden=on;
  if(menu){menu.textContent=on?(id?'回到本图':'回到成就'):'图鉴';menu.setAttribute('aria-expanded',String(on))}
  if(on)list();
  status();focus(one(on?'.lnTotal':'.lnTopic'),true);
 }
 function next(){
  if(training)return;
  const group=pool();
  return (group.find(b=>b.q.index>q.index)||group.find(b=>b.q.key!==id))?.q.key;
 }
 function play(k){
  id=k;
  if(training){g=bonus.get(k);q=training}
  else{
   ({q,g}=boards.get(k));
   document.dispatchEvent(new CustomEvent('quant-card-open',{detail:k}));
  }
  game=round(g);
  const known=journal.at(k)&READ;
  lesson.innerHTML='<div class="lnTopic"><strong>'+(training?'':k+' · ')+esc(q.title)+'</strong><button data-l-draw>画草稿</button></div>'+
   '<details class="lnPrompt"><summary>对照原题</summary><p>'+esc(q.q)+'</p></details>'+
   '<section class="lnPaper"><div class="lnBrief">'+avatar(0)+'<div><small>'+esc(g.title)+'</small><b>'+esc(g.ask)+'</b></div></div>'+
   '<div class="lnProgress"><strong data-l-meter></strong></div>'+
   '<div class="lnPlot">'+plot(g)+'</div>'+
   '<div class="lnReply" id="lnFeedback" role="status" aria-atomic="true" hidden></div>'+
   '<div class="lnActions"><button data-l-undo hidden>重新找</button><button data-l-show>'+(known?'再看讲解':'直接看讲解')+'</button></div>'+
   '<div class="lnEnd" hidden></div></section>';
  paint();browse(false);
 }
 function say(message){
  return window.CatPlainView?.phrase(message,id)||esc(message);
 }
 function paint(){
  const s=game.read();
  const isGoal=n=>s.found.includes(n);
  const flag=n=>isGoal(n)?'hit':s.missed.includes(n)?'miss':'';
  for(const el of lesson.querySelectorAll('[data-l-part],[data-l-plot]')){
   const n=+(el.dataset.lPart||el.dataset.lPlot);
   el.dataset.mark=flag(n);
   el.classList.toggle('lnActive',n===s.active);
   if(el.matches('button')){
    el.setAttribute('aria-pressed',String(isGoal(n)));
    el.querySelector('strong').textContent=isGoal(n)?'✓':s.missed.includes(n)?'×':'';
   }
  }
  one('[data-l-meter]').textContent='已选 '+s.found.length+' / '+g.targets.length;
  if(g.type==='share'){
   const val=g.sum(s.found),sum=one('[data-l-sum]');
   sum.textContent=val;sum.style.setProperty('--ln-size',Math.min(22,128/val.length)+'px');
  }
  one('.lnActions').hidden=s.done;
  one('[data-l-undo]').hidden=!s.active;
  const reply=one('.lnReply');
  reply.hidden=!s.active;
  if(s.active){
   const hit=isGoal(s.active),[name,,why]=g.parts[s.active-1];
   reply.classList.toggle('lnOops',!hit);
   reply.innerHTML=avatar(hit?1:2)+'<div><b>'+letter(s.active)+' · '+esc(name)+(hit?' ✓':' · 这项不选')+'</b><p>'+say(why)+'</p></div>';
  }
 }
 function finish(){
  const s=game.read();
  const end=one('.lnEnd');
  const rows=g.parts.map(([name,value,note],i)=>
   '<li><b>'+letter(i+1)+'　'+esc(name)+' · '+esc(value)+'　'+(g.targets.includes(i+1)?'✓ 圈出':'不圈')+'</b><p>'+say(note)+'</p></li>').join('');
  const proof=q.explain||window.CatMentor?.[id]?.[2];
  end.innerHTML='<section class="lnNote">'+avatar(s.shown?1:3)+'<div><b>'+(s.shown?'小绘的图解':s.perfect?'★ 全对！':'找齐了！')+'</b><p>'+say(g.summary)+'</p></div></section>'+
   '<details><summary>逐项解释</summary><ol>'+rows+'</ol></details>'+
   (proof?'<details data-cp-proof="'+esc(id)+'"><summary>'+(q.explain?'完整推导':'小猫举爪讲解')+'</summary><p>'+esc(proof)+'</p></details>':'')+
   '<div class="lnActions"><button data-l-again>再来一次</button><button data-l-back>'+(origin?'返回':'回图鉴')+'</button>'+
   (next()?'<button data-l-next>下一张 →</button>':'')+'</div>';
  end.hidden=false;
 }
 function act(n){
  const known=journal.at(id)&READ;
  const event=n?game.inspect(n):game.reveal();
  if(!event)return;
  if(event==='miss')journal.revisit(id);
  if(event==='finish'||event==='show'){
   if(event==='finish'||!known)journal.finish(id,game.read().perfect);
   if(game.read().perfect)ring([523,659,784,1047]);
   finish();
  }else if(event==='hit')ring([587,784]);
  paint();status();
  const reply=one('.lnReply');
  if(event==='finish'||event==='show'){
   focus(one('.lnNote'));
   const h=one('.studyHeading').getBoundingClientRect().bottom+8;
   const y=reply.getBoundingClientRect().top,bottom=one('.lnNote').getBoundingClientRect().bottom;
   if(!reply.hidden&&y<h&&bottom-y<d.getBoundingClientRect().bottom-h-12)d.scrollTop+=y-h;
  }else{
   const b=one('[data-l-part="'+n+'"]');b.focus({preventScroll:true});
   const extra=reply.getBoundingClientRect().bottom-d.getBoundingClientRect().bottom+14;
   const gap=b.getBoundingClientRect().top-one('.studyHeading').getBoundingClientRect().bottom-8;
   if(extra>0||gap<0)d.scrollTop+=Math.min(extra,gap);
  }
 }
 const filter=()=>{page=0;list()};
 one('[data-l-find]').oninput=filter;
 for(const field of d.querySelectorAll('.lnFilters select'))field.onchange=filter;
 d.addEventListener('ln-sync',()=>{status();if(!shelf.hidden)list()});
 d.addEventListener('click',e=>{
  const el=e.target.closest('button,[data-l-plot]');
  if(!el||el.disabled)return;
  const a=el.dataset;
  if(a.lPart||a.lPlot)act(+(a.lPart||a.lPlot));
  else if('lShow'in a)act(0);
  else if('lUndo'in a||'lAgain'in a)play(id);
  else if('lMenu'in a){if(!id)d.close();else browse(shelf.hidden)}
  else if('lBack'in a){if(origin)d.close();else browse(true)}
  else if('lDraw'in a)window.CatStudy.draw(q,g.title+' · '+g.ask,'小绘的草稿纸');
  else if('lPin'in a){journal.pin(id,!(journal.at(id)&PIN));status()}
  else if('lRandom'in a){const arr=pool();if(arr.length)play(arr[Math.floor(Math.random()*arr.length)].q.key)}
  else if('lPage'in a){page+=+a.lPage;list();focus(one('.lnTotal'),true)}
  else if(a.lRow)play(a.lRow);
  else if('lNext'in a){const k=next();if(k)play(k);else browse(true)}
  else if('lReset'in a){for(const s of shelf.querySelectorAll('select'))s.selectedIndex=0;one('[data-l-find]').value='';filter();focus(one('.lnTotal'),true)}
 });
 if(opener)d.addEventListener('close',()=>{if(opener.isConnected)opener.focus({preventScroll:true})},{once:true});
 if(origin)play(origin);else browse(true);
}
window.CatLens={start,open,extra,door,attach};
})();
