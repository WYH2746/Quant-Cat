(()=>{
'use strict';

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
window.CatGames.register("2-20","轮流进灯塔",tower);
window.CatGames.register("2-60","轮流进灯塔",tower);

})();
