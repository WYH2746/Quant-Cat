(()=>{
'use strict';
const {clamp,round,fmt,pair,anchor,gold,blue,mint,red,ink,button,reset,group,stat,tag,edit,drawing,register,at,delta}=window.CatGames.parts["math-play"];
function mapVector(key,x,y,b=false){
 switch(key){
 case '3-26':return [3*x+y,x+3*y];
 case '3-54':return [3*x+2*y,2*x+3*y];
 case '3-71':return [2*x+(b?y:0),2*y];
 case '3-72':return [4*x+y,x+4*y];
 }
}
register('3-26 3-54 3-71 3-72','移动向量，比较变换前后',key=>{
 const step=key==='3-26',ab=key==='3-71';
 let x=1,y=step?-1:0,b=false,turn=0;const undo=[];
 const set=(i,j)=>{if(i||j){x=i;y=j;turn=0;undo.length=0}};
 return {
  drag(u,v){set(Math.round(at(u,-4,4)),Math.round(at(1-v,-2,2,13,162)))},
  play(id){
   if(id==='back'){[x,y]=undo.pop();turn--;return}
   if(id==='step'){undo.push([x,y]);[x,y]=mapVector(key,x,y);turn++;return}
   if(id==='swap'){b=!b;return}
   let i=x,j=y;
   if(id[0]==='x')i+=delta(id);else j+=delta(id);
   if(!i&&!j){if(id[0]==='x')i=delta(id);else j=delta(id)}
   set(clamp(i,-4,4),clamp(j,-2,2));
  },
  view(){
   const [a,c]=mapVector(key,x,y,b),g=drawing(-4,4,-2,2,162);
   const n=Math.hypot(x,y),factor=(p,q)=>Math.max(1,Math.abs(p)/3.8,Math.abs(q)/1.8);
   const scale=factor(x,y);
   g.axes();
   if(!step){g.arrow(a/factor(a,c),c/factor(a,c),gold);g.text(-3.95,1.8,'只看方向',blue,'start',7)}
   g.arrow(x/scale,y/scale,mint);g.dot(x/scale,y/scale,mint);
   if(step&&turn){
    const [i,j]=undo.at(-1);
    g.arrow(i/scale,j/scale,gold);g.dot(i/scale,j/scale,gold,3.5);
   }
   const dir=Math.abs(x)===Math.abs(y)?'('+(x<0?'−':'')+'1, '+(y<0?'−':'')+'1)/√2':pair([x/n,y/n]);
   const same=x*c===a*y,unit=key==='3-72'?'单位方向 '+dir:'';
   const result=same?(a===x&&c===y?'方向和长度都没变':'同向，长度变为原来的 '+fmt(Math.hypot(a,c)/n)+' 倍'):'方向改变了';
   const info=step?stat((turn?'第 '+turn+' 次校准后 ':'起点 ')+tag(pair([x,y]),mint)):
    stat(key==='3-72'?tag(unit,mint):tag(pair([x,y]),mint)+' → '+tag(pair([a,c])),result);
   const axes=edit('x','x',fmt(x),-4,4,x)+edit('y','y',fmt(y),-2,2,y);
   const controls=step?(!turn?axes:'')+group(button('back','撤销','gameQuiet',turn===0),button('step','校准一次','gameGo',turn>=8),reset()):axes+(ab?group(button('swap',b?'矩阵 B → A':'矩阵 A → B')):'');
   return {image:g.svg(),info,controls};
  }
 };
});
})();
