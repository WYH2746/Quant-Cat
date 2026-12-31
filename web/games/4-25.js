(()=>{
'use strict';
const {seq,draw,shuffled,value,btn,selected,label,grid,head,status,reg,reflection,xx,yy,water,tideStatus}=window.CatGames.parts["workshop-prob"];
function shellBalance(a){
 const last=a.lastIndexOf(0);
 const tail=a.slice(last+1);
 return {last,blue:tail.filter(c=>c===1).length,white:tail.filter(c=>c===2).length};
}
const shell=c=>`<svg aria-hidden="true" class="wpShell" viewBox="0 0 28 26">
 <path d="M8 22 2 12Q0 8 5 8Q5 3 10 5Q14 0 18 5Q23 3 23 8Q28 8 26 12L20 22Z" stroke="#0c2136" stroke-width="1.4" fill="${['#fc898a','#69bcff','#fff6da'][c]}"/>
 <path d="M9 23h10M10 19 6 10M14 19V7M18 19l4-9" stroke="#4b3560" stroke-opacity=".54" stroke-width="2" fill="none"/></svg>`;
reg(['4-25','4-61'],'红贝后面还剩什么',id=>({a:id==='4-25'?[1,2,1,0,2,2]:[2,0,2,1,0,1,2,1,1,0,2,2],first:-1}),s=>{
 const {last,blue,white}=shellBalance(s.a);
 const buttons=s.a.map((c,i)=>btn('shell:'+i,shell(c)+
  '<span>'+(i+1)+'</span>','wpConch'+(i===last?' wpStop':i>last?' wpRemain':''),
  'data-wp-drag="'+i+'" data-wp-drop="'+i+'" '+selected(s.first===i)+' '+label('第 '+(i+1)+' 枚'+['红','蓝','白'][c]+'贝'))).join('');
 const desc=s.first<0?'交换两枚贝壳':'选另一枚和第 '+(s.first+1)+' 枚换';
 return {body:head(desc,'第 '+(last+1)+' 枚停')+grid(6,buttons),
  note:'摸完红贝，剩 '+blue+' 枚蓝贝、'+white+' 枚白贝。'+(blue&&white?'两色都在。':''),
  tools:btn('mix','重新打乱','gameQuiet')};
},(s,op,i,j)=>{
 if(op==='mix'){s.a=shuffled(s.a);s.first=-1;return}
 if(op==='shell'&&s.first<0){s.first=i;return}
 const other=op==='drop'?j:s.first;
 [s.a[i],s.a[other]]=[s.a[other],s.a[i]];s.first=-1;
});
})();
