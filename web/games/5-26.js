(()=>{
'use strict';
const {seq,value,btn,label,head,status,reg,reflection,xx,yy,water,tideStatus}=window.CatGames.parts["workshop-prob"];
reg(['5-26'],'沿警戒线翻折潮位',()=>({tide:[0,1,3,1.5,0],folded:false}),s=>{
 const inputs=seq(4).map(j=>'<input type="range" min="-1" max="5" step="0.5" value="'+s.tide[j+1]+'" aria-label="时刻 '+(j+1)+' 的潮位" data-wp-tide="'+(j+1)+'" style="left:'+((xx(j+1)-20)/2.6)+'%">').join('');
 return {body:head('上下拖动潮位点','警戒线 2')+'<div class="wpPlot"><div class="wpWater">'+water(s)+'</div>'+inputs+'</div><div class="gameStatus wpRead" role="status">'+tideStatus(s)+'</div>',
  undo:false,tools:btn('fold',s.folded?'收起倒影':'从首次触线处翻折','wpFold',reflection(s.tide)?'':'disabled')};
},s=>{s.folded=!s.folded});
})();
