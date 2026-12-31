(()=>{
'use strict';
const {amber,blue,mint,pink,dec,rect,label,chart,result,pairMatrix}=window.CatGames.parts["more-math"];
function signs(root,q,kit){
 const knobs=['Q 第一列','Q 第二列','R 第一行','R 第二行'];
 const s=[1,1,1,1];
 root.classList.add('mmBoard');
 root.innerHTML='<div class="mmWindow"></div><div class="mmFormula">点一行或一列变号</div><div class="mmPairs">'+knobs.map((k,i)=>'<button data-sign="'+i+'" type="button">'+k+'</button>').join('')+'</div>';
 function paint(){
  const [a,b,c,d]=s,ok=a*c===1&&b*d===1;
  for(const [i,el]of root.querySelectorAll('button').entries())el.setAttribute('aria-pressed',String(s[i]<0));
  root.querySelector('.mmWindow').innerHTML=result(pairMatrix([a,0,0,b],'Q',[2*c,c,0,3*d],'R',[],'×'),
   'QR 的两行是 ('+dec(2*a*c)+', '+dec(a*c)+')、(0, '+dec(3*b*d)+')。<br>'+(ok?'乘积和原来一样。':'乘积变了。'),ok&&s.some(x=>x<0));
 }
 root.onclick=e=>{const b=e.target.closest('[data-sign]');if(b){s[+b.dataset.sign]*=-1;paint()}};
 paint();
}
window.CatGames.register("3-68","翻转罗盘，留住乘积",signs);

})();
