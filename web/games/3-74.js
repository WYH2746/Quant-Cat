(()=>{
'use strict';
const {amber,blue,mint,pink,dec,rect,label,chart,result,bench}=window.CatGames.parts["more-math"];
function calibrate(root,q,kit){
 bench(root,kit,[['输入 x₁',0,-2,5],['输入 x₂',0,-2,5]],(a,b)=>{
  const u=3*a+b,v=4*b,z=2*u+v;
  const box=(x,n,k,y,c)=>rect(x,22,68,60,'#244566')+label(x+34,15,n)+label(x+34,45,k,c)+label(x+34,70,y,c);
  const ok=u===5&&z===18;
  return result(chart(box(2,'输入',a,b,blue)+label(88,54,'→')+box(106,'乘 U',u,v,amber)+label(192,54,'→')+box(210,'再乘 L',u,z,ok?mint:pink),90),
   ok?'两个输出都对上了。':'目标是 5 和 18。'+(u===5?'上格已对上。':z===18?'下格已对上。':''),ok);
 });
}
window.CatGames.register("3-74","调两格输入，校准输出",calibrate);

})();
