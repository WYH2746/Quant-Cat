(()=>{
'use strict';
const {fmt,arr,mint,gold,pink,sketch,line,caption,lab}=window.CatGames.parts["more-dock"];
function rejection(root,q,kit){
 let mode='positive',samples=[];
 lab(root,kit,[],[['positive','保留正号'],['coin','独立抛硬币'],['draw','抽 500 个']],(_,a)=>{
  if(a==='draw'){
   samples=arr(500,()=>{
    let x;do{x=-Math.log(1-Math.random())}while(Math.random()>Math.exp(-((x-1)**2)/2));
    return [x,Math.random()<.5?-1:1];
   });
  }else if(a)mode=a;
  const counts=Array(24).fill(0);let neg=0;
  for(const [x,sign] of samples){
   const v=mode==='coin'?x*sign:x;
   if(v<0)neg++;
   counts[Math.max(0,Math.min(23,Math.floor(12+v*3)))]++;
  }
  const scale=79/Math.max(1,...counts);
  const scene=line(150,4,150,92)+line(6,92,294,92)+counts.map((n,i)=>n?line(12+i*12,92,12+i*12,92-scale*n,i<12?pink:mint,10):'').join('');
  return [sketch(scene+caption(78,114,'负数 '+neg,pink)+caption(222,114,'正数 '+(samples.length-neg),mint),122),
   samples.length?'切换符号规则时，使用同一批已接受的数。':'抽取候选值，直到有 500 个通过筛选。',mode];
 });
}
window.CatGames.register("7-52","补上钟形曲线的左半边",rejection);

})();
