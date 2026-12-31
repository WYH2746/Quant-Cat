(()=>{
'use strict';
const {f,phi,norm,prices,msg,range,bench}=window.CatGames.parts["more-fin"];
function weighted(root,q,kit){
 bench(root,kit,'现价 100，利率为零，剩一年',[range('行权价',100,60,140,5),range('波动率',20,5,60,5,'%')],(K,v)=>{
  const {delta,p}=prices(100,K,1,v/100,0);
  const line=(t,x)=>'<div class="mfMeter"><span>'+t+'</span><i style="--pct:'+100*x+'%"></i><b>'+f(x*100)+'%</b></div>';
  return line('行权概率',p)+line('行权路径占股票总价值的比例',delta)+
   msg('第二行按股价加权。终价越高，那条路径上的股票越值钱。');
 });
}
window.CatGames.register("6-49","比较行权概率和股票价值权重",weighted);

})();
