(()=>{
'use strict';
const {range,gcd,frac,combos,svg,boat,btn,go,quiet,row,grid,status,undo,again,disabled,add}=window.CatGames.parts["prob-play"];
function fillCounts(s){
 const east=s.filter(i=>i===0).length+1,west=2+s.length-east;
 let chances=1,a=1,b=1;
 for(const i of s){
  chances*=(i===0?a:b)/(a+b);
  if(i===0)a++;else b++;
 }
 return {east,west,chances};
}
add(['4-32','4-65'],'海鸥选船',id=>{
 const max=id==='4-32'?6:80;
 let path=[];
 const random=()=>{const {east,west}=fillCounts(path);path.push(Math.random()<east/(east+west)?0:1)};
 return {
  view(){
   const {east,west,chances}=fillCounts(path),n=east+west,done=n===max;
   const progress=n<=12?'这串顺序的概率是 '+frac(1,Math.round(1/chances))+'。':'已有 '+n+' 只，下一只按两船的比例落脚。';
   const result=max===6?'有 '+combos(4,east-1).length+' 种顺序能这样分，每种概率是 '+frac(1,Math.round(1/chances))+'。':'78 只新海鸥里，有 '+(east-1)+' 只落在东船。';
   return grid(2,[east,west].map((v,i)=>btn(i,boat+'<b>'+(i?'西':'东')+'船 '+v+' 只</b>'+(done?'':'下一只 '+frac(v,n)),'class="ppGull"'+disabled(done))))+
   (path.length?'<div class="ppTrail">'+(path.length>10?'… ':'')+path.slice(-10).map(i=>i?'西':'东').join(' ')+'</div>':'')+
   status(n===2?'点船安排下一只海鸥落脚。':done?result:progress)+
   row(undo(path.length),done?'':go('random','随机落脚'),max===80&&!done?quiet('fast','补到 80 只'):'',again());
  },
  act(a){
   if(a==='undo')path.pop();
   else if(a==='reset')path=[];
   else if(a==='random')random();
   else if(a==='fast'){while(path.length+2<max)random()}
   else path.push(+a);
  }
 };
});
})();
