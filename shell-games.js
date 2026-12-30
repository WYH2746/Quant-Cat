// Small, self-contained practice boards. No question answers or progress are changed.
(()=>{
'use strict';
const range=n=>Array.from({length:n},(_,i)=>i);
const total=a=>a.reduce((n,x)=>n+x,0);
function shuffle(a){
 for(let i=a.length-1;i>0;--i){
  const j=Math.floor(Math.random()*(i+1));
  [a[i],a[j]]=[a[j],a[i]];
 }
 return a;
}
const signed=n=>n>0?'＋'+n:n<0?'−'+(-n):'0';
const svg=(paths,cls='')=>'<svg viewBox="0 0 40 40" aria-hidden="true" class="sgArt '+cls+'">'+paths+'</svg>';
const coin=svg('<ellipse cx="20" cy="22" rx="17" ry="16" fill="#c5702f" stroke="#462e30" stroke-width="2"/><circle cx="20" cy="18" r="16" fill="#ffb439" stroke="#ffe59d" stroke-width="3"/><circle cx="20" cy="18" r="11" fill="#ef9032"/><path d="M20 8l3 7 7 2-6 5 1 6-5-3-6 3 1-7-5-4 7-2Z" fill="#fff1a0"/>');
const fish=svg('<path d="M28 19l9-7v16l-9-7C19 32 8 27 3 20c5-8 16-12 25-1" fill="#136893"/><circle cx="12" cy="19" r="2.5" fill="#fff"/><path d="M20 15l-2-5 9 5" fill="#136893"/>');
const shell=svg('<path d="M18 34Q1 24 3 14Q4 9 9 10Q10 4 16 6Q20 0 24 6Q30 4 31 10Q36 9 37 14Q39 25 22 34Z" fill="currentColor" stroke="#362844" stroke-width="1.5"/><path d="M8 12L17 29M15 8L19 29M25 8L21 29M32 12L23 29" fill="none" stroke="#75324c" opacity=".5" stroke-width="2"/><path d="M5 14Q6 11 9 13M13 9l2-1M17 32h6" stroke="#fff9d7" stroke-width="3" stroke-linecap="round"/>');
const jelly=svg('<path d="M8 20c7 7-4 9 1 14M16 22q5 4 1 10l1 4M24 22q5 4 1 10l2 4M33 21c-6 8 4 7-2 13" stroke="currentColor" fill="none" stroke-width="3.6" stroke-linecap="round"/><path d="M3 20a17 17 0 1 1 34 0q0 7-9 4-7 4-15 0-10 3-10-4" fill="currentColor" stroke="#1a2846" stroke-width="1.5"/><path d="M9 11q2-4 7-4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M13 15v2m14-2v2" stroke="#142844" stroke-width="3.6" stroke-linecap="round"/><path d="M17 18q3 4 6 0" fill="none" stroke="#142844" stroke-width="1.7"/><path d="M7 19h5m16 0h5" stroke="#ff91a1" stroke-width="2"/>');
const button=(id,body,cls='',attrs='')=>'<button type="button" data-sg="'+id+'" class="'+cls+'" '+attrs+'>'+body+'</button>';
const pressed=b=>'aria-pressed="'+!!b+'"';
const off=b=>b?'disabled':'';
const actions=buttons=>'<div class="gameActions">'+buttons+'</div>';
const note=msg=>'<div class="gameStatus sgNote">'+msg+'</div>';
// Each move returns a new position. Undo includes partial selections and preserves the deal.
function board(root,make,view,act,extra=''){
 const game=document.createElement('div');
 game.className='sgPlay';
 root.append(game);
 const undo=[];
 let state=make();
 function paint(focus){
  game.innerHTML=view(state)+actions(extra+button('undo','撤销','gameQuiet',off(!undo.length))+button('reset','重来','gameQuiet'));
  const target=focus&&game.querySelector('[data-sg="'+focus+'"]:not(:disabled)');
  const group=focus&&focus.match(/^(take|ticket|put|cut|v|h)/)?.[1];
  const peer=group&&game.querySelector('[data-sg^="'+group+'"]:enabled');
  if(focus)(target||peer||game.querySelector('[data-sg^="tag"]:enabled,[data-sg="retry"],[data-sg="open"]:enabled,[data-sg="before"],[data-sg="sail"]:enabled')||game.querySelector('[data-sg="undo"]:enabled')||game.querySelector('[data-sg="reset"]')).focus({preventScroll:true});
 }
 game.addEventListener('click',e=>{
  const b=e.target.closest('button[data-sg]');
  if(!b||b.disabled)return;
  const id=b.dataset.sg;
  if(id==='undo'){if(undo.length)state=undo.pop()}
  else if(id==='reset'){state=make();undo.length=0}
  else{
   const next=act(state,id);
   if(!next||next===state)return;
   if(undo.length===256)undo.shift();
   undo.push(state);state=next;
  }
  paint(e.detail===0?id:null);
 });
 paint(null);
}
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
function splitGold(root,q){
 const proof=q.key==='2-64';
 const start=(n=proof?8:12)=>({cuts:[],score:0,n,parts:[0,0,0]});
 const bounds=s=>[0,...s.cuts,s.n];
 function limits(s,i){const a=bounds(s);return [i-a.filter(p=>p<i).at(-1),a.find(p=>p>i)-i]}
 board(root,start,s=>{
  const cuts=bounds(s);
  const stacks=cuts.slice(1).map((end,i)=>{
   const n=end-cuts[i];
   return '<div class="sgPile '+(proof&&s.first?end<=s.first?'sgLeft':'sgRight':'')+'" style="grid-column:span '+n+'">'+range(n).map(()=>coin).join('')+'<span>'+n+'</span></div>';
  }).join('');
  const gaps=range(s.n-1).map(j=>{
   const i=j+1;
   if(s.cuts.includes(i))return '';
   const [a,b]=limits(s,i);
   return button('cut'+i,'<span>✂</span>','sgCut '+(i%2?'sgAbove':'sgBelow'),'style="left:'+i*100/s.n+'%" aria-label="第 '+i+' 枚后分成 '+a+' 和 '+b+' 枚"');
  }).join('');
  let head='<div class="sgLine"><span>'+ (s.cuts.length+1)+' 堆</span><strong>'+s.score+' 分</strong></div>';
  if(proof){
   head=s.first?'<div class="sgScores"><span>第一刀 '+s.parts[0]+'</span><span>左堆 '+s.parts[1]+'</span><span>右堆 '+s.parts[2]+'</span></div>'+head:
    actions(button('minus','−','','aria-label="少一枚" '+off(s.n===2))+'<strong>'+s.n+' 枚金币</strong>'+button('plus','＋','','aria-label="多一枚" '+off(s.n===12)));
  }
  return head+'<div class="sgGold" style="grid-template-columns:repeat('+s.n+',minmax(0,1fr))">'+stacks+gaps+'</div>'+note(s.cuts.length===s.n-1?(proof?s.parts.join(' ＋ ')+' ＝ '+s.score+' 分。':'每对金币都恰好分开了一次。'):s.last||'点剪刀，选在哪里分开。');
 },(s,id)=>{
  if(id==='minus'||id==='plus')return start(s.n+(id==='plus'?1:-1));
  const i=+id.slice(3);
  if(i<1||i>=s.n||s.cuts.includes(i))return;
  const [a,b]=limits(s,i);
  const parts=s.parts.slice();
  parts[!s.first?0:i<s.first?1:2]+=a*b;
  return {n:s.n,parts,first:s.first||i,cuts:[...s.cuts,i].sort((x,y)=>x-y),score:s.score+a*b,last:a+' × '+b+'，这次加 '+a*b+' 分。'};
 });
}

function blind(root,q){
 const free=q.key==='2-59',n=free?60:40,heads=free?13:9,name=free?'正面':'鱼面';
 function initial(){
  return {coins:shuffle(range(n).map(i=>i<heads)),picked:[],flip:[false,false],lit:false,before:false};
 }
 function view(s){
  const len=s.picked.length,ready=free?len>0&&len<n:len===9;
  const face=(x,i)=>x!==(!s.before&&s.flip[+!s.picked.includes(i)]);
  const count=[0,0];
  const tiles=s.coins.map((x,i)=>{
   const selected=s.picked.includes(i),group=+!selected,front=s.lit&&face(x,i);
   if(front)count[group]++;
   const label='第 '+(i+1)+' 枚，'+(selected?'拿走':'留下')+(s.lit?front?'，'+name:'，背面':'');
   const picture=s.lit?(front?(free?coin:fish):'<i></i>'):'';
   return button('pick'+i,'<span>'+picture+'</span>','sgCoin '+(front?'sgFront':''),pressed(selected)+' aria-label="'+label+'" '+off(s.lit||!free&&!selected&&ready));
  }).join('');
  const opts=free&&!s.lit?actions(button('flip0',s.flip[0]?'✓ 翻拿走的':'翻拿走的','sgToggle',pressed(s.flip[0]))+button('flip1',s.flip[1]?'✓ 翻留下的':'翻留下的','sgToggle',pressed(s.flip[1]))):'';
  const controls=s.lit?button('before',s.before?'看翻后':'看原样')+button('again','同法再试','gameGo'):
   (free?'':button('draw','随手拿九枚'))+button('open',free?'开灯':'翻九枚，开灯','gameGo',off(!ready));
  const result=s.lit?note((s.before?'翻面前，':'现在，')+'两堆'+name+'朝上'+(count[0]===count[1]?'的都是 '+count[0]+' 枚。':'的分别有 '+count.join(' 和 ')+' 枚。')):'';
  const caption=i=>s.lit?' · '+name+' '+count[i]:' '+(i?n-len:len)+' 枚';
  return '<div class="sgLine"><strong>拿走'+caption(0)+'</strong><span>留下'+caption(1)+'</span></div>'+
   '<div class="sgBlind '+(s.lit?'sgLit':'')+'" style="--sgCols:'+(free?10:8)+'">'+tiles+'</div>'+opts+actions(controls)+result;
 }
 function act(s,id){
  if(id==='again')return {...s,coins:initial().coins,before:false};
  if(id==='before')return {...s,before:!s.before};
  if(id==='draw')return {...s,picked:shuffle(range(n)).slice(0,heads)};
  if(id==='open')return {...s,lit:true,flip:free?s.flip:[true,false]};
  if(id.startsWith('flip'))return {...s,flip:s.flip.map((x,i)=>i===+id.at(-1)?!x:x)};
  const i=+id.slice(4),pick=s.picked;
  if(pick.includes(i))return {...s,picked:pick.filter(j=>j!==i)};
  if(!free&&pick.length>=heads)return;
  return {...s,picked:pick.concat(i)};
 }
 board(root,initial,view,act);
}
const isle=svg('<path fill="#3077a0" d="M0 32l4-6 13-4 14 1 9 6-2 6-21 4Z"/><path fill="#ffcd74" d="M3 30l3-5 11-4 13 1 8 6-3 4-16 3-13-2Z"/><path fill="#ffd" d="M6 30l12 2 14-3-7 4-14-1Z"/><path d="M14 27l3-8 1-10h3v12l-2 7" fill="#bb773c"/><path fill="#35b680" d="M19 10L8 16l3-5-8 4 3-7 10-3L10 2l7-1 5 5 8-3 5 3-9 2 8 3 2 6-10-5 1 7Z"/><path fill="#89e993" d="M5 10l12-4-7 1zm16-3 10-3-2-1zM14 19l5-11-6 5z"/><circle cx="20" cy="10" r="2.5" fill="#a76537"/>');
const ship=svg('<path d="M20 3v26" stroke="#ecad66" stroke-width="3"/><path d="M18 4L5 24h13Z" fill="#fffae1"/><path d="M22 6v18h13Z" fill="#ff9260"/><path d="M2 26h36l-8 8H9Z" fill="#ffcb66" stroke="#7b462d"/><path d="M2 35q7-3 14 0t14 0l8-1" fill="none" stroke="#89f8ef" stroke-width="3"/>');
function voyage(root,q,kit){
 const general=q.key==='2-50';
 function make(route=[-3,1,-2,6,-2]){return {route,start:null,fuel:0,step:0,stuck:false,msg:''}}
 function view(s){
  const {route,start,fuel,step,stuck}=s,n=route.length,here=start===null?null:(start+step)%n;
  const coord=i=>[50+37*Math.sin(i*2*Math.PI/n),50-35*Math.cos(i*2*Math.PI/n)];
  const departed=i=>start!==null&&((i-start+n)%n)<step;
  const path=route.map((x,i)=>{
   const [a,b]=coord(i),[c,d]=coord(i+1);
   return '<path d="M'+a+' '+b+'L'+c+' '+d+'" stroke="'+(i===here&&stuck?'#fd9186':departed(i)?'#ffdc86':'#87d9ec')+'" stroke-width="1" '+(departed(i)?'':'stroke-dasharray="2 1.6"')+'/>';
  }).join('');
  const canSail=here!==null&&step<n&&!stuck;
  const land=route.map((x,i)=>{
   const [a,b]=coord(i);
   return button('island'+i,isle+'<span>'+(i+1)+' 岛</span><b>'+signed(x)+'</b>','sgIsland','style="left:'+a+'%;top:'+b+'%" aria-label="'+(i+1)+' 号岛，净变化 '+signed(x)+' 升，'+(canSail&&(here+1)%n===i?'驶向此岛':'从此出发')+'" '+pressed(i===here));
  }).join('');
  const pref=general?'<div class="sgPrefix">'+route.map((v,i)=>'<span class="'+(here===i?'sgHere':'')+'">P<sub>'+i+'</sub><br>'+total(route.slice(0,i))+'</span>').join('')+'</div>':'';
  const status=s.msg||'点一座岛，空箱出发。';
  const [x,y]=coord(here||0),[a,b]=coord(step&&!stuck?here-1:here||0);
  const boat=here===null?'':'<span class="sgBoat" style="left:'+x+'%;top:'+y+'%;--sgFromX:'+a+'%;--sgFromY:'+b+'%">'+ship+'</span>';
  const sail=step<n&&!stuck?button('sail',here===null?'开船':'驶向 '+((here+1)%n+1)+' 岛','gameGo',off(here===null)):'';
  return '<div class="sgSea"><svg class="sgCourse" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+path+'</svg>'+land+boat+
   '<div class="sgCabin">'+kit.cat(1)+'<strong>'+fuel+' 升</strong></div></div>'+pref+note(status)+actions(sail+(general?button('new','换航线'):''));
 }
 function act(s,id){
  const {start,route,step}=s,n=route.length;
  if(id==='new'){
   const m=n===6?4:n+1;
   const levels=range(m).map(i=>i?Math.floor(Math.random()*11)-5:0);
   if(levels.every(x=>!x))levels[1]=1;
   return make(levels.map((x,i)=>levels[(i+1)%m]-x));
  }
  if(id.startsWith('island')){
   const i=+id.slice(6);
   if(start===null||step===n||s.stuck||i!==(start+step+1)%n){
    return {...make(route),start:i,msg:'从 '+(i+1)+' 岛出发，先走第 '+(i+1)+' 段。'};
   }
  }
  if(start===null||s.stuck||step===n)return;
  const i=(start+step)%n,next=(i+1)%n,net=route[i],fuel=s.fuel+net;
  if(fuel<0)return {...s,stuck:true,msg:'去 '+(next+1)+' 岛还缺 '+(-fuel)+' 升。换个起点试试。'};
  const msg=step+1===n?'回到 '+(start+1)+' 岛，跑完一圈，剩 '+fuel+' 升。':'到 '+(next+1)+' 岛，余油 '+s.fuel+' '+signed(net)+' ＝ '+fuel+' 升。';
  return {...s,fuel,step:step+1,msg};
 }
 board(root,make,view,act);
}
function tickets(root,q,kit){
 const gold=q.key==='2-41',n=gold?36:24;
 const [a,b,one,two,unit]=gold?['你','摊主','金','银','分']:['阿橘','船长','蓝','白','对'];
 const initial=()=>({deck:shuffle(range(n).map(i=>i<(gold?18:14))),up:[],a:0,b:0});
 board(root,initial,s=>{
  const flipped=s.up.length%2;
  const faces=s.deck.map((blue,i)=>{
   const visible=s.up.includes(i);
   return button('ticket'+i,visible?blue?one:two:'✦','sgTicket '+(visible?blue?'sgBlue':'sgWhite':''),'aria-label="第 '+(i+1)+' 张，'+(visible?blue?one+'票':two+'票':'未翻')+'" '+off(visible));
  }).join('');
  const msg=s.up.length===n?(gold?'翻完了，双方各得 '+s.a+' 分，平局。':'翻完了，阿橘比船长多 '+(s.a-s.b)+' 对。'):flipped?'再翻一张。':s.msg||'任选两张船票。';
  return '<div class="sgLine"><span>'+kit.cat(0)+a+' '+s.a+' '+unit+'</span><span>'+b+' '+s.b+' '+unit+kit.cat(3)+'</span></div><div class="sgTickets '+(gold?'sgMetal':'')+'">'+faces+'</div>'+note(msg);
 },(s,id)=>{
  const i=+id.slice(6);if(s.up.includes(i))return;
  const t={...s,up:[...s.up,i]};
  if(t.up.length%2)return t;
  const x=s.deck[s.up.at(-1)],y=s.deck[i];
  if(x!==y)t.msg='一'+one+'一'+two+'，这对作废。';
  else if(x){t.a++;t.msg='两张'+one+'票，'+a+'得一'+unit+'。'}
  else{t.b++;t.msg='两张'+two+'票，'+b+'得一'+unit+'。'}
  return t;
 });
}
const shrimp=svg('<g stroke="#873248" stroke-linejoin="round" stroke-linecap="round"><path d="M11 10Q8 2 17 3Q25 3 31 8M14 11Q15 5 22 6" fill="none" stroke-width="1.8"/><path d="M4 9Q15 6 24 10C40 16 35 35 20 33L14 38L10 30L15 23L21 28Q29 23 22 19Q11 25 4 9" fill="#ff9474" stroke-width="1.6"/><path d="M21 10l-3 9m10-7-5 6m10 0-6 3m5 6-6-2" fill="none" stroke-width="2"/><circle cx="12" cy="14" r="2" fill="#261f34"/></g><path d="M8 10l5-1m11 4 3 2" stroke="#fff" stroke-width="2"/>');
const crab=svg('<g stroke="#774234" stroke-linejoin="round" stroke-width="1.6" fill="#ffb643"><path d="M12 19Q0 20 3 6l4 5L11 5Q17 13 12 19M28 19Q40 20 37 6l-4 5-4-6Q23 13 28 19"/><path d="M12 21 3 23 2 28m12-3-8 4-1 4m9-6-2 8m16-14 9 2 1 5m-12-3 8 4 1 4m-9-6 2 8" fill="none" stroke="#ffa748" stroke-width="3"/><ellipse cx="20" cy="23" rx="12" ry="9"/></g><path d="M16 17v2m8-2v2" stroke="#261f34" stroke-linecap="round" stroke-width="3"/><path d="M17 23q3 4 6 0" fill="none" stroke="#774234" stroke-width="2"/>');
function seafood(root,q){
 const fixed=q.key==='2-19',names=['全虾','全蟹','混装'],icons=[shrimp,crab];
 function make(){
  // Both derangements are possible. Draw once from the mixed basket, even when replaying via undo.
  const cargo=fixed||Math.random()<.5?[1,2,0]:[2,0,1];
  const sample=cargo.map(x=>x===2?Number(Math.random()<.5):x);
  return {cargo,sample,draw:null,labels:[0,1,2],hold:null,open:false};
 }
 function view(s){
  const {draw,hold,labels,cargo,open}=s,picked=draw!==null;
  const baskets=names.map((name,i)=>{
   const icon=open?icons[cargo[i]===2?0:cargo[i]]+icons[cargo[i]===2?1:cargo[i]]:draw===i?icons[s.sample[i]]:'';
   const title=open?names[cargo[i]]:draw===i?'摸到'+'虾蟹'[s.sample[i]]:picked||fixed&&i!==2?'未摸':'摸一只';
   const art='<span class="sgCatch">'+icon+'</span><span class="sgBasket">'+title+'</span>';
   const net=button('net'+i,art,'sgNet','aria-label="原标'+name+'，'+title+'" '+off(picked||fixed&&i!==2));
   const tag=picked?button('tag'+i,names[labels[i]],'sgTag '+(open?labels[i]===cargo[i]?'sgRightTag':'sgWrong':''),pressed(hold===i)+' aria-label="原标'+name+'，现贴'+names[labels[i]]+'" '+off(open)):'';
   return '<div class="sgCrate"><span>'+(picked?'原标':'')+name+'</span>'+net+tag+'</div>';
  }).join('');
  let msg=fixed?'从标着「混装」的筐摸一只虾。':'选一筐，只摸一只。';
  if(picked)msg=hold===null?'点两张标签，交换位置。':'把「'+names[labels[hold]]+'」和哪张交换？';
  if(open){
   const correct=labels.every((x,i)=>x===cargo[i]);
   const uncertain=draw!==2&&s.sample[draw]!==draw;
   msg=(correct?'全贴对了。':'标签还没贴对。')+(uncertain?'只凭这只'+'虾蟹'[s.sample[draw]]+'，无法区分全'+'虾蟹'[s.sample[draw]]+'和混装。':'');
  }
  const control=open?button('retry','再贴一次')+(fixed?'':button('redeal','换一批','gameGo')):
   picked?button('check','开筐核对','gameGo',off(hold!==null)):'';
  return '<div class="sgCrates">'+baskets+'</div>'+note(msg)+actions(control);
 }
 function act(s,id){
  if(id.startsWith('net'))return {...s,draw:+id.at(-1)};
  if(id==='check'||id==='retry')return {...s,open:id==='check'};
  if(id==='redeal')return make();
  const i=+id.at(-1),j=s.hold;
  if(j===null)return {...s,hold:i};
  const labels=s.labels.slice();
  [labels[i],labels[j]]=[labels[j],labels[i]];
  return {...s,hold:null,labels};
 }
 board(root,make,view,act);
}
function piles(root){
 const locked=[2,5,12];
 board(root,()=>({sets:[locked,[],[],[]],active:0}),s=>{
  const slots=s.sets.map((set,i)=>{
   const cards=range(4).map(k=>{
    const x=set[k],fixed=locked.includes(x);
    if(!x)return button('place'+i+'-'+k,'＋','sgSlot sgSpace','aria-label="选第 '+(i+1)+' 堆"');
    return button('back'+x,x,'sgSlot '+(fixed?'sgFixed':''),'aria-label="'+(fixed?'固定':'退回')+x+' 点" '+off(fixed));
   }).join('');
   return '<div class="sgHand '+(i===s.active?'sgActive':'')+'">'+cards+button('pile'+i,(i===0?'阿橘 ':'')+'＝'+total(set),'sgSum',pressed(i===s.active)+' aria-label="第 '+(i+1)+' 堆共 '+total(set)+' 点" '+off(set.length===4))+'</div>';
  }).join('');
  const deck=range(16).map(i=>i+1).filter(x=>!s.sets.some(a=>a.includes(x)));
  const msg=deck.length?'从下方选牌，点已放的牌可退回。':new Set(s.sets.map(total)).size===1?'四堆都是 '+total(s.sets[0])+' 点。':'四堆还不相等，试试换牌。';
  return '<div class="sgHands">'+slots+'</div>'+note(msg)+'<div class="sgDeck">'+deck.map(x=>button('put'+x,x,'sgSlot')).join('')+'</div>';
 },(s,id)=>{
  if(id.startsWith('place')||id.startsWith('pile'))return {...s,active:Number(id.match(/\d/)[0])};
  if(id.startsWith('back')){
   const x=+id.slice(4),i=s.sets.findIndex(a=>a.includes(x));
   return {sets:s.sets.map(a=>a.filter(v=>v!==x)),active:i};
  }
  const x=+id.slice(3),sets=s.sets.map(a=>a.slice());
  if(sets[s.active].length>=4)return;
  sets[s.active].push(x);
  return {sets,active:sets[s.active].length<4?s.active:Math.max(0,sets.findIndex(a=>a.length<4))};
 });
}

function cracker(root){
 board(root,()=>({pieces:[[0,0,7,5]],active:0}),s=>{
  const done=s.pieces.length===35;
  const pieces=s.pieces.map(([x,y,w,h],i)=>{
   const bits=range(w*h).map(()=>'<i></i>').join('');
   const style='grid-column:'+(x+1)+'/span '+w+';grid-row:'+(y+1)+'/span '+h+';grid-template-columns:repeat('+w+',1fr)';
   return button('piece'+i,bits,'sgPiece','style="'+style+'" aria-label="第 '+(i+1)+' 块，'+h+' 行 '+w+' 列" '+pressed(!done&&s.active===i)+' '+off(w*h===1));
  }).join('');
  const [x,y,w,h]=s.pieces[s.active];
  const handles=(n,p,dir)=>range(n-1).map(k=>{
   const pos=100*(p+k+1)/(dir==='v'?7:5);
   return button(dir+(k+1),'<span>✂</span>','sgSeam sg'+dir,'style="'+(dir==='v'?'left':'top')+':'+pos+'%" aria-label="选中块第 '+(k+1)+(dir==='v'?' 列':' 行')+' 后掰开"');
  }).join('');
  const status=done?'每掰一次，正好多一块。':'点一块饼，再点剪刀沿格线掰开。';
  return '<div class="sgLine"><span>掰了 '+(s.pieces.length-1)+' 次</span><strong>共 '+s.pieces.length+' 块</strong></div>'+
   '<div class="sgCracker"><div class="sgNori">'+pieces+handles(w,x,'v')+handles(h,y,'h')+'</div></div>'+note(status);
 },(s,id)=>{
  if(id.startsWith('piece'))return {...s,active:+id.slice(5)};
  const [x,y,w,h]=s.pieces[s.active],p=+id.slice(1),v=id[0]==='v';
  if(p<1||p>=(v?w:h))return;
  const parts=v?[[x,y,p,h],[x+p,y,w-p,h]]:[[x,y,w,p],[x,y+p,w,h-p]];
  const pieces=s.pieces.slice();
  pieces.splice(s.active,1,...parts);
  const next=parts.findIndex(a=>a[2]*a[3]>1);
  const active=next<0?Math.max(0,pieces.findIndex(a=>a[2]*a[3]>1)):s.active+next;
  return {pieces,active};
 });
}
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
function banquet(root,q,kit){
 const friends=q.key==='2-27',n=friends?6:9,labels='甲乙丙丁戊己庚辛壬',seats=range(n);
 const edge=(a,b)=>Math.min(a,b)*n+Math.max(a,b);
 const pairs=seats.flatMap(i=>seats.slice(i+1).map(j=>[i,j]));
 const number=(s,i)=>seats.filter(j=>s.edges.has(edge(i,j))).length;
 function initial(random=false){
  const isolate=Math.floor(Math.random()*n);
  const sample=friends?[[0,1],[0,2],[0,3],[4,5],[1,4],[1,5],[2,4],[3,5]]:[];
  const group=random?pairs.filter(([i,j])=>(friends||i!==isolate&&j!==isolate)&&Math.random()<.5):sample;
  return {edges:new Set(group.map(([i,j])=>edge(i,j))),held:null,kind:1,index:0,msg:''};
 }
 function triples(s){
  const lists=[[],[]];
  for(const [i,j] of pairs){
   const known=s.edges.has(edge(i,j));
   for(let k=j+1;k<n;k++){
    if(s.edges.has(edge(i,k))===known&&s.edges.has(edge(j,k))===known)lists[+known].push([i,j,k]);
   }
  }
  return lists;
 }
 const pt=seats.map(i=>[50+38*Math.sin(i*2*Math.PI/n),50-38*Math.cos(i*2*Math.PI/n)]);
 const label=group=>group.map(i=>labels[i]).join('、');
 const relation=['都陌生','都认识'];
 function view(s){
  const counts=seats.map(i=>number(s,i)),distinct=[...new Set(counts)].sort((a,b)=>a-b);
  const groups=friends?triples(s):[[],[]],kind=groups[s.kind].length?s.kind:1-s.kind;
  const triangle=groups[kind][s.index]||[];
  const head=friends?actions([1,0].map(k=>{
   const count=groups[k].length;
   return button('trio'+k,relation[k]+' '+count+' 组'+(count>1?' ↻':''),'sgTrio sgType'+k,
    pressed(kind===k)+' aria-label="'+relation[k]+'，共 '+count+' 组，圈出下一组" '+off(!count));
  }).join('')):'<div class="sgRecords"><span>'+distinct.join(' · ')+' 次</span><strong>共 '+distinct.length+' 种</strong></div>';
  const lines=pairs.map(([i,j])=>{
   const has=s.edges.has(edge(i,j));
   if(!friends&&!has)return '';
   const dim=s.held!==null&&s.held!==i&&s.held!==j;
   return '<path d="M'+pt[i]+'L'+pt[j]+'" class="sgType'+Number(has)+(dim?' sgDim':'')+'"/>';
  }).join('');
  const shape=triangle.length?'<polygon class="sgType'+kind+'" points="'+triangle.map(i=>pt[i].join(',')).join(' ')+'"/>':'';
  const cats=seats.map(i=>{
   const [x,y]=pt[i],record=friends?'':' '+counts[i];
   const marked=triangle.includes(i)?' sgHalo sgType'+kind:'';
   const desc=friends?(marked?'，圈内三只'+relation[kind]:''):'，碰杯 '+counts[i]+' 次';
   return button('cat'+i,kit.cat(i)+'<span>'+labels[i]+record+'</span>','sgSeat'+marked,
    'style="left:'+x+'%;top:'+y+'%" aria-label="'+labels[i]+desc+'" '+pressed(i===s.held));
  }).join('');
  const graph='<div class="sgParty"><svg class="sgGraph" viewBox="0 0 100 100" aria-hidden="true">'+lines+shape+'</svg>'+cats+'</div>';
  let msg=s.msg||(friends?'点两只猫，切换认识或陌生。':'点两只猫碰杯，再点同一对可取消。');
  if(s.held!==null)msg='选了'+labels[s.held]+'，再点另一只猫。';
  else if(!friends&&distinct.length===8&&!s.blocked)msg='八种碰杯次数都出现了！';
  return head+graph+note(msg);
 }
 function act(s,id){
  if(id==='mix')return initial(true);
  const i=Number(id.at(-1));
  if(id.startsWith('trio')){
   const all=triples(s),groups=all[i];
   const index=s.kind===i||!all[s.kind].length?(s.index+1)%groups.length:0;
   return {...s,held:null,kind:i,index,msg:label(groups[index])+relation[i]+'。'};
  }
  const a=s.held;
  if(a===null||a===i)return {...s,held:a===null?i:null,msg:''};
  const key=edge(a,i),edges=new Set(s.edges),adding=!edges.has(key);
  if(adding)edges.add(key);else edges.delete(key);
  const next={edges,held:null,kind:s.kind,index:0};
  if(!friends&&seats.every(j=>number(next,j)>0))return {...s,held:null,blocked:true,msg:'要留一只从没碰过杯的猫。'};
  const change=friends?(adding?'现在认识了。':'现在互不认识。'):(adding?'碰了一次杯。':'取消了碰杯。');
  next.msg=labels[a]+'和'+labels[i]+change;
  if(friends){
   const groups=triples(next),k=Number(adding);
   const at=groups[k].findIndex(t=>t.includes(i)&&t.includes(a));
   if(at>=0){next.kind=k;next.index=at}
   else if(!groups[next.kind].length)next.kind=1-next.kind;
  }
  return next;
 }
 board(root,initial,view,act,button('mix',friends?'换一桌':'随机碰杯'));
}
const games=[
 ['2-5','翻船票',tickets],
 ['2-12','摆日历',calendar],
 ['2-15','换海螺',pool],
 ['2-18','摸硬币',blind],
 ['2-19','换鱼筐标签',seafood],
 ['2-21','分潮汐牌',piles],
 ['2-26','碰杯记数',banquet],
 ['2-27','六猫夜宴',banquet],
 ['2-32','碰水母',pool],
 ['2-33','分金币',splitGold],
 ['2-34','掰海苔饼',cracker],
 ['2-35','开小船',voyage],
 ['2-41','翻金银票',tickets],
 ['2-50','换岛试航',voyage],
 ['2-51','换海螺',pool],
 ['2-52','摸一只海鲜',seafood],
 ['2-59','盲分硬币',blind],
 ['2-64','试拆金币堆',splitGold]
];
for(const game of games)window.CatGames.register(...game);
})();
