(()=>{
'use strict';
const {yes,lock,label,btn,row,status,restart,nudge,svg,board}=window.CatGames.parts["logic-play"];
function theft(n,grab){
 // Passing once does not remove the lead cat from a later round.
 const safe=n%2===1;
 if(grab)return safe?'你戴到最后。':'下一只猫抢走金冠，你变成了木偶。';
 return safe&&n>1?'第二只猫抢走金冠，安全戴到最后。':'这一轮没人抢，金冠留在木偶头上。';
}
function crown(root,q,kit){
 const crownIcon=svg('<path d="M5 10L30 26L49 3L69 26L94 10L84 49H15Z" fill="#ffce56" stroke="#6c452a" stroke-width="4"/><path d="M18 40H82" stroke="#fff9bd" stroke-width="6"/><path d="M49 12L57 23L49 34L41 23Z" fill="#ff6f63"/>','0 0 100 54');
 board(root,()=>({n:17,grab:null}),s=>{
  const win=s.n%2===1,hold=s.grab===null?0:s.grab?win?1:2:win&&s.n>1?2:0;
  const display=['木偶','你','第二只'].slice(0,s.n>1?3:2).map((who,i)=>{
   const lost=i===0||i===1&&s.grab&&!win;
   return '<div class="lpRoyal '+(lost?'lpPuppet':'')+'">'+(i===hold?crownIcon:'')+kit.cat([3,0,1][i])+(i===1&&lost?'变成木偶':who)+'</div>';
  }).join('');
  return nudge('size','排队的猫','队里有 '+s.n+' 只猫',s.n>1,s.n<17)+'<div class="lpCourt">'+display+'</div>'+
   row(btn('take','抢金冠','',yes(s.grab===true)),btn('pass','这次不抢','',yes(s.grab===false)))+
   status(s.grab===null?'你排在第一，其他猫都按规则决定。':theft(s.n,s.grab));
 },(s,id)=>id.startsWith('size')?{n:s.n+(id==='size1'?1:-1),grab:null}:{...s,grab:id==='take'});
}
window.CatGames.register("2-2","抢金冠",crown);

})();
