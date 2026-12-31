(()=>{
'use strict';
const {clamp,round,num,mint,gold,ice,pink,grid,ink,tip,win,label,cat,button,reset,adjust,controls,picture,registry,add,play}=window.CatGames.parts["workshop-math"];
function elimination(n,swap,k){
 const [a,b,c,d]=n===29?[2,3,6,11]:swap?[1,0,0,1]:[0,1,1,0];
 return [a,b,c-k*a,d-k*b];
}
const startIndex=Object.keys(registry).length;
add([29,75],'让左下角变成 0',()=>({k:0,swap:false}), (s,n,kit)=>{
 const [a,b,c,d]=elimination(n,s.swap,s.k);
 const body='<div class="wmMatrix">'+kit.cat(n===29?2:0)+'<div><span>'+a+'</span><span>'+b+'</span><b class="'+(c?'':'wmOk')+'">'+num(c)+'</b><span>'+num(d)+'</span></div></div>';
 const note=!s.k&&!s.swap?'让左下角变成 0。':!a?'左上角是 0，左下角的 1 不会变。':!c?win('左下角已消成 0。'):'左下角还剩 '+tip(num(c))+'。';
 return {body,note,buttons:controls(adjust('k','第二行减去第一行的',s.k,0,6,num(s.k)+' 倍'))+(n===75?controls(button('swap',s.swap?'换回原顺序':'交换两行')):'')};
},(s,k)=>{if(k==='swap'){s.swap=!s.swap;s.k=0}else s.k=clamp(s.k+(k==='k+'?1:-1),0,6)});

// Matching both rows at once makes the block that stays fixed visible.
 for(const game of registry.slice(startIndex))window.CatGames.register('3-'+game.n,game.name,(root,q,kit)=>play(root,q,kit,game));
})();
