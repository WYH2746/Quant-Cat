(()=>{
'use strict';
const {clamp,round,fmt,gold,blue,mint,red,ink,button,reset,stat,tag,edit,register,delta}=window.CatGames.parts["math-play"];
register('3-22 3-69','组合列向量',key=>{
 const three=key==='3-69',v=three?[1,1,0]:[0,0];
 return {
  play(id){const i=+id[0];v[i]=clamp(v[i]+delta(id),-6,6)},
  view(){
   const [a,b,c]=v;
   const row=(name,value,i)=>edit(i,name,fmt(value),-6,6,value);
   const info=three?stat('合并后，x 的系数是 '+tag(a+c)+'，y 的系数是 '+tag(b+c),a+c===1&&b+c===1?'现在的预测仍是 x＋y。':'试着凑回 x＋y。'):
    stat('两列相加得到 '+tag('('+fmt(a)+', '+fmt(b)+', '+fmt(a+b)+')'),
     a===2&&b===3?'正好等于第三列。':'目标是第三列 (2, 3, 5)。');
   return {info,controls:v.map((x,i)=>row(three?'xyz'[i]+' 的系数':'第 '+(i+1)+' 列乘',x,i)).join('')};
  }
 };
});
})();
