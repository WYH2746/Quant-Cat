(()=>{
'use strict';
const {clamp,near,round,fmt,fraction,anchor,call,put,gold,blue,mint,red,ink,button,reset,stat,tag,edit,drawing,register,delta}=window.CatGames.parts["math-play"];
register('6-66','调整两档期权的张数',()=>{
 const widths=[.5,1,1.5,2,2.5,3,4,5];
 let i=1,d=1;
 return {
  play(id){if(id[0]==='w')i=clamp(i+delta(id),0,widths.length-1);else d=clamp(d+delta(id),1,20)},
  view(){
   const w=widths[i],high=2*w/d,pay=s=>(call(s,50-w)-call(s,50+w))/d;
   const g=drawing(43,57,0,Math.max(1,high),115);g.axes();
   g.line(43,0,50,0,mint,2,'4 3');g.line(50,1,57,1,mint,2,'4 3');g.dot(50,0,mint);
   const knots=[43,50-w,50+w,57];knots.slice(1).forEach((x,j)=>g.line(knots[j],pay(knots[j]),x,pay(x),gold,3));
   g.text(50,0,'K',blue,'middle',13);g.text(49,1,'目标 1 币',mint,'end',4);
   return {image:g.svg(),info:stat('越过上档后收 '+tag(fmt(high)+' 币',near(high,1)?mint:gold),'两档相差 '+fmt(2*w)+' 币，每档 '+fraction(1,d)+' 张。'),
    controls:edit('w','半间距 ε',fmt(w),0,widths.length-1,i)+edit('d','张数分母',d,1,20,d)};
  }
 };
});
})();
