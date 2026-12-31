(()=>{
'use strict';
const {f,phi,norm,prices,tile,msg,range,bench}=window.CatGames.parts["more-fin"];
function volMix(root,q,kit){
 const mean=q.n===21?20:25;
 const knobs=[range('偏离幅度',5,0,mean-1,1,' 个百分点')];
 if(q.n===62)knobs.push(range('行权价',100,60,140,5,' 币'));
 bench(root,kit,'现价 100，利率为零，剩一年',knobs,(gap,K=100)=>{
  const price=v=>prices(100,K,1,v/100,0).c;
  const lo=mean-gap,hi=mean+gap,avg=(price(lo)+price(hi))/2,val=price(mean);
  return tile(['波动率 '+lo+'%',f(price(lo),4)],['波动率 '+hi+'%',f(price(hi),4)])+
   tile(['两个报价的均值',f(avg,4)],['固定在 '+mean+'%',f(val,4)])+
   msg('两种波动率各占一半。'+(Math.abs(avg-val)<.000005?'两种算法的报价相同。':'平均报价比固定报价'+(avg>val?'高出 ':'低了 ')+f(Math.abs(avg-val),5)+' 币。'));
 });
}

// The branch values move together to keep the forward fixed.
window.CatGames.register("6-21","两种波动率的平均报价",volMix);
window.CatGames.register("6-62","改变行权价，比较两种均价",volMix);

})();
