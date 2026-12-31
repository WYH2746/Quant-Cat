(()=>{
'use strict';
const {range,pick,fmt,btn,go,quiet,row,status,undo,again,disabled,add}=window.CatGames.parts["prob-play"];
function match(target,seq){
 for(let n=target.length;n>0;n--)if(seq.endsWith(target.slice(0,n)))return n;
 return 0;
}
function borders(s){return range(s.length).map(i=>i+1).filter(i=>s.startsWith(s.slice(-i)))}
function lightMean(target,repeat=1000,rng=Math.random){
 const b=target.includes('绿')?'绿':'蓝';
 const transitions=range(target.length).map(i=>['红',b].map(c=>match(target,target.slice(0,i)+c)));
 let time=0;
 for(let i=0;i<repeat;i++){
  let k=0;
  while(k<target.length){k=transitions[k][rng()<.5?0:1];time++}
 }
 return fmt(time/repeat);
}
add(['4-26','5-5','5-6','5-14','5-15','5-34','5-43','5-44'],'接灯语',id=>{
 let target={'4-26':'红蓝','5-5':'红蓝红','5-6':'红蓝蓝','5-14':'绿绿绿绿','5-15':'红蓝红蓝','5-34':'蓝蓝蓝','5-43':'绿绿绿','5-44':'红红蓝蓝蓝红红'}[id];
 let seq='',mean=null;
 const duel=id==='4-26',second=target.includes('绿')?'绿':'蓝';
 const dot=(c,i,lit)=>'<span class="'+(lit?'ppLit':'')+'" style="--lamp:'+({红:'#ff8d80',绿:'#79e1b5',蓝:'#8fc6ff'}[c])+'">'+c+'</span>';
 const lights=(s,fn)=>'<div class="ppLights">'+Array.from(s,(c,i)=>dot(c,i,fn(i))).join('')+'</div>';
 return {
  view(){
   const matched=match(target,seq),done=matched===target.length;
   const title=duel?(seq.length%2?'小白':'阿橘')+'按键':'目标';
   const extra=id==='5-34'?quiet('swap','改等'+(target==='蓝蓝蓝'?'红蓝蓝':'蓝蓝蓝')):id==='5-43'?quiet('swap','改等 '+(target.length===7?2:target.length+1)+' 次'):'';
   const hint=done?(duel?(seq.length%2?'阿橘':'小白')+'赢了！':id==='5-44'?'共闪 '+seq.length+' 次。末尾和开头相同的长度有 '+borders(target).join('、')+'。':'等到了，共闪 '+seq.length+' 次。'):
    seq.length?'已闪 '+seq.length+' 次，末尾能接上 '+matched+' 盏。':'自己选下一盏灯的颜色。';
   return row('<b>'+(done?'目标':title)+'</b>',lights(target,i=>i<matched))+
    (seq.length?lights(seq.slice(-8),i=>i>=Math.min(seq.length,8)-matched):'')+
    status(hint)+(done?'':row(btn('红','红灯'),btn(second,second+'灯'),go('random',duel?'随机闪':'随机到命中')))+
    row(undo(seq.length),extra,done&&!duel?quiet('sample','试千局'):'',again())+
    (mean===null?'':status('随机试 1,000 局，平均闪 '+mean+' 次。'));
  },
  act(a){
   if(a==='sample'){mean=lightMean(target);return}
   mean=null;
   if(a==='reset')seq='';
   else if(a==='swap'){
    target=id==='5-34'?(target==='蓝蓝蓝'?'红蓝蓝':'蓝蓝蓝'):'绿'.repeat(target.length===7?2:target.length+1);seq='';
   }else if(a==='undo')seq=seq.slice(0,-1);
   else if(a==='random'){
    do{seq+=pick(['红',second])}while(!duel&&!seq.endsWith(target)&&seq.length<100000);
   }else seq+=a;
  }
 };
});
})();
