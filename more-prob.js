// Probability workbenches. Shared rendering keeps a live slider under the pointer.
(()=>{
'use strict';
const games=window.CatGames;
const list=n=>Array.from({length:n},(_,i)=>i);
const total=a=>a.reduce((s,v)=>s+v,0);
const roll=n=>Math.floor(Math.random()*n);
const round=(n,d=2)=>Number(n.toFixed(d));
const pct=x=>x>0&&x<.0001?'<0.01%':x<1&&x>.9999?'>99.99%':(Math.round(x*10000+1e-8)/100)+'%';
const action=(k,label,on,extra='')=>'<button type="button" data-mp="'+k+'" '+(on===undefined?'':'aria-pressed="'+on+'" ')+extra+'>'+label+'</button>';
const go=(k,label)=>action(k,label,undefined,'class="gameGo"');
const row=(...parts)=>'<div class="mpRow">'+parts.join('')+'</div>';
const say=s=>'<div class="gameStatus" role="status">'+s+'</div>';
const grid=(n,items)=>'<div class="mpGrid" style="--cols:'+n+'">'+items.join('')+'</div>';
const off=v=>v?'disabled':'';
const undo=a=>action('undo','撤销',undefined,off(!a.length));
const meter=(p,color='#6be3d5')=>'<div class="mpMeter"><i style="width:'+Math.max(0,Math.min(100,p*100))+'%;background:'+color+'"></i></div>';
const ink=(s,c='#ffdc87')=>'<strong style="color:'+c+'">'+s+'</strong>';
const fish=c=>'<svg viewBox="0 0 24 16" width="29" aria-hidden="true"><path fill="'+c+'" d="M1 3L7 7Q14 -3 23 8Q14 19 7 9L1 13Z"/><circle cx="17" cy="7" r="1.5" fill="#162943"/></svg>';
const slide=(k,name,x,min,max,step=1)=>'<label><span>'+name+'</span><input type="range" data-mp-range="'+k+'" aria-label="'+name+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+x+'"><output>'+x+'</output></label>';
function dock(root,view,act,controls=()=>''){
 root.classList.add('mpDock');
 root.innerHTML='<div class="mpKnobs"></div><div class="mpLive"></div>';
 const [knobs,live]=root.children;
 function draw(preserve){
  if(!preserve)knobs.innerHTML=controls();
  live.innerHTML=view();
 }
 root.oninput=e=>{
  const el=e.target;
  if(!el.matches('[data-mp-range]'))return;
  el.nextElementSibling.textContent=el.value;
  act(el.dataset.mpRange,+el.value);
  draw(true);
 };
 root.onclick=e=>{
  const panel=e.target.closest('[data-mp-field]');
  if(panel){
   const r=panel.getBoundingClientRect();
   const pos=x=>Math.min(1,Math.max(0,round(x)));
   act('pick',[pos((e.clientX-r.left)/r.width),pos(1-(e.clientY-r.top)/r.height)]);draw(false);
   return;
  }
  const b=e.target.closest('button[data-mp]');
  if(!b||b.disabled)return;
  const key=b.dataset.mp;
  act(key);draw(false);
  if(!e.detail)root.querySelector('[data-mp="'+key+'"]')?.focus({preventScroll:true});
 };
 draw(false);
}
function overlap(root,q){
 const debt=q.key==='4-47',a=debt?20:30;
 let n=0;
 dock(root,()=>{
  const names=debt?['都逾期','仅鱼铺逾期','仅冰铺逾期','都按时']:['雾和检修','只有雾','只检修','准时'];
  const counts=[n,a-n,20-n,80-a+n],colors=['#d1a2ff','#78cfff','#ffc66a','#6be3d5'];
  const blue=debt?'鱼铺':'大雾',orange=debt?'冰铺':'检修';
  const pair='<div class="mpPair"><i style="width:'+a+'%">'+blue+'</i><i style="left:'+(a-n)+'%;width:20%">'+orange+'</i><strong style="left:'+(a-n)+'%;width:'+n+'%"></strong></div>';
  return pair+'<div class="mpStrip">'+counts.map((v,i)=>'<i style="width:'+v+'%;background:'+colors[i]+'"></i>').join('')+'</div>'+
   grid(2,counts.map((v,i)=>'<span>'+ink('■',colors[i])+' '+names[i]+' '+v+'%</span>'))+
   say(debt?'相关系数 '+ink(round((n-4)/16,4))+'，两家各有 20% 的概率逾期。':'重叠部分只算一次晚点。');
 },(_,v)=>{n=v},()=>slide('n',debt?'都逾期 %':'重叠 %',n,0,20));
}
games.register('4-1','分配一百艘船的晚点原因',overlap);
games.register('4-47','配出两家逾期的相关系数',overlap);
function cards(root,q,kit){
 let x=-1,y=-1;
 const rank=i=>Math.floor(i/3)+1;
 dock(root,()=>{
  const hand=(i,n)=>row(kit.cat(i),n===-1?'？':ink(rank(n)+' 号'));
  const stats=x<0?'先给阿橘挑一张牌。':y<0?'小白剩下的牌中，'+(3*(rank(x)-1))+' 张更小，2 张同号。':rank(x)>rank(y)?'阿橘赢了。':rank(x)<rank(y)?'小白赢了。':'同号，平局。';
  return row(hand(0,x),'对',hand(1,y))+
   grid(5,list(15).map(j=>{
    const k=(j%5)*3+Math.floor(j/5);
    return action(k,rank(k),k===x||k===y,off(k===x||k===y));
   }))+say(stats)+row(action('rand','洗牌发两张'),action('swap','互换',undefined,off(y<0)),action('reset','收牌'));
 },k=>{
  if(k==='reset'){x=y=-1}
  else if(k==='swap')[x,y]=[y,x];
  else if(k==='rand'){x=roll(15);y=roll(14);if(y>=x)y++}
  else if(x<0||y>=0){x=+k;y=-1}
  else y=+k;
 });
}
games.register('4-3','不放回地发牌',cards);
function tickets(root,q){
 const color=q.key==='4-13',types=color?5:20,cap=types+1,labels=['红','橙','金','绿','蓝'],pigment=['#ff8692','#ffab6b','#ffe869','#5cdeab','#84d3ff'];
 let hand=[];
 dock(root,()=>{
  const unique=new Set(hand),size=hand.length,hit=unique.size<size;
  const buttons=list(types).map(i=>action(i,color?ink(labels[i],pigment[i]):i+1,unique.has(i),off(size>=cap)));
  const strip=hand.map(i=>'<b class="'+(hand.indexOf(i)!==hand.lastIndexOf(i)?'mpHit':'')+'">'+(color?labels[i]:i+1)+'</b>').join('');
  const noRepeat=hand.reduce((p,_,i)=>p*(1-i/types),1);
  return grid(5,buttons)+row(strip||'选票面试排，或随机出票。')+
   row(action('rand','随机出票',undefined,off(size>=cap)),undo(hand),action('clear','清空'))+
   say((hit?'这组已有重复。':'下张票有 '+unique.size+' 种票面会重复。')+(size?'<br>随机买 '+size+' 张，出现重复的概率为 '+pct(1-noRepeat)+'。':''));
 },k=>{
  if(k==='clear')hand=[];
  else if(k==='undo')hand.pop();
  else if(hand.length<cap)hand.push(k==='rand'?roll(types):+k);
 });
}
games.register('4-13','试排不同颜色的票',tickets);
games.register('4-57','给全桌出票',tickets);
function cubes(root){
 let n=1;
 const seen=new Set();
 dock(root,()=>{
  const digits=x=>String(x%100).padStart(2,'0');
  const ends=digits(n**3);
  const notes=[...seen].slice(-6).map(k=>'<b>'+digits(k)+' → '+ink(digits(k**3),digits(k**3)==='31'?'#ffdb6b':'#b7eae8')+'</b>');
  return row(ink(n+'³ = '+n**3),'末两位 '+ink(ends,ends==='31'?'#79efca':'#fff'))+
   row(action('unit','加 1',undefined,off(n===1000)),action('tens','加 10',undefined,off(n>990)),action('next','加 100',undefined,off(n>900)),go('test','记下尾号'))+
   (seen.size?'<div class="mpDots">'+notes.join('')+'</div>'+say('已试 '+seen.size+' 种尾号。'):'');
 },(k,v)=>{
  if(k==='test'){seen.delete(n%100);seen.add(n%100)}
  else if(k==='unit')n++;
  else if(k==='tens')n+=10;
  else if(k==='next')n+=100;
  else n=v;
 },()=>slide('n','票号',n,1,1000));
}
games.register('4-15','找出会留下 31 的鱼票',cubes);
function boxes(root,q){
 let inspect=q.key==='4-58',filter=false;
 const removed=new Set();
 const scenarios=()=>[[1,1],[1,0],[0,1],[0,0]].flatMap(p=>inspect?[0,1].map(i=>[p,i]):[[p,-1]]);
 dock(root,()=>{
  const cases=scenarios();
  let kept=0,double=0;
  const tiles=cases.map(([p,i],k)=>{
   const yes=!removed.has(k);
   if(yes){kept++;if(p.every(Boolean))double++}
   const label=p.map(g=>g?'金':'银').join('')+(i<0?'':i?'，开右箱':'，开左箱');
   return action(k,p.map((g,j)=>'<span class="'+(i===j?'mpCheck':'')+'">'+fish(g?'#ffcd56':'#afcde7')+'</span>').join(''),yes,'class="mpCase'+(yes?'':' mpOut')+'" aria-label="'+label+'"');
  });
  return row(action('lamp','仪器看两箱',!inspect),action('coin','掷币开一箱',inspect))+
   grid(inspect?4:2,tiles)+row(action('filter',filter?'恢复全部':inspect?'只看开出金鱼':'只看亮灯',filter))+
   say((inspect?'框住的是打开的箱子。':'')+kept+' 种等可能结果中，'+double+' 种是双金鱼。');
 },k=>{
  if(k==='filter'){
   filter=!filter;removed.clear();
   if(filter)scenarios().forEach(([pair,i],k)=>{if(i<0?!pair.some(Boolean):!pair[i])removed.add(k)});
  }else if(k==='lamp'||k==='coin'){inspect=k==='coin';filter=false;removed.clear()}
  else{
   if(removed.has(+k))removed.delete(+k);else removed.add(+k);
   filter=false;
  }
 });
}
games.register('4-16','换一种方式验鱼箱',boxes);
games.register('4-58','掷币后再开箱',boxes);
function urn(root){
 const draws=[];
 dock(root,()=>{
  const gold=draws.every(x=>x==='gold'),a=gold?2**draws.length:0;
  return row(draws.map(k=>ink(k==='gold'?'金':'银',k==='gold'?'#ffcd57':'#a9cce4')).join(' ')||'同一签筒，逐次记录。')+
   row(action('gold','抽到金签',undefined,off(draws.length>=9)),action('silver','抽到银签',undefined,off(draws.length>=9)),undo(draws))+
   meter(a/(a+9))+say(a?'符合记录的相对权重<br>特殊筒 '+ink(a)+'　普通筒合计 9':'特殊筒不可能抽出银签。');
 },k=>{if(k==='undo')draws.pop();else draws.push(k)});
}
games.register('4-18','按签色排查签筒',urn);
function repeat(root,q,kit){
 const badge=q.key==='4-17',coins=q.key==='4-42';
 const choices=badge?['银章','金章']:coins?['1 币','2 币','3 币','4 币']:['空竿','上鱼'];
 const stop=x=>coins?x!==3:x===1;
 const draw=()=>badge?roll(2):coins?roll(4):+(roll(4)===0);
 let hand=[],n=0,sum=0,third=0;
 function trial(){
  let x,count=0,pay=0;
  do{x=draw();count++;pay+=x+1}while(!stop(x));
  n++;sum+=coins?pay:count;
  if(count===3)third++;
 }
 dock(root,()=>{
  const done=hand.length&&stop(hand.at(-1));
  const trace=(hand.length>7?'… · ':'')+(hand.slice(-7).map(x=>choices[x]).join(' · ')||'选一次结果试演');
  const pathProb=hand.reduce((p,x)=>p*(badge?.5:coins?.25:x?.25:.75),1);
  const current=coins?'共 '+total(hand.map(x=>x+1))+' 币':badge?'金章 '+Number(done)+' 枚，共 '+hand.length+' 枚':'共 '+hand.length+' 竿';
  const stats=badge?'金章占 '+pct(n/sum):coins?'平均 '+round(sum/n,3)+' 币':'平均 '+round(sum/n,3)+' 竿，第三竿首次上鱼占 '+pct(third/n);
  return row(kit.cat(coins?1:0),trace)+row(...choices.map((v,i)=>action(i,v,undefined,off(done))),undo(hand))+
   (hand.length?say(current+(done?'，本轮结束。':'，可以继续。')+'<br>这串结果的概率是 '+pct(pathProb)+'。'):'')+
   row(go('sample',badge?'随机出海 500 艘':'随机试 500 局'),action('clear','清空'))+
   (n?say('随机统计 '+n+(badge?' 艘':' 局')+'，'+stats+'。'):'');
 },k=>{
  if(k==='clear'){n=sum=third=0;hand=[]}
  else if(k==='sample')for(let i=0;i<500;i++)trial();
  else if(k==='undo')hand.pop();
  else hand.push(+k);
 });
}
games.register('4-17','开到金章就回港',repeat);
games.register('4-42','鱼箱连开',repeat);
games.register('4-79','第一条鱼上钩',repeat);
function lineage(root,q){
 const echo=q.key==='4-60',unit=echo?'拍':'代';
 const offspring=echo?[0,1,2,3]:[0,2,2,2];
 let track=[1],prob=[0],pending=[];
 const advance=()=>{
  const p=prob.at(-1);
  prob.push(total(offspring.map(n=>p**n))/4);
  track.push(total(pending));pending=[];
 };
 dock(root,()=>{
  const n=track.at(-1),step=track.length-1;
  const totalKids=total(pending);
  const current=echo?n+' 道回声':n+' 条鱼';
  const trace=track.map((count,i)=>'<span class="mpCol"><i style="height:'+Math.min(44,44*count/Math.max(...track))+'px"></i>'+count+'</span>').join('');
  const remaining=n-pending.length;
  const explain=step===10&&n?'本次追踪到第 10 '+unit+'。':!n?(echo?'已经安静。':'鱼群已消失。'):pending.length?'已留下 '+totalKids+(echo?' 道回声':' 条小鱼')+'，还有 '+remaining+(echo?' 道':' 条')+' 没分配。':'给'+(echo?'每道回声':'每条鱼')+'分配后代，或随机推进。';
  return '<div class="mpHistory">'+trace+'</div>'+say(explain)+
   (n&&step<10?row(...[...new Set(offspring)].map(i=>action(i,'留 '+i)),go('next',pending.length?'随机补齐':'随机推进')):'')+
   row(action('undo','撤销',undefined,off(!step&&!pending.length)),action('clear','重新开始'))+
   (step?say('第 '+step+' '+unit+'有 '+current+'。<br>按题中概率，到这时已消失的概率是 '+pct(prob.at(-1))+'。'):'');
 },k=>{
  if(k==='clear'){track=[1];prob=[0];pending=[];return}
  if(k==='undo'){
   if(pending.length)pending.pop();
   else if(track.length>1){track.pop();prob.pop()}
   return;
  }
  if(k==='next')while(pending.length<track.at(-1))pending.push(offspring[roll(4)]);
  else pending.push(+k);
  if(pending.length===track.at(-1))advance();
 });
}
games.register('4-24','控制鱼群的下一代',lineage);
games.register('4-60','搭一棵回声树',lineage);
function silver(root){
 let set=[];
 const seen=new Set();
 dock(root,()=>{
  const code=set.slice().sort().join('');
  return grid(5,list(5).map(i=>action(i,fish(set.includes(i)?'#f2f6ff':'#489acf'),set.includes(i),'aria-label="第 '+(i+1)+' 条鱼"')))+
   row(action('keep','收下这一对',undefined,'class="gameGo" '+off(set.length!==2||seen.has(code))),action('clear','清空记录'))+
   say('选中 '+set.length+' 条银鳞鱼。'+(set.length===2?'这种排列的概率是 8/243。':'选两条组成一对。'))+
   (seen.size?'<div class="mpDots">'+[...seen].map(pair=>'<b>'+[...pair].map(x=>+x+1).join('、')+'</b>').join('')+'</div>'+
   say('已收集 '+seen.size+' 种，共占 '+(seen.size*8)+'/243。'+(seen.has(code)?'这一对已经收过了。':'')):'');
 },k=>{
  if(k==='clear'){set=[];seen.clear()}
  else if(k==='keep'){if(set.length===2)seen.add(set.slice().sort().join(''))}
  else if(set.includes(+k))set=set.filter(x=>x!==+k);
  else if(set.length<2)set.push(+k);
  else set=[set[1],+k];
 });
}
games.register('4-34','收集不同的银鳞鱼组合',silver);
function gates(root,q,kit){
 const visited=new Set();
 let port=0,advance='both';
 function allows(i){return (advance==='b'||i%2===0)&&(advance==='a'||i>=5)}
 dock(root,()=>{
  const pass=[...visited].filter(allows);
  return row(action('a','只查甲闸',advance==='a'),action('both','两闸全查',advance==='both'),action('b','只查乙闸',advance==='b'))+
   grid(4,list(8).map(i=>action(i+1,(i+1)+(visited.has(i+1)?allows(i+1)?' ✓':' ×':''),port===i+1)))+
   row(kit.cat(0),port?ink(port+' 号'+(allows(port)?'放行':'拦下'),allows(port)?'#7beaaf':'#ff9794'):'选个泊位试闯关')+
   (visited.size?say('试过 '+visited.size+' 个泊位，其中 '+pass.length+' 个能通过。'):'');
 },k=>{if(/^[0-9]/.test(k)){port=+k;visited.add(port)}else advance=k});
}
games.register('4-51','逐个泊位闯关',gates);
function fleets(root,q){
 const orders=q.key==='4-78',gap=q.key==='4-66',fourth=q.key==='4-83';
 const rate=orders?6:gap?5:fourth?2:4;
 const wait=()=>-Math.log1p(-Math.random())*60/rate;
 let x=orders||(!gap&&!fourth)?20:fourth?4:15;
 let n=0,s=0,s2=0,hits=0,track=[];
 function trial(){
  const events=[];
  let result=0,extra=0;
  if(orders){
   for(let t=wait();t<=x;t+=wait())events.push(t);
   result=events.length;
   if(result===2)hits++;
  }else if(fourth){
   for(let i=0;i<x;i++){result+=wait();events.push(result)}
   result/=60;
  }else if(gap){
   extra=wait();result=wait();
   events.push(-extra,result);
   if(extra<=x&&result<=x)hits++;
  }else{
   const t=wait();
   if(t<x)return;
   result=t-x;events.push(t);
  }
  track=events;n++;s+=result;s2+=gap?extra:result**2;
 }
 dock(root,()=>{
  const mean=n?s/n:0,variance=n?s2/n-mean**2:0;
  const caption=!n?'':orders?'最近一次接到 '+track.length+' 单。':fourth?'最近一次等了 '+round(track.at(-1)/60)+' 小时。':gap?'上一艘在 '+round(-track[0],1)+' 分钟前到，下一艘还要等 '+round(track[1],1)+' 分钟。':'已等 '+x+' 分钟后，又等了 '+round(track[0]-x,1)+' 分钟。';
  const results=orders?'平均 '+round(mean)+' 单，方差 '+round(variance)+'。恰好两单占 '+pct(hits/n)+'。':fourth?'平均 '+round(mean)+' 小时，方差 '+round(variance)+'。':gap?'平均往前 '+round(s2/n)+' 分钟，往后 '+round(mean)+' 分钟。前后各 '+x+' 分钟内都有船的占 '+pct(hits/n)+'。':'已等满 '+x+' 分钟的记录中，平均还要等 '+round(mean)+' 分钟。';
  const max=gap?Math.max(x,...track.map(Math.abs),1):orders?x:Math.max(track.at(-1)||0,x,1);
  const span=gap?max*2:max,offset=gap?max:0,width=gap?2*x/span:fourth?1:x/max;
  const bar='<div class="mpClock"><span style="left:'+(gap?(.5-x/span)*100:0)+'%;width:'+width*100+'%"></span>'+
   (gap?'<em></em>':'')+track.map(t=>'<i style="left:'+100*(t+offset)/span+'%"></i>').join('')+'</div>';
  return (n?bar+say(caption):'')+
   row(action('single',orders?'开市一轮':fourth?'等船':'抽一段船期'),go('batch','再试 1000 次'))+
   (n?say('随机 '+n+' 次，'+results):'');
 },(k,v)=>{
  if(k==='x'){x=v;n=s=s2=hits=0;track=[];return}
  const end=n+(k==='single'?1:1000);
  while(n<end)trial();
 },()=>slide('x',orders?'营业分钟':fourth?'等第几艘':gap?'前后各几分':'已等分钟',x,fourth?1:orders||gap?5:0,fourth?8:60,fourth?1:5));
}
games.register('4-37','筛选已经等够时间的船期',fleets);
games.register('4-66','从随机时刻向两侧找渡船',fleets);
games.register('4-78','改变接单窗口',fleets);
games.register('4-83','等到指定渡船',fleets);
function moments(root,q){
 const four=q.key==='4-38';
 let x=1,n=0,s=[0,0,0,0];
 dock(root,()=>{
  const value=x*(four?2:1);
  function powers(z){return list(4).map(i=>z**(i+1))}
  const entries=(name,a)=>'<span>'+name+'</span>'+a.map(v=>'<span>'+round(v,2)+'</span>').join('');
  if(four){
   const reduced=x**4,raw=value**4;
   return say('标准差为 1 时，误差为 ±'+x+'。<br>标准差为 2 时，误差为 ±'+value+'。')+
    say('取四次方，'+round(reduced,4)+' 变成 '+ink(round(raw,4))+'。')+
    meter(reduced/1296)+meter(raw/1296,'#ffca68')+
    row(go('pair','正态抽样 5000 对'))+
    (n?say('同一批 '+n+' 对样本中，四次方的均值从 '+round(s[3]/n/16,3)+' 变为 '+round(s[3]/n,3)+'。'):say('误差翻倍，四次方变为原来的 16 倍。'));
  }
  return '<div class="mpValues"><span></span><b>一次</b><b>二次</b><b>三次</b><b>四次</b>'+
   entries('正',powers(value))+entries('负',powers(-value))+entries('均值',powers(value).map((v,i)=>i%2?v:0))+
   '</div>'+row(go('pair','正态抽样 5000 对'))+
   (n?say('随机取 '+n+' 对正负读数。平方平均 '+round(s[1]/n,3)+'，四次方平均 '+round(s[3]/n,3)+'。'):say('正负成对，奇次幂会互相抵消。'));
 },(k,v)=>{
  if(k==='x'){x=v;return}
  for(let i=0;i<5000;i++){
   const z=Math.sqrt(-2*Math.log1p(-Math.random()))*Math.cos(2*Math.PI*Math.random())*(four?2:1);
   n++;s[1]+=z*z;s[3]+=z**4;
  }
 },()=>slide('x',four?'偏离几个标准差':'读数绝对值',x,0,3,.25));
}
games.register('4-38','比较正负误差的四次方',moments);
games.register('4-67','给风速读数配对',moments);
function hedge(root,q){
 const full=q.key==='4-68',max=full?1.5:3;
 const loss=h=>full?36+16*h*h-16*h:4*h*h-12*h;
 let h=0,kept=null;
 dock(root,()=>{
  const map=x=>12+216*x/max;
  const level=x=>full?73-(loss(x)-32)*4:18-loss(x)*6;
  const path=list(61).map(i=>map(max*i/60)+','+level(max*i/60)).join(' ');
  const pin=(v,c)=>'<circle fill="'+c+'" cx="'+map(v)+'" cy="'+level(v)+'" r="5"/>';
  const plot='<svg class="mpLine" viewBox="0 0 240 90" aria-hidden="true"><path d="M12 6V80H228" stroke="#5687af" fill="none"/><polyline stroke="#71dcce" fill="none" stroke-width="3" points="'+path+'"/>'+(kept===null?'':pin(kept,'#ff967a'))+pin(h,'#ffda81')+'</svg>';
  const terms='冰铺使方差增加 '+round((full?16:4)*h*h,2)+'，共同波动抵消 '+round((full?16:12)*h,2)+'。';
  return plot+say((h?terms+'<br>':'')+(full?'组合方差 ':'与只经营鱼铺相比，方差变化 ')+ink(round(loss(h),3)))+
   row(action('pin','记下这一点'),kept===null?'':ink('h＝'+kept+' 时为 '+round(loss(kept),3),'#ffa78f'))+
   (kept!==null?say(loss(h)<loss(kept)-1e-8?'这次波动更小。':loss(h)>loss(kept)+1e-8?'这次波动更大。':'两次波动一样大。'):'');
 },(k,v)=>{if(k==='pin')kept=h;else h=v},()=>slide('x','冰铺份数 h',h,0,max,.1));
}
games.register('4-41','对照两份对冲配比',hedge);
games.register('4-68','搭配鱼和冰的份数',hedge);
function pours(root,q){
 const fleet=q.key==='4-69';
 let amounts=fleet?[.1,.2,.3,.1]:[.2,.3,.1],trials=0,success=0;
 const colors=['#62ddd8','#ffc560','#9fb7ff','#ff9b94','#e7abff','#a1db84'];
 dock(root,()=>{
  const n=amounts.length,s=round(total(amounts));
  const slices=amounts.map((amount,i)=>'<i style="width:'+amount*100+'%;background:'+colors[i]+'"></i>').join('');
  const taps=amounts.map((amount,i)=>'<button type="button" data-mp="'+i+'" aria-label="给第 '+(i+1)+(fleet?' 桶':' 杯')+'加水" style="--fill:'+amount*100+'%;--cup:'+colors[i]+'"><span>'+amount+'</span></button>');
  const bucket='<div class="mpBucket" aria-label="水桶">'+slices+'</div>';
  return '<div class="mpCups">'+taps.join('')+'</div>'+bucket+
   say('合计 '+s+' 升，'+(s>1?ink('溢出 '+round(s-1)+' 升','#ffa192'):s===1?'刚好装满。':'还能装 '+round(1-s)+' 升。'))+
   row(action('empty','倒空'),action('random','换水量'),go('batch','试 5000 次'))+
   (trials?say(n+(fleet?' 桶水':' 杯水')+'，随机试验 '+trials+' 次，有 '+success+' 次装得下。'):'');
 },(k,v)=>{
  if(k==='count'){
   while(amounts.length<v)amounts.push(.1);
   amounts.length=v;success=trials=0;
  }else if(k==='batch'){
   for(let t=0;t<5000;t++){
    let sample=0;
    for(let j=0;j<amounts.length;j++)sample+=Math.random();
    if(sample<=1)success++;
    trials++;
   }
  }else if(k==='random')amounts=amounts.map(()=>roll(11)/10);
  else if(k==='empty')amounts.fill(0);
  else amounts[k]=(Math.round(amounts[k]*10)+1)%11/10;
 },()=>fleet?slide('count','水桶数',amounts.length,4,6):'');
}
games.register('4-44','给三只杯子配水',pours);
games.register('4-69','变换水桶数和水量',pours);
function extremes(root,q){
 const price=q.key==='4-48',gate=q.key==='4-49',n=price||gate?3:2;
 root.classList.add('mpRank');
 const max=price?20:gate?60:1,unit=price?' 币':gate?' 分':' 米',name=price?'报价':gate?'渡口':'瓶子';
 const colors=['#ffd269','#5ce1d4','#ff9ab0'];
 let values=(n===2?[.25,.75]:[.25,.5,.75]).map(x=>x*max);
 let count=0,s=0,t=0,s2=0,t2=0,st=0;
 const cloud=Array(144).fill(0);
 function trial(){
  const samples=list(n).map(()=>Math.random()*max);
  const a=Math.min(...samples),b=Math.max(...samples);
  count++;s+=a;t+=b;s2+=a*a;t2+=b*b;st+=a*b;
  cloud[Math.floor(a/max*12)+12*Math.floor(b/max*12)]++;
 }
 dock(root,()=>{
  const a=Math.min(...values),b=Math.max(...values);
  const bar='<div class="mpClock"><span style="left:'+100*a/max+'%;width:'+100*(b-a)/max+'%"></span>'+
   values.map((v,i)=>'<i style="left:'+100*v/max+'%;background:'+colors[i]+'"></i>').join('')+'</div>';
  const corr=count?(count*st-s*t)/Math.sqrt((count*s2-s*s)*(count*t2-t*t)):0;
  const peak=Math.max(1,...cloud);
  const matrix=!count||price?'':'<svg aria-hidden="true" viewBox="0 0 128 128">'+
   cloud.map((v,i)=>v?'<rect x="'+(i%12*10+4)+'" y="'+(114-Math.floor(i/12)*10)+'" width="9" height="9" fill="#6be3d5" opacity="'+Math.sqrt(v/peak)+'"/>':'').join('')+
   '<path d="M4 4V124H124" stroke="#80adc6" fill="none"/><circle cx="'+(4+120*a/max)+'" cy="'+(124-120*b/max)+'" r="4" fill="#ffcf70"/></svg>';
  const title=gate?'横轴看最早，纵轴看最晚。':'横轴看左瓶，纵轴看右瓶。';
  return bar+say(price?'最高 '+b+'，最低 '+a+'，价差 '+ink(b-a)+unit+'。':gate?'最早 '+a+' 分，最晚 '+b+' 分。':'左瓶 '+a+' 米，右瓶 '+b+' 米。乘积 '+round(a*b,4)+'。')+
   row(action('shuffle',price?'重新报价':gate?'换一天':'重新投放'),go('sample','随机试 3000 次'))+
   (count?price?say(count+' 次试验中，平均价差 '+round((t-s)/count)+unit+'。'):'<div class="mpField">'+matrix+'<div>'+title+'<br>'+count+' 次试验的相关系数约为 '+ink(round(corr,3))+'。</div></div>':'');
 },(k,v)=>{
  if(k==='shuffle')values=values.map(()=>max===1?roll(101)/100:roll(max+1));
  else if(k==='sample')for(let i=0;i<3000;i++)trial();
  else values[+k]=v;
 },()=>values.map((v,i)=>slide(i,name+(i+1),v,0,max,max===1?.01:1)).join(''));
}
games.register('4-48','让三家鱼铺自由报价',extremes);
games.register('4-49','安排三个渡口的开门时刻',extremes);
games.register('4-76','交换漂流瓶的左右位置',extremes);
function deadline(root,q){
 const lamp=q.key==='4-74';
 let n=3,x=.5,values=[.2,.4,.8],runs=0,sum=0,bins=Array(20).fill(0);
 const keyTime=a=>lamp?Math.min(...a):Math.max(...a);
 dock(root,()=>{
  const passed=values.filter(v=>v<=x).length;
  const ok=lamp?passed===0:passed===n;
  const cards=values.map((v,i)=>action(i,(lamp?(v<=x?'亮 ':'暗 '):'船 ')+v,v<=x));
  const p=(lamp?1-x:x)**n;
  const histogram=runs?'<div class="mpDist">'+bins.map((b,i)=>'<i style="height:'+Math.round(100*b/Math.max(...bins))+'%;background:'+((lamp?i/20>=x:i/20<x)?'#70ded2':'#476f9c')+'"></i>').join('')+'</div>':'';
  return grid(n>4?4:n,cards)+
   say((lamp?'第一盏灯亮起':'最后一艘船到港')+'时间为 '+ink(keyTime(values))+' 小时，'+(lamp?ok?'此刻都没亮。':'此刻已有灯亮。':ok?'此刻全到齐了。':'此刻还有船没到。'))+
   say((lamp?'全暗':'到齐')+'的概率为 '+(lamp?round(1-x):x)+' 的 '+n+' 次方，约 '+pct(p)+'。')+
   row(action('fresh','重排时刻'),go('many','随机试 2000 次'))+histogram+
   (runs?say('共 '+runs+' 次，平均等了 '+round(sum/runs,3)+' 小时。'):'');
 },(k,v)=>{
  if(k==='n'){
   if(v===n)return;
   n=v;values=list(n).map(i=>round((i+1)/(n+1)));
   sum=runs=0;bins.fill(0);
  }else if(k==='x')x=v;
  else if(k==='fresh')values=values.map(()=>roll(101)/100);
  else if(k==='many')for(let i=0;i<2000;i++){
   const t=keyTime(list(n).map(()=>Math.random()));sum+=t;runs++;bins[Math.floor(t*20)]++;
  }
  else values[+k]=values[+k]>.9?0:round(values[+k]+.1);
 },()=>slide('n',lamp?'灯数':'船数',n,2,8)+slide('x','已过几小时',x,0,1,.05));
}
games.register('4-73','安排船期，查看到齐时间',deadline);
games.register('4-74','调整亮灯时刻，看第一盏灯',deadline);
function pools(root,q){
 const bottles=q.key==='4-95',two=q.key==='4-75';
 let top=two?1:.8,low=two?0:.3,point=[.35,.62];
 const inPool=(a,b)=>Math.max(a,b)<=top;
 const qualifies=(a,b)=>inPool(a,b)&&(bottles?Math.min(a,b)<=low:Math.min(a,b)>=low);
 dock(root,()=>{
  const side=Math.max(top-low,0);
  const area=bottles?top*top-side*side:side*side;
  const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+(1-y-h)+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
  const target=bottles?rect(0,0,top,top,'#3eaaa7')+rect(low,low,side,side,'#386997'):rect(low,low,side,side,'#3eaaa7');
  const canvas=rect(0,0,1,1,'#0f1e39')+rect(0,0,top,top,'#386997')+target+
   list(9).map(i=>'<path d="M0 '+(i+1)/10+'H1 M'+(i+1)/10+' 0V1" stroke="#a3ceff" stroke-width=".002"/>').join('')+
   '<circle cx="'+point[0]+'" cy="'+(1-point[1])+'" r=".034" fill="#ffdd7d" stroke="#152646" stroke-width=".012"/>';
  const legend=bottles?'两瓶都 ≤ '+top+'<br>至少一瓶 ≤ '+low:'两池都 ≤ '+top+'<br>两池都 ≥ '+low;
  const measure=bottles?'绿色面积 '+round(area,4):'绿色 '+round(area,4)+' ÷ 已知区域 '+round(top*top,4);
  const hit=qualifies(...point),allowed=inPool(...point);
  return '<div class="mpField"><svg data-mp-field viewBox="0 0 1 1" aria-label="点击设置两个位置">'+canvas+'</svg><div>'+legend+'<br>'+ink(point.join('，'))+'<br>'+(hit?'两条都满足':!allowed?'超过上限':'只满足第一条')+'</div></div>'+
   say(measure)+(low>top&&!bottles?say('下限超过上限，没有可行水位。'):'')+
   row(action('swap','交换位置'),action('rand',bottles?'再投一对':'换一组水位'));
 },(k,v)=>{
  if(k==='low')low=v;
  else if(k==='top')top=v;
  else if(k==='pick')point=v;
  else if(k==='swap')point.reverse();
  else point=point.map(()=>roll(101)/100);
 },()=>slide('top',bottles?'右瓶上限':'已知上限',top,.05,1,.05)+slide('low',bottles?'左瓶上限':'要求下限',low,0,1,.05));
}
games.register('4-75','给两座水池划合格区',pools);
games.register('4-94','试出两池水位的边界',pools);
games.register('4-95','投放双瓶，圈出联合区域',pools);
function mixture(root,q,kit){
 let days=[true,true,false,false];
 dock(root,()=>{
  const sunny=days.filter(Boolean).length,p=sunny/4,mean=4+4*p,within=4*p,between=p*(8-mean)**2+(1-p)*(4-mean)**2;
  return grid(4,list(4).map(i=>action(i,days[i]?'晴均8':'雾 4',days[i])))+
   row(kit.cat(0),'晴天占 '+sunny+'/4，日均 '+ink(mean)+' 箱。')+
   '<div class="mpStrip"><i style="background:#ffcb72;width:'+within*100/Math.max(1,within+between)+'%"></i><i style="background:#79ead4;width:'+between*100/Math.max(1,within+between)+'%"></i></div>'+
   say('方差来自两部分。<br>'+ink('同种天气内 '+within)+' ＋ '+ink('天气之间 '+between,'#79ead4'));
 },k=>{days[k]=!days[k]});
}
games.register('4-93','拆开天气和出货量的波动',mixture);
function balance(root){
 let center=3;
 dock(root,()=>{
  const dist=list(6).map(i=>(i+2-center)**2),t=total(dist);
  return '<div class="mpHistory">'+dist.map((d,i)=>'<span class="mpCol">'+round(d)+'<i style="height:'+Math.max(1,d*2.8)+'px"></i>'+ink(i+2)+'</span>').join('')+'</div>'+
   say('相对 '+center+' 号，六个泊位的平均平方距离是 '+round(t/6,3)+'。')+
   row(action('pair','看左右配对'));
 },(k,v)=>{if(k==='pair')center=4.5;else center=v},()=>slide('x','中心位置',center,2,7,.5));
}
games.register('4-77','把泊位号码左右配平',balance);
})();
