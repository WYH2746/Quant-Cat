(()=>{
'use strict';
const {button,off,labels,tide,canTravel,play}=window.CatGames.parts["routes-play"];
 function ferry({state,id,person,controls,status}){
  const {route,seen}=state,step=route.length,done=step===4;
  const choices=j=>j===1||j===2?4:3;
  const cases=['去程渡船','去程栈道','回程栈道','回程渡船'];
  const path=cases.map((c,i)=>'<div class="tripLeg '+(step===i?'active':'')+'"><span>'+c+'</span><b>'+(i<step?labels[route[i]]:'·')+'</b></div>').join('');
  const board='<div class="tripMap tripPier">'+tide+
   '<div class="tripShore tripMarket">鱼市</div><div class="tripShore tripDock">码头</div><div class="tripShore tripEnd">对岸</div>'+
   '<div class="tripDeck"></div>'+person([12,50,88,50,12][step],step===1||step===4?38:45,step===1||step===4?route.at(-1):null)+'</div>';
  const links=done?'':Array.from({length:choices(step)},(_,j)=>button('leg:'+j,labels[j]+(step===1||step===2?'栈道':'船'),'',off(!canTravel(route,j)))).join('');
  const statusLine=done?'这条路线'+(state.repeat?'走过了。':'走通了。')+'共走出 '+seen.length+' 种。':step===3?'去程坐了'+labels[route[0]]+'船，回程要换一条。':'';
  return board+'<div class="tripRoute">'+path+'</div>'+status(statusLine)+(links?'<div class="gameActions">'+links+'</div>':'')+
   controls(done?button('next','换条路线','gameGo'):'');
 }
window.CatGames.register("4-86","往返鱼市",(root,q,kit)=>play(root,q,kit,ferry));

})();
