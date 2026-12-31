(()=>{
'use strict';
const {f,tile,msg,range,pick,bench}=window.CatGames.parts["more-fin"];
function martingale(root,q,kit){
 bench(root,kit,'一年本息为本金的 1.1 倍，涨跌机会各半',[
  pick('当前时刻',0,'第 0 年','第 1 年涨了','第 1 年跌了'),
  pick('换算方式',0,'不换算','折回第 0 年','按年数计息')
 ],(node,mode)=>{
  const current=[100,140,80][node],t=node?1:0,base=1.1**[0,-1,1][mode];
  const now=current*base**t,up=current*1.4*base**(t+1),down=current*.8*base**(t+1);
  const avg=(up+down)/2;
  return tile(['下年涨到',f(up)],['下年跌到',f(down)])+
   tile(['当前值',f(now)],['下年条件均值',f(avg)])+
   msg(Math.abs(now-avg)<1e-8?'两边相等。换条路径，看看还能否配平。':'均值比当前值多 '+f(avg-now)+' 币。');
 });
}
window.CatGames.register("6-46","把不同年份的均值折回同一天",martingale);

})();
