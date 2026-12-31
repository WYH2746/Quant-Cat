(()=>{
'use strict';
const {range,sum,toggle,svg,boat,btn,quiet,row,grid,status,undo,again,pressed,disabled,add}=window.CatGames.parts["prob-play"];
function patternValid(id,arr){
 if(id==='4-30')return arr.length===9&&[0,3,6].every(i=>sum(arr.slice(i,i+3))===1);
 const count=i=>arr.filter(x=>x===i).length;
 if(id==='4-87')return arr.length===6&&count(0)===3&&count(1)===2&&count(2)===1;
 return arr.length===5&&count(0)===2;
}
add(['4-30','4-87','4-88'],id=>id==='4-30'?'摆金灯':'排灯序',id=>{
 const gold=id==='4-30',twoBlue=id==='4-88';
 const length=gold?9:twoBlue?5:6;
 let seq=[],selected=[],found=new Set(),note='';
 const names=twoBlue?['白','浅蓝','深蓝']:['红','蓝','白'];
 const hue=twoBlue?['#efeacc','#86d4fb','#527aec']:['#ff8876','#8dd5ff','#edeef2'];
 const limits=twoBlue?[2,3,3]:[3,2,1];
 const locked=i=>seq.filter(j=>j===i).length===limits[i]||twoBlue&&i>0&&seq.filter(j=>j>0).length===3;
 function remember(arr){
  const sig=arr.join('');
  if(!patternValid(id,arr)){note='有船没有金灯。';return}
  note=found.has(sig)?'这组排过了。':'收集到新排法！';found.add(sig);
 }
 return {
  view(){
   const scene=gold?
    grid(3,range(3).map(ship=>'<div class="ppLightBoat">'+boat+'<b>'+(ship+1)+' 号船</b>'+range(3).map(j=>{
     const i=3*ship+j,on=selected.includes(i);
     return btn(i,on?'金灯':'普通灯',pressed(on)+disabled(selected.length===3&&!on)+' aria-label="'+(ship+1)+' 号船第 '+(j+1)+' 盏灯"');
    }).join('')+'</div>')):
    '<div class="ppLights">'+range(length).map(i=>'<span style="--lamp:'+(seq[i]==null?'#869db8':hue[seq[i]])+'" class="'+(seq[i]==null?'':'ppLit')+'">'+(seq[i]==null?'·':names[seq[i]][0])+'</span>').join('')+'</div>'+
    row(...names.map((label,i)=>btn(i,label+'灯',disabled(locked(i)||seq.length===length))));
   return scene+status((note||(gold?'点选三盏金灯。':'点灯安排先后。'))+'已找到 '+found.size+' 种。')+
    row(undo(gold?selected.length:seq.length),again('重新摆'));
  },
  act(a){
   note='';
   if(a==='reset'){seq=[];selected=[]}
   else if(a==='undo'){if(gold)selected.pop();else seq.pop()}
   else if(gold){selected=toggle(selected,+a);if(selected.length===3)remember(range(9).map(i=>Number(selected.includes(i))))}
   else {seq.push(+a);if(seq.length===length)remember(seq)}
  }
 };
});
})();
