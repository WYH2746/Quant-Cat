(()=>{
'use strict';
const {range,sum,shuffle,seq,up,num,sign,button,picked,off,grid,card,bar,spec,register,play,insert,bestDays,days,dayLabel,chooseDays}=window.CatGames.parts["algo-play"];
function pairUp(s,i,n){
 if(s.used.includes(i))return false;
 if(s.first===i){s.first=null;return}
 if(s.first==null){s.first=i;return}
 const a=s.first,b=i;s.used.push(a,b);s.first=null;
 const [lo,hi]=s.w[a]<s.w[b]?[a,b]:[b,a];
 s.note=(lo+1)+' 号比 '+(hi+1)+' 号轻。'+(n===45?'轻箱比最轻纪录，重箱比最重纪录。':'');s.cost++;
 if(n===45){s.low=s.w[lo]<s.w[s.low]?lo:s.low;s.high=s.w[hi]>s.w[s.high]?hi:s.high;s.cost+=2}
 else{s.a.push(lo);s.b.push(hi)}
}
function scanRecord(s,key,index=1){
 const group=s[key];
 if(!group||index<1||index>=group.length)return false;
 const record=group[0],challenger=group.splice(index,1)[0];
 if((s.w[challenger]<s.w[record])===(key==='a'))group[0]=challenger;
 s.cost++;
 s.note=(record+1)+' 号和 '+(challenger+1)+' 号相比，'+(group[0]+1)+' 号更'+(key==='a'?'轻':'重')+'。';
}
const startIndex=Object.keys(spec).length;
register([11,45],'配对比轻重',n=>({w:shuffle(seq(n===11?16:17)),used:n===11?[]:[0],a:[],b:[],low:0,high:0,cost:0}),(s,n)=>{
 const picking=s.used.length<s.w.length,done=!picking&&(n===45||(s.a.length===1&&s.b.length===1));
 const list=(group,cl,key)=>{
  const tiles=group.map((i,j)=>picking||j===0?card(i+1,picking?'':'gold'):button(key+':'+j,i+1,'','aria-label="用 '+(i+1)+' 号和 '+(group[0]+1)+' 号比'+(key==='a'?'轻':'重')+'"')).join('');
  return '<div class="apTeam'+(picking?'':' comparing')+'"><strong>'+cl+'</strong>'+tiles+'</div>';
 };
 const groups=n===11?(s.a.length&&!done?list(s.a,'轻组','a')+list(s.b,'重组','b'):''):bar('最轻 '+(s.low+1)+' 号','最重 '+(s.high+1)+' 号');
 const buttons=s.w.map((_,i)=>n===45&&!i?'':button('box:'+i,i+1,'',picked(s.first===i)+' '+off(s.used.includes(i)))).join('');
 const summary=done?(n===11?'最轻是 '+(s.a[0]+1)+' 号，最重是 '+(s.b[0]+1)+' 号。':'每对先比一次，再和两项纪录各比一次。'):s.note;
 return {body:bar(done?'比完了':picking?(s.first==null?'点两箱比重量':'选另一箱和 '+(s.first+1)+' 号比'):'选一箱和同组的黄箱比','比较 '+s.cost+' 次')+
 (picking?grid(4,buttons):'')+groups,note:summary,
 actions:done?'':picking?button('pairs','配完剩余箱子'):button('finish','比完两组'),again:'换一批'};
},(s,op,i,n)=>{
 if(op==='box')return pairUp(s,i,n);
 if(op==='pairs'){
  for(const j of range(s.w.length))if(!s.used.includes(j)&&s.first!==j)pairUp(s,j,n);
  return;
 }
 if(op==='finish'){
  for(const key of ['a','b'])while(s[key].length>1)scanRecord(s,key);
  return;
 }
 return scanRecord(s,op,Number.isInteger(i)?i:1);
});
for(const g of spec.slice(startIndex))window.CatGames.register(g.id,g.title,(root,q,kit)=>play(root,q,kit,g));
})();
