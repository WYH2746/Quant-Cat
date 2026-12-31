(()=>{
'use strict';
const {clamp,fmt,btn,grid,top,status,go,specs,add,mount,setWindow,verdict,drop}=window.CatGames.parts["workshop-logic"];
const bases=[1.2,Math.sqrt(1.5),1.5**(2/3),1.45,1.5**1.5,2.25];
const baseLabels=['1.2','√1.5','<span>1.5<sup>2/3</sup></span>','1.45','<span>1.5<sup>3/2</sup></span>','2.25'];
function raise(x,v){return v>1e5?1e6:Math.min(1e6,x**v)}
const startIndex=Object.keys(specs).length;
add('2-10','自己转动幂塔星盘',()=>({i:0,seq:[bases[0]]}),s=>{
 const v=s.seq.at(-1),limit=v>=1e6,step=s.seq.length-1;
 const trail=s.seq.slice(-4).map(x=>x>=1e6?'≥10⁶':fmt(x,5)).join(' → ');
 return [top('底数 x','目标 1.5')+grid(3,bases.map((_,i)=>btn('base:'+i,baseLabels[i],s.i===i)))+
  '<div class="wlRibbon">'+trail+'</div>',limit?'读数已超过显示范围。':step?'第 '+step+' 次，'+baseLabels[s.i]+' 的 '+fmt(s.seq.at(-2),5)+' 次方 ≈ '+fmt(v,5):'',
  limit?'':go('power:1','升一次')+btn('power:10','连按十次')];
},(s,op,i)=>{
 if(op==='base'){s.i=i;s.seq=[bases[i]];return}
 for(let j=0;j<i&&s.seq.at(-1)<1e6;j++)s.seq.push(raise(bases[s.i],s.seq.at(-1)));
});
 for(const [id,{title}] of Object.entries(specs).slice(startIndex))window.CatGames.register(id,title,mount);
})();
