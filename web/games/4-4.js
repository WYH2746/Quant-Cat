(()=>{
'use strict';
const {range,pick,btn,go,quiet,row,grid,status,undo,again,disabled,add}=window.CatGames.parts["prob-play"];
function settle(n,choices){
 const seats=Array(n).fill(null);
 let cat=0;
 for(const slot of choices){
  if(cat>=n||seats[slot]!==null)break;
  seats[slot]=cat++;
  while(cat<n&&seats[cat]===null){seats[cat]=cat;cat++}
 }
 return {seats,cat};
}
add(['4-4'],'上船选座',(_,kit)=>{
 const choices=[];
 return {
  view(){
   const {seats,cat}=settle(12,choices);
   const text=cat===12?(seats[11]===11?'12 号猫坐回了自己的座位。':'12 号座被 '+(seats[11]+1)+' 号猫占了。'):
    cat?(cat+1)+' 号猫的座位被占了，改坐哪里？':'第 1 只猫坐哪里？';
   return status(text)+grid(4,seats.map((occupant,i)=>
    btn(i,'<b>'+(i+1)+'</b>'+(occupant==null?'空座':kit.cat(occupant)+'<span>'+(occupant+1)+' 号猫</span>'),
     'class="ppSeat'+(occupant!=null?(i===occupant?' ppOK':' ppOff'):'')+'"'+disabled(occupant!=null))))+
    row(undo(choices.length),cat===12?'':go('random','抽签选座'),again());
  },
  act(a){
   if(a==='undo')choices.pop();
   else if(a==='reset')choices.length=0;
   else{
    const {seats}=settle(12,choices),empty=range(12).filter(i=>seats[i]==null);
    const seat=a==='random'?pick(empty):+a;
    if(empty.includes(seat))choices.push(seat);
   }
  }
 };
});
})();
