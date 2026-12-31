(()=>{
'use strict';
const {fmt,arr,mint,gold,pink,sketch,dot,lab}=window.CatGames.parts["more-dock"];
function rareJump(root,q,kit){
 let u=arr(100,Math.random);
 lab(root,kit,[['h','步长 h',.01,.49,.1,.01]],[['draw','换 100 对']],(s,a)=>{
  if(a==='draw')u=arr(100,Math.random);
  const p=2*s.h,count=u.filter(z=>z<p).length;
  const scene=u.map((z,i)=>dot(16+i%20*14,12+Math.floor(i/20)*16,z<p?gold:'#375781',5)).join('');
  return [sketch(scene,89),count+' 对跨过门槛，每次贡献 '+fmt(1/p)+'。这批的平均值是 '+fmt(count/(100*p))+'，理论均值一直是 1。'];
 });
}
window.CatGames.register("7-66","少数跳变的影响",rareJump);

})();
