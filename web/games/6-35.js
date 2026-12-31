(()=>{
'use strict';
const {clamp,fmt,btn,head,note,cells,step,targets,run}=window.CatGames.parts["workshop-fin"];
function weighted(s){
 const low=s.low/10,high=s.high/10,weight=high/(high+low),forward=80*(1-weight)+120*weight;
 return head('例：两种终价各占一半')+step('low','终价 80 的 D',s.low,fmt(low),6,10)+step('high','终价 120 的 D',s.high,fmt(high),6,10)+
  head('远期报价里的权重')+'<div class="wfWeights"><b style="width:'+100*(1-weight)+'%">80 占 '+fmt(100*(1-weight),1)+'%</b><b>120 占 '+fmt(100*weight,1)+'%</b></div>'+
  cells(['期货报价','100'],['远期报价',fmt(forward)])+
  note(high===low?'两种终价的权重相等。':high<low?'高终价的 D 较小，权重低于一半。':'高终价的 D 较大，权重超过一半。');
}
function experiment(n){switch(n){
  case 35:return ['给终价分配权重',{low:9,high:9},weighted];
}}
for(const n of [35]){
 const [name]=experiment(n);
 window.CatGames.register('6-'+n,name,(root,q,kit)=>run(root,n,kit,experiment));
}
})();
