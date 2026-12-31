(()=>{
'use strict';
const {amber,blue,mint,pink,dec,rect,line,label,chart,result,bars,bench}=window.CatGames.parts["more-math"];
function sensors(root,q,kit){
 bench(root,kit,[['误差方差',0,['方差都是 1','甲 1，乙 4']],['甲的权重',50,0,100,5,'%']],(mode,p)=>{
  const v=mode?4:1,w=p/100,ols=(1+v)/4,own=w*w+v*(1-w)**2;
  return result('<div class="mmFormula">两台仪器独立测量同一个量，误差均值为零。</div>'+bars(ols,own,'等权方差','你的方差'),
   '乙的权重为 '+(100-p)+'%。'+(Math.abs(ols-own)<1e-8?'两种估计的方差相同。':ols>own?'调整权重后，估计更稳定。':'等权估计更稳定。'),own<ols-1e-8);
 });
}
window.CatGames.register("3-52","给两台仪器分配权重",sensors);

})();
