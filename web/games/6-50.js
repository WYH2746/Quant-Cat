(()=>{
'use strict';
const {f,phi,norm,prices,tile,msg,range,bench,plot}=window.CatGames.parts["more-fin"];
function diffuse(root,q,kit){
 bench(root,kit,'横轴是 x，行权价为 100',[range('剩余期限',0,0,4,.25,' 年'),range('波动率',20,10,40,5,'%')],(t,v)=>{
  const sigma=v/100,initial=x=>Math.max(0,Math.exp(x)-100);
  // x is the transformed coordinate, not the current spot.
  const smoothed=x=>t?prices(Math.exp(x+sigma*sigma*t/2),100,t,sigma,0).c:initial(x);
  const center=Math.log(100);
  return plot(center-.55,center+.55,center,smoothed,'',null,initial)+
   tile(['高斯核标准差',f(sigma*Math.sqrt(t),4)],['原折点处的值',f(smoothed(center))])+
   msg((t?'橙线是到期支付，绿线把附近的支付加权平均。':'期限为零时，两条线重合。把期限拉长，再看折点。'));
 });
}
window.CatGames.register("6-50","让到期折点扩散",diffuse);

})();
