/* 七岛平行剧场. Read the untouched original via the ordinary lesson dialog. */
(()=>{
'use strict';
const {four,count,combos,first,options,journal,storage}=window.CatStageBook;
const data=window.CatStages;
const chapters=['全部七岛','入职大厅','海盗码头','星盘学院','概率鱼市','潮汐灯塔','期权交易所','算法机房'];
const labels=['原样','只开 A','只开 B','A 和 B'];
const filters={all:'全部剧目',new:'未开演',started:'还没演完',retry:'再猜一次',done:'四幕集齐',wrong:'主线错题'};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const option=(v,s)=>'<option value="'+v+'">'+esc(s)+'</option>';
const scene=ch=>'<span aria-hidden="true" class="reelArt" '+(window.CatStageArt?
 'style="--sx:'+((ch-1)%2*100)+'%;--sy:'+Math.floor((ch-1)/2)*100/3+'%"':window.CatPaper.tile('stage-'+ch))+'></span>';
const cat=i=>'<span aria-hidden="true" class="reelCat mood'+i+'"'+(window.CatStageArt?'':' '+window.CatPaper.tile('director-'+i))+'></span>';
const answer=(row,m)=>row[m*2+3],reason=(row,m)=>row[m*2+4];
const bank=new Map();
let keys=[],book,sound=()=>{},errors=()=>[];
function stats(){
 let total=0,done=0,retry=0;
 for(const id of keys){
  const [mask,again]=book.get(id);
  total+=count(mask);done+=mask===15;retry+=count(again);
 }
 return {total,done,retry};
}
function label(b){
 const k=b.dataset.stageLesson;
 const [all,repeat]=book.get(k);
 b.title=repeat?'再猜 '+count(repeat)+' 幕':all===15?'四幕集齐':all?'已看 '+count(all)+' / 4 幕':'平行剧场';
}
function refresh(){
 const {total,done,retry}=stats();
 for(const e of document.querySelectorAll('[data-stage-count]'))e.textContent=total+' / '+keys.length*4+' 幕';
 for(const e of document.querySelectorAll('[data-stage-stats]'))e.textContent='集齐 '+done+' / '+keys.length+' 张票根'+(retry?' · 再猜 '+retry+' 幕':'');
 for(const e of document.querySelectorAll('[data-stage-lesson]'))label(e);
 for(const e of document.querySelectorAll('.reelDoor .reelMeter'))e.hidden=!total;
 for(const e of document.querySelectorAll('[data-stage-fill]'))e.style.setProperty('--pct',total*25/keys.length+'%');
}
function start(questions,ring,wrong){
 if(window.CatStageArt)document.documentElement.style.setProperty('--stage-sheet','url("'+window.CatStageArt+'")');
 for(const q of questions)if(data?.[q.key])bank.set(q.key,q);
 keys=[...bank.keys()];sound=ring;errors=wrong;
 book=journal(bank,k=>localStorage.getItem(k),(k,v)=>localStorage.setItem(k,v));
 window.addEventListener('storage',e=>{
  if(e.key!==null&&e.key!==storage)return;
  book.load();refresh();
  document.querySelector('.reelDesk[open]')?.dispatchEvent(new Event('stage-sync'));
 });
 document.addEventListener('click',e=>{if(e.target.closest('[data-stage-door]'))open()});
}
function door(){
 if(!keys.length)return '';
 const {total,done,retry}=stats();
 return '<button class="reelDoor" data-stage-door>'+scene(8)+
  '<span class="reelMarquee"><b>猫猫平行剧场</b></span>'+
  '<span class="reelMeter"'+(total?'':' hidden')+'><strong data-stage-count>'+total+' / '+keys.length*4+' 幕</strong>'+
  '<span data-stage-fill style="--pct:'+total*25/keys.length+'%"></span>'+
  '<small data-stage-stats>集齐 '+done+' / '+keys.length+' 张票根'+(retry?' · 再猜 '+retry+' 幕':'')+'</small></span>'+
  '</button>';
}
function attach(card,q,parent){
 if(!bank.has(q.key)||document.querySelector('.reelDesk[open]'))return;
 const group=document.createElement('div');group.className='comicStudios';
 const press=card.querySelector('[data-news-lesson]');
 if(press)group.append(press);
 const b=document.createElement('button');
 b.dataset.stageLesson=q.key;
 b.innerHTML=cat(0)+'<span>平行剧场</span>';
 label(b);b.onclick=()=>open(q.key,parent);
 group.append(b);card.append(group);
}
function open(single,parent){
 if((single&&!bank.has(single))||document.querySelector('.reelDesk[open]')||!keys.length)return;
 book.load();
 const d=window.CatStudy.pop('猫猫平行剧场','reelDesk','<div class="reelWrap"></div>');
 const root=d.querySelector('.reelWrap'),get=s=>root.querySelector(s);
 let ch=0,filter='all',r=null;
 const menu='<div class="reelFilters">'+
  '<select data-stage-ch aria-label="剧场岛屿">'+chapters.map((v,i)=>option(i,v)).join('')+'</select>'+
  '<select data-stage-filter aria-label="剧目进度">'+Object.entries(filters).map(([k,v])=>option(k,v)).join('')+'</select>'+
  '<select data-stage-key aria-label="剧目题号"></select></div>';
 root.innerHTML=(single?'':menu)+'<div class="reelShow"></div>'+
  '<div class="reelFoot"><span data-stage-save></span><b data-stage-count></b></div>';
 const show=get('.reelShow');
 function pool(){
  const wrong=new Set(errors());
  return keys.filter(k=>{
   if(window.CatDifficulty?.allows(k)===false||ch&&bank.get(k).ch!==ch)return false;
   const [seen,review]=book.get(k);
   return filter==='all'||(filter==='new'?!seen:filter==='started'?seen>0&&seen<15:filter==='retry'?review:filter==='done'?seen===15:wrong.has(k));
  });
 }
 function badge(k){
  const [seen,todo]=book.get(k);
  return (todo?'↻ ':seen===15?'✓ ':seen?count(seen)+'/4  ':'')+k+' · '+bank.get(k).title;
 }
 function syncMenu(rebuild=false){
  get('[data-stage-save]').textContent=book.pending()?'暂存在本页，下次会重试保存。':'';
  get('[data-stage-count]').textContent=stats().total+' / '+keys.length*4+' 幕';
  if(single)return;
  const list=pool(),select=get('[data-stage-key]');
  if(r&&!list.includes(r.k))list.unshift(r.k);
  if(rebuild||filter!=='all'){
   select.innerHTML=list.length?list.map(k=>option(k,badge(k))).join(''):option('','暂无剧目');
   select.disabled=!list.length;
   if(r)select.value=r.k;
  }else if(r&&select.selectedOptions.length)select.selectedOptions[0].textContent=badge(r.k);
  const next=get('[data-stage-next]');
  if(next)next.textContent=list.length>1?'下一题 →':'看全部剧目';
 }
 function focus(el,tail=el){
  if(!el)return;
  el.focus({preventScroll:true});
  const top=d.querySelector('.studyHeading').getBoundingClientRect().bottom+8;
  const bottom=d.getBoundingClientRect().bottom-12;
  const a=el.getBoundingClientRect().top-top,b=tail.getBoundingClientRect().bottom-bottom;
  if(a<0||b>0)d.scrollTop+=Math.min(a,b);
 }
 function all(){
  ch=0;filter='all';
  get('[data-stage-ch]').value='0';get('[data-stage-filter]').value='all';
  play(pool()[0]);
 }
 function move(){
  const i=keys.indexOf(r.k),eligible=new Set(pool());
  const k=keys.slice(i+1).concat(keys.slice(0,i)).find(v=>eligible.has(v));
  if(k)play(k);else all();
 }
 function choose(){
  const list=pool();
  play(list.find(k=>{const [seen]=book.get(k);return seen&&seen!==15})||list[0]);
 }
 function play(k){
  if(!k){
   r=null;show.innerHTML='<div class="reelEmpty">'+cat(1)+'<b>这里暂时没有剧目</b><button data-stage-all>看全部剧目</button></div>';
   syncMenu(true);d.scrollTop=0;return;
  }
  const q=bank.get(k),row=data[k],ticket=book.get(k);
  document.dispatchEvent(new CustomEvent('quant-card-open',{detail:k}));
  r={q,row,k,m:first(ticket,filter==='retry'),axis:1,trial:null,pick:null,opts:[]};
  const variant=(n,s)=>'<button role="switch" data-stage-toggle="'+n+'" aria-checked="false"><b>'+s+'</b><span>'+esc(row[n])+'</span><i aria-hidden="true"></i></button>';
  show.innerHTML='<div class="reelIntro">'+scene(q.ch)+'<div class="reelText"><h3 tabindex="-1">'+k+'　'+esc(q.title)+' · 小剧本</h3><p>'+esc(row[0])+'</p></div></div>'+
  '<div class="reelSwitches" role="group" aria-label="改动条件">'+variant(1,'A')+variant(2,'B')+'</div>'+
  '<div class="reelStrip" role="group" aria-label="切换四幕">'+four.map(i=>'<button data-stage-frame="'+i+'"></button>').join('')+'</div>'+
  '<div class="reelAct"></div><div class="reelCompare" hidden></div>'+
  '<div class="reelNav"><button data-stage-back>'+(parent?'回到漫画':single?'回到原题':'回海图')+'</button>'+
  '<button data-stage-proof>看原题推导</button>'+
  (single?'':'<button class="studyGo" data-stage-next>下一题 →</button>')+'</div>';
  setFrame(r.m);
  syncMenu(true);d.scrollTop=0;get('.reelText h3').focus({preventScroll:true});
 }
 function setFrame(m,again=false,scroll=false){
  const [seen,redo]=book.get(r.k),bit=1<<m;
  r.m=m;r.pick=null;
  r.trial=again||!(seen&bit)||!!(redo&bit)&&filter==='retry';
  r.opts=options(r.row);
  draw();
  if(scroll)focus(get('[data-stage-frame="'+m+'"]'),get('.reelAct'));
 }
 function draw(){
  const {row,k,m,trial,pick,opts}=r;
  const [seen,redo]=book.get(k);
  for(const i of [1,2])get('[data-stage-toggle="'+i+'"]').setAttribute('aria-checked',String(!!(m&i)));
  for(const i of four){
   const b=get('[data-stage-frame="'+i+'"]'),bit=1<<i;
   const shown=!!(seen&bit)&&!(trial&&i===m);
   b.setAttribute('aria-pressed',String(m===i));
   b.innerHTML='<span>'+labels[i]+'</span><b>'+(shown?esc(answer(row,i)):'？')+'</b>'+
    (shown?'<em class="'+(redo&bit?'retry':'')+'">'+(redo&bit?'↻':'✓')+'</em>':'');
  }
  const box=get('.reelAct');
  const changes=[1,2].filter(i=>m&i).map(i=>esc(row[i])).join('，');
  const tag=labels[m]+(changes?' · '+changes:'');
  let line='',buttons='',actions='';
  if(trial){
   line='<b>'+tag+'</b>';
   buttons='<div class="reelPicks" style="--n:'+opts.length+'">'+opts.map((v,i)=>'<button data-stage-guess="'+i+'">'+esc(v)+'</button>').join('')+'</div>';
   actions='<button data-stage-show>先看讲解</button>';
  }else{
   const wrong=pick!==null&&pick!==answer(row,m);
   let heading=pick===null?'本幕结局':wrong?'猜的是 '+esc(pick)+'，结果是':'猜对啦！';
   line='<b>'+labels[m]+' · '+heading+' <strong>'+esc(answer(row,m))+'</strong></b><p>'+esc(reason(row,m))+'</p>';
   const others=four.filter(i=>i!==m&&(seen&(1<<i))&&answer(row,i)===pick);
   if(wrong&&others.length)line+='<small>你猜的答案出现在「'+others.map(i=>labels[i]).join('」和「')+'」。</small>';
   actions='<button data-stage-redo>重猜这幕</button>';
   if(seen!==15)actions+='<button class="studyGo" data-stage-more>下一幕 →</button>';
   else actions+='<button class="studyGo" data-stage-compare>四幕对照 ↓</button>';
  }
  const mood=trial?(m===0?0:1):pick===null?1:pick!==answer(row,m)?2:3;
  box.innerHTML='<div class="reelReply" role="status" tabindex="-1">'+cat(mood)+'<div>'+line+'</div></div>'+
   buttons+'<div class="reelMore">'+actions+'</div>';
  const compare=get('.reelCompare');
  compare.hidden=seen!==15||trial;
  if(!compare.hidden)comparison();
  else compare.replaceChildren();
 }
 function finish(i){
  if(!r.trial)return;
  const {k,row,m}=r;
  const had=book.get(k)[0]===15;
  r.pick=i===null?null:r.opts[i];r.trial=false;
  const ok=r.pick===answer(row,m);
  book.note(k,m,ok);
  if(!had&&book.get(k)[0]===15)sound([523,659,784,1047]);
  else if(ok)sound([659,784]);
  draw();syncMenu();refresh();
  focus(get('.reelReply'),get('.reelMore'));
 }
 function comparison(){
  const {k,row,axis}=r;
  const alt=axis===1?2:1,tag=axis===1?'A':'B',other=axis===1?'B':'A';
  const side=i=>'<div><b>'+labels[i]+'</b><strong>'+esc(answer(row,i))+'</strong><p>'+esc(reason(row,i))+'</p></div>';
  const change=(a,b)=>'<section class="reelPair"><b>'+other+((a&alt)?' 开着 · '+esc(row[alt]):' 关着')+'</b>'+
   '<div>'+side(a)+'<span>'+(answer(row,a)===answer(row,b)?'相同':'→')+'</span>'+side(b)+'</div></section>';
  const select=(n,t)=>'<button aria-pressed="'+(axis===n)+'" data-stage-axis="'+n+'">只改 '+t+'</button>';
  get('.reelCompare').innerHTML='<div class="reelTicket"><span>✦ 四幕集齐</span><span>七岛剧场　№ '+k+'</span></div>'+
   '<div class="reelAxes"><b tabindex="-1">四幕对照</b><div>'+select(1,'A')+select(2,'B')+'</div></div>'+
   '<div class="reelEffect" aria-live="polite">打开 '+tag+' · '+esc(row[axis])+'</div>'+
   combos(axis).map(pair=>change(...pair)).join('')+
   '<div class="reelLesson">'+cat(3)+'<span><b>阿橘的导演笔记</b><p>'+esc(row[11])+'</p></span></div>'+
   (book.get(k)[1]?'<button data-stage-fix>再猜标有 ↻ 的一幕</button>':'')+
   '<div class="reelCollect"><button data-stage-top>回到舞台 ↑</button><button data-stage-print>保存票根 ↓</button></div>';
 }
 root.onclick=e=>{
  const b=e.target.closest('button');
  if(!b||b.closest('[hidden]'))return;
  const t=b.dataset;
  if('stageAll' in t)all();
  else if('stageBack' in t)d.close();
  else if('stageNext' in t)move();
  else if('stageProof' in t){
   if(parent?.open)d.close();
   const lesson=parent?.open?parent:window.CatStudy.lesson(r.q,null);
   window.CatStudy.showProof(lesson);
  }else if('stageToggle' in t)setFrame(r.m^(+t.stageToggle));
  else if('stageFrame' in t)setFrame(+t.stageFrame);
  else if('stageGuess' in t)finish(+t.stageGuess);
  else if('stageShow' in t)finish(null);
  else if('stageRedo' in t)setFrame(r.m,true,true);
  else if('stageMore' in t)setFrame(first(book.get(r.k)),false,true);
  else if('stageFix' in t)setFrame(first(book.get(r.k),true),true,true);
  else if('stageCompare' in t)focus(get('.reelAxes b'),get('.reelCompare'));
  else if('stagePrint' in t)window.CatTicket.preview(r.q,r.axis);
  else if('stageTop' in t){d.scrollTop=0;get('.reelText h3').focus({preventScroll:true})}
  else if('stageAxis' in t){
   r.axis=+t.stageAxis;comparison();focus(get('[data-stage-axis="'+r.axis+'"]'));
  }
 };
 d.addEventListener('stage-sync',()=>{
  if(!r&&pool().length){choose();return}
  syncMenu(true);
  if(!r)return;
  if(!(book.get(r.k)[0]&(1<<r.m)))r.trial=true;
  const active=document.activeElement,field=active?.matches('[data-stage-guess]')?active.dataset.stageGuess:null;
  draw();
  if(field!==null)get('[data-stage-guess="'+field+'"]')?.focus({preventScroll:true});
 });
 if(single)play(single);
 else{
  get('[data-stage-ch]').onchange=e=>{ch=Number(e.target.value);choose()};
  get('[data-stage-filter]').onchange=e=>{filter=e.target.value;choose()};
  get('[data-stage-key]').onchange=e=>play(e.target.value);
  const eligible=pool(),last=eligible.includes(book.last())?book.last():null;
  play(last&&book.get(last)[0]!==15?last:eligible.find(k=>book.get(k)[0]!==15)||last||eligible[0]);
 }
 return d;
}
window.CatStage={start,door,open,attach};
})();

