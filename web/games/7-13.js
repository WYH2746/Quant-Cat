(()=>{
'use strict';
const {pick,range,btn,action,status,reset,add}=window.CatGames.parts["market-games"];
function priceTable(small,longest=false,rng=Math.random){
 const rows=small?6:8,cols=small?6:12;
 const table=range(rows).map(()=>range(cols));
 for(let r=0;r<rows;r++){
  for(let c=0;c<cols;c++){
   if(longest)table[r][c]=r*cols+c+1;
   else if(small&&!r)table[r][cols-1-c]=c?table[0][cols-c]-pick([3,4,5,6,7],rng):63;
   else table[r][c]=Math.max(table[r-1]?.[c]||0,table[r][c-1]||0)+pick([1,2,3,4,5],rng);
  }
 }
 return table;
}
function excluded(row,col,trace,target){
 return trace.some(({r,c,v})=>v>target?row>=r&&col>=c:v<target&&row<=r&&col<=c);
}
// 7-61 counts probes along the prescribed staircase. 7-13 is free exploration.
function validPriceStep(last,target,r,c){
 if(last.v===target||r<0||c<0)return false;
 return last.v>target ? r===last.r&&c===last.c-1 : c===last.c&&r===last.r+1;
}
add(['7-13','7-61'],'找报价',key=>{
 const small=key==='7-13';
 const cols=small?6:12,rows=small?6:8;
 let table,target,trace,longest=false,notice='';
 function start(){
  table=priceTable(small,longest);
  target=small?50:longest?table[rows-1][0]:pick(table.flat().filter(v=>v!==table[0][cols-1]));
  trace=[{r:0,c:cols-1,v:table[0][cols-1]}];
 }
 start();
 return {
  act(id){
   const last=trace.at(-1);
   notice='';
   if(id==='reset'||id==='long'){longest=id==='long';start();return}
   if(id==='undo'){trace.pop();return}
   const r=id==='left'?last.r:id==='down'?last.r+1:Math.floor(+id/cols);
   const c=id==='left'?last.c-1:id==='down'?last.c:+id%cols;
   if(!small&&!validPriceStep(last,target,r,c)){
    notice=last.v+(last.v>target?' 大于 ':' 小于 ')+target+'，应向'+(last.v>target?'左':'下')+'移一格。';
    return;
   }
   trace.push({r,c,v:table[r][c]});
  },
  html(){
   const last=trace.at(-1),hit=last.v===target;
   const blocked=(r,c)=>excluded(r,c,trace,target);
   const empty=table.every((row,r)=>row.every((_,c)=>blocked(r,c)));
   const done=hit||empty;
   const cells=table.map((row,r)=>row.map((v,c)=>{
    const seen=trace.some(s=>s.r===r&&s.c===c);
    const here=r===last.r&&c===last.c;
    const crossed=blocked(r,c)&&(!small||trace.length>1);
    const label='第 '+(r+1)+' 行第 '+(c+1)+' 列'+(seen?'，'+v:crossed?'，已排除':'');
    return btn(r*cols+c,seen||done?v:crossed?'×':'·','mkTile '+(here?'mkTileHere':seen?'mkSeen':crossed?'mkOut':''),done||here,label);
   }).join('')).join('');
   const note=hit?'找到了 '+target+'！':empty?'全部排除，表里没有 '+target+'。':
    '第 '+(last.r+1)+' 行第 '+(last.c+1)+' 列，'+last.v+(last.v>target?' 大于 ':' 小于 ')+target+'。';
   const move=done?[reset(),small?'':btn('long','挑战最长路线')]:
    [btn('left','← 左移','',last.c===0),btn('down','↓ 下移','',last.r===rows-1)];
   return '<div class="mkToggle"><strong>目标 '+target+'</strong>已查 '+trace.length+' 次</div>'+
    '<div class="mkTable '+(small?'mkSmall':'')+'" style="--cols:'+cols+'">'+cells+'</div>'+
    status(notice||note)+action(...move,btn('undo','撤回','gameQuiet',trace.length===1));
  }
 };
});
})();
