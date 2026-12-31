(()=>{
'use strict';
const {range,shuffle,fmt,route,trials,svg,boat,btn,go,quiet,row,grid,status,undo,again,pressed,disabled,add}=window.CatGames.parts["prob-play"];
function pairRound(seeds,pairs){
 const both=pairs.flat(),ok=both.every(b=>seeds.includes(b))&&new Set(both).size===both.length;
 if(!ok||pairs.some(p=>p.length!==2))return null;
 return {waiting:seeds.filter(i=>!both.includes(i)),winners:pairs.map(p=>Math.min(...p))};
}
// Manual paths teach the transitions. Separate random trials measure frequencies
// without treating a player's hand-picked route as a random observation.
add(['4-56'],'淘汰赛抽签',()=>{
 let n=8,bracket=[],selected=null,history=[];
 function state(){
  let remaining=range(n),table=[],met=0;
  for(const pair of bracket){
   if(pair.includes(0)&&pair.includes(1))met=remaining.length;
   table.push(pair);
   const round=pairRound(remaining,table);
   if(!round.waiting.length){remaining=round.winners;table=[]}
  }
  return {...pairRound(remaining,table),met,remaining,table};
 }
 function push(pair){history.push(bracket.length);bracket.push(pair);selected=null}
 function reset(){bracket=[];selected=null;history=[]}
 return {
  view(){
   const {waiting,met,remaining,table}=state();
   const done=remaining.length===1;
   const label=done?'1 号船夺冠':remaining.length===2?'决赛':remaining.length+' 强';
   const report=met?(met===2?'最强两船在决赛相遇。':'最强两船在 '+met+' 强赛就碰面了。'):'按实力编号，点两艘船配对。';
   return row('<b>'+label+'</b>',quiet('size','改为 '+(n===8?16:8)+' 艘'))+
   (!done?grid(Math.min(4,remaining.length),remaining.map(i=>btn(i,boat+(i+1)+' 号','class="ppBoat" '+pressed(selected===i)+disabled(!waiting.includes(i))))):boat.replace('<svg','<svg class="ppTrophy"'))+
   (table.length?'<div class="ppPairs">'+table.map(([a,b])=>'<span>'+(a+1)+' 对 '+(b+1)+'</span>').join('')+'</div>':'')+
   status(report)+row(undo(history.length||selected!==null),go('random',done?'再赛一轮':'抽签配对'),done?'':again());
  },
  act(a){
   if(a==='reset'||a==='size'){if(a==='size')n=n===8?16:8;reset();return}
   if(a==='undo'){
    if(selected!==null)selected=null;
    else if(history.length)bracket.length=history.pop();
    return;
   }
   const {remaining,waiting}=state();
   if(a==='random'){
    if(remaining.length===1){reset();return}
    const pool=shuffle(waiting);
    while(pool.length)push(pool.splice(0,2));
    return;
   }
   if(selected===null)selected=+a;
   else if(selected===+a)selected=null;
   else push([selected,+a]);
  }
 };
});
})();
