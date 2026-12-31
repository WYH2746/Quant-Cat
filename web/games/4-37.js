(()=>{
'use strict';
const {round,pct,action,go,row,say,slide,dock}=window.CatGames.parts["more-prob"];
function fleets(root,q){
 const orders=q.key==='4-78',gap=q.key==='4-66',fourth=q.key==='4-83';
 const rate=orders?6:gap?5:fourth?2:4;
 const wait=()=>-Math.log1p(-Math.random())*60/rate;
 let x=orders||(!gap&&!fourth)?20:fourth?4:15;
 let n=0,s=0,s2=0,hits=0,track=[];
 function trial(){
  const events=[];
  let result=0,extra=0;
  if(orders){
   for(let t=wait();t<=x;t+=wait())events.push(t);
   result=events.length;
   if(result===2)hits++;
  }else if(fourth){
   for(let i=0;i<x;i++){result+=wait();events.push(result)}
   result/=60;
  }else if(gap){
   extra=wait();result=wait();
   events.push(-extra,result);
   if(extra<=x&&result<=x)hits++;
  }else{
   const t=wait();
   if(t<x)return;
   result=t-x;events.push(t);
  }
  track=events;n++;s+=result;s2+=gap?extra:result**2;
 }
 dock(root,()=>{
  const mean=n?s/n:0,variance=n?s2/n-mean**2:0;
  const caption=!n?'':orders?'最近一次接到 '+track.length+' 单。':fourth?'最近一次等了 '+round(track.at(-1)/60)+' 小时。':gap?'上一艘在 '+round(-track[0],1)+' 分钟前到，下一艘还要等 '+round(track[1],1)+' 分钟。':'已等 '+x+' 分钟后，又等了 '+round(track[0]-x,1)+' 分钟。';
  const results=orders?'平均 '+round(mean)+' 单，方差 '+round(variance)+'。恰好两单占 '+pct(hits/n)+'。':fourth?'平均 '+round(mean)+' 小时，方差 '+round(variance)+'。':gap?'平均往前 '+round(s2/n)+' 分钟，往后 '+round(mean)+' 分钟。前后各 '+x+' 分钟内都有船的占 '+pct(hits/n)+'。':'已等满 '+x+' 分钟的记录中，平均还要等 '+round(mean)+' 分钟。';
  const max=gap?Math.max(x,...track.map(Math.abs),1):orders?x:Math.max(track.at(-1)||0,x,1);
  const span=gap?max*2:max,offset=gap?max:0,width=gap?2*x/span:fourth?1:x/max;
  const bar='<div class="mpClock"><span style="left:'+(gap?(.5-x/span)*100:0)+'%;width:'+width*100+'%"></span>'+
   (gap?'<em></em>':'')+track.map(t=>'<i style="left:'+100*(t+offset)/span+'%"></i>').join('')+'</div>';
  return (n?bar+say(caption):'')+
   row(action('single',orders?'开市一轮':fourth?'等船':'抽一段船期'),go('batch','再试 1000 次'))+
   (n?say('随机 '+n+' 次，'+results):'');
 },(k,v)=>{
  if(k==='x'){x=v;n=s=s2=hits=0;track=[];return}
  const end=n+(k==='single'?1:1000);
  while(n<end)trial();
 },()=>slide('x',orders?'营业分钟':fourth?'等第几艘':gap?'前后各几分':'已等分钟',x,fourth?1:orders||gap?5:0,fourth?8:60,fourth?1:5));
}
window.CatGames.register("4-37","筛选已经等够时间的船期",fleets);
window.CatGames.register("4-66","从随机时刻向两侧找渡船",fleets);
window.CatGames.register("4-78","改变接单窗口",fleets);
window.CatGames.register("4-83","等到指定渡船",fleets);

})();
