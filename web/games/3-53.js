(()=>{
'use strict';
const {dec}=window.CatGames.parts["more-math"];
function cofactor(root,q,kit){
 const A=[[2,1,0],[1,3,2],[0,1,4]];
 const picked=new Set();
 root.classList.add('mmBoard');
 root.innerHTML='<div class="mmFormula">沿第一行展开，点列头取项</div><div class="mmGrid">'+A.flatMap((row,i)=>row.map((x,j)=>i?'<span>'+x+'</span>':'<button type="button" aria-pressed="false" data-col="'+j+'">'+x+'</button>')).join('')+'</div><div class="mmResult" aria-live="polite">还没有取项。</div>';
 const terms=A[0].map((entry,j)=>{
  const [x,y]=[0,1,2].filter(i=>i!==j);
  return (j%2?-1:1)*entry*(A[1][x]*A[2][y]-A[1][y]*A[2][x]);
 });
 root.onclick=e=>{
  const b=e.target.closest('[data-col]');if(!b)return;
  const j=+b.dataset.col;
  if(picked.has(j))picked.delete(j);else picked.add(j);
  for(const node of root.querySelectorAll('button'))node.setAttribute('aria-pressed',String(picked.has(+node.dataset.col)));
  for(const [i,cell]of root.querySelectorAll('.mmGrid span').entries())cell.classList.toggle('mmOut',i%3===j);
  const cols=[0,1,2].filter(i=>i!==j),[x,y]=cols;
  const calc=(j%2?'−':'＋')+A[0][j]+'×('+A[1][x]+'×'+A[2][y]+'−'+A[1][y]+'×'+A[2][x]+')';
  root.querySelector('.mmResult').innerHTML='第 '+(j+1)+' 项 '+calc+'<br>已选 '+picked.size+' 项，合计 '+dec([...picked].reduce((s,i)=>s+terms[i],0))+'。';
 };
}
window.CatGames.register("3-53","自己选列展开行列式",cofactor);

})();
