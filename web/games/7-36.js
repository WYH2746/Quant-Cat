(()=>{
'use strict';
const {fmt,arr,mint,gold,pink,bars,lab}=window.CatGames.parts["more-dock"];
function recursion(root,q,kit){
 const four=q.n===59;
 let type=four?'four':'linear';
 const buttons=four?[['down','展开一层'],['up','合上一层']]:[['one','每次 1 步'],['linear','每次 n 步'],['square','每次 n² 步']];
 let open=1;
 lab(root,kit,[['k','规模 2 的指数',1,7,4]],buttons,({k},act)=>{
  if(!four&&act)type=act;
  if(four)open=Math.max(0,Math.min(k,open+(act==='down'?1:act==='up'?-1:0)));
  const list=arr((four?open:k)+1,i=>{
   const size=2**(k-i),num=(four?4:2)**i;
   const cost=i===k?1:four?size*size*(k-i):type==='one'?1:type==='linear'?size:size*size;
   return [num+'×'+size,num*cost,i===k?gold:mint];
  });
  const total=list.reduce((z,r)=>z+r[1],0);
  return ['<div class="dnHeads">任务数 × 规模<span>本层步数</span></div>'+bars(list),
   'n = '+2**k+'，'+(four&&open<k?'已展开部分共 ':'全树共 ')+total+' 步。'+(four&&open<k?'还有 '+(k-open)+' 层。':'金色是最小任务。'),four?null:type,[open===k?'down':'',open===0?'up':'']];
 });
}
window.CatGames.register("7-36","换一种合并成本",recursion);
window.CatGames.register("7-59","展开四叉任务树",recursion);

})();
