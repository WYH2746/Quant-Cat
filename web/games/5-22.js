(()=>{
'use strict';
const {fmt,arr,mint,gold,pink,sketch,line,dot,caption,roll,lab}=window.CatGames.parts["more-dock"];
function commonTime(root,q,kit){
 const known=q.n===22;
 let noise=arr(5,roll);
 lab(root,kit,known?[['t','预测时刻',2,10,4],['h','已知潮位',-3,3,1.5,.5]]:[['s','第一枚章',1,10,2],['t','第二枚章',1,10,5]],known?[['sample','换一批潮位']]:[],(s,act)=>{
  if(act==='sample')noise=arr(5,roll);
  const x=t=>24+25*t;
  if(known){
   const dt=s.t-2,values=noise.map(z=>s.h+z*Math.sqrt(dt)),scale=41/Math.max(4,...values.map(Math.abs)),y=h=>54-h*scale;
   const art=line(16,y(0),288,y(0))+line(x(2),9,x(2),100)+line(x(s.t),9,x(s.t),100)+values.map(h=>line(x(2),y(s.h),x(s.t),y(h))+dot(x(s.t),y(h),mint)).join('')+
    line(x(2),y(s.h),x(s.t),y(s.h),gold,2.5)+dot(x(2),y(s.h),gold,5)+caption(150,118,'第 2 小时之后再过 '+dt+' 小时');
   return [sketch(art,125),'黄线是预测均值 '+fmt(s.h)+'。绿点是五次模拟读数，只有后 '+dt+' 小时会增加不确定性。'];
  }
  const a=Math.min(s.s,s.t),b=Math.max(s.s,s.t);
  return [sketch([s.s,s.t].map((t,i)=>line(x(0),20+37*i,x(t),20+37*i,gold,9)+line(x(0),20+37*i,x(a),20+37*i,mint,9)+caption(x(t),40+37*i,t+' 分')).join(''),83),
   '绿色的 '+a+' 分钟两次都经历了。其余 '+(b-a)+' 分钟只计一次。相关系数约 '+fmt(Math.sqrt(a/b),3)+'。'];
 },(x,y)=>[known?'t':y<41?'s':'t',(x-24)/25]);
}
window.CatGames.register("5-22","从已知潮位再出发",commonTime);
window.CatGames.register("5-64","重叠的潮时",commonTime);

})();
