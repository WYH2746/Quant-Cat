(()=>{
'use strict';
const {amber,blue,mint,pink,dec,seq,rect,label,chart,result,bench}=window.CatGames.parts["more-math"];
function sizes(root,q,kit){
 bench(root,kit,[['U 的行数',2,1,5],['保留的方向数',1,1,4],['V 的行数',4,1,5]],(m,r,n)=>{
  const block=(x,u,v,name)=>label(x,15,name+' '+u+'×'+v)+seq(u,i=>seq(v,j=>rect(x-6*v+12*j,26+12*i,10,10,amber,name==='D'&&i!==j?.15:.65)).join('')).join('');
  const ok=m===4&&r===2&&n===2;
  return result(chart(block(47,m,r,'U')+block(140,r,r,'D')+block(233,n,r,'V'),92),
   'UDVᵀ 是 '+m+'×'+n+'。'+(r>Math.min(m,n)?'方向数超过可用维数。':ok?'大小和秩都吻合。':r!==2?'需要保留两个非零方向。':'目标是 4 行 2 列。'),ok);
 });
}
window.CatGames.register("3-76","拼好三张矩阵的尺寸",sizes);

})();
