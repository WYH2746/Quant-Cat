(()=>{
'use strict';
const {f,phi,norm,prices,tile,msg,range,pick,bench}=window.CatGames.parts["more-fin"];
function rebalance(root,q,kit){
 const ref=prices();
 bench(root,kit,'行权价 100，剩一年，利率 3%',[range('现在的股价',100,60,140,5,' 币'),pick('对冲办法',0,'保留原仓位','按新价格重配')],(s,rebuilt)=>{
  const bs=prices(s),book=rebuilt?bs:ref,short=book.delta,cash=book.B*book.p;
  return tile(['卖空股数',f(short,4)],['存款',f(cash,3)])+
   tile(['净值',f(bs.c-s*short+cash,3)],['剩余 Delta',f(bs.delta-short,4)])+
   msg(s===100?'原先股价 100，组合刚好配平。':rebuilt?'重配后，卖空所得正好够买期权和存款。':'股价变了，原先的仓位还没动。');
 });
}
window.CatGames.register("6-55","按新股价重配空头与存款",rebalance);

})();
