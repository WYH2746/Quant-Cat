(()=>{
'use strict';
const {fmt,arr,mint,gold,pink,sketch,line,dot,curve,lab}=window.CatGames.parts["more-dock"];
function squareMeter(root,q,kit){
 lab(root,kit,[['x','潮位',-4,4,1,.25]],[['flip','换到相反潮位']],(s,a)=>{
  if(a==='flip')s.x=-s.x;
  const x=v=>150+31*v,y=v=>102-5.6*v*v;
  return [sketch(line(10,102,290,102)+line(150,6,150,109)+curve(arr(81,i=>[x(i/10-4),y(i/10-4)]),'#5598bf')+
   line(x(s.x),y(s.x),x(-s.x),y(s.x),gold)+dot(x(-s.x),y(s.x),gold,4)+dot(x(s.x),y(s.x),mint,6),112),
   '平方表显示 '+fmt(s.x**2,4)+'。正负潮位可以有同一个平方值。'];
 },x=>['x',(x-150)/31]);
}
window.CatGames.register("5-23","潮位与平方表",squareMeter);

})();
