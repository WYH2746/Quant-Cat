(()=>{
'use strict';
const {clamp,round,num,range,plus,mint,gold,ice,pink,grid,ink,tip,line,dot,label,path,cat,button,reset,controls,picture,registry,add,play,cool,cx,cy,velocity}=window.CatGames.parts["workshop-math"];
const vx=x=>150+37*x,vy=y=>88-32*y;
const startIndex=Object.keys(registry).length;
add([10],'拖动速度箭头',()=>({x:0,y:0}),(s,n,kit)=>{
 const a=vx(s.x),b=vy(s.y);
 let svg=range(7).map(i=>line(vx(i-3),24,vx(i-3),152)+label(vx(i-3),171,num(i-3))).join('')+
  range(5).map(i=>line(39,vy(i-2),261,vy(i-2))+label(18,vy(i-2)+5,num(i-2))).join('')+
  line(39,88,261,88,ice)+line(150,24,150,152,ice)+label(279,93,'x')+label(150,16,'y');
 svg+=line(150,88,a,88,mint,3)+line(a,88,a,b,pink,3)+line(150,88,a,b,gold,2)+dot(a,b,gold,8)+cat(kit,150,84,21);
 const note=s.x||s.y?'横速 '+num(s.x)+'，纵速 '+num(s.y)+'<br>每秒变化 '+num(4*s.x)+plus(6*s.y)+' ＝ '+tip(num(4*s.x+6*s.y)):'横速 0，纵速 0';
 return {svg,h:178,note,buttons:controls(button('x','只动 x'),button('y','只动 y'),button('both','同时动'))};
},(s,k)=>velocity(s,k==='y'?0:3,k==='x'?0:-1),
 (s,x,y)=>velocity(s,(x-150)/37,(88-y)/32),(s,x,y)=>velocity(s,s.x+x,s.y+y));
 for(const game of registry.slice(startIndex))window.CatGames.register('3-'+game.n,game.name,(root,q,kit)=>play(root,q,kit,game));
})();
