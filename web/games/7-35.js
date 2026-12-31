(()=>{
'use strict';
const {range,sum,clamp,fmt,btn,off,named,grid,top,status,svg,go,specs,add,mount,setWindow,minnow,verdict,drop}=window.CatGames.parts["workshop-logic"];
const startIndex=Object.keys(specs).length;
add('7-35','逐张找鱼票',()=>({n:6,where:3,seen:0,records:{}}),s=>{
 const done=s.seen===s.where;
 const found=Object.values(s.records);
 const tickets=range(s.n).map(j=>{
  const i=j+1,opened=i<=s.seen;
  return btn('hide:'+i,'<b>'+i+'</b>'+(opened?(s.where===i?minnow(3):'空'):'？'),s.where===i,named('目标放在第 '+i+' 张'));
 });
 return [top('点票号放目标','已查 '+s.seen+' 张')+grid(s.n,tickets,'wlTickets'),
  found.length?'已试 '+found.length+' 个位置，平均查 '+fmt(sum(found)/found.length,2)+' 张。':'',
  btn('count:-1','−',false,named('减少票数')+' '+off(s.n<=2))+'<b>'+s.n+' 张</b>'+btn('count:1','＋',false,named('增加票数')+' '+off(s.n>=8))+
  (done?btn('again','再找一次'):btn('one','翻一张')+go('scan','查到底'))];
},(s,op,i)=>{
 if(op==='count'){s.n+=i;s.where=Math.min(s.where,s.n);s.records={};s.seen=0}
 else if(op==='hide'){s.where=i;s.seen=0}
 else if(op==='again')s.seen=0
 else{s.seen=op==='scan'?s.where:Math.min(s.where,s.seen+1);if(s.seen===s.where)s.records[s.where]=s.seen}
});
 for(const [id,{title}] of Object.entries(specs).slice(startIndex))window.CatGames.register(id,title,mount);
})();
