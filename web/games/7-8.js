(()=>{
'use strict';
const {range,sum,shuffle,seq,up,num,sign,button,off,grid,bar,spec,register,play,insert,bestDays,days,dayLabel,chooseDays}=window.CatGames.parts["algo-play"];
function partition(s,index){
 if(index<0||index>=s.a.length||s.fixed.includes(index))return false;
 const pivot=s.a[index];
 const lo=Math.max(-1,...s.fixed.filter(i=>i<index))+1,hi=Math.min(s.a.length,...s.fixed.filter(i=>i>index));
 const part=s.a.slice(lo,hi);
 if(part.length<2)return false;
 s.count+=part.length-1;
 s.last=part.length-1;s.pivot=pivot;
 if(s.result==null&&part.includes(3)&&part.includes(7)&&pivot>=3&&pivot<=7)s.result=pivot;
 const l=part.filter(x=>x<pivot),r=part.filter(x=>x>pivot);
 s.a.splice(lo,part.length,...l,pivot,...r);s.fixed.push(lo+l.length);
 if(l.length===1)s.fixed.push(lo);if(r.length===1)s.fixed.push(hi-1);
}
const startIndex=Object.keys(spec).length;
register([8,43],'自己挑快排基准',n=>({a:shuffle(seq(n===8?9:10)),fixed:[],count:0}),(s,n)=>{
 const pair=n===8,done=pair?!!s.result:s.fixed.length===s.a.length;
 const msg=pair&&done?([3,7].includes(s.result)?s.result+' 当基准，3 和 7 直接比较了。':s.result+' 把 3 和 7 分到了两组，不会再直接比较。'):
  s.last?'基准 '+s.pivot+' 和同组的 '+s.last+' 个数各比一次。':'';
 return {body:bar(done?'本局结束':'点一个数当基准','比较 '+s.count+' 次')+
  grid(5,s.a.map((x,i)=>button('pivot:'+i,x,(s.fixed.includes(i)?'apFixed ':'')+(pair&&[3,7].includes(x)?'apTarget':''),off(done||s.fixed.includes(i)))).join('')),note:msg,
  actions:done?'':button('lot','随机选','gameGo'),again:'打乱'};
},(s,op,i,n)=>{
 if(op==='lot'){
  let eligible=range(s.a.length).filter(j=>!s.fixed.includes(j));
  if(n===8){
   const t=s.a.indexOf(3);
   eligible=eligible.filter(j=>!s.fixed.some(f=>Math.min(j,t)<f&&f<Math.max(j,t)));
  }
  i=eligible[Math.floor(Math.random()*eligible.length)];
 }
 return partition(s,i);
});
for(const g of spec.slice(startIndex))window.CatGames.register(g.id,g.title,(root,q,kit)=>play(root,q,kit,g));
})();
