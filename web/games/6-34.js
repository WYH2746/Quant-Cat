(()=>{
'use strict';
const {f,tile,msg,range,pick,bench}=window.CatGames.parts["more-fin"];
function settle(root,q,kit){
 bench(root,kit,'到期价 60 或 140，机会各半',[range('低价时贴现因子',.8,.75,1,.01),pick('利率',1,'利率相同','高价时固定为 0.90')],(a,mode)=>{
  const b=mode ? .9 : a;
  return tile(['期货报价','100'],['远期报价',f((60*a+140*b)/(a+b))])+
   msg('远期把两种终价按 '+f(a)+' 和 '+f(b)+' 加权。'+(a===b?'权重一样大。':'权重更大的一边更影响报价。'));
 });
}
window.CatGames.register("6-34","比较不同的结算权重",settle);

})();
