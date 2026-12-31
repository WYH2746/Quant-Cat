(()=>{
'use strict';
const {clamp,fmt,btn,named,top,status,go,specs,add,mount,setWindow,verdict,drop}=window.CatGames.parts["workshop-logic"];
function coinRun(flip){
 let tossed=0;
 for(;;){
  const a=flip(),b=flip();tossed+=2;
  if(a||b)return {tossed,won:a&&b};
 }
}
const startIndex=Object.keys(specs).length;
add('7-19','两枚船签',()=>({coins:[true,false],rolls:0,result:'',stats:''}),s=>{
 const done=s.result==='出局'||s.result==='中奖';
 return [top('点硬币翻面','已抛 '+s.rolls+' 次')+
  '<div class="wlCoins">'+s.coins.map((v,i)=>btn('flip:'+i,(v?'正':'反'),v,named('翻第 '+(i+1)+' 枚'))).join('')+'</div>',
  (s.result?s.result+'。':'')+s.stats,go('settle',done?'另开一局':'抛这两枚')+btn('test','随机试 1000 局')];
},(s,op,i)=>{
 if(op==='test'){
  let wins=0,tosses=0;
  for(let j=0;j<1000;j++){const a=coinRun(()=>Math.random()<.5);wins+=Number(a.won);tosses+=a.tossed}
  s.stats='随机 1000 局中，中奖 '+wins+' 局，平均每局抛 '+fmt(tosses/1000)+' 次。';
 }else if(op==='flip'){
  s.coins[i]=!s.coins[i];
  if(s.result!=='上轮都是反面，再抛一轮'){s.rolls=0;s.result=''}
 }else{
  if(['出局','中奖'].includes(s.result))s.rolls=0;
  s.rolls+=2;
  const [a,b]=s.coins;s.result=a&&b?'中奖':a||b?'出局':'上轮都是反面，再抛一轮';
 }
});
 for(const [id,{title}] of Object.entries(specs).slice(startIndex))window.CatGames.register(id,title,mount);
})();
