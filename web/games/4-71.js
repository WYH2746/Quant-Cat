(()=>{
'use strict';
const {range,fmt,toggle,btn,quiet,row,grid,status,again,pressed,disabled,add}=window.CatGames.parts["prob-play"];
add(['4-71','4-72'],'安排断货日',id=>{
 const init=()=>[[1,2],[0,2,4,6,8]];
 let days=init(),chosen=null;
 return {
  view(){
   const both=days[0].filter(i=>days[1].includes(i)).length;
   return status(chosen?'选同一行的另一天，交换库存状态。':'点同一行的两天，交换断货日。')+
    days.map((set,r)=>'<div class="ppShopLabel">'+(r?'鱼':'冰')+'铺断货 '+set.length+' 天</div>'+grid(5,range(10).map(i=>btn(r+'-'+i,(i+1)+' 日',
     'class="ppDay '+(set.includes(i)?'ppOff':'')+'" aria-label="'+(i+1)+' 日'+(set.includes(i)?'断货':'有货')+'" '+pressed(chosen?.[0]===r&&chosen[1]===i))))).join('')+
    status('重叠 '+both+' 天，'+(id==='4-71'?'至少一家断货 '+(7-both)+' 天。':'相关系数为 '+fmt((both-1)/2)+'。'))+row(again());
  },
  act(a){
   if(a==='reset'){days=init();chosen=null;return}
   const [r,i]=a.split('-').map(Number);
   if(!chosen||chosen[0]!==r){chosen=[r,i];return}
   const from=chosen[1];
   if(days[r].includes(from)!==days[r].includes(i))days[r]=toggle(toggle(days[r],from),i);
   chosen=null;
  }
 };
});
})();
