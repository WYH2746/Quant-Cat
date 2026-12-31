(()=>{
'use strict';
const {list,round,action,row,say,ink,slide,dock}=window.CatGames.parts["more-prob"];
function hedge(root,q){
 const full=q.key==='4-68',max=full?1.5:3;
 const loss=h=>full?36+16*h*h-16*h:4*h*h-12*h;
 let h=0,kept=null;
 dock(root,()=>{
  const map=x=>12+216*x/max;
  const level=x=>full?73-(loss(x)-32)*4:18-loss(x)*6;
  const path=list(61).map(i=>map(max*i/60)+','+level(max*i/60)).join(' ');
  const pin=(v,c)=>'<circle fill="'+c+'" cx="'+map(v)+'" cy="'+level(v)+'" r="5"/>';
  const plot='<svg class="mpLine" viewBox="0 0 240 90" aria-hidden="true"><path d="M12 6V80H228" stroke="#5687af" fill="none"/><polyline stroke="#71dcce" fill="none" stroke-width="3" points="'+path+'"/>'+(kept===null?'':pin(kept,'#ff967a'))+pin(h,'#ffda81')+'</svg>';
  const terms='冰铺使方差增加 '+round((full?16:4)*h*h,2)+'，共同波动抵消 '+round((full?16:12)*h,2)+'。';
  return plot+say((h?terms+'<br>':'')+(full?'组合方差 ':'与只经营鱼铺相比，方差变化 ')+ink(round(loss(h),3)))+
   row(action('pin','记下这一点'),kept===null?'':ink('h＝'+kept+' 时为 '+round(loss(kept),3),'#ffa78f'))+
   (kept!==null?say(loss(h)<loss(kept)-1e-8?'这次波动更小。':loss(h)>loss(kept)+1e-8?'这次波动更大。':'两次波动一样大。'):'');
 },(k,v)=>{if(k==='pin')kept=h;else h=v},()=>slide('x','冰铺份数 h',h,0,max,.1));
}
window.CatGames.register("4-41","对照两份对冲配比",hedge);
window.CatGames.register("4-68","搭配鱼和冰的份数",hedge);

})();
