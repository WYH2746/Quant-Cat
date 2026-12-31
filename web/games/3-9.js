(()=>{
'use strict';
const {amber,blue,mint,pink,dec,seq,rect,line,label,chart,result,bench}=window.CatGames.parts["more-math"];
function positiveOnly(root,q,kit){
 // Deterministic midpoint quadrature across the visible part of the bell.
 const samples=seq(1600,i=>{const x=(i-799.5)/160;return [x,Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)/160]});
 bench(root,kit,[['只留 Z 大于',-1,-2,2,.1],['平均方法',0,['除以全部条数','除以保留条数']]],(cut,kept)=>{
  let s=0,p=0;
  for(const [x,w] of samples)if(x>cut){p+=w;s+=x*w}
  const mean=s/(kept?p:1),mark=140+mean*40;
  const hist=seq(70,i=>{const x=(i-34.5)/10,h=76*Math.exp(-x*x/2);return rect(i*4,98-h,3.4,h,x>cut?mint:'#415975')}).join('');
  return result(chart(hist+line(140+40*cut,17,140+40*cut,99,blue,2)+line(mark,18,mark,100,amber,2)+label(mark,13,dec(mean,4),amber)),
   '留下约 '+dec(p*100,1)+'%。'+(kept?'只算留下的记录':'把被删的记录按 0 计入')+'，均值约 '+dec(mean,4)+'。');
 },x=>({0:(x-140)/40}));
}
window.CatGames.register("3-9","筛选顺风记录",positiveOnly);

})();
