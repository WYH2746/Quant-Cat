(()=>{
'use strict';
const {total,roll,round,pct,action,go,row,say,off,undo,dock}=window.CatGames.parts["more-prob"];
function repeat(root,q,kit){
 const badge=q.key==='4-17',coins=q.key==='4-42';
 const choices=badge?['银章','金章']:coins?['1 币','2 币','3 币','4 币']:['空竿','上鱼'];
 const stop=x=>coins?x!==3:x===1;
 const draw=()=>badge?roll(2):coins?roll(4):+(roll(4)===0);
 let hand=[],n=0,sum=0,third=0;
 function trial(){
  let x,count=0,pay=0;
  do{x=draw();count++;pay+=x+1}while(!stop(x));
  n++;sum+=coins?pay:count;
  if(count===3)third++;
 }
 dock(root,()=>{
  const done=hand.length&&stop(hand.at(-1));
  const trace=(hand.length>7?'… · ':'')+(hand.slice(-7).map(x=>choices[x]).join(' · ')||'选一次结果试演');
  const pathProb=hand.reduce((p,x)=>p*(badge?.5:coins?.25:x?.25:.75),1);
  const current=coins?'共 '+total(hand.map(x=>x+1))+' 币':badge?'金章 '+Number(done)+' 枚，共 '+hand.length+' 枚':'共 '+hand.length+' 竿';
  const stats=badge?'金章占 '+pct(n/sum):coins?'平均 '+round(sum/n,3)+' 币':'平均 '+round(sum/n,3)+' 竿，第三竿首次上鱼占 '+pct(third/n);
  return row(kit.cat(coins?1:0),trace)+row(...choices.map((v,i)=>action(i,v,undefined,off(done))),undo(hand))+
   (hand.length?say(current+(done?'，本轮结束。':'，可以继续。')+'<br>这串结果的概率是 '+pct(pathProb)+'。'):'')+
   row(go('sample',badge?'随机出海 500 艘':'随机试 500 局'),action('clear','清空'))+
   (n?say('随机统计 '+n+(badge?' 艘':' 局')+'，'+stats+'。'):'');
 },k=>{
  if(k==='clear'){n=sum=third=0;hand=[]}
  else if(k==='sample')for(let i=0;i<500;i++)trial();
  else if(k==='undo')hand.pop();
  else hand.push(+k);
 });
}
window.CatGames.register("4-17","开到金章就回港",repeat);
window.CatGames.register("4-42","鱼箱连开",repeat);
window.CatGames.register("4-79","第一条鱼上钩",repeat);

})();
