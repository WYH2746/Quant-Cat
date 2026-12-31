(()=>{
'use strict';
const {clamp,near,round,fmt,pair,anchor,call,put,gold,blue,mint,red,ink,button,reset,group,stat,tag,edit,drawing,register,at,delta}=window.CatGames.parts["math-play"];
function exercise(key,s,buy,other){
 const half=key==='6-26',two=key==='6-24';
 const gain=half?(s-49)/2:s-50;
 const added=key==='6-78'?s:two?-7:0;
 const debit=half?-.5*call(s,51):key==='6-78'?-call(s,50):0;
 if(key==='6-78')return {left:s+debit,right:s+(other?50-s:0),miss:put(s,50)-(other?50-s:0)};
 const actual=added+(buy?gain:0)+(two&&other?50-s:0)+debit;
 return {left:actual,right:half?Number(s>50):null,miss:Math.max(gain,0)-(buy?gain:0)+(two?put(s,50)-(other?50-s:0):0)};
}
register('6-24 6-26 6-78','选择行权或放弃',key=>{
 const pair=key==='6-24',half=key==='6-26',peers=key==='6-78';
 let s=pair?39:50,buy=false,other=false,settled=false;
 const set=v=>{s=clamp(round(v,1),half?47:0,half?53:100);settled=false};
 return {
  drag(x){set(half?at(x,47,53):Math.round(at(x,0,100)))},
  play(id){
   if(id==='settle'){settled=!settled;return}
   if(id==='buy')buy=!buy;
   if(id==='other')other=!other;
   if(id[0]==='p')set(s+delta(id)*(half?.1:1));
   settled=false;
  },
  view(){
   const {left,right,miss}=exercise(key,s,buy,other);
   const pick=(id,who,on)=>button(id,who+(on?'行权':'放弃'),on?'mpChosen':'',false,'aria-pressed="'+on+'"');
   const result=peers?'阿橘 '+fmt(left)+' 币，阿白 '+fmt(right)+' 币':half?'组合 '+fmt(left)+' 币，数字期权 '+right+' 币':'扣除 7 币后，'+(left<0?'亏 ':'赚 ')+tag(fmt(Math.abs(left))+' 币',left<0?red:mint);
   const note=near(miss)?'':'改选行权或放弃，能多收 '+fmt(miss)+' 币。';
   const summary=peers?'阿橘的对手只在股价高于 50 时行权。':half?'卖出的半张由买方决定是否行权。':'';
   const lo=half?47:0,hi=half?53:100;
   const g=drawing(lo,hi,-1,1,67);g.axes();
   for(const k of half?[49,50,51]:[50]){
    g.line(k,-.4,k,.4,mint);g.text(k,-.4,k,mint,'middle',15);
   }
   g.dot(s,0,gold,7);g.text(s,0,fmt(s),gold,'middle',-11);
   return {image:g.svg(),info:settled?stat(result,note):summary?stat(summary):'',
    controls:edit('p','到期价',fmt(s),lo,hi,s)+group(peers?'':pick('buy','看涨 · ',buy),half?'':pick('other',peers?'阿白看跌 · ':'看跌 · ',other))+
     group(settled?'':button('settle','结算','gameGo'),reset())};
  }
 };
});
})();
