(()=>{
'use strict';
const {total,roll,round,pct,action,go,row,say,off,undo,dock}=window.CatGames.parts["more-prob"];
function lineage(root,q){
 const echo=q.key==='4-60',unit=echo?'拍':'代';
 const offspring=echo?[0,1,2,3]:[0,2,2,2];
 let track=[1],prob=[0],pending=[];
 const advance=()=>{
  const p=prob.at(-1);
  prob.push(total(offspring.map(n=>p**n))/4);
  track.push(total(pending));pending=[];
 };
 dock(root,()=>{
  const n=track.at(-1),step=track.length-1;
  const totalKids=total(pending);
  const current=echo?n+' 道回声':n+' 条鱼';
  const trace=track.map((count,i)=>'<span class="mpCol"><i style="height:'+Math.min(44,44*count/Math.max(...track))+'px"></i>'+count+'</span>').join('');
  const remaining=n-pending.length;
  const explain=step===10&&n?'本次追踪到第 10 '+unit+'。':!n?(echo?'已经安静。':'鱼群已消失。'):pending.length?'已留下 '+totalKids+(echo?' 道回声':' 条小鱼')+'，还有 '+remaining+(echo?' 道':' 条')+' 没分配。':'给'+(echo?'每道回声':'每条鱼')+'分配后代，或随机推进。';
  return '<div class="mpHistory">'+trace+'</div>'+say(explain)+
   (n&&step<10?row(...[...new Set(offspring)].map(i=>action(i,'留 '+i)),go('next',pending.length?'随机补齐':'随机推进')):'')+
   row(action('undo','撤销',undefined,off(!step&&!pending.length)),action('clear','重新开始'))+
   (step?say('第 '+step+' '+unit+'有 '+current+'。<br>按题中概率，到这时已消失的概率是 '+pct(prob.at(-1))+'。'):'');
 },k=>{
  if(k==='clear'){track=[1];prob=[0];pending=[];return}
  if(k==='undo'){
   if(pending.length)pending.pop();
   else if(track.length>1){track.pop();prob.pop()}
   return;
  }
  if(k==='next')while(pending.length<track.at(-1))pending.push(offspring[roll(4)]);
  else pending.push(+k);
  if(pending.length===track.at(-1))advance();
 });
}
window.CatGames.register("4-24","控制鱼群的下一代",lineage);
window.CatGames.register("4-60","搭一棵回声树",lineage);

})();
