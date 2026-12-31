(()=>{
'use strict';
const {seq,sum,value,btn,selected,label,grid,head,status,reg,reflection,xx,yy,water,tideStatus}=window.CatGames.parts["workshop-prob"];
function thirdLight(a){
 let lit=0;
 for(let i=0;i<a.length;i++)if(a[i]&&++lit===3)return i+1;
 return 0;
}
reg(['4-80'],'第五次点亮第三盏',()=>({a:[0,0,0,0,0],found:[]}),s=>{
 const end=thirdLight(s.a);
 const lamps=s.a.map((v,i)=>btn('light:'+i,'<span></span>第'+(i+1)+'次','wpLamp'+(end&&i>=end?' wpAfter':''),
  selected(v)+' '+label('第 '+(i+1)+' 次'+(v?'点亮':'没亮')))).join('');
 return {body:head('点灯修改结果','找到 '+s.found.length+' 种')+grid(5,lamps),
  note:end===5?'刚好第五次亮起第三盏。':end?'第 '+end+' 次就亮起第三盏了。':sum(s.a)?'五次只亮起 '+sum(s.a)+' 盏灯。':'',undo:false,
  tools:s.found.length?btn('show',s.show?'收起':'看已找到的排法','gameQuiet')+
   (s.show?'<div class="wpFound">'+s.found.map(a=>btn('load:'+a,a.split('').map(x=>x==='1'?'●':'○').join(''),'',label('重看 '+a.split('').map(x=>x==='1'?'亮':'灭').join('，')))).join('')+'</div>':''):''};
},(s,op,i)=>{
 if(op==='light'){
  s.a[i]=1-s.a[i];const key=s.a.join('');
  if(thirdLight(s.a)===5&&!s.found.includes(key))s.found.push(key);
 }else if(op==='load')s.a=String(i).padStart(5,'0').split('').map(Number);
 else if(op==='show')s.show=!s.show;
});
})();
