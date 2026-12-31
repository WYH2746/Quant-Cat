(()=>{
'use strict';
const {pick,range,svg,path,nigiri,btn,action,status,info,reset,sample,score,fmt,add}=window.CatGames.parts["market-games"];
add(['4-27','4-62'],'吃寿司',key=>{
 const size=key==='4-27'?7:8,first=key==='4-27'?'阿橘':'先手',second=key==='4-27'?'小白':'后手';
 const tally=[{n:0,loss:0},{n:0,loss:0}];
 let refill=false,remaining,hot,turn,done,message;
 function restart(){
  remaining=range(size);hot=pick(remaining);turn=1;done=false;message='';
 }
 restart();
 function score(n){const t=tally[+refill];t.n++;if(n%2)t.loss++}
 return {
  act(id){
   if(id==='mode'){refill=!refill;restart()}
   else if(id==='reset')restart();
   else if(id==='batch'){
    for(let i=0;i<100;i++){
     const steps=refill?1+Math.floor(Math.log1p(-Math.random())/Math.log1p(-1/size)):1+pick(range(size));
     score(steps);
    }
   }else{
    const index=+id,player=turn%2?first:second;
    if(index===hot){done=true;score(turn);message='第 '+turn+' 口，'+player+'吃到了芥末。';return}
    if(refill){hot=pick(remaining);message='补好并打乱。'}
    else remaining=remaining.filter(i=>i!==index);
    turn++;
   }
  },
  html(){
   const choices=range(size).map(i=>{
    const eaten=!remaining.includes(i),loss=done&&i===hot;
    return btn(i,eaten?'空':nigiri(loss)+(loss?'辣':''),'mkSushi'+(loss?' mkChosen':''),done||eaten,'第 '+(i+1)+' 格'+(eaten?'已空':loss?'有芥末':''));
   });
   const side=turn%2?first:second;
   const counts=tally.map(({n,loss},i)=>n?info((i?'补回':'不补')+' '+n+' 局，'+first+'中招 '+loss+' 局。'):'').join('');
   return '<div class="mkToggle">'+(refill?'补回再打乱':'吃完不补')+btn('mode',refill?'改成不补':'改成补回','gameQuiet')+'</div>'+
    '<div class="mkTray">'+choices.join('')+'</div>'+status(message+(done?'':'第 '+turn+' 口，替'+side+'挑一份。'))+
    (done?action(reset(),sample(100)):'')+counts;
  }
 };
});
})();
