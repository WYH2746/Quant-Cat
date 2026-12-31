(()=>{
'use strict';
const {fmt,mint,gold,pink,sketch,line,dot,caption,lab}=window.CatGames.parts["more-dock"];
function magnifier(root,q,kit){
 const mul=q.n===31?t=>t:Math.sqrt;
 lab(root,kit,[['t','现在时刻',1,5,1],['b','当前潮位',-3,3,1,.5]],[['zero','潮位归零']],(s,a)=>{
  if(a==='zero')s.b=0;
  const now=s.b*mul(s.t),future=s.b*mul(s.t+1);
  const px=v=>150+124*v/Math.max(3,Math.abs(future));
  return [sketch(line(150,9,150,86)+line(150,22,px(now),22,gold,7)+dot(px(now),22,gold,5)+
   line(150,65,px(future),65,mint,7)+dot(px(future),65,mint,5)+caption(150,44,'当前读数 '+fmt(now),gold)+caption(150,87,'时刻 '+(s.t+1)+' 的预测值 '+fmt(future),mint)),
   '根据当前潮位预测，下一刻的潮位均值仍为 '+fmt(s.b)+'，但仪器的放大倍数从 '+fmt(mul(s.t))+' 变成了 '+fmt(mul(s.t+1))+'。'];
 });
}
window.CatGames.register("5-31","调节时间放大镜",magnifier);
window.CatGames.register("5-55","调节平方根刻度",magnifier);

})();
