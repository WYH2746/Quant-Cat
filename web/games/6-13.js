(()=>{
'use strict';
const {f,phi,norm,prices,tile,msg,range,bench,plot}=window.CatGames.parts["more-fin"];
function maturity(root,q,kit){
 const n=q.n,mode=n===13?'Delta':n===57?'Theta':'Gamma';
 const controls=[range('缩短期限的次数',0,0,7)];
 if(n===56||n===57)controls.push(range('股价',90,80,120,5,' 币'));
 bench(root,kit,'每次把剩余时间缩到原来的 ¼',controls,(steps,S=100)=>{
  const T=1/4**steps,calc=(s,t)=>prices(s,100,t)[mode.toLowerCase()],v=calc(S,T);
  const d=n===16||n===56?5:4;
  const response=n===56?tile(['看涨 Γ',f(v,d)],['看跌 Γ',f(v,d)]):
   tile([n===57?'Theta（币/年）':mode,f(v,d)],n===16?['和四倍期限相比',steps?f(v/calc(S,4*T),3)+' 倍':'—']:['剩一年时',f(calc(S,1),d)]);
  const period=steps===0?'1 年':steps<=4?f(T*365)+' 天':f(T*365*24)+' 小时';
  return plot(80,120,S,s=>calc(s,T),' 币',controls.length>1?1:null)+response+msg('剩 '+period+'，行权价 100。'+(controls.length>1?'拖动黄点改股价。':'股价固定在 100。'));
 });
}
window.CatGames.register("6-13","追踪平值 Delta",maturity);
window.CatGames.register("6-16","把期限缩短到四分之一",maturity);
window.CatGames.register("6-56","看涨与看跌的 Gamma",maturity);
window.CatGames.register("6-57","临期的时间损耗",maturity);

})();
