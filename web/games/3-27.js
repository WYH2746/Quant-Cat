(()=>{
'use strict';
const {amber,blue,mint,pink,dec,seq,rect,label,chart,result,bench}=window.CatGames.parts["more-math"];
function tidal(root,q,kit){
 bench(root,kit,[['仪器数',3,2,5,1,' 台'],['共同相关系数 ρ',0,-1,1,.05]],(n,r)=>{
  const v=n+n*(n-1)*r;
  const cells=seq(n,i=>seq(n,j=>{
   const dx=25+(5-n)*11+i*22,dy=3+(5-n)*11+j*22;
   return rect(dx,dy,20,20,i===j?amber:r<0?pink:blue,i===j?1:.55+.45*Math.abs(r))+label(dx+10,dy+15,i===j?'1':'ρ','#142840');
  }).join('')).join('');
  return result(chart(cells+label(210,30,'求和后的方差')+label(210,59,n+'＋'+n*(n-1)+'ρ')+label(210,86,'＝ '+dec(v),v<0?pink:mint),116),
   v<0?'方差不能为负。这组读数不可能出现。':!v?'和的方差为零，标准化后的读数总和恒为零。':'对角线给出 '+n+'，其余 '+n*(n-1)+' 项各给出 '+dec(r)+'。',!v);
 });
}
window.CatGames.register("3-27","把三台仪器调到极限",tidal);

})();
