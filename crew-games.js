(()=>{
'use strict';
function optimal(n,coins){
 if(n===1)return [coins];
 const next=optimal(n-1,coins);
 const offer=Array(n).fill(0);
 const voters=next.map((value,j)=>({value,j})).sort((a,b)=>a.value-b.value);
 offer[0]=coins;
 for(const {value,j} of voters.slice(0,Math.ceil(n/2)-1)){
  offer[0]-=value+1;offer[j+1]=value+1;
 }
 return offer;
}
function votes(shares){
 const next=shares.length===1?[]:optimal(shares.length-1,shares.reduce((a,b)=>a+b,0));
 const yes=shares.map((value,i)=>!i||value>next[i-1]);
 return {next,yes,n:yes.filter(Boolean).length};
}
const dark=n=>({visits:Array(n).fill(0),signals:Array(n).fill(0),count:0,on:false});
function visit(s,i,rule){
 const {visits,signals}=s;
 const can=[!signals[i],true,visits[i]===0,visits[i]===1][rule];
 const turnOn=i!==0&&!s.on&&can,turnOff=i===0&&s.on;
 return {visits:visits.map((n,j)=>n+(i===j)),signals:signals.map((n,j)=>n+(i===j&&turnOn)),
 count:s.count+turnOff,on:turnOn||s.on&&!turnOff,who:i,turnOn,turnOff};
}
// Each race reveals an ordering, never a time. Only transitive implications from
// past races can rule a boat in or out of the top three.
function standings(n,races){
 const faster=Array.from({length:n},()=>new Set());
 for(const order of races)for(let i=1;i<order.length;i++)faster[order[i]].add(order[i-1]);
 for(let k=0;k<n;k++)for(const set of faster)if(set.has(k))for(const b of faster[k])set.add(b);
 const candidates=faster.map((_,i)=>i).filter(i=>faster[i].size<3);
 const podium=candidates.slice().sort((i,j)=>faster[i].size-faster[j].size);
 return {faster,candidates,winners:podium.length===3&&podium.every((b,i)=>faster[b].size===i)?podium:null};
}
if(typeof module!=='undefined'&&module.exports){module.exports={optimal,votes,dark,visit,standings};return}
const game=window.CatGames;
function coins(root,q,kit){
 const n=q.key==='2-55'?11:5,total=q.key==='2-55'?60:q.key==='2-38'?40:30;
 const seats=n===11?Array.from({length:n},(_,i)=>(i+1)+'号'):'甲乙丙丁戊';
 let skip=0,shares,selected=1,polled=false;
 const get=s=>root.querySelector(s);
 root.classList.add('crewGame');
 root.innerHTML=`<div class="crewHead"></div><div class="crewMates"></div>
 <div class="crewPay">
 <button aria-label="少给一枚" data-less>−</button><input type="range" min="0" step="1"><button aria-label="多给一枚" data-more>＋</button>
 </div><div class="gameStatus" role="status"></div>
 <div class="gameActions"><button class="gameQuiet" data-crew-reset>重来</button><button class="gameGo" data-vote>投票</button><button data-next-captain>换船长</button></div>`;
 const box=get('.crewMates'),slider=get('input');
 function start(){
  shares=Array(n-skip).fill(0);shares[0]=total;polled=false;selected=shares.length>1?1:0;
  box.style.setProperty('--cols',n-skip>5?6:Math.max(3,n-skip));
  box.innerHTML=shares.map((_,i)=>'<button data-crew-mate="'+i+'">'+kit.cat(skip+i)+'<span>'+seats[skip+i]+'</span><strong></strong><b></b></button>').join('');
  for(const btn of box.children)btn.onclick=()=>{
   const i=Number(btn.dataset.crewMate);if(!i)return;
   selected=i;
   if(!polled&&shares[0])pay(shares[i]+1);
   else show();
  };
  show();
 }
 function show(){
  const captain=seats[skip],need=Math.ceil(shares.length/2),r=votes(shares),pass=r.n>=need;
  get('.crewHead').textContent=captain+'当船长，拿 '+shares[0]+' 枚　'+(polled?r.n+' 票，'+(pass?'通过':'未通过'):'需 '+need+' 票');
  shares.forEach((value,i)=>{
   const btn=box.children[i],result=polled?(r.yes[i]?'赞成':'反对'):'';
   btn.disabled=!i;
   btn.setAttribute('aria-pressed',i===selected&&i!==0?'true':'false');
   btn.setAttribute('aria-label',seats[skip+i]+'，'+value+' 枚。'+(result||(!i?'船长':shares[0]?'给一枚':'调整分配')));
   btn.querySelector('strong').textContent=value;
   btn.querySelector('b').textContent=result;
   btn.dataset.ballot=polled?(r.yes[i]?'yes':'no'):'';
  });
  get('.crewPay').hidden=shares.length===1||polled;
  get('[data-next-captain]').hidden=!polled||pass;
  get('[data-next-captain]').textContent=seats[skip+1]+'接手';
  get('[data-vote]').textContent=polled?'改分配':'投票';
  const name=seats[skip+selected],value=shares[selected];
  slider.max=shares[0]+value;slider.value=value;slider.setAttribute('aria-label','给'+name+'的金币数');
  get('[data-less]').disabled=value===0;get('[data-more]').disabled=!shares[0];
  const gain=selected?value-r.next[selected-1]:0;
  const message=!polled?(shares[0]===total?'点一只猫，给它 1 枚。':'给'+name+' '+value+' 枚。'):
   gain>0?name+'这轮比下轮多拿 '+gain+' 枚，赞成。':gain<0?name+'下轮比这轮多拿 '+(-gain)+' 枚，反对。':name+'两轮拿得一样多，所以反对。';
  get('.gameStatus').textContent=shares.length===1?captain+'独得全部金币。':message;
 }
 function pay(value){
  const delta=value-shares[selected];
  if(!selected||polled||value<0||shares[0]<delta)return;
  shares[0]-=delta;shares[selected]=value;show();
 }
 get('[data-less]').onclick=()=>pay(shares[selected]-1);
 get('[data-more]').onclick=()=>pay(shares[selected]+1);
 slider.oninput=()=>pay(+slider.value);
 get('[data-vote]').onclick=()=>{polled=!polled;show()};
 get('[data-next-captain]').onclick=()=>{if(polled&&shares.length>1&&votes(shares).n<Math.ceil(shares.length/2)){skip++;start()}};
 get('[data-crew-reset]').onclick=()=>{skip=0;start()};
 start();
}
function tower(root,q,kit){
 const trial=q.key==='2-60',n=trial?10:8;
 const get=s=>root.querySelector(s),history=[];
 root.classList.add('crewGame','towerGame');
 root.innerHTML=`${trial?'<select aria-label="其他猫的开灯规则"><option>首次见灯灭就开</option><option>每次见灯灭都开</option><option>只在第一次进塔时尝试开灯</option><option>只在第二次进塔时尝试开灯</option></select>':''}
 <div class="towerScene">
 <svg viewBox="0 0 100 104" aria-hidden="true"><path fill="#172440" d="M1 99L16 88L39 85H76L99 95V104H1Z"/>
 <path fill="#ffebc1" d="M37 37H63L74 93H26Z"/>
 <path fill="#e1644b" d="M34 51L68 61L71 74L31 62ZM28 79L73 90V93H26Z"/>
 <path fill="#172342" d="M24 36H76V43H24ZM28 14L50 1L72 14V19H28ZM45 92V79Q50 73 55 79V92Z"/>
 <path stroke="#293959" stroke-width="4" fill="none" d="M34 18V36H66V18"/>
 <path class="towerLight" d="M36 19H64V34H36Z"/>
 <path class="towerBeam" d="M64 20L99 5V49L64 33ZM36 20L1 6V49L36 33Z"/></svg>
 <div><strong></strong><span></span></div></div>
 <div class="crewMates" style="--cols:${n/2}">${Array.from({length:n},(_,i)=>'<button data-visit="'+i+'">'+kit.cat(i)+'<span>'+(i?i+' 号':'阿橘')+'</span></button>').join('')}</div>
 <div class="gameStatus" role="status"></div>
 <div class="gameActions"><button data-backtrack class="gameQuiet">撤销</button><button data-roll class="gameGo">随机进塔</button><button class="gameQuiet" data-restart>重来</button></div>`;
 const rule=get('select'),curr=()=>history.at(-1),name=i=>i?i+' 号':'阿橘';
 function show(){
  const s=curr(),i=s.who,arrived=s.visits.filter(Boolean).length,end=s.count>=n-1;
  get('.towerScene').dataset.on=s.on?'on':'off';
  get('.towerScene strong').textContent=(s.on?'灯亮':'灯灭')+'　阿橘记了 '+s.count+' 次';
  get('.towerScene span').textContent='来过 '+arrived+' / '+n+' 只';
  for(const btn of get('.crewMates').children){
   const j=+btn.dataset.visit;
   btn.disabled=end;btn.dataset.seen=String(s.visits[j]>0);
   btn.setAttribute('aria-pressed',String(i===j));btn.setAttribute('aria-label',name(j)+'，来过 '+s.visits[j]+' 次，开灯 '+s.signals[j]+' 次');
  }
  let result=i==null?'点一只猫进塔。':name(i)+(s.turnOff?'关灯，记一次。':s.turnOn?'开灯。':'没动开关。');
  if(end)result=arrived===n?'报齐了，所有猫都来过。':'误报！还有 '+(n-arrived)+' 只没来过。';
  else if(trial&&rule.selectedIndex>=2){
   const missed=s.visits.findIndex((v,j)=>j&&v>=rule.selectedIndex-1&&!s.signals[j]);
   if(missed>0)result=(missed===i?'':result)+name(missed)+'错过了唯一的开灯机会。';
  }
  get('.gameStatus').textContent=result;
  get('[data-roll]').disabled=end;
  get('[data-roll]').hidden=end;
  get('[data-backtrack]').disabled=history.length===1;
  get('[data-restart]').disabled=history.length===1;
 }
 function enter(i){
  if(curr().count===n-1)return;
  history.push(visit(curr(),i,rule?.selectedIndex||0));show();
 }
 function reset(){history.length=0;history.push(dark(n));show()}
 if(rule)rule.onchange=reset;
 for(const btn of get('.crewMates').children)btn.onclick=()=>enter(+btn.dataset.visit);
 get('[data-roll]').onclick=()=>enter(Math.floor(Math.random()*n));
 get('[data-backtrack]').onclick=()=>{if(history.length>1){history.pop();show()}};
 get('[data-restart]').onclick=reset;reset();
}
function boats(root,q,kit){
 const puzzle=q.key==='2-9',size=puzzle?4:5,n=size*size;
 const get=s=>root.querySelector(s),history=[],picked=new Set();
 const name=i=>puzzle?'ABCD'[Math.floor(i/4)]+(i%4+1):String(i+1);
 const line=ids=>ids.map(name).join(' › ');
 const given=[[0,1,2,3],[4,5,6,7],[8,9,10,11],[12,13,14,15],[0,4,8,12]];
 let order=[],inspected=null,mark=false;
 root.classList.add('crewGame','regatta');
 root.innerHTML=`<div class="crewHead"></div>
 <div class="raceFleet" style="--cols:${size}">${Array.from({length:n},(_,i)=>'<button data-boat="'+i+'"><svg viewBox="0 0 26 24" aria-hidden="true"><path fill="#ffd884" d="M12 1V15H1ZM14 5V15H24Z"/><path fill="currentColor" d="M0 17H26L21 23H6Z"/></svg><span>'+name(i)+'</span></button>').join('')}</div>
 <div class="gameStatus" role="status"></div>
 <div class="gameActions"><button class="gameQuiet" data-race-undo>撤销</button>
 <button class="gameGo" data-race>${puzzle?'核对名单':'比赛'}</button>
 <button class="gameQuiet" data-refresh>${puzzle?'重来':'换一批'}</button></div>
 <details hidden><summary>比赛记录</summary><ol></ol></details>`;
 const buttons=Array.from(get('.raceFleet').children);
 function reset(){
  order=Array.from({length:n},(_,i)=>i);
  for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  picked.clear();history.length=0;inspected=null;mark=false;show();
 }
 function show(){
  const {faster,candidates,winners}=standings(n,puzzle?given:history);
  const leader=puzzle?0:null;
  get('.crewHead').textContent=puzzle?'选出 A1 以外可能进前三的船':('已赛 '+history.length+' 场　'+(winners?'前三名已确定':'还有 '+candidates.length+' 艘可能进前三'));
  buttons.forEach((btn,i)=>{
   const chosen=picked.has(i);
   btn.setAttribute('aria-pressed',String(chosen));
   btn.dataset.eliminated=String(!puzzle&&!candidates.includes(i));
   btn.dataset.rank=String(winners?winners.indexOf(i)+1:0);
   btn.dataset.faster=String(puzzle&&inspected!==null&&faster[inspected].has(i));
   btn.dataset.incorrect=String(puzzle&&mark&&i!==leader&&chosen!==candidates.includes(i));
   btn.disabled=i===leader||!puzzle&&(!!winners||(!chosen&&picked.size>=5));
   const hint=puzzle?(i===0?'总冠军':btn.dataset.faster==='true'?'确定更快':''):faster[i].size+' 艘比它快';
   btn.setAttribute('aria-label',name(i)+' 号船，'+hint);
  });
  const go=get('[data-race]'),undo=get('[data-race-undo]'),status=get('.gameStatus');
  if(puzzle){
   undo.disabled=!history.length;
   go.disabled=!picked.size;
   const errors=buttons.filter(btn=>btn.dataset.incorrect==='true').length;
   status.textContent=mark?(errors?'还有 '+errors+' 艘要再想想。':'全找到了！共有 '+picked.size+' 艘。'):inspected===null?'已选 '+picked.size+' 艘':'有 '+faster[inspected].size+' 艘一定比 '+name(inspected)+' 快。已选 '+picked.size+' 艘。';
  }else{
   undo.disabled=!history.length&&!picked.size;
   go.hidden=!!winners;
   go.disabled=picked.size<2;
   go.textContent=picked.size?'比赛（'+picked.size+'/5）':'比赛';
   status.textContent=winners?'前三名：'+line(winners):picked.size?'参赛船号　'+[...picked].map(name).join('、'):history.length?'第 '+history.length+' 场　'+line(history.at(-1)):'选 2 到 5 艘船参赛。';
   get('details').hidden=!history.length;
   if(get('details').open)log();
  }
 }
 function log(){get('ol').innerHTML=history.map(ids=>'<li>'+line(ids)+'</li>').join('')}
 if(!puzzle)get('details').ontoggle=()=>{if(get('details').open)log()};
 function toggle(i){if(picked.has(i))picked.delete(i);else picked.add(i)}
 buttons.forEach((btn,i)=>btn.onclick=()=>{
  if(btn.disabled)return;
  if(puzzle){history.push(i);inspected=i;mark=false}
  toggle(i);show();
 });
 get('[data-race]').onclick=()=>{
  if(puzzle){mark=true;inspected=null;show();return}
  if(picked.size<2)return;
  const result=[...picked].sort((a,b)=>order[a]-order[b]);
  history.push(result);picked.clear();show();
  if(kit.motion())result.forEach((i,j)=>buttons[i].animate?.([{background:'#f1a74e',transform:'translateY(-3px)'},{transform:'none'}],{duration:450,delay:j*95}));
 };
 get('[data-race-undo]').onclick=()=>{
  if(puzzle){if(history.length)toggle(history.pop());inspected=history.at(-1)??null;mark=false}
  else if(picked.size)picked.clear();else history.pop();
  show();
 };
 get('[data-refresh]').onclick=reset;
 reset();
}
for(const id of ['2-1','2-38','2-55'])game.register(id,'分金币投票',coins);
for(const id of ['2-20','2-60'])game.register(id,'轮流进灯塔',tower);
for(const id of ['2-9','2-40'])game.register(id,'帆船赛',boats);
})();
