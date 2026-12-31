(()=>{
'use strict';
const {seq,value,btn,selected,label,grid,head,status,reg,reflection,xx,yy,water,tideStatus}=window.CatGames.parts["workshop-prob"];
reg(['4-20','4-59'],'鱼饵离靶心有多远',id=>({n:id==='4-20'?2:5,slot:-1,seen:[]}),(s,id)=>{
 const n=s.n,placed=s.slot>=0,small=n===2;
 const tiles=seq(n+1).map(i=>{
  const trial=placed?(i===s.slot?n+1:i+(i<s.slot?1:0)):0;
  const text=trial?String(trial):'＋';
  return btn('slot:'+i,text,'wpPlace',selected(i===s.slot)+' '+label('把最后一投排在从近到远第 '+(i+1)+' 位'));
 }).join('');
 const hits=s.seen.filter(i=>i>0).length;
 const note=placed?'第 '+(n+1)+' 投比第 1 投'+(s.slot?'远':'近')+'。'+(s.seen.length===n+1?(n+1)+' 个位置都试过，较远的有 '+hits+' 个。':''):'';
 const before='<div class="wpRankHint">第 1 投<i></i>'+(small?'第 2 投':'其余 '+(n-1)+' 投')+'</div>';
 return {body:head('把第 '+(n+1)+' 投放在哪儿？','近 → 远')+(!placed?before:'')+grid(n+1,tiles,'wpRanks'+(placed?' placed':'')),note,undo:false,
  tools:small?'':btn('size:5','前 5 投','gameQuiet',selected(n===5))+btn('size:6','前 6 投','gameQuiet',selected(n===6))+btn('size:7','前 7 投','gameQuiet',selected(n===7))};
},(s,op,i)=>{
 if(op==='size'){s.n=i;s.slot=-1;s.seen=[]}
 if(op==='slot'){s.slot=i;if(!s.seen.includes(i))s.seen.push(i)}
});
})();
