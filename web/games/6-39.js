(()=>{
'use strict';
const {f,tile,msg,range,pick,bench}=window.CatGames.parts["more-fin"];
function rights(root,q,kit){
 bench(root,kit,'利率为零，第 2 天开盘前除息',[range('每股分红',20,0,40,5,' 币'),
  pick('期权类型',0,'看涨','看跌'),pick('期限',0,'第 1 天到期','第 2 天到期'),
  pick('行权日',0,'第 1 天行权','第 2 天行权')
 ],(div,put,late,day)=>{
  const pay=x=>Math.max(0,put?100-x:x-100);
  const us=day<=late?pay(day?110-div:110):'已到期';
  const eu=day===late?us:late?'还未到期':'已到期';
  return tile(['第 1 天股价','110'],['第 2 天股价',110-div])+
   tile(['欧式可收',eu],['美式可收',us])+
   msg('行权价 100。'+(day>late?'第 1 天已到期，第 2 天不能再行权。':day<late?'美式可以今天行权，欧式必须等到明天。':'到期当天两种期权都能行权。'));
 });
}
window.CatGames.register("6-39","除息前后选行权日",rights);

})();
