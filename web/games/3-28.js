(()=>{
'use strict';
const {clamp,round,num,mint,gold,ice,pink,grid,ink,pair,tip,line,dot,label,path,button,reset,adjust,controls,picture,registry,add,play,cool,cx,cy}=window.CatGames.parts["workshop-math"];
const loss=(b,x,y)=>4*x*x+2*b*x*y+9*y*y;
function probe(s,x,y){s.x=clamp(Math.round(x),-4,4);s.y=clamp(Math.round(y),-3,3)}
const startIndex=Object.keys(registry).length;
add([28],'拖动光点找损失不为正的位置',()=>({x:1,y:1,b:4}),s=>{
 const X=x=>150+x*30,Y=y=>108-y*30;
 let svg=line(20,108,280,108,ice)+line(150,9,150,207,ice)+label(290,112,'x')+label(167,17,'y');
 for(let y=-3;y<=3;y++)for(let x=-4;x<=4;x++){
  const v=loss(s.b,x,y);
  svg+=dot(X(x),Y(y),x===0&&y===0?ink:v<0?pink:v===0?gold:'#39788b',v<=0?6:4,v<=0?ice:ink);
 }
 svg+=dot(X(s.x),Y(s.y),'none',11,gold);
 const v=loss(s.b,s.x,s.y),zero=!s.x&&!s.y;
 const note=zero?'题目不检查原点。':'Q'+pair(s.x,s.y)+' ＝ '+tip(num(v))+(v<=0?'，找到反例！':'，找使 Q≤0 的点');
 return {svg,h:216,note,buttons:controls(adjust('b','b',s.b,-8,8),button('flip','反转 b',{off:!s.b}))};
},(s,k)=>s.b=k==='flip'?-s.b:clamp(s.b+(k==='b+'?1:-1),-8,8),
 (s,x,y)=>probe(s,(x-150)/30,(108-y)/30),(s,x,y)=>probe(s,s.x+x,s.y+y));

// Choose the coefficients independently. A correct variance is a circle;
// the second constraint picks two points because ±V have the same law.
 for(const game of registry.slice(startIndex))window.CatGames.register('3-'+game.n,game.name,(root,q,kit)=>play(root,q,kit,game));
})();
