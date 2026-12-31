(()=>{
'use strict';
const {list,round,action,row,say,grid,off,fish,dock}=window.CatGames.parts["more-prob"];
function silver(root){
 let set=[];
 const seen=new Set();
 dock(root,()=>{
  const code=set.slice().sort().join('');
  return grid(5,list(5).map(i=>action(i,fish(set.includes(i)?'#f2f6ff':'#489acf'),set.includes(i),'aria-label="第 '+(i+1)+' 条鱼"')))+
   row(action('keep','收下这一对',undefined,'class="gameGo" '+off(set.length!==2||seen.has(code))),action('clear','清空记录'))+
   say('选中 '+set.length+' 条银鳞鱼。'+(set.length===2?'这种排列的概率是 8/243。':'选两条组成一对。'))+
   (seen.size?'<div class="mpDots">'+[...seen].map(pair=>'<b>'+[...pair].map(x=>+x+1).join('、')+'</b>').join('')+'</div>'+
   say('已收集 '+seen.size+' 种，共占 '+(seen.size*8)+'/243。'+(seen.has(code)?'这一对已经收过了。':'')):'');
 },k=>{
  if(k==='clear'){set=[];seen.clear()}
  else if(k==='keep'){if(set.length===2)seen.add(set.slice().sort().join(''))}
  else if(set.includes(+k))set=set.filter(x=>x!==+k);
  else if(set.length<2)set.push(+k);
  else set=[set[1],+k];
 });
}
window.CatGames.register("4-34","收集不同的银鳞鱼组合",silver);

})();
