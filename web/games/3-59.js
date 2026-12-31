(()=>{
'use strict';
const {amber,blue,mint,pink,dec,rect,line,label,chart,result,bench}=window.CatGames.parts["more-math"];
function boat(root,q,kit){
 bench(root,kit,[['第一帧',1,0,4,.5,' 秒'],['间隔 h',2,['0.01','0.1','0.5','1','2']]],(t,i)=>{
  const h=[.01,.1,.5,1,2][i],s=x=>x*x+3*x,s0=s(t),s1=s(t+h);
  const px=x=>23+x*4.2;
  const ship=(x,y,c)=>'<path d="M'+(x-11)+' '+y+'h22l-5 7h-12z" fill="'+c+'"/>'+line(x,y,x,y-17,c,1.5)+'<path d="M'+x+' '+(y-17)+'l9 12h-9z" fill="'+c+'"/>';
  return result(chart(rect(2,2,13,90,amber,.5)+line(15,38,272,38)+line(15,80,272,80)+ship(px(s0),31,amber)+ship(px(s1),73,mint)+line(px(s0),45,px(s1),45,pink,3),94),
   '离岸 '+dec(s0)+' 米 → '+dec(s1,5)+' 米。<br>间隔 '+h+' 秒，平均速度 '+dec((s1-s0)/h)+' 米/秒。');
 },(x,y,[t])=>{
  const s=Math.max(0,(x-23)/4.2),at=Math.sqrt(2.25+s)-1.5;
  if(y<44)return {0:at};
  const h=[.01,.1,.5,1,2],diff=v=>Math.abs(v-(at-t));
  return {1:h.indexOf(h.reduce((m,v)=>diff(v)<diff(m)?v:m))};
 });
}
window.CatGames.register("3-59","自己拍两帧航程",boat);

})();
