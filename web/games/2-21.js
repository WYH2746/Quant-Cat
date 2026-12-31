(()=>{
'use strict';
const {range,total,button,pressed,off,actions,note,board}=window.CatGames.parts["shell-games"];
function piles(root){
 const locked=[2,5,12];
 board(root,()=>({sets:[locked,[],[],[]],active:0}),s=>{
  const slots=s.sets.map((set,i)=>{
   const cards=range(4).map(k=>{
    const x=set[k],fixed=locked.includes(x);
    if(!x)return button('place'+i+'-'+k,'＋','sgSlot sgSpace','aria-label="选第 '+(i+1)+' 堆"');
    return button('back'+x,x,'sgSlot '+(fixed?'sgFixed':''),'aria-label="'+(fixed?'固定':'退回')+x+' 点" '+off(fixed));
   }).join('');
   return '<div class="sgHand '+(i===s.active?'sgActive':'')+'">'+cards+button('pile'+i,(i===0?'阿橘 ':'')+'＝'+total(set),'sgSum',pressed(i===s.active)+' aria-label="第 '+(i+1)+' 堆共 '+total(set)+' 点" '+off(set.length===4))+'</div>';
  }).join('');
  const deck=range(16).map(i=>i+1).filter(x=>!s.sets.some(a=>a.includes(x)));
  const msg=deck.length?'从下方选牌，点已放的牌可退回。':new Set(s.sets.map(total)).size===1?'四堆都是 '+total(s.sets[0])+' 点。':'四堆还不相等，试试换牌。';
  return '<div class="sgHands">'+slots+'</div>'+note(msg)+'<div class="sgDeck">'+deck.map(x=>button('put'+x,x,'sgSlot')).join('')+'</div>';
 },(s,id)=>{
  if(id.startsWith('place')||id.startsWith('pile'))return {...s,active:Number(id.match(/\d/)[0])};
  if(id.startsWith('back')){
   const x=+id.slice(4),i=s.sets.findIndex(a=>a.includes(x));
   return {sets:s.sets.map(a=>a.filter(v=>v!==x)),active:i};
  }
  const x=+id.slice(3),sets=s.sets.map(a=>a.slice());
  if(sets[s.active].length>=4)return;
  sets[s.active].push(x);
  return {sets,active:sets[s.active].length<4?s.active:Math.max(0,sets.findIndex(a=>a.length<4))};
 });
}
window.CatGames.register("2-21","分潮汐牌",piles);

})();
