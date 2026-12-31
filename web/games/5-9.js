(()=>{
'use strict';
const {range,pick,paint,colors,svg,btn,go,quiet,row,grid,status,undo,again,pressed,disabled,add,circle}=window.CatGames.parts["prob-play"];
function conditionedRed(n,rng=Math.random){
 // A uniformly ordered pair copies the second color to the first. Only a
 // mixed pair changes red count. Keep every run ending red, never the others.
 let allRed=0,firstThree=0;
 for(let i=0;i<n;i++){
  let red=2,first;
  while(red>0&&red<6){
   const p=red*(6-red)/30,x=rng();
   if(x<p)red++;
   else if(x<2*p)red--;
   first??=red;
  }
  if(red===6){allRed++;if(first===3)firstThree++}
 }
 return {allRed,firstThree};
}
function buoy(c){
 return svg('<path d="M20 6V1" stroke="#f0d791" stroke-width="3"/><circle cx="20" cy="16" r="11" fill="'+c+'"/><path fill="white" d="M9 13H31V19H9Z"/><path fill="#143955" d="M4 24Q10 19 16 24T28 24Q33 19 39 24V32H4Z"/><path stroke="#76dedd" stroke-width="3" fill="none" d="M1 25Q7 21 13 25T25 25T39 25"/>','40 32');
}
add(['5-9','5-37','5-38'],'浮标换色',id=>{
 const fixedRed=id==='5-38';
 let n=fixedRed?6:id==='5-37'?5:3,selected=null,history=[],sample=null;
 const initial=()=>fixedRed?[0,0,1,1,1,1]:range(n);
 const get=()=>history.at(-1)||initial();
 const apply=(from,to)=>{history.push(paint(get(),from,to));selected=null};
 const roll=()=>{
  const first=selected??pick(range(n)),second=pick(range(n).filter(i=>i!==first));
  apply(first,second);
 };
 const names=['红','蓝','黄','绿','紫','粉'];
 const reds=xs=>xs.filter(v=>v===0).length;
 return {
  view(){
   const items=get(),k=new Set(items).size,done=k===1;
   const label=fixedRed?'红色 '+reds(items)+' 枚':'剩 '+k+' 种颜色';
   const end=!done?'':!fixedRed?'全部变成'+names[items[0]]+'色了！':
    items[0]!==0?'最后没有全红，这局不计入。':'最后全红，第一轮后有 '+reds(history[0])+' 枚红色浮标。';
   const prompt=selected===null?'先选一枚要改色的浮标。':(selected+1)+' 号要变成哪一枚的颜色？';
   return row('<b>第 '+history.length+' 轮　'+label+'</b>',id==='5-37'?quiet('size','换成 '+(n===6?2:n+1)+' 枚'):'')+
    grid(n===6?3:n,items.map((v,i)=>btn(i,buoy(colors[v])+'<span>'+(i+1)+' 号</span>','class="ppPupil" aria-label="'+(i+1)+' 号，'+names[v]+'色" '+pressed(i===selected)+disabled(done))))+
    status(done?end:prompt)+
    row(undo(history.length||selected!==null),done?'':go('random','随机一轮'),done?'':quiet('fast','跑到同色'),again())+
    (fixedRed?row(quiet('count','随机试 3,000 局')):'')+
    (sample?status('有 '+sample.allRed+' 局最后全红，其中 '+sample.firstThree+' 局在首轮后有 3 枚红标。'):'');
  },
  act(a){
   if(a==='reset'||a==='size'){if(a==='size')n=n===6?2:n+1;selected=null;history=[];sample=null}
   else if(a==='undo'){if(selected!==null)selected=null;else history.pop()}
   else if(a==='random')roll();
   else if(a==='count')sample=conditionedRed(3000);
   else if(a==='fast'){for(let i=0;i<1500&&new Set(get()).size>1;i++)roll()}
   else if(selected===null)selected=+a;
   else if(selected===+a)selected=null;
   else apply(selected,+a);
  }
 };
});
})();
