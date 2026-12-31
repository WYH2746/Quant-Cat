(()=>{
'use strict';
const {f,tile,msg,range,pick,bench}=window.CatGames.parts["more-fin"];
function allocate(root,q,kit){
 bench(root,kit,'调三支船队的仓位，让收益率达到 9%',[range('甲船 4%',0,-50,100,5,'%'),range('乙船 8%',50,-50,100,5,'%'),pick('相关性',0,'三船独立','甲乙相关系数 0.8')],(a,b,k)=>{
  const c=100-a-b,ret=(4*a+8*b+12*c)/100;
  // Volatilities in percentage points. The two cases change only covariance.
  const risk=Math.sqrt((.10*a)**2+(.15*b)**2+(.2*c)**2+2*.8*k*.10*a*.15*b);
  return tile(['丙船 12%',c+'%'],['预期收益率',f(ret)+'%'],['组合波动率',f(risk)+'%'])+
   msg((ret===9?'收益达标，试试能否降低波动。':'丙船补足总仓位，负数表示做空。')+'三船波动率依次为 10%、15%、20%。');
 });
}
window.CatGames.register("6-85","自由分配三船仓位",allocate);

})();
