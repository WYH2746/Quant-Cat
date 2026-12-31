(()=>{
'use strict';
const {range,shuffle,btn,go,quiet,row,grid,status,undo,again,disabled,add}=window.CatGames.parts["prob-play"];
add(['4-12'],'鱼箱送到哪家店',()=>{
 let order=[];
 const found=new Set();
 return {
  view(){
   const delivered=order.length;
   const good=order.filter((box,i)=>box===i).length;
   return grid(4,range(4).map(i=>'<div class="ppShop '+(order[i]===i?'ppOff':order[i]!=null?'ppOK':'')+'">'+(i+1)+' 号店<b>'+(order[i]==null?'—':(order[i]+1)+' 号箱')+'</b></div>'))+
    status(delivered===4?(good?'送对了 '+good+' 箱。':'全部送错！已找到 '+found.size+' 种不同送法。'):'选一箱送给 '+(delivered+1)+' 号店。')+
    (delivered===4?'':grid(4,range(4).map(i=>btn(i,(i+1)+' 号箱',disabled(order.includes(i))))))+
    row(undo(delivered),delivered===4?'':go('random','随机送完'),again());
  },
  act(a){
   if(a==='undo')order.pop();
   else if(a==='reset')order=[];
   else if(a==='random')order.push(...shuffle(range(4).filter(i=>!order.includes(i))));
   else order.push(+a);
   if(order.length===4&&order.every((v,i)=>v!==i))found.add(order.join(''));
  }
 };
});
// The first tournament fixes the two halves before anyone competes.
// In the redraw tournament the next round can pair any two survivors.
})();
