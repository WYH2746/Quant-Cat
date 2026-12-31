(()=>{
'use strict';
const {clamp,round,fmt,curves,anchor,call,put,gold,blue,mint,red,ink,button,reset,group,stat,tag,edit,drawing,register,at,delta,payoffGraph}=window.CatGames.parts["math-play"];
function plan(key,a,b){
 switch(key){
 case '6-4':return {labels:['看跌 40','看跌 60'],initial:-6*a-8*b,pay:s=>a*put(s,40)+b*put(s,60),knots:[0,40,60,80]};
 case '6-44':return {labels:['看跌 30','看跌 50'],initial:-3*a-5*b,pay:s=>a*put(s,30)+b*put(s,50),knots:[0,30,50,70]};
 case '6-64':return {labels:['看涨 50','看跌 50'],pay:s=>a*call(s,50)+b*put(s,50),goal:s=>Math.abs(s-50),knots:[0,50,85]};
 case '6-79':return {labels:['看跌 45','看跌 60'],pay:s=>a*put(s,45)+b*put(s,60),goal:s=>clamp(60-s,0,15),knots:[0,45,60,80]};
 case '6-80':return {labels:['看涨 50'],pay:s=>call(s,40)+a*call(s,50)+call(s,60),goal:s=>Math.max(0,10-Math.abs(s-50)),knots:[0,40,50,60,80]};
 }
}
// Every payoff is affine between consecutive strikes. The final extra test point
// checks the slope past the last strike, so success covers the whole price axis.
function checkPlan(key,a,b){
 const p=plan(key,a,b),values=p.knots.map(p.pay),min=Math.min(...values);
 const good=p.goal?p.knots.every((s,i)=>values[i]===p.goal(s)):min>=0&&
  (key==='6-4'?p.initial>0:p.initial===0&&p.pay(30)>0&&p.pay(0)>=0);
 return {...p,min,good};
}
const numberOf=n=>!n?'0 张':(n>0?'买 ':'卖 ')+Math.abs(n)+' 张';
register('6-4 6-44 6-64 6-79 6-80','自由组合买卖，检验到期金额',key=>{
 let a=0,b=0,s=50;
 const max=plan(key,a,b).knots.at(-1);
 return {
  drag(x){s=Math.round(at(x,0,max))},
  play(id){
   if(id[0]==='a')a=clamp(a+delta(id),-9,9);
   if(id[0]==='b')b=clamp(b+delta(id),-9,9);
   if(id[0]==='s')s=clamp(s+delta(id),0,max);
  },
  view(){
   const {labels,goal,pay,good,knots,initial,min}=checkPlan(key,a,b);
   const curves=[[pay,gold],...(goal?[[goal,mint,'5 5']]:[])];
   const image=payoffGraph(knots,curves,s);
   const today=goal?'目标 '+tag(goal(s)+' 币',mint):'今天净'+(initial>=0?'收 ':'付 ')+Math.abs(initial)+' 币';
   const result=good?tag(goal?'所有到期价都吻合。':'今天的收支符合要求，到期不会亏。',mint):
    !goal&&(a||b)?(min<0?'到期最多赔 ':'到期最少收 ')+tag(fmt(Math.abs(min))+' 币',min<0?red:mint):'';
   const slots=labels.map((n,i)=>edit(i?'b':'a',n,numberOf(i?b:a),-9,9,i?b:a,'卖','买')).join('');
   return {image,info:stat(today+(pay(s)<0?'　到期净付 ':'　到期净收 ')+tag(fmt(Math.abs(pay(s)))+' 币'),result),controls:
    edit('s','到期价',s,0,max,s)+slots+group(reset())};
  }
 };
});
})();
