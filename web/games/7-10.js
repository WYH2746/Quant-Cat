(()=>{
'use strict';
const {range,sum,up,num,sign,button,off,grid,bar,spec,register,play,insert,bestDays,days,dayLabel,chooseDays,gcd,frac}=window.CatGames.parts["algo-play"];
function replaceChance(list,k,d){
 return list.map(([x,y])=>{
  const a=x*(d-k),b=y*d,g=gcd(a,b);
  return [a/g,b/g];
 }).concat([[k,d]]);
}
const startIndex=Object.keys(spec).length;
register([10,60],'只留一条消息',()=>({p:[[1,1]],choice:0}), (s,n)=>{
 const i=s.p.length+1,done=i>8;
 const labels=s.p.map(([x,y],j)=>'<div class="apChance '+(n===10&&j===2?'third':'')+'"><span>第 '+(j+1)+' 条</span><i style="--prob:'+100*x/y+'%"></i><b>'+frac(x,y)+'</b></div>').join('');
 const rates=n===60?[[1,i-1],[1,i],[i-1,i+1],[1,i+1]]:[[1,i],[1,2]];
 const choices=new Map();
 for(const [k,d] of rates)if(!choices.has(frac(k,d)))choices.set(frac(k,d),[k,d]);
 const buttons=Array.from(choices,([value,[k,d]])=>button(k===1?'prob:'+d:'alt:'+d,value)).join('');
 return {body:bar('每条消息留下的概率',done?'读完 8 条':'第 '+i+' 条来了')+labels+
  (done?'':'<div class="apRule">用新消息替换的概率</div>'+grid(choices.size,buttons)),
  note:s.note};
},(s,op,d)=>{
 const n=s.p.length+1,k=op==='alt'?n-1:1;
 s.p=replaceChance(s.p,k,d);
 s.note='旧消息留下的概率都乘 '+frac(d-k,d)+'。'+(s.p.every(([x,y])=>x*n===y)?'现在机会相等。':'现在机会不同。');
});
for(const g of spec.slice(startIndex))window.CatGames.register(g.id,g.title,(root,q,kit)=>play(root,q,kit,g));
})();
