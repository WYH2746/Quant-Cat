(()=>{
'use strict';
const range=n=>Array.from({length:n},(_,i)=>i);
const total=a=>a.reduce((n,x)=>n+x,0);
function shuffle(a){
 for(let i=a.length-1;i>0;--i){
  const j=Math.floor(Math.random()*(i+1));
  [a[i],a[j]]=[a[j],a[i]];
 }
 return a;
}
const svg=(paths,cls='')=>'<svg viewBox="0 0 40 40" aria-hidden="true" class="sgArt '+cls+'">'+paths+'</svg>';
const coin=svg('<ellipse cx="20" cy="22" rx="17" ry="16" fill="#c5702f" stroke="#462e30" stroke-width="2"/><circle cx="20" cy="18" r="16" fill="#ffb439" stroke="#ffe59d" stroke-width="3"/><circle cx="20" cy="18" r="11" fill="#ef9032"/><path d="M20 8l3 7 7 2-6 5 1 6-5-3-6 3 1-7-5-4 7-2Z" fill="#fff1a0"/>');
const button=(id,body,cls='',attrs='')=>'<button type="button" data-sg="'+id+'" class="'+cls+'" '+attrs+'>'+body+'</button>';
const pressed=b=>'aria-pressed="'+!!b+'"';
const off=b=>b?'disabled':'';
const actions=buttons=>'<div class="gameActions">'+buttons+'</div>';
const note=msg=>'<div class="gameStatus sgNote">'+msg+'</div>';
// Each move returns a new position. Undo includes partial selections and preserves the deal.
function board(root,make,view,act,extra=''){
 const game=document.createElement('div');
 game.className='sgPlay';
 root.append(game);
 const undo=[];
 let state=make();
 function paint(focus){
  game.innerHTML=view(state)+actions(extra+button('undo','撤销','gameQuiet',off(!undo.length))+button('reset','重来','gameQuiet'));
  const target=focus&&game.querySelector('[data-sg="'+focus+'"]:not(:disabled)');
  const group=focus&&focus.match(/^(take|ticket|put|cut|v|h)/)?.[1];
  const peer=group&&game.querySelector('[data-sg^="'+group+'"]:enabled');
  if(focus)(target||peer||game.querySelector('[data-sg^="tag"]:enabled,[data-sg="retry"],[data-sg="open"]:enabled,[data-sg="before"],[data-sg="sail"]:enabled')||game.querySelector('[data-sg="undo"]:enabled')||game.querySelector('[data-sg="reset"]')).focus({preventScroll:true});
 }
 game.addEventListener('click',e=>{
  const b=e.target.closest('button[data-sg]');
  if(!b||b.disabled)return;
  const id=b.dataset.sg;
  if(id==='undo'){if(undo.length)state=undo.pop()}
  else if(id==='reset'){state=make();undo.length=0}
  else{
   const next=act(state,id);
   if(!next||next===state)return;
   if(undo.length===256)undo.shift();
   undo.push(state);state=next;
  }
  paint(e.detail===0?id:null);
 });
 paint(null);
}
window.CatGames.parts["shell-games"]={range,total,shuffle,svg,coin,button,pressed,off,actions,note,board};
})();
