(()=>{
'use strict';
const button=(op,text,cl='',more='')=>'<button type="button" data-trip="'+op+'" class="'+cl+'" '+more+'>'+text+'</button>';
const off=x=>x?'disabled':'';
const labels='甲乙丙丁';
const tide='<svg class="tripWater" aria-hidden="true" viewBox="0 0 400 130" preserveAspectRatio="none">'+
 Array.from({length:75},(_,i)=>'<path fill="#95f6fc" opacity="'+(.17+.08*(i%3))+'" d="M'+(i*937%394)+' '+(i*i*7%128)+'h'+(i%4*4+6)+'v2h-'+(i%4*4+6)+'Z"/>').join('')+'</svg>';
function canTravel(route,i){
 if(!Number.isInteger(i)||i<0||route.length>=4)return false;
 return i<(route.length===1||route.length===2?4:3)&&!(route.length===3&&route[0]===i);
}
function play(root,q,kit,render){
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





 const content=()=>render({state,id,person,controls,status});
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
window.CatGames.parts["routes-play"]={button,off,labels,tide,canTravel,play};
})();
