(()=>{
'use strict';
const {span,sum,toggle,yes,lock,label,btn,row,status,grid,restart,choose,board,cards}=window.CatGames.parts["logic-play"];
function inventory(missing){
 const rest=cards.filter(i=>!missing.includes(i)),total=sum(rest);
 return [[total,sum(rest.map(i=>i*i))],[total,total/rest.length],[total,rest.length],[Math.min(...rest),Math.max(...rest)]];
}
function sameResult(missing,k){
 const tag=inventory(missing)[k].join();
 return cards.flatMap(i=>cards.filter(j=>j>i).map(j=>[i,j])).filter(v=>inventory(v)[k].join()===tag);
}
function missing(root,q){
 const test=q.key==='2-61';
 board(root,()=>({hidden:[],mode:1}),s=>{
  const {hidden,mode}=s,full=hidden.length===2,values=inventory(hidden),[a,b]=values[0];
  const selectors=['和、平方和','和、平均值','和、个数','最小值、最大值'];
  const title=test?row('用 12 个号试',choose('stats',selectors,mode,'记录哪两项')):'';
  let msg='点两张船牌，假设它们丢了。';
  if(full&&test){
   const cases=sameResult(hidden,mode),other=cases.find(v=>v.some(x=>!hidden.includes(x)));
   msg=other?'缺 '+other.join(' 和 ')+'，记录也相同。共有 '+cases.length+' 种可能。':'这次的记录只对应一对缺号。';
  }
  if(full&&!test)msg=a===65&&b===553?'两项都对上了。':a===65?'和对了，平方和还没对上。':'剩下的号码之和还不是 65。';
  return title+grid(6,cards.map(i=>btn('card'+i,i,hidden.includes(i)?'lpOff':'',yes(hidden.includes(i)))))+
   row(test?selectors[mode]+'　'+values[mode].map(x=>Number(x.toFixed(3))).join('，'):'和 '+a+'　平方和 '+b,restart())+status(msg);
 },(s,id)=>id.startsWith('stats')?{...s,mode:+id.slice(5)}:{...s,hidden:toggle(s.hidden,+id.slice(4)).slice(-2)});
}
window.CatGames.register("2-22","找回船牌",missing);
window.CatGames.register("2-61","试记货单",missing);

})();
