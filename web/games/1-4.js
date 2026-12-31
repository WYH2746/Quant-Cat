(()=>{
'use strict';
const {span,toggle,yes,lock,label,btn,row,status,grid,restart,board}=window.CatGames.parts["logic-play"];
function coinReports(root){
 const pairs=['正正','正反','反正','反反'];
 board(root,()=>({out:[],check:false}),s=>{
  const remaining=4-s.out.length;
  const note=!s.check?'划掉与船长的话矛盾的结果。':s.out.some(i=>i!==3)?'出现过正面，哪怕只有一次，也得保留。':!s.out.includes(3)?'还留着一次正面都没出现的结果。':'剩下 3 种等可能的结果，只有 1 种是正正。';
  return grid(4,pairs.map((p,i)=>btn('pair'+i,p.split('').map(c=>'<span>'+c+'</span>').join(''),'lpPair '+(s.out.includes(i)?'lpOff':''),yes(s.out.includes(i))+' '+label(p+(s.out.includes(i)?'，已划掉':'')))))+
   status(note)+row('还剩 '+remaining+' 种',btn('verify','核对','gameGo'),restart());
 },(s,id)=>id==='verify'?{...s,check:true}:{out:toggle(s.out,+id.slice(4)),check:false});
}
window.CatGames.register("1-4","筛选硬币结果",coinReports);

})();
