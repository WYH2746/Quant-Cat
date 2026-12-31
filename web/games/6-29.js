(()=>{
'use strict';
const {clamp,near,round,fmt,fraction,gold,blue,mint,red,ink,button,reset,group,stat,tag,register,delta}=window.CatGames.parts["math-play"];
function variance(key,w){
 const fleet=key==='6-68',[a,b,c]=fleet?[.15,.25,.2]:[.1,.2,0];
 return (a*w)**2+(b*(1-w))**2+2*a*b*c*w*(1-w);
}
register('6-29 6-68','把资金分到两边', (key,kit)=>{
 const fleet=key==='6-68',name=fleet?'队':'个渔场',size=fleet?14:20;
 let n=size/2,best=variance(key,.5);
 function set(v){n=clamp(v,0,size);best=Math.min(best,variance(key,n/size))}
 return {
  drag(x){set(Math.round(size*clamp((x-.08)/.84,0,1)))},
  play(id){set(n+delta(id))},
  view(){
   const value=variance(key,n/size),x=n/size;
   const pile=i=>'<div class="mpStack">'+kit.cat(i)+'<span>第'+(i?'二':'一')+name+' '+tag(fleet?fraction(i?size-n:n,size):fmt((i?1-x:x)*100)+'%',i?blue:gold)+'</span></div>';
   const image='<div class="mpSplit">'+pile(0)+pile(1)+'</div><div class="mpChips">'+Array.from({length:size},(_,i)=>'<b style="background:'+(i<n?gold:blue)+'"></b>').join('')+'</div>';
   return {image,info:stat('组合方差 '+tag(fmt(value,6)),near(value,best)?'':'试过的最低方差 '+fmt(best,6)),
    controls:group(button('w+','左边加一份','',n===size),button('w-','右边加一份','',n===0),reset())};
  }
 };
});
})();
