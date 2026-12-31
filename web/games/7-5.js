(()=>{
'use strict';
const {sum,clamp,fmt,btn,off,named,top,status,go,specs,add,mount,setWindow,verdict,drop}=window.CatGames.parts["workshop-logic"];
const startIndex=Object.keys(specs).length;
for(const key of ['7-5','7-40'])add(key,'拖动均价窗口',()=>key==='7-5'?
 {fixed:true,prices:[9,10,13,12,16,19],last:4,width:5}:
 {prices:[9,10,13,12,16,19,8,11],last:0,width:3},s=>{
 const w=s.width,j=s.last,lo=Math.max(j+1-w,0),arr=s.prices.slice(lo,j+1),total=sum(arr);
 const tiles=s.prices.map((v,i)=>'<span class="'+(i>=lo&&i<=j?'in':'')+'"><i style="height:'+v*2+'px"></i><b>'+v+'</b></span>');
 return [top(s.fixed?'最近 5 笔报价':'第 '+(j+1)+' 笔，共 '+Math.max(0,j+2-w)+' 个均价',arr.length===w?'均价 '+fmt(total/w,2)+' 币':'还差 '+(w-arr.length)+' 笔')+
  '<div data-wl-plane="window" class="wlQuotes">'+tiles.join('')+'</div>',
  (s.delta||'')+(arr.length===w?'合计 '+total+' 币。':''),
  s.fixed?(j===4?go('move:1','加入 19 币的新成交'):btn('move:-1','换回原来五笔')):
   btn('move:-1','上一笔',false,off(j===0))+btn('size:-1','−',false,named('缩短窗口')+' '+off(w===1))+
   '<b>'+w+' 笔</b>'+btn('size:1','＋',false,named('加长窗口')+' '+off(w===s.prices.length))+
   btn('move:1','下一笔',false,off(j===s.prices.length-1))];
},(s,op,i)=>{if(op==='size'){s.width+=i;s.delta=''}else setWindow(s,s.last+i)});
 for(const [id,{title}] of Object.entries(specs).slice(startIndex))window.CatGames.register(id,title,mount);
})();
