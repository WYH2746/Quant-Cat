(()=>{
'use strict';
const {round,action,go,row,say,off,ink,slide,dock}=window.CatGames.parts["more-prob"];
function cubes(root){
 let n=1;
 const seen=new Set();
 dock(root,()=>{
  const digits=x=>String(x%100).padStart(2,'0');
  const ends=digits(n**3);
  const notes=[...seen].slice(-6).map(k=>'<b>'+digits(k)+' → '+ink(digits(k**3),digits(k**3)==='31'?'#ffdb6b':'#b7eae8')+'</b>');
  return row(ink(n+'³ = '+n**3),'末两位 '+ink(ends,ends==='31'?'#79efca':'#fff'))+
   row(action('unit','加 1',undefined,off(n===1000)),action('tens','加 10',undefined,off(n>990)),action('next','加 100',undefined,off(n>900)),go('test','记下尾号'))+
   (seen.size?'<div class="mpDots">'+notes.join('')+'</div>'+say('已试 '+seen.size+' 种尾号。'):'');
 },(k,v)=>{
  if(k==='test'){seen.delete(n%100);seen.add(n%100)}
  else if(k==='unit')n++;
  else if(k==='tens')n+=10;
  else if(k==='next')n+=100;
  else n=v;
 },()=>slide('n','票号',n,1,1000));
}
window.CatGames.register("4-15","找出会留下 31 的鱼票",cubes);

})();
