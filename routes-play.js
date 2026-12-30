(()=>{
'use strict';
const button=(op,text,cl='',more='')=>'<button type="button" data-trip="'+op+'" class="'+cl+'" '+more+'>'+text+'</button>';
const off=x=>x?'disabled':'';
const labels='甲乙丙丁';
const dir=i=>['左边','右边'][i];
const tide='<svg class="tripWater" aria-hidden="true" viewBox="0 0 400 130" preserveAspectRatio="none">'+
 Array.from({length:75},(_,i)=>'<path fill="#95f6fc" opacity="'+(.17+.08*(i%3))+'" d="M'+(i*937%394)+' '+(i*i*7%128)+'h'+(i%4*4+6)+'v2h-'+(i%4*4+6)+'Z"/>').join('')+'</svg>';
function gull(flip){
 return '<svg class="tripGull" aria-hidden="true" viewBox="0 0 48 40" style="transform:scaleX('+(flip?-1:1)+')"><path d="M16 32v5h4m8-5v5h4" fill="none" stroke="#ffb243" stroke-width="3"/><path d="M4 17L16 21Q18 2 29 3Q38 3 38 14L36 23Q36 33 22 34Q12 34 9 25Z" fill="#fff7e5" stroke="#182540" stroke-width="2"/><path d="M12 19Q29 14 29 25L23 28H13L2 22Z" fill="#abbcd9" stroke="#182540" stroke-width="1.5"/><path d="M36 12L46 16L36 18Z" fill="#fba732" stroke="#673833" stroke-width="1.5"/><circle cx="30" cy="11" r="2.6" fill="#142645"/><path fill="#ffafa3" d="M26 15h6v3h-6z"/></svg>';
}
function answer(leftHonest,asked){
 // True destination is right. A truthful bird reports its partner's lie.
 const honest=asked===0?leftHonest:!leftHonest;
 const partner=honest?0:1;
 return {honest,partner,reply:honest?partner:1-partner};
}
function stepCount(n){
 let a=1,b=1;
 for(let i=2;i<=n;i++)[a,b]=[b,a+b];
 return b;
}
function canTravel(route,i){
 if(!Number.isInteger(i)||i<0||route.length>=4)return false;
 return i<(route.length===1||route.length===2?4:3)&&!(route.length===3&&route[0]===i);
}
function flash(lights,rule){
 if(rule===0){const i=lights.indexOf('红红');return i<0?null:i+2}
 if(rule===1){const i=lights.indexOf('蓝');return i<0?null:i}
 if(rule===2)return lights.slice(0,10).lastIndexOf('红')+1||10;
 return lights[0]===lights[1]?1:2;
}
if(typeof module!=='undefined'&&module.exports){module.exports={answer,stepCount,canTravel,flash};return}
function play(root,q,kit){
 const id=q.key;
 let state={route:[],n:5,seen:[],truth:Math.random()<.5,lights:'红蓝蓝蓝蓝蓝蓝蓝蓝蓝',rule:0},stack=[];
 const get=k=>root.querySelector('[data-trip="'+k+'"]');
 root.classList.add('tripBoard');
 function person(x,y,hull){
  const ferry=hull==null?'':'<svg class="tripHull" aria-hidden="true" viewBox="0 0 60 21"><path d="M2 3H58L48 17H14Z" fill="'+['#ed7656','#f3ad45','#98d8c4'][hull]+'" stroke="#1b2b48" stroke-width="2"/><path d="M4 4H56" stroke="#ffefb8" stroke-width="3"/><path d="M7 19H54" stroke="#aaf5fe" stroke-width="2"/></svg>';
  return '<div class="tripPerson" style="left:'+x+'%;top:'+y+'%">'+kit.cat(0)+ferry+'</div>';
 }
 function controls(extra='',again='重来'){
  return '<div class="gameActions">'+(id==='5-62'?'':button('undo','撤销','gameQuiet',off(!stack.length)))+extra+button('again',again,'gameQuiet')+'</div>';
 }
 function status(text){return text?'<div role="status" class="gameStatus">'+text+'</div>':''}
 function islands(){
  const [asked,chosen]=state.route,responded=asked!=null,done=chosen!=null;
  const {honest,partner,reply}=answer(state.truth,asked);
  const birds=[0,1].map(i=>button('ask:'+i,gull(i)+(done?labels[i]+(answer(state.truth,i).honest?'说真话':'说假话'):asked===i?'“'+dir(reply)+'”':'问'+labels[i]),'tripBird',off(done)+' aria-pressed="'+(asked===i)+'"')).join('');
  const roads=[0,1].map(i=>button('road:'+i,done?(i?'港口':'断崖'):(i?'右路 →':'← 左路'),'tripRoad',off(done))).join('');
  const feedback=done?(chosen?'到港了！':'走到了断崖。')+labels[1-asked]+'会指'+dir(partner)+'，'+labels[asked]+(honest?'照实转述。':'把方向说反了。'):responded?labels[asked]+'说同伴会指'+dir(reply)+'。':'选一只海鸥，问它同伴会指哪边。';
  return '<div class="tripMap gullTrail">'+tide+
   '<svg class="tripFork" aria-hidden="true" viewBox="0 0 360 176" preserveAspectRatio="none"><path d="M-10 18L92 21L113 62L148 92H210L251 57L293 8H365V68L267 96L251 128L222 135L224 180H131L132 139L105 126L90 96L-10 79Z" fill="#3c866e" stroke="#246155" stroke-width="8"/><path stroke="#f3c481" stroke-width="21" fill="none" d="M180 176V111L56 44M180 111L304 44"/><path fill="#8ad398" d="M98 128h5v-7h4v11h-9zM241 92h5v-7h4v11h-9zM56 66h5v-7h4v11h-9z"/></svg>'+
   (responded?roads:'')+birds+person(done?(chosen?78:22):50,done?39:66)+'</div>'+status(feedback)+controls('',done?'再问一次':'重来');
 }
 function stones(){
  const {n,route,seen}=state,x=route.reduce((a,b)=>a+b,0),done=x===n;
  const trail=[0];for(const i of route)trail.push(trail.at(-1)+i);
  const pos=j=>9+j/n*82;
  const pads=Array.from({length:n+1},(_,j)=>button('pad:'+j,j,'tripPad '+(trail.includes(j)?'landed':''),off(j<=x||j>x+2)+' aria-label="第 '+j+' 格" style="left:'+pos(j)+'%;width:'+Math.min(13,80/n)+'%"')).join('');
  const move=done?button('next','另走一条','gameGo'):[1,2].map(j=>button('jump:'+j,'走 '+j+' 格','',off(x+j>n))).join('');
  const factors=done?(state.repeat?'这条走过了。':'')+'最后走 1 格有 '+stepCount(n-1)+' 种，最后走 2 格有 '+stepCount(n-2)+' 种。':'';
  return '<div class="tripGoal">'+button('minus','−','',off(n<=3)+' aria-label="缩短一格"')+'终点在第 '+n+' 格'+button('more','＋','',off(n>=8)+' aria-label="再加一格"')+'</div>'+
   '<div class="tripMap tripStones">'+tide+pads+person(pos(x),40)+'</div>'+
   status((route.length?route.join(' ＋ ')+' ＝ '+x+' 格　':'')+(seen.length||done?'已走出 '+seen.length+' 种':'')+(done?'<br>'+factors:''))+controls(move);
 }
 function ferry(){
  const {route,seen}=state,step=route.length,done=step===4;
  const choices=j=>j===1||j===2?4:3;
  const cases=['去程渡船','去程栈道','回程栈道','回程渡船'];
  const path=cases.map((c,i)=>'<div class="tripLeg '+(step===i?'active':'')+'"><span>'+c+'</span><b>'+(i<step?labels[route[i]]:'·')+'</b></div>').join('');
  const board='<div class="tripMap tripPier">'+tide+
   '<div class="tripShore tripMarket">鱼市</div><div class="tripShore tripDock">码头</div><div class="tripShore tripEnd">对岸</div>'+
   '<div class="tripDeck"></div>'+person([12,50,88,50,12][step],step===1||step===4?38:45,step===1||step===4?route.at(-1):null)+'</div>';
  const links=done?'':Array.from({length:choices(step)},(_,j)=>button('leg:'+j,labels[j]+(step===1||step===2?'栈道':'船'),'',off(!canTravel(route,j)))).join('');
  const statusLine=done?'这条路线'+(state.repeat?'走过了。':'走通了。')+'共走出 '+seen.length+' 种。':step===3?'去程坐了'+labels[route[0]]+'船，回程要换一条。':'';
  return board+'<div class="tripRoute">'+path+'</div>'+status(statusLine)+(links?'<div class="gameActions">'+links+'</div>':'')+
   controls(done?button('next','换条路线','gameGo'):'');
 }
 function harbor(){
  const {route}=state,risk=id==='5-62',chosen=route[0],end=risk?route.length>0:route.length===2;
  const x=chosen==null?50:chosen===0?77:23;
  const fee=chosen===0?1:3,rest=chosen===0?6:2;
  const msg=chosen==null?(risk?'先定航线，再看风向。':'从渔村出发，选一个中转港。'):
   risk?(chosen===0?(state.wind?'顺风，付 2 币。':'逆风，付 10 币。')+'东线平均花 (2＋10) ÷ 2 ＝ 6 币。':'西线无论风向，都付 5 币。'):
   end?'全程花费 '+fee+' ＋ '+rest+' ＝ '+(fee+rest)+' 币。':'已经花了 '+fee+' 币，还要花 '+rest+' 币。';
  const port=(i,text)=>button('port:'+i,text,'tripPort',off(chosen!=null)+' aria-pressed="'+(chosen===i)+'"');
  return '<div class="tripMap tripHarbor">'+tide+'<svg class="tripFork" aria-hidden="true" viewBox="0 0 360 180" preserveAspectRatio="none"><path stroke="#99dfd9" stroke-width="3" stroke-dasharray="6 6" fill="none" d="M180 156L90 90L180 24L270 90Z"/></svg>'+
   '<span class="tripVillage">'+(risk?'起点':'渔村')+'</span>'+port(0,risk?'东线':'东港 · 1 币')+port(1,risk?'西线':'西港 · 3 币')+
   (risk?'<span class="tripDest">'+(end?(state.wind?'顺风':'逆风'):'风向未知')+'</span>':button('arrive',chosen==null||end?'灯塔':'去灯塔 · '+rest+' 币','tripDest',off(end||chosen==null)))+
   person(end?50:x,end?34:chosen==null?70:69)+'</div>'+status(msg)+controls('',end?'再走一次':'重来');
 }
 function keeper(){
  const {lights,rule}=state;
  const stop=flash(lights,rule);
  const rules=['连续两次红灯','首次亮蓝灯前一秒','十秒内最后一次红灯','前两次同色就早停'];
  const tabs=rules.map((t,i)=>button('rule:'+i,t,'','aria-pressed="'+(rule===i)+'"')).join('');
  const sequence=[...lights].map((x,i)=>button('light:'+i,'<i></i>'+(i+1),'tripBulb '+(x==='红'?'red':'blue'),off(!i)+' aria-label="第 '+(i+1)+' 秒，'+x+'灯"')).join('');
  return '<div class="tripRules">'+tabs+'</div>'+status('第一秒固定亮红灯，后面的灯可以改。')+'<div class="tripLights">'+sequence+'</div>'+
   status(stop==null?(rule===1?'还没亮过蓝灯，无法判断第十秒要不要停。':'十秒内没有连续两次红灯，继续等。'):'第 '+stop+' 秒停笔。'+(rule===0?'看到第二次红灯时就能决定。':rule===1?'要提前知道下一秒是否亮蓝灯。':rule===2?'要先看完十秒，才知道哪次是最后一次。':'第一秒就得知道第二秒的颜色。'))+controls();
 }
 const content={'2-13':islands,'4-54':stones,'4-86':ferry,'5-16':harbor,'5-62':harbor,'5-39':keeper}[id];
 function draw(focus){
  const old=root.querySelector('.tripPerson')?.getBoundingClientRect();
  root.innerHTML=content();
  const p=root.querySelector('.tripPerson');
  if(p&&old&&kit.motion()&&p.animate){
   const next=p.getBoundingClientRect(),dx=old.x-next.x,dy=old.y-next.y;
   if(dx||dy)p.animate([{translate:dx+'px '+dy+'px'},{translate:dx/2+'px '+(dy/2-14)+'px'},{translate:'0 0'}],{duration:p.querySelector('.tripHull')?540:330,easing:'ease-in-out'});
  }
  if(focus)([get(focus),root.querySelector('button:enabled')].find(b=>b&&!b.disabled))?.focus({preventScroll:true});
 }
 root.onclick=e=>{
  const b=e.target.closest('[data-trip]');
  if(!b||b.disabled)return;
  const cmd=b.dataset.trip,[action,arg]=cmd.split(':');
  let i=Number(arg);
  if(action==='pad')i-=state.route.reduce((a,b)=>a+b,0);
  if(action==='undo'){
   if(!stack.length)return;
   state=stack.pop();
  }else{
   const r=state.route;
   if(action==='again'||action==='next'){
    stack=[];state.route=[];state.repeat=false;
    if(action==='again'){
     state.seen=[];state.truth=Math.random()<.5;state.lights='红蓝蓝蓝蓝蓝蓝蓝蓝蓝';
    }
   }else{
    if(stack.length>=100)stack.shift();
    stack.push({...state,route:[...r],seen:[...state.seen]});
    if(action==='ask')state.route=[i];
    if(action==='road'||action==='port'){r.push(i);if(id==='5-62')state.wind=Math.random()<.5}
    if(action==='arrive')r.push(0);
    if(action==='minus'||action==='more'){state.n+=action==='more'?1:-1;state.route=[];state.seen=[]}
    if(action==='pad'||action==='jump'||action==='leg'){
     if(action==='leg'&&!canTravel(r,i))return;
     r.push(i);
     if(action==='leg'?r.length===4:r.reduce((a,b)=>a+b,0)===state.n){
      const key=r.join('-');state.repeat=state.seen.includes(key);
      if(!state.repeat)state.seen.push(key);
     }
    }
    if(action==='rule')state.rule=i;
    if(action==='light'){const a=[...state.lights];a[i]=a[i]==='蓝'?'红':'蓝';state.lights=a.join('')}
   }
  }
  draw(!e.detail?cmd:null);
 };
 draw();
}
for(const [id,name] of Object.entries({'2-13':'问海鸥找港口','4-54':'跨过碎石路','4-86':'往返鱼市','5-16':'经港口去灯塔','5-62':'选航线看风向','5-39':'哪一秒停笔'}))window.CatGames.register(id,name,play);
})();
