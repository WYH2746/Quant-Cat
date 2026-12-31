(()=>{
'use strict';
const {amber,blue,mint,pink,dec,rect,pilot,dot,line,label,chart,result,bench}=window.CatGames.parts["more-math"];
function selfPower(root,q,kit){
 const chain=q.key==='3-31',base=chain?Math.exp(2):2;
 bench(root,kit,[['一起移动',0,['只动底数','只动指数','一起动']],['步长 h',2,['0.001','0.01','0.1','0.5']]],(mode,i)=>{
  const h=[.001,.01,.1,.5][i],u=chain?Math.log(base+h):base+h;
  const power=(mode===1?2:u)**(mode===0?2:u),delta=power-4;
  const boxes=[mode===1?2:u,mode===0?2:u].map((v,j)=>rect(19+114*j,28-24*j,102,36,[mint,amber][j],.2)+label(70+114*j,51-24*j,(j?'指数 ':'底数 ')+dec(v,5),[mint,amber][j])).join('');
  return result(chart(boxes+pilot(kit,4,244,26,32)+line(18,79,262,79)+rect(18,73,244*delta/6,12,mint)+dot(18+244*delta/6,79,5,amber),92),
   (chain?'x＝e²＋h，':'x＝2＋h，')+'h＝'+h+'。'+'<br>读数增加 '+dec(delta,6)+'，除以 h 得 '+dec(delta/h,5)+'。');
 });
}
window.CatGames.register("3-1","把底数和指数分开动",selfPower);
window.CatGames.register("3-31","换刻度看变化率",selfPower);

})();
