(()=>{
'use strict';
const {clamp,round,fmt,anchor,gold,blue,mint,red,ink,button,reset,group,stat,tag,drawing,register,at,delta}=window.CatGames.parts["math-play"];
function signal(key,degrees){
 const z=key==='3-50'?.6:.8,common=.6*z,rest=.8*(z===.6?.8:.6);
 const a=degrees*Math.PI/180;
 return {common,rest,angle:a,corr:round(common+rest*Math.cos(a))};
}
register('3-50 3-55','转动剩余向量',key=>{
 let angle=90;
 return {
  drag(x,y){
   const px=at(x,-2,2),py=at(1-y,-1,1,13,162);
   angle=(360+Math.round(Math.atan2(py,px)*180/Math.PI))%360;
  },
  play(id){angle=(angle+360+delta(id)*5)%360},
  view(){
   const r=signal(key,angle),g=drawing(-2,2,-1,1,162),z=key==='3-50'?.8:.6;
   for(let i=0;i<36;i++){
    const a=i*Math.PI/18,b=a+Math.PI/18;
    g.line(z*Math.cos(a),z*Math.sin(a),z*Math.cos(b),z*Math.sin(b),'#385983',1.5);
   }
   g.arrow(.8,0,mint);g.text(.95,0,'Y 的箭头',mint,'start',5);
   const x=z*Math.cos(r.angle),y=z*Math.sin(r.angle);
   g.arrow(x,y,gold);g.dot(x,y);g.text(-1.95,.82,'拖动 Z 的箭头',gold,'start',0);
   return {image:g.svg(),info:stat('去掉 X 后，两箭头夹角为 '+Math.min(angle,360-angle)+'°。','相关系数 '+fmt(r.common)+' '+(r.corr<r.common?'−':'＋')+' '+fmt(Math.abs(r.corr-r.common))+' ＝ '+tag(fmt(r.corr))),
    controls:group(button('r-','顺时针 5°'),button('r+','逆时针 5°'))};
  }
 };
});
})();
