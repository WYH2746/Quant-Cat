(()=>{
'use strict';
const {amber,blue,mint,pink,dec,seq,dot,line,label,chart,trace,result,bench}=window.CatGames.parts["more-math"];
function compound(root,q,kit){
 bench(root,kit,[['每季增长率',-10,-50,40,1,'%'],['季度数',4,2,12]],(r,n)=>{
  const x=r/100,a=(1+x)**n,b=1+n*x;
  const scale=86/(Math.max(1,a)-Math.min(0,b)),Y=z=>96-(z-Math.min(0,b))*scale;
  const marks=seq(n+1,i=>dot(10+260*i/n,Y((1+x)**i),3,amber)+dot(10+260*i/n,Y(1+i*x),2,mint)).join('');
  return result(chart(line(10,Y(0),270,Y(0))+trace(t=>[10+260*t,Y((1+x)**(t*n))])+line(10,Y(1),270,Y(b),mint,2)+marks+label(75,119,'复利 '+dec(a),amber)+label(207,119,'简单估算 '+dec(b),mint),126),
   '从 1 开始，过 '+n+' 季，两者相差 '+dec(a-b,5)+'。');
 });
}
window.CatGames.register("3-40","让两种增长方式赛跑",compound);

})();
