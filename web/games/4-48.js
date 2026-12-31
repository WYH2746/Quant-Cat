(()=>{
'use strict';
const {list,roll,round,action,go,row,say,ink,slide,dock}=window.CatGames.parts["more-prob"];
function extremes(root,q){
 const price=q.key==='4-48',gate=q.key==='4-49',n=price||gate?3:2;
 root.classList.add('mpRank');
 const max=price?20:gate?60:1,unit=price?' 币':gate?' 分':' 米',name=price?'报价':gate?'渡口':'瓶子';
 const colors=['#ffd269','#5ce1d4','#ff9ab0'];
 let values=(n===2?[.25,.75]:[.25,.5,.75]).map(x=>x*max);
 let count=0,s=0,t=0,s2=0,t2=0,st=0;
 const cloud=Array(144).fill(0);
 function trial(){
  const samples=list(n).map(()=>Math.random()*max);
  const a=Math.min(...samples),b=Math.max(...samples);
  count++;s+=a;t+=b;s2+=a*a;t2+=b*b;st+=a*b;
  cloud[Math.floor(a/max*12)+12*Math.floor(b/max*12)]++;
 }
 dock(root,()=>{
  const a=Math.min(...values),b=Math.max(...values);
  const bar='<div class="mpClock"><span style="left:'+100*a/max+'%;width:'+100*(b-a)/max+'%"></span>'+
   values.map((v,i)=>'<i style="left:'+100*v/max+'%;background:'+colors[i]+'"></i>').join('')+'</div>';
  const corr=count?(count*st-s*t)/Math.sqrt((count*s2-s*s)*(count*t2-t*t)):0;
  const peak=Math.max(1,...cloud);
  const matrix=!count||price?'':'<svg aria-hidden="true" viewBox="0 0 128 128">'+
   cloud.map((v,i)=>v?'<rect x="'+(i%12*10+4)+'" y="'+(114-Math.floor(i/12)*10)+'" width="9" height="9" fill="#6be3d5" opacity="'+Math.sqrt(v/peak)+'"/>':'').join('')+
   '<path d="M4 4V124H124" stroke="#80adc6" fill="none"/><circle cx="'+(4+120*a/max)+'" cy="'+(124-120*b/max)+'" r="4" fill="#ffcf70"/></svg>';
  const title=gate?'横轴看最早，纵轴看最晚。':'横轴看左瓶，纵轴看右瓶。';
  return bar+say(price?'最高 '+b+'，最低 '+a+'，价差 '+ink(b-a)+unit+'。':gate?'最早 '+a+' 分，最晚 '+b+' 分。':'左瓶 '+a+' 米，右瓶 '+b+' 米。乘积 '+round(a*b,4)+'。')+
   row(action('shuffle',price?'重新报价':gate?'换一天':'重新投放'),go('sample','随机试 3000 次'))+
   (count?price?say(count+' 次试验中，平均价差 '+round((t-s)/count)+unit+'。'):'<div class="mpField">'+matrix+'<div>'+title+'<br>'+count+' 次试验的相关系数约为 '+ink(round(corr,3))+'。</div></div>':'');
 },(k,v)=>{
  if(k==='shuffle')values=values.map(()=>max===1?roll(101)/100:roll(max+1));
  else if(k==='sample')for(let i=0;i<3000;i++)trial();
  else values[+k]=v;
 },()=>values.map((v,i)=>slide(i,name+(i+1),v,0,max,max===1?.01:1)).join(''));
}
window.CatGames.register("4-48","让三家鱼铺自由报价",extremes);
window.CatGames.register("4-49","安排三个渡口的开门时刻",extremes);
window.CatGames.register("4-76","交换漂流瓶的左右位置",extremes);

})();
