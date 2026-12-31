/* 双猫对照课. All matching and practice answers are local to this dialog. */
(()=>{
'use strict';
const {store,compile,select,journal,round}=window.CatPairBook;
const names=['阿橘','墨点'];
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const cat=(i,m=0)=>'<span aria-hidden="true" class="duCat duCat'+i+' duMood'+m+'"></span>';
const faces=(m=0)=>'<span class="duFaces">'+cat(0,m)+cat(1,m)+'</span>';
const label=q=>q.key+' · '+escape(q.title);
const modes={all:'全部进度',new:'还没读',retry:'再练一次',gold:'已摘星',wrong:'主线错题'};
const chapters=['全部七岛','入职大厅','海盗码头','星盘学院','概率鱼市','潮汐灯塔','期权交易所','算法机房'];
const opts=o=>Object.entries(o).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('');
let byKey,list,book,ring,wrong;
function start(questions,sound,missed){
 ({byKey,list}=compile(questions,window.CatPairs||[]));
 book=journal(list,k=>localStorage.getItem(k),(k,v)=>localStorage.setItem(k,v));
 ring=sound;wrong=missed;
 window.addEventListener('storage',e=>{
  if(e.key!==null&&e.key!==store&&e.key!=='quant-cat.routes.v1')return;
  book.load();refresh();
  document.querySelector('dialog.duDesk[open]')?.dispatchEvent(new Event('duet-sync'));
 });
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-duet-door]');
  if(b)open();
 });
}
function progress({done,gold}){
 return '已读 '+done+' / '+list.length+' 组　★ '+gold;
}
function refresh(){
 const totals=book.totals(),s=progress(totals);
 for(const el of document.querySelectorAll('[data-duet-count]')){
  el.textContent=s;
  if(el.closest('.duDoor'))el.hidden=!totals.done;
 }
 for(const el of document.querySelectorAll('[data-duet-save]'))el.textContent=book.unsaved()?'记录暂存在本页。下次读完一组时会重试保存。':'';
}
function door(){
 if(!list.length)return '';
 const totals=book.totals();
 return '<button class="duDoor" data-duet-door>'+faces()+'<span><b>双猫对照课</b><strong data-duet-count'+(totals.done?'':' hidden')+'>'+progress(totals)+'</strong></span></button>';
}
function attach(host,q){
 if(!host||!byKey.has(q.key)||document.querySelector('dialog.duDesk[open]'))return;
 const pair=byKey.get(q.key),mate=pair.qs.find(n=>n!==q&&n.key!==q.key);
 const b=document.createElement('button');
 b.type='button';b.className='duInvite';b.dataset.duetLink=q.key;
 b.title='与「'+mate.title+'」对照'; b.innerHTML=faces()+'<span>双猫对照课</span>';
 b.onclick=()=>open(q.key);
 host.append(b);
}
function open(key){
 if(!list.length||document.querySelector('dialog.duDesk[open]')||key&&!byKey.has(key))return;
 book.load();
 const d=window.CatStudy.pop('双猫对照课','duDesk','<div class="duWrap"><div class="duHead">'+
  '<button data-duet-list>选题册</button><span data-duet-count></span></div>'+
  '<div data-duet-save role="status"></div><div class="duCatalog" hidden>'+
  '<div class="duQuery"><select aria-label="章节" data-duet-ch>'+opts(chapters)+'</select>'+
  '<select aria-label="练习状态" data-duet-mode>'+opts(modes)+'</select>'+
  '<input type="search" aria-label="按题号、标题或考点搜索" placeholder="题号、标题或考点" data-duet-query></div>'+
  '<div class="duFound"></div></div><div class="duBody"></div></div>');
 const get=s=>d.querySelector(s),body=get('.duBody'),catalog=get('.duCatalog'),menu=get('[data-duet-list]');
 const filter={ch:0,mode:'all',query:''};
 let page=0,game,quiz,deck=[],history=[],revealed=false,reread=false;
 const size=10;
 // A comparison needs both questions. Keep the partner of an eligible question.
 const eligible=list.filter(p=>p.qs.some(q=>window.CatDifficulty?.allows(q.key)!==false));
 const pool=()=>select(eligible,book,filter,wrong());
 const pairById=new Map(list.map(p=>[p.id,p]));
 const fit=(el,end=el,focus=true)=>{
  if(!el)return;
  if(focus){if(!el.matches('button,input,select'))el.tabIndex=-1;el.focus({preventScroll:true})}
  const top=get('.studyHeading').getBoundingClientRect().bottom+8;
  const delta=el.getBoundingClientRect().top-top;
  const tail=end.getBoundingClientRect().bottom-d.getBoundingClientRect().bottom+16;
  if(delta<0||tail>0)d.scrollTop+=Math.min(delta,tail);
 };
 const top=()=>{d.scrollTop=0;const h=get('.duTitle,.duFound h3');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}};
 function listPage(){
  const a=pool(),last=Math.max(0,Math.ceil(a.length/size)-1);
  page=Math.max(0,Math.min(last,page));
  const row=p=>{
   const v=book.at(p.id);
   return '<button data-duet-id="'+p.id+'"><span><b>'+escape(p.title)+'</b><small>'+p.qs.map(label).join('　↔　')+'</small></span>'+
    '<i class="duStamp'+v+'">'+['未读','再练','★','★ 再练'][v]+'</i></button>';
  };
  get('.duFound').innerHTML='<div class="duMatchCount"><h3>找到 '+a.length+' 组</h3>'+
   (a.length?'<button data-duet-lucky>随机抽一组</button>':'<button data-duet-reset>清除筛选</button>')+'</div>'+
   (a.length?'<div class="duList">'+a.slice(page*size,(page+1)*size).map(row).join('')+'</div>':
   '<div class="duEmpty">'+faces(1)+'这里还没有配对，试试其他题号或进度。</div>')+
   (last?'<div class="duPages"><button data-duet-page="-1" '+(!page?'disabled':'')+'>上一页</button><span>'+(page+1)+' / '+(last+1)+'</span><button data-duet-page="1" '+(page===last?'disabled':'')+'>下一页</button></div>':'');
 }
 function browse(on){
  catalog.hidden=!on;body.hidden=on;
  menu.textContent=on?(game?'回到本组':'关闭选题册'):'选题册';
  menu.setAttribute('aria-expanded',String(on));
  if(on)listPage();
  top();
 }
 function play(pair,id){
  if(!pair)return;
  const a=pool();
  deck=a.includes(pair)?a.slice():[pair,...a];
  const origin=id||pair.qs.find(q=>q.key===filter.query.trim())?.key||null;
  game=round(pair,origin);quiz=null;revealed=false;reread=false;history=[];
  for(const q of game.qs)document.dispatchEvent(new CustomEvent('quant-card-open',{detail:q.key}));
  draw();browse(false);
 }
 function following(){
  const a=pool().filter(p=>p.id!==game.pair.id);
  if(!a.length)return;
  const i=deck.indexOf(game.pair);
  return [...deck.slice(i+1),...deck.slice(0,i)].find(p=>a.includes(p))||a[0];
 }
 function title(){
  return '<div class="duTop"><h3 class="duTitle">'+(quiz?'合上笔记，自己试试':escape(game.pair.title))+'</h3>'+
   '<span class="duPhase">'+(quiz?'原题小测':game.state().finished?'对照笔记':game.state().phase?'② 配解法':'① 找条件')+'</span></div>';
 }
 function panel(i){
  const {phase,finished,miss,matched}=game.state(),q=game.qs[i];
  const mood=miss?1:matched||finished&&!revealed?2:0;
  const strip=(s,v)=>'<div class="duTag"><b>'+s+'</b><span>'+escape(v)+'</span></div>';
  return '<article class="duPane duSide'+i+'"><div class="duStory"><div class="duPortrait">'+cat(i,mood)+'<b>'+names[i]+'</b></div>'+
   '<div class="duBubble"><small>'+(game.key===q.key?'<em>本题</em> ':'')+label(q)+'</small>'+escape(game.text(3,i))+'</div></div>'+
   ((phase||finished||matched)?strip('条件',game.text(5,i)):'')+(finished?strip('解法',game.text(7,i)):'')+'</article>';
 }
 function compare(){
  return '<div class="duSpread">'+panel(0)+panel(1)+'</div>'+
   '<details class="duSources"><summary>展开两道原题</summary><div>'+game.qs.map((q,i)=>'<div><b>'+names[i]+' · '+label(q)+'</b><p>'+escape(q.q)+'</p></div>').join('')+'</div></details>';
 }
 function choice(s,i){
  const pick=n=>'<button class="duSide'+n+'" data-duet-slot="'+i+'" data-duet-cat="'+n+'" aria-pressed="false" aria-label="把第 '+(i+1)+' 张纸条给'+names[n]+'">'+cat(n)+names[n]+'</button>';
  return '<div class="duSlip"><div><b>'+['①','②'][i]+'</b><span>'+escape(s)+'</span></div><div role="group" aria-label="第 '+(i+1)+' 张纸条">'+pick(0)+pick(1)+'</div></div>';
 }
 function work(){
  const {phase,matched,clean}=game.state();
  if(matched)return '<div class="duOK" role="status"><b>条件送对啦！</b></div><div class="duActions"><button class="duGo" data-duet-next>试配解法 →</button></div>';
  return '<div class="duTask"><b>'+(phase?'哪张解法用对了条件？':'两张纸条，分别是谁的？')+'</b>'+
   '</div><div class="duSlips">'+game.slips().map(choice).join('')+'</div>'+
   '<div role="status" class="duOops" hidden></div>'+
   '<div class="duActions"><button data-duet-see>'+(book.at(game.pair.id)&&clean?'翻笔记':'先看对照')+'</button><button data-duet-send class="duGo" disabled>送纸条 →</button></div>';
 }
 function updateChoice(){
  const {owner,miss}=game.state();
  for(const b of body.querySelectorAll('[data-duet-cat]'))b.setAttribute('aria-pressed',String(owner!==null&&(+b.dataset.duetCat^+b.dataset.duetSlot)===owner));
  const msg=get('.duOops');msg.hidden=!miss;
  get('[data-duet-send]').disabled=miss||owner===null;
  if(miss){
   const marks=window.CatMarks[game.qs[0].key];
   const guide=game.state().phase?'看阿橘的条件「'+game.text(5,0)+'」，哪种做法用得上？':
     '阿橘在原题里圈了三处。'+[0,3,6].map(j=>'「'+marks[j]+'」').join('、')+'。';
   msg.innerHTML='<b>拿反啦！</b> '+escape(guide);
  }
  for(const el of body.querySelectorAll('.duPortrait .duCat'))el.classList.toggle('duMood1',miss);
 }
 function tail(){
  return '<div class="duActions"><button data-duet-restart>重配这组</button>'+
   '<button data-duet-end>'+(key?'返回':'选题册')+'</button>'+
   (following()?'<button class="duGo" data-duet-more>下一组 →</button>':'')+'</div>';
 }
 function notes(){
  const {clean}=game.state();
  return '<div class="duNote"><b>'+(reread?'重读对照笔记':clean?'★ 两轮都送对了！':revealed?'一起看两题的异同':'两轮都送到啦！')+'</b><p>'+escape(game.pair.row[9])+'</p>'+
   '</div>'+
   '<div class="duActions duRead">'+[0,1].map(i=>'<button data-duet-proof="'+i+'">'+names[i]+'的推导</button>').join('')+
   '<button class="duGo" data-duet-exam>合上笔记，做两题 →</button></div>'+tail();
 }
 function draw(){
  const expanded=body.querySelector('.duSources')?.open&&body.dataset.id===game.pair.id;
  body.dataset.id=game.pair.id;
  body.innerHTML=title()+compare()+(game.state().finished?notes():work());
  if(expanded)get('.duSources').open=true;
 }
 function finish(){
  const s=game.state();
  if(!reread)book.finish(game.pair.id,s.clean);
  refresh();
  if(s.clean)ring([523,659,784,1047]);
  draw();top();
 }
 // A short, untimed replay. Keep any missed answer visible until a new attempt.
 function testQuestion(i){
  const q=game.qs[i];
  quiz={i,order:window.CatMarkModel.shuffle([0,1,2,3]),missed:new Set(),solved:false};
  body.innerHTML=title()+'<div class="duQuiz duSide'+i+'"><div class="duStory"><div class="duPortrait">'+cat(i)+'<b>'+names[i]+'</b></div>'+
   '<div class="duBubble"><small>第 '+(i+1)+' / 2 题　'+label(q)+'</small>'+escape(q.q)+'</div></div>'+
   '<div class="duAnswers">'+quiz.order.map((id,j)=>'<button data-duet-answer="'+j+'"><b>'+'ABCD'[j]+'</b><span>'+escape(q.options[id])+'</span></button>').join('')+'</div>'+
   '<div class="duVerdict" role="status"></div><div class="duActions"><button data-duet-return>回看笔记</button></div></div>';
  top();
 }
 function answer(b){
  if(!quiz||quiz.solved||b.disabled)return;
  const {i,order,missed}=quiz,q=game.qs[i],k=order[+b.dataset.duetAnswer];
  b.disabled=true;
  const v=get('.duVerdict');
  if(k){
   missed.add(k);b.classList.add('duNo');
   const reason=window.CatClues?.[q.key]?.[k-1]||q.hint;
   v.innerHTML='<div class="duOops"><b>再想想 '+escape('ABCD'[+b.dataset.duetAnswer])+' 项</b>'+
    (window.CatPlainView?.feedback(reason,q.key)||escape(reason))+'</div>';
   get('.duPortrait').innerHTML=cat(i,1)+'<b>'+names[i]+'</b>';
   fit(get('.duAnswers'),v,false);
   body.querySelector('.duAnswers button:enabled')?.focus({preventScroll:true});
   return;
  }
  quiz.solved=true;history[i]=missed.size===0;
  b.classList.add('duYes');ring([660,784]);
  get('.duPortrait').innerHTML=cat(i,2)+'<b>'+names[i]+'</b>';
  for(const el of body.querySelectorAll('[data-duet-answer]'))el.disabled=true;
  const summary=i?'两题完成，首次答对 '+history.filter(Boolean).length+' / 2 题':'第一题答对啦！';
  v.innerHTML='<div class="duOK"><b>'+summary+'</b><p>'+escape(game.text(7,i))+'</p></div>'+
   '<div class="duActions"><button data-duet-proof="'+i+'">完整推导</button>'+
   (i?'<button class="duGo" data-duet-return>一起对照 →</button>':'<button class="duGo" data-duet-second>第二题 →</button>')+'</div>';
  if(i)v.nextElementSibling.remove();
  fit(v.querySelector('.duOK'),v.lastElementChild);
 }
 function dispatch(e){
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  const t=b.dataset;
  if('duetList' in t){
   if(!catalog.hidden&&!game)d.close();else browse(catalog.hidden);
  }else if('duetId' in t)play(pairById.get(t.duetId));
  else if('duetPage' in t){page+=+t.duetPage;listPage();top()}
  else if('duetLucky' in t){const a=pool();play(a[Math.floor(Math.random()*a.length)])}
  else if('duetReset' in t){
   get('[data-duet-ch]').value=filter.ch=0;get('[data-duet-mode]').value=filter.mode='all';
   get('[data-duet-query]').value=filter.query='';page=0;listPage();top();
  }else if('duetCat' in t){
   game.assign(+t.duetSlot,+t.duetCat);updateChoice();
   fit(b,get('[data-duet-send]'),false);
  }else if('duetSend' in t){
   if(!game.send()){updateChoice();fit(get('.duSlips'),get('.duOops'),false);get('.duOops').tabIndex=-1;get('.duOops').focus({preventScroll:true});return}
   if(game.state().finished)finish();
   else{ring([587,784]);draw();top()}
  }else if('duetNext' in t){game.next();draw();top()}
  else if('duetSee' in t){reread=!!book.at(game.pair.id)&&game.state().clean;game.show();revealed=true;finish()}
  else if('duetRestart' in t)play(game.pair,game.key);
  else if('duetProof' in t){
   const q=game.qs[+t.duetProof],lesson=window.CatStudy.lesson(q,null);
   window.CatStudy.showProof(lesson);
  }else if('duetMore' in t){const p=following();if(p)play(p);else browse(true)}
  else if('duetEnd' in t){if(key)d.close();else browse(true)}
  else if('duetExam' in t){history=[];testQuestion(0)}
  else if('duetAnswer' in t)answer(b);
  else if('duetSecond' in t)testQuestion(1);
  else if('duetReturn' in t){quiz=null;draw();top()}
 }
 function changed(){
  filter.ch=Number(get('[data-duet-ch]').value);filter.mode=get('[data-duet-mode]').value;
  filter.query=get('[data-duet-query]').value;page=0;listPage();
 }
 get('[data-duet-ch]').onchange=changed;get('[data-duet-mode]').onchange=changed;
 get('[data-duet-query]').oninput=changed;
 d.addEventListener('duet-sync',()=>{if(!catalog.hidden)listPage()});
 d.addEventListener('click',dispatch);
 refresh();
 if(key)play(byKey.get(key),key);
 else if(eligible.length)play(eligible.find(p=>book.at(p.id)&1)||eligible.find(p=>!book.at(p.id))||eligible[0]);
 else browse(true);
}
window.CatPair={start,door,attach,open};
})();
