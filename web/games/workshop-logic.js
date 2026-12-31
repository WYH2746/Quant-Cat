(()=>{
'use strict';
const range=n=>Array.from({length:n},(_,i)=>i);
const sum=a=>a.reduce((x,y)=>x+y,0);
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const fmt=(x,k=3)=>String(Number(x.toFixed(k))).replace('-','−');
const btn=(id,text,on=false,attrs='')=>'<button type="button" data-wl="'+id+'"'+(on?' aria-pressed="true"':'')+' '+attrs+'>'+text+'</button>';
const off=b=>b?'disabled':'';
const named=name=>'aria-label="'+name+'"';
const grid=(n,content,cls='')=>'<div class="wlTiles '+cls+'" style="--wlCols:'+n+'">'+content.join('')+'</div>';
const top=(left,right='')=>'<div class="wlBar"><span>'+left+'</span><strong>'+right+'</strong></div>';
const status=text=>text?'<div class="gameStatus" role="status">'+text+'</div>':'';
const svg=(w,h,body,cls='')=>'<svg aria-hidden="true" viewBox="0 0 '+w+' '+h+'" class="'+cls+'">'+body+'</svg>';
const go=(id,label)=>btn(id,label,false,'class="gameGo"');
const specs={};
function add(id,title,init,view,change){specs[id]={title,init,view,change}}
function mount(root,q,kit){
 const {init,view,change}=specs[q.key];
 let s=init(),past=[],drag=null;
 root.classList.add('wlBoard');
 function draw(focus){
  const [content,note='',actions='']=view(s,kit.cat);
  const controls=(past.length&&!['7-5','7-40','7-23'].includes(q.key)?btn('undo','撤销',false,'class="gameQuiet"'):'')+actions+
    (past.length&&!['7-5','7-40'].includes(q.key)?btn('reset','重来',false,'class="gameQuiet"'):'');
  root.innerHTML=content+status(note)+(controls?'<div class="gameActions">'+controls+'</div>':'');
  if(focus){
   const el=root.querySelector('[data-wl="'+focus+'"]:enabled')||root.querySelector('button:enabled');
   el?.focus({preventScroll:true});
  }
 }
 const remember=st=>{if(past.length>=100)past.shift();past.push(st)};
 function apply(cmd,focus){
  if(cmd==='undo'){if(!past.length)return;s=past.pop()}
  else if(cmd==='reset'){s=init();past=[]}
  else{
   const next=JSON.parse(JSON.stringify(s)),[op,val]=cmd.split(':');
   if(change(next,op,Number(val))===false)return;
   remember(s);s=next;
  }
  draw(focus?cmd:'');
 }
 root.onclick=e=>{
  const b=e.target.closest('button[data-wl]');
  if(!b||b.disabled)return;
  apply(b.dataset.wl,!e.detail);
 };
 // Drawing, dragging the test point and moving the quote window each make
 // one undoable edit. Keep the original touch target connected until release.
 if(['7-5','7-40','7-23','7-30'].includes(q.key)){
  const update=e=>{
   const {rect:r,kind,base}=drag;
   const x=clamp((e.clientX-r.left)/r.width,0,1),y=clamp((e.clientY-r.top)/r.height,0,1);
   s={...base};
   const plane=root.querySelector('[data-wl-plane]');
   if(kind==='window'){
    const n=s.prices.length,start=Math.floor((drag.x-r.left)/r.width*n);
    const held=drag.moved&&start<=base.last&&start>base.last-base.width;
    setWindow(s,held?base.last+Math.round((e.clientX-drag.x)*n/r.width):Math.floor(x*n));
    [...plane.children].forEach((el,i)=>el.classList.toggle('in',i<=s.last&&i>s.last-s.width));
   }
   if(kind==='test'){
    s.x=Math.round(x*100);s.y=Math.round((1-y)*100);
    const dot=plane.querySelector('circle'),cx=s.x*2.4,cy=120-s.y*1.2;
    dot.setAttribute('cx',cx);dot.setAttribute('cy',cy);
    plane.querySelector('[stroke-dasharray]').setAttribute('d','M'+cx+' 120V0M0 '+cy+'H240');
    root.querySelector('.wlBar span').textContent='横坐标 '+fmt(s.x/100);
    root.querySelector('.wlBar strong').textContent='高度 '+fmt(s.y/50,4);
    root.querySelector('.gameStatus').textContent=verdict(s);
   }
   if(kind==='map'){
    drop(s,x,y);
    plane.style.setProperty('--dotX',x*100+'%');plane.style.setProperty('--dotY',y*100+'%');
    plane.classList.add('wlDrop');
   }
  };
  root.onpointerdown=e=>{
   const area=e.target.closest('[data-wl-plane]');
   if(!e.isPrimary||e.button!==0||!area||drag)return;
   const kind=area.dataset.wlPlane;
   drag={id:e.pointerId,kind,base:s,rect:area.getBoundingClientRect(),x:e.clientX};
   root.setPointerCapture(e.pointerId);
   if(kind!=='window')update(e);
  };
  root.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   if(drag.kind==='window'&&!drag.moved&&Math.abs(e.clientX-drag.x)<5)return;
   drag.moved=true;update(e);
  };
  root.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   update(e);remember(drag.base);drag=null;kit.explore();draw();
  };
  root.onlostpointercapture=root.onpointercancel=e=>{
   if(!drag||e.target!==root||drag.id!==e.pointerId)return;
   s=drag.base;drag=null;draw();
  };
  root.addEventListener('touchmove',e=>{if(drag&&(drag.kind!=='window'||drag.moved)&&e.cancelable)e.preventDefault()},{passive:false});
 }
 draw();
}
const pay=[12,9,15,8,6,10];
function setWindow(s,last){
 const prev=s.last;
 s.last=clamp(last,s.fixed?s.width-1:0,s.prices.length-1);
 const price=s.prices,w=s.width;
 s.delta='';
 if(prev>=w-1&&s.last>=w-1&&Math.abs(prev-s.last)===1){
  const a=prev<s.last?prev-w+1:prev,b=prev<s.last?s.last:s.last-w+1;
  s.delta='移出 '+price[a]+'，加入 '+price[b]+'。';
 }
}
function minnow(i){
 const colour=['#94d7ff','#ffb281','#a3ead4','#f8d783'][i%4];
 return svg(36,22,'<g shape-rendering="crispEdges"><path d="M4 8H7V5H12V3H22V6H26V9H28V6H32V4H35V18H31V16H28V13H25V16H21V18H11V16H6V14H3V9H4Z" fill="'+colour+'"/><path d="M9 8H12V11H9Z" fill="#10203c"/><path fill="#fff" opacity=".72" d="M8 13H16V15H22V16H11V15H8ZM15 6H17V11H15Z"/></g>','wlFish');
}
function verdict(s){return (s.y<=s.x?'接受':'拒绝')+'。曲线高度为 '+fmt(s.x/50)+'，包络高度为 2。'}
function drop(s,x,y){
 s.points=s.points.concat([[x,y]]);s.random=false;
}
window.CatGames.parts["workshop-logic"]={range,sum,clamp,fmt,btn,off,named,grid,top,status,svg,go,specs,add,mount,pay,setWindow,minnow,verdict,drop};
})();
