(()=>{
'use strict';
const {list,roll,round,pct,action,go,row,say,grid,ink,slide,dock}=window.CatGames.parts["more-prob"];
function deadline(root,q){
 const lamp=q.key==='4-74';
 let n=3,x=.5,values=[.2,.4,.8],runs=0,sum=0,bins=Array(20).fill(0);
 const keyTime=a=>lamp?Math.min(...a):Math.max(...a);
 dock(root,()=>{
  const passed=values.filter(v=>v<=x).length;
  const ok=lamp?passed===0:passed===n;
  const cards=values.map((v,i)=>action(i,(lamp?(v<=x?'亮 ':'暗 '):'船 ')+v,v<=x));
  const p=(lamp?1-x:x)**n;
  const histogram=runs?'<div class="mpDist">'+bins.map((b,i)=>'<i style="height:'+Math.round(100*b/Math.max(...bins))+'%;background:'+((lamp?i/20>=x:i/20<x)?'#70ded2':'#476f9c')+'"></i>').join('')+'</div>':'';
  return grid(n>4?4:n,cards)+
   say((lamp?'第一盏灯亮起':'最后一艘船到港')+'时间为 '+ink(keyTime(values))+' 小时，'+(lamp?ok?'此刻都没亮。':'此刻已有灯亮。':ok?'此刻全到齐了。':'此刻还有船没到。'))+
   say((lamp?'全暗':'到齐')+'的概率为 '+(lamp?round(1-x):x)+' 的 '+n+' 次方，约 '+pct(p)+'。')+
   row(action('fresh','重排时刻'),go('many','随机试 2000 次'))+histogram+
   (runs?say('共 '+runs+' 次，平均等了 '+round(sum/runs,3)+' 小时。'):'');
 },(k,v)=>{
  if(k==='n'){
   if(v===n)return;
   n=v;values=list(n).map(i=>round((i+1)/(n+1)));
   sum=runs=0;bins.fill(0);
  }else if(k==='x')x=v;
  else if(k==='fresh')values=values.map(()=>roll(101)/100);
  else if(k==='many')for(let i=0;i<2000;i++){
   const t=keyTime(list(n).map(()=>Math.random()));sum+=t;runs++;bins[Math.floor(t*20)]++;
  }
  else values[+k]=values[+k]>.9?0:round(values[+k]+.1);
 },()=>slide('n',lamp?'灯数':'船数',n,2,8)+slide('x','已过几小时',x,0,1,.05));
}
window.CatGames.register("4-73","安排船期，查看到齐时间",deadline);
window.CatGames.register("4-74","调整亮灯时刻，看第一盏灯",deadline);

})();
