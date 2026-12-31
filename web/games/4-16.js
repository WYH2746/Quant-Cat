(()=>{
'use strict';
const {round,action,row,say,grid,fish,dock}=window.CatGames.parts["more-prob"];
function boxes(root,q){
 let inspect=q.key==='4-58',filter=false;
 const removed=new Set();
 const scenarios=()=>[[1,1],[1,0],[0,1],[0,0]].flatMap(p=>inspect?[0,1].map(i=>[p,i]):[[p,-1]]);
 dock(root,()=>{
  const cases=scenarios();
  let kept=0,double=0;
  const tiles=cases.map(([p,i],k)=>{
   const yes=!removed.has(k);
   if(yes){kept++;if(p.every(Boolean))double++}
   const label=p.map(g=>g?'金':'银').join('')+(i<0?'':i?'，开右箱':'，开左箱');
   return action(k,p.map((g,j)=>'<span class="'+(i===j?'mpCheck':'')+'">'+fish(g?'#ffcd56':'#afcde7')+'</span>').join(''),yes,'class="mpCase'+(yes?'':' mpOut')+'" aria-label="'+label+'"');
  });
  return row(action('lamp','仪器看两箱',!inspect),action('coin','掷币开一箱',inspect))+
   grid(inspect?4:2,tiles)+row(action('filter',filter?'恢复全部':inspect?'只看开出金鱼':'只看亮灯',filter))+
   say((inspect?'框住的是打开的箱子。':'')+kept+' 种等可能结果中，'+double+' 种是双金鱼。');
 },k=>{
  if(k==='filter'){
   filter=!filter;removed.clear();
   if(filter)scenarios().forEach(([pair,i],k)=>{if(i<0?!pair.some(Boolean):!pair[i])removed.add(k)});
  }else if(k==='lamp'||k==='coin'){inspect=k==='coin';filter=false;removed.clear()}
  else{
   if(removed.has(+k))removed.delete(+k);else removed.add(+k);
   filter=false;
  }
 });
}
window.CatGames.register("4-16","换一种方式验鱼箱",boxes);
window.CatGames.register("4-58","掷币后再开箱",boxes);

})();
