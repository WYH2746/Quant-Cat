(()=>{
'use strict';
const {clamp,fmt,btn,head,note,cells,step,targets,run}=window.CatGames.parts["workshop-fin"];
function settlement(s){
 const interest=10*(s.save-s.borrow)/100;
 return head('例：提前一年结算，收付各占一半')+
  step('save','收 10 币存入',s.save,s.save+'%',0,12,2)+step('borrow','付 10 币借入',s.borrow,s.borrow+'%',0,12,2)+
  cells(['存款到期收',fmt(10+s.save/10)],['借款到期还',fmt(10+s.borrow/10)])+
  note('比起到期才结算，平均'+(interest?'净'+(interest>0?'多收 ':'少收 ')+fmt(Math.abs(interest)/2)+' 币':'不增不减')+'。');
}
function experiment(n){switch(n){
  case 72:return ['存款和补款',{save:4,borrow:4},settlement];
}}
for(const n of [72]){
 const [name]=experiment(n);
 window.CatGames.register('6-'+n,name,(root,q,kit)=>run(root,n,kit,experiment));
}
})();
