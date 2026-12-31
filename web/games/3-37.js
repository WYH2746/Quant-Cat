(()=>{
'use strict';
const {amber,blue,mint,pink,dec,rect,pilot,dot,line,label,chart,result,bench}=window.CatGames.parts["more-math"];
function plough(root,q,kit){
 bench(root,kit,[['出车前已下雪',1,.1,2,.01,' 小时'],['清雪能力 k',5,2,12,.1]],(a,k)=>{
  const d1=k*Math.log1p(1/a),d2=k*Math.log1p(1/(a+1));
  const scale=177/Math.max(7,d1,d2);
  const snow=[d1,d2].map((d,j)=>{
   const y=24+47*j,x=68+d*scale,finish=68+[6,3][j]*scale;
   return label(31,y+10,'第'+(j+1)+'小时')+rect(68,y,177,13,'#d9ecff')+rect(68,y,d*scale,13,blue)+
    line(finish,y-7,finish,y+20,amber,3)+pilot(kit,1,x-16,y-23,22)+rect(x-14,y-5,18,12,pink)+dot(x-10,y+8,4,'#18314a')+dot(x,y+8,4,'#18314a');
  }).join('');
  const ok=Math.abs(d1-6)<.05&&Math.abs(d2-3)<.05;
  return result(chart(snow,101),'前后两小时分别走了 '+dec(d1,2)+'、'+dec(d2,2)+' 千米。'+(ok?'两段都已接近目标。':'黄线分别是 6、3 千米。'),ok);
 },(x,y,[a,k])=>{
  const target=Math.max(.05,(x-68)/177*Math.max(7,k*Math.log1p(1/a)));
  return y<47?{0:1/Math.expm1(target/k)}:{1:target/Math.log1p(1/(a+1))};
 });
}
window.CatGames.register("3-37","把两趟雪车开到黄线",plough);

})();
