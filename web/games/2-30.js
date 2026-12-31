(()=>{
'use strict';
const {span,sum,random,change,yes,lock,label,btn,row,status,grid,restart,choose,colors,board}=window.CatGames.parts["logic-play"];
const mod=(x,m)=>(x%m+m)%m;
function hatAnswers(hats,m,rule,first){
 const total=sum(hats);
 if(first==null)return hats.map((x,i)=>{
  const seen=total-x;
  return mod([i-seen,-seen,i,seen][rule],m);
 });
 const guesses=[first];
 for(let i=1;i<hats.length;i++){
  const observed=m===3?sum(hats.slice(1))-hats[i]:sum(guesses.slice(1))+sum(hats.slice(i+1));
  guesses.push(mod(first-observed,m));
 }
 return guesses;
}
function hats(root,q,kit){
 const sequential=['2-30','2-49'].includes(q.key),chooseRule=q.key==='2-65';
 const n={'2-30':12,'2-49':15,'2-37':5,'2-65':4}[q.key],m=sequential?n===12?2:3:n;
 const names=m===2?['蓝','红']:m===3?['红','白','蓝']:span(m).map(String);
 const palette=m===2?[colors[1],colors[0]]:m===3?[colors[0],'#fffae7',colors[1]]:colors;
 const setup=()=>({values:span(n).map(()=>random(m)),rule:chooseRule?1:0,first:null,go:false});
 board(root,setup,s=>{
  const {values,rule,first,go}=s;
  const guesses=go?hatAnswers(values,m,rule,first):[];
  const correct=guesses.filter((v,i)=>v===values[i]).length;
  const tiles=values.map((v,i)=>{
   const result=go?'<b class="'+(guesses[i]===v?'lpYes':'lpNo')+'">'+names[guesses[i]]+(guesses[i]===v?'✓':'×')+'</b>':'';
   const tag=(sequential?i+1:i)+' 号，'+names[v]+(go?'，猜'+names[guesses[i]]:'');
   const hat='<span class="lpHat" style="--hat:'+palette[v]+'">'+names[v]+'</span>';
   return btn('hat'+i,hat+kit.cat(i)+'<span>'+(sequential?i+1:i)+'号</span>'+result,'lpKitty',label(tag));
  });
  const signal=sum(values.slice(1))%m;
  const intro=sequential?(m===2?'队尾是 1 号，点猫可换灯色。':'点猫换帽子。红、白、蓝代表 0、1、2。'):'点猫换帽子。';
  const controls=sequential?
   row('1 号喊',...names.map((name,i)=>btn('signal'+i,name,'',yes(first===i))))+
   row(btn('auto',m===2?'按红灯奇偶喊':'按余数喊','gameGo'),btn('shuffle','换一组','gameQuiet')):
   row(chooseRule?choose('formula',['i−S','−S','i','S'],rule,'猜帽色的公式'):'',btn('guess','一起猜','gameGo'),btn('shuffle','换一组','gameQuiet'));
  const detail=m===2?'前方有 '+sum(values.slice(1))+' 盏红灯。1 号喊'+names[first]+'代表'+(first?'奇数':'偶数')+'。':
   m===3?'1 号看到的和除以 3 余 '+signal+'，喊'+names[first]+'代表 '+first+'。':
   '帽色总和 '+sum(values)+' 除以 '+m+' 余 '+sum(values)%m+'。';
  return status(intro)+grid(n>5?m===2?6:5:n,tiles,'lpHats')+controls+(go?status(detail+'猜对 '+correct+' 只。'):'');
 },(s,id)=>{
  if(id==='shuffle')return {...setup(),rule:s.rule};
  if(id==='guess')return {...s,go:true};
  if(id==='auto')return {...s,first:sum(s.values.slice(1))%m,go:true};
  if(id.startsWith('signal'))return {...s,first:+id.at(-1),go:true};
  if(id.startsWith('formula'))return {...s,rule:+id.at(-1),go:false};
  const i=+id.slice(3);
  return {...s,values:change(s.values,i,(s.values[i]+1)%m),go:false,first:null};
 });
}
window.CatGames.register("2-30","传灯色暗号",hats);
window.CatGames.register("2-37","试戴五色帽",hats);
window.CatGames.register("2-49","传帽色暗号",hats);
window.CatGames.register("2-65","试猜帽色",hats);

})();
