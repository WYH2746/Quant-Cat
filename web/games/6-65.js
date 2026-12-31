(()=>{
'use strict';
const {f,phi,norm,prices,tile,msg,range,bench,plot}=window.CatGames.parts["more-fin"];
function digital(root,q,kit){
 bench(root,kit,'行权价 100，年利率 3%，年化波动率 20%',[range('剩余天数',90,1,365,1,' 天'),range('股价离 100 有多远',5,.1,5,.1,' 币')],(days,h)=>{
  const t=days/365;
  const price=s=>Math.exp(-.03*t)*prices(s,100,t).p;
  const a=price(100-h),b=price(100+h);
  return plot(90,110,100,price,' 币',1,null,h)+tile(['股价 '+f(100-h),f(a,5)],['股价 '+f(100+h),f(b,5)])+
   msg('红点间的斜率为 '+f((b-a)/(2*h),5)+'。把红点拖近，估算卖空股数。');
 });
}
window.CatGames.register("6-65","用两侧报价估算斜率",digital);

})();
