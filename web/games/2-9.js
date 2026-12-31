(()=>{
'use strict';

function standings(n,races){
 const faster=Array.from({length:n},()=>new Set());
 for(const order of races)for(let i=1;i<order.length;i++)faster[order[i]].add(order[i-1]);
 for(let k=0;k<n;k++)for(const set of faster)if(set.has(k))for(const b of faster[k])set.add(b);
 const candidates=faster.map((_,i)=>i).filter(i=>faster[i].size<3);
 const podium=candidates.slice().sort((i,j)=>faster[i].size-faster[j].size);
 return {faster,candidates,winners:podium.length===3&&podium.every((b,i)=>faster[b].size===i)?podium:null};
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
window.CatGames.register("2-9","帆船赛",boats);
window.CatGames.register("2-40","帆船赛",boats);

})();
