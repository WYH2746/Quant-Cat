(()=>{
'use strict';
const {shuffle,svg,boat,btn,go,quiet,row,grid,status,undo,pressed,disabled,add}=window.CatGames.parts["prob-play"];
function halfChampions(boats){
 return [Math.min(...boats.slice(0,4)),Math.min(...boats.slice(4))];
}
add(['4-11'],'分半区抽签',()=>{
 const initial=[1,2,5,7,3,4,6,8];
 let boats=initial.slice(),picked=null,played=false,history=[];
 function change(next){
  history.push({boats,played});
  boats=next;played=false;picked=null;
 }
 return {
  view(){
   const [upper,lower]=halfChampions(boats);
   const halves=[boats.slice(0,4),boats.slice(4)].map((ids,h)=>
    '<div class="ppBracket"><b>'+(h?'下':'上')+'半区</b>'+grid(4,ids.map(i=>btn(i,boat+'<span>'+i+' 号</span>',
    'class="ppBoat'+(played&&i===(h?lower:upper)?' ppWinner':'')+'" '+pressed(i===picked))))+'</div>').join('');
   const prompt=picked?'要把 '+picked+' 号和哪艘船换位？':'1 号最强。点两艘船换位。';
   const result='决赛是 '+upper+' 号对 '+lower+' 号，'+(Math.max(upper,lower)===2?'最强两船会师。':'2 号在半区赛出局。');
   return halves+status(played?result:prompt)+row(undo(picked!==null||history.length),played?'':go('race','开赛'),quiet('draw','重抽签'));
  },
  act(a){
   if(a==='undo'){
    if(picked!==null)picked=null;
    else if(history.length)({boats,played}=history.pop());
   }else if(a==='race'){
    history.push({boats,played});picked=null;played=true;
   }else if(a==='draw')change(shuffle(initial));
   else if(picked===null)picked=+a;
   else if(picked===+a)picked=null;
   else change(boats.map(n=>n===picked?+a:n===+a?picked:n));
  }
 };
});
})();
