(()=>{
'use strict';
const {list,roll,round,action,row,say,ink,slide,dock}=window.CatGames.parts["more-prob"];
function pools(root,q){
 const bottles=q.key==='4-95',two=q.key==='4-75';
 let top=two?1:.8,low=two?0:.3,point=[.35,.62];
 const inPool=(a,b)=>Math.max(a,b)<=top;
 const qualifies=(a,b)=>inPool(a,b)&&(bottles?Math.min(a,b)<=low:Math.min(a,b)>=low);
 dock(root,()=>{
  const side=Math.max(top-low,0);
  const area=bottles?top*top-side*side:side*side;
  const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+(1-y-h)+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
  const target=bottles?rect(0,0,top,top,'#3eaaa7')+rect(low,low,side,side,'#386997'):rect(low,low,side,side,'#3eaaa7');
  const canvas=rect(0,0,1,1,'#0f1e39')+rect(0,0,top,top,'#386997')+target+
   list(9).map(i=>'<path d="M0 '+(i+1)/10+'H1 M'+(i+1)/10+' 0V1" stroke="#a3ceff" stroke-width=".002"/>').join('')+
   '<circle cx="'+point[0]+'" cy="'+(1-point[1])+'" r=".034" fill="#ffdd7d" stroke="#152646" stroke-width=".012"/>';
  const legend=bottles?'两瓶都 ≤ '+top+'<br>至少一瓶 ≤ '+low:'两池都 ≤ '+top+'<br>两池都 ≥ '+low;
  const measure=bottles?'绿色面积 '+round(area,4):'绿色 '+round(area,4)+' ÷ 已知区域 '+round(top*top,4);
  const hit=qualifies(...point),allowed=inPool(...point);
  return '<div class="mpField"><svg data-mp-field viewBox="0 0 1 1" aria-label="点击设置两个位置">'+canvas+'</svg><div>'+legend+'<br>'+ink(point.join('，'))+'<br>'+(hit?'两条都满足':!allowed?'超过上限':'只满足第一条')+'</div></div>'+
   say(measure)+(low>top&&!bottles?say('下限超过上限，没有可行水位。'):'')+
   row(action('swap','交换位置'),action('rand',bottles?'再投一对':'换一组水位'));
 },(k,v)=>{
  if(k==='low')low=v;
  else if(k==='top')top=v;
  else if(k==='pick')point=v;
  else if(k==='swap')point.reverse();
  else point=point.map(()=>roll(101)/100);
 },()=>slide('top',bottles?'右瓶上限':'已知上限',top,.05,1,.05)+slide('low',bottles?'左瓶上限':'要求下限',low,0,1,.05));
}
window.CatGames.register("4-75","给两座水池划合格区",pools);
window.CatGames.register("4-94","试出两池水位的边界",pools);
window.CatGames.register("4-95","投放双瓶，圈出联合区域",pools);

})();
