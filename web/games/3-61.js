(()=>{
'use strict';
const {amber,blue,mint,pink,dec,seq,dot,line,label,chart,trace,result,bench}=window.CatGames.parts["more-math"];
function peaks(root,q,kit){
 const f=x=>x*x*x-3*x;
 bench(root,kit,[['中心',0,['看 −1','看 ＋1']],['左右各走',.4,.1,1,.05]],(index,h)=>{
  const x=index?1:-1,X=t=>140+t*64,Y=t=>57-f(t)*21;
  const points=[x-h,x,x+h].map((t,i)=>dot(X(t),Y(t),5,i===1?amber:mint)).join('');
  return result(chart(line(5,57,275,57)+trace(t=>[X(4*t-2),Y(4*t-2)],blue)+points+line(X(x-h),Y(x-h),X(x+h),Y(x+h),mint),114),
   '从左到右的读数为 '+[x-h,x,x+h].map(t=>dec(f(t),4)).join('、')+'。');
 },(x,y)=>{
  const t=(x-140)/64;
  return {0:t<0?0:1,1:Math.abs(Math.abs(t)-1)};
 });
}
window.CatGames.register("3-61","从驻点向两边探路",peaks);

})();
