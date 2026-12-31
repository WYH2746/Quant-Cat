(()=>{
'use strict';
const {pick,range,shuffled,svg,path,nigiri,btn,action,status,info,reset,sample,add}=window.CatGames.parts["market-games"];
function sushiPair(adjacent,rng=Math.random){
 // Rotate the known safe starting slot to 0. Conditioning leaves
 // 6 equiprobable adjacent pairs or C(7,2) equiprobable arbitrary pairs.
 if(adjacent){const a=1+Math.floor(rng()*6);return [a,a+1]}
 return shuffled([1,2,3,4,5,6,7],rng).slice(0,2);
}
add(['4-28','4-29','4-63'],'转寿司盘',key=>{
 const modes=key==='4-63';
 let adjacent=key==='4-29';
 const scores=[[{n:0,hit:0},{n:0,hit:0}],[{n:0,hit:0},{n:0,hit:0}]];
 let hot=sushiPair(adjacent),slot=-1,spun=false;
 function fresh(){hot=sushiPair(adjacent);slot=-1}
 function record(pair,pos,spin){
  const tally=scores[+adjacent][+spin];
  tally.n++;if(pair.includes(pos))tally.hit++;
 }
 return {
  act(id){
   if(id==='mode'){adjacent=!adjacent;fresh()}
   else if(id==='reset')fresh();
   else if(id==='batch'){
    for(let i=0;i<100;i++){
     const pair=sushiPair(adjacent);
     record(pair,1,false);
     record(pair,pick(range(8)),true);
    }
   }else{
    spun=id==='spin';
    slot=spun?pick(range(8)):1;
    record(hot,slot,spun);
   }
  },
  html(){
   const done=slot>=0;
   const wheel=range(8).map(i=>{
    const angle=i*Math.PI/4;
    const wasabi=done&&hot.includes(i);
    return '<div class="mkSlice'+((done?slot:0)===i?' mkFocus':'')+'" style="left:'+(50+39*Math.sin(angle)).toFixed(3)+'%;top:'+(50-39*Math.cos(angle)).toFixed(3)+'%">'+nigiri(wasabi)+'<span>'+(wasabi?'辣':i===0?'起点':i===1?'下一格':'')+'</span></div>';
   }).join('');
   const title=modes?(adjacent?'两份相邻':'随机摆放'):'';
   const text=done?(spun?'重转后':'挪一格后')+(hot.includes(slot)?'吃到了芥末！':slot===0?'回到原位，安全。':'没吃到芥末。'):'起点没有芥末。';
   const tally=scores[+adjacent].map(({n,hit},i)=>n?info((i?'重转':'前进')+' '+n+' 次，碰到芥末 '+hit+' 次。'):'').join('');
   return '<div class="mkWheel">'+wheel+'<div aria-hidden="true" class="mkHub'+(done?' mkSpin':'')+'" style="--turn:'+(done?slot*45+(spun?720:0):0)+'deg">↑</div></div>'+
    (modes?'<div class="mkToggle">'+title+btn('mode',adjacent?'改成随机摆放':'改成相邻摆放','gameQuiet')+'</div>':'')+
    status(text)+(done?action(reset(),sample(100)):action(btn('move','顺时针挪一格','gameGo'),btn('spin',modes?'重新转':'重转对照')))
    +tally;
  }
 };
});
})();
