(()=>{
'use strict';
const {amber,blue,mint,pink,dec,seq,pilot,dot,label,chart,result,bench}=window.CatGames.parts["more-math"];
function rings(root,q,kit){
 bench(root,kit,[['圆环内半径',0,0,1.8,.05],['环宽',.2,.05,.5,.05]],(a,w)=>{
  const b=a+w,area=Math.PI*(b*b-a*a),flux=Math.PI/2*(Math.exp(-2*a*a)-Math.exp(-2*b*b));
  const cloud=seq(32,i=>dot(76,72,64-i*2,blue,.27*Math.exp(-2*((64-i*2)/30)**2))).join('');
  return result(chart(cloud+'<circle cx="76" cy="72" r="'+(a+b)*15+'" stroke="'+amber+'" stroke-width="'+w*30+'" opacity=".74" fill="none"/>'+pilot(kit,3,198,4,26)+label(211,43,'环面积 '+dec(area))+label(211,70,'内缘亮度 '+dec(Math.exp(-2*a*a)))+label(211,96,'外缘亮度 '+dec(Math.exp(-2*b*b))),144),
   '这一圈贡献的亮度约为 '+dec(flux,5)+'。');
 },(x,y)=>({0:Math.hypot(x-76,y-72)/30}));
}
window.CatGames.register("3-12","圈出星云的光",rings);

})();
