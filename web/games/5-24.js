(()=>{
'use strict';
const {fmt,mint,gold,pink,sketch,line,dot,caption,lab}=window.CatGames.parts["more-dock"];
function sectors(root,q,kit){
 const seen=new Set();
 lab(root,kit,[['angle','方向 °',0,357.5,35,2.5]],[['turn','转 45°'],['draw','随机转']],(s,a)=>{
  if(a==='turn')s.angle=(s.angle+45)%360;
  if(a==='draw')s.angle=Math.floor(Math.random()*72)*5+2.5;
  const point=t=>[83+62*Math.cos(t*Math.PI/180),74-62*Math.sin(t*Math.PI/180)];
  const [u,v]=point(s.angle),x=(u-83)/62,y=(74-v)/62;
  const hit=x>1e-8&&x+y< -1e-8;
  if(s.angle%45)seen.add(Math.floor(s.angle/45));
  let chart='<circle cx="83" cy="74" r="62" fill="#1d4062"/>';
  for(let j=0;j<8;j++){
   const p=point(45*j),r=point(45*(j+1));
   if(seen.has(j))chart+='<path d="M83 74L'+p.join(' ')+' A62 62 0 0 0 '+r.join(' ')+'Z" fill="'+(j===6?'#237362':'#345881')+'"/>';
   chart+=line(83,74,...p);
  }
  chart+=line(83,74,u,v,gold,3)+dot(u,v,gold,5)+caption(219,35,'前段 '+fmt(x))+caption(219,63,'后段 '+fmt(y))+caption(219,91,'合计 '+fmt(x+y),hit?mint:gold)+caption(219,121,hit?'符合！':'未符合',hit?mint:pink);
  return [sketch(chart,148),'横轴是前段增量，纵轴是后段增量。转动指针，找出前段为正、合计为负的扇区。'];
 },(x,y)=>['angle',(Math.atan2(74-y,x-83)*180/Math.PI+360)%360]);
}
window.CatGames.register("5-24","潮汐罗盘",sectors);

})();
