(()=>{
'use strict';
const {fmt,arr}=window.CatGames.parts["more-dock"];
function gridWalk(root,q,kit){
 const cells=arr(4,i=>arr(5,j=>!j?0:j===4?2:i===0?Math.max(j-2,0):null));
 const show=()=>{
  root.innerHTML='<div class="dnHeat">'+cells.map((row,i)=>'<span>τ='+i+'</span>'+row.map((v,j)=>{
   const locked=!j||j===4;
   return locked?'<span>'+v+'</span>':'<button data-cell="'+i+j+'"'+(v===null?'':' disabled')+'>'+(v===null?'·':fmt(v,3))+'</button>';
  }).join('')).join('')+'</div><div class="dnNote">'+kit.cat(2)+'<span>点空格传热。上一层正上方占一半，左上和右上各占四分之一。</span></div><div class="gameActions"><button class="gameQuiet" data-clear>重来</button></div>';
 };
 root.classList.add('dnBoard');show();
 root.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-clear')){for(let i=1;i<4;i++)cells[i].fill(null,1,4);show();return}
  const [i,j]=b.dataset.cell.split('').map(Number),row=cells[i-1],above=row.slice(j-1,j+2);
  const note=root.querySelector('.dnNote span');
  if(above.includes(null)){note.textContent='上一层还缺温度。先补齐上方三个格子。';return}
  cells[i][j]=(above[0]+2*above[1]+above[2])/4;
  show();root.querySelector('.dnNote span').textContent=cells.flat().includes(null)?'温度 = ('+above[0]+' + 2 × '+above[1]+' + '+above[2]+') ÷ 4 = '+cells[i][j]+'。':'从到期支付开始，沿剩余时间增加的方向填完了。';
 };
}
window.CatGames.register("7-56","自己填热方程网格",gridWalk);

})();
