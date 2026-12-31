(()=>{
'use strict';
const {range,sum,up,num,sign,button,picked,off,grid,bar,spec,register,play,insert,bestDays,days,dayLabel,chooseDays}=window.CatGames.parts["algo-play"];
const startIndex=Object.keys(spec).length;
register([63],'今天行权还是等明天',()=>({choices:[null,null],peek:false}),s=>{
 const rows=[0,10].map((x,i)=>'<div class="apPlan">'+(s.peek?'明天得 '+x+' 币':'明天未知')+
  grid(2,['今天拿 6 币','等明天'].map((t,j)=>button('p'+i+':'+j,t,'',picked(s.choices[i]===j))).join(''))+'</div>');
 const [a,b]=s.choices;
 const pay=[a===0?6:0,b===0?6:10];
 return {body:bar(s.peek?'让程序提前看明天':'今天只能做一个决定')+(s.peek?rows.join(''):rows[0]),
  note:a==null||b==null?'':(a!==b?'要提前知道明天才能这样选。':'')+'两种结果各占一半，平均得 ('+pay.join('＋')+') ÷ 2 ＝ '+sum(pay)/2+' 币。',
  actions:button('mode',s.peek?'回到今天':'试试偷看结果'),undo:false};
},(s,op,j)=>{
 if(op==='mode'){s.peek=!s.peek;s.choices=[null,null]}
 else if(!s.peek)s.choices=[j,j];else s.choices[+op[1]]=j;
});
for(const g of spec.slice(startIndex))window.CatGames.register(g.id,g.title,(root,q,kit)=>play(root,q,kit,g));
})();
