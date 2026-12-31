(()=>{
'use strict';
const {clamp,gold,blue,mint,red,ink,button,reset,stat,tag,edit,register,delta}=window.CatGames.parts["math-play"];
register('6-86','凑齐损失最大的五天',()=>{
 const count=[0,0,0],cap=[1,2,97],losses=[80,10,0];
 const total=()=>count.reduce((x,y)=>x+y,0);
 return {
  play(id){const i=+id[0];if(delta(id)<0&&count[i])count[i]--;else if(delta(id)>0&&count[i]<cap[i]&&total()<5)count[i]++},
  view(){
   const k=total(),v=count.flatMap((n,i)=>Array(n).fill(losses[i])),sum=v.reduce((a,b)=>a+b,0);
   const image='<div class="mpTail">'+Array.from({length:5},(_,i)=>'<b>'+(v[i]??'·')+'</b>').join('')+'</div>';
   const info=stat('已选 '+k+' 天，共亏 '+sum+' 币。',k===5?sum===100?'平均亏 '+tag(sum/5)+' 币，另 95 天没亏。':'还有损失更大的日子没选。':'');
   return {image,info,controls:count.map((n,i)=>edit(i,'亏 '+losses[i]+' 币',n+' / '+cap[i],0,k===5?n:cap[i],n)).join('')};
  }
 };
});
})();
