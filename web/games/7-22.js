(()=>{
'use strict';
const {fmt,arr,mint,gold,pink,sketch,line,dot,curve,caption,lab}=window.CatGames.parts["more-dock"];
function normalize(root,q,kit){
 if(q.n===26){
  lab(root,kit,[['center','先减去',0,6,0,.5],['scale','再除以',.5,4,1,.5]],[],s=>{
   const mean=(3-s.center)/s.scale,sd=2/s.scale,z=(7-s.center)/s.scale;
   const k=126/Math.max(3,Math.abs(z),Math.abs(mean-sd)),x=v=>150+k*v;
   return [sketch(line(12,48,288,48)+line(x(-1),48,x(1),48,'#497995',15)+line(x(mean-sd),48,x(mean+sd),48,mint,5)+dot(x(mean),48,mint,6)+dot(x(z),48,gold,6)+caption(150,18,'均值 '+fmt(mean)+'　标准差 '+fmt(sd))+caption(150,82,'原来的 7 → '+fmt(z),gold)),
    (mean===0&&sd===1)?'对齐了！金点比新均值高两个标准差。':'让绿色的均值左右各一个标准差，正好盖住蓝色的 [−1, 1]。'];
  });return;
 }
 // Quantiles for the central 98% of the standard normal, found by
 // bisection on the normal CDF (Abramowitz & Stegun approximation).
 const cdf=z=>{
  const u=1/(1+.2316419*Math.abs(z));
  const tail=Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)*u*(.31938153+u*(-.356563782+u*(1.781477937+u*(-1.821255978+1.330274429*u))));
  return z<0?tail:1-tail;
 };
 lab(root,kit,[['p','百分位',1,99,50],['sd','放大倍数',1,9,1]],[],s=>{
  let lo=-4,hi=4;
  for(let j=0;j<24;j++){const z=(lo+hi)/2;if(cdf(z)<s.p/100)lo=z;else hi=z}
  const z=(lo+hi)/2,f=t=>80-70*Math.exp(-t*t/2);
  const points=arr(121,i=>[12+i*2.3,f(i/20-3)]);
  return [sketch(points.filter(p=>p[0]<=150+46*z).map(p=>line(p[0],80,...p,'#307887',2.5)).join('')+curve(points)+line(150+46*z,80,150+46*z,f(z),gold,3)+caption(150,102,'标准分位 '+fmt(z,3)+' → 潮位 '+fmt(12+s.sd*z,3),gold),113),
   '左边面积占 '+s.p+'%。把标准正态放大 '+s.sd+' 倍再加 12，方差变成 '+s.sd**2+'。'];
 },x=>['p',100*cdf((x-150)/46)]);
}
window.CatGames.register("7-22","把百分位映到潮位",normalize);
window.CatGames.register("7-26","校准样本刻度",normalize);

})();
