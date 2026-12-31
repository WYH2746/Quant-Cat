(()=>{
'use strict';
const {amber,blue,mint,pink,dec,seq,rect,dot,line,label,chart,trace,result,bench}=window.CatGames.parts["more-math"];
function water(root,q,kit){
 const tank=q.key==='3-18',rate=tank?(t,y)=>6-2*y:(t,y)=>-4*t*y;
 bench(root,kit,[['起始'+(tank?'水量':'密度'),tank?1:2,0,6,.5],['经过时间',.5,0,2,.05]],(start,t)=>{
  const at=tank?u=>3+(start-3)*Math.exp(-2*u):u=>start*Math.exp(-2*u*u);
  const y=at(t),dy=rate(t,y);
  const art=rect(10,6,69,92,'#26466a')+rect(10,98-15*y,69,15*y,tank?blue:mint,.75)+
   (tank?line(8,53,82,53,amber,2):seq(Math.round(y*6),i=>dot(17+i%6*11,91-Math.floor(i/6)*15,3,amber)).join(''))+
   line(99,98,272,98)+line(99,8,99,98)+trace(u=>[99+173*u,98-at(2*u)*15],mint)+dot(99+86.5*t,98-15*y,5,amber);
  return result(chart(art),(tank?'水量 ':'密度 ')+dec(y,4)+'，'+(tank?'净流入速度 ':'密度变化率 ')+dec(dy,4)+'。'+(start===(tank?0:3)?'起点符合题意。':''));
 },(x,y)=>x<91?{0:(98-y)/15}:{1:2*(x-99)/173});
}
window.CatGames.register("3-18","调水量找平衡",water);
window.CatGames.register("3-44","改变鱼群的起始密度",water);

})();
