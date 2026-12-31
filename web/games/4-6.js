(()=>{
'use strict';
const {seq,sum,draw,shuffled,value,btn,selected,label,grid,head,status,reg,reflection,xx,yy,water,tideStatus}=window.CatGames.parts["workshop-prob"];
const hands={'4-6':[3,[2,2],'凑两对'],'4-7':[3,[3,2],'凑三枚和两枚'],'4-8':[4,[4,1],'集齐一种花纹'],'4-53':[3,[2,2,1],'凑两对和一张单牌']};
const marks=['★','♦','☾','✿'],markNames=['星','菱','月','花'];
function pattern(cards,copies){
 const counts=Array(12/copies).fill(0);
 for(const c of cards)counts[Math.floor(c/copies)]++;
 return counts.filter(Boolean).sort((a,b)=>b-a).join('＋');
}
function countsByPattern(id){
 const [copies,target]=hands[id],n=sum(target),freq={};
 const choose=(i,cards)=>{
  if(cards.length===n){const name=pattern(cards,copies);freq[name]=(freq[name]||0)+1;return}
  for(let j=i;j<=12-n+cards.length;j++)choose(j+1,cards.concat(j));
 };
 choose(0,[]);return freq;
}
reg(Object.keys(hands),'花纹配对',()=>({cards:[],count:false}),(s,id)=>{
 const [copies,target,title]=hands[id],n=sum(target),full=s.cards.length===n;
 const shape=pattern(s.cards,copies),unit=id==='4-6'||id==='4-7'?'枚':'张';
 const tiles=seq(12).map(i=>{
  const suit=Math.floor(i/copies),chosen=s.cards.includes(i);
  return btn('card:'+i,'<span>'+marks[suit]+'</span>'+(1+i%copies),'wpMark wpInk'+suit,
   selected(chosen)+' '+label(markNames[suit]+'纹 '+(1+i%copies)+' 号')+(full&&!chosen?' disabled':''));
 }).join('');
 const freq=s.count?countsByPattern(id):null;
 const note=full?(shape===target.join('＋')?'凑齐了，':'这手是 ')+shape+(s.count?'。'+sum(Object.values(freq))+' 种拿法中，'+freq[shape]+' 种是这种组合。':''):null;
 return {body:head(title,s.cards.length+' / '+n+' '+unit)+grid(copies,tiles),note,undo:false,
  tools:(full&&!s.count?btn('count','数同类拿法'):'')+btn('deal','随机摸'+n+unit,'gameQuiet')+(s.cards.length?btn('clear','清空','gameQuiet'):'')};
},(s,op,i,j,id)=>{
 const n=sum(hands[id][1]);
 if(op==='card'){
  const a=s.cards.indexOf(i);
  if(a>=0)s.cards.splice(a,1);
  else if(s.cards.length<n)s.cards.push(i);
 }
 if(op==='clear')s.cards=[];
 if(op==='deal')s.cards=shuffled(seq(12)).slice(0,n);
 s.count=op==='count';
});

// Keep the old order fixed. The last throw has one equally likely slot per rank.
})();
