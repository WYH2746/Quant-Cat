(()=>{
'use strict';
const {amber,blue,mint,pink,dec,seq,dot,line,label,chart,trace,result,bench}=window.CatGames.parts["more-math"];
function wave(root,q,kit){
 bench(root,kit,[['试探形式',0,['A sin t','At sin t','At cos t']],['系数 A',1,-1,1,.1]],(mode,a)=>{
  const value=x=>mode===0?0:mode===1?2*a*Math.cos(x):-2*a*Math.sin(x);
  const ok=mode===1&&a===.5;
  return result(chart(line(6,50,274,50)+trace(t=>[6+t*268,50-22*Math.cos(10*t)],amber)+trace(t=>[6+t*268,50-22*value(10*t)],blue)+seq(11,i=>dot(6+26.8*i,50-22*Math.cos(i),2.4,amber)).join('')+label(76,110,'目标 cos t',amber)+label(202,110,'代入 y″＋y',blue),116),
   ok?'两条曲线重合。':'代入后得到 '+(mode===0||!a?'0':mode===1?dec(2*a)+' cos t':dec(-2*a)+' sin t')+'。',ok);
 });
}
window.CatGames.register("3-20","让波浪和外力对齐",wave);

})();
