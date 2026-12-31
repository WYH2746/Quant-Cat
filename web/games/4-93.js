(()=>{
'use strict';
const {list,round,action,row,say,grid,ink,dock}=window.CatGames.parts["more-prob"];
function mixture(root,q,kit){
 let days=[true,true,false,false];
 dock(root,()=>{
  const sunny=days.filter(Boolean).length,p=sunny/4,mean=4+4*p,within=4*p,between=p*(8-mean)**2+(1-p)*(4-mean)**2;
  return grid(4,list(4).map(i=>action(i,days[i]?'晴均8':'雾 4',days[i])))+
   row(kit.cat(0),'晴天占 '+sunny+'/4，日均 '+ink(mean)+' 箱。')+
   '<div class="mpStrip"><i style="background:#ffcb72;width:'+within*100/Math.max(1,within+between)+'%"></i><i style="background:#79ead4;width:'+between*100/Math.max(1,within+between)+'%"></i></div>'+
   say('方差来自两部分。<br>'+ink('同种天气内 '+within)+' ＋ '+ink('天气之间 '+between,'#79ead4'));
 },k=>{days[k]=!days[k]});
}
window.CatGames.register("4-93","拆开天气和出货量的波动",mixture);

})();
