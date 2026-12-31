(()=>{
'use strict';
const {f,sign,tile,msg,range,bench}=window.CatGames.parts["more-fin"];
function premium(root,q,kit){
 bench(root,kit,'给提前行权的权利定价',[range('美式看跌比欧式贵',2,-2,7,.5,' 币')],v=>{
  const diff=54-46-v;
  return tile(['看涨减看跌',f(diff)+' 币'],['提前行权溢价',sign(v)+' 币'])+
   msg(v<0?'美式也能等到期，不能比欧式便宜。':v>4?'太贵了。提前拿到 50 币，现值最多增加 50 − 46 币。':'没有越界。美式看涨无需提前行权，价差只随看跌报价变动。');
 });
}
window.CatGames.register("6-41","给提前行权定价",premium);

})();
