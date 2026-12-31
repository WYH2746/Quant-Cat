/* Cat chalkboard. Practice tracks the last attempt for each question, never
   the text a student typed. A pack is a finite local queue, not a game save. */
(()=>{
'use strict';
const rows=window.CatChalkRows,math=window.ChalkMath;
const key='quant-cat.chalk.v1';
const names=['七座岛','入职大厅','海盗码头','星盘学院','概率鱼市','潮汐灯塔','期权交易所','算法机房'];
const statuses={all:'全部题目',new:'还没练',again:'再练一次',star:'独立完成',mistake:'主线错题'};
const html=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const explain=(text,id)=>'<p class="cpHint">'+(window.CatPlainView?.inline(text,id)??html(text))+'</p>';
// Match a known slip by value, even when the learner typed an equivalent fraction.
const slips={
 '1-3':{"0":"第一步也可能向左","1":"第一步也可能向右"},
 '1-4':{"2":"正反和反正是两种顺序","4":"已知出现过正面"},
 '2-1':{"1":"加上船长自己也只有两票","3":"这是总票数"},
 '2-22':{"72":"72 是两份 xy","97":"97 是两个平方的和"},
 '3-9':{"1":"1 包括了左右两半","2":"这里问除以几"},
 '3-17':{"4":"温差在变小","3/4":"这是已经降掉的比例"},
 '4-1':{"50":"两种原因可能同时出现","58":"黑板上问的是晚点概率"},
 '4-7':{"6":"两种花纹互换也要算","16":"两种花纹不能相同"},
 '4-16':{"2":"金银和银金得分开数","4":"别忘了灯已经亮了"},
 '4-18':{"1/8":"还漏了选筒这一步","1/10":"普通筒一共有 9 个"},
 '4-24':{"1/4":"还可能到第二代才空","7/16":"两条鱼的结果彼此独立"},
 '4-27':{"5/7":"吃完还会补回","6/7":"这只是第一口安全的概率"},
 '5-28':{"2":"负号也要乘进括号里","4":"括号里也有 p"},
 '5-38':{"2/5":"这只是第二次抽中的概率","8/15":"红色先被抽到会怎样？"},
 '5-45':{"2":"别漏了手续费","3":"油舱装得下，钱够吗？"},
 '6-6':{"80":"还得乘上表里的概率","35.2":"这算的是行权款那一项"},
 '6-31':{"92":"两次出险可能同时发生","96":"这是一艘船的概率"},
 '6-47':{"0.54":"这用的是 d₁","0.38":"还要把 d₂ 换成 −d₂"},
 '7-10':{"1/8":"已知第 3 条被选中","1/3":"这只算了最初入选"},
 '7-15':{"5":"必须算到第 3 天","-2":"也可以提前几天开摊"},
 '7-30':{"0.217":"这是圆外的比例","3.132":"这里还不用乘面积"},
 '7-31':{"12":"还要减去中间点温度的两倍","-3":"先别乘网格比值"},
 '7-62':{"0":"还要和第 1 天比","-10":"今天的累计值不能用"}
};
const portrait=(m=0)=>'<span class="chalkFace fur'+m+'" aria-hidden="true"></span>';
const bank=new Map(),pending=new Map();
let ratings=new Map(),sound=()=>{},mistakes=()=>[];
// "review" means a past star is retained while this step is back in the practice queue.
const starred=id=>['star','review'].includes(ratings.get(id));
const mark=id=>ratings.get(id)==='review'?'again':ratings.get(id)||'new';
const buddies=['阿橘','白爪','海盗船长','阿七','小满','灰尾','可可','卷毛'];
function badge(btn){
 const id=btn.dataset.chalkKey,state=mark(id);
 btn.dataset.stamp=state;
 btn.querySelector('small').textContent=state==='star'?'★':state==='again'?'再练':'';
}
function read(){
 try{
  const data=JSON.parse(localStorage.getItem(key));
  ratings=new Map(data&&typeof data==='object'&&!Array.isArray(data)?
   Object.entries(data).filter(([id,r])=>bank.has(id)&&['star','again','review'].includes(r)):[]);
 }catch{/* Keep this tab's practice record, including unsaved changes. */}
 pending.forEach((r,id)=>ratings.set(id,r));
}
function counts(){
 const ids=[...ratings.keys()];
 return {stars:ids.filter(starred).length,again:ids.filter(k=>mark(k)==='again').length};
}
function tally(){
 const {stars}=counts();
 return '<b>猫爪黑板</b><strong'+(stars?'':' hidden')+'>★ '+stars+' / '+bank.size+'</strong>';
}
function refresh(){
 for(const t of document.querySelectorAll('[data-chalk-tally]'))t.innerHTML=tally();
 for(const t of document.querySelectorAll('[data-chalk-key]'))badge(t);
 document.querySelector('.chalkDesk[open]')?.dispatchEvent(new Event('chalk-sync'));
}
function save(id,state){
 read();
 const won=state==='star'&&!starred(id);
 if(state==='again'&&starred(id))state='review';
 pending.set(id,state);ratings.set(id,state);
 try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(ratings)));pending.clear()}catch{}
 refresh();if(won)sound([587,784,988]);
}
function start(all,ring,getMistakes){
 for(const q of all)if(rows[q.key])bank.set(q.key,q);
 sound=ring;mistakes=getMistakes;read();
 window.addEventListener('storage',e=>{
  if(e.key===key||e.key===null){read();refresh()}
 });
 document.addEventListener('click',e=>{
  if(e.target.closest('[data-chalk-door]'))open();
 });
}
function door(){
 return '<button class="chalkDoor" data-chalk-door>'+portrait(0)+'<span data-chalk-tally>'+tally()+'</span></button>';
}
function attach(host,q){
 if(!host||!bank.has(q.key)||document.querySelector('.chalkDesk[open]'))return;
 const b=document.createElement('button');
 b.dataset.chalkKey=q.key;
 b.innerHTML=portrait(0)+'<span>猫爪黑板</span><small></small>';
 b.onclick=()=>open(q.key);
 host.append(b);
 badge(b);
}
function mix(xs){
 const out=[...xs];
 for(let i=out.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];
 }
 return out;
}
const options=entries=>entries.map(([v,label])=>'<option value="'+v+'">'+html(label)+'</option>').join('');
function open(single){
 if(document.querySelector('.chalkDesk[open]'))return;
 read();
 const parent=document.querySelector('.hasEpisode[open]');
 const d=window.CatStudy.pop('猫爪黑板','chalkDesk','<div class="chalkWrap"></div>');
 const box=d.querySelector('.chalkWrap');
 const $=s=>box.querySelector(s);
 const all=[...bank.keys()];
 let id=single||'',chapter=0,filter='all',pack=null;
 let round;
 const order=()=>all.filter(k=>(!chapter||bank.get(k).ch===chapter)&&window.CatDifficulty?.allows(k)!==false);
 const pool=()=>{
  const wrong=new Set(mistakes());
  return order().filter(k=>filter==='all'||(filter==='mistake'?wrong.has(k):filter==='star'?starred(k):filter===mark(k)));
 };
 function recommended(xs){return xs.find(k=>mark(k)==='again')||xs.find(k=>mark(k)==='new')||xs[0]}
 function menu(){
  if(single)return '';
  return '<div class="chalkMenu"><select data-chalk-ch aria-label="黑板章节">'+options(names.map((v,i)=>[i,v]))+'</select>'+
   '<select data-chalk-filter aria-label="按练习情况筛选">'+options(Object.entries(statuses))+'</select>'+
   '<select data-chalk-pick aria-label="黑板题号"></select>'+
   '<button data-chalk-pack title="从当前筛选中抽最多五题">五题便当</button></div>';
 }
 box.innerHTML=menu()+'<div class="chalkPack" hidden></div><div class="chalkStage"></div>'+
  '<div class="chalkFooter"><span data-chalk-stats></span><small data-chalk-storage role="status"></small></div>';
 const stage=$('.chalkStage');
 function focus(target){
  if(!target)return;
  target.focus({preventScroll:true});
  const a=target.getBoundingClientRect(),top=d.querySelector('.studyHeading').getBoundingClientRect().bottom+9;
  const end=d.getBoundingClientRect().bottom-14;
  if(a.bottom>end||a.top<top)d.scrollTop+=Math.min(a.top-top,a.bottom-end);
 }
 function sync(){
  const {stars,again}=counts();
  $('[data-chalk-stats]').textContent='★ 独立完成 '+stars+' / '+bank.size+'　再练 '+again;
  $('[data-chalk-storage]').textContent=pending.size?'记录暂存在本页。':'';
  if(single)return;
  $('.chalkMenu').hidden=!!pack;
  $('.chalkPack').hidden=!pack;
  if(pack){
   const p=$('.chalkPack');
   const slots=pack.ids.map((k,i)=>{
    const done=pack.results.get(k);
    const label='第 '+(i+1)+' 格'+(done==='star'?' · 金鱼奖励':done?' · 再练一次':i===pack.at?' · 正在练习':'');
    const item=done?window.sprite(done==='star'?'fish2':'fish0'):i+1;
    return '<i class="'+(done||'')+(i===pack.at?' active':'')+'" title="'+label+'" aria-label="'+label+'">'+item+'</i>';
   }).join('');
   p.innerHTML='<b>'+pack.ids.length+' 题便当</b><span aria-label="共 '+pack.ids.length+' 题，已练 '+pack.results.size+' 题">'+slots+'</span><button data-chalk-stop>回选题</button>';
   return;
  }
  const ids=pool(),sel=$('[data-chalk-pick]');
  // Keep the current question in view if this attempt changed its membership.
  if(id&&!ids.includes(id))ids.unshift(id);
  const marks={star:'★ ',again:'↻ ',new:''};
  sel.innerHTML=ids.length?options(ids.map(k=>[k,marks[mark(k)]+k+' · '+bank.get(k).title])):'<option>暂无题目</option>';
  if(id)sel.value=id;
  sel.disabled=!ids.length;
  $('[data-chalk-pack]').disabled=!pool().length;
 }
 function advance(){
  if(pack){
   if(++pack.at===pack.ids.length){report();return}
   turn(pack.ids[pack.at]);return;
  }
  const index=all.indexOf(id),valid=new Set(pool());
  valid.delete(id);
  turn([...all.slice(index+1),...all.slice(0,index)].find(k=>valid.has(k))||'');
 }
 function lunch(){
  const ids=pool();
  if(!ids.length)return;
  // Prioritize previous trouble spots, then unread pages. Draw without replacement.
  const batch=['again','new','star'].flatMap(tag=>mix(ids.filter(k=>mark(k)===tag))).slice(0,5);
  pack={ids:batch,results:new Map(),at:0};
  turn(batch[0]);
 }
 function report(){
  id='';round=null;sync();
  const stars=pack.ids.filter(k=>pack.results.get(k)==='star').length;
  stage.innerHTML='<div class="chalkReport"><div>'+portrait(stars?3:1)+'<div><h3>这盒吃完啦！</h3><b>独立完成 '+stars+' / '+pack.ids.length+' 步</b></div></div>'+
   pack.ids.map(k=>{
    const q=bank.get(k),r=rows[k];
    return '<details><summary>'+(pack.results.get(k)==='star'?'★ ':'↻ ')+k+' · '+html(q.title)+'</summary><b>'+html(r[0].replace('□',()=>r[1]))+'</b>'+explain(r[5],k)+'</details>';
   }).join('')+'<div class="chalkTools"><button data-chalk-stop>回到选题</button>'+
    (pool().length?'<button class="studyGo" data-chalk-pack>再来一盒</button>':'')+'</div></div>';
  d.scrollTop=0;
  const heading=$('.chalkReport h3');heading.tabIndex=-1;heading.focus({preventScroll:true});
  sound([523,659,784,1047]);
 }
 function turn(next,shouldFocus=true){
  id=next||'';round=null;
  sync();
  if(!id){
   stage.innerHTML='<div class="chalkEmpty">'+portrait(1)+'<b>这一组没有其他题啦</b><button data-chalk-reset>看全部题</button></div>';
   d.scrollTop=0;focus($('[data-chalk-reset]'));return;
  }
  // Even the intermediate prompt can supply a clue on the main route.
  document.dispatchEvent(new CustomEvent('quant-card-open',{detail:id}));
  const q=bank.get(id),row=rows[id],numeric=math.numeric(row),percent=math.isPercent(row[0]);
  const [before,after]=row[0].split('□');
  const tail=after.replace(/^\s+(?=[，。？！、；])/,'');
  const blank=numeric?'<input data-chalk-input type="text" inputmode="decimal" maxlength="64" aria-label="填入数值'+(percent?'，单位为百分号':'')+'" spellcheck="false" autocomplete="off" placeholder="?">':
   '<span data-chalk-hole aria-label="空格">?</span>';
  round={q,row,numeric,percent,assisted:false,finished:false};
  const select=single?'':('<button data-chalk-next'+(pack?' disabled':'')+'>'+(pack?'下一步':'下一题')+' →</button>');
  stage.innerHTML='<details class="chalkPrompt" open><summary>'+id+'　'+html(q.title)+'</summary>'+explain(q.q,id)+'</details>'+
   '<div class="slate"><div class="slateArt">'+portrait(0)+'</div><div class="slateText">'+
   '<div class="slateLabel"><b>'+(percent?'填百分号前的数':'帮阿橘补一笔')+'</b></div>'+
   '<p class="slateLine">'+html(before)+'<span class="slateBlank">'+blank+'</span>'+(percent?'<span data-chalk-percent>%</span>'+html(tail.replace(/^\s*[%％]/,'')):html(tail))+'</p></div></div>'+
   '<div class="chalkInteract">'+
    (numeric?'<div class="chalkKeys"><button data-keypad="sign" aria-label="切换正负号">±</button>'+
     '<button data-keypad="/" aria-label="输入分数线">/</button><button data-keypad="." aria-label="小数点">.</button>'+
     '<button data-chalk-test class="studyGo">交给阿橘 ✓</button></div>':'')+
    '<div class="chalkTiles'+(row.slice(1,4).some(x=>x.length>6)?' longWords':'')+'" '+(numeric?'hidden':'')+'>'+mix(row.slice(1,4)).map(v=>'<button data-chalk-word>'+html(v)+'</button>').join('')+'</div>'+
    '<div class="chalkTips"><button data-chalk-tip>一点提示</button>'+(numeric?'<button data-chalk-tiles>看备选</button>':'')+
    '<button data-chalk-answer>看这一步</button></div></div>'+
    '<div class="chalkReply" aria-live="polite" tabindex="-1" hidden></div>'+
    '<div class="chalkTools"><button data-chalk-close>'+(single?(parent?'回讲解':'回原题'):'回海图')+'</button>'+
     (parent?'':'<button data-chalk-read>原题漫画</button>')+
     '<button data-chalk-draw>画草稿</button>'+select+'</div>';
  const input=$('[data-chalk-input]');
  if(input){
   input.onkeydown=e=>{
    if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();submit(input.value)}
   };
   input.oninput=()=>{
    input.removeAttribute('aria-invalid');
    if(percent)$('[data-chalk-percent]').hidden=/[%％]$/.test(input.value.trim());
    input.style.width=Math.min(17,Math.max(5,input.value.length+2))+'ch';
   };
  }
  d.scrollTop=0;
  if(shouldFocus)$('.chalkPrompt summary').focus({preventScroll:true});
 }
 function mood(i){
  $('.slateArt').innerHTML=portrait(i);
 }
 function reply(title,text,kind){
  const el=$('.chalkReply');
  el.hidden=false;el.className='chalkReply '+kind;
  const ch=round.q.ch;
  const who=kind==='good'||kind==='tip'?ch:0;
  el.innerHTML='<div class="chalkSays"><span class="chalkFriend">'+window.CatManga.face(who,kind==='good'?2:kind==='wrong'?3:1)+'</span>'+
   '<div><small>'+buddies[who]+'</small><b>'+html(title)+'</b></div></div>'+explain(text,id);
  return el;
 }
 function assist(){
  if(round.assisted||round.finished)return;
  round.assisted=true;
  save(id,'again');
 }
 function guide(){
  assist();mood(1);
  const note=reply('试试这一步',round.row[4],'tip');
  focus(note);
 }
 function finish(given,peek){
  const r=round;
  r.finished=true;
  const grade=(peek||r.assisted)?'again':'star';
  if(pack)pack.results.set(id,grade);
  save(id,grade);
  mood(peek?1:3);
  $('.slateBlank').textContent=r.row[1];
  if(r.percent)$('[data-chalk-percent]').hidden=false;
  $('.slate').classList.add('filled');
  $('.chalkInteract').hidden=true;
  const title=peek?'这一格填 '+r.row[1]+(r.percent?'%':''):grade==='star'?'★ 一次填对！':'这次答对啦！';
  const msg=reply(title,r.row[5],peek?'tip':'good');
  if(!peek&&r.numeric&&given.trim()!==r.row[1]){
   const line=document.createElement('div');line.className='chalkEquivalent';
   const typed=given.trim();
   const unit=r.percent?'%':'';
   line.textContent='你的写法 '+typed+(unit&&!/[%％]$/.test(typed)?unit:'')+' ＝ '+r.row[1]+unit;
   msg.querySelector('.chalkSays').after(line);
  }
  const nav=$('[data-chalk-next]');
  if(nav){
   nav.disabled=false;nav.classList.add('studyGo');
   if(pack&&pack.at===pack.ids.length-1)nav.textContent='打开小结 →';
  }
  if(!pack){
   const retry=document.createElement('button');retry.dataset.chalkRedo='';retry.textContent='擦掉重写';
   msg.append(retry);
  }
  focus(msg);
  const end=$('.chalkTools').getBoundingClientRect().bottom-d.getBoundingClientRect().bottom+12;
  if(end>0)d.scrollTop+=Math.min(end,Math.max(0,msg.getBoundingClientRect().top-d.querySelector('.studyHeading').getBoundingClientRect().bottom-8));
 }
 function submit(given){
  if(!round||round.finished)return;
  const r=round,input=$('[data-chalk-input]');
  const correct=r.numeric?math.equivalent(given,r.row[1],r.percent):given===r.row[1];
  if(correct===null){
   const warning=given.trim()?'可写整数、小数或分数，如 −2、0.5、1/2。分母不能为零。':'在问号处写一个数，或点「看备选」。';
   input.setAttribute('aria-invalid','true');
   reply('请检查写法',warning,'tip');
   focus(input);return;
  }
  if(correct){finish(given,false);return}
  assist();mood(2);
  const matches=value=>r.numeric?math.equivalent(given,value,r.percent):given===value;
  const common=slips[id]&&Object.keys(slips[id]).find(matches);
  const clue=common?slips[id][common]:r.numeric&&math.retryClue(given,r.row[1],r.percent);
  const note=reply(clue||'再试一次',r.row[4],'wrong');
  if(input){
   if(input.value!==given){
    input.value=given;
    input.dispatchEvent(new Event('input'));
   }
   input.setAttribute('aria-invalid','true');input.select();
  }
  else $('[data-chalk-hole]').textContent=given;
  for(const b of box.querySelectorAll('[data-chalk-word]')){
   if(matches(b.textContent)){b.classList.add('miss');b.setAttribute('aria-label',given+'，再想想')}
  }
  const edge=note.getBoundingClientRect().bottom-d.getBoundingClientRect().bottom+10;
  if(edge>0)d.scrollTop+=Math.min(edge,Math.max(0,$('.slateLine').getBoundingClientRect().top-d.querySelector('.studyHeading').getBoundingClientRect().bottom-8));
 }
 function type(symbol){
  const input=$('[data-chalk-input]');if(!input)return;
  if(symbol==='sign'&&input.value.length<input.maxLength){
   input.value=/^[-−－]/.test(input.value)?input.value.slice(1):'-'+input.value.replace(/^[+＋]/,'');
  }else if(symbol!=='sign'&&input.value.length<input.maxLength){
   input.setRangeText(symbol,input.selectionStart,input.selectionEnd,'end');
  }
  input.dispatchEvent(new Event('input'));input.focus();
 }
 if(!single){
  $('[data-chalk-ch]').onchange=e=>{chapter=+e.target.value;turn(recommended(pool()),false)};
  $('[data-chalk-filter]').onchange=e=>{filter=e.target.value;turn(recommended(pool()),false)};
  $('[data-chalk-pick]').onchange=e=>turn(e.target.value,false);
 }
 box.onclick=e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  const a=b.dataset;
  if('chalkClose'in a){d.close();return}
  if('chalkPack'in a){lunch();return}
  if('chalkStop'in a){pack=null;turn(recommended(pool()));return}
  if('chalkReset'in a){
   chapter=0;filter='all';
   $('[data-chalk-ch]').value=0;$('[data-chalk-filter]').value='all';
   turn(recommended(pool()));return;
  }
  if(!round)return;
  if('chalkNext'in a){advance();return}
  if('chalkDraw'in a){window.CatStudy.draw(round.q);return}
  if('chalkRead'in a){
   assist();
   const lesson=window.CatStudy.originalComic(round.q);
   lesson.querySelector('.returnQ').textContent='回到黑板';
   return;
  }
  if('chalkRedo'in a){turn(id);return}
  if(round.finished)return;
  if('keypad'in a)type(a.keypad);
  else if('chalkTest'in a)submit($('[data-chalk-input]').value);
  else if('chalkWord'in a)submit(b.textContent);
  else if('chalkTip'in a)guide();
  else if('chalkTiles'in a){
   assist();mood(1);
   const tiles=$('.chalkTiles');
   tiles.hidden=false;b.hidden=true;
   focus(tiles.querySelector('button'));
  }
  else if('chalkAnswer'in a)finish('',true);
 };
 d.addEventListener('chalk-sync',sync);
 turn(single||recommended(pool()),false);
 return d;
}
window.CatChalk={start,open,attach,door};
})();
