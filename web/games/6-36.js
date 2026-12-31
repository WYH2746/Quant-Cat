(()=>{
'use strict';
const {f,sign,tile,msg,range,pick,bench,plot}=window.CatGames.parts["more-fin"];
function drift(root,q,kit){
 const model=q.n===36;
 if(model){
  bench(root,kit,'长期均值 4%，试试相同的冲击',[range('当前利率',1,0,9,1,'%'),pick('波动方式',0,'固定波动','按平方根波动'),pick('冲击方向',1,'向下','无冲击','向上')],(r,kind,shock)=>{
   const swing=kind?Math.sqrt(r)*.25:.5,pull=.1*(4-r);
   return tile(['往均值拉',sign(pull,3)],['随机冲击',sign((shock-1)*swing,3)])+
    msg('两项都按百分点计。走一步，利率约为 '+f(r+pull+(shock-1)*swing,3)+'%。');
  });
 }else{
  bench(root,kit,'同一时刻，把利率向上或向下推',[range('初始偏差',2,-3,3,.5,' 个百分点'),pick('反馈项',1,'减去 ar','不加反馈','加上 ar')],(d,k)=>{
   const rate=[-.4,0,.4][k],series=t=>d*Math.exp(rate*t);
   return plot(0,4,4,series,' 年')+tile(['一年后偏差',sign(series(1))],['四年后偏差',sign(series(4))])+
    msg('取 a = 0.4。两条路径受到同样的冲击，偏差单位为百分点。');
  });
 }
}
window.CatGames.register("6-36","用一阵风测试利率模型",drift);
window.CatGames.register("6-37","观察两条利率路径的距离",drift);

})();
