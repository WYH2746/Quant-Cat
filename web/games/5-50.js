(()=>{
'use strict';
const {fmt,arr,mint,gold,pink,sketch,line,curve,roll,lab}=window.CatGames.parts["more-dock"];
function generator(root,q,kit){
 let mode='repeat',sample=[];
 lab(root,kit,[],[['repeat','复用同一个数'],['fresh','每段独立抽'],['again','重抽']],(_,a)=>{
  if(a&&a!=='again')mode=a;
  if(!a||a==='again')sample=arr(7,()=>arr(6,roll));
  const paths=sample.map(row=>{
   let h=0;
   return [0,...row.map((v,i)=>mode==='repeat'?row[0]*Math.sqrt(i+1):(h+=v))];
  });
  const m=Math.max(1,...paths.flat().map(Math.abs));
  return [sketch(line(10,60,287,60)+paths.map((path,i)=>curve(path.map((v,t)=>[12+45*t,60-v*53/m]),[mint,gold,pink,'#8bb6ff'][i%4])).join(''),120),
   mode==='repeat'?'这里用 √t × Z。单看每个时刻都对，但第一次的方向决定了后面每一步。':'每一段都重新抽标准正态数，再累加。上一步涨，下一步也能跌。',mode];
 });
}
window.CatGames.register("5-50","潮位发生器验收",generator);

})();
