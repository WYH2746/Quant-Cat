(()=>{
'use strict';
const {range,pick,gcd,frac,btn,go,quiet,row,status,undo,again,disabled,add}=window.CatGames.parts["prob-play"];
add(['5-1','5-2','5-57','5-58','5-59'],'路线分支',id=>{
 const {names,edges,limit,start}=({
  '5-1':{names:['晴','雾'],edges:[[0,0,0,1],[0,1]],start:[0],limit:3},
  '5-2':{names:['甲港','乙港','丙港'],edges:[[1,2],[0],[2]],start:[]},
  '5-57':{names:['东港','西港'],edges:[[0,0,0,1],[0,0,0,1,1]],start:[],limit:3},
  '5-58':{names:['甲港','乙港','丙港','丁港'],edges:[[1,3],[2],[1],[3]],start:[]},
  '5-59':{names:['甲区','乙区','出雾'],edges:[[1,2],[0,1],[2]],start:[0]}
 })[id];
 let path=start.slice();
 const from=i=>i===undefined?(id==='5-57'?[0,0,1]:range(names.length)):edges[i];
 const probability=(arr,x)=>arr.filter(i=>i===x).length;
 return {
  view(){
   const last=path.at(-1),pool=from(last),choices=[...new Set(pool)];
   const absorbed=choices.length===1&&choices[0]===last,done=path.length===limit||absorbed;
   let text=path.length?'下一步去哪？':'选择起点。';
   if(limit&&path.length){
    let a=1,b=1;
    for(let i=start.length;i<path.length;i++){
     const pool=from(path[i-1]);a*=probability(pool,path[i]);b*=pool.length;
    }
    text='这条路径的概率是 '+frac(a,b)+'。';
   }else if(id==='5-59')text='已经过了 '+(path.length-1)+' 分钟。';
   else if(absorbed)text='到了'+names[last]+'，之后一直停在这里。';
   else if(path.length>1&&last===path[0])text='第 '+(path.length-1)+' 步回到了起点。';
   const buttons=choices.map(i=>btn(i,(choices.length===1?'去':'')+names[i]+(!path.length&&!limit||choices.length===1?'':' '+frac(probability(pool,i),pool.length))));
   return (path.length?'<div class="ppTrail">'+(path.length>7?'… → ':'')+path.slice(-7).map(i=>names[i]).join(' → ')+'</div>':'')+
    status(text)+(done?'':row(...buttons))+row(undo(path.length-start.length),done||choices.length===1?'':go('roll','随机走'),again());
  },
  act(a){
   if(a==='reset')path=start.slice();
   else if(a==='undo')path.pop();
   else path.push(a==='roll'?pick(from(path.at(-1))):+a);
  }
 };
});
})();
