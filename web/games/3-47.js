(()=>{
'use strict';
const {amber,blue,mint,pink,dec,seq,line,label,chart,trace,result,bench}=window.CatGames.parts["more-math"];
function mast(root,q,kit){
 const wind=q.key==='3-48';
 const knobs=wind?[['恒定偏移 c',0,-2,5,.5],['起始摆幅',2,.5,3,.5]]:[['衰减率 a',.5,0,2,.25],['角频率 b',1,0,4,.25]];
 bench(root,kit,knobs,(x,y)=>{
  const center=wind?x:0,amp=wind?y:1,a=wind?1:x,b=wind?2:y;
  const pos=t=>center+amp*Math.exp(-a*t)*Math.cos(b*t);
  const map=v=>wind?74-v*9:53-v*45;
  const ok=wind?5*x===15:a===1&&b===2;
  return result((wind?'':'<div class="mmFormula">试 y＝exp(−at) cos(bt)</div>')+
   chart(line(8,map(center),272,map(center),blue)+trace(u=>[8+264*u,map(pos(6*u))])+trace(u=>[8+264*u,map(center-amp*Math.exp(-a*6*u))],mint),wind?124:106),
   wind?'把 H(t) 整体平移后，方程左边变成 '+dec(5*x)+'。':ok?'把 r＝−a＋bi 代入 r²＋2r＋5，恰好得零。':'取 r＝−a＋bi，r²＋2r＋5＝'+dec(a*a-b*b-2*a+5)+(2*b*(1-a)>=0?'＋':'')+dec(2*b*(1-a))+'i。',ok);
 });
}
window.CatGames.register("3-47","调出桅杆的摆动",mast);
window.CatGames.register("3-48","找恒风下的新平衡点",mast);

})();
