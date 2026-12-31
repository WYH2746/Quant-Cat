(()=>{
'use strict';
const {list,round,action,go,row,say,meter,ink,slide,dock}=window.CatGames.parts["more-prob"];
function moments(root,q){
 const four=q.key==='4-38';
 let x=1,n=0,s=[0,0,0,0];
 dock(root,()=>{
  const value=x*(four?2:1);
  function powers(z){return list(4).map(i=>z**(i+1))}
  const entries=(name,a)=>'<span>'+name+'</span>'+a.map(v=>'<span>'+round(v,2)+'</span>').join('');
  if(four){
   const reduced=x**4,raw=value**4;
   return say('标准差为 1 时，误差为 ±'+x+'。<br>标准差为 2 时，误差为 ±'+value+'。')+
    say('取四次方，'+round(reduced,4)+' 变成 '+ink(round(raw,4))+'。')+
    meter(reduced/1296)+meter(raw/1296,'#ffca68')+
    row(go('pair','正态抽样 5000 对'))+
    (n?say('同一批 '+n+' 对样本中，四次方的均值从 '+round(s[3]/n/16,3)+' 变为 '+round(s[3]/n,3)+'。'):say('误差翻倍，四次方变为原来的 16 倍。'));
  }
  return '<div class="mpValues"><span></span><b>一次</b><b>二次</b><b>三次</b><b>四次</b>'+
   entries('正',powers(value))+entries('负',powers(-value))+entries('均值',powers(value).map((v,i)=>i%2?v:0))+
   '</div>'+row(go('pair','正态抽样 5000 对'))+
   (n?say('随机取 '+n+' 对正负读数。平方平均 '+round(s[1]/n,3)+'，四次方平均 '+round(s[3]/n,3)+'。'):say('正负成对，奇次幂会互相抵消。'));
 },(k,v)=>{
  if(k==='x'){x=v;return}
  for(let i=0;i<5000;i++){
   const z=Math.sqrt(-2*Math.log1p(-Math.random()))*Math.cos(2*Math.PI*Math.random())*(four?2:1);
   n++;s[1]+=z*z;s[3]+=z**4;
  }
 },()=>slide('x',four?'偏离几个标准差':'读数绝对值',x,0,3,.25));
}
window.CatGames.register("4-38","比较正负误差的四次方",moments);
window.CatGames.register("4-67","给风速读数配对",moments);

})();
