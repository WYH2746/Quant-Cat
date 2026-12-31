(()=>{
'use strict';
const {amber,blue,mint,pink,dec,line,label,chart,result,bench,ellipse}=window.CatGames.parts["more-math"];
function directions(root,q,kit){
 bench(root,kit,[['第一轴放大',1,1,4,.5,' 倍'],['第二轴放大',1,1,4,.5,' 倍'],['旋转',0,0,90,15,'°']],(x,y,r)=>{
  const ok=x===2&&y===3&&r===45;
  return result(chart(line(72,67,208,67)+line(140,5,140,129)+ellipse(30,45,45,amber)+ellipse(x*15,y*15,r,blue)+label(33,18,'目标',amber)+label(245,18,'试造',blue),134),
   '主轴方差 '+dec(x*x)+'、'+dec(y*y)+'。'+(ok?'两道轮廓重合。':'目标方差是 4、9，目标转角 45°。'),ok);
 });
}
window.CatGames.register("3-58","缩放再旋转，把浪圈对齐",directions);

})();
