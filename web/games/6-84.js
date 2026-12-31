(()=>{
'use strict';
const {f,tile,msg,range,bench}=window.CatGames.parts["more-fin"];
function numeraire(root,q,kit){
 bench(root,kit,'改动相关性，试着让两种漂移相等',[range('相关系数',0,-1,1,.1),range('B 的波动率',20,5,30,5,'%')],(rho,b)=>{
  const variance=b*b/100,cov=30*b*rho/100,d=variance-cov;
  return tile(['B 的方差',f(variance)+'%'],['协方差',f(cov)+'%'])+
   tile(['以货币账户计价',f(d)+'%'],['以 B 股计价','0%'])+
   msg(Math.abs(d)<1e-8?'方差和协方差刚好抵消，两种漂移都为零。':'货币测度下的漂移等于 B 的方差减去协方差。');
 });
}
window.CatGames.register("6-84","换个计价单位，看漂移如何变化",numeraire);

})();
