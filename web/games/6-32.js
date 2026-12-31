(()=>{
'use strict';
const {clamp,fmt,signed,btn,row,head,note,cells,step,targets,run}=window.CatGames.parts["workshop-fin"];
function duration(s){
 const dy=(s.rate-3)/100;
 const linear=100-400*dy,bow=1000*dy*dy;
 return head('债价从 100 币出发')+step('rate','收益率',s.rate,s.rate+'%',0,6,.5)+
  row(btn('flip','试试反方向',!dy?'disabled':''),btn('curve:'+(1-s.curve),'加上凸性','aria-pressed="'+!!s.curve+'"'))+
  cells(['久期影响',signed(linear-100)],['凸性修正',s.curve?signed(bow):'未计入'],['估计价格',fmt(linear+s.curve*bow,3)])+
  (dy&&s.curve?note('反向变动同样多，凸性仍加回 '+fmt(bow,3)+' 币。'):'');
}
function experiment(n){switch(n){
  case 32:return ['让收益率转向',{rate:3,curve:0},duration];
}}
for(const n of [32]){
 const [name]=experiment(n);
 window.CatGames.register('6-'+n,name,(root,q,kit)=>run(root,n,kit,experiment));
}
})();
