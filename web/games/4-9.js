(()=>{
'use strict';
const {range,path,btn,action,status,reset,add}=window.CatGames.parts["market-games"];
function stairPaths(step=0){
 if(step===7)return 1;
 if(step>7)return 0;
 return stairPaths(step+1)+stairPaths(step+3);
}
add(['4-9'],'跳台阶',(_,kit)=>{
 const records=new Set(),total=stairPaths();
 let jumps=[],level=0,repeat=false,leap=0;
 return {
  act(id){
   if(id==='reset'){jumps=[];level=0;leap=0}
   else if(id==='undo'){leap=-jumps.pop();level+=leap}
   else{
    leap=+id;jumps.push(leap);level+=leap;
    if(level===7){
     const path=jumps.join('＋');
     repeat=records.has(path);
     records.add(path);
    }
   }
  },
  html(){
   const done=level===7;
   const steps=range(8).map(i=>'<div style="--rise:'+i+'" class="mkStep '+(i===level?'mkHere':'')+'">'+(i===level?'<div class="mkJumper" style="--leap:'+leap+'">'+kit.cat(0)+'</div>':'')+'<span>'+(i||'岸')+'</span></div>').join('');
   const progress=jumps.length?jumps.join('＋')+'＝'+level:'';
   const text=done?(repeat?'这条路已经走过啦。':records.size===total?'全部找齐！':'又找到一种跳法！'):(level?'还差 '+(7-level)+' 级。':'每次跳 1 级或 3 级。');
   const history=[...records].map(p=>'<li>'+p+'</li>').join('');
   return '<div class="mkStairs">'+steps+'</div>'+status(progress+(progress?'<br>':'')+text)+
    action(done?btn('reset','回到岸边','gameGo'):btn(1,'跳 1 级','gameGo'),done?'':btn(3,'跳 3 级','',level>4),btn('undo','撤回','gameQuiet',!level))+
    (history?'<details class="mkRoutes"><summary>已找到 '+records.size+' 种跳法</summary><ul>'+history+'</ul></details>':'');
  }
 };
});
})();
