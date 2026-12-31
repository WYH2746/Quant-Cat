(()=>{
'use strict';
const {range,btn,action,status,info,reset,add}=window.CatGames.parts["market-games"];
function searchLamp(lo,hi,index,target){
 const lit=target==null?index-lo+1>=hi-index:index>=target;
 return {lo:lit?lo:Math.max(lo,index+1),hi:lit?Math.min(hi??index,index):hi,lit};
}
add(['7-12','7-46'],'查灯带',key=>{
 const bounded=key==='7-12';
 let hardest=false,target,lo,hi,trace,error;
 function start(){
  target=bounded?(hardest?null:33+Math.floor(Math.random()*32)):1+Math.floor(Math.random()*2**(1+Math.floor(Math.random()*14)));
  lo=bounded?33:1;hi=bounded?64:null;trace=[];error='';
 }
 start();
 return {
  act(id,v){
   if(id==='mode'){hardest=!hardest;start();return}
   if(id==='undo'){
    const prev=trace.pop();if(prev){lo=prev.lo;hi=prev.hi}error='';return;
   }
   if(id==='reset'){start();return}
   const i=Number(id==='probe'?v:id);
   if(!Number.isSafeInteger(i)||i<1||id==='probe'&&!/^\d+$/.test(v.trim())){
    error='请输入有效的正整数灯号。';return;
   }
   error='';
   const next=searchLamp(lo,hi,i,target);
   trace.push({i,lit:next.lit,lo,hi});
   lo=next.lo;hi=next.hi;
  },
  html(){
   const done=lo===hi,latest=trace.at(-1);
   const msg=error||(!bounded&&!trace.length?'第一盏亮灯在哪儿？':!done?(latest?'第 '+latest.i+' 盏'+(latest.lit?'亮':'暗')+'，':'')+
    '还可能是第 '+lo+(hi?' 至 '+hi+' 盏。':' 盏或之后。'):'找到了！第 '+lo+' 盏最先亮。');
   const lamps=bounded?range(32).map(j=>{
    const i=33+j;
    const state=i<lo?'mkOff':i>=hi?'mkOn':'';
    return btn(i,i,'mkBulb '+state+(latest?.i===i?' mkLitNow':''),done,'第 '+i+' 盏'+(state?state==='mkOn'?'亮':'暗':''));
   }).join(''):trace.slice(-4).map(({i,lit})=>'<span class="mkBulb '+(lit?'mkOn':'mkOff')+'">'+i+(lit?' 亮':' 暗')+'</span>').join('');
   const entry='<div class="mkProbe"><input data-mk="lampField" aria-label="灯号" inputmode="numeric" autocomplete="off" maxlength="16" placeholder="灯号">'+btn('probe','查看','gameGo')+'</div>';
   return (bounded?'<div class="mkToggle">'+(hardest?'最坏情况':'随机灯带')+btn('mode',hardest?'换随机灯带':'挑战最坏情况','gameQuiet')+'</div>':'')+
    (lamps?'<div class="'+(bounded?'mkLights':'mkRecent')+'">'+lamps+'</div>':'')+
    status(msg)+(done||bounded?'':entry)+
    (trace.length?action(btn('undo','撤销','gameQuiet'),done?reset():btn('reset','重来','gameQuiet')):'')+
    (trace.length?info('已查 '+trace.length+' 次'+(!done&&hi?'，剩 '+(hi-lo+1)+' 个可能位置。':'')):'');
  }
 };
});
})();
