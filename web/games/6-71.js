(()=>{
'use strict';
const {f,sign,tile,msg,range,bench}=window.CatGames.parts["more-fin"];
function carry(root,q,kit){
 bench(root,kit,'借 100 买货，一年后交割',[range('仓储费率',2,0,8,1,'%'),range('持货收益率',0,0,12,1,'%'),range('远期报价',102,90,115,1,' 币')],(u,y,F)=>{
  const cost=100*Math.exp((4+u-y)/100);
  return tile(['持货成本',f(cost,3)],['到期净收入',sign(F-cost,3)])+
   msg('融资利率为 4%。仓储要付钱，持货收益能抵掉一部分费用。');
 });
}
window.CatGames.register("6-71","存货到期交割",carry);

})();
