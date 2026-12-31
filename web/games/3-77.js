(()=>{
'use strict';
const {amber,blue,mint,pink,dec,rect,dot,label,chart,result,bench,ellipse}=window.CatGames.parts["more-math"];
function bell(root,q,kit){
 bench(root,kit,[['横向方差',1,1,16],['纵向方差',1,1,16]],(a,b)=>{
  const area=Math.sqrt(a*b),peak=1/(2*Math.PI*area);
  return result(chart(ellipse(14*Math.sqrt(a),14*Math.sqrt(b),0,blue)+dot(140,67,3,amber)+label(35,16,'等高线',blue)+rect(221,10,21,114,'#294866')+rect(221,124-114/area,21,114/area,amber)+label(259,122,'峰高',amber),132),
   '标准差为 '+dec(Math.sqrt(a))+'、'+dec(Math.sqrt(b))+'，中心密度约 '+dec(peak,6)+'。');
 },(x,y)=>({0:((x-140)/14)**2,1:((y-67)/14)**2}));
}
window.CatGames.register("3-77","调宽误差云，观察峰高",bell);

})();
