(()=>{
'use strict';
const {f,tile,msg,range,bench}=window.CatGames.parts["more-fin"];
function together(root,q,kit){
 bench(root,kit,'拖动 B 船，改变两船方向',[range('相关系数',0,-1,1,.1)],rho=>{
  const x=126+90*rho,y=109-90*Math.sqrt(1-rho*rho);
  const v=30*Math.sqrt(2-2*rho);
  const boat=(cx,cy,text,color)=>'<path d="M126 109L'+cx+' '+cy+'" stroke="'+color+'" stroke-width="3"/><path d="M'+(cx-8)+' '+(cy-3)+'h16l-4 7h-8z" fill="'+color+'"/><text x="'+cx+'" y="'+(cy+(text==='A'?18:-7))+'" fill="'+color+'" font-size="14" text-anchor="middle">'+text+'</text>';
  return '<svg class="mfVectors" viewBox="0 0 250 132" aria-hidden="true" data-mf-mode="vector" data-mf-drag="0">'+
   '<path d="M36 109a90 90 0 0 1 180 0" fill="none" stroke="#5f799c" stroke-dasharray="3 3"/>'+
   boat(216,109,'A','#ffd375')+boat(x,y,'B','#74d7eb')+
   '<path d="M216 109L'+x+' '+y+'" stroke="#ff887a" stroke-width="3" stroke-dasharray="5 2"/></svg>'+
   tile(['两股各自波动率','30%'],['比值波动率',f(v)+'%'])+
   msg(!v?'两股完全同步，价格比不变。':'红线越短，价格比的波动率越小。');
 });
}
window.CatGames.register("6-28","改变两支船队的同步程度",together);

})();
