(()=>{
'use strict';
const {range,sum,up,num,sign,button,off,grid,bar,spec,register,play,insert,bestDays,days,dayLabel,chooseDays}=window.CatGames.parts["algo-play"];
const startIndex=Object.keys(spec).length;
register([17],'用移位凑出七箱',()=>({v:1}),s=>({
 body:bar('每箱 x 币','目标 7x')+'<div class="apReg">'+num(s.v)+'x</div>'+
 grid(3,button('shift','左移一位')+button('plus','加 x')+button('minus','减 x')),
 note:s.v===7?'正好七箱。':s.note
}),(s,op)=>{
 const v=op==='shift'?s.v*2:op==='plus'?s.v+1:s.v-1;
 if(Math.abs(v)>99999){s.note='超出显示范围了，试试撤销。';return}
 s.note=num(s.v)+'x'+({shift:' × 2',plus:' ＋ x',minus:' − x'})[op]+' ＝ '+num(v)+'x';s.v=v;
});
for(const g of spec.slice(startIndex))window.CatGames.register(g.id,g.title,(root,q,kit)=>play(root,q,kit,g));
})();
