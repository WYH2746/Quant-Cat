(()=>{
'use strict';
const {fmt,arr,mint,gold,pink,sketch,line,dot,curve,lab}=window.CatGames.parts["more-dock"];
function envelope(root,q,kit){
 const target=x=>Math.sqrt(2/Math.PI)*Math.exp(-x*x/2),peak=Math.sqrt(2*Math.E/Math.PI);
 lab(root,kit,[['m','倍数 M',.5,2,1,.01],['x','检查位置',0,3,0,.05]],[],s=>{
  const y=v=>116-54*v,upper=x=>s.m*Math.exp(-x),x=12+92*s.x;
  const plot=f=>arr(121,i=>[12+2.3*i,y(f(i/40))]);
  const art=curve(plot(target),mint,3)+curve(plot(upper),gold,2.5)+line(x,6,x,116)+dot(x,y(upper(s.x)),gold,4)+dot(x,y(target(s.x)),mint,4);
  return [sketch(art,121),'这里至少要 '+fmt(target(s.x)*Math.exp(s.x),4)+' 倍。'+(s.m>=peak?'黄线已盖住整条绿线。':s.m<target(s.x)*Math.exp(s.x)?'这里黄线低于绿线。':'这里够高，其他位置还有缺口。')];
 },x=>['x',(x-12)/92]);
}
window.CatGames.register("7-65","把包络线压低",envelope);

})();
