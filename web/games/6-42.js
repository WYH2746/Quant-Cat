(()=>{
'use strict';
const {f,sign,tile,msg,range,pick,bench}=window.CatGames.parts["more-fin"];
function returnStock(root,q,kit){
 bench(root,kit,'行权价 50，存款到期变成 55',[range('到期股价',60,20,90,5,' 币'),pick('还股办法',0,'市价买回','按 50 行权')],(S,ex)=>{
  const paid=ex?50:S,extra=paid-Math.min(50,S);
  return tile(['花掉',paid+' 币'],['还股后剩下',sign(55-paid)+' 币'])+
   msg(extra?'换个买法可少付 '+extra+' 币。':'已选较便宜的办法。再试试别的股价。');
 });
}
window.CatGames.register("6-42","买回一股还给出借人",returnStock);

})();
