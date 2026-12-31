(()=>{
'use strict';
const {span,sum,change,yes,lock,label,btn,row,status,grid,restart,choose,nudge,board}=window.CatGames.parts["logic-play"];
const reports=[11,29,17,33,15];
function wages(sent,mode){
 const fixed=[13,26,19,30,17];
 const left=i=>sent[(i+4)%5];
 const pay=mode===-1?reports.map((x,i)=>x-sent[i]+left(i)):fixed;
 const out=pay.map((v,i)=>v+[sent[i]-left(i),sent[i]+left(i),-sent[i],2*sent[i]-left(i)][Math.max(mode,0)]);
 return {pay,out};
}
function circle(root,q,kit){
 const fixed=q.key==='2-17';
 board(root,()=>({sent:[2,5,4,3,1],pick:0,mode:fixed?-1:1}),s=>{
  const {pay,out}=wages(s.sent,s.mode),who='甲乙丙丁戊',j=s.pick,n=s.sent[j],recv=(j+1)%5;
  const bar=['',...span(5).map(i=>btn('cat'+i,kit.cat(i)+who[i],'lpPayCat',yes(i===j)))];
  return (fixed?'':row('报数公式',choose('how',['s＋a−b','s＋a＋b','s−a','s＋2a−b'],s.mode,'报数公式')))+
   grid(6,[...bar,'传出',...s.sent,'日薪',...pay,'报数',...out].map(x=>typeof x==='number'?'<span>'+x+'</span>':x),'lpPay')+
   nudge('inc','传出数',who[j]+'传给'+who[recv]+' '+n,n>-5,n<5)+
   status(fixed&&!s.changed?'改动传出的数，看看谁的日薪会变。':'总日薪 '+sum(pay)+' 币，报数之和 '+sum(out)+'。');
 },(s,id)=>{
  if(id.startsWith('cat'))return {...s,pick:+id.slice(3)};
  if(id.startsWith('how'))return {...s,mode:+id.slice(3)};
  const next=change(s.sent,s.pick,s.sent[s.pick]+(id==='inc1'?1:-1));
  if(fixed&&wages(next,-1).pay.some(x=>x<0))return s;
  return {...s,sent:next,changed:true};
 });
}
window.CatGames.register("2-17","传递数字",circle);
window.CatGames.register("2-44","验证报数公式",circle);

})();
