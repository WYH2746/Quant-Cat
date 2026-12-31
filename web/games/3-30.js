(()=>{
'use strict';
const {amber,blue,mint,pink,dec,rect,label,chart,result,bench,pairMatrix}=window.CatGames.parts["more-math"];
function cholesky(root,q,kit){
 bench(root,kit,[['首行 (c, 0) 的 c',1,1,4],['次行 (a, b) 的 a',0,-3,3],['正对角元 b',1,1,4]],(c,a,b)=>{
  const v=[c*c,c*a,c*a,a*a+b*b],target=[4,2,2,10];
  const ok=v.every((x,i)=>x===target[i]);
  return result(pairMatrix([c,0,a,b],'L',v,'LLᵀ',target),
   ok?'四个内积全部吻合。':c!==2?'首行的长度平方是 '+c*c+'，目标是 4。':c*a!==2?'两行的内积是 '+c*a+'，目标是 2。':'次行的长度平方是 '+(a*a+b*b)+'，目标是 10。',ok);
 });
}
window.CatGames.register("3-30","拼出两行噪声系数",cholesky);

})();
