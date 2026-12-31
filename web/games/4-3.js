(()=>{
'use strict';
const {list,roll,round,action,row,say,grid,off,ink,dock}=window.CatGames.parts["more-prob"];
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
window.CatGames.register("4-3","不放回地发牌",cards);

})();
