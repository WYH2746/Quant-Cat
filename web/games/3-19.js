(()=>{
'use strict';
const {amber,blue,mint,pink,dec,seq,dot,line,label,chart,trace,result,bench}=window.CatGames.parts["more-math"];
function fitSpring(root,q,kit){
 const twin=q.key==='3-67';
 bench(root,kit,[['系数 A',1,-3,4],['系数 B',1,-3,4]],(a,b)=>{
  const f=t=>Math.exp(-2*t)*(a+b*(twin?Math.exp(-t):t));
  const pos=twin?a+b:a,speed=twin?-2*a-3*b:b-2*a;
  const scale=49/Math.max(1,...seq(101,i=>Math.abs(f(3*i/100))));
  return result('<div class="mmFormula">'+(twin?'A exp(−2t) ＋ B exp(−3t)':'(A ＋ Bt) exp(−2t)')+'</div>'+
   chart(line(10,56,272,56)+trace(t=>[10+260*t,56-f(3*t)*scale],blue)+dot(10,56-pos*scale,4,amber),112),
   '起点 '+dec(pos)+'，初速 '+dec(speed)+'。'+(pos===(twin?1:0)&&speed===(twin?0:1)?'两项都吻合。':''),pos===(twin?1:0)&&speed===(twin?0:1));
 });
}
window.CatGames.register("3-19","调出指针的初始速度",fitSpring);
window.CatGames.register("3-67","调两种衰减的比例",fitSpring);

})();
