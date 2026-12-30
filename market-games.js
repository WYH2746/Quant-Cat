// Interactive market puzzles. A sample comes from a new draw, never from the quiz answer.
(()=>{
'use strict';
const pick=(a,rng=Math.random)=>a[Math.floor(rng()*a.length)];
const range=n=>Array.from({length:n},(_,i)=>i);
function shuffled(items,rng=Math.random){
 const a=items.slice();
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(rng()*(i+1));
  [a[i],a[j]]=[a[j],a[i]];
 }
 return a;
}
function captain(first,rng=Math.random){
 const ids=range(4),pearl=pick(ids,rng);
 const other=pearl===first?pick(ids.filter(i=>i!==first),rng):pearl;
 return {first,pearl,other};
}
function quoteMean(values,a,b){
 // Each rejected offer is gone. Work backwards from the forced third sale.
 const mean=fn=>values.reduce((s,x)=>s+fn(x),0)/values.length;
 const last=mean(x=>x), second=mean(x=>x>=b?x:last);
 return mean(x=>x>=a?x:second);
}
function gullMean(stop){
 const values=[...range(stop),stop,stop+1];
 for(let i=stop-1;i>=0;i--)values[i]=(values[i+1]+values[i+2])/3;
 return values[0];
}
function drawGull(balance,rng=Math.random,bag=0){
 const gain=(pick([0,1,2],rng)+bag)%3;
 return {gain,balance:gain?balance+gain:0};
}
function trialRatio(value,denominator){
 // Display the exact mean when rounding to three decimals hides the quiz's fraction.
 if(Math.abs(value-Number(value.toFixed(3)))<1e-10)return String(Number(value.toFixed(3)));
 let n=Math.round(value*denominator),x=Math.abs(n),y=denominator;
 while(y){const z=x%y;x=y;y=z}
 return n/x+'/'+denominator/x;
}
function lampWinner(seq,patterns){
 return patterns.findIndex(p=>seq.endsWith(p));
}
// With b black and r red slips left, today's gain is b-r. After the
// next draw the player can again choose the better of stopping and drawing.
function nextCardMean(b,r){
 if(!b&&!r)return 0;
 const best=(i,j)=>Math.max(i-j,nextCardMean(i,j));
 return ((b?b*best(b-1,r):0)+(r?r*best(b,r-1):0))/(b+r);
}
function cardMean(n,stop){
 // Positive balance is the number of black cards left minus the red cards left.
 function run(r,b){
  if(b-r>=stop||!r&&!b)return b-r;
  return ((r?r*run(r-1,b):0)+(b?b*run(r,b-1):0))/(b+r);
 }
 return run(n,n);
}
function sushiPair(adjacent,rng=Math.random){
 // Rotate the known safe starting slot to 0. Conditioning leaves
 // 6 equiprobable adjacent pairs or C(7,2) equiprobable arbitrary pairs.
 if(adjacent){const a=1+Math.floor(rng()*6);return [a,a+1]}
 return shuffled([1,2,3,4,5,6,7],rng).slice(0,2);
}
function matchStep(state,x,won){
 return {coins:state.coins+(won?x:-x),wins:state.wins+Number(won),losses:state.losses+Number(!won),path:state.path+(won?'胜':'负')};
}
// A newly selected stake is provisional until a result is played. Don't count
// victories that relied on a different stake at this point in the series.
function verifiedPaths(success,bets,path,x){
 if(!bets.has(path)||bets.get(path)===x)return success.size;
 return [...success].filter(key=>!key.startsWith(path)).length;
}
function stairPaths(step=0){
 if(step===7)return 1;
 if(step>7)return 0;
 return stairPaths(step+1)+stairPaths(step+3);
}
function lampRun(a,b,rng=Math.random){
 let tail='';
 // Trials only need a 3-flash suffix. Each draw is independent.
 for(let i=0;i<4096;i++){
  tail=(tail+pick(['红','蓝'],rng)).slice(-3);
  if(tail===a||tail===b)return tail===a;
 }
 return null;
}

// Here lo is the first possible index and hi the last (null = still unbounded).
function searchLamp(lo,hi,index,target){
 const lit=target==null?index-lo+1>=hi-index:index>=target;
 return {lo:lit?lo:Math.max(lo,index+1),hi:lit?Math.min(hi??index,index):hi,lit};
}
function priceTable(small,longest=false,rng=Math.random){
 const rows=small?6:8,cols=small?6:12;
 const table=range(rows).map(()=>range(cols));
 for(let r=0;r<rows;r++){
  for(let c=0;c<cols;c++){
   if(longest)table[r][c]=r*cols+c+1;
   else if(small&&!r)table[r][cols-1-c]=c?table[0][cols-c]-pick([3,4,5,6,7],rng):63;
   else table[r][c]=Math.max(table[r-1]?.[c]||0,table[r][c-1]||0)+pick([1,2,3,4,5],rng);
  }
 }
 return table;
}
function excluded(row,col,trace,target){
 return trace.some(({r,c,v})=>v>target?row>=r&&col>=c:v<target&&row<=r&&col<=c);
}
// 7-61 counts probes along the prescribed staircase. 7-13 is free exploration.
function validPriceStep(last,target,r,c){
 if(last.v===target||r<0||c<0)return false;
 return last.v>target ? r===last.r&&c===last.c-1 : c===last.c&&r===last.r+1;
}
function weightLoss(x){
 const y=12-x;
 return {y,left:x*x,right:2*y*y,total:x*x+2*y*y};
}
function stockTrade(change,tick){
 const shares=5+change,delta=40*.65+shares;
 return {shares,delta,stock:shares*tick,options:40*.65*tick,total:delta*tick};
}
if(typeof module!=='undefined'&&module.exports)module.exports={captain,quoteMean,gullMean,drawGull,cardMean,sushiPair,matchStep,verifiedPaths,stairPaths,lampRun,lampWinner,trialRatio,nextCardMean,shuffled,searchLamp,priceTable,excluded,validPriceStep,weightLoss,stockTrade};
if(typeof window==='undefined'||!window.CatGames)return;

const svg=(content,box='0 0 64 52')=>'<svg class="mkArt" aria-hidden="true" viewBox="'+box+'" xmlns="http://www.w3.org/2000/svg">'+content+'</svg>';
const path=(d,color,extra='')=>'<path d="'+d+'" fill="'+color+'" '+extra+'/>';
const coin=svg('<ellipse cx="32" cy="44" rx="20" ry="4" fill="#0b1b31"/><circle fill="#a15c33" cx="32" cy="25" r="21"/><circle fill="#ffd362" cx="32" cy="22" r="20"/><circle fill="#ea932c" cx="32" cy="22" r="15" stroke="#ffef9f" stroke-width="2"/>'+path('M31 9l4 8 9 2-7 6 2 9-8-4-8 4 2-9-7-6 9-2z','#ffe77b')+path('M9 8h5V3h3v5h5v3h-5v5h-3v-5H9z','#fffad3'));
const fish=svg('<ellipse cx="31" cy="42" rx="28" ry="3" fill="#0a1b34"/>'+path('M36 17Q28 4 16 9L20 19M43 26L59 13Q64 26 59 38L43 29','#ff9e69')+path('M3 26Q16 5 40 17L51 26Q31 51 3 26','#49c8ce')+path('M3 26Q18 32 49 27Q31 48 3 26','#fff1c2')+path('M23 25Q39 22 39 27L28 34','#f29058')+'<circle cx="16" cy="24" r="4" fill="#102444"/><circle cx="15" cy="23" r="1.5" fill="white"/>'+path('M26 15l3 5m5-4 3 4','none','stroke="#a0ffeb" stroke-width="3"'));
const bag=svg('<ellipse cx="32" cy="46" rx="22" ry="3" fill="#0a1831"/>'+path('M21 18L15 5L27 8L32 3L37 8L48 5L42 18Q61 45 43 46H21Q3 45 21 18','#ffbd73')+path('M18 23Q8 44 24 43H42L47 38Q18 40 18 23','#e89954')+path('M20 15H44V20H20Z','#c96045')+'<text x="32" y="38" fill="#774434" font-weight="bold" font-size="18" text-anchor="middle">?</text>');
const gull=svg(path('M31 27Q19 7 2 11Q10 14 15 24L9 23Q14 31 26 36L16 45L32 42Q48 41 50 24Q60 19 62 8Q44 10 39 23Q31 18 31 27','#fff4d9')+path('M2 11Q12 8 18 13L12 19M62 8L55 17L50 11','#75afc3')+path('M44 26L58 30L43 33','#ffb640')+'<circle cx="40" cy="26" r="2" fill="#143357"/>');
const boat=svg(path('M8 34H57L47 45H18Z','#ea8e4b')+path('M31 2H34V35H31Z','#ffda83')+path('M29 5L8 31H29Z','#fff5d7')+path('M36 12L53 31H36Z','#fa8462')+path('M5 45Q14 50 22 45Q30 50 38 45Q46 50 55 45','none','stroke="#5cc9dc" stroke-width="3"'));
function chest(open,pearl){
 const lid=open?'M8 20V5H56V20Z':'M5 30V17L12 10H52L59 17V30Z';
 return svg('<ellipse cx="32" cy="47" rx="30" ry="4" fill="#081933"/>'+path(lid,'#ad5733','stroke="#f3b550" stroke-width="3"')+
 (open?path('M5 26L10 17H54L60 26Z','#512c36','stroke="#fab962" stroke-width="2"')+
 (pearl?'<circle cx="32" cy="17" r="13" fill="#9ce6ea"/><circle cx="30" cy="15" r="11" fill="#f5faff"/><circle cx="25" cy="11" r="3" fill="#fff"/>'+path('M48 9h4V5h2v4h4v2h-4v4h-2v-4h-4z','#fff49f'):''):
 path('M8 19H56V23H8Z','#e38d41'))+
 path('M6 26H58V45H6Z','#92492e')+path('M8 28H56V35H8Z','#c97036')+
 path('M5 25H59V29H5ZM6 42H58V46H6ZM13 27H18V45H13ZM46 27H51V45H46Z','#ffbd50')+
 path('M26 24H38V35H26Z','#ffe07c')+path('M30 27H34V32H30Z','#60342c'));
}
const nigiri=hot=>svg('<ellipse cx="32" cy="38" rx="30" ry="10" fill="#37678a"/><ellipse cx="32" cy="35" rx="30" ry="10" fill="#87d9dc"/><rect x="10" y="16" width="44" height="24" rx="10" fill="#ffebc8"/>'+path('M7 21Q7 8 18 8H44Q55 8 57 19L55 26Q30 20 7 27Z',hot?'#8ac948':'#fc825a')+path('M21 8L15 23M33 8L27 22M45 8L39 22','none','stroke="'+(hot?'#c3fb57':'#ffd3a3')+'" stroke-width="4"')+(hot?path('M31 7Q26 -1 38 0L43 8','#bdff5b'):''));
const btn=(id,text,style='',disabled=false,label='')=>'<button type="button" data-mk="'+id+'" class="'+style+'"'+(disabled?' disabled':'')+(label?' aria-label="'+label+'"':'')+'>'+text+'</button>';
const action=(...list)=>'<div class="gameActions">'+list.join('')+'</div>';
const status=s=>'<div class="gameStatus mkState" role="status">'+s+'</div>';
const info=s=>'<div class="mkInfo">'+s+'</div>';
const reset=()=>btn('reset','再来一局','gameGo');
const sample=n=>btn('batch','模拟 '+n+' 局','gameQuiet');
const score=(n,total,label='平均')=>n?info('实玩 '+n+' 局 · '+label+' '+fmt(total/n)+' 币'):'';
function fmt(x){return Number(x.toFixed(3))}
const numOptions=(id,label,values,chosen)=>'<label class="mkSelect">'+label+'<select data-mk="'+id+'" aria-label="'+label+'">'+values.map(([v,s])=>'<option value="'+v+'"'+(v===chosen?' selected':'')+'>'+s+'</option>').join('')+'</select></label>';
function add(keys,title,make){
 for(const key of keys)window.CatGames.register(key,typeof title==='function'?title(key):title,(root,q,kit)=>{
  const game=make(key,kit);
  const box=document.createElement('div');
  box.className='mkPlay';
  root.append(box);
  function paint(id){
   const focused=box.contains(document.activeElement);
   box.innerHTML=game.html();
   if(focused){
    if(id==='probe')id='lampField';
    const next=box.querySelector('[data-mk="'+id+'"]:not(:disabled)')||box.querySelector('button.gameGo:not(:disabled),button:not(:disabled)');
    next?.focus({preventScroll:true});
   }
  }
  const act=(id,val)=>{game.act(id,val);paint(id)};
  box.onclick=e=>{
   const b=e.target.closest('button[data-mk]');
   if(b&&!b.disabled)act(b.dataset.mk,b.dataset.mk==='probe'?box.querySelector('input').value:null);
  };
  box.onkeydown=e=>{
   if(e.key==='Enter'&&e.target.matches('input')){
    e.preventDefault();
    box.querySelector('[data-mk="probe"]').click();
   }
  };
  box.onchange=e=>{if(e.target.matches('select[data-mk]'))act(e.target.dataset.mk,e.target.value)};
  paint();
 });
}
add(['4-23'],'挑宝箱',()=>{
 let game=null,final=-1,n=0,swaps=0;
 const count=run=>{n++;if(run.other===run.pearl)swaps++};
 return {
  act(id){
   if(id==='reset'){game=null;final=-1}
   else if(id==='batch'){for(let i=0;i<100;i++)count(captain(0))}
   else if(!game)game=captain(+id);
   else if(final<0){final=+id;count(game)}
  },
  html(){
   const done=final>=0;
   const boxes=range(4).map(i=>{
    const first=i===game?.first,second=i===game?.other;
    const open=done||game&&!first&&!second;
    const pearl=done&&i===game.pearl;
    const label=done?(pearl?'珍珠':first?'初选':'空'):(first?'保留':second?'换箱':open?'空':(i+1)+' 号');
    return btn(i,chest(open,pearl)+label,'mkObject'+((done?i===final:first)?' mkChosen':''),open,(i+1)+' 号箱，'+label);
   });
   const text=!game?'珍珠藏在哪一箱？':!done?'船长打开了两个空箱。你选哪一个？':
     (final===game.first?'你保留了原箱，':'你换了箱子，')+(final===game.pearl?'拿到了珍珠！':'珍珠在 '+(game.pearl+1)+' 号箱。');
   return '<div class="mkShelf">'+boxes.join('')+'</div>'+status(text)+
    (done?action(reset(),sample(100)):'')+(n?info('同一批 '+n+' 局，换箱赢 '+swaps+' 局，保留赢 '+(n-swaps)+' 局。'):'');
  }
 };
});

add(['5-17','5-46'],'摆鱼摊',key=>{
 const prices=key==='5-17'?[1,2,3,4]:[2,4,6,8,10,12];
 let offers=[pick(prices)],done=false,n=0,total=0,first=0,second=0;
 function sell(){done=true;n++;total+=offers.at(-1)}
 const opts=[[0,'先选门槛'],...prices.map(x=>[x,x+' 币']),[99,'总是等']];
 return {
  act(id,v){
   if(id==='reset'){offers=[pick(prices)];done=false}
   if(id==='sell')sell();
   if(id==='wait'){offers.push(pick(prices));if(offers.length===3)sell()}
   if(id==='a')first=+v;
   if(id==='b')second=+v;
  },
  html(){
   const sale=offers.at(-1);
   const rounds=range(3).map(i=>'<div class="mkOffer '+(i===offers.length-1?'mkCurrent':'')+'"><span>第 '+(i+1)+' 轮</span><strong>'+(offers[i]?offers[i]+' 币':'· · ·')+'</strong></div>').join('');
   const text=done?(offers.length===3?'第三轮，按 '+sale+' 币成交。':'这一篮鱼卖了 '+sale+' 币。'):'鱼贩开价 '+sale+' 币。';
   return '<div class="mkOffers">'+fish+rounds+'</div>'+status(text)+
    (done?action(reset()):action(btn('sell','卖出','gameGo'),btn('wait','等下一轮')))+
    score(n,total)+(done?'<div class="mkPolicy">'+numOptions('a','首轮起卖价',opts,first)+numOptions('b','次轮起卖价',opts,second)+'</div>'+
    (first&&second?info('全部 '+prices.length**3+' 种报价平均卖 '+trialRatio(quoteMean(prices,first,second),prices.length**3)+' 币。'):''):'');
  }
 };
});

add(['5-19','5-20'],'守住鱼币',key=>{
 const fixed=key==='5-20';
 let coins=0,done=false,stolen=false,events=[],stop=0,n=0,total=0,sims=0,simPaid=0;
 const end=()=>{done=true;n++;total+=coins};
 return {
  act(id,v){
   if(id==='reset'){done=false;stolen=false;coins=0;events=[]}
   if(id==='leave')end();
   if(id==='draw'||id==='bag1'||id==='bag2'){
    const result=drawGull(coins,Math.random,id==='draw'?0:+id.at(-1));
    coins=result.balance;stolen=result.gain===0;
    if(!stolen)events.push('＋'+result.gain);
    if(stolen||fixed&&coins>=3)end();
   }
   if(id==='threshold')stop=+v;
   if(id==='batch'){
    for(let i=0;i<100;i++){
     let b=0;
     do{b=drawGull(b).balance}while(b>0&&b<3);
     simPaid+=b;sims++;
    }
   }
  },
  html(){
   const text=stolen?'海鸥叼走了所有钱。':done?'这局带走 '+coins+' 币。':fixed?'挑一个袋子，攒够 3 币就走。':coins?'再挑一袋，还是带钱走？':'挑一袋，或空手离场。';
   const art='<div class="mkScene">'+coin+'<strong>'+coins+' 币</strong>'+gull+'</div>';
   return art+(events.length?'<div class="mkTrail">'+(events.length>6?'… ':'')+events.slice(-6).join('　')+'</div>':'')+status(text)+
    (done?action(reset(),fixed?sample(100):''):action(...range(3).map(i=>btn(i?'bag'+i:'draw',bag+(i+1)+' 号','mkBag')), fixed?'':btn('leave','带钱走','gameGo')))+score(n,total)+
    (fixed?(sims?info('模拟 '+sims+' 局，平均带走 '+fmt(simPaid/sims)+' 币。'):''):done?'<div class="mkPolicy">'+numOptions('threshold','攒够就走',[[0,'试个门槛'],...range(9).slice(1).map(x=>[x,x+' 币'])],stop)+'</div>'+(stop?info('长期平均带走 '+fmt(gullMean(stop))+' 币。'):''):'');
  }
 };
});

add(['5-21','5-49'],key=>key==='5-21'?'翻鱼卡':'抽红黑签',key=>{
 const two=key==='5-21',size=two?2:3,unit=two?'卡':'签';
 let cards,shown,r,b,done,n=0,total=0,goal=0;
 function deal(){
  cards=shuffled(range(size*2).map(i=>i<size?1:-1));
  shown=new Set();r=size;b=size;done=false;
 }
 function settle(){done=true;n++;total+=b-r}
 deal();
 return {
  act(id,v){
   if(id==='reset')deal();
   else if(id==='stop')settle();
   else if(id==='goal')goal=+v;
   else{
    const i=+id;
    shown.add(i);
    if(cards[i]>0)r--;else b--;
    if(!r&&!b)settle();
   }
  },
  html(){
   const faces=cards.map((card,i)=>{
    const open=shown.has(i);
    const label=open?(card>0?'红 ＋1':'黑 −1'):(two?'翻第 ':'抽第 ')+(i+1)+' 张'+unit;
    return btn(i,open?(card>0?'红<br>＋1':'黑<br>−1'):fish,'mkCard '+(open?(card>0?'mkRed':'mkBlack'):'mkBack'),open||done,label);
   });
   const balance=b-r;
   const text=done?'这局'+(balance===0?'不赚不亏。':(balance>0?'赚了 ':'亏了 ')+Math.abs(balance)+' 币。'):
    '剩 '+r+' 红 '+b+' 黑　余额 '+balance+' 币';
   const chance=(!two&&!done&&shown.size)?info('下张抽到红签的机会是 '+r+'/'+(r+b)+'，黑签是 '+b+'/'+(r+b)+'。'):'';
   const compare=!two&&done&&r+b?info('若多抽一张，再择机停手，平均净赚 '+fmt(nextCardMean(b,r))+' 币。'):'';
   const policy=two&&done?'<div class="mkPolicy">'+numOptions('goal','赚够就停',[[0,'试个门槛'],[1,'1 币'],[2,'2 币']],goal)+'</div>'+
    (goal?info('6 种牌序合计赚 '+Math.round(cardMean(size,goal)*6)+' 币，平均 '+trialRatio(cardMean(size,goal),6)+' 币。'):''):'';
   return '<div class="mkDeck '+(two?'mkFour':'')+'">'+faces.join('')+'</div>'+status(text)+chance+
    (done?action(reset()):action(btn('stop','现在停手')))+(compare||score(n,total))+policy;
  }
 };
});

add(['4-9'],'跳台阶',(_,kit)=>{
 const records=new Set(),total=stairPaths();
 let jumps=[],level=0,repeat=false,leap=0;
 return {
  act(id){
   if(id==='reset'){jumps=[];level=0;leap=0}
   else if(id==='undo'){leap=-jumps.pop();level+=leap}
   else{
    leap=+id;jumps.push(leap);level+=leap;
    if(level===7){
     const path=jumps.join('＋');
     repeat=records.has(path);
     records.add(path);
    }
   }
  },
  html(){
   const done=level===7;
   const steps=range(8).map(i=>'<div style="--rise:'+i+'" class="mkStep '+(i===level?'mkHere':'')+'">'+(i===level?'<div class="mkJumper" style="--leap:'+leap+'">'+kit.cat(0)+'</div>':'')+'<span>'+(i||'岸')+'</span></div>').join('');
   const progress=jumps.length?jumps.join('＋')+'＝'+level:'';
   const text=done?(repeat?'这条路已经走过啦。':records.size===total?'全部找齐！':'又找到一种跳法！'):(level?'还差 '+(7-level)+' 级。':'每次跳 1 级或 3 级。');
   const history=[...records].map(p=>'<li>'+p+'</li>').join('');
   return '<div class="mkStairs">'+steps+'</div>'+status(progress+(progress?'<br>':'')+text)+
    action(done?btn('reset','回到岸边','gameGo'):btn(1,'跳 1 级','gameGo'),done?'':btn(3,'跳 3 级','',level>4),btn('undo','撤回','gameQuiet',!level))+
    (history?'<details class="mkRoutes"><summary>已找到 '+records.size+' 种跳法</summary><ul>'+history+'</ul></details>':'');
  }
 };
});

add(['5-18'],'支持橘队',()=>{
 const start=()=>({coins:8,wins:0,losses:0,path:''});
 let history=[start()],x=0;
 // One strategy per scoreboard history. Editing an earlier stake
 // invalidates wins below that fork but preserves independent branches.
 const bets=new Map(),success=new Set();
 return {
  act(id,v){
   const state=history.at(-1);
   if(id==='stake'){x=+v;return}
   if(id==='reset')history=[start()];
   else if(id==='undo')history.pop();
   else{
    if(bets.get(state.path)!==x){
     for(const key of bets.keys())if(key.startsWith(state.path))bets.delete(key);
     for(const key of success)if(key.startsWith(state.path))success.delete(key);
     bets.set(state.path,x);
    }
    const next=matchStep(state,x,id==='win');
    history.push(next);
    if((next.wins===2&&next.coins===16)||(next.losses===2&&next.coins===0))success.add(next.path);
   }
   x=bets.get(history.at(-1).path)??0;
  },
  html(){
   const state=history.at(-1),{coins,wins,losses,path}=state;
   const done=wins===2||losses===2,goal=wins===2?16:0;
   const verified=verifiedPaths(success,bets,path,x);
   const trail=history.map((s,i)=>i?(s.path.at(-1)==='胜'?'＋':'−')+bets.get(history[i-1].path):'8').join('');
   return '<div class="mkScene">'+boat+'<strong>橘队 '+wins+' ∶ '+losses+'</strong>'+coin+'<strong>'+coins+' 币</strong></div>'+
    (path?info(path+'　'+trail+'＝'+coins+' 币'):'')+
    (done?status((wins===2?'夺冠，':'落败，')+(coins===goal?'余额正好！':'目标余额是 '+goal+' 币。')):
     '<div class="mkPolicy">'+numOptions('stake','这局支持橘队',range(coins+1).map(i=>[i,i+' 币']),x)+'</div>')+
    action(done?btn('reset','从头试','gameGo'):btn('win','橘队赢','gameGo'),done?'':btn('loss','橘队输'),btn('undo','撤回','gameQuiet',!path))+
    (verified?info('这套方案已通过 '+verified+' / 6 种赛果。'):'');
  }
 };
});

add(['4-28','4-29','4-63'],'转寿司盘',key=>{
 const modes=key==='4-63';
 let adjacent=key==='4-29';
 const scores=[[{n:0,hit:0},{n:0,hit:0}],[{n:0,hit:0},{n:0,hit:0}]];
 let hot=sushiPair(adjacent),slot=-1,spun=false;
 function fresh(){hot=sushiPair(adjacent);slot=-1}
 function record(pair,pos,spin){
  const tally=scores[+adjacent][+spin];
  tally.n++;if(pair.includes(pos))tally.hit++;
 }
 return {
  act(id){
   if(id==='mode'){adjacent=!adjacent;fresh()}
   else if(id==='reset')fresh();
   else if(id==='batch'){
    for(let i=0;i<100;i++){
     const pair=sushiPair(adjacent);
     record(pair,1,false);
     record(pair,pick(range(8)),true);
    }
   }else{
    spun=id==='spin';
    slot=spun?pick(range(8)):1;
    record(hot,slot,spun);
   }
  },
  html(){
   const done=slot>=0;
   const wheel=range(8).map(i=>{
    const angle=i*Math.PI/4;
    const wasabi=done&&hot.includes(i);
    return '<div class="mkSlice'+((done?slot:0)===i?' mkFocus':'')+'" style="left:'+(50+39*Math.sin(angle)).toFixed(3)+'%;top:'+(50-39*Math.cos(angle)).toFixed(3)+'%">'+nigiri(wasabi)+'<span>'+(wasabi?'辣':i===0?'起点':i===1?'下一格':'')+'</span></div>';
   }).join('');
   const title=modes?(adjacent?'两份相邻':'随机摆放'):'';
   const text=done?(spun?'重转后':'挪一格后')+(hot.includes(slot)?'吃到了芥末！':slot===0?'回到原位，安全。':'没吃到芥末。'):'起点没有芥末。';
   const tally=scores[+adjacent].map(({n,hit},i)=>n?info((i?'重转':'前进')+' '+n+' 次，碰到芥末 '+hit+' 次。'):'').join('');
   return '<div class="mkWheel">'+wheel+'<div aria-hidden="true" class="mkHub'+(done?' mkSpin':'')+'" style="--turn:'+(done?slot*45+(spun?720:0):0)+'deg">↑</div></div>'+
    (modes?'<div class="mkToggle">'+title+btn('mode',adjacent?'改成随机摆放':'改成相邻摆放','gameQuiet')+'</div>':'')+
    status(text)+(done?action(reset(),sample(100)):action(btn('move','顺时针挪一格','gameGo'),btn('spin',modes?'重新转':'重转对照')))
    +tally;
  }
 };
});

add(['4-27','4-62'],'吃寿司',key=>{
 const size=key==='4-27'?7:8,first=key==='4-27'?'阿橘':'先手',second=key==='4-27'?'小白':'后手';
 const tally=[{n:0,loss:0},{n:0,loss:0}];
 let refill=false,remaining,hot,turn,done,message;
 function restart(){
  remaining=range(size);hot=pick(remaining);turn=1;done=false;message='';
 }
 restart();
 function score(n){const t=tally[+refill];t.n++;if(n%2)t.loss++}
 return {
  act(id){
   if(id==='mode'){refill=!refill;restart()}
   else if(id==='reset')restart();
   else if(id==='batch'){
    for(let i=0;i<100;i++){
     const steps=refill?1+Math.floor(Math.log1p(-Math.random())/Math.log1p(-1/size)):1+pick(range(size));
     score(steps);
    }
   }else{
    const index=+id,player=turn%2?first:second;
    if(index===hot){done=true;score(turn);message='第 '+turn+' 口，'+player+'吃到了芥末。';return}
    if(refill){hot=pick(remaining);message='补好并打乱。'}
    else remaining=remaining.filter(i=>i!==index);
    turn++;
   }
  },
  html(){
   const choices=range(size).map(i=>{
    const eaten=!remaining.includes(i),loss=done&&i===hot;
    return btn(i,eaten?'空':nigiri(loss)+(loss?'辣':''),'mkSushi'+(loss?' mkChosen':''),done||eaten,'第 '+(i+1)+' 格'+(eaten?'已空':loss?'有芥末':''));
   });
   const side=turn%2?first:second;
   const counts=tally.map(({n,loss},i)=>n?info((i?'补回':'不补')+' '+n+' 局，'+first+'中招 '+loss+' 局。'):'').join('');
   return '<div class="mkToggle">'+(refill?'补回再打乱':'吃完不补')+btn('mode',refill?'改成不补':'改成补回','gameQuiet')+'</div>'+
    '<div class="mkTray">'+choices.join('')+'</div>'+status(message+(done?'':'第 '+turn+' 口，替'+side+'挑一份。'))+
    (done?action(reset(),sample(100)):'')+counts;
  }
 };
});

add(['5-7','5-8','5-35','5-36'],'斗灯语',(key,kit)=>{
 const editable=key==='5-35'||key==='5-36',both=key==='5-36';
 const yours=key==='5-7'?'阿橘':'你',theirs=key==='5-7'?'小白':'船长';
 const patterns=key==='5-7'?['蓝蓝蓝','红蓝蓝']:key==='5-8'?['蓝红红','红红蓝']:['蓝蓝蓝','红蓝红'];
 const stats=new Map();
 let tail='',steps=0,winner=-1,manual=false,flashes='';
 const history=()=>stats.get(patterns.join(''))||{n:0,wins:0};
 const record=won=>{
  const prev=history();prev.n++;if(won)prev.wins++;
  stats.set(patterns.join(''),prev);
 };
 function clear(){tail='';steps=0;winner=-1;flashes=''}
 function flash(color){
  if(manual){
   flashes=color?flashes+color:flashes.slice(0,-1);
   tail=flashes.slice(-7);steps=flashes.length;
  }else{
   tail=(tail+pick(['红','蓝'])).slice(-7);steps++;
  }
  winner=lampWinner(tail,patterns);
  if(!manual&&winner!==-1)record(winner===0);
 }
 function line(p,i){
  const name=i?theirs:yours;
  const lamps=[...p].map((color,j)=>{
   const style='mkOrb '+(color==='红'?'mkWarm':'mkCold');
   return (!i&&editable)||both?btn('lamp'+i+j,color,style,false,name+'第 '+(j+1)+' 盏是'+color+'灯，点击换色'):'<span class="'+style+'">'+color+'</span>';
  });
  return '<div class="mkPattern'+(winner===i?' mkWin':'')+'">'+kit.cat(i?1:0)+'<strong>'+name+'</strong>'+lamps.join('')+'</div>';
 }
 return {
  act(id){
   if(id.startsWith('lamp')){
    const i=+id[4],j=+id[5];
    const p=patterns[i];
    patterns[i]=p.slice(0,j)+(p[j]==='红'?'蓝':'红')+p.slice(j+1);
    clear();
   }else if(id==='manual'){manual=!manual;clear()}
   else if(id==='red'||id==='blue')flash(id==='red'?'红':'蓝');
   else if(id==='undo')flash('');
   else if(id==='reset')clear();
   else if(id==='once')flash();
   else if(id==='all'){for(let i=0;i<4096&&winner<0;i++)flash()}
   else if(id==='batch')for(let i=0;i<200;i++){
    const result=lampRun(...patterns);
    if(result!=null)record(result);
   }
  },
  html(){
   const same=patterns[0]===patterns[1],done=winner>=0,{n,wins}=history();
   const text=same?'双方灯语不能相同。':done?'第 '+steps+' 下，'+(winner===0?yours:theirs)+'赢了！':steps?'已闪 '+steps+' 下':manual?'自由演练，不计入随机胜率。':editable?'点灯换色，再比一局。':'哪组灯语先出现？';
   const sequence=[...tail].map((c,i)=>'<span class="mkFlash '+(c==='红'?'mkWarm':'mkCold')+(done&&i>=tail.length-3?' mkLast':'')+'">'+c+'</span>').join('');
   return patterns.map(line).join('')+(steps?'<div class="mkSeq">'+(steps>7?'…':'')+sequence+'</div>':'')+
    status(text)+(manual?
      action(done?reset():btn('red','闪红灯','mkManualRed',same),done?'':btn('blue','闪蓝灯','',same),btn('undo','撤销','gameQuiet',!steps),btn('manual','随机闪','gameQuiet')):
      done?action(reset(),sample(200)):action(btn('once','闪一下','gameGo',same),btn('all','闪到决胜','',same),btn('manual','自己闪','gameQuiet',same)))+
    (n&&!manual?info('随机闪灯时，'+yours+'赢了 '+wins+' / '+n+' 局。'):'');
  }
 };
});

add(['7-12','7-46'],'查灯带',key=>{
 const bounded=key==='7-12';
 let hardest=false,target,lo,hi,trace,error;
 function start(){
  target=bounded?(hardest?null:33+Math.floor(Math.random()*32)):1+Math.floor(Math.random()*2**(1+Math.floor(Math.random()*14)));
  lo=bounded?33:1;hi=bounded?64:null;trace=[];error='';
 }
 start();
 return {
  act(id,v){
   if(id==='mode'){hardest=!hardest;start();return}
   if(id==='undo'){
    const prev=trace.pop();if(prev){lo=prev.lo;hi=prev.hi}error='';return;
   }
   if(id==='reset'){start();return}
   const i=Number(id==='probe'?v:id);
   if(!Number.isSafeInteger(i)||i<1||id==='probe'&&!/^\d+$/.test(v.trim())){
    error='请输入有效的正整数灯号。';return;
   }
   error='';
   const next=searchLamp(lo,hi,i,target);
   trace.push({i,lit:next.lit,lo,hi});
   lo=next.lo;hi=next.hi;
  },
  html(){
   const done=lo===hi,latest=trace.at(-1);
   const msg=error||(!bounded&&!trace.length?'第一盏亮灯在哪儿？':!done?(latest?'第 '+latest.i+' 盏'+(latest.lit?'亮':'暗')+'，':'')+
    '还可能是第 '+lo+(hi?' 至 '+hi+' 盏。':' 盏或之后。'):'找到了！第 '+lo+' 盏最先亮。');
   const lamps=bounded?range(32).map(j=>{
    const i=33+j;
    const state=i<lo?'mkOff':i>=hi?'mkOn':'';
    return btn(i,i,'mkBulb '+state+(latest?.i===i?' mkLitNow':''),done,'第 '+i+' 盏'+(state?state==='mkOn'?'亮':'暗':''));
   }).join(''):trace.slice(-4).map(({i,lit})=>'<span class="mkBulb '+(lit?'mkOn':'mkOff')+'">'+i+(lit?' 亮':' 暗')+'</span>').join('');
   const entry='<div class="mkProbe"><input data-mk="lampField" aria-label="灯号" inputmode="numeric" autocomplete="off" maxlength="16" placeholder="灯号">'+btn('probe','查看','gameGo')+'</div>';
   return (bounded?'<div class="mkToggle">'+(hardest?'最坏情况':'随机灯带')+btn('mode',hardest?'换随机灯带':'挑战最坏情况','gameQuiet')+'</div>':'')+
    (lamps?'<div class="'+(bounded?'mkLights':'mkRecent')+'">'+lamps+'</div>':'')+
    status(msg)+(done||bounded?'':entry)+
    (trace.length?action(btn('undo','撤销','gameQuiet'),done?reset():btn('reset','重来','gameQuiet')):'')+
    (trace.length?info('已查 '+trace.length+' 次'+(!done&&hi?'，剩 '+(hi-lo+1)+' 个可能位置。':'')):'');
  }
 };
});
add(['7-13','7-61'],'找报价',key=>{
 const small=key==='7-13';
 const cols=small?6:12,rows=small?6:8;
 let table,target,trace,longest=false,notice='';
 function start(){
  table=priceTable(small,longest);
  target=small?50:longest?table[rows-1][0]:pick(table.flat().filter(v=>v!==table[0][cols-1]));
  trace=[{r:0,c:cols-1,v:table[0][cols-1]}];
 }
 start();
 return {
  act(id){
   const last=trace.at(-1);
   notice='';
   if(id==='reset'||id==='long'){longest=id==='long';start();return}
   if(id==='undo'){trace.pop();return}
   const r=id==='left'?last.r:id==='down'?last.r+1:Math.floor(+id/cols);
   const c=id==='left'?last.c-1:id==='down'?last.c:+id%cols;
   if(!small&&!validPriceStep(last,target,r,c)){
    notice=last.v+(last.v>target?' 大于 ':' 小于 ')+target+'，应向'+(last.v>target?'左':'下')+'移一格。';
    return;
   }
   trace.push({r,c,v:table[r][c]});
  },
  html(){
   const last=trace.at(-1),hit=last.v===target;
   const blocked=(r,c)=>excluded(r,c,trace,target);
   const empty=table.every((row,r)=>row.every((_,c)=>blocked(r,c)));
   const done=hit||empty;
   const cells=table.map((row,r)=>row.map((v,c)=>{
    const seen=trace.some(s=>s.r===r&&s.c===c);
    const here=r===last.r&&c===last.c;
    const crossed=blocked(r,c)&&(!small||trace.length>1);
    const label='第 '+(r+1)+' 行第 '+(c+1)+' 列'+(seen?'，'+v:crossed?'，已排除':'');
    return btn(r*cols+c,seen||done?v:crossed?'×':'·','mkTile '+(here?'mkTileHere':seen?'mkSeen':crossed?'mkOut':''),done||here,label);
   }).join('')).join('');
   const note=hit?'找到了 '+target+'！':empty?'全部排除，表里没有 '+target+'。':
    '第 '+(last.r+1)+' 行第 '+(last.c+1)+' 列，'+last.v+(last.v>target?' 大于 ':' 小于 ')+target+'。';
   const move=done?[reset(),small?'':btn('long','挑战最长路线')]:
    [btn('left','← 左移','',last.c===0),btn('down','↓ 下移','',last.r===rows-1)];
   return '<div class="mkToggle"><strong>目标 '+target+'</strong>已查 '+trace.length+' 次</div>'+
    '<div class="mkTable '+(small?'mkSmall':'')+'" style="--cols:'+cols+'">'+cells+'</div>'+
    status(notice||note)+action(...move,btn('undo','撤回','gameQuiet',trace.length===1));
  }
 };
});

function weightGraphic(amount,color){
 const y=61-amount*3.6;
 return svg(path('M12 66L21 '+y+'H71L80 66Z',color)+
  path('M12 66H80V71H12Z','#14233b')+
  path('M35 '+y+'v-4a11 10 0 0 1 22 0v4','none','stroke="'+color+'" stroke-width="6"')+
  (amount>=3?path('M35 54v3m22-3v3m-15 1q4 5 8 0','none','stroke="#3c424b" stroke-width="3" stroke-linecap="round"'):'')+
  path('M6 71H86V75H6Z','#99abc4'),'0 0 92 78');
}
const signed=n=>n>0?'＋'+fmt(n):n<0?'−'+fmt(-n):'0';

function meter(text,label,value,limit){
 const wide=Math.abs(value)*50/limit;
 return '<div class="mkBalance"><span>'+text+'</span><div class="mkBar"><i style="width:'+wide+'%;left:'+(value<0?50-wide:50)+'%;background:'+(value<0?'#fa987c':'#79e3ca')+'"></i></div><b>'+label+'</b></div>';
}
for(const weights of [true,false]){
 window.CatGames.register(weights?'3-16':'6-12',weights?'分配配重':'调持股',(root,q,kit)=>{
  const min=weights?0:-60,max=weights?12:30,initial=weights?6:0;
  const label=weights?'左侧配重 x':'股票交易股数，负数为卖出';
  let value=initial,fall=false,best=weightLoss(initial).total;
  const box=document.createElement('div');
  box.className='mkPlay';
  box.innerHTML='<div class="mkMeasure"></div><div class="mkSlide">'+
   btn('minus',weights?'−1':'卖 1 股','',false,weights?'左边减 1':'卖 1 股')+
   '<input type="range" aria-label="'+label+'" min="'+min+'" max="'+max+'" step="'+(weights?.1:1)+'" value="'+initial+'">'+
   btn('plus',weights?'＋1':'买 1 股','',false,weights?'左边加 1':'买 1 股')+'</div>'+
   '<div class="mkReadout" role="status"></div>'+
   action(weights?'':btn('flip',''),btn('reset','复位','gameQuiet'));
  root.append(box);
  const slider=box.querySelector('input');
  function draw(){
   slider.value=value;
   box.querySelector('[data-mk="minus"]').disabled=value<=min;
   box.querySelector('[data-mk="plus"]').disabled=value>=max;
   const measure=box.querySelector('.mkMeasure'),read=box.querySelector('.mkReadout');
   if(weights){
    const {y,left,right,total}=weightLoss(value);
    best=Math.min(best,total);
    const names='x＝'+value+'，y＝'+fmt(y);
    slider.setAttribute('aria-valuetext',names);
    measure.innerHTML='<div class="mkLoad"><div>'+weightGraphic(value,'#ffcb79')+'x＝'+value+'</div>'+kit.cat(0)+'<div>'+weightGraphic(y,'#6ed8c8')+'y＝'+fmt(y)+'</div></div>';
    read.innerHTML='<div class="mkTrail">损失 '+value+'² ＋ 2 × '+fmt(y)+'² ＝ <strong>'+fmt(total)+'</strong></div>'+
     '<div class="mkLoss" aria-hidden="true"><i style="width:'+left/2.88+'%"></i><i style="width:'+right/2.88+'%"></i></div>'+info('试过的最低损失 '+fmt(best));
   }else{
    const {shares,delta,stock,options,total}=stockTrade(value,fall?-.1:.1);
    const move=value<0?'卖出 '+(-value)+' 股':value>0?'买入 '+value+' 股':'未交易';
    slider.setAttribute('aria-valuetext',move);
    box.querySelector('[data-mk="flip"]').textContent=fall?'改为上涨':'改为下跌';
    measure.innerHTML='<div class="mkTrail">股价'+(fall?'跌':'涨')+' 0.1，估算盈亏（币）</div>'+
      meter('期权',signed(options),options,6.5)+meter('股票',signed(stock),stock,6.5)+meter('合计',signed(total),total,6.5);
    read.innerHTML='<div class="mkTrail">'+move+(shares<0?'，现在卖空 ':'，现持 ')+Math.abs(shares)+' 股</div>'+info('账户 Delta ＝ 40 × 0.65 '+(shares<0?'− ':'＋ ')+Math.abs(shares)+(value?' ＝ '+delta:''));
   }
  }
  slider.oninput=()=>{
   value=Number(slider.value);draw();kit.explore();
  };
  box.onclick=e=>{
   const item=e.target.closest('button');
   if(!item||item.disabled)return;
   const id=item.dataset.mk;
   if(id==='flip')fall=!fall;
   else if(id==='reset'){value=initial;fall=false;best=weightLoss(initial).total}
   else value=fmt(Math.min(max,Math.max(min,value+(id==='minus'?-1:1))));
   draw();
  };
  draw();
 });
}
})();
