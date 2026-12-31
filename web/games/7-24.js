(()=>{
'use strict';
const {fmt,arr,mint,gold,pink,sketch,line,dot,caption,roll,lab}=window.CatGames.parts["more-dock"];
function averages(root,q,kit){
 const large=q.n===24,base=large?4096:25;
 let samples=[];
 lab(root,kit,[['m','批数',1,16,1]],[['reroll','重新模拟']],(s,a)=>{
  if(!a||a==='reroll')samples=arr(61,roll);
  const n=base*s.m,se=(large ? .6 : 1)/Math.sqrt(s.m),x=z=>150+z*40*se;
  const scene=line(150,6,150,80)+samples.map((z,i)=>dot(Math.min(294,Math.max(6,x(z))),13+9*(i%7),mint,2.9)).join('')+line(x(-1),84,x(1),84,gold,5);
  return [sketch(scene+caption(150,108,n+' 条　标准误 '+fmt(se,4),gold),117),
   (large?'每批 4096 条。':'每批 25 条，均值的方差为 '+fmt(se*se,4)+'。')+'每点模拟一次均值误差，按正态分布示意。'];
 });
}
window.CatGames.register("7-24","给模拟加机器",averages);
window.CatGames.register("7-53","合并模拟批次",averages);

})();
