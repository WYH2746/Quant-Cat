(()=>{
'use strict';
const {fmt,arr,mint,gold,pink,sketch,line,curve,roll,lab}=window.CatGames.parts["more-dock"];
function counterWind(root,q,kit){
 const paired=q.n===54;
 let mode='same',z=[],w=[];
 lab(root,kit,paired?[]:[['r','相关系数',-1,1,0,.1]],paired?[['same','照搬'],['opposite','逐项取反'],['fresh','独立抽'],['wind','换一阵风']]:[['wind','重新抽样']],(s,a)=>{
  if(!a||a==='wind'){z=arr(18,roll);w=arr(18,roll)}
  else if(paired)mode=a;
  const r=paired?(mode==='same'?1:mode==='fresh'?0:-1):s.r;
  const mate=z.map((v,i)=>v*r+w[i]*Math.sqrt(1-r*r));
  const mean=z.map((v,i)=>(v+mate[i])/2);
  const series=[z,mate,mean].map(row=>{
   let sum=0;
   return paired?[0,...row.map(v=>sum+=v)]:row;
  });
  const scale=47/Math.max(1,...series.flat().map(Math.abs));
  return [sketch(line(12,57,288,57)+series.map((row,k)=>curve(row.map((v,i)=>[12+276*i/(row.length-1),57-scale*v]),[pink,mint,gold][k],k===2?3:2)).join(''),113),
   paired?'金线是两条累计冲击的平均。'+(r===-1?'冲击能抵消，非线性收益未必完全抵消。':r===1?'两条路完全重合。':'两条路各走各的。'):
    '两组模拟各有 16 的方差。金线是配对平均，理论方差为 '+fmt(8*(1+r))+'。',paired?mode:null];
 });
}
window.CatGames.register("7-25","配对平均",counterWind);
window.CatGames.register("7-54","让风向相反",counterWind);

})();
