(()=>{
'use strict';
const range=n=>Array.from({length:n},(_,i)=>i);
const sum=a=>a.reduce((n,x)=>n+x,0);
function shuffle(list){
 const a=list.slice();
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
const seq=n=>range(n).map(i=>i+1);
const up=(a,b)=>a-b;
const num=x=>String(x).replace('-','−');
const sign=x=>x>0?'＋'+x:num(x);
const button=(op,label,css='',extra='')=>`<button type="button" data-ap="${op}" class="${css}" ${extra}>${label}</button>`;
const picked=on=>'aria-pressed="'+!!on+'"';
const off=when=>when?'disabled':'';
const grid=(n,body,css='')=>`<div class="apRow ${css}" style="--cols:${n}">${body}</div>`;
const card=(n,css='')=>`<span class="apCard ${css}">${n}</span>`;
const bar=(text,other='')=>`<div class="apBar"><span>${text}</span>${other?'<strong>'+other+'</strong>':''}</div>`;
const spec=[];
const register=(ids,title,init,render,change)=>{for(const n of ids)spec.push({id:'7-'+n,n,title,init,render,change})};
function play(root,q,kit,game){
 const {init,render,change,n}=game;
 root.classList.add('apBoard');
 let s=init(n),past=[];
 function draw(focus){
  const {body,note='',actions='',again='重来',undo=true}=render(s,n,kit);
  root.innerHTML=body+'<div role="status" class="gameStatus"'+(note?'':' hidden')+'>'+note+'</div><div class="gameActions">'+
   (undo?button('undo','撤销','gameQuiet',off(!past.length)):'')+actions+button('start',again,'gameQuiet')+'</div>';
  if(focus){
   const next=root.querySelector('[data-ap="'+focus+'"]:enabled')||root.querySelector('.apRow button:enabled,.gameActions .gameGo:enabled')||root.querySelector('button:enabled');
   next?.focus({preventScroll:true});
  }
 }
 // A day range can be dragged in either direction. Capture only after a
 // horizontal drag, so a tap still selects an endpoint and scroll remains native.
 let drag=null;
 // A horizontal flick can otherwise swallow a quick tap on Undo in Chrome.
 // Leave vertical scrolling alone until a drag has actually started.
 if(days[n]||n===6||n===41)root.addEventListener('touchmove',e=>{
  if(drag?.active&&e.cancelable)e.preventDefault();
 },{passive:false});
 if(days[n]){
  const column=x=>Math.max(0,Math.min(days[n].length-1,Math.floor((x-drag.rect.left)/drag.rect.width*days[n].length)));
  root.onpointerdown=e=>{
   const day=e.target.closest('.apDay');
   if(!day||!e.isPrimary||e.button!==0)return;
   drag={x:e.clientX,id:e.pointerId,lo:Number(day.dataset.ap.split(':')[1]),rect:day.parentElement.getBoundingClientRect()};
  };
  root.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   if(!drag.active&&Math.abs(e.clientX-drag.x)<6)return;
   if(!drag.active){root.setPointerCapture(e.pointerId);drag.active=true;kit.explore()}
   const hi=column(e.clientX),r=bestDays(days[n],drag.lo,hi);
   root.querySelectorAll('.apDay').forEach((el,j)=>el.setAttribute('aria-pressed',String(j>=r.l&&j<=r.h)));
   root.querySelector('.apBar span').textContent=dayLabel(r)+'　'+sign(r.value)+' 币';
   root.querySelector('.gameStatus').hidden=true;
  };
  root.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   if(drag.active){
    const hi=column(e.clientX);
    if(past.length>=128)past.shift();
    past.push(s);s={...s,lo:drag.lo};chooseDays(s,hi,n);draw();
   }
   drag=null;
  };
  root.onpointercancel=root.onlostpointercapture=e=>{
   // On touch, transferring implicit capture from the day to the board also
   // fires lostpointercapture on the day. The board still owns this drag.
   if(e.type==='lostpointercapture'&&e.target!==root)return;
   if(!drag||drag.id!==e.pointerId)return;
   if(drag.active)draw();
   drag=null;
  };
 }
 if(n===6||n===41){
  // Keep the drop targets fixed while the yellow crate follows the pointer.
  root.onpointerdown=e=>{
   const tile=e.target.closest('.apBoxes .gold');
   if(!tile||!e.isPrimary||e.button!==0)return;
   const boxes=Array.from(tile.parentNode.children,t=>t.getBoundingClientRect());
   drag={tile,boxes,id:e.pointerId,x:e.clientX,slot:s.at};
   tile.setPointerCapture(e.pointerId);
  };
  root.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const {tile,boxes,x}=drag,dx=e.clientX-x;
   if(!drag.active&&Math.abs(dx)<5)return;
   drag.active=true;
   const first=boxes[0],start=boxes[s.at],delta=Math.min(4,Math.max(first.left-start.left,dx));
   const slot=Math.round(s.at+delta/(boxes[1].left-first.left));
   tile.style.transform='translate('+delta+'px,-9px)';
   if(drag.slot!==slot){
    tile.parentNode.children[drag.slot].classList.remove('apDrop');
    drag.slot=slot;
    if(slot<s.at)tile.parentNode.children[slot].classList.add('apDrop');
   }
  };
  root.onpointerup=root.onpointercancel=root.onlostpointercapture=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const {active,tile,boxes,slot}=drag;
   drag=null;
   tile.style.transform='';
   tile.parentNode.children[slot].classList.remove('apDrop');
   if(!active||e.type!=='pointerup'||e.clientY<boxes[0].top-42||e.clientY>boxes[0].bottom+42)return;
   kit.explore();
   act('insert:'+slot);
  };
 }
 root.onclick=e=>{
  const b=e.target.closest('[data-ap]');
  if(!b||b.disabled)return;
  act(b.dataset.ap,!e.detail);
 };
 function act(cmd,keyboard=false){
  const [op,index]=cmd.split(':');
  if(op==='start'){s=init(n);past=[]}
  else if(op==='undo'){if(!past.length)return;s=past.pop()}
  else{
   const next=typeof structuredClone==='function'?structuredClone(s):JSON.parse(JSON.stringify(s));
   if(change(next,op,Number(index),n)===false)return;
   if(past.length>=128)past.shift();
   past.push(s);s=next;
  }
  draw(keyboard?cmd:null);
 }
 draw();
}

// The crate being inserted is held outside the sorted prefix until it fits.
function insert(s,i){
 const price=s.row[s.at],prefix=s.row.slice(0,s.at);
 if(i<0||i>s.at||s.at===s.row.length)return false;
 if(prefix[i-1]>price||prefix[i]<price){
  s.error=prefix[i-1]>price?price+' 比 '+prefix[i-1]+' 便宜，应该放在它前面。':price+' 比 '+prefix[i]+' 贵，应该放在它后面。';
  return;
 }
 s.last=s.at-i;s.moves+=s.last;
 s.row.splice(s.at,1);s.row.splice(i,0,price);s.at++;s.error='';
}
function write(s,j){
 const a=s.runs[0],b=s.runs[1];if(!b)return false;
 const correct=!b.length||a[0]<b[0]?0:1;
 if(j!==correct){s.error='先写入较小的 '+s.runs[correct][0]+'，新的一组才能从小到大。';return}
 s.error='';s.buffer.push(s.runs[j].shift());s.count++;
 if(!a.length&&!b.length){
  s.out.push(s.buffer);s.buffer=[];s.runs.splice(0,2);
  if(!s.runs.length){s.runs=s.out;s.out=[];s.level++}
 }
}
function bestDays(a,lo,hi){
 const [l,h]=[lo,hi].sort(up);
 return {l,h,before:sum(a.slice(0,l)),after:sum(a.slice(0,h+1)),value:sum(a.slice(l,h+1))};
}
const days={15:[-3,5,-2,6,-8,4,2],48:[4,-7,6,-2,5,-10],62:[-8,-2,-5]};
const dayLabel=r=>r.l===r.h?'第 '+(r.l+1)+' 天':'第 '+(r.l+1)+' 至 '+(r.h+1)+' 天';
function chooseDays(s,i,n){
 s.hi=i;
 const value=bestDays(days[n],s.lo,i).value;
 s.best=s.best==null?value:Math.max(s.best,value);
}
const bits=(n,size)=>n.toString(2).padStart(size,'0');
const gcd=(a,b)=>b?gcd(b,a%b):a;
function frac(x,y){const d=gcd(x,y);return x%y?x/d+'/'+y/d:String(x/y)}
window.CatGames.parts["algo-play"]={range,sum,shuffle,seq,up,num,sign,button,picked,off,grid,card,bar,spec,register,play,insert,write,bestDays,days,dayLabel,chooseDays,bits,gcd,frac};
})();
