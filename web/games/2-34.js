(()=>{
'use strict';
const {range,button,pressed,off,actions,note,board}=window.CatGames.parts["shell-games"];
function cracker(root){
 board(root,()=>({pieces:[[0,0,7,5]],active:0}),s=>{
  const done=s.pieces.length===35;
  const pieces=s.pieces.map(([x,y,w,h],i)=>{
   const bits=range(w*h).map(()=>'<i></i>').join('');
   const style='grid-column:'+(x+1)+'/span '+w+';grid-row:'+(y+1)+'/span '+h+';grid-template-columns:repeat('+w+',1fr)';
   return button('piece'+i,bits,'sgPiece','style="'+style+'" aria-label="第 '+(i+1)+' 块，'+h+' 行 '+w+' 列" '+pressed(!done&&s.active===i)+' '+off(w*h===1));
  }).join('');
  const [x,y,w,h]=s.pieces[s.active];
  const handles=(n,p,dir)=>range(n-1).map(k=>{
   const pos=100*(p+k+1)/(dir==='v'?7:5);
   return button(dir+(k+1),'<span>✂</span>','sgSeam sg'+dir,'style="'+(dir==='v'?'left':'top')+':'+pos+'%" aria-label="选中块第 '+(k+1)+(dir==='v'?' 列':' 行')+' 后掰开"');
  }).join('');
  const status=done?'每掰一次，正好多一块。':'点一块饼，再点剪刀沿格线掰开。';
  return '<div class="sgLine"><span>掰了 '+(s.pieces.length-1)+' 次</span><strong>共 '+s.pieces.length+' 块</strong></div>'+
   '<div class="sgCracker"><div class="sgNori">'+pieces+handles(w,x,'v')+handles(h,y,'h')+'</div></div>'+note(status);
 },(s,id)=>{
  if(id.startsWith('piece'))return {...s,active:+id.slice(5)};
  const [x,y,w,h]=s.pieces[s.active],p=+id.slice(1),v=id[0]==='v';
  if(p<1||p>=(v?w:h))return;
  const parts=v?[[x,y,p,h],[x+p,y,w-p,h]]:[[x,y,w,p],[x,y+p,w,h-p]];
  const pieces=s.pieces.slice();
  pieces.splice(s.active,1,...parts);
  const next=parts.findIndex(a=>a[2]*a[3]>1);
  const active=next<0?Math.max(0,pieces.findIndex(a=>a[2]*a[3]>1)):s.active+next;
  return {pieces,active};
 });
}
window.CatGames.register("2-34","掰海苔饼",cracker);

})();
