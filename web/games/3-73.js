(()=>{
'use strict';
const {amber,blue,mint,pink,dec,line,label,chart,result,bench}=window.CatGames.parts["more-math"];
function faultyCov(root,q,kit){
 bench(root,kit,[['左上角 a',1,-2,2],['两个非对角元 b',0,-2,2],['右下角 c',1,-2,2]],(a,b,c)=>{
  const det=a*c-b*b,pass=a>=0&&det>=0,ok=pass&&c<0;
  return result(chart(label(72,27,a)+label(112,27,b)+label(72,60,b)+label(112,60,c)+line(49,7,49,73,blue,2)+line(135,7,135,73,blue,2)+label(205,28,'行列式 '+dec(det))+label(205,60,pass?'程序通过':'程序拦截',pass?mint:pink),80),
   ok?'漏检了！第二个变量的方差是 '+dec(c)+'，不能为负。':pass?'这组数据合法，试试能否让程序漏检。':'程序拦下了这组数据。',ok);
 });
}
window.CatGames.register("3-73","找一个能骗过检查的矩阵",faultyCov);

})();
