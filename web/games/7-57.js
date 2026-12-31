(()=>{
'use strict';
const {fmt,mint,gold,pink,bars,lab}=window.CatGames.parts["more-dock"];
function heat(root,q,kit){
 const cn=q.n===67;
 lab(root,kit,[['v','新温度',0,12,8,.5],['r','步长比',.25,1.5,cn ? .5 : 1,.25]],[],s=>{
  const loss=12-s.v,calc=s.r*(cn?12+s.v:2*s.v);
  return [bars([['实际降温',loss,mint],['公式降温',calc,gold]]),
   (cn?'用新旧温度的平均值。':'只用新温度。')+(loss===calc?'两边相等！':loss<calc?'试着把新温度调低。':'试着把新温度调高。')];
 });
}
window.CatGames.register("7-57","平衡隐式降温",heat);
window.CatGames.register("7-67","平衡两层降温",heat);

})();
