(()=>{
'use strict';
const {amber,blue,mint,pink,dec,rect,label,chart,result,bench,pairMatrix}=window.CatGames.parts["more-math"];
function rotateNoise(root,q,kit){
 bench(root,kit,[['R 的右上角',1,-3,3],['乘法',0,['乘 R','乘 Rᵀ']]],(u,p)=>{
  const m=1+u*u,target=[1,u,u,m],actual=p?target:[m,u,u,1];
  return result('<div class="mmFormula">R 的两行是 (1, '+dec(u)+') 和 (0, 1)</div>'+pairMatrix(target,'目标 RᵀR',actual,'得到的协方差',target,'对比'),
   !u?'此时 R 是单位矩阵，两种做法都行。':p?'第一行的长度平方为 1，目标吻合。':'第一行的长度平方变成 '+m+'，目标却是 1。',!!u&&!!p);
 });
}
window.CatGames.register("3-57","调上三角矩阵，比较乘法顺序",rotateNoise);

})();
