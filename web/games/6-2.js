(()=>{
'use strict';
const {clamp,fmt,signed,btn,row,head,note,cells,choice,step,holdings,priceRow,exercise,cases,strike,targets,run}=window.CatGames.parts["workshop-fin"];
function parity(n,s){
 const {x}=s,[call,put]=exercise(x,50);
 if(n===2){
  const diff=52+s.quote-(8+49);
  const msg=diff?('乙今天比甲'+(diff>0?'贵 ':'便宜 ')+fmt(Math.abs(diff))+' 币。'):'今天两边也同价。';
  return head('假设行权价为 50')+step('quote','看跌报价',s.quote,s.quote+' 币',0,12)+priceRow(x)+
   '<div class="wfTable"><span>两种买法</span><span>今天花</span><span>到期值</span>'+
   '<span>甲 看涨＋存款</span><b>8＋49</b><b>'+call+'＋50</b>'+
   '<span>乙 股票＋看跌</span><b>52＋'+s.quote+'</b><b>'+x+'＋'+put+'</b></div>'+
   note('到期都值 '+(call+50)+' 币。'+msg);
 }
 if(n===40){
  const {stock,div,loan}=s;
  const cost=48*stock-3*div-41*loan;
  const net=stock*x-loan*50,goal=call-put;
  const matched=stock&&loan&&div;
  const summary=matched?'股价怎么变，两边都一样。':stock&&!div?'组合还会收到分红，期权不会。':!stock?'先买一股，才能交出分红。':'借款要到期才还。';
  return head('配出同样的收付','假设行权价为 50')+
   row(...[['stock','买一股','付 48'],['div','卖分红权','收 3'],['loan','借款','收 41']].map(([id,label,amount])=>btn(id+':'+(1-s[id]),label+'<b>'+amount+'</b>','class="wfCard" aria-pressed="'+!!s[id]+'" '+(id==='div'&&!stock?'disabled':''))))+
   priceRow(x)+cells(['期权到期收',signed(goal)],['组合到期收',signed(net)],['今天净付',fmt(cost)])+note(summary);
 }
 const value=z=>{const [a,b]=exercise(z,50);return a*s.c+b*s.p};
 const matches=cases.every(z=>value(z)===z-50);
 return head('用期权复制“到期付 50 买一股”')+
  holdings('c','看涨券',s.c,-1,1)+holdings('p','看跌券',s.p,-1,1)+priceRow(x)+
  cells(['到期股价减 50',signed(x-50)],['期权净收',signed(value(x))])+
  note(matches?'涨跌都配平了。今天买股花 48，借到 46，净付 2 币。':value(x)===x-50?'这个股价对上了，换个股价再试。':'到期收付不同。');
}
function experiment(n){switch(n){
  case 2:return ['试报看跌价',{x:40,quote:3},s=>parity(n,s)];
  case 40:return ['用股票复制期权组合',{x:60,stock:0,div:0,loan:0},s=>parity(n,s)];
  case 82:return ['用看涨和看跌合成买股',{x:40,c:0,p:0},s=>parity(n,s)];
}}
for(const n of [2,40,82]){
 const [name]=experiment(n);
 window.CatGames.register('6-'+n,name,(root,q,kit)=>run(root,n,kit,experiment));
}
})();
