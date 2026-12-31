(()=>{
'use strict';
const {f,phi,norm,prices,tile,msg,range,pick,bench}=window.CatGames.parts["more-fin"];
function cancellation(root,q,kit){
 bench(root,kit,'行权款现值 100，剩一年',[range('股价',80,50,150,5),pick('比较',0,'比较密度','各乘一次股价','分别乘股价、现值')],(s,m)=>{
  const {d1,d2}=prices(s,100,1,.2,0),a=phi(d1)*(m?s:1),b=phi(d2)*[1,s,100][m];
  return tile([[ 'φ(d₁)','S φ(d₁)','S φ(d₁)'][m],f(a,5)],[['φ(d₂)','S φ(d₂)','B φ(d₂)'][m],f(b,5)])+
   msg(Math.abs(a-b)<1e-8?'两项相等。拖动股价，看看还能否相消。':'两项相差 '+f(Math.abs(a-b),5)+'。');
 });
}
window.CatGames.register("6-53","找到始终相等的两项",cancellation);

})();
