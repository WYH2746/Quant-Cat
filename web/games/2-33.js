(()=>{
'use strict';
const {range,svg,coin,button,off,actions,note,board}=window.CatGames.parts["shell-games"];
function splitGold(root,q){
 const proof=q.key==='2-64';
 const start=(n=proof?8:12)=>({cuts:[],score:0,n,parts:[0,0,0]});
 const bounds=s=>[0,...s.cuts,s.n];
 function limits(s,i){const a=bounds(s);return [i-a.filter(p=>p<i).at(-1),a.find(p=>p>i)-i]}
 board(root,start,s=>{
  const cuts=bounds(s);
  const stacks=cuts.slice(1).map((end,i)=>{
   const n=end-cuts[i];
   return '<div class="sgPile '+(proof&&s.first?end<=s.first?'sgLeft':'sgRight':'')+'" style="grid-column:span '+n+'">'+range(n).map(()=>coin).join('')+'<span>'+n+'</span></div>';
  }).join('');
  const gaps=range(s.n-1).map(j=>{
   const i=j+1;
   if(s.cuts.includes(i))return '';
   const [a,b]=limits(s,i);
   return button('cut'+i,'<span>✂</span>','sgCut '+(i%2?'sgAbove':'sgBelow'),'style="left:'+i*100/s.n+'%" aria-label="第 '+i+' 枚后分成 '+a+' 和 '+b+' 枚"');
  }).join('');
  let head='<div class="sgLine"><span>'+ (s.cuts.length+1)+' 堆</span><strong>'+s.score+' 分</strong></div>';
  if(proof){
   head=s.first?'<div class="sgScores"><span>第一刀 '+s.parts[0]+'</span><span>左堆 '+s.parts[1]+'</span><span>右堆 '+s.parts[2]+'</span></div>'+head:
    actions(button('minus','−','','aria-label="少一枚" '+off(s.n===2))+'<strong>'+s.n+' 枚金币</strong>'+button('plus','＋','','aria-label="多一枚" '+off(s.n===12)));
  }
  return head+'<div class="sgGold" style="grid-template-columns:repeat('+s.n+',minmax(0,1fr))">'+stacks+gaps+'</div>'+note(s.cuts.length===s.n-1?(proof?s.parts.join(' ＋ ')+' ＝ '+s.score+' 分。':'每对金币都恰好分开了一次。'):s.last||'点剪刀，选在哪里分开。');
 },(s,id)=>{
  if(id==='minus'||id==='plus')return start(s.n+(id==='plus'?1:-1));
  const i=+id.slice(3);
  if(i<1||i>=s.n||s.cuts.includes(i))return;
  const [a,b]=limits(s,i);
  const parts=s.parts.slice();
  parts[!s.first?0:i<s.first?1:2]+=a*b;
  return {n:s.n,parts,first:s.first||i,cuts:[...s.cuts,i].sort((x,y)=>x-y),score:s.score+a*b,last:a+' × '+b+'，这次加 '+a*b+' 分。'};
 });
}
window.CatGames.register("2-33","分金币",splitGold);
window.CatGames.register("2-64","试拆金币堆",splitGold);

})();
