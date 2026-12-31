(()=>{
'use strict';
const {clamp,round,num,mint,gold,ice,pink,grid,ink,tip,win,label,button,reset,adjust,controls,picture,registry,add,play}=window.CatGames.parts["workshop-math"];
function readings(a,b){return [2*a+b,3*b]}
function gauge(name,value,target){
 const width=value*100/27,goal=target*100/27;
 return '<div class="wmGauge"><span>'+name+'</span><i><em style="width:'+width+'%" class="'+(value===target?'wmOk':'')+'"></em><b style="left:'+goal+'%"></b></i><b>'+value+' / '+target+'</b></div>';
}
const startIndex=Object.keys(registry).length;
add([51],'把两行调到目标值',()=>({a:0,b:0}),s=>{
 const [u,v]=readings(s.a,s.b);
 const body=gauge('2β₁＋β₂',u,7)+gauge('3β₂',v,9);
 return {body,note:u===7&&v===9?win('两行都对上了。'):v===9?'调 β₁ 不会改变第二行。':'',
 buttons:controls(adjust('a','β₁',s.a,0,7),adjust('b','β₂',s.b,0,9))};
},(s,k)=>s[k[0]]=clamp(s[k[0]]+(k[1]==='+'?1:-1)*(k[0]==='a'?.5:1),0,k[0]==='a'?7:9));
 for(const game of registry.slice(startIndex))window.CatGames.register('3-'+game.n,game.name,(root,q,kit)=>play(root,q,kit,game));
})();
