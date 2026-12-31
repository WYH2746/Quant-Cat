(()=>{
'use strict';
const {clamp,near,round,fmt,pair,fraction,anchor,gold,blue,mint,red,ink,button,reset,stat,tag,edit,drawing,register,at,delta}=window.CatGames.parts["math-play"];
const loss=a=>(a-2)**2+(2*a-3)**2+(3*a-6)**2;
register('3-23','拖动直线拟合三个点',()=>{
 let k=14,best=loss(1);
 function set(n){k=clamp(n,0,35);best=Math.min(best,loss(k/14))}
 return {
  drag(x,y){const r=at(x,0,3.5);if(r>.1)set(Math.round(at(1-y,0,8,13,152)*14/r))},
  play(id){set(k+delta(id))},
  view(){
   const a=k/14,g=drawing(0,3.5,0,8,152);g.axes();g.line(0,0,3,3*a,mint,3);
   [2,3,6].forEach((v,i)=>{const x=i+1;g.line(x,v,x,x*a,red,4);g.dot(x,v,blue);g.text(x,v,pair([x,v]),blue,'middle',v<x*a?18:-11)});
   g.dot(3,3*a,gold,6);
   return {image:g.svg(),info:stat('纵向误差平方和 '+tag(fmt(loss(a))),near(loss(a),best)?'':'目前最低 '+fmt(best)),controls:edit('s','斜率',fraction(k,14),0,35,k)};
  }
 };
});
})();
