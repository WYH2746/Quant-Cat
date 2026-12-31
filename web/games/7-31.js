(()=>{
'use strict';
const {range,sum,up,num,sign,button,picked,off,grid,bar,spec,register,play,insert,bestDays,days,dayLabel,chooseDays}=window.CatGames.parts["algo-play"];
function heat(a,r){return a.map((x,i)=>!i||i===a.length-1?x:x+r*((a[i-1]-x)+(a[i+1]-x)))}
const short=x=>num(Number(x.toFixed(3)));
const rod=n=>range(8*n+1).map(i=>i===4*n?12:0);
const startIndex=Object.keys(spec).length;
register([31,58],'温度实验',n=>({a:n===31?[8,12,4]:rod(1),space:1,time:1,step:0}),(s,n)=>{
 const middle=s.a.length>>1;
 const rgb=x=>x<0?'#578afe':x>12?'#ff5e8f':'hsl('+(190-163*x/12)+' 80% 62%)';
 const block=(i,x)=>'<i style="background:'+rgb(x)+'" title="'+short(x)+' 度"></i>';
 const metric=bar(s.step?'第 '+s.step+' 步':'','中间 '+short(s.a[middle])+' 度');
 const strip='<div class="apHeat">'+s.a.map((x,i)=>block(i,x)).join('')+'</div>';
 if(n===31){
  const points=s.a.map((x,i)=>{
   const label=['左边','中间','右边'][i],degree='<b>'+short(x)+'°</b>';
   const adj=(op,text)=>button(op+':'+i,text,'',off(op==='up'?x>=20:x<=0)+' aria-label="'+label+(op==='up'?'升温':'降温')+'"');
   return '<div class="apTherm">'+label+(s.step?degree:adj('up','＋')+degree+adj('down','−'))+'</div>';
  });
  return {body:strip+grid(3,points.join('')),note:s.note,
   actions:s.step?'':button('step','推进一步','gameGo')};
 }
 const r=.3*s.space*s.space/s.time;
 const option=(label,op,ns,chosen)=>'<div class="apMesh">'+label+grid(ns.length,ns.map(x=>button(op+':'+x,'×'+x,'',picked(chosen===x))).join(''))+'</div>';
 return {body:option('空间格数','space',[1,2],s.space)+option('时间步数','time',[1,2,4],s.time)+metric+strip,
  note:'Δt / Δx² ＝ '+short(r)+(s.step?'，'+(r>.5?'温度开始来回振荡。':'热量向两侧扩散。'):''),
  actions:button('step',s.step===6?'从头跑':'推进一步','gameGo')};
},(s,op,i,n)=>{
 if(op==='step'){
  if(n===58&&s.step>=6){s.a=rod(s.space);s.step=0;return}
  const r=n===31 ? .25 : .3*s.space*s.space/s.time;
  if(n===31){
   const [a,b,c]=s.a;
   const effect=x=>x===b?'和中间同温':'使中间'+(x>b?'升温 ':'降温 ')+Math.abs(x-b)*r+' 度';
   s.note='左边'+effect(a)+'，右边'+effect(c)+'。中间从 '+b+' 度变成 '+heat(s.a,r)[1]+' 度。';
  }
  s.a=heat(s.a,r);s.step++;
 }else if(op==='down'||op==='up')s.a[i]+=op==='down'?-1:1;
 else{s[op]=i;s.step=0;s.a=rod(s.space)}
});
for(const g of spec.slice(startIndex))window.CatGames.register(g.id,g.title,(root,q,kit)=>play(root,q,kit,g));
})();
