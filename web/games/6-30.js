(()=>{
'use strict';
const {clamp,round,fmt,gold,blue,mint,red,ink,button,reset,group,stat,tag,edit,register,delta}=window.CatGames.parts["math-play"];
function exposure(key,group){
 if(key==='6-30')return [[0,90],[5,7],[50,3]];
 return group?[[0,92.16],[10,7.68],[20,.16]]:[[0,96],[10,4]];
}
register('6-30 6-31','留多少钱才够',key=>{
 const dual=key==='6-31';
 let n=0,grouped=false;
 return {
  play(id){
   if(id==='pool'){grouped=!grouped;return}
   n=clamp(n+delta(id)*(id.includes('5')?5:1),0,dual?20:50);
  },
  view(){
   const rows=exposure(key,grouped),limit=dual?20:50;
   const percent=rows.reduce((p,[v,r])=>p+(n>=v?r:0),0);
   const image='<div class="mpLoss">'+rows.map(([v,r])=>'<div style="background:'+(n>=v?'#1c605b':'#344565')+'"><span>亏 '+v+' 币</span><b>'+r+'%</b><span>'+(n>=v?'够付':'不够')+'</span></div>').join('')+'</div>';
   return {image,info:stat((dual?(grouped?'两船合算':'单船')+'够付概率 ':'够付的概率 ')+tag(fmt(percent)+'%',percent>=95?mint:gold)+'　目标 95%'),
    controls:edit('n','预留',n+' 币',0,limit,n)+group(button('n5-','−5','',n<=0),button('n5+','＋5','',n>=limit),dual?button('pool',grouped?'看单船':'两船合算'):'')};
  }
 };
});
})();
