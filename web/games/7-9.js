(()=>{
'use strict';
const {range,sum,shuffle,seq,up,num,sign,button,off,grid,bar,spec,register,play,insert,bestDays,days,dayLabel,chooseDays}=window.CatGames.parts["algo-play"];
function ticket(s,i){
 if(s.k<=1||i<0||i>=s.k)return false;
 const j=--s.k;
 [s.a[i],s.a[j]]=[s.a[j],s.a[i]];
 s.note=i===j?'选中了第 '+(i+1)+' 张，留在原位。':'第 '+(i+1)+' 张和第 '+(j+1)+' 张交换。';
}
const startIndex=Object.keys(spec).length;
register([9,44],'打乱船票',()=>({a:[...'橘白灰花黑'],k:5}),(s,n,kit)=>{
 const done=s.k===1,ids=[...'橘白灰花黑'];
 return {body:bar(done?'五张票都已排定':'选一张票放到第 '+s.k+' 位',done?'':s.k+' 种选法')+
 grid(5,s.a.map((x,i)=>button('ticket:'+i,kit.cat(ids.indexOf(x))+x+'票','apTicket'+(!done&&i===s.k-1?' apTarget':''),off(done||i>=s.k))).join(''))+(s.tags?grid(5,s.tags.map(t=>'<span>'+t+'</span>').join(''),'apTags'):''),
 note:s.note,actions:(done?'':button('lot','等概率抽一张','gameGo'))+(n===44?button('tag','抽号排序'):'')};
},(s,op,i)=>{
 if(op==='tag'){
  // Sample five distinct displayable keys without a rejection loop.
  const keys=shuffle(seq(999)).slice(0,5);
  const pairs=Array.from(keys,(key,i)=>({key,x:s.a[i]})).sort((a,b)=>a.key-b.key);
  s.a=pairs.map(t=>t.x);s.tags=pairs.map(t=>(t.key/1000).toFixed(3));s.k=1;s.note='按票下的随机数从小到大排。';
 }else return ticket(s,op==='lot'?Math.floor(Math.random()*s.k):i);
});
for(const g of spec.slice(startIndex))window.CatGames.register(g.id,g.title,(root,q,kit)=>play(root,q,kit,g));
})();
