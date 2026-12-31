(()=>{
'use strict';
const {list,total,round,action,row,say,ink,slide,dock}=window.CatGames.parts["more-prob"];
function balance(root){
 let center=3;
 dock(root,()=>{
  const dist=list(6).map(i=>(i+2-center)**2),t=total(dist);
  return '<div class="mpHistory">'+dist.map((d,i)=>'<span class="mpCol">'+round(d)+'<i style="height:'+Math.max(1,d*2.8)+'px"></i>'+ink(i+2)+'</span>').join('')+'</div>'+
   say('相对 '+center+' 号，六个泊位的平均平方距离是 '+round(t/6,3)+'。')+
   row(action('pair','看左右配对'));
 },(k,v)=>{if(k==='pair')center=4.5;else center=v},()=>slide('x','中心位置',center,2,7,.5));
}
window.CatGames.register("4-77","把泊位号码左右配平",balance);

})();
