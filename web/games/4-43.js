(()=>{
'use strict';
const {seq,draw,shuffled,value,btn,selected,label,grid,head,status,reg,reflection,xx,yy,water,tideStatus}=window.CatGames.parts["workshop-prob"];
function gaps(cards){
 const sorted=[-1,...cards.slice().sort((a,b)=>a-b),12];
 return sorted.slice(1).map((i,j)=>i-sorted[j]-1);
}
reg(['4-43'],'埋下三张金卡',()=>({cards:[],focus:-1}),s=>{
 const filled=s.cards.length===3,first=filled?Math.min(...s.cards):-1;
 const tiles=seq(12).map(i=>{
  const gold=s.cards.includes(i);
  const css='wpGold'+(i===first?' wpStop':'')+(i===s.focus?' wpAim':'');
  return btn('gold:'+i,'<b>'+(gold?'★':i+1)+'</b>',css,selected(gold)+' '+label('第 '+(i+1)+' 张'+(gold?'金卡':'普通卡')));
 }).join('');
 const watched=s.focus,look=watched>=0&&filled;
 const note=!filled?'':look?'第 '+(watched+1)+' 张普通卡'+(watched<first?'在所有金卡前，能翻到。':'在首张金卡后，翻不到。'):'四段普通卡各有 '+gaps(s.cards).join('、')+' 张。';
 return {body:head(filled?'选一张普通卡追踪':'埋下三张金卡',filled?'翻到第 '+(first+1)+' 张停':s.cards.length+' / 3')+grid(6,tiles),note,
  tools:btn('mix','洗牌','gameQuiet')+(s.cards.length?btn('clear','清空','gameQuiet'):'')};
},(s,op,i)=>{
 if(op==='gold'&&s.cards.length===3&&!s.cards.includes(i)){s.focus=s.focus===i?-1:i;return}
 s.focus=-1;
 if(op==='mix')s.cards=shuffled(seq(12)).slice(0,3);
 if(op==='clear')s.cards=[];
 if(op==='gold'){
  const p=s.cards.indexOf(i);if(p<0)s.cards.push(i);else s.cards.splice(p,1);
 }
});
})();
