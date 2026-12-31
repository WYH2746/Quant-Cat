(()=>{
'use strict';
const {span,lock,label,btn,row,status,grid,restart,nudge,board}=window.CatGames.parts["logic-play"];
function branches(n,k){return [2*k,2*(n-2*k),2*k]}
function pearls(root){
 board(root,()=>({n:36,k:10}),s=>{
  const {n,k}=s,counts=branches(n,k),max=Math.max(...counts);
  return nudge('total','总颗数','共 '+n+' 颗',n>3,n<60)+
   nudge('pan','每盘颗数','每盘 '+k+' 颗，盘外 '+(n-k*2)+' 颗',k>1,k*2+2<=n)+
   grid(3,counts.map((c,i)=>'<div class="lpCount '+(c>27?'lpTooMany':'')+'">'+['左盘重','平衡','右盘重'][i]+'<b>'+c+' 种</b></div>'))+
   status(max>27?'可能性超过 27 种，后三次就分不清。':'最多剩 '+max+' 种可能，没超过 27 种。');
 },(s,id)=>{
  const d=id.endsWith('1')?1:-1,n=s.n+(id.startsWith('total')?d:0);
  return {n,k:Math.min(Math.floor(n/2),s.k+(id.startsWith('pan')?d:0))};
 });
}

// Each cat's guess is computed from observations, never its own hidden hat.
window.CatGames.register("2-57","分配称量次数",pearls);

})();
