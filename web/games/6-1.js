(()=>{
'use strict';
const {f,sign,phi,norm,prices,tile,msg,range,pick,bench}=window.CatGames.parts["more-fin"];
function parameter(root,q,kit){
 const labels=['股价','行权价','利率','波动率'],base=[100,100,5,20];
 const ref=prices(100,100,1,.2,.05);
 let last=0;
 bench(root,kit,'一年期的两张券，只改一个参数',[
  pick('参数',0,...labels),range('股价',100,80,120,1,' 币')
 ],(i,a)=>{
  const args=base.slice();args[i]=a;
  const bs=prices(args[0],args[1],1,args[3]/100,args[2]/100);
  const change=(v,w)=>f(v)+' ('+sign(v-w)+')';
  return tile(['看涨',change(bs.c,ref.c)],['看跌',change(bs.put,ref.put)])+
   msg('原先'+labels[i]+'为 '+base[i]+(i<2?' 币':'%')+'。括号里是调价前后的差额。');
 },(state,defs)=>{
  const i=state[0];
  if(i===last)return;
  const radius=i===2?5:i===3?15:20;
  defs[1]=range(labels[i],base[i],base[i]-radius,base[i]+radius,1,i<2?' 币':'%');
  state[1]=base[i];last=i;
 });
}
window.CatGames.register("6-1","调一项，比较两张券",parameter);

})();
