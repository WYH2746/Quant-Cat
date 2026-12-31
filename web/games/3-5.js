(()=>{
'use strict';
const {amber,blue,mint,pink,dec,seq,rect,dot,line,label,chart,trace,result,bench}=window.CatGames.parts["more-math"];
function strips(root,q,kit){
 const [a,b,fn,unit]=({
  '3-5':[0,1,x=>x*Math.exp(x),'光能'],
  '3-6':[0,2,x=>2*x/(1+x*x),'吨'],
  '3-34':[1,Math.E,Math.log,'克'],
  '3-35':[0,Math.PI/4,x=>1/Math.cos(x),'光能']
 })[q.key];
 const individual=new Map();
 let preset=0,parts=0,last=0;
 const scale=92/Math.max(...seq(101,i=>fn(a+(b-a)*i/100)));
 bench(root,kit,[['等分',4,2,60,1,' 段'],['取样位置',0,['左端','中点','右端']]],(n,which)=>{
  if(which>=0||n!==parts){
   if(which>=0){individual.clear();preset=which}
   else if(parts!==n){
    const lastOffset=individual.get(last);
    last=Math.min(last,n-1);individual.clear();individual.set(last,lastOffset);
   }
   parts=n;
  }
  const w=(b-a)/n;let sum=0;
  const blocks=seq(n,i=>{
   const point=individual.get(i)??preset/2;
   const x=a+w*(i+point),h=fn(x);sum+=w*h;
   return rect(8+264*i/n,100-scale*h,264/n-.8,h*scale,i%2?mint:blue,.45)+dot(8+264*(i+point)/n,100-scale*h,individual.has(i)?4:2.7,individual.has(i)?pink:mint);
  }).join('');
  return result(chart(line(8,100,272,100)+blocks+trace(t=>[8+264*t,100-scale*fn(a+(b-a)*t)])),
   (individual.size?'第 '+(last+1)+' 段取样于 '+dec(a+w*(last+individual.get(last)),4):'每段宽约 '+dec(w,4))+(q.key==='3-35'?' 弧度':'')+'，'+n+' 段合计约 '+dec(sum,5)+' '+unit+'。');
 },(x,y,[n])=>{
  const at=Math.min(n,Math.max(0,(x-8)*n/264));
  last=Math.min(n-1,Math.floor(at));
  individual.set(last,at-last);
  return {1:-1};
 });
}
window.CatGames.register("3-5","沿水道分段收光",strips);
window.CatGames.register("3-6","给堤坝分段称重",strips);
window.CatGames.register("3-34","分段收集灯沙",strips);
window.CatGames.register("3-35","把转角切成小段",strips);

})();
