(()=>{
'use strict';
const {button,off,tide,canTravel,play}=window.CatGames.parts["routes-play"];
 function harbor({state,id,person,controls,status}){
  const {route}=state,risk=id==='5-62',chosen=route[0],end=risk?route.length>0:route.length===2;
  const x=chosen==null?50:chosen===0?77:23;
  const fee=chosen===0?1:3,rest=chosen===0?6:2;
  const msg=chosen==null?(risk?'先定航线，再看风向。':'从渔村出发，选一个中转港。'):
   risk?(chosen===0?(state.wind?'顺风，付 2 币。':'逆风，付 10 币。')+'东线平均花 (2＋10) ÷ 2 ＝ 6 币。':'西线无论风向，都付 5 币。'):
   end?'全程花费 '+fee+' ＋ '+rest+' ＝ '+(fee+rest)+' 币。':'已经花了 '+fee+' 币，还要花 '+rest+' 币。';
  const port=(i,text)=>button('port:'+i,text,'tripPort',off(chosen!=null)+' aria-pressed="'+(chosen===i)+'"');
  return '<div class="tripMap tripHarbor">'+tide+'<svg class="tripFork" aria-hidden="true" viewBox="0 0 360 180" preserveAspectRatio="none"><path stroke="#99dfd9" stroke-width="3" stroke-dasharray="6 6" fill="none" d="M180 156L90 90L180 24L270 90Z"/></svg>'+
   '<span class="tripVillage">'+(risk?'起点':'渔村')+'</span>'+port(0,risk?'东线':'东港 · 1 币')+port(1,risk?'西线':'西港 · 3 币')+
   (risk?'<span class="tripDest">'+(end?(state.wind?'顺风':'逆风'):'风向未知')+'</span>':button('arrive',chosen==null||end?'灯塔':'去灯塔 · '+rest+' 币','tripDest',off(end||chosen==null)))+
   person(end?50:x,end?34:chosen==null?70:69)+'</div>'+status(msg)+controls('',end?'再走一次':'重来');
 }
window.CatGames.register("5-16","经港口去灯塔",(root,q,kit)=>play(root,q,kit,harbor));
window.CatGames.register("5-62","选航线看风向",(root,q,kit)=>play(root,q,kit,harbor));

})();
