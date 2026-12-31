(()=>{
'use strict';
const {button,off,tide,canTravel,play}=window.CatGames.parts["routes-play"];
function stepCount(n){
 let a=1,b=1;
 for(let i=2;i<=n;i++)[a,b]=[b,a+b];
 return b;
}
 function stones({state,id,person,controls,status}){
  const {n,route,seen}=state,x=route.reduce((a,b)=>a+b,0),done=x===n;
  const trail=[0];for(const i of route)trail.push(trail.at(-1)+i);
  const pos=j=>9+j/n*82;
  const pads=Array.from({length:n+1},(_,j)=>button('pad:'+j,j,'tripPad '+(trail.includes(j)?'landed':''),off(j<=x||j>x+2)+' aria-label="第 '+j+' 格" style="left:'+pos(j)+'%;width:'+Math.min(13,80/n)+'%"')).join('');
  const move=done?button('next','另走一条','gameGo'):[1,2].map(j=>button('jump:'+j,'走 '+j+' 格','',off(x+j>n))).join('');
  const factors=done?(state.repeat?'这条走过了。':'')+'最后走 1 格有 '+stepCount(n-1)+' 种，最后走 2 格有 '+stepCount(n-2)+' 种。':'';
  return '<div class="tripGoal">'+button('minus','−','',off(n<=3)+' aria-label="缩短一格"')+'终点在第 '+n+' 格'+button('more','＋','',off(n>=8)+' aria-label="再加一格"')+'</div>'+
   '<div class="tripMap tripStones">'+tide+pads+person(pos(x),40)+'</div>'+
   status((route.length?route.join(' ＋ ')+' ＝ '+x+' 格　':'')+(seen.length||done?'已走出 '+seen.length+' 种':'')+(done?'<br>'+factors:''))+controls(move);
 }
window.CatGames.register("4-54","跨过碎石路",(root,q,kit)=>play(root,q,kit,stones));

})();
