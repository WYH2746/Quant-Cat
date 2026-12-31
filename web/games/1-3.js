(()=>{
'use strict';
const {span,yes,lock,label,btn,row,status,grid,restart,board}=window.CatGames.parts["logic-play"];
const swap=(a,i,j)=>a.map((v,k)=>k===i?a[j]:k===j?a[i]:v);
function trials(root,q){
 const walks=q.key==='1-3',types=walks?['←','→']:['准时','迟到'],first=[0,0,1,1];
 board(root,()=>({second:[0,1,0,1],pick:null}),s=>{
  const match=i=>walks?first[i]!==s.second[i]:!first[i]&&!s.second[i];
  const heads=['',...span(4).map(i=>'第'+(i+1)+'种')];
  const line=[walks?'第一步':'甲船',...first.map(x=>'<b>'+types[x]+'</b>')];
  const buttons=[walks?'第二步':'乙船',...s.second.map((x,i)=>btn('swap'+i,types[x],'',yes(s.pick===i)+' '+label('第'+(i+1)+'种，'+types[x])))];
  const result=[walks?'回原点':'都准时',...first.map((_,i)=>match(i)?'<b>✓</b>':'—')];
  const probability=first.filter((_,i)=>match(i)).length*25;
  return status('四列机会相同，'+(walks?'回原点':'两船都准时')+'的概率是 '+probability+'%。')+
   grid(5,[...heads,...line,...buttons,...result],'lpTrials')+
   row(s.pick===null?'点两格，交换'+(walks?'第二步的方向':'乙船的到港情况')+'。':'再选一格交换。',restart());
 },(s,id)=>{
  const i=+id.slice(4);
  return s.pick===null?{...s,pick:i}:{second:swap(s.second,s.pick,i),pick:null};
 });
}
window.CatGames.register("1-3","走两步",trials);
window.CatGames.register("1-5","安排到港时间",trials);

})();
