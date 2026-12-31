(()=>{
'use strict';
const {range,total,shuffle,svg,button,pressed,off,actions,note,board}=window.CatGames.parts["shell-games"];
const shell=svg('<path d="M18 34Q1 24 3 14Q4 9 9 10Q10 4 16 6Q20 0 24 6Q30 4 31 10Q36 9 37 14Q39 25 22 34Z" fill="currentColor" stroke="#362844" stroke-width="1.5"/><path d="M8 12L17 29M15 8L19 29M25 8L21 29M32 12L23 29" fill="none" stroke="#75324c" opacity=".5" stroke-width="2"/><path d="M5 14Q6 11 9 13M13 9l2-1M17 32h6" stroke="#fff9d7" stroke-width="3" stroke-linecap="round"/>');
const jelly=svg('<path d="M8 20c7 7-4 9 1 14M16 22q5 4 1 10l1 4M24 22q5 4 1 10l2 4M33 21c-6 8 4 7-2 13" stroke="currentColor" fill="none" stroke-width="3.6" stroke-linecap="round"/><path d="M3 20a17 17 0 1 1 34 0q0 7-9 4-7 4-15 0-10 3-10-4" fill="currentColor" stroke="#1a2846" stroke-width="1.5"/><path d="M9 11q2-4 7-4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M13 15v2m14-2v2" stroke="#142844" stroke-width="3.6" stroke-linecap="round"/><path d="M17 18q3 4 6 0" fill="none" stroke="#142844" stroke-width="1.7"/><path d="M7 19h5m16 0h5" stroke="#ff91a1" stroke-width="2"/>');
function pool(root,q){
 const creatures=q.key==='2-32',double=q.key==='2-51';
 const names=creatures?['红','绿','蓝']:['红','白'];
 const colors=creatures?['#ff8686','#64e4bb','#76bfff']:['#ff8084','#fff4cf'];
 const initial=()=>({round:0,first:null,track:0,bags:(creatures?[[5,7,9]]:double?[[16,17],[15,17]]:[[13,18]]).map(count=>({count,steps:0,msg:''}))});
 function draw(bag,i,j){
  const count=bag.count.slice();
  const out=creatures?3-i-j:Number(i===j);
  count[i]--;count[j]--;count[out]+=creatures?2:1;
  const msg=names[i]+'＋'+names[j]+' → '+(creatures?'两只':'')+names[out]+(creatures?'水母':'螺');
  return {count,steps:bag.steps+1,msg};
 }
 function randomPair(bag){
  const a=shuffle(bag.count.flatMap((n,i)=>range(n).fill(i)));
  return draw(bag,a[0],a[1]);
 }
 function view(s){
  const {count,steps,msg}=s.bags[s.round],done=total(count)===1;
  const tabs=double?actions(s.bags.map((b,i)=>button('round'+i,'第'+'一二'[i]+'局'+(total(b.count)===1?' · '+names[b.count.indexOf(1)]+'螺':''),'sgTab',pressed(s.round===i))).join('')):'';
  const hand=s.first===null?'':names[s.first]+(creatures?'水母想和谁碰面？':'螺在手，再摸一枚。');
  const text=done?'最后剩一枚'+names[count.indexOf(1)]+'螺。':hand||msg||(creatures?'选两种颜色，让水母相遇。':'点两次，摸出两枚海螺。');
  const columns=count.map((n,i)=>{
   const held=Number(s.first===i);
   const absent=!n||!!held&&(creatures||n===1);
   const art=range(n).map(j=>'<i'+(held&&j===n-1?' class="sgHeld"':'')+'>'+(creatures?jelly:shell)+'</i>').join('');
   return button('take'+i,'<span class="sgWater">'+art+'</span><span>'+names[i]+(creatures?'水母':'螺')+' '+n+'</span>','sgNest '+(creatures?'sgJelly':done&&n?'sgLastShell':''),'style="--sgTone:'+colors[i]+'" '+pressed(held)+' '+off(absent||done));
  }).join('');
  const a=s.track,b=(a+1)%3;
  const watch=creatures?actions(button('watch',names[a]+'减'+names[b]+'　'+count[a]+' − '+count[b]+' = '+(count[a]-count[b]),'sgWatch','aria-label="切换比较，当前'+names[a]+'减'+names[b]+'等于'+(count[a]-count[b])+'"')):
   !done?actions(button('pair','随机摸一对','',off(s.first!==null))+button('finish','随机摸完','',off(s.first!==null))):'';
  return tabs+'<div class="sgNests">'+columns+'</div>'+note(text)+watch;
 }
 function act(s,id){
  if(id.startsWith('round'))return {...s,round:+id.at(-1),first:null};
  if(id==='watch')return {...s,track:(s.track+1)%3};
  let bag=s.bags[s.round];
  if(total(bag.count)<2)return;
  if(id.startsWith('take')){
   const i=+id.at(-1),j=s.first;
   if(!bag.count[i])return;
   if(j===null)return {...s,first:i};
   if(i===j&&(creatures||bag.count[i]<2))return;
   bag=draw(bag,j,i);
  }else if(!creatures&&s.first===null){
   do {bag=randomPair(bag)} while(id==='finish'&&total(bag.count)>1);
  }else return;
  const bags=s.bags.slice();bags[s.round]=bag;
  return {...s,bags,first:null};
 }
 board(root,initial,view,act);
}
window.CatGames.register("2-15","换海螺",pool);
window.CatGames.register("2-32","碰水母",pool);
window.CatGames.register("2-51","换海螺",pool);

})();
