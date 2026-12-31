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

