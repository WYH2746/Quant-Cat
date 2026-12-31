(()=>{
'use strict';
const {range,sum,clamp,fmt,btn,off,grid,top,status,specs,add,mount,setWindow,verdict,drop}=window.CatGames.parts["workshop-logic"];
function fives(n){
 let k=0;while(n>0&&n%5===0){k++;n/=5}return k;
}
const multiples=range(27).map(i=>5*(i+1));
const startIndex=Object.keys(specs).length;
add('2-8','拆出藏着的 5',()=>({extra:multiples.map(()=>0)}),s=>{
 const found=sum(s.extra);
 const cards=multiples.map((v,i)=>btn('factor:'+i,v+(s.extra[i]?'<small aria-label="已多取 '+s.extra[i]+' 个因子 5">'+'●'.repeat(s.extra[i])+'</small>':''),s.extra[i]>0,
  off(!!s.extra[i]&&s.extra[i]===fives(v)-1)));
 return [top('每个数先取出一个 5','已取 '+(27+found)+' 个')+grid(6,cards,'wlLedger'),
  found===6?'都找齐了。125 能拆出三个 5。':s.note||'还有哪些数能再拆出一个 5？'];
},(s,op,i)=>{
 const n=multiples[i],k=s.extra[i]+1;
 if(fives(n)>k){s.extra[i]++;s.note=n+' ＝ '+Array(k+1).fill(5).concat(n>5**(k+1)?[n/5**(k+1)]:[]).join(' × ')}
 else s.note=n+' ÷ 5 ＝ '+n/5+'，不能再整除 5。';
});
 for(const [id,{title}] of Object.entries(specs).slice(startIndex))window.CatGames.register(id,title,mount);
})();
