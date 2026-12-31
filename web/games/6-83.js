(()=>{
'use strict';
const {f,tile,msg,range,bench}=window.CatGames.parts["more-fin"];
function variance(root,q,kit){
 bench(root,kit,'用正方形面积结算方差互换',[range('实现波动率',20,0,40,1,'%')],v=>{
  const cash=v*v-400;
  return '<div class="mfSquares" data-mf-drag="0" data-mf-mode="square"><div style="width:'+2*v+'px;height:'+2*v+'px"></div><div></div></div>'+
   tile(['实现方差',f((v/100)**2,4)],['约定方差','0.04'])+
   msg('面积差为 '+v+'² − 20²，'+(cash>=0?'净收 ':'净付 ')+Math.abs(cash)+' 币。');
 });
}
window.CatGames.register("6-83","用面积算方差互换",variance);

})();
