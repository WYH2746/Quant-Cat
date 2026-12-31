(()=>{
'use strict';
const {f,tile,msg,range,bench}=window.CatGames.parts["more-fin"];
function inverse(root,q,kit){
 bench(root,kit,'现价 1，一年后收取股价的倒数',[range('年利率',0,0,10,1,'%'),range('年化波动率',20,10,50,5,'%')],(r,v)=>{
  const growth=Math.exp(r/100),inv=Math.exp((v/100)**2)/growth;
  return tile(['平均终价',f(growth,4)],['平均支付',f(inv,4)],['今天的价格',f(inv/growth,4)])+
   msg('提高利率会抬高平均终价，还会让未来的钱折回今天时再打折。');
 });
}
window.CatGames.register("6-51","比较倒数支付与现值",inverse);

})();
