(() => {
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const el=id=>document.getElementById(id), pad=n=>String(n).padStart(2,'0');
const fmt=x=>String(Math.round(x*10000)/10000), pc=x=>fmt(100*x)+'%';
const chapters=['鱼市开张','潮汐航线','对冲交易台'];
const badges=['鱼市估价师','概率领航员','对冲操盘手'];
const symbols=['fish2','boat','chest'], engines=[Market,Walk,Hedge];
const paths={
  map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6-14v16',
  book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  sound:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
  mute:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',
  right:'M5 12h14m-6-6 6 6-6 6',reset:'M4 10a8 8 0 1 1 2 8M4 4v6h6',
  close:'M6 6l12 12M18 6L6 18',dice:'M4 3h16l1 1v16l-1 1H4l-1-1V4zM7 7h.3m9.7 0h.3M12 12h.3M7 17h.3m9.7 0h.3',
  done:'M4 12l6 6L20 6',chart:'M3 4v16h18M6 14l4-4 4 3 6-8m-5 0h5v5',
  paw:'M8 12q4-5 8 0l3 4q2 6-7 3-9 3-7-3zM3 10h.1M8 5h.1M16 5h.1M21 10h.1'
};
function icon(n){return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[n]+'"/></svg>';}
const storeKey='quant-cat.harbor.v1';
let save={done:[],sound:false,index:0,bonus:false};
const valid=i=>Number.isInteger(i)&&i>=0&&i<12;
try{
 const s=JSON.parse(localStorage.getItem(storeKey));
 if(s&&Array.isArray(s.done)){
  save.done=Array.from(new Set(s.done.filter(n=>Number.isInteger(n)&&n>=0&&n<24)));
  save.index=valid(s.index)?s.index:0;
  save.bonus=!!s.bonus&&save.done.includes(save.index);
  save.sound=s.sound===true;
 }
}catch{el('saveError').hidden=false;}
function persist(){try{localStorage.setItem(storeKey,JSON.stringify(save));}catch{el('saveError').hidden=false;}}
const has=(n,b=false)=>save.done.includes(n+(b?12:0));
const completed=()=>save.done.filter(i=>i<12).length;
const chapterCount=c=>[0,1,2,3].filter(i=>has(c*4+i)).length;
function getLevel(n,b=false){return engines[Math.floor(n/4)].level(n%4,b);}
let audio;
function chime(kind='click'){
 if(!save.sound)return;
 try{
   audio=audio||new (window.AudioContext||window.webkitAudioContext)();
   if(audio.state==='suspended')audio.resume();
   const tunes={click:[620],win:[523,659,784,1047],try:[330,247],sim:[392,523,659],coin:[784,988]};
   tunes[kind].forEach((f,j)=>{
     const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+j*.085;
     o.frequency.value=f;o.type='square';g.gain.setValueAtTime(.029,t);g.gain.exponentialRampToValueAtTime(.0001,t+.14);
     o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.15);
   });
 }catch{}
}
function header(){
 el('score').innerHTML=sprite('star')+'<strong>'+save.done.length+'</strong><span class="wide">/ 24</span>';
 el('audio').innerHTML=icon(save.sound?'sound':'mute');
 el('audio').setAttribute('aria-label',save.sound?'关闭音效':'开启音效');
 el('audio').setAttribute('aria-pressed',save.sound?'true':'false');
}
function route(){
 const nodes=Array.from({length:12},(_,i)=>'<button data-go="'+i+'" title="'+pad(i+1)+' · '+getLevel(i).title+'" aria-label="第 '+(i+1)+' 关 '+getLevel(i).title+'" class="'+(i===idx?'current ':'')+(has(i,true)?'gold':has(i)?'done':'')+'" '+(i===idx?'aria-current="step"':'')+'><i></i></button>').join('');
 el('route').innerHTML='<button class="chapter" data-action="map">第'+['一','二','三'][mode]+'章 <span>·</span> '+chapters[mode]+'</button><div class="dots">'+nodes+'</div><span class="position">'+pad(idx+1)+' <i>/</i> 12</span>';
}
const modal=el('modal');
function close(){if(modal.open)modal.close();}
function dialog(title,body,style=''){
 modal.className=style;
 modal.innerHTML='<div class="modalhead"><h2 id="modalTitle">'+title+'</h2><button data-action="close" aria-label="关闭">'+icon('close')+'</button></div><div class="modalbody">'+body+'</div>';
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 modal.querySelector('button').focus({preventScroll:true});
}
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}});
function stars(n){return [false,true].map(b=>'<span class="'+(has(n,b)?'lit':'dim')+'">'+sprite('star')+'</span>').join('');}
function map(){
 const sections=chapters.map((ch,c)=>'<section class="mapchapter"><h3>'+sprite(symbols[c])+ch+'<small>'+chapterCount(c)+' / 4</small></h3><div class="mapgrid">'+Array.from({length:4},(_,i)=>{
   const n=c*4+i,m=getLevel(n);
   return '<button data-go="'+n+'" class="leveltile '+(idx===n?'here':'')+'"><span><b>'+pad(n+1)+'</b>'+stars(n)+'</span><strong>'+m.title+'</strong><small>'+m.topic+'</small></button>';
 }).join('')+'</div></section>').join('');
 dialog('关卡地图',sections,'large');
}
function trophy(){
 const full=completed()===12;
 const title=save.done.length===24?'实战台大师':full?'橘港交易员':'实习交易员';
 const b=chapters.map((_,c)=>'<div class="medal '+(chapterCount(c)===4?'got':'')+'">'+sprite(symbols[c])+'<b>'+badges[c]+'</b><span>'+chapterCount(c)+' / 4 关</span></div>').join('');
 dialog('我的工牌','<div class="medals"><div class="portrait">'+sprite('cat')+'</div><h3>'+title+'</h3><p>通关 '+completed()+' / 12　 ·　星星 '+save.done.length+' / 24</p><div class="badgeRow">'+b+'</div></div><button class="primary" data-action="unfinished">'+(save.done.length===24?'回到交易所':full?'继续加星':'去下一道未通关')+icon('right')+'</button>');
}
function shortReview(n,b,proof){
 const id='trade-'+(n+(b?12:0));
 return window.CatPlainView?.review(id,proof,'explain')||'<p class="explain">'+proof+'</p>';
}
function notes(){
 const entries=chapters.map((name,c)=>{
   const list=Array.from({length:4},(_,j)=>c*4+j).filter(n=>has(n)).map(n=>{
     const m=getLevel(n);
     const entry=b=>{const l=getLevel(n,b);return '<div class="entry"><p>'+l.story+l.task+'</p>'+shortReview(n,b,l.explain)+'<button class="smallbtn" data-go="'+n+'" data-bonus="'+Number(b)+'">'+(b?'重玩加星':'重玩本关')+icon('right')+'</button></div>';};
     return '<details><summary>'+pad(n+1)+'　'+m.title+' · '+m.topic+'</summary>'+entry(false)+(has(n,true)?'<h4>加星挑战</h4>'+entry(true):'')+'</details>';
   }).join('');
   return list?'<h3>'+name+'</h3>'+list:'';
 }).join('');
 dialog('交易笔记',(entries||'<p>还没有通关笔记。</p>')+'<details class="source"><summary>关于这本笔记</summary><p>关卡取材于 Xinfeng Zhou 的 A Practical Guide to Quantitative Finance Interviews，涵盖第 4 章概率论、第 5 章随机过程和第 6 章期权定价。场景与练习均为原创。</p><p>港口只收游戏币。鱼市按长期均值报价，对冲台使用简化的无摩擦市场模型。本游戏用于数学学习。</p><p>进度保存在当前浏览器，清除站点数据会丢失存档。</p></details>','journal');
}
let idx,bonus,mode,L,policy,vals,samples;
function clearStats(){samples={n:0,sum:0,hits:0,lit:0,counts:[0,0,0],last:null};}
function go(n,b=false,first=false){
 if(!valid(n))return;
 close();idx=n;bonus=!!b&&has(n);mode=Math.floor(n/4);L=getLevel(n,bonus);
 save.index=n;save.bonus=bonus;persist();clearStats();
 policy=[[true,true,true],[true,true,true]];
 vals={quote:mode===1||L.i===1?50:4,qty:0,cash:0};
 render();if(!first)window.scrollTo(0,0);
}
const isPolicy=()=>mode===0&&L.i===3;
const isProb=()=>mode===1||L.i===1;
function render(){
 header();route();
 const chip=bonus?'加星挑战':'第 '+pad(idx+1)+' 关';
 const scene='<section class="scene"><div class="sceneArt" aria-hidden="true"><i></i><i></i><i></i></div><div class="bubble"><b class="speaker">'+icon('paw')+' 阿橘</b><p>'+L.story+'<strong>'+L.task+'</strong></p></div></section>';
 const head='<div class="deskhead"><span class="leveltag '+(bonus?'bonus':'')+'">'+chip+'</span><h1 title="'+L.topic+'">'+L.title+'</h1><div class="tools">'+(has(idx)?'<button class="toggle" data-action="variant">'+sprite('star')+(bonus?'主线':'加星')+'</button>':'')+'<button class="hint" data-action="hint">'+sprite('bulb')+'提示</button></div></div>';
 const panel=mode===0?marketPanel():mode===1?walkPanel():hedgePanel();
 const control=mode===2?hedgeControls():isPolicy()?policyControls():quoteControls();
 const label=mode===2?'验证持仓':isPolicy()?'执行策略':isProb()?'提交概率':'提交报价';
 el('game').innerHTML=scene+'<section class="desk">'+head+'<div class="play"><div class="experiment">'+panel+'</div><div class="order">'+control+'<button id="submit" data-action="submit" class="primary">'+label+icon('right')+'</button><div role="status" id="feedback" hidden></div></div></div></section>';
 $$('input[type=range]').forEach(input=>{paintRange(input);input.addEventListener('input',()=>{vals[input.id]=Number(input.value);changed();paintRange(input);});});
 if(mode===2)updateHedge();else updateExperiment();
}
function marketPanel(){
 const cards=L.x.map((v,j)=>'<div class="fish fish'+j+'"><div class="fishPic">'+sprite('fish'+j)+'</div><div class="fishname">'+L.names[j]+'</div>'+
 (L.i===1?'<div class="value">亮灯 '+pc(L.glow[j])+'</div>':'<div class="value">'+sprite('coin')+'<b>'+v+'</b> 币</div>')+
 '<span class="prob">'+(L.i===1?'占比 ':'')+pc(L.p[j])+'</span></div>').join('');
 return '<div class="fishrow">'+cards+'</div>'+experimentBar(['试开一箱','查一箱','试开两箱','试捞一次'][L.i]);
}
function experimentBar(text){
 return '<div class="simbar"><button class="smallbtn" data-action="run">'+icon('dice')+text+'</button><button class="smallbtn" data-action="batch">模拟 100 次</button><button class="clear" data-action="reset" aria-label="重置模拟数据" title="重置模拟数据">'+icon('reset')+'</button></div><div class="stat" id="stat" aria-live="polite"></div>';
}
function slider(id,label,unit,config){
 const {min,max,step}=config,value=vals[id];
 return '<div class="slider"><label for="'+id+'">'+label+'<span>'+(id==='quote'&&!isProb()?sprite('coin'):'')+'<output id="out-'+id+'" for="'+id+'">'+value+'</output><small>'+unit+'</small></span></label><div class="range"><button data-adjust="'+id+'" data-by="-1" aria-label="减少'+label+'">'+icon('minus')+'</button><input aria-label="'+label+'" id="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"><button data-adjust="'+id+'" data-by="1" aria-label="增加'+label+'">'+icon('plus')+'</button></div><div class="scale"><span>'+min+'</span><span>'+max+'</span></div></div>';
}
function paintRange(input){
 input.style.setProperty('--pct',pc((Number(input.value)-Number(input.min))/(Number(input.max)-Number(input.min))));
 const v=Number(input.value);
 el('out-'+input.id).textContent=input.id==='quote'&&!isProb()?v.toFixed(1):fmt(v);
}
function quoteControls(){
 return slider('quote',isProb()?'你的估计':'你的报价',isProb()?'%':'币',{min:0,max:isProb()?100:Math.max(...L.x),step:isProb()?1:.1});
}
function policyControls(){
 return '<div class="policy"><span>捞到</span>'+L.names.map(n=>'<b>'+n+'</b>').join('')+policy.map((r,t)=>'<b>第'+['一','二'][t]+'网</b>'+r.map((keep,j)=>'<button aria-label="第'+(t+1)+'网'+L.names[j]+'" data-policy="'+t+','+j+'" aria-pressed="'+keep+'">'+(keep?'留下':'放回')+'</button>').join('')).join('')+'</div>';
}
function walkPanel(){return '<div id="chart"></div>'+experimentBar('出航一次');}
function plot(){
 const r=samples.last||{path:[L.start]},w=440,h=158;
 const y=v=>14+(L.max-v)*130/(L.max-L.min),x=i=>32+374*i/L.steps;
 let g='';
 for(let v=L.min;v<=L.max;v++){
  const special=v===L.target||v===L.lower;
  const col=v===L.target?'#60efd0':v===L.lower?'#ff947f':'#496384';
  g+='<path d="M30 '+y(v)+'h380" stroke="'+col+'" stroke-width="'+(special?2:1)+'" stroke-dasharray="'+(special?'6 4':'2 3')+'"/>';
  if(special||v===L.start||v===L.max||v===L.min)g+='<text x="20" text-anchor="end" y="'+(y(v)+5)+'" fill="'+(special?col:'#d7e3ff')+'">'+v+'</text>';
 }
 const route=r.path.map((v,i)=>x(i)+','+y(v)).join(' ');
 const marker=r.path.map((v,i)=>'<circle r="3.5" cx="'+x(i)+'" cy="'+y(v)+'" fill="'+(v===L.target?'#60efd0':'#ffd064')+'"/>').join('');
 const boat=sprite('boat').replace('<svg ','<svg width="29" height="22" x="'+(x(r.path.length-1)-15)+'" y="'+(y(r.path.at(-1))-18)+'" ');
 return '<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="渔船轨迹 '+r.path.join('、')+'">'+g+'<polyline class="trace" pathLength="1" points="'+route+'" stroke="#ffd064" stroke-linejoin="round" fill="none" stroke-width="3"/>'+marker+boat+'</svg><div class="legend">'+(samples.last?(r.win?'成功':'未命中')+(r.continued?' · 仅绘前 24 拍':' · '+(r.path.length-1)+' 拍'):'起点 '+L.start+'　上行 '+pc(L.p))+'<b>'+(L.mode==='end'?'终点在 ':L.mode==='touch'?'碰过 ':'先到 ')+L.target+' 格</b></div>';
}
function run(n){
 for(let i=0;i<n;i++){
   const r=mode===1?Walk.run(L):Market.run(L,policy);
   samples.last=r;samples.n++;
   if(mode===1){samples.hits+=Number(r.win);continue;}
   samples.sum+=r.value;
   samples.counts[r.j]++;
   if(r.lit){samples.lit++;if(r.j===2)samples.hits++;}
 }
 chime('sim');updateExperiment(n);
}
function updateExperiment(batch){
 const {last,n,hits,sum,lit}=samples;
 let text='';
 $('.clear').disabled=!n;
 if(mode===1){
   el('chart').innerHTML=plot();
   if(n)text='共 '+n+' 航　成功 '+hits+' 次　胜率 '+(100*hits/n).toFixed(1)+'%';
 }else{
  $$('.fish').forEach((card,j)=>{
    card.classList.remove('catch');if(last&&last.j===j){void card.offsetWidth;card.classList.add('catch');}
  });
  if(n){
    const names=last.draws.map(j=>L.names[j]).join('、');
    if(L.i===1){
      text=(batch===1?names+(last.lit?'亮灯':'没亮')+' · ':'')+n+' 箱中 '+lit+' 箱亮灯，含 '+hits+' 条黄金鱼';
    }else{
      text=(batch===1?names+' · ':'')+n+' 次均值 '+(sum/n).toFixed(2)+' 币';
      if(!isPolicy()){const diff=sum/n-vals.quote;text+=' · 平均'+(diff>=0?'赚 ':'亏 ')+Math.abs(diff).toFixed(2)+' 币';}
    }
  }
 }
 el('stat').textContent=text;
}
function hedgePanel(){
 const held=idx===11;
 return '<div class="ledger"><h3>'+sprite('fish0')+' 今日鱼价 <b>'+L.spot+' 币 / 箱</b></h3><table><thead><tr><th>明日行情</th><th>涨至 '+L.up+' 币</th><th>跌至 '+L.down+' 币</th></tr></thead><tbody>'+
 (held?'<tr><td>已有合约</td><td>'+L.upBase+'</td><td>'+L.downBase+'</td></tr>':'')+
 '<tr><td>目标 (币)</td><td>'+L.upTarget+'</td><td>'+L.downTarget+'</td></tr><tr><td>组合 (币)</td><td id="up"></td><td id="down"></td></tr></tbody></table><div class="cost">今日调仓成本 <b id="cost"></b></div></div><details class="tradeRules"><summary>交易规则</summary><p class="rules">'+Hedge.rules+'</p></details>';
}
function hedgeControls(){return '<div class="pair">'+slider('qty','现货','箱',L.qty)+slider('cash','现金','币',L.cash)+'</div>';}
function updateHedge(){
 const r=Hedge.check(L,vals.qty,vals.cash);
 for(const side of ['up','down']){
   el(side).textContent=fmt(r[side]);el(side).className=r[side]===L[side+'Target']?'match':'miss';
 }
 el('cost').textContent=fmt(r.cost)+' 币';
}
function changed(){
 el('feedback').hidden=true;
 const cell=$('.policy [aria-invalid]');
 if(cell){cell.removeAttribute('aria-invalid');cell.removeAttribute('aria-describedby');}
 if(mode===2)updateHedge();else if(mode===0&&samples.n)updateExperiment();
}
function submit(){
 const result=mode===2?Hedge.check(L,vals.qty,vals.cash):engines[mode].check(L,isPolicy()?policy:vals.quote);
 if(!result.ok){
  chime('try');const f=el('feedback');f.hidden=false;
  if(window.CatPlainView)f.innerHTML=window.CatPlainView.feedback(result.feedback,'trade-'+(idx+(bonus?12:0)));
  else f.textContent=result.feedback;
  if(result.cell){
   const cell=$('[data-policy="'+result.cell.join(',')+'"]');
   cell.setAttribute('aria-invalid','true');cell.setAttribute('aria-describedby','feedback');
  }
  if(f.getBoundingClientRect().bottom>innerHeight-8)f.scrollIntoView({block:'nearest'});
  return;
 }
 chime('win');el('feedback').hidden=true;
 const already=has(idx,bonus);
 if(!already){save.done.push(idx+(bonus?12:0));persist();}
 header();route();
 if(!$('.toggle'))$('.tools').insertAdjacentHTML('afterbegin','<button class="toggle" data-action="variant">'+sprite('star')+'加星</button>');
 const reward=already?'':save.done.length===24?'实战台大师':!bonus&&chapterCount(mode)===4?badges[mode]:'＋1';
 const tag=mode===2?'无套利价 '+fmt(L.price)+' 币':isPolicy()?'最优均值 '+L.best+' 币':isProb()?'报价 '+L.answer+'%':'公平价 '+L.answer+' 币';
 const next=save.done.length===24||idx===11||(!bonus&&completed()===12);
 const explain=L.explain;
 dialog(bonus?'加星成功！':mode===1?'航线算准了！':mode===2?'对冲成功！':'成交啦！',
 '<div class="won"><strong>'+tag+'</strong>'+(reward?'<span>'+sprite('star')+reward+'</span>':'')+'</div><h3>'+L.topic+'</h3>'+shortReview(idx,bonus,explain)+'<div class="rowbuttons">'+
 (!bonus?'<button class="secondary" data-action="variant">'+sprite('star')+'加星挑战</button>':'')+
 '<button class="primary" data-action="'+(next?'trophy':'next')+'">'+(next?'查看工牌':idx%4===3?'下一章':'下一关')+icon('right')+'</button></div>','result');
}
function hint(){
 const key='trade-'+(idx+(bonus?12:0));
 const steps=window.CatPlainView?.hint({key,hint:L.hint})||L.hint;
 dialog('阿橘的提示','<div class="cpTradeHint">'+steps+'</div><button data-action="close" class="primary">再试试'+icon('right')+'</button>');
}
function unfinished(){
 const b=completed()===12;
 for(let i=0;i<12;i++)if(!has(i,b)){go(i,b);return;}
 close();
}
const actions={map,notes,score:trophy,trophy,unfinished,submit,hint,close,
 audio(){save.sound=!save.sound;persist();header();chime('coin');},
 variant(){go(idx,!bonus);},next(){go(idx+1);},
 run(){run(1);},batch(){run(100);},reset(){clearStats();updateExperiment();}
};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b||b.disabled)return;
 const d=b.dataset, key=d.action||b.id;
 if(!['submit','audio','run','batch'].includes(key))chime();
 if(d.go!==undefined){go(Number(d.go),d.bonus==='1');return;}
 if(d.adjust){
   const r=el(d.adjust);if(d.by==='1')r.stepUp();else r.stepDown();
   r.dispatchEvent(new Event('input'));return;
 }
 if(d.policy){
   const [t,j]=d.policy.split(',').map(Number);
   const keep=policy[t][j]=!policy[t][j];
   b.setAttribute('aria-pressed',String(keep));b.textContent=keep?'留下':'放回';
   clearStats();changed();updateExperiment();return;
 }
 if(actions[key])actions[key]();
});
el('cat').innerHTML=sprite('cat');
$$('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon));
$('link[rel=icon]').href='data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(el('cat').innerHTML.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));
go(save.index,save.bonus,true);
})();
