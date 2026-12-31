(()=>{
'use strict';
const {range,toggle,combos,btn,go,quiet,row,grid,status,undo,again,pressed,disabled,add}=window.CatGames.parts["prob-play"];
function qualifications(n,k,skills){
 // A skill is represented by its qualified cats. A team misses it iff disjoint.
 const missing=team=>skills.some(ids=>team.every(i=>!ids.includes(i)));
 const small=combos(n,k-1),large=combos(n,k);
 return {uncovered:small.filter(team=>!missing(team)),failed:large.filter(missing),
  loads:range(n).map(i=>skills.filter(ids=>ids.includes(i)).length)};
}
add(['4-10','4-55'],'给猫分配技能',(id,kit)=>{
 const n=id==='4-10'?5:7,k=n===5?3:4;
 let skills=[],learn=[],inspect=false;
 const cats=g=>g.map(i=>i+1).join('、')+' 号';
 return {
  view(){
   const {uncovered,failed,loads}=qualifications(n,k,skills);
   const duplicate=skills.some(s=>s.join()===learn.join());
   let msg=failed.length?cats(failed[0])+'搭班缺技能。':uncovered.length?cats(uncovered[0])+'搭班能做完全部活。':'两条要求都满足了！';
   if(!skills.length)msg='点选学这项技能的猫。';
   if(duplicate)msg='这组猫已经一起学过一项技能。';
   return grid(n===7?4:5,range(n).map(i=>btn(i,kit.cat(i)+'<span>'+(i+1)+' 号</span><b>'+loads[i]+' 项</b>','class="ppPupil" '+pressed(learn.includes(i)))))+
    status(msg)+row(undo(skills.length||learn.length),go('teach','教一项',!learn.length||duplicate),again())+
    (skills.length?row(quiet('inspect','已分配 '+skills.length+' 项 '+(inspect?'▴':'▾'))):'')+
    (inspect?'<div class="ppRoster">'+skills.map((s,i)=>btn('remove'+i,cats(s)+'　×','aria-label="删除技能 '+(i+1)+'，'+cats(s)+'"')).join('')+'</div>':'');
  },
  act(a){
   if(a==='reset'){skills=[];learn=[];inspect=false}
   else if(a==='undo'){if(learn.length)learn=[];else skills.pop()}
   else if(a==='inspect')inspect=!inspect;
   else if(a==='teach'){skills.push(learn);learn=[]}
   else if(a.startsWith('remove'))skills.splice(+a.slice(6),1);
   else learn=toggle(learn,+a).sort((a,b)=>a-b);
  }
 };
});
})();
