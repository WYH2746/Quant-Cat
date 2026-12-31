(()=>{
'use strict';
const {range,sum,up,num,sign,button,picked,off,grid,bar,spec,register,play,insert,bestDays,days,dayLabel,chooseDays}=window.CatGames.parts["algo-play"];
const startIndex=Object.keys(spec).length;
register([3],'去掉重复货号',()=>({a:[2,2,4,4,4,9],keep:[]}),(s)=>{
 const kept=s.keep.map(i=>s.a[i]),correct=s.a.map((x,i)=>x!==s.a[i-1]),done=s.checked&&correct.every((x,i)=>x===s.keep.includes(i));
 return {body:bar('点货号，留下要保留的箱子')+grid(s.a.length,s.a.map((x,i)=>button('keep:'+i,x,'',picked(s.keep.includes(i))+' aria-label="第 '+(i+1)+' 箱，货号 '+x+'"')).join('')),
 note:s.checked?(done?'每种货号都只留下了第一箱。':s.miss):kept.length?'已留　'+kept.join('、'):'',
 actions:button('check','核对','gameGo')+button('new','换一排')};
},(s,op,i)=>{
 s.checked=op==='check';
 if(op==='keep')s.keep=s.keep.includes(i)?s.keep.filter(j=>j!==i):[...s.keep,i].sort(up);
 if(op==='new'){s.a=range(7).map(()=>1+Math.floor(Math.random()*5)).sort(up);s.keep=[]}
 if(op==='check'){
  const j=s.a.findIndex((x,j)=>(x!==s.a[j-1])!==s.keep.includes(j));
  if(j>=0)s.miss='第 '+(j+1)+' 箱的货号 '+s.a[j]+(s.keep.includes(j)?' 在前面已经出现过。':' 是第一次出现。');
 }
});
for(const g of spec.slice(startIndex))window.CatGames.register(g.id,g.title,(root,q,kit)=>play(root,q,kit,g));
})();
