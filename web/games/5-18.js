(()=>{
'use strict';
const {range,svg,path,coin,btn,action,status,info,reset,numOptions,add}=window.CatGames.parts["market-games"];
function matchStep(state,x,won){
 return {coins:state.coins+(won?x:-x),wins:state.wins+Number(won),losses:state.losses+Number(!won),path:state.path+(won?'胜':'负')};
}
// A newly selected stake is provisional until a result is played. Don't count
// victories that relied on a different stake at this point in the series.
function verifiedPaths(success,bets,path,x){
 if(!bets.has(path)||bets.get(path)===x)return success.size;
 return [...success].filter(key=>!key.startsWith(path)).length;
}
const boat=svg(path('M8 34H57L47 45H18Z','#ea8e4b')+path('M31 2H34V35H31Z','#ffda83')+path('M29 5L8 31H29Z','#fff5d7')+path('M36 12L53 31H36Z','#fa8462')+path('M5 45Q14 50 22 45Q30 50 38 45Q46 50 55 45','none','stroke="#5cc9dc" stroke-width="3"'));
add(['5-18'],'支持橘队',()=>{
 const start=()=>({coins:8,wins:0,losses:0,path:''});
 let history=[start()],x=0;
 // One strategy per scoreboard history. Editing an earlier stake
 // invalidates wins below that fork but preserves independent branches.
 const bets=new Map(),success=new Set();
 return {
  act(id,v){
   const state=history.at(-1);
   if(id==='stake'){x=+v;return}
   if(id==='reset')history=[start()];
   else if(id==='undo')history.pop();
   else{
    if(bets.get(state.path)!==x){
     for(const key of bets.keys())if(key.startsWith(state.path))bets.delete(key);
     for(const key of success)if(key.startsWith(state.path))success.delete(key);
     bets.set(state.path,x);
    }
    const next=matchStep(state,x,id==='win');
    history.push(next);
    if((next.wins===2&&next.coins===16)||(next.losses===2&&next.coins===0))success.add(next.path);
   }
   x=bets.get(history.at(-1).path)??0;
  },
  html(){
   const state=history.at(-1),{coins,wins,losses,path}=state;
   const done=wins===2||losses===2,goal=wins===2?16:0;
   const verified=verifiedPaths(success,bets,path,x);
   const trail=history.map((s,i)=>i?(s.path.at(-1)==='胜'?'＋':'−')+bets.get(history[i-1].path):'8').join('');
   return '<div class="mkScene">'+boat+'<strong>橘队 '+wins+' ∶ '+losses+'</strong>'+coin+'<strong>'+coins+' 币</strong></div>'+
    (path?info(path+'　'+trail+'＝'+coins+' 币'):'')+
    (done?status((wins===2?'夺冠，':'落败，')+(coins===goal?'余额正好！':'目标余额是 '+goal+' 币。')):
     '<div class="mkPolicy">'+numOptions('stake','这局支持橘队',range(coins+1).map(i=>[i,i+' 币']),x)+'</div>')+
    action(done?btn('reset','从头试','gameGo'):btn('win','橘队赢','gameGo'),done?'':btn('loss','橘队输'),btn('undo','撤回','gameQuiet',!path))+
    (verified?info('这套方案已通过 '+verified+' / 6 种赛果。'):'');
  }
 };
});
})();
