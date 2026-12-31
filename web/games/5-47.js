(()=>{
'use strict';
const {range,btn,quiet,row,status,undo,again,disabled,add}=window.CatGames.parts["prob-play"];
function splitMatch(state,amount,won){
 if(state.wins>=4||state.losses>=4||amount<0||amount>state.money)return null;
 return {money:state.money+(won?amount:-amount),wins:state.wins+Number(won),losses:state.losses+Number(!won)};
}
add(['5-47','5-63'],'赛前备币',(id,kit,root)=>{
 const start=id==='5-47'?0:2;
 let history=[],reserve=20,stake=0;
 function state(){return history.at(-1)?.next||{money:reserve,wins:start,losses:start}}
 const field=(name,key,max,v)=>'<label><span>'+name+'</span><input type="range" data-pp-stake="'+key+'" aria-label="'+name+'" value="'+v+'" min="0" max="'+max+'"><output>'+v+'</output></label>';
 const outcomes=()=>'<div class="ppPair"><span>橘胜 '+(state().money+stake)+' 币</span><span>蓝胜 '+(state().money-stake)+' 币</span></div>';
 function score(){const {money,wins,losses}=state();return '橘队 '+wins+' 比 '+losses+' 蓝队，现有 '+money+' 币。'}
 return {
  view(){
   const {money,wins,losses}=state(),done=wins===4||losses===4,target=wins===4?64:0;
   return status(score())+
    (done?status('目标 '+target+' 币，'+(target===money?'本条路线达标！':'相差 '+Math.abs(money-target)+' 币。')):
     '<div class="ppSliders">'+(history.length?'':field('备币','reserve',64,reserve))+field('投入','stake',money,stake)+'</div><div class="ppOutcomes">'+outcomes()+'</div>'+
     row(btn('yes','试橘队赢'),btn('no','试蓝队赢')))+row(undo(history.length),again());
  },
  act(a){
   if(a==='reset'){history=[];reserve=20;stake=0}
   else if(a==='undo')stake=history.pop().stake;
   else {history.push({stake,next:splitMatch(state(),stake,a==='yes')});stake=0}
  },
  bind(){
   root.oninput=e=>{
    const slider=e.target;
    slider.nextElementSibling.textContent=slider.value;
    if(slider.dataset.ppStake==='reserve'){
     reserve=+slider.value;stake=Math.min(reserve,stake);
     const b=root.querySelector('[data-pp-stake=stake]');
     b.max=reserve;b.value=stake;b.nextElementSibling.textContent=stake;
    }else stake=+slider.value;
    root.querySelector('.gameStatus').textContent=score();
    root.querySelector('.ppOutcomes').innerHTML=outcomes();
   };
  }
 };
});
})();
