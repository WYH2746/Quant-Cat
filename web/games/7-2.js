(()=>{
'use strict';
const {range,sum,up,num,sign,button,off,grid,bar,spec,register,play,insert,bestDays,days,dayLabel,chooseDays}=window.CatGames.parts["algo-play"];
function updateReg(s,cmd){
 const {x,y}=s;
 const moves={xorX:['x',x^y],xorY:['y',x^y],add:['x',x+y],subY:['y',x-y],subX:['x',x-y],rev:['x',y-x]};
 const [key,value]=moves[cmd];
 if(!Number.isSafeInteger(value)||Math.abs(value)>99999){s.note='数值太大了，撤销后试试别的顺序。';return}
 s[key]=value;s.step++;s.note=key+' 从 '+num(key==='x'?x:y)+' 变成 '+num(value)+'。';
}
const startIndex=Object.keys(spec).length;
register([2,38],'交换寄存器',n=>({x:n===2?5:2,y:n===2?12:3,step:0}),(s,n)=>{
 const binary=n===2,win=binary?s.x===12&&s.y===5:s.x===3&&s.y===2;
 const display=(key,v)=>'<div class="apReg">'+key+' = '+num(v)+(binary?'<b>'+v.toString(2).padStart(4,'0')+'</b>':'')+'</div>';
 return {body:bar(binary?'初始 x＝5，y＝12':'初始 x＝2，y＝3',s.step?'第 '+s.step+' 步':'')+grid(2,display('x',s.x)+display('y',s.y))+
 grid(2,binary?button('xorX','x ← x ⊕ y')+button('xorY','y ← x ⊕ y'):button('add','x ← x ＋ y')+button('subY','y ← x − y')+button('subX','x ← x − y')+button('rev','x ← y − x')),
 note:win?'两个数交换成功。':s.note};
},(s,op)=>updateReg(s,op));
for(const g of spec.slice(startIndex))window.CatGames.register(g.id,g.title,(root,q,kit)=>play(root,q,kit,g));
})();
