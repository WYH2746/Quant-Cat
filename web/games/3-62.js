(()=>{
'use strict';
const {amber,blue,mint,pink,dec,rect,line,label,chart,result,bars,bench}=window.CatGames.parts["more-math"];
function mirror(root,q,kit){
 bench(root,kit,[['固定 x',1,0,3,.5],['上下各移 h',.5,.05,1,.05]],(x,h)=>{
  const slope=y=>2*x*y+y**3,a=slope(1-h),b=slope(1+h);
  return result('<div class="mmFormula">横向斜率 2xy＋y³</div>'+bars(a,b,'y＝'+dec(1-h),'y＝'+dec(1+h)),
   '两处斜率相差 '+dec(b-a,5)+'，除以高度差 '+dec(2*h)+' 得 '+dec((b-a)/(2*h),5)+'。');
 });
}
window.CatGames.register("3-62","用两根调节杆量斜率变化",mirror);

})();
