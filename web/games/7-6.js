(()=>{
'use strict';
const {range,sum,shuffle,seq,up,num,sign,button,off,grid,card,bar,spec,register,play,insert,write,bestDays,days,dayLabel,chooseDays}=window.CatGames.parts["algo-play"];
const startIndex=Object.keys(spec).length;
register([6,41],'鱼箱插入排序',n=>({row:n===6?seq(8).reverse():shuffle(seq(8)),at:1,moves:0}),(s,n)=>{
 const done=s.at===8;
 const row=s.row.map((x,i)=>!done&&i<s.at?
  button('insert:'+i,x,'apCard mint','aria-label="插在 '+x+' 币的鱼箱前"'):card(x,done?'mint':s.at===i?'gold':'')).join('');
 return {body:bar(done?'已按价格排好':'把 '+s.row[s.at]+' 币的鱼箱插在哪箱前？','右移 '+s.moves+' 次')+grid(8,row,'apBoxes'),
  note:s.error||(s.at>1?done?'':s.last?'这次有 '+s.last+' 箱向右移。':'这次不用移动其他箱子。':''),
  actions:(done?'':button('insert:'+s.at,'放在末尾'))+(n===41?button('reverse','从贵到便宜'):''),again:n===41?'打乱':'重来'};
},(s,op,i)=>{if(op==='reverse'){s.row=seq(8).reverse();s.at=1;s.moves=0;s.error=''}else return insert(s,i)});

// Input runs stay sorted. Every append, including a copied tail, is one write.
for(const g of spec.slice(startIndex))window.CatGames.register(g.id,g.title,(root,q,kit)=>play(root,q,kit,g));
})();
