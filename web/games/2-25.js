(()=>{
'use strict';
const {span,sum,change,yes,lock,btn,row,status,grid,restart,svg,colors,board}=window.CatGames.parts["logic-play"];
function flags(root){
 board(root,()=>span(5).fill(0),s=>{
  const fail=s.findIndex(n=>n>=3);
  const bays=s.map((n,i)=>{
   const art=svg('<path d="M12 5V92" stroke="#fbe5b8" stroke-width="6"/><path fill="'+colors[i]+'" d="M16 10H94L68 37L94 65H16Z"/>');
   return btn('flag'+i,art+'红蓝黄绿紫'[i]+'<b>'+n+' 面</b>','lpFlag',lock(fail>=0)+' '+yes(i===fail));
  });
  return grid(5,bays)+status(fail<0?'已拿 '+sum(s)+' 面。同色不到 3 面，最多能拿几面？':'第 '+sum(s)+' 面旗让'+'红蓝黄绿紫'[fail]+'旗凑齐了 3 面。');
 },(s,id)=>change(s,+id.at(-1),s[+id.at(-1)]+1),true);
}
window.CatGames.register("2-25","取船旗",flags);

})();
