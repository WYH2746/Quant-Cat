(()=>{
'use strict';
const {range,shuffled,trialRatio,svg,path,fish,btn,action,status,info,reset,score,fmt,numOptions,add}=window.CatGames.parts["market-games"];
function nextCardMean(b,r){
 if(!b&&!r)return 0;
 const best=(i,j)=>Math.max(i-j,nextCardMean(i,j));
 return ((b?b*best(b-1,r):0)+(r?r*best(b,r-1):0))/(b+r);
}
function cardMean(n,stop){
 // Positive balance is the number of black cards left minus the red cards left.
 function run(r,b){
  if(b-r>=stop||!r&&!b)return b-r;
  return ((r?r*run(r-1,b):0)+(b?b*run(r,b-1):0))/(b+r);
 }
 return run(n,n);
}
add(['5-21','5-49'],key=>key==='5-21'?'翻鱼卡':'抽红黑签',key=>{
 const two=key==='5-21',size=two?2:3,unit=two?'卡':'签';
 let cards,shown,r,b,done,n=0,total=0,goal=0;
 function deal(){
  cards=shuffled(range(size*2).map(i=>i<size?1:-1));
  shown=new Set();r=size;b=size;done=false;
 }
 function settle(){done=true;n++;total+=b-r}
 deal();
 return {
  act(id,v){
   if(id==='reset')deal();
   else if(id==='stop')settle();
   else if(id==='goal')goal=+v;
   else{
    const i=+id;
    shown.add(i);
    if(cards[i]>0)r--;else b--;
    if(!r&&!b)settle();
   }
  },
  html(){
   const faces=cards.map((card,i)=>{
    const open=shown.has(i);
    const label=open?(card>0?'红 ＋1':'黑 −1'):(two?'翻第 ':'抽第 ')+(i+1)+' 张'+unit;
    return btn(i,open?(card>0?'红<br>＋1':'黑<br>−1'):fish,'mkCard '+(open?(card>0?'mkRed':'mkBlack'):'mkBack'),open||done,label);
   });
   const balance=b-r;
   const text=done?'这局'+(balance===0?'不赚不亏。':(balance>0?'赚了 ':'亏了 ')+Math.abs(balance)+' 币。'):
    '剩 '+r+' 红 '+b+' 黑　余额 '+balance+' 币';
   const chance=(!two&&!done&&shown.size)?info('下张抽到红签的机会是 '+r+'/'+(r+b)+'，黑签是 '+b+'/'+(r+b)+'。'):'';
   const compare=!two&&done&&r+b?info('若多抽一张，再择机停手，平均净赚 '+fmt(nextCardMean(b,r))+' 币。'):'';
   const policy=two&&done?'<div class="mkPolicy">'+numOptions('goal','赚够就停',[[0,'试个门槛'],[1,'1 币'],[2,'2 币']],goal)+'</div>'+
    (goal?info('6 种牌序合计赚 '+Math.round(cardMean(size,goal)*6)+' 币，平均 '+trialRatio(cardMean(size,goal),6)+' 币。'):''):'';
   return '<div class="mkDeck '+(two?'mkFour':'')+'">'+faces.join('')+'</div>'+status(text)+chance+
    (done?action(reset()):action(btn('stop','现在停手')))+(compare||score(n,total))+policy;
  }
 };
});
})();
