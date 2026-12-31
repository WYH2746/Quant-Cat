(()=>{
'use strict';
const {clamp,round,num,mint,gold,ice,pink,grid,ink,label,cat,button,reset,controls,picture,registry,add,play}=window.CatGames.parts["workshop-math"];
const methodNames=['二分','割线','牛顿'];
function initialRace(){return {pairs:[[1,2],[1,2],[1,2]],counts:[0,0,0]}}
function error(s,i){
 const [a,b]=s.pairs[i];
 return i?Math.abs(b-Math.SQRT2):b-a;
}
function race(s,i){
 if(error(s,i)<1e-9)return;
 const [a,b]=s.pairs[i],mid=(a+b)/2;
 s.pairs[i]=i===2?[b,(b+2/b)/2]:i===1?[b,(a*b+2)/(a+b)]:mid*mid>2?[a,mid]:[mid,b];
 s.counts[i]++;
}
function scientific(v){
 if(v<1e-9)return '＜10⁻⁹';
 if(v>.001)return num(v,4);
 const [a,b]=v.toExponential(1).split('e-');return a+'×10'+('⁻'+'⁰¹²³⁴⁵⁶⁷⁸⁹'[+b]);
}
const startIndex=Object.keys(registry).length;
add([66],'比较三种算法的误差',initialRace,(s,n,kit)=>{
 const body='<div class="wmRaceTitle">求 √2，起点 1、2，牛顿法从 2 起</div>'+methodNames.map((name,i)=>{
  const d=error(s,i),width=100*clamp(-Math.log10(d)/9,0,1);
  return '<div class="wmRace">'+button('m'+i,name+' · '+s.counts[i],{off:d<1e-9})+
   '<div><span>'+(i?'误差':'区间长')+' '+scientific(d)+'</span><div><i style="left:'+width+'%">'+kit.cat(i)+'</i></div></div></div>';
 }).join('');
 return {body,buttons:controls(button('each','各走一步',{main:true,off:s.counts.every((_,i)=>error(s,i)<1e-9)}),reset())};
},(s,k)=>{if(k==='each')methodNames.forEach((_,i)=>race(s,i));else race(s,+k[1])});
 for(const game of registry.slice(startIndex))window.CatGames.register('3-'+game.n,game.name,(root,q,kit)=>play(root,q,kit,game));
})();
