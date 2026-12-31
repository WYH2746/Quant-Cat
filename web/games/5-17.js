(()=>{
'use strict';
const {pick,range,trialRatio,svg,path,fish,btn,action,status,info,reset,score,fmt,numOptions,add}=window.CatGames.parts["market-games"];
function quoteMean(values,a,b){
 // Each rejected offer is gone. Work backwards from the forced third sale.
 const mean=fn=>values.reduce((s,x)=>s+fn(x),0)/values.length;
 const last=mean(x=>x), second=mean(x=>x>=b?x:last);
 return mean(x=>x>=a?x:second);
}
add(['5-17','5-46'],'摆鱼摊',key=>{
 const prices=key==='5-17'?[1,2,3,4]:[2,4,6,8,10,12];
 let offers=[pick(prices)],done=false,n=0,total=0,first=0,second=0;
 function sell(){done=true;n++;total+=offers.at(-1)}
 const opts=[[0,'先选门槛'],...prices.map(x=>[x,x+' 币']),[99,'总是等']];
 return {
  act(id,v){
   if(id==='reset'){offers=[pick(prices)];done=false}
   if(id==='sell')sell();
   if(id==='wait'){offers.push(pick(prices));if(offers.length===3)sell()}
   if(id==='a')first=+v;
   if(id==='b')second=+v;
  },
  html(){
   const sale=offers.at(-1);
   const rounds=range(3).map(i=>'<div class="mkOffer '+(i===offers.length-1?'mkCurrent':'')+'"><span>第 '+(i+1)+' 轮</span><strong>'+(offers[i]?offers[i]+' 币':'· · ·')+'</strong></div>').join('');
   const text=done?(offers.length===3?'第三轮，按 '+sale+' 币成交。':'这一篮鱼卖了 '+sale+' 币。'):'鱼贩开价 '+sale+' 币。';
   return '<div class="mkOffers">'+fish+rounds+'</div>'+status(text)+
    (done?action(reset()):action(btn('sell','卖出','gameGo'),btn('wait','等下一轮')))+
    score(n,total)+(done?'<div class="mkPolicy">'+numOptions('a','首轮起卖价',opts,first)+numOptions('b','次轮起卖价',opts,second)+'</div>'+
    (first&&second?info('全部 '+prices.length**3+' 种报价平均卖 '+trialRatio(quoteMean(prices,first,second),prices.length**3)+' 币。'):''):'');
  }
 };
});
})();
