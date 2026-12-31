(()=>{
'use strict';
const {f,sign,tile,msg,range,bench,plot}=window.CatGames.parts["more-fin"];
function deltaNeutral(root,q,kit){
 const timed=q.n===59,controls=[range('股价变动',0,-5,5,.5,' 币')];
 if(timed)controls.push(range('经过',0,0,10,1,' 天'));
 bench(root,kit,timed?'例子里每天的时间损失是 0.4 币':'Delta 为零，比较涨跌两边的损益',controls,(x,d=0)=>{
  const value=v=>.4*(v*v-d);
  return plot(-5,5,x,value,' 币',0)+tile(...(timed?[['波动损益',sign(.4*x*x)],['时间损益',sign(-.4*d)]]:[['价差的平方',f(x*x)]]),['净损益',sign(value(x))])+
   msg(timed?'例中 Gamma 为 0.8，按二阶近似计算。':'波动损益 ≈ 0.8 × ('+f(x)+')² ÷ 2。');
 });
}
window.CatGames.register("6-18","推高或压低股价",deltaNeutral);
window.CatGames.register("6-59","波动能否抵消时间损耗",deltaNeutral);

})();
