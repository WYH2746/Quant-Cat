(()=>{
'use strict';
const span=n=>Array.from({length:n},(_,i)=>i);
const sum=a=>a.reduce((t,x)=>t+x,0);
const random=n=>Math.floor(Math.random()*n);
const change=(a,i,v)=>a.map((x,j)=>i===j?v:x);
const toggle=(a,i)=>a.includes(i)?a.filter(j=>j!==i):[...a,i];
const yes=state=>'aria-pressed="'+!!state+'"';
const lock=state=>state?'disabled':'';
const label=name=>'aria-label="'+name+'"';
const btn=(key,html,style='',attrs='')=>'<button type="button" data-lp-act="'+key+'" class="'+style+'" '+attrs+'>'+html+'</button>';
const row=(...list)=>'<div class="gameActions">'+list.join('')+'</div>';
const status=s=>'<div class="gameStatus" role="status">'+s+'</div>';
const grid=(n,cells,style='')=>'<div class="lpGrid '+style+'" style="--lpCols:'+n+'">'+cells.map(x=>String(x).startsWith('<')?x:'<span>'+x+'</span>').join('')+'</div>';
const restart=()=>btn('reset','重来','gameQuiet');
const choose=(key,values,value,name)=>'<select data-lp-select="'+key+'" '+label(name)+'>'+values.map((v,i)=>'<option value="'+i+'" '+(i===value?'selected':'')+'>'+v+'</option>').join('')+'</select>';
const nudge=(key,name,caption,down,up)=>row(btn(key+'0','−','lpStep',label('减少'+name)+' '+lock(!down)),'<strong>'+caption+'</strong>',btn(key+'1','＋','lpStep',label('增加'+name)+' '+lock(!up)));
const svg=(body,box='0 0 100 100')=>'<svg viewBox="'+box+'" aria-hidden="true">'+body+'</svg>';
const colors=['#fb9085','#76bcff','#ffdc74','#9be6a3','#d4abff'];
function board(root,make,view,act,undo=false){
 const past=[];
 let s=make();
 function draw(focus,key){
  root.innerHTML='<div class="lpPlay">'+view(s)+(undo?row(btn('back','撤销','gameQuiet',lock(!past.length)),restart()):'')+'</div>';
  if(!focus)return;
  const el=root.querySelector('[data-lp-'+(key?'select':'act')+'="'+focus+'"]:enabled')||root.querySelector('button.gameGo:enabled,button:enabled');
  el?.focus({preventScroll:true});
 }
 function move(id,focus,key=''){
  if(id==='back'){if(!past.length)return;s=past.pop()}
  else if(id==='reset'){s=make();past.length=0}
  else{
   const next=act(s,id);
   if(!next||next===s)return;
   if(undo){if(past.length>=256)past.shift();past.push(s)}
   s=next;
  }
  draw(focus,key);
 }
 root.onclick=e=>{
  const b=e.target.closest('[data-lp-act]');
  if(b&&!b.disabled)move(b.dataset.lpAct,e.detail===0?b.dataset.lpAct:'');
 };
 root.onchange=e=>{
  const key=e.target.dataset.lpSelect;
  if(key)move(key+e.target.value,key,true);
 };
 draw();
}

// Four equally likely trials. Swapping row two preserves both marginal probabilities.
const cards=span(12).map(i=>i+1);
window.CatGames.parts["logic-play"]={span,sum,random,change,toggle,yes,lock,label,btn,row,status,grid,restart,choose,nudge,svg,colors,board,cards};
})();
