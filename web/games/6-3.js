(()=>{
'use strict';
const {clamp,fmt,gain,btn,row,head,note,cells,choice,step,priceRow,exercise,cases,strike,targets,run}=window.CatGames.parts["workshop-fin"];
function early(n,s){
 if(n===3){
  // Keep the option and short one share instead of exercising it today.
  const cash=s.cash*50/48,due=s.buy===0?s.x:50;
  return head('卖空一股，今天收到 60')+step('cash','存入银行',s.cash,s.cash+' 币',42,54)+
   cells(['今天留在手里',fmt(60-s.cash)],['到期存款',fmt(cash,3)])+priceRow(s.x)+
   choice('buy',[0,1],['市价买回','行权买回'],s.buy)+
   note('还股要花 '+due+' 币，存款'+gain(cash-due)+'。');
 }
 const result=year=>100*(1+s.rate/100)**(3-year);
 return head('例：股价一直为 0，按 100 卖出')+
  step('rate','年利率',s.rate,s.rate+'%',0,10,2)+
  head('行权后存钱，到第 3 年末取出本息')+
  '<div class="wfYears">'+[0,1,2,3].map(t=>btn('year:'+t,'<span style="height:'+Math.round(12+(result(t)-100)*1.35)+'px"></span>'+(t?'第'+t+'年末':'今天'),'aria-pressed="'+(s.year===t)+'"')).join('')+'</div>'+
  note('到期共 '+fmt(result(s.year))+' 币，含利息 '+fmt(result(s.year)-100)+' 币。');
}
function experiment(n){switch(n){
  case 3:return ['存钱等到期',{cash:45,x:60,buy:0},s=>early(n,s)];
  case 43:return ['提前收取行权款',{rate:6,year:3},s=>early(n,s)];
}}
for(const n of [3,43]){
 const [name]=experiment(n);
 window.CatGames.register('6-'+n,name,(root,q,kit)=>run(root,n,kit,experiment));
}
})();
