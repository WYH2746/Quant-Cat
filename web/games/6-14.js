(()=>{
'use strict';
const {clamp,near,round,fmt,gold,blue,mint,red,ink,button,reset,group,stat,tag,register,delta}=window.CatGames.parts["math-play"];
function hedge(key,options,stock){
 return key==='6-14'?{delta:38-55+stock,shares:stock-55}:{delta:30+options*.5+stock,gamma:round(6+options*.2)};
}
register('6-14 6-77','调整股票和期权数量',key=>{
 const dual=key==='6-77';
 let options=0,stock=0;
 return {
  play(id){
   const step=delta(id)*(id.includes('10')?10:1);
   if(id[0]==='o')options=clamp(options+step,-60,60);
   if(id[0]==='s')stock=clamp(stock+step,-60,60);
  },
  view(){
   const {delta:d,gamma,shares}=hedge(key,options,stock);
   const row=(n,v,max)=>'<div class="mpMeter"><span>'+n+'</span><em><i style="width:'+Math.min(50,Math.abs(v)/max*50)+'%;'+(v<0?'right':'left')+':50%;background:'+(v<0?red:mint)+'"></i></em>'+tag(fmt(v),near(v)?mint:gold)+'</div>';
   const trade=(id,n,v,unit)=>'<div class="mpTrade">'+button(id+'10-','卖 10','',v<=-60,'aria-label="卖 10 '+unit+n+'"')+button(id+'-','卖 1','',v<=-60,'aria-label="卖 1 '+unit+n+'"')+
    '<b>'+(dual?n:'本次交易')+'<br>'+(v===0?'未交易':(v<0?'卖出':!dual&&v<=55?'买回':'买入')+Math.abs(v)+unit)+'</b>'+button(id+'+','买 1','',v>=60,'aria-label="买 1 '+unit+n+'"')+button(id+'10+','买 10','',v>=60,'aria-label="买 10 '+unit+n+'"')+'</div>';
   const note=dual?(near(d)&&near(gamma)?'两项都抵消了。':''):shares<0?'目前卖空 '+(-shares)+' 股。':'现在持有 '+shares+' 股。';
   return {image:(!dual&&!stock?stat('期权的 Delta 合计 38。'):row('Delta',d,dual?120:77))+(dual?row('Gamma',gamma,18):''),info:note?stat(note):'',
    controls:(dual?trade('o','期权',options,'张'):'')+trade('s','股票',stock,'股')+group(reset())};
  }
 };
});
})();
