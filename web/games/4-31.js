(()=>{
'use strict';
const {range,gcd,frac,fmt,trials,svg,boat,btn,go,quiet,row,status,undo,again,disabled,add}=window.CatGames.parts["prob-play"];
add(['4-31','4-64','4-89','5-3','5-11','5-40'],'自己走一条路',(id,kit)=>{
 const ice=id.startsWith('4-'),boatGame=id==='5-40',cat=id==='5-11';
 const labels=ice?['取冰','存冰']:cat||boatGame?['向左','向右']:['下移','上移'];
 const ends=ice?['空仓','满仓']:boatGame?['礁石','灯塔']:cat?['左桥头','右桥头']:['第 0 格','第 3 格'];
 const setups={'4-31':[[3,8,1,2]],'4-64':[[2,6,1,3]],'4-89':[[3,7,2,3],[1,5,1,3],[4,8,2,5]],'5-3':[[1,3,3,4]],'5-11':[[3,10,1,2]],'5-40':[[3,7,1,2],[4,6,1,2],[2,8,1,2]]}[id];
 let choice=0,path=[],sample=null;
 const random=()=>{
  const [start,max,p,d]=setups[choice],next=(path.at(-1)??start)+(Math.random()<p/d?1:-1);
  path.push(next);return next>0&&next<max;
 };
 return {
  view(){
   const [start,max,p,d]=setups[choice],here=path.at(-1)??start,done=here===0||here===max;
   const marker=cat?kit.cat(0):boatGame?boat:ice?'<i class="ppIce"></i>':svg('<g transform="rotate(28 20 16)"><path d="M16 5H24V11L28 15V28H12V15L16 11Z" fill="#87f2d0" stroke="#204957"/><path d="M16 2H24V7H16Z" fill="#d49a5a"/><path d="M14 18H26V25H14Z" fill="#ffe8bc"/></g>','40 32');
   const end=done?(ice?ends[+(here===max)]:'到达'+ends[+(here===max)])+'。':'';
   const hereText=ice?'现存 '+here+' 箱':'位置 '+(boatGame?here-start:here);
   return '<div class="ppWalk">'+range(max+1).map(i=>'<span class="'+(here===i?'ppHere':'')+'">'+(i===here?marker:'')+(boatGame?i-start:i)+'</span>').join('')+'</div>'+
    status((end||hereText+'，')+'已走 '+path.length+' 步。')+
    (done?'':row(btn('left',labels[0]+' '+frac(d-p,d)),btn('right',labels[1]+' '+frac(p,d))))+
    row(undo(path.length),done?go('sample','随机试千局'):go('random','随机一步'),done?'':quiet('fast','跑到终点'),again())+
    (sample?status('随机试 1,000 局，'+(cat?'':id==='4-31'?'先空仓 '+(1000-sample.high)+' 局。':(ice?'先满仓':'先到'+ends[1])+' '+sample.high+' 局。')+(cat||boatGame?'平均走 '+sample.mean+' 步。':'')):'')+
    (setups.length>1?row(quiet('example',boatGame?'示例　a＝'+(max-start)+'，b＝'+start+' ↻':'示例　i＝'+start+'，N＝'+max+'，p＝'+frac(p,d)+' ↻')):'');
  },
  act(a){
   if(a==='sample'){sample=trials(...setups[choice]);return}
   sample=null;
   if(a==='reset'||a==='example'){path=[];if(a==='example')choice=(choice+1)%setups.length}
   else if(a==='undo')path.pop();
   else if(a==='random')random();
   else if(a==='fast'){for(let i=0;i<5000&&random();i++){}}
   else path.push((path.at(-1)??setups[choice][0])+(a==='left'?-1:1));
  }
 };
});
})();
