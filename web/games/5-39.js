(()=>{
'use strict';
const {button,off,canTravel,play}=window.CatGames.parts["routes-play"];
function flash(lights,rule){
 if(rule===0){const i=lights.indexOf('红红');return i<0?null:i+2}
 if(rule===1){const i=lights.indexOf('蓝');return i<0?null:i}
 if(rule===2)return lights.slice(0,10).lastIndexOf('红')+1||10;
 return lights[0]===lights[1]?1:2;
}
 function keeper({state,id,person,controls,status}){
  const {lights,rule}=state;
  const stop=flash(lights,rule);
  const rules=['连续两次红灯','首次亮蓝灯前一秒','十秒内最后一次红灯','前两次同色就早停'];
  const tabs=rules.map((t,i)=>button('rule:'+i,t,'','aria-pressed="'+(rule===i)+'"')).join('');
  const sequence=[...lights].map((x,i)=>button('light:'+i,'<i></i>'+(i+1),'tripBulb '+(x==='红'?'red':'blue'),off(!i)+' aria-label="第 '+(i+1)+' 秒，'+x+'灯"')).join('');
  return '<div class="tripRules">'+tabs+'</div>'+status('第一秒固定亮红灯，后面的灯可以改。')+'<div class="tripLights">'+sequence+'</div>'+
   status(stop==null?(rule===1?'还没亮过蓝灯，无法判断第十秒要不要停。':'十秒内没有连续两次红灯，继续等。'):'第 '+stop+' 秒停笔。'+(rule===0?'看到第二次红灯时就能决定。':rule===1?'要提前知道下一秒是否亮蓝灯。':rule===2?'要先看完十秒，才知道哪次是最后一次。':'第一秒就得知道第二秒的颜色。'))+controls();
 }
window.CatGames.register("5-39","哪一秒停笔",(root,q,kit)=>play(root,q,kit,keeper));

})();
