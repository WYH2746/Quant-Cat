(()=>{
'use strict';
const {range,button,pressed,off,actions,note,board}=window.CatGames.parts["shell-games"];
function calendar(root){
 board(root,()=>[[],[]],s=>{
  const has=(a,d)=>a.includes(d)||d===9&&a.includes(6);
  const rows=s.map((a,i)=>{
   const cells=range(10).map(j=>button(i+'-'+j,j,'sgDigit',pressed(a.includes(j))+' '+off(a.length===6&&!a.includes(j)))).join('');
   return '<div class="sgLine"><span>骰子'+(i?'乙':'甲')+'</span><strong>'+a.length+' / 6</strong></div><div class="sgDigits">'+cells+'</div>';
  }).join('');
  const marks=range(31).map(i=>{
   const d=i+1,x=Math.floor(d/10),y=d%10;
   return has(s[0],x)&&has(s[1],y)||has(s[0],y)&&has(s[1],x);
  });
  const dates=marks.map((ok,i)=>'<span class="'+(ok?'sgYes':'')+'" aria-hidden="true">'+String(i+1).padStart(2,'0')+'</span>').join('');
  const hits=marks.filter(Boolean).length;
  const missing=marks.map((ok,i)=>ok?'':String(i+1).padStart(2,'0')).filter(Boolean);
  return rows+note(hits===31?'31 天都能摆出来了！':'能摆出 '+hits+' 天')+
   '<div class="sgCalendar" role="img" aria-label="'+(missing.length?'还缺 '+missing.join('、'):'全部日期都能摆出')+'">'+dates+'</div>';
 },(s,id)=>{
  const [i,x]=id.split('-').map(Number);
  return s.map((a,j)=>j!==i?a:a.includes(x)?a.filter(v=>v!==x):a.length<6?[...a,x]:a);
 });
}
// One undirected edge per pair. In the toast puzzle the zero may belong to any cat.
window.CatGames.register("2-12","摆日历",calendar);

})();
