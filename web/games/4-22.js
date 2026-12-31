(()=>{
'use strict';
const {seq,value,btn,label,grid,head,status,reg,reflection,xx,yy,water,tideStatus}=window.CatGames.parts["workshop-prob"];
function quote(s,i){
 s.p.push(i);
 if(s.p.length===3){
  const code=s.p.join(''),good=s.p[0]<s.p[1]&&s.p[1]<s.p[2];
  s.msg=good?(s.found.includes(code)?'这组三连涨已经报过了。':'三次报价严格递增。'):
   new Set(s.p).size<3?'有两次价格相同，不能算连涨。':'价格没有一直涨。';
  if(good&&!s.found.includes(code))s.found.push(code);
 }
}
reg(['4-22'],'拍卖行连报价',()=>({p:[],found:[],msg:''}),s=>{
 const done=s.p.length===3;
 const chart=grid(3,seq(3).map(i=>'<div class="wpPrice"><b>'+(s.p[i]||'？')+'</b><i style="height:'+((s.p[i]||0)*9)+'px"></i></div>').join(''),'wpQuotes');
 const sortable=done&&new Set(s.p).size===3&&!s.found.includes(s.p.join(''));
 return {body:head('连报三次价','已找到 '+s.found.length+' 种连涨')+chart+
  (done?'':grid(5,seq(5).map(k=>btn('price:'+(k+1),(k+1)+'币')).join(''))),note:s.msg,
  tools:done?(sortable?btn('sort','从低到高排'):'')+btn('again','再报一组','gameGo'):''};
},(s,op,i)=>{
 if(op==='price')quote(s,i);
 if(op==='sort'){const a=s.p.slice().sort((x,y)=>x-y);s.p=[];a.forEach(x=>quote(s,x))}
 if(op==='again'){s.p=[];s.msg=''}
});
})();
