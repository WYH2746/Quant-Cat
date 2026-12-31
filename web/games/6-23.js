(()=>{
'use strict';
const {clamp,near,round,fmt,fraction,curves,anchor,call,put,gold,blue,mint,red,ink,button,reset,group,stat,tag,edit,drawing,register,at,delta,payoffGraph}=window.CatGames.parts["math-play"];
function cover(key,stock,cost){
 const high=key==='6-23'?42:40,discount=key==='6-23'?.95:.9;
 const pay=s=>call(s,30)-call(s,high);
 const available=s=>stock?cost*s/24:cost/discount;
 const gap=Math.max(0,pay(high)-available(high));
 return {high,pay,available,gap};
}
register('6-23 6-63','用存款或股票覆盖到期支付',key=>{
 const both=key==='6-63';
 let stock=false,n=0,s=35;
 return {
  drag(x){s=Math.round(at(x,0,60))},
  play(id){
   if(id==='switch'){stock=!stock;return}
   if(id[0]==='s')s=clamp(s+delta(id),0,60);
   if(id[0]==='n')n=clamp(n+(id.includes('+')?1:-1)*(id.endsWith('10')?10:1),0,150);
  },
  view(){
   const cost=n/10,{high,pay,available,gap}=cover(key,stock,cost);
   const image=payoffGraph([0,30,high,60],[[pay,gold],[available,mint]],s);
   const old=stock?fraction(n,240)+' 股值':'存款到期得';
   const result=n?(near(gap)?tag('到期价怎么变都够付。',mint):'最坏时还缺 '+tag(fmt(gap)+' 币',red)):'';
   return {image,info:stat('应付 '+tag(fmt(pay(s))+' 币')+'　'+old+' '+tag(fmt(available(s))+' 币',mint),result),
    controls:edit('s','到期价',s,0,60,s)+edit('n',stock?'今天买股票':'今天存款',fmt(cost)+' 币',0,150,n)+
     group(button('n-10','−1 币','',n<10),button('n+10','＋1 币','',n>140),both?button('switch',stock?'改存款':'改买股'):'')};
  }
 };
});
})();
