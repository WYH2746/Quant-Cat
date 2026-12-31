(()=>{
'use strict';
const {range,sum,seq,up,num,sign,button,picked,off,grid,bar,spec,register,play,insert,bestDays,days,dayLabel,chooseDays,bits,gcd,frac}=window.CatGames.parts["algo-play"];
const startIndex=Object.keys(spec).length;
register([18],'设计硬币抽奖',()=>({n:2,picks:[]}),s=>{
 const count=2**s.n,w=s.picks.length;
 const results=range(count).map(i=>{
  const face=bits(i,s.n).replaceAll('0','反').replaceAll('1','正');
  return button('coin:'+i,face,'',picked(s.picks.includes(i)));
 }).join('');
 return {body:bar('每局抛几次？','中奖率 '+frac(w,count)+(w*16===5*count?' ✓':''))+
  grid(5,seq(5).map(i=>button('toss:'+i,i+' 次','',picked(s.n===i))).join(''))+
  bar('点选中奖的结果','已选 '+w+' 种')+grid(s.n>=4?3:Math.min(4,count),results,'apCoins'),
  undo:false};
},(s,op,i)=>{
 if(op==='toss'){if(s.n===i)return false;s.n=i;s.picks=[]}
 else s.picks=s.picks.includes(i)?s.picks.filter(x=>x!==i):s.picks.concat(i);
});

// Exact probability mass. Keep each old message with probability 1-p.
for(const g of spec.slice(startIndex))window.CatGames.register(g.id,g.title,(root,q,kit)=>play(root,q,kit,g));
})();
