(()=>{
'use strict';
const {fmt,percent,mint,gold,pink,sketch,line,dot,caption,lab}=window.CatGames.parts["more-dock"];
function measureWindow(root,q,kit){
 // One example consistent with the two CDF values and the given density.
 // Work in twentieths so a dot on either edge is counted exactly.
 lab(root,kit,[['center','中心',1,3,1.3,.1],['width','窗口宽度',0,1,.8,.1]],[['two','对准 2'],['pin','只看一点']],(s,a)=>{
  if(a==='two')s.center=2;
  if(a==='pin')s.width=0;
  const middle=Math.round(s.center*20),radius=Math.round(s.width*10);
  const lo=middle-radius,hi=middle+radius,px=i=>12+(i-10)*4.6;
  const left=Math.max(15,lo),right=Math.min(65,hi);
  let mass=0;
  const strip=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
  let art=line(12,57,288,57)+strip(px(15),101,230,24,'#45688d')+strip(px(left),101,px(right)-px(left),24,mint);
  for(const [i,p] of [[20,.3],[40,.4],[60,.3]]){
   const hit=lo<=i&&i<=hi;
   if(hit)mass+=p;
   art+=line(px(i),57,px(i),57-p*71,hit?gold:'#6085a2',4)+dot(px(i),57-p*71,hit?gold:'#8ab5d5',5)+caption(px(i),77,i/20);
  }
  art+=line(px(lo),19,px(lo),127,gold,2)+line(px(hi),19,px(hi),127,gold,2);
  return [sketch(art+caption(150,14,'箱数落在窗口内：'+percent(mass),gold)+caption(150,149,'鱼长落在窗口内：'+percent((right-left)/50),mint),157),
   '示例中箱数是 1、2 或 3，鱼长在 0.75 到 3.25 厘米间均匀分布。'+(radius?'试试把窗口缩到一个点。':'箱数看点，鱼长看面积。')];
 },x=>['center',((x-12)/4.6+10)/20]);
}
window.CatGames.register("4-90","移动窗口比较概率和密度",measureWindow);

})();
