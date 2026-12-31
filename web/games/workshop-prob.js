(()=>{
'use strict';
const seq=n=>Array.from({length:n},(_,i)=>i);
const sum=a=>a.reduce((x,y)=>x+y,0);
const draw=n=>Math.floor(Math.random()*n);
const shuffled=a=>{
 const b=a.slice();
 for(let i=b.length-1;i>0;--i){const j=draw(i+1);[b[i],b[j]]=[b[j],b[i]]}
 return b;
};
const value=x=>String(x).replace('-','−');
const btn=(key,label,css='',attr='')=>`<button type="button" data-wp="${key}" class="${css}" ${attr}>${label}</button>`;
const selected=b=>'aria-pressed="'+Boolean(b)+'"';
const label=text=>'aria-label="'+text+'"';
const grid=(n,content,css='')=>`<div class="wpGrid ${css}" style="--wp-cols:${n}">${content}</div>`;
const head=(name,score='')=>`<div class="wpHead"><b>${name}</b><strong>${score}</strong></div>`;
const status=text=>text?'<div class="gameStatus" role="status">'+text+'</div>':'';
const reg=(ids,name,init,view,change)=>{
 for(const id of ids)window.CatGames.register(id,name,(root,q,kit)=>{
  root.classList.add('wpBoard');
  let s=init(id),past=[],drag=null,suppress=false;
  function render(focus){
   const {body,note,tools='',undo=true}=view(s,id,kit);
   const back=past.length&&undo?btn('undo','撤销','gameQuiet'):'';
   root.innerHTML=body+status(note)+(back||tools?'<div class="gameActions">'+back+tools+'</div>':'');
   if(focus){
    const next=root.querySelector('[data-wp="'+focus+'"]:enabled')||root.querySelector('button:enabled');
    next?.focus({preventScroll:true});
   }
  }
  function move(key,focus){
   if(key==='undo'){
    if(!past.length)return;
    s=past.pop();
   }else{
    const [op,i,j]=key.split(':');
    const next=JSON.parse(JSON.stringify(s));
    if(change(next,op,Number(i),Number(j),id)===false)return;
    if(past.length===96)past.shift();
    past.push(s);s=next;
   }
   render(focus?key:'');
  }
  root.addEventListener('click',e=>{
   const b=e.target.closest('button[data-wp]');
   if(!b||b.disabled||suppress&&e.detail)return;
   move(b.dataset.wp,!e.detail);
  });
  if(id==='5-26'){
   root.addEventListener('input',e=>{
    if(!e.target.matches('[data-wp-tide]'))return;
    s.tide[+e.target.dataset.wpTide]=Number(e.target.value);
    s.folded=false;
    // Preserve the range and its native pointer capture during an edit.
    root.querySelector('.wpWater').innerHTML=water(s);
    root.querySelector('.wpRead').innerHTML=tideStatus(s);
    root.querySelector('.wpFold').disabled=!reflection(s.tide);
   });
  }
  if(['4-25','4-61','4-70'].includes(id)){
   // Drag or use two taps. The ghost doesn't hide the drop target from hit testing.
   root.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    suppress=false;
    const source=e.target.closest('[data-wp-drag]');
    if(!source)return;
    drag={source,x:e.clientX,y:e.clientY,id:e.pointerId};
    source.setPointerCapture(e.pointerId);
   });
   root.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(!drag.ghost){
     if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
     const ghost=document.createElement('div');
     ghost.className='wpGhost';ghost.innerHTML=drag.source.innerHTML;
     root.append(ghost);drag.ghost=ghost;suppress=true;
    }
    const r=root.getBoundingClientRect();
    drag.ghost.style.left=Math.max(20,Math.min(r.width-20,e.clientX-r.left))+'px';
    drag.ghost.style.top=(e.clientY-r.top)+'px';
    drag.target?.classList.remove('wpAim');
    const dst=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-wp-drop]');
    drag.target=dst&&root.contains(dst)?dst:null;
    drag.target?.classList.add('wpAim');
   });
   const stop=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const {ghost,target,source}=drag;drag=null;
    ghost?.remove();target?.classList.remove('wpAim');
    if(ghost&&target&&target!==source&&e.type==='pointerup'){
     kit.explore();move('drop:'+source.dataset.wpDrag+':'+target.dataset.wpDrop);
    }
   };
   for(const event of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(event,stop);
   root.addEventListener('touchmove',e=>{if(drag?.ghost&&e.cancelable)e.preventDefault()},{passive:false});
  }
  render();
 });
};
const fishIcon=(i=0)=>`<svg aria-hidden="true" viewBox="0 0 32 22" class="wpFish" fill="${['#ffc363','#85ddfa','#fb9b8c','#90ebc5','#edb0ef','#fff3ae'][i]}" shape-rendering="crispEdges">
 <path d="M2 4h4v2h3v2h2V6h3V4h5V2h5v2h4v3h2v8h-2v2h-5v2h-5v-2h-4v-2h-3v-2H9v2H6v2H2z"/>
 <path fill="#254062" d="M23 7h3v4h-3zM15 9h2v5h-2zM12 8h2v4h-2z"/><path fill="#fff" d="M18 5h5v2h-5zM5 7h2v3H5z"/></svg>`;
function reflection(a){
 const i=a.findIndex(v=>v>=2);
 if(i===-1||i===a.length-1&&a[i]===2)return null;
 const t=i-1+(2-a[i-1])/(a[i]-a[i-1]);
 return [[t,2],...a.slice(i).map((v,j)=>[i+j,4-v])];
}
const xx=i=>23+52*i,yy=v=>12+18*(5-v);
function water(s){
 const flip=s.folded&&reflection(s.tide);
 const points=a=>a.map(([x,y])=>xx(x)+','+yy(y)).join(' ');
 const end=s.tide.at(-1);
 return `<svg viewBox="0 0 260 140" aria-hidden="true">
 <path stroke="#506b88" d="M20 ${yy(0)}H254"/><path stroke="#ffc75c" stroke-dasharray="5 3" d="M20 ${yy(2)}H254"/>
 <g font-size="13" fill="#c6eaf5"><text x="4" y="${yy(0)+4}">0</text><text x="4" y="${yy(2)+4}" fill="#ffc75c">2</text>
 ${seq(5).map(i=>'<text text-anchor="middle" x="'+xx(i)+'" y="137">'+i+'</text>').join('')}</g>
 <polyline points="${points(s.tide.map((v,i)=>[i,v]))}" stroke="#6ee7db" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
 ${s.tide.map((v,i)=>'<circle cx="'+xx(i)+'" cy="'+yy(v)+'" r="'+(i?5:3)+'" stroke="#d2fff2" fill="#178d97"/>').join('')}
 ${flip?'<polyline points="'+points(flip)+'" stroke="#ffb954" stroke-width="3" fill="none"/><circle cx="'+xx(4)+'" cy="'+yy(4-end)+'" r="5" fill="#ffd46a"/>':''}</svg>`;
}
function tideStatus(s){
 const end=s.tide.at(-1);
 if(!reflection(s.tide))return end===2?'最后才碰到 2，没有后段可翻。':'这条轨迹没碰到 2。';
 return s.folded?'原终点 '+value(end)+'，翻折后 '+value(4-end)+'。'+(end===2?'两个终点重合。':'两条轨迹都碰过 2。'):'这条轨迹碰过 2，终点是 '+value(end)+'。';
}
window.CatGames.parts["workshop-prob"]={seq,sum,draw,shuffled,value,btn,selected,label,grid,head,status,reg,fishIcon,reflection,xx,yy,water,tideStatus};
})();
