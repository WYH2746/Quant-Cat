(()=>{
'use strict';
const {f,tile,msg,range,bench}=window.CatGames.parts["more-fin"];
function spread(root,q,kit){
 const reciprocal=q.n===11;
 bench(root,kit,reciprocal?'换个例子，两种终价各占一半':'两种股价各占一半，平均终价不变',
 [range('两种终价各偏离',reciprocal?0:24,0,reciprocal?9:60,reciprocal?1:2,' 币')],d=>{
  const mean=reciprocal?10:60/.9,pay=x=>reciprocal?100/x:Math.max(x-50,0);
  const a=mean-d,b=mean+d,avg=(pay(a)+pay(b))/2;
  const row=x=>['终价 '+f(x),'收 '+f(pay(x))];
  return tile(row(a),row(b))+tile(['平均支付',f(avg)],reciprocal?['按均价支付','10']:['贴现到今天',f(.9*avg)])+
   msg(reciprocal?(d?'低价时多收的钱，比高价时少收的钱更多。':'平均终价是 10，100 除以 10 恰好也是 10。'):a<50?'低价时可以放弃行权，到期支付不会为负。':'两种终价都不低于 50，支付随终价一起变。');
 });
}
window.CatGames.register("6-11","保持均价，拉开终价",spread);
window.CatGames.register("6-74","保持平均股价时的最低期权价",spread);

})();
