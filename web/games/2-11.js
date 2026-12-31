(()=>{
'use strict';
const {span,sum,yes,lock,label,btn,row,status,grid,restart,board}=window.CatGames.parts["logic-play"];
function coord(i,n){return [i%n,Math.floor(i/n)%n,Math.floor(i/n/n)]}
function shade(i,n){
 const r=n===4?1:2;
 return sum(coord(i,n).map(x=>Math.floor(x/r)))%2;
}
function beam(a,b,n){
 const x=coord(a,n),y=coord(b,n),len=n===4?2:4;
 if(x.filter((v,j)=>v!==y[j]).length!==1||sum(x.map((v,j)=>Math.abs(v-y[j])))!==len-1)return [];
 return span(len).map(i=>a+i*(b-a)/(len-1));
}
function cargo(root,q){
 const small=q.key==='2-11',n=small?4:6,blocked=small?[0,15]:[];
 const all=span(n**3).filter(i=>!blocked.includes(i)),layers=span(n);
 const size=small?2:4;
 board(root,()=>({layer:0,chosen:null,used:[],msg:''}),s=>{
  const cells=s.used.flat(),free=all.filter(i=>!cells.includes(i)),light=sum(free.map(i=>shade(i,n)));
  const outOfPairs=light===0||light===free.length;
  const matrix=span(n*n).map(j=>{
   const i=n*n*s.layer+j,occupied=s.used.findIndex(v=>v.includes(i)),invalid=blocked.includes(i);
   const valid=s.chosen!==null&&beam(s.chosen,i,n).length===size&&beam(s.chosen,i,n).every(k=>free.includes(k));
   const [x,y,z]=coord(i,n);
   const tag=(z+1)+' 层 '+(y+1)+' 行 '+(x+1)+' 列，'+(invalid?'缺口':occupied!==-1?(s.chosen===null?'取回第 '+(occupied+1)+' 根':'已占用'):shade(i,n)?'浅色':'深色');
   return btn('slot'+i,invalid?'×':occupied!==-1?(occupied+1):valid?'＋':'','lpBlock '+(invalid?'lpHole':occupied!==-1?'lpWood':shade(i,n)?'lpPale':'lpDeep'),lock(invalid||outOfPairs&&occupied<0)+' '+yes(i===s.chosen)+' '+label(tag));
  });
  const handle=s.chosen===null?'点木'+(small?'条':'梁')+'两端的格子，可跨层放置。':'起点在第 '+(coord(s.chosen,n)[2]+1)+' 层，再选终点。';
  const reason=light===free.length?'没有深色格了，余下的浅色格不能配对。':!light?'没有浅色格了，剩下的格子放不下木梁。':'';
  return grid(n,layers.map(i=>btn('layer'+i,(i+1)+'层','',yes(i===s.layer))),'lpLayers')+
   grid(n,matrix,'lpHold lpHold'+n)+(s.used.length?status('已放 '+s.used.length+' 根，余下深色 '+(free.length-light)+' 格，浅色 '+light+' 格。'):'')+status(reason||s.msg||handle);
 },(s,id)=>{
  if(id.startsWith('layer'))return {...s,layer:+id.slice(5),msg:''};
  const i=+id.slice(4),piece=s.used.findIndex(v=>v.includes(i));
  if(piece>=0&&s.chosen!==null)return {...s,msg:'终点已占用，请换一个格子。'};
  if(piece>=0)return {...s,used:s.used.filter((_,j)=>j!==piece),chosen:null,msg:''};
  if(s.chosen===null||s.chosen===i)return {...s,chosen:i===s.chosen?null:i,msg:''};
  const next=beam(s.chosen,i,n);
  if(!next.length)return {...s,msg:'从起点起，要沿同一直线占 '+size+' 格。'};
  if(next.some(k=>blocked.includes(k)||s.used.flat().includes(k)))return {...s,msg:'中间有格子被占了。'};
  return {...s,chosen:null,used:[...s.used,next],msg:'这一根占了 '+size/2+' 格深色和 '+size/2+' 格浅色。'};
 },true);
}
window.CatGames.register("2-11","摆放木条",cargo);
window.CatGames.register("2-42","摆放木梁",cargo);

})();
