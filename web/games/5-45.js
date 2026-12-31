(()=>{
'use strict';
const {range,btn,go,quiet,row,status,undo,again,disabled,add}=window.CatGames.parts["prob-play"];
function fillFuel(money,stock,price,trade,capacity=5,fee=1){
 if(!Number.isInteger(trade)||stock+trade<0||stock+trade>capacity)return null;
 const after=money-price*trade-(trade?fee:0);
 return after<0?null:{money:after,stock:stock+trade};
}
add(['5-45'],'油舱买卖',()=>{
 const prices=[3,2,5,4],start={money:10,stock:2};
 let history=[start],qty=1;
 return {
  view(){
   const {stock,money}=history.at(-1),h=history.length-1,price=prices[h],done=h===prices.length-1;
   const buy=fillFuel(money,stock,price,qty),sell=fillFuel(money,stock,price,-qty);
   return status('油价 '+price+' 币'+(done?'。':'，示例手续费 1 币。'))+
    '<div class="ppTank">'+range(5).map(i=>'<i class="'+(i<stock?'ppOil':'')+'"></i>').join('')+'</div>'+
    status('库存 '+stock+' / 5 桶，余额 '+money+' 币。')+
    (done?status('按油价结算，共 '+(money+stock*price)+' 币。'):
     row(quiet('less','−',qty===1),'<b>'+qty+' 桶</b>',quiet('more','＋',qty===5))+
     row(btn('buy','买入',disabled(!buy)),btn('sell','卖出',disabled(!sell)),go('skip','等一小时')))+
    row(undo(h),again());
  },
  act(a){
   if(a==='less'){qty--;return}
   if(a==='more'){qty++;return}
   if(a==='reset')history=[start];
   else if(a==='undo')history.pop();
   else {
    const {stock,money}=history.at(-1),price=prices[history.length-1];
    const next=fillFuel(money,stock,price,a==='buy'?qty:a==='sell'?-qty:0);
    if(next)history.push(next);
   }
   qty=1;
  }
 };
});
})();
