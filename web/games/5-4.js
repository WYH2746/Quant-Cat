(()=>{
'use strict';
const {range,pick,svg,btn,go,quiet,row,grid,status,undo,again,disabled,add,circle}=window.CatGames.parts["prob-play"];
function diceOutcome(a,b){return a+b===8?0:a+b===5?1:2}
add(['5-4','5-33'],'先到先赢',id=>{
 const fish=id==='5-4',labels=fish?['金鱼','银鱼','铜鱼']:['和为 8','和为 5','其他'];
 let turns=[];
 const picture=i=>svg('<path d="M15 13L3 6V26L15 20Q28 30 39 16Q31 3 15 13Z" fill="'+['#ffd471','#d5e1ed','#d18d60'][i]+'"/><circle cx="31" cy="14" r="2" fill="#14284a"/>','40 32');
 return {
  view(){
   const a=turns.at(-1)?.kind===0,b=turns.length>=2&&turns.slice(-2).every(x=>x.kind===1),done=a||b;
   const hint=a?'阿橘赢了！':b?'小白赢了！':turns.at(-1)?.kind===1?'再出一次「'+labels[1]+'」，小白就赢了。':fish?'点一种鱼，试试接下来谁会赢。':'横竖各是一枚骰子，点格子选点数。';
   const fishGrid=grid(3,labels.map((s,i)=>btn(i,picture(i)+s+'<b>'+['1/4','1/2','1/4'][i]+'</b>','class="ppFish"'+disabled(done))));
   const diceGrid='<div class="ppDice"><span>＋</span><b>1</b><b>2</b><b>3</b><b>4</b>'+range(4).map(j=>
    '<b>'+(j+1)+'</b>'+range(4).map(i=>btn((i+1)+'-'+(j+1),i+j+2,
     'aria-label="'+(i+1)+' 加 '+(j+1)+' 等于 '+(i+j+2)+'" class="ppSum'+diceOutcome(i+1,j+1)+'"'+disabled(done))).join('')).join('')+'</div>';
   return (turns.length?'<div class="ppTrail">'+turns.slice(-4).map(i=>'<span class="ppEvent">'+i.name+'</span>').join(' · ')+'</div>':'')+
    (fish?fishGrid:diceGrid)+status(hint)+row(undo(turns.length),done?'':go('random',fish?'随机开箱':'掷骰子'),again());
  },
  act(a){
   if(a==='reset')turns=[];
   else if(a==='undo')turns.pop();
   else if(fish){
    const kind=a==='random'?pick([0,1,1,2]):+a;
    turns.push({kind,name:labels[kind]});
   }else{
    const [i,j]=a==='random'?[pick([1,2,3,4]),pick([1,2,3,4])]:a.split('-').map(Number);
    turns.push({kind:diceOutcome(i,j),name:i+'＋'+j+'＝'+(i+j)});
   }
  }
 };
});
})();
