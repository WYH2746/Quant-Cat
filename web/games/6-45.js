(()=>{
'use strict';
const {f,sign,tile,msg,range,pick,bench}=window.CatGames.parts["more-fin"];
function hedge(root,q,kit){
 const fractional=q.n===48;
 const start=fractional ? .37 : .6;
 bench(root,kit,'例子里期权 Delta 为 '+start,[
  ...(fractional?[pick('拆股',0,'只许整股','允许拆股')]:[]),
  range('卖空股数',0,0,1,fractional ? 1 : .1,' 股')
 ],(...a)=>{
  const h=a.at(-1),d=start-h;
  return tile(['期权 Delta',f(start)],['组合 Delta',f(d)])+
   tile(['股价涨 1 币',sign(d)],['股价跌 1 币',sign(-d)])+
   msg(fractional&&!a[0]?'只能卖空 0 股或 1 股，都有风险。':Math.abs(d)<1e-6?'一阶损益抵消了，仍要算时间和曲率。':'调整卖空股数，让两边的一阶损益都归零。');
 },(s,defs)=>{
  if(!fractional)return;
  defs[1].step=s[0] ? .01 : 1;
  if(!s[0])s[1]=Math.round(s[1]);
 });
}
window.CatGames.register("6-45","用股票抵消一阶风险",hedge);
window.CatGames.register("6-48","拆股对冲",hedge);

})();
