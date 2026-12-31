(()=>{
'use strict';
const {sum,clamp,fmt,btn,grid,top,status,svg,specs,add,mount,setWindow,minnow,verdict,drop}=window.CatGames.parts["workshop-logic"];
const fish=[30,37,41,50];
const startIndex=Object.keys(specs).length;
add('7-21','逐船决定是否行权',()=>({use:[false,false,false,false]}),s=>{
 const net=fish.map((v,i)=>s.use[i]?v-40:0),paid=sum(net);
 return [top('点鱼价，按 40 币买入','盈亏 '+fmt(paid)+' 币')+
  grid(4,fish.map((v,i)=>btn('buy:'+i,minnow(i)+v+' 币<b>'+(s.use[i]?(net[i]>0?'＋':'')+fmt(net[i]):'不买')+'</b>',s.use[i])),'wlContracts'),
  net.some(x=>x<0)?'鱼价低于 40 币，买入会亏钱。':s.use.some(Boolean)?'今天值 '+paid+' ÷ 4 × 0.96 ＝ '+fmt(paid/4*.96)+' 币。':''];
},(s,_,i)=>{s.use[i]=!s.use[i]});
 for(const [id,{title}] of Object.entries(specs).slice(startIndex))window.CatGames.register(id,title,mount);
})();
