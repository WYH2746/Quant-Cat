(()=>{
'use strict';
const {list,roll,round,pct,action,row,say,grid,off,undo,ink,dock}=window.CatGames.parts["more-prob"];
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
window.CatGames.register("4-13","试排不同颜色的票",tickets);
window.CatGames.register("4-57","给全桌出票",tickets);

})();
