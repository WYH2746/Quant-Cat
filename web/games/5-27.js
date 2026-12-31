(()=>{
'use strict';
const {fmt,percent,arr,mint,gold,pink,sketch,line,dot,curve,caption,lab}=window.CatGames.parts["more-dock"];
function cutoff(root,q,kit){
 const down=q.n===27;
 const chance=b=>down?b/(2+b):-Math.expm1(-b)/(Math.exp(3)-Math.exp(-b));
 lab(root,kit,[['b',down?'下界距离':'上界距离',1,down?50:12,1]],[],({b})=>{
  const p=chance(b),maximum=down?50:12,px=i=>18+i*260/maximum,py=v=>95-78*v/(down?1:.05);
  const art=sketch(line(18,11,18,95)+line(18,95,287,95)+curve(arr(maximum*5+1,i=>[px(i/5),py(chance(i/5))]))+
   line(px(b),py(p),px(b),95,gold)+dot(px(b),py(p),gold,5)+caption(148,114,(down?'先到 +2':'先到 −3')+' 的概率 '+percent(p)),122);
  return [art,down?'临时在 −'+b+' 加一条线。先碰到任意一条就停，平均要等 '+2*b+' 个时间单位。':'临时在 +'+b+' 加一条线。把它推远，先碰到 −3 的概率会涨多少？'];
 });
}
window.CatGames.register("5-27","移走下方的停止线",cutoff);
window.CatGames.register("5-30","放远顺风一侧的停止线",cutoff);

})();
