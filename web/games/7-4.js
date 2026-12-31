(()=>{
'use strict';
const {range,clamp,fmt,btn,off,grid,top,status,specs,add,mount,setWindow,verdict,drop}=window.CatGames.parts["workshop-logic"];
const coeffs=[3,-2,5,-4,1,6,-3];
function fold(order){
 const log=[];
 for(const i of order)log.push((log.at(-1)||0)*2+coeffs[i]);
 return log;
}
const startIndex=Object.keys(specs).length;
for(const key of ['7-4','7-39'])add(key,'一只猫的累加器',()=>({order:[],n:3}),s=>{
 const trace=fold(s.order),k=trace.length,c=coeffs[s.order.at(-1)];
 const cards=range(s.n+1).map(i=>btn('term:'+i,fmt(coeffs[i]),false,off(s.order.includes(i))));
 const wrong=s.order.some((v,i)=>v!==i);
 const scale=key==='7-39'?grid(3,[2,3,6].map(n=>btn('degree:'+n,n+' 次式',n===s.n))):'';
 return [scale+top('按顺序读系数，x ＝ 2','已乘 '+Math.max(0,k-1)+' 次')+grid(s.n+1,cards)+
  (k?'<div class="wlRibbon">'+trace.map(x=>fmt(x)).join(' → ')+'</div>':''),
  wrong?'系数顺序变了，算的是另一个多项式。':k<2?'':fmt(trace[k-2])+' × 2 '+(c<0?'− ':'＋ ')+Math.abs(c)+' ＝ '+fmt(trace.at(-1))];
},(s,op,i)=>{
 if(op==='degree'){s.n=i;s.order=[]}else s.order.push(i);
});
 for(const [id,{title}] of Object.entries(specs).slice(startIndex))window.CatGames.register(id,title,mount);
})();
