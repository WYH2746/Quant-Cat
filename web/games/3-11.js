(()=>{
'use strict';
const {amber,blue,mint,pink,dec,seq,rect,pilot,line,label,chart,result,bench}=window.CatGames.parts["more-math"];
function sail(root,q,kit){
 bench(root,kit,[['切成',4,2,40,1,' 层'],['选中帆高',25,0,100,1,'%']],(n,pos)=>{
  const w=2/n,j=Math.min(n-1,Math.floor(pos*n/100)),at=(j+.5)*w;
  let sum=0;
  const bands=seq(n,i=>{
   const y=(i+.5)*w;sum+=w*y*(2-y);
   return rect(32+60*y,126-(i+1)*60*w,(2-y)*60,60*w-.5,i===j?amber:mint,i===j?1:.18+y*.38);
  }).join('');
  return result(chart(bands+pilot(kit,0,36,10,32)+line(32,126,152,6)+line(152,6,152,126)+line(32,126,152,126)+label(216,38,'第 '+(j+1)+' 层',amber)+label(216,65,'宽 '+dec(2-at))+label(216,90,'密度 '+dec(at)),134),
   '按每层中点估算，这层重 '+dec(w*at*(2-at),5)+'，整张帆重 '+dec(sum,5)+'。');
 },(x,y)=>({1:(126-y)/1.2}));
}
window.CatGames.register("3-11","给三角帆切片称重",sail);

})();
