(()=>{
'use strict';
const {range,clamp,fmt,btn,grid,top,status,specs,add,mount,pay,setWindow,verdict,drop}=window.CatGames.parts["workshop-logic"];
const rates=[2,5,10,20,40];
const startIndex=Object.keys(specs).length;
add('7-28','给风暴样本调权重',()=>({rate:20,pay:100,changed:false}),s=>{
 const avg=s.rate*s.pay/100;
 const squares=range(100).map(i=>'<i'+(i<s.rate?' class="storm"':'')+'></i>').join('');
 return [top('每 100 条模拟航线','风暴 '+s.rate+' 条')+
  '<div class="wlSea">'+squares+'</div>'+grid(5,rates.map(r=>btn('rate:'+r,r+'%',r===s.rate)))+
  top('风暴样本计入多少币？')+grid(5,[5,10,20,40,100].map(x=>btn('pay:'+x,x,x===s.pay))),
  '每条平均 '+fmt(avg)+' 币。'+(!s.changed?'原模型平均 2 币。':avg===2?'和原模型一样。':avg>2?'比原模型多 '+fmt(avg-2)+' 币。':'比原模型少 '+fmt(2-avg)+' 币。')];
},(s,op,i)=>{s[op]=i;s.changed=true});
 for(const [id,{title}] of Object.entries(specs).slice(startIndex))window.CatGames.register(id,title,mount);
})();
