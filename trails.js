/* Two observations per question. The captions come from the live controls.
   Only completed question IDs are persisted, independently of game scores. */
(()=>{
'use strict';
const routes=window.CatTrails=Object.assign(window.CatTrails||{},{
 '1-4':[0,'硬币还没报信。把两次抛掷的先后顺序也记下来。',1,'船长说有正面。哪一格必须拿掉？','正反和反正是两条不同的路径。船长只排除了反反，剩下三条仍然等可能，正正占其中一条。'],
 '2-1':[4,'甲不在船上时，哪两只猫的口袋空空？',5,'请回甲。各送一枚给刚才空手的猫，够几票？','丙和戊拒绝甲只能拿 0 枚，现在各得 1 枚就会支持甲。甲也投自己，正好三票。至少要买两票，所以最多留下 30 − 2 ＝ 28 枚。'],
 '2-38':[4,'留意丁和戊的口袋，它俩都愿意为一枚金币投票吗？',5,'点点丁的头像，听它解释为什么没收到金币。','丁等乙提案就能拿 1 枚。甲给它 1 枚也只够打平，它仍会反对。丙、戊等下去都拿不到钱，因此甲把 2 枚给它们，自己留下 38 枚。'],
 '2-55':[10,'在 2 号的提案里，记下所有拿零枚的编号。',11,'1 号还差五票。上一幕的空口袋够不够？','3、5、7、9、11 号正好五只，各给 1 枚就能凑足六票。少给任何一只都会丢票，船长最多留 55 枚。'],
 '3-61':[-1,'把黄色切线放平，留意曲线朝哪边弯。',1,'右边也有一条水平切线。二阶导数换了什么符号？','两处斜率都是 0。左侧 f″(−1)＝−6，曲线向下弯，是局部极大点。右侧 f″(1)＝6，曲线向上弯，是局部极小点。'],
 '4-16':[0,'两箱分左右。“金银”和“银金”分别占几格？',1,'亮灯只说明有金鱼。看看哪种搭配被划掉了。','金银和银金都会亮灯，和金金一样各占原来的 1/4。亮灯后排除银银，金金的条件概率为 (1/4) ÷ (3/4)＝1/3。'],
 '4-18':[3,'抽到第三支金签，特殊筒的权重追上九个普通筒了吗？',4,'再假设抽到一支金签，谁的总权重更大？','每多一支金签，特殊筒相对每个普通筒的权重就翻倍。题里三连金是 8 比 9，概率为 8/17。要到四连金才会超过一半。'],
 '4-57':[5,'五张票摆成一排，送汤的机会到一半了吗？',6,'加一张票，盯住“所有票号都不同”的概率。','五张都不同的概率约为 58.14%。第六张还得避开五个号码，于是乘 15/20，降到约 43.61%。撞号机会只增不减，六张首次过半。'],
 '5-11':[3,'站在题里的第 3 格，算算左右邻居各要走多久。',5,'来到桥中央，比刚才平均多等几步？','从第 3 格等概率走到第 2 或第 4 格，平均还要 16 或 24 步。一共 1＋(16＋24)/2＝21 步。换到中央时 i(10−i) 取到最大值 25，多等 4 步。'],
 '6-80':[50,'股价刚碰到中间档，哪张券已经有支付？',65,'三档都进入实值。中间的空头要抵掉多少支付？','股价为 65 时，两翼合计 25＋5＝30，每张中档支付 15，需卖出两张。当股价不低于 60 时，(S−40)−2(S−50)＋(S−60) 恒等于 0。'],
 '7-48':['1-5','依次点第 1 天和第 5 天，看看关摊时一共赚了多少。','3-5','保持终点，改点第 3 天和第 5 天。少做两天，怎么多赚了？','头两天合计亏了 3 币。用第 5 天的累计值 6 减去第 2 天的 −3，得到 9 币。逐日比较时，要用今天之前的最小累计值，才能保证至少营业一天。']
});
const html=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const names=['入职大厅','海盗码头','星盘学院','概率鱼市','潮汐灯塔','期权交易所','算法机房'];
const scenes=['毕业证书','夕阳掌舵','观星之夜','金鱼上钩','提灯巡航','天平与金币','机房值班','寻找线索','彩虹留影'];
const photo=i=>'<span class="trailPic" role="img" aria-label="阿橘的纪念照 · '+scenes[i]+'" style="--tx:'+i%3*50+'%;--ty:'+Math.floor(i/3)*50+'%"></span>';
const storeKey='quant-cat.trails.v1',byKey=new Map(),pending=new Set();
let done=new Set(),sound=()=>{};
function load(){
 try{
  const raw=JSON.parse(localStorage.getItem(storeKey)||'[]');
  done=new Set(Array.isArray(raw)?raw.filter(id=>byKey.has(id)):[]);
 }catch{/* Storage can be unavailable. Keep the current session. */}
 for(const key of pending)done.add(key);
}
function refresh(){
 for(const e of document.querySelectorAll('[data-trail-count]'))e.textContent=done.size+' / '+byKey.size;
 for(const d of document.querySelectorAll('dialog.trailAlbum[open]'))d.dispatchEvent(new Event('trail-sync'));
}
function save(id){
 load();const fresh=!done.has(id);
 done.add(id);pending.add(id);
 try{localStorage.setItem(storeKey,JSON.stringify([...done]));pending.clear()}catch{}
 refresh();
 if(fresh)sound(done.size===byKey.size?[523,659,784,988,1047]:[523,784,880]);
}
function start(bank,ring){
 for(const q of bank)if(routes[q.key])byKey.set(q.key,q);
 sound=ring;load();
 window.addEventListener('storage',e=>{if(e.key===storeKey||e.key===null){load();refresh()}});
}
function door(){
 return '<button data-trail-album>'+photo(done.size===byKey.size?8:7)+'<span>猫爪实验册</span><strong data-trail-count>'+done.size+' / '+byKey.size+'</strong></button>';
}
function launch(q,id,order,misses,back){
 document.dispatchEvent(new CustomEvent('quant-card-open',{detail:q.key}));
 const d=window.CatStudy.lesson(q,id?q.options[id]:null,{parts:'e',initial:1,worksheet:true});
 if(back)for(const btn of d.querySelectorAll('.returnQ,[data-exit-comic]'))btn.textContent=back;
 d.dispatchEvent(new CustomEvent('trail-open',{detail:id}));
 return d;
}
function bind(d,q,lab,controls){
 const route=routes[q.key];if(!route)return;
 const sheet=document.createElement('section'),foot=document.createElement('div');
 sheet.className='trailSheet';sheet.setAttribute('aria-label','猫爪实验单');
 foot.className='trailFoot';foot.hidden=true;
 lab.before(sheet);lab.after(foot);
 const find=s=>sheet.querySelector(s);
 const frames=[];
 let open=false,wrong=null;
 const marker=()=>frames.length;
 const target=()=>route[marker()*2];
 const ready=()=>controls.value()===target();
 const letter=i=>'AB'[i];
 function guide(){
  const i=marker();
  lab.querySelectorAll('.trailTarget').forEach(e=>e.classList.remove('trailTarget'));
  if(!open||i>1)return;
  const hit=ready(),x=target();
  const focus=lab.querySelector('[data-case="'+x+'"],[data-v="'+x+'"]');
  if(focus&&!hit)focus.classList.add('trailTarget');
  const state=find('.trailLive');
  const actual=controls.value();
  const reading=hit?controls.snapshot()[0]:'';
  const now=actual==null?'':hit?(reading.length>38||reading.includes('\n')?'✓ 已对上':'✓ '+reading):'当前 · '+controls.label(actual);
  if(state.textContent!==now)state.textContent=now;
  sheet.classList.toggle('onTarget',hit);
  for(const el of [sheet,foot]){
   const b=el.querySelector('[data-trail-do]');
   b.classList.toggle('trailReady',hit);
   b.textContent=hit?'记录 '+letter(i)+' ✓':'阿橘示范 →';
  }
 }
 function entry(){
  return '<button data-trail-start>'+photo(wrong?7:q.ch-1)+'<span><b>猫爪实验单</b></span><i>'+
   (frames.length===2?'回看':frames.length?'继续':done.has(q.key)?'重做':'开始')+' ›</i></button>';
 }
 function clue(){
  if(!wrong)return '';
  const why=window.CatClues?.[q.key]?.[wrong-1]||q.hint;
  return '<details class="trailClue"><summary>回看错选 · '+html(q.options[wrong])+'</summary>'+
   (window.CatPlainView?.feedback(why,q.key)||'<p>'+html(why)+'</p>')+'</details>';
 }
 function finish(){
  return '<div class="trailPrint"><div class="trailCaption"><button data-trail-zoom aria-label="放大纪念照">'+photo(q.ch-1)+'</button><div><small>'+names[q.ch-1]+'　/　'+q.key+
   '</small><h3>'+(pending.has(q.key)?'本次有效':scenes[q.ch-1]+' ✓')+'</h3></div></div>'+
   '<div class="trailPair">'+frames.map(([title,reading,note],i)=>
    '<div><button data-trail-show="'+i+'" aria-pressed="false"><small>'+letter(i)+' · '+html(title)+'</small><b>'+html(reading)+
    '</b><span>图上回看 ↘</span></button><details><summary>观察笔记</summary><p>'+html(note)+'</p></details></div>').join('')+'</div>'+
   '<p class="trailResult">'+html(route[4])+'</p>'+
   '<div class="trailLinks"><button data-trail-zoom>看照片</button><button data-trail-repeat>再做一遍</button><button data-trail-proof>看完整推导 →</button></div></div>';
 }
 function render(){
  const i=marker();
  sheet.classList.toggle('unfolded',open);
  foot.hidden=!open||i===2;
  if(!open)sheet.innerHTML=entry();
  else{
   const content=i===2?finish():
    '<div class="trailTask">'+photo(i?8:7)+'<div><b>'+letter(i)+' · '+html(controls.label(target()))+
    '</b><p>'+html(route[2*i+1])+'</p></div></div>'+
    '<div class="trailActions"><span class="trailLive" role="status"></span><button data-trail-do></button></div>';
   sheet.innerHTML='<div class="trailHead"><span>猫爪实验单　'+(i===2?'✓ 完成':i?'② 再观察':'① 先观察')+'</span>'+
    '<button data-trail-fold>收起 ↑</button></div>'+clue()+content;
   if(i<2)foot.innerHTML='<span>'+letter(i)+' · '+html(controls.label(target()))+'</span><button data-trail-do></button>';
  }
  guide();
  if(i===2&&open)highlight();
 }
 function reveal(){
  d.querySelector('[data-strip="1"]')?.click();
  const b=find('[data-trail-do],[data-trail-start],[data-trail-show]');
  b?.focus({preventScroll:true});
 }
 function start(id){
  if(id)wrong=id;
  open=true;render();reveal();
 }
 function record(){
  if(!open||marker()>1)return;
  if(!ready()){
   controls.go(target());
   guide();
   reveal();
   return;
  }
  frames.push([controls.label(target()),...controls.snapshot()]);
  window.CatMedals?.event('explore',q.key);
  if(marker()===2)save(q.key);
  render();reveal();
 }
 function highlight(){
  sheet.querySelectorAll('[data-trail-show]').forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(controls.value()===route[2*i]));
  });
 }
 function act(e){
  const b=e.target.closest('button');if(!b)return;
  const a=b.dataset;
  if('trailStart'in a)start();
  if('trailDo'in a)record();
  if('trailFold'in a){open=false;render();reveal()}
  if('trailRepeat'in a){frames.length=0;start()}
  if('trailZoom'in a)enlarge(q.ch-1);
  if('trailProof'in a)window.CatStudy.showProof(d);
  if('trailShow'in a){
   controls.go(route[2*Number(a.trailShow)]);highlight();
   const lead=d.querySelector('.studyHeading');
   const top=getComputedStyle(lead).position==='sticky'?lead.getBoundingClientRect().bottom:d.getBoundingClientRect().top;
   d.scrollTop+=lab.getBoundingClientRect().top-top-8;
   lab.tabIndex=-1;lab.focus({preventScroll:true});
  }
 }
 sheet.onclick=foot.onclick=act;
 lab.addEventListener('trail-change',()=>{if(open){if(marker()===2)highlight();else guide()}});
 d.addEventListener('trail-open',e=>start(e.detail));
 render();
}
const letters=[
 ['毕业典礼散场了，我又折回来敲了一次门。','我请同伴只看我写的步骤，自己重算一遍。它停下来的那一行，就是我下次要讲清楚的地方。'],
 ['海风差点把选票吹进海里！','后来我把两张分配表压在金币下面，一张写“现在收下”，一张写“等下一轮”。每只猫投哪一票，一眼就看出来了。'],
 ['今晚的星图上藏着两条平平的切线。','一条躺在山尖，一条窝在谷底。我把两处的二阶导数写在镜筒上，左边是负，右边是正。'],
 ['小金鱼把尾巴一甩，水珠溅湿了我的账本。','还好，四种搭配都能认出来。金银和银金各占一行，亮灯只划掉银银。这回我没把两行合成一行。'],
 ['今晚走到桥中央，灯塔和码头看起来一样远。','从这里走到任一桥头平均要 25 步。我把爪印数到 25 还没到岸。原来平均步数，也没答应每次都准点呀。'],
 ['我在两只秤盘里，放进了长得很不一样的合约。','先挑一个很低的到期价，再挑一个很高的。两次都一样还不够，我得逐段检查中间每个价格的支付。'],
 ['机房的纸带滚了一地，我用尾巴按住了最低的那一行。','先拿今天的累计收益减去昨天为止的最低记录，再更新最低记录。顺序反过来，亏钱时就会偷偷挑中空区间。'],
 [],
 ['咔嚓！镜头边那一小块橘色，是我忘记收好的爪子。','七座岛的笔记都收齐了。现在把笔记合起来，从你最喜欢的一题开始，讲给我听听吧。']
];
function enlarge(i){
 if(document.querySelector('.trailPostcard[open]'))return;
 const d=window.CatStudy.pop((names[i]||'七岛')+' · '+scenes[i],'trailPostcard',
  '<div class="trailStamp"><div class="trailPaper">'+photo(i)+'<div><b>'+letters[i][0]+'</b><p>'+letters[i][1]+'</p><em>—— 阿橘</em></div></div><button class="studyGo" data-photo-back>收好纪念照</button></div>');
 d.querySelector('[data-photo-back]').onclick=()=>d.close();
}
function album(){
 if(document.querySelector('.trailAlbum[open]'))return;
 load();
 const data=[...byKey.values()];
 const sets=names.map((_,i)=>data.filter(q=>q.ch===i+1));
 const firstMissing=group=>group.find(q=>!done.has(q.key));
 let ch=firstMissing(data)?.ch||1;
 const d=window.CatStudy.pop('猫爪实验册','trailAlbum','<div class="trailBody"></div>');
 const body=d.querySelector('.trailBody');
 const $=s=>body.querySelector(s);
 body.innerHTML='<div class="trailDeck" aria-label="选择岛屿">'+names.map((name,i)=>
  '<button data-trail-island="'+(i+1)+'">'+photo(i)+'<b>'+name+'</b><small></small></button>').join('')+
  '<button class="trailReward" data-trail-rainbow>'+photo(8)+'<b>彩虹留影</b><small data-trail-count></small></button></div>'+
  '<div class="trailSelect"><div class="trailScene"></div><div class="trailChoose">'+
  '<h3></h3><select aria-label="选择实验题目"></select><p class="trailQuestion"></p>'+
  '<details class="trailSaved"><summary>翻开这题的实验笔记</summary><p></p></details>'+
  '<div class="trailLinks"><button data-trail-zoom>看照片</button><button data-trail-next>下一张空白页</button><button data-trail-play>做实验 →</button></div></div></div>'+
  '<p class="trailTip" role="status"></p>';
 const pick=$('select');
 function show(){
  const q=byKey.get(pick.value);
  $('.trailQuestion').textContent=q.q;
  $('[data-trail-play]').textContent=done.has(q.key)?'重做实验 →':'做实验 →';
  $('.trailSaved').hidden=!done.has(q.key);
  $('.trailSaved').open=false;
  $('.trailSaved p').textContent=done.has(q.key)?routes[q.key][4]:'';
  $('[data-trail-zoom]').hidden=!sets[ch-1].some(r=>done.has(r.key));
  $('.trailScene').innerHTML=photo(ch-1)+'<b>'+scenes[ch-1]+'</b>';
 }
 function select(stage=ch,keep=false){
  ch=stage;
  const group=sets[ch-1],key=keep?pick.value:null;
  const completed=done.size===data.length;
  body.querySelectorAll('[data-trail-island]').forEach((b,i)=>{
   const total=sets[i].length,n=sets[i].filter(q=>done.has(q.key)).length;
   b.querySelector('small').textContent=(n===total?'★ ':'')+n+' / '+total;
   b.classList.toggle('blankPhoto',!n);
   b.setAttribute('aria-pressed',String(i+1===ch));
  });
  $('.trailReward').classList.toggle('blankPhoto',!completed);
  $('.trailReward').disabled=!completed;
  $('[data-trail-count]').textContent=done.size+' / '+data.length;
  $('.trailTip').textContent=pending.size?'有记录暂时只能保留在本页。':'';
  $('h3').textContent=names[ch-1];
  pick.innerHTML=group.map(q=>'<option value="'+q.key+'">'+(done.has(q.key)?'✓ ':'')+q.key+' · '+html(q.title)+'</option>').join('');
  pick.value=group.some(q=>q.key===key)?key:(firstMissing(group)||group[0]).key;
  $('[data-trail-next]').hidden=completed;
  show();
 }
 pick.onchange=show;
 body.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.trailIsland)select(+b.dataset.trailIsland);
  if(b.hasAttribute('data-trail-zoom'))enlarge(ch-1);
  if(b.hasAttribute('data-trail-rainbow'))enlarge(8);
  if(b.hasAttribute('data-trail-next')){
   const at=data.findIndex(q=>q.key===pick.value);
   const q=firstMissing([...data.slice(at+1),...data.slice(0,at+1)]);
   if(q){select(q.ch);pick.value=q.key;show();pick.focus()}
  }
  if(b.hasAttribute('data-trail-play'))launch(byKey.get(pick.value),null,null,null,'回到实验册');
 };
 d.addEventListener('trail-sync',()=>select(ch,true));
 select();
}
window.CatTrail={bind,door,album,start,launch};
})();
