(()=>{
'use strict';
const {f,sign,phi,norm,prices,tile,msg,range,bench}=window.CatGames.parts["more-fin"];
function calendar(root,q,kit){
 bench(root,kit,'行权价 100，利率 5%，初始期限一年',[range('股价',100,50,150,5,' 币'),range('过了',1,1,90,1,' 天')],(S,d)=>{
  const start=prices(S,100,1,.2,.05),end=prices(S,100,1-d/365,.2,.05);
  return tile(['看涨变动',sign(end.c-start.c,5)],['看跌变动',sign(end.put-start.put,5)])+
   msg('这段时间里，行权款的现值增加了 '+f(end.B-start.B,4)+' 币。');
 });
}
window.CatGames.register("6-17","固定股价，让时间流逝",calendar);

})();
