(()=>{
'use strict';
const {f,sign,tile,msg,range,pick,bench}=window.CatGames.parts["more-fin"];
function swap(root,q,kit){
 bench(root,kit,'交出 1 股 B，换回 1 股 A',[range('A 股价',40,10,90,5,' 币'),range('B 股价',50,10,90,5,' 币'),pick('决定',0,'放弃交换','交 B 换 A')],(a,b,yes)=>{
  const diff=yes?a-b:0;
  return tile(['净收入',sign(diff)+' 币'],['折成 B',sign(diff/b,3)+' 股'])+
   msg(a===b?'两股等值。':yes?diff>0?'净收入除以 B 的股价，就得到股数。':'这次交换亏了钱，可以放弃。':a>b?'A 比 B 贵，试试交换。':'A 比 B 便宜，放弃就不亏。');
 });
}
// A and B are volatility vectors. The connecting segment is the difference.
window.CatGames.register("6-27","自己决定换不换股",swap);

})();
