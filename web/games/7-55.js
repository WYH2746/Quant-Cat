(()=>{
'use strict';
const {fmt,arr,mint,gold,pink,sketch,line,dot,caption,lab}=window.CatGames.parts["more-dock"];
function coverage(root,q,kit){
 let sample=[];
 lab(root,kit,[['k','点数 2 的指数',3,8,4]],[['again','重抽左边']],(s,a)=>{
  if(!a||a==='again')sample=arr(256,()=>[Math.random(),Math.random()]);
  const n=2**s.k,grid=[];let x=0,y=0;
  for(let i=0;i<n;i++){
   grid.push([x/256,y/256]);
   const bit=31-Math.clz32((i+1)&-(i+1));
   let v=128;for(let j=0;j<bit;j++)v^=v>>1;
   x^=128>>bit;y^=v;
  }
  const charts=[sample.slice(0,n),grid].map((pts,i)=>{
   const x=10+150*i,c=i?gold:mint;
   const filled=new Set(pts.map(([u,v])=>Math.floor(4*u)+4*Math.floor(4*v)));
   return arr(5,j=>line(x+j*32,8,x+j*32,136)+line(x,8+j*32,x+128,8+j*32)).join('')+
    pts.map(([u,v])=>dot(x+128*u,136-128*v,c,2)).join('')+caption(x+64,156,(i?'Sobol':'随机')+' 空 '+(16-filled.size)+' 格',c);
  });
  return [sketch(charts.join(''),166),'各取 '+n+' 个点。右侧按固定规律铺开，点之间并不独立。'];
 });
}
window.CatGames.register("7-55","铺满十六格",coverage);

})();
