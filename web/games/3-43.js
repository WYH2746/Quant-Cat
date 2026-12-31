(()=>{
'use strict';
const {clamp,near,round,fmt,fraction,anchor,gold,blue,mint,red,ink,button,reset,stat,tag,edit,drawing,register,at,delta}=window.CatGames.parts["math-play"];
register('3-43','移动锚，缩短锚绳',()=>{
 let a=0,b=0,best=35/6;
 function set(x,y){a=clamp(x,-21,56);b=clamp(y,-7,35);best=Math.min(best,anchor(a/7,b/7).length)}
 return {
  drag(x,y){set(Math.round(at(x,-21,56)),Math.round(at(1-y,-7,35,13,174)))},
  play(id){if(id[0]==='x')set(a+delta(id),b);else set(a,b+delta(id))},
  view(){
   const {x,y,z,length}=anchor(a/7,b/7),g=drawing(-3,8,-1,5,174);
   for(let j=-3;j<=8;j++)g.line(j,-1,j,5,'#22476c',1);
   for(let i=-1;i<=5;i++)g.line(-3,i,8,i,'#22476c',1);
   g.axes();g.line(0,0,x,y,gold,2.5,'4 3');g.dot(0,0,blue);g.text(-.3,0,'原点',blue,'end',4);
   g.dot(x,y,gold,7);g.text(8,5,'俯视图',blue,'end',6);
   return {image:g.svg(),info:stat('锚绳 '+tag(fmt(length,4))+'　高度 z＝'+fmt(z),near(length,best)?'':'最短记录 '+fmt(best,4)),
    controls:edit('x','x',fraction(a,7),-21,56,a)+edit('y','y',fraction(b,7),-7,35,b)};
  }
 };
});
})();
