(()=>{
'use strict';
const {clamp,round,fmt,anchor,call,put,gold,blue,mint,red,ink,button,reset,group,stat,tag,drawing,register,at,delta}=window.CatGames.parts["math-play"];
function closing(path){
 const mean=path.reduce((x,y)=>x+y,0)/path.length;
 return {mean,alive:path.every(x=>x<65),barrier:path.some(x=>x>=65)?0:call(path.at(-1),55),asian:call(mean,55)};
}
register('6-81','改收盘价，比较两张期权',()=>{
 const path=[50,70,60];
 let day=1,checked=false;
 return {
  drag(x,y){day=clamp(Math.round(at(x,0,2)),0,2);path[day]=clamp(Math.round(at(1-y,30,90,13,143)),30,90);checked=true},
  play(id){
   if(id==='settle'){checked=true;return}
   if(id[0]==='d'){day=Number(id[1]);return}
   path[day]=clamp(path[day]+delta(id),30,90);checked=true;
  },
  view(){
   const {mean,alive,barrier,asian}=closing(path),g=drawing(0,2,30,90,143);
   g.line(0,65,2,65,red,2,'5 4');g.text(.04,65,'作废线 65',red,'start',-5);
   g.line(0,mean,2,mean,mint,1.6,'3 3');
   for(let i=0;i<3;i++){if(i)g.line(i-1,path[i-1],i,path[i],blue,2);g.dot(i,path[i],i===day?gold:blue,6)}
   const image=g.svg();
   const info=checked?stat((alive?'未触线，第一张支付 ':'第 '+(path.findIndex(x=>x>=65)+1)+' 天触线，第一张支付 ')+tag(fmt(barrier)+' 币'),'均价 '+fmt(mean)+'，第二张支付 '+tag(fmt(asian)+' 币',mint)):stat('点一天，改它的收盘价。');
   const days=path.map((s,i)=>button('d'+i,'第'+(i+1)+'天 '+s,i===day?'mpChosen':'',false,'aria-pressed="'+(i===day)+'"'));
   return {image,info,controls:group(...days)+group(button('p-','−1','',path[day]===30),button('p+','＋1','',path[day]===90),checked?reset():button('settle','结算','gameGo'))};
  }
 };
});
})();
