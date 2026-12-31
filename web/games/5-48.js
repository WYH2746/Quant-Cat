(()=>{
'use strict';
const {range,sum,gcd,frac,btn,go,quiet,row,status,undo,again,disabled,add}=window.CatGames.parts["prob-play"];
add(['5-48'],'鱼币转盘',()=>{
 let spins=[],settled=false;
 return {
  view(){
   const broke=spins.at(-1)===6,done=broke||settled,balance=broke?0:sum(spins);
   const delta=(15-balance)/6;
   return '<div class="ppWheel">'+range(6).map(i=>'<span class="'+(spins.at(-1)===i+1?'ppHit':'')+'">'+(i+1)+'</span>').join('')+'</div>'+
    status((broke?'转到 6，鱼币清零。':settled?'带走 '+balance+' 币。':'现在有 '+balance+' 币。'))+
    (done?'':row(go('roll','拨转盘'),btn('cash','离场')))+
    (!done&&spins.length?status('再拨一次，平均'+(delta===0?'不赚不亏。':(delta>0?'多':'少')+' '+frac(Math.abs(15-balance),6)+' 币。')):'')+
    row(undo(spins.length||settled),again('新一局'));
  },
  act(a){
   if(a==='reset'){spins=[];settled=false}
   else if(a==='undo'){if(settled)settled=false;else spins.pop()}
   else if(a==='cash')settled=true;
   else spins.push(1+Math.floor(Math.random()*6));
  }
 };
});
})();
