(()=>{
'use strict';
const {fmt,mint,gold,pink,sketch,line,dot,curve,caption,lab}=window.CatGames.parts["more-dock"];
function bend(root,q,kit){
 lab(root,kit,[['mid','中间报价',4.2,6.2,5.2,.1]],[['orig','用题中报价']],(s,a)=>{
  if(a==='orig')s.mid=5;
  const y=v=>89-(v-4.2)*34,L=(s.mid-4.2)/2,R=(6.2-s.mid)/2;
  const points=[[35,y(4.2)],[150,y(s.mid)],[265,y(6.2)]];
  const scene=line(...points[0],...points[2],gold,2)+curve(points)+points.map((p,i)=>dot(...p,mint,5)+caption(p[0],p[1]-9,fmt([4.2,s.mid,6.2][i]))+caption(p[0],111,48+2*i)).join('');
  return [sketch(scene,120),'左右斜率分别是 '+fmt(L)+' 和 '+fmt(R)+'。两端连线没变，右斜率减去左斜率得 '+fmt(R-L)+'。'];
 },(x,y)=>['mid',4.2+(89-y)/34]);
}
window.CatGames.register("7-29","改变中点，看斜率与弯曲程度",bend);

})();
