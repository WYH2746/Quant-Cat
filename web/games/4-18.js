(()=>{
'use strict';
const {round,action,row,say,off,undo,meter,ink,dock}=window.CatGames.parts["more-prob"];
function urn(root){
 const draws=[];
 dock(root,()=>{
  const gold=draws.every(x=>x==='gold'),a=gold?2**draws.length:0;
  return row(draws.map(k=>ink(k==='gold'?'金':'银',k==='gold'?'#ffcd57':'#a9cce4')).join(' ')||'同一签筒，逐次记录。')+
   row(action('gold','抽到金签',undefined,off(draws.length>=9)),action('silver','抽到银签',undefined,off(draws.length>=9)),undo(draws))+
   meter(a/(a+9))+say(a?'符合记录的相对权重<br>特殊筒 '+ink(a)+'　普通筒合计 9':'特殊筒不可能抽出银签。');
 },k=>{if(k==='undo')draws.pop();else draws.push(k)});
}
window.CatGames.register("4-18","按签色排查签筒",urn);

})();
