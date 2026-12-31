(()=>{
'use strict';
const {round,say,grid,ink,slide,dock}=window.CatGames.parts["more-prob"];
function overlap(root,q){
 const debt=q.key==='4-47',a=debt?20:30;
 let n=0;
 dock(root,()=>{
  const names=debt?['都逾期','仅鱼铺逾期','仅冰铺逾期','都按时']:['雾和检修','只有雾','只检修','准时'];
  const counts=[n,a-n,20-n,80-a+n],colors=['#d1a2ff','#78cfff','#ffc66a','#6be3d5'];
  const blue=debt?'鱼铺':'大雾',orange=debt?'冰铺':'检修';
  const pair='<div class="mpPair"><i style="width:'+a+'%">'+blue+'</i><i style="left:'+(a-n)+'%;width:20%">'+orange+'</i><strong style="left:'+(a-n)+'%;width:'+n+'%"></strong></div>';
  return pair+'<div class="mpStrip">'+counts.map((v,i)=>'<i style="width:'+v+'%;background:'+colors[i]+'"></i>').join('')+'</div>'+
   grid(2,counts.map((v,i)=>'<span>'+ink('■',colors[i])+' '+names[i]+' '+v+'%</span>'))+
   say(debt?'相关系数 '+ink(round((n-4)/16,4))+'，两家各有 20% 的概率逾期。':'重叠部分只算一次晚点。');
 },(_,v)=>{n=v},()=>slide('n',debt?'都逾期 %':'重叠 %',n,0,20));
}
window.CatGames.register("4-1","分配一百艘船的晚点原因",overlap);
window.CatGames.register("4-47","配出两家逾期的相关系数",overlap);

})();
