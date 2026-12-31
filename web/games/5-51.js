(()=>{
'use strict';
const {fmt,mint,gold,pink,sketch,line,dot,caption,lab}=window.CatGames.parts["more-dock"];
function drift(root,q,kit){
 const dual=q.n===51;
 lab(root,kit,dual?[['a','平方项 a',0,3,0,.25],['b','指数项 b',2,6,3,.25]]:[['k','指数系数 k',-4,1,-1,.25]],[],s=>{
  const values=dual?[1-s.a,4.5-s.b]:[s.k,s.k*s.k/2,s.k+s.k*s.k/2];
  const labels=dual?['平方表','指数表']:['顺流','波动','合计'];
  const art=values.map((v,i)=>{
   const y=i*36+19,x=154+v*(dual?31:12);
   return caption(34,y+5,labels[i])+line(154,y-14,154,y+14)+line(154,y,x,y,v<0?pink:mint,5)+dot(x,y,gold,4)+caption(273,y+5,fmt(v,5));
  }).join('');
  const ok=dual?values.every(v=>v===0):s.k===-2;
  return [sketch(art,values.length*36+2),ok?'零点对齐，平均漂移消失了。':dual?'把两个漂移调到零。指数表显示每单位读数的漂移。':s.k===0?'读数恒为 1，分不清两个终点。':'两项都按每单位读数计算。试着让它们正好抵消。'];
 });
}
window.CatGames.register("5-51","同时调平两台仪表",drift);
window.CatGames.register("5-65","用波动抵消漂移",drift);

})();
