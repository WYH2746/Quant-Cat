(()=>{
'use strict';
const {range,svg,path,btn,action,status,info,reset,fmt}=window.CatGames.parts["market-games"];
function weightLoss(x){
 const y=12-x;
 return {y,left:x*x,right:2*y*y,total:x*x+2*y*y};
}
function stockTrade(change,tick){
 const shares=5+change,delta=40*.65+shares;
 return {shares,delta,stock:shares*tick,options:40*.65*tick,total:delta*tick};
}
function weightGraphic(amount,color){
 const y=61-amount*3.6;
 return svg(path('M12 66L21 '+y+'H71L80 66Z',color)+
  path('M12 66H80V71H12Z','#14233b')+
  path('M35 '+y+'v-4a11 10 0 0 1 22 0v4','none','stroke="'+color+'" stroke-width="6"')+
  (amount>=3?path('M35 54v3m22-3v3m-15 1q4 5 8 0','none','stroke="#3c424b" stroke-width="3" stroke-linecap="round"'):'')+
  path('M6 71H86V75H6Z','#99abc4'),'0 0 92 78');
}
const signed=n=>n>0?'＋'+fmt(n):n<0?'−'+fmt(-n):'0';
function meter(text,label,value,limit){
 const wide=Math.abs(value)*50/limit;
 return '<div class="mkBalance"><span>'+text+'</span><div class="mkBar"><i style="width:'+wide+'%;left:'+(value<0?50-wide:50)+'%;background:'+(value<0?'#fa987c':'#79e3ca')+'"></i></div><b>'+label+'</b></div>';
}
for(const weights of [true,false]){
 window.CatGames.register(weights?'3-16':'6-12',weights?'分配配重':'调持股',(root,q,kit)=>{
  const min=weights?0:-60,max=weights?12:30,initial=weights?6:0;
  const label=weights?'左侧配重 x':'股票交易股数，负数为卖出';
  let value=initial,fall=false,best=weightLoss(initial).total;
  const box=document.createElement('div');
  box.className='mkPlay';
  box.innerHTML='<div class="mkMeasure"></div><div class="mkSlide">'+
   btn('minus',weights?'−1':'卖 1 股','',false,weights?'左边减 1':'卖 1 股')+
   '<input type="range" aria-label="'+label+'" min="'+min+'" max="'+max+'" step="'+(weights?.1:1)+'" value="'+initial+'">'+
   btn('plus',weights?'＋1':'买 1 股','',false,weights?'左边加 1':'买 1 股')+'</div>'+
   '<div class="mkReadout" role="status"></div>'+
   action(weights?'':btn('flip',''),btn('reset','复位','gameQuiet'));
  root.append(box);
  const slider=box.querySelector('input');
  function draw(){
   slider.value=value;
   box.querySelector('[data-mk="minus"]').disabled=value<=min;
   box.querySelector('[data-mk="plus"]').disabled=value>=max;
   const measure=box.querySelector('.mkMeasure'),read=box.querySelector('.mkReadout');
   if(weights){
    const {y,left,right,total}=weightLoss(value);
    best=Math.min(best,total);
    const names='x＝'+value+'，y＝'+fmt(y);
    slider.setAttribute('aria-valuetext',names);
    measure.innerHTML='<div class="mkLoad"><div>'+weightGraphic(value,'#ffcb79')+'x＝'+value+'</div>'+kit.cat(0)+'<div>'+weightGraphic(y,'#6ed8c8')+'y＝'+fmt(y)+'</div></div>';
    read.innerHTML='<div class="mkTrail">损失 '+value+'² ＋ 2 × '+fmt(y)+'² ＝ <strong>'+fmt(total)+'</strong></div>'+
     '<div class="mkLoss" aria-hidden="true"><i style="width:'+left/2.88+'%"></i><i style="width:'+right/2.88+'%"></i></div>'+info('试过的最低损失 '+fmt(best));
   }else{
    const {shares,delta,stock,options,total}=stockTrade(value,fall?-.1:.1);
    const move=value<0?'卖出 '+(-value)+' 股':value>0?'买入 '+value+' 股':'未交易';
    slider.setAttribute('aria-valuetext',move);
    box.querySelector('[data-mk="flip"]').textContent=fall?'改为上涨':'改为下跌';
    measure.innerHTML='<div class="mkTrail">股价'+(fall?'跌':'涨')+' 0.1，估算盈亏（币）</div>'+
      meter('期权',signed(options),options,6.5)+meter('股票',signed(stock),stock,6.5)+meter('合计',signed(total),total,6.5);
    read.innerHTML='<div class="mkTrail">'+move+(shares<0?'，现在卖空 ':'，现持 ')+Math.abs(shares)+' 股</div>'+info('账户 Delta ＝ 40 × 0.65 '+(shares<0?'− ':'＋ ')+Math.abs(shares)+(value?' ＝ '+delta:''));
   }
  }
  slider.oninput=()=>{
   value=Number(slider.value);draw();kit.explore();
  };
  box.onclick=e=>{
   const item=e.target.closest('button');
   if(!item||item.disabled)return;
   const id=item.dataset.mk;
   if(id==='flip')fall=!fall;
   else if(id==='reset'){value=initial;fall=false;best=weightLoss(initial).total}
   else value=fmt(Math.min(max,Math.max(min,value+(id==='minus'?-1:1))));
   draw();
  };
  draw();
 });
}
})();
