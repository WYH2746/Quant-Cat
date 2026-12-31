(()=>{
'use strict';
const {range,sum,up,num,sign,button,picked,off,grid,bar,spec,register,play,insert,bestDays,days,dayLabel,chooseDays,bits}=window.CatGames.parts["algo-play"];
function wiring(mask){
 const seen=new Map();let clash=null;
 for(let i=1;i<=700;i++){
  const code=i&mask;
  if(seen.has(code))clash ||= [seen.get(code),i];else seen.set(code,i);
 }
 return {count:seen.size,clash};
}
const startIndex=Object.keys(spec).length;
register([16,20,50],'接线与二进制',n=>({value:n===16?12:0}),(s,n)=>{
 const v=s.value,len=n===16?6:10,active=bits(v,len).split('1').length-1;
 const lights=range(len).map(i=>{
  const exp=len-1-i,on=v&(1<<exp);
  return button('bit:'+exp,(n===16?'':'<small>第'+(exp+1)+'位</small>')+'<b>'+(n===16?Number(!!on):on?'●':'○')+'</b>'+(n===16?'':'<span>'+(1<<exp)+'</span>'),'apBit',picked(on)+' aria-label="从右数第 '+(exp+1)+' 位，权值 '+(1<<exp)+'"');
 }).join('');
 if(n===16){
  const line=(label,x)=>'<div class="apBinary">'+label+'<b>'+bits(x,6)+'</b></div>';
  return {body:bar('点一位，改变 n','n ＝ '+v)+grid(6,lights)+(v?line('n − 1',v-1)+line('按位与',v&(v-1)):''),
   note:!v?'0 不是 2 的幂，要先排除。':active===1?'只有一个 1，按位与后变成了 0。':'按位与消掉了最右边的 1，还剩 '+(active-1)+' 个 1。',undo:false};
 }
 if(n===20){
  const {count,clash}=wiring(v);
  return {body:bar('已接 '+active+' 盏灯','亮灯方式 '+count+' 种')+'<div class="apRule">每盏灯只接对应位是 1 的航标。</div>'+grid(5,lights),
   note:clash?clash[0]+' 号和 '+clash[1]+' 号故障时，亮灯情况相同。':'700 个航标都能区分。',undo:false};
 }
 const selected=range(len).filter(i=>v&(1<<i)).map(i=>1<<i);
 return {body:bar('照题目点亮检测灯','已亮 '+active+' 盏')+grid(5,lights),
 note:!v?'':selected.join(' ＋ ')+' ＝ '+v+(v>512?'，超出了航标范围。':''),undo:false};
},(s,op,i)=>{s.value^=1<<i});
for(const g of spec.slice(startIndex))window.CatGames.register(g.id,g.title,(root,q,kit)=>play(root,q,kit,g));
})();
