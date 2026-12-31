(()=>{
'use strict';
const {seq,sum,draw,value,btn,label,grid,head,status,reg,reflection,xx,yy,water,tideStatus}=window.CatGames.parts["workshop-prob"];
function flagLabel(a){
 const red=sum(a.slice(0,7)),white=sum(a.slice(8)),extra=a[7];
 if(red===white)return extra?'前七面打平，靠第八面红旗，阿橘赢了。':'第八面是蓝旗，双方最后打平。';
 if(red>white)return '阿橘前七面已领先，挂什么颜色都赢。';
 return red+extra===white?'第八面红旗刚好让阿橘追平。':'阿橘前七面落后，再挂一面也赢不了。';
}
reg(['4-2'],'两串鱼旗',()=>({flags:[1,0,1,0,0,1,0,0,0,1,0,0,1,1,0]}),(s,id,kit)=>{
 const a=s.flags;
 const row=(start,n)=>grid(8,seq(n).map(j=>{
  const i=start+j;
  return btn('flag:'+i,`<svg aria-hidden="true" viewBox="0 0 23 27"><path fill="${a[i]?'#ff958e':'#72caff'}" d="M1 2h21v15l-10 8L1 17z"/><path fill="#fff7d9" d="M0 1h23v3H0z"/><path fill="#213555" d="${a[i]?'M9 8h5v6H9z':'M6 10h11v3H6z'}"/></svg>`,
   'wpFlag'+(i===7?' wpExtra':''),label((start?'小白':'阿橘')+'第'+(j+1)+'面，'+(a[i]?'红':'蓝')+'旗'));
 }).join(''),'wpString');
 return {body:head('点旗子换色','红旗 '+sum(a.slice(0,8))+' 比 '+sum(a.slice(8)))+
  '<div class="wpRace">'+kit.cat(0)+row(0,8)+kit.cat(1)+row(8,7)+'</div>',note:flagLabel(a),undo:false,
  tools:btn('flip','红蓝全互换')+btn('shuffle','随机挂旗','gameQuiet')};
},(s,op,i)=>{
 if(op==='flag')s.flags[i]=1-s.flags[i];
 if(op==='flip')s.flags=s.flags.map(x=>1-x);
 if(op==='shuffle')s.flags=s.flags.map(()=>draw(2));
});

// Each physical card has an identity, even when its suit is repeated.
})();
