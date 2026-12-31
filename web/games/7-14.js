(()=>{
'use strict';
const {fmt,mint,gold,pink,bars,lab}=window.CatGames.parts["more-dock"];
function fib(root,q,kit){
 if(q.n===14){
  const calls=[1,1];for(let i=2;i<23;i++)calls.push(calls[i-1]+calls[i-2]+1);
  lab(root,kit,[['n','当前下标 n',2,21,3]],[['next','向后一项']],(s,a)=>{
   if(a==='next'&&s.n<21)s.n++;
   const n=s.n,ratio=calls[n+1]/calls[n];
   return [bars([['n−1',calls[n-1],gold],['n',calls[n],mint],['n+1',calls[n+1],pink]]),
    '每次递归都记一次调用。下一项的调用数是这一项的 '+fmt(ratio,4)+' 倍。',null,s.n===21?['next']:[]];
  });return;
 }
 let history=[1];
 const values=[0,1];for(let i=2;i<35;i++)values.push(values[i-1]+values[i-2]);
 lab(root,kit,[['goal','目标下标',3,32,13]],[['double','矩阵平方'],['plus','再乘 M'],['back','撤销'],['start','重来']],(s,a)=>{
  if(a==='goal'||a==='start')history=[1];
  const last=history.at(-1);
  if(a==='back')history.pop();
  if(a==='double')history.push(last*2);
  if(a==='plus')history.push(last+1);
  const k=history.at(-1);
  return ['<div class="dnMath">M 的 '+k+' 次方<div class="dnMatrix">'+[k+1,k,k,k-1].map(i=>'<b>'+values[i]+'</b>').join('')+'</div></div>',
   '下标 '+history.join(' → ')+'。'+(k===s.goal?'到达目标！右上角就是这一项。':'试试让下标翻倍。'),null,[last&&k*2>32?'double':'',k===32?'plus':'',k===1?'back':'']];
 });
}
window.CatGames.register("7-14","计算递归调用数",fib);
window.CatGames.register("7-47","少乘几次到目标",fib);

})();
