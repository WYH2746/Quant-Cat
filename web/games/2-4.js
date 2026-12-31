(()=>{
'use strict';
const {span,toggle,yes,lock,label,btn,row,status,grid,restart,board}=window.CatGames.parts["logic-play"];
const dates=[[3,1],[3,2],[3,3],[4,1],[4,4],[5,2],[5,3],[5,4],[5,5]];
function dateKeep(still,step){
 const same=(i,k)=>still.filter(j=>dates[j][k]===dates[i][k]);
 return still.filter(i=>step===0?same(i,0).length>1&&same(i,0).every(j=>same(j,1).length>1):same(i,step===1?1:0).length===1);
}
function calendar(root){
 const lines=['甲说，我猜不到，也确定乙猜不到。','乙说，那我知道是哪天了。','甲说，现在我也知道了！'];
 const wrong=['5 日只出现一次。知道月份的甲能排除乙拿到 5 日吗？','乙只知道几号，同一天还有几个月可选？','甲只知道月份，这个月还剩几天？'];
 board(root,()=>({still:span(9),out:[],step:0,msg:''}),s=>{
  const done=s.step===3;
  return status(done?'只剩 '+dates[s.still[0]].join(' 月 ')+' 日。':lines[s.step])+
   [3,4,5].map(m=>grid(6,['<b>'+m+' 月</b>',...span(5).map(d=>{
    const i=dates.findIndex(([a,b])=>a===m&&b===d+1);
    return i===-1?'':btn('date'+i,(d+1)+' 日',s.out.includes(i)||!s.still.includes(i)?'lpOff':done?'lpKept':'','style="grid-column:'+(d+2)+'" '+yes(s.out.includes(i))+' '+lock(done||!s.still.includes(i))+' '+label(m+' 月 '+(d+1)+' 日'));
   })],'lpDate')).join('')+
   (s.msg?status(s.msg):'')+row(done?'':'点日期划掉',done?'':btn('check','核对','gameGo'),restart());
 },(s,id)=>{
  if(id!=='check')return {...s,out:toggle(s.out,+id.slice(4)),msg:''};
  const keep=dateKeep(s.still,s.step);
  if(s.still.some(i=>keep.includes(i)===s.out.includes(i)))return {...s,msg:wrong[s.step]};
  return {still:keep,step:s.step+1,out:[],msg:''};
 });
}
window.CatGames.register("2-4","排查靠岸日期",calendar);

})();
