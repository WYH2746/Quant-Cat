(()=>{
'use strict';
const {clamp,round,num,range,plus,mint,gold,ice,pink,grid,ink,tip,win,line,dot,label,path,button,reset,controls,picture,registry,add,play,cool,cx,cy}=window.CatGames.parts["workshop-math"];
function mix(s,a,b){s.a=clamp(Math.round(a),-10,10);s.b=clamp(Math.round(b),-10,10)}
function stats(a,b){
 const variance=(a*a+b*b)/100;
 return {variance,rho:variance?a/(10*Math.sqrt(variance)):null};
}
const startIndex=Object.keys(registry).length;
add([56],'拖动系数点，让方差为 1、相关系数为 −0.8',()=>({a:6,b:4}),s=>{
 const {variance,rho}=stats(s.a,s.b),x=150+s.a*9,y=104-s.b*9,hit=s.a===-8&&Math.abs(s.b)===6;
 let svg=range(11).map(i=>line(60+18*i,14,60+18*i,194)+line(60,14+18*i,240,14+18*i)).join('');
 svg+=line(48,104,252,104,ice)+line(150,9,150,199,ice)+dot(150,104,'#2d7d8926',90,mint)+
  label(267,109,'a')+label(164,15,'b')+label(42,95,'−1')+label(251,95,'1')+label(130,194,'−1')+
  line(150,104,x,y,gold,2)+dot(x,y,gold,8);
 const note='Y ＝ '+tip(num(s.a/10)+'U'+plus(s.b/10)+'V')+'<br>方差 '+num(variance)+'，相关系数 '+(rho==null?'未定义':num(rho,2))+(hit?win('　吻合'):'');
 return {svg,h:210,note,buttons:controls(button('flip','反转 V 的系数',{off:!s.b}),reset())};
},s=>s.b=-s.b,(s,x,y)=>mix(s,(x-150)/9,(104-y)/9),(s,x,y)=>mix(s,s.a+x,s.b+y));

// Elementary row operations on the two matrices. Reordering the inputs
// changes the pivot, not the rank.
 for(const game of registry.slice(startIndex))window.CatGames.register('3-'+game.n,game.name,(root,q,kit)=>play(root,q,kit,game));
})();
