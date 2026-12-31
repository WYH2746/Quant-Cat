(()=>{
'use strict';
const {range,sum,shuffle,seq,up,num,sign,button,off,grid,card,bar,spec,register,play,insert,write,bestDays,days,dayLabel,chooseDays}=window.CatGames.parts["algo-play"];
function mergeStart(n,ordered=false){
 const a=n===7?[8,3,14,1,6,13,10,7,12,16,4,9,11,5,15,2]:ordered?seq(8):shuffle(seq(8));
 return {runs:a.map(x=>[x]),out:[],buffer:[],count:0,level:1};
}
function merge(s,op,j){
 if(s.runs.length<2)return false;
 if(op==='take')return write(s,j);
 const level=s.level,count=s.runs.length;
 do{
  const [a,b]=s.runs;write(s,!b.length||a[0]<b[0]?0:1);
 }while(level===s.level&&(op==='level'||s.runs.length===count));
}
const startIndex=Object.keys(spec).length;
register([7,42],'合并鱼箱和船号',n=>mergeStart(n),(s,n)=>{
 const done=s.runs.length===1,total=n===7?16:8;
 const runs=s.runs.slice(0,2).map((a,i)=>'<div class="apRun">'+(a.length?button('take:'+i,a[0],'apFront','aria-label="写入 '+a[0]+'"')+a.slice(1).map(x=>card(x)).join(''):'已取完')+'</div>').join('');
 const filled=s.out.flat().concat(s.buffer);
 return {body:bar(done?'全部排好':'第 '+s.level+' 层，先取小的','写入 '+s.count+' 次')+
  (done?'':runs)+grid(8,range(total).map(i=>card((done?s.runs[0]:filled)[i]??'·',done||i<filled.length?'mint':'')).join(''),'apBoxes'),
  note:s.error,actions:(done?'':button('pair','合完这组')+button('level','合完这层'))+(n===42?button('ordered','试试有序输入'):''),again:n===7?'重来':'打乱'};
},(s,op,i,n)=>{if(op==='ordered'){Object.assign(s,mergeStart(n,true));s.error=''}else return merge(s,op,i)});

// Splitting at a pivot exposes only comparisons between the pivot and its own run.
for(const g of spec.slice(startIndex))window.CatGames.register(g.id,g.title,(root,q,kit)=>play(root,q,kit,g));
})();
