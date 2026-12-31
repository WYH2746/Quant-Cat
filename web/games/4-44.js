(()=>{
'use strict';
const {total,roll,round,action,go,row,say,ink,slide,dock}=window.CatGames.parts["more-prob"];
function pours(root,q){
 const fleet=q.key==='4-69';
 let amounts=fleet?[.1,.2,.3,.1]:[.2,.3,.1],trials=0,success=0;
 const colors=['#62ddd8','#ffc560','#9fb7ff','#ff9b94','#e7abff','#a1db84'];
 dock(root,()=>{
  const n=amounts.length,s=round(total(amounts));
  const slices=amounts.map((amount,i)=>'<i style="width:'+amount*100+'%;background:'+colors[i]+'"></i>').join('');
  const taps=amounts.map((amount,i)=>'<button type="button" data-mp="'+i+'" aria-label="给第 '+(i+1)+(fleet?' 桶':' 杯')+'加水" style="--fill:'+amount*100+'%;--cup:'+colors[i]+'"><span>'+amount+'</span></button>');
  const bucket='<div class="mpBucket" aria-label="水桶">'+slices+'</div>';
  return '<div class="mpCups">'+taps.join('')+'</div>'+bucket+
   say('合计 '+s+' 升，'+(s>1?ink('溢出 '+round(s-1)+' 升','#ffa192'):s===1?'刚好装满。':'还能装 '+round(1-s)+' 升。'))+
   row(action('empty','倒空'),action('random','换水量'),go('batch','试 5000 次'))+
   (trials?say(n+(fleet?' 桶水':' 杯水')+'，随机试验 '+trials+' 次，有 '+success+' 次装得下。'):'');
 },(k,v)=>{
  if(k==='count'){
   while(amounts.length<v)amounts.push(.1);
   amounts.length=v;success=trials=0;
  }else if(k==='batch'){
   for(let t=0;t<5000;t++){
    let sample=0;
    for(let j=0;j<amounts.length;j++)sample+=Math.random();
    if(sample<=1)success++;
    trials++;
   }
  }else if(k==='random')amounts=amounts.map(()=>roll(11)/10);
  else if(k==='empty')amounts.fill(0);
  else amounts[k]=(Math.round(amounts[k]*10)+1)%11/10;
 },()=>fleet?slide('count','水桶数',amounts.length,4,6):'');
}
window.CatGames.register("4-44","给三只杯子配水",pours);
window.CatGames.register("4-69","变换水桶数和水量",pours);

})();
