(()=>{
'use strict';
const {span,yes,lock,btn,row,status,grid,restart,svg,board}=window.CatGames.parts["logic-play"];
function scales(letter,delta){
 return [['ABCD','EFGH'],['ABE','CFI']].map(([l,r])=>delta*(Number(l.includes(letter))-Number(r.includes(letter))));
}
function mystery(root){
 const letters='ABCDEFGHIJKL';
 board(root,()=>({i:-1,d:1,found:[]}),s=>{
  const results=scales(letters[s.i],s.d);
  const illustration=(p,t,k)=>{
   const tilt=s.i<0?0:results[k],left=42+tilt*9,right=42-tilt*9;
   return svg('<path fill="#b2a695" d="M54 61L62 24L70 61Z"/><path stroke="#ffe4a2" stroke-width="3" d="M28 '+(left-18)+'L96 '+(right-18)+'"/>'+
    [[28,left,p],[96,right,t]].map(([x,y,text])=>'<path d="M'+(x-26)+' '+y+'l4 6h44l4-6Z" fill="#ffca72"/><text x="'+x+'" y="'+(y-3)+'" fill="white" text-anchor="middle" font-size="14">'+text+'</text>').join(''),'0 0 124 64');
  };
  const match=results.every(x=>x>0);
  return grid(2,[illustration('ABCD','EFGH',0),illustration('ABE','CFI',1)],'lpScales')+
   grid(6,letters.split('').map((x,i)=>btn('piece'+i,x,'',yes(s.i===i))))+
   row(btn('heavy','偏重','',yes(s.d>0)),btn('light','偏轻','',yes(s.d<0)),restart())+
   status(s.i<0?'假设哪一枚有问题？':match?'两次都是左盘重。':'第 '+(results[0]<=0?1:2)+' 次'+(results[results[0]<=0?0:1]===0?'平衡':'右盘重')+'，和题意不符。')+
   (s.found.length?status('符合记录的有 '+s.found.join('、')+'。'):'');
 },(s,id)=>{
  const i=id.startsWith('piece')?+id.slice(5):s.i,d=id==='heavy'?1:id==='light'?-1:s.d;
  const record=letters[i]+(d===1?'偏重':'偏轻');
  return {i,d,found:scales(letters[i],d).every(x=>x>0)&&!s.found.includes(record)?[...s.found,record]:s.found};
 });
}
window.CatGames.register("2-39","检验两次称量",mystery);

})();
