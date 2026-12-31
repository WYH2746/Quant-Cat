(()=>{
'use strict';
const {range,fmt,btn,go,quiet,row,grid,status,again,pressed,disabled,add}=window.CatGames.parts["prob-play"];
function queueChance(place){
 let none=1;
 for(let i=0;i<place-1;i++)none*=(10-i)/10;
 return none*(place-1)/10;
}
add(['4-21'],'抽签排队',()=>{
 const symbols=Array.from('★●▲◆☀☂♣♫♥✿');
 let slot=0,draws=[];
 const done=()=>draws.length!==new Set(draws).size;
 function draw(){draws.push(Math.floor(Math.random()*10))}
 return {
  view(){
   const winner=draws.length;
   const cells=range(11).map(i=>{
    const value=draws[i],same=done()&&value===draws.at(-1);
    return btn(i+1,'<span>'+(i+1)+'</span><b>'+(value==null?'·':symbols[value])+'</b>',
     'class="ppRule '+(same?'ppHitSign':'')+'" '+pressed(slot===i+1)+' aria-label="选第 '+(i+1)+' 位"');
   });
   const info=done()?'第 '+winner+' 位免单，和第 '+(draws.indexOf(draws.at(-1))+1)+' 位相同。':slot?'你排第 '+slot+' 位。':'先选自己站第几位。';
   return grid(6,cells)+status(info)+
    (slot?status('第 '+slot+' 位的免单概率为 '+fmt(queueChance(slot)*100)+'%。'):'')+
    row(done()?'':go('draw','抽一张',!slot),done()?'':quiet('run','抽到重复',!slot),again('新一轮'));
  },
  act(a){
   if(a==='reset'){draws=[];slot=0}
   else if(a==='draw')draw();
   else if(a==='run'){while(!done())draw()}
   else {slot=+a;draws=[]}
  }
 };
});
})();
