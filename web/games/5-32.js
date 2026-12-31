(()=>{
'use strict';
const {fmt,mint,gold,pink,sketch,line,dot,caption,lab}=window.CatGames.parts["more-dock"];
function cubeMeter(root,q,kit){
 const fix=q.n===56;
 const inputs=[['b','潮位 B',-3,3,1,.5]];
 if(fix)inputs.push(['k','扣除系数 k',0,6,1,.5]);
 lab(root,kit,inputs,[['flip','潮位反向']],(s,a)=>{
  if(a==='flip')s.b=-s.b;
  // Symmetric increments of variance 1 have the same first three moments as N(0,1).
  const b=s.b,k=s.k??0,v=b**3,up=(b+1)**3,down=(b-1)**3,change=(up+down)/2-v-k*b;
  const scale=55/Math.max(1,up-v,v-down),y=z=>66-(z-v)*scale;
  return [sketch(line(55,66,255,66)+line(55,66,221,y(up),mint,3)+line(55,66,221,y(down),pink,3)+caption(29,71,fmt(v,3),gold)+caption(259,y(up)+4,fmt(up,3),mint)+caption(259,y(down)+4,fmt(down,3),pink)+dot(221,y((up+down)/2),gold,5),134),
   '潮位等概率升降 1，立方的平均变化是 '+fmt(3*b)+(fix?'。再减去 k×B，剩 '+fmt(change)+'。'+(k===3?'换个潮位也能抵消。':b===0?'再试一个非零潮位。':''):'。黄点是两个结果的平均。')];
 });
}
window.CatGames.register("5-32","对称走一步",cubeMeter);
window.CatGames.register("5-56","抵消立方漂移",cubeMeter);

})();
