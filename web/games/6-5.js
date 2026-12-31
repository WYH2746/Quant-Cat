(()=>{
'use strict';
const {f,sign,tile,msg,range,bench}=window.CatGames.parts["more-fin"];
function calibrate(root,q,kit){
 if(q.n===8){
  bench(root,kit,'把股票平均终值调到与存款相同',[range('上涨概率',70,0,100,5,'%')],p=>{
   const avg=15+15*p/100;
   return '<div class="mfSplit"><span style="width:'+p+'%"></span></div>'+tile(['涨到 30',p+'%'],['跌到 15',(100-p)+'%'])+
    tile(['股票均值',f(avg)],['存款本息','21'])+msg(avg===21?'两边正好相等。':avg>21?'股票均值比存款多 '+f(avg-21)+' 币。':'股票均值比存款少 '+f(21-avg)+' 币。');
  });
 }else{
  bench(root,kit,'调节时间损耗，抵消波动收益',[range('Theta',0,-6,0,.5,' 币/年'),range('年化波动率',20,10,30,5,'%')],(theta,v)=>{
   const gain=.04*(50*v/100)**2/2,net=theta+gain;
   return tile(['波动收益',sign(gain)],['合计每年',sign(net)])+msg(!net?'两项刚好抵消。':'利率为零，配平后每年合计应为 0。');
  });
 }
}
window.CatGames.register("6-5","配平波动收益与时间损耗",calibrate);
window.CatGames.register("6-8","调配两种天气的权重",calibrate);

})();
