(()=>{
'use strict';
const list=n=>Array.from({length:n},(_,i)=>i);
const total=a=>a.reduce((s,v)=>s+v,0);
const roll=n=>Math.floor(Math.random()*n);
const round=(n,d=2)=>Number(n.toFixed(d));
const pct=x=>x>0&&x<.0001?'<0.01%':x<1&&x>.9999?'>99.99%':(Math.round(x*10000+1e-8)/100)+'%';
const action=(k,label,on,extra='')=>'<button type="button" data-mp="'+k+'" '+(on===undefined?'':'aria-pressed="'+on+'" ')+extra+'>'+label+'</button>';
const go=(k,label)=>action(k,label,undefined,'class="gameGo"');
const row=(...parts)=>'<div class="mpRow">'+parts.join('')+'</div>';
const say=s=>'<div class="gameStatus" role="status">'+s+'</div>';
const grid=(n,items)=>'<div class="mpGrid" style="--cols:'+n+'">'+items.join('')+'</div>';
const off=v=>v?'disabled':'';
const undo=a=>action('undo','撤销',undefined,off(!a.length));
const meter=(p,color='#6be3d5')=>'<div class="mpMeter"><i style="width:'+Math.max(0,Math.min(100,p*100))+'%;background:'+color+'"></i></div>';
const ink=(s,c='#ffdc87')=>'<strong style="color:'+c+'">'+s+'</strong>';
const fish=c=>'<svg viewBox="0 0 24 16" width="29" aria-hidden="true"><path fill="'+c+'" d="M1 3L7 7Q14 -3 23 8Q14 19 7 9L1 13Z"/><circle cx="17" cy="7" r="1.5" fill="#162943"/></svg>';
const slide=(k,name,x,min,max,step=1)=>'<label><span>'+name+'</span><input type="range" data-mp-range="'+k+'" aria-label="'+name+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+x+'"><output>'+x+'</output></label>';
function dock(root,view,act,controls=()=>''){
 root.classList.add('mpDock');
 root.innerHTML='<div class="mpKnobs"></div><div class="mpLive"></div>';
 const [knobs,live]=root.children;
 function draw(preserve){
  if(!preserve)knobs.innerHTML=controls();
  live.innerHTML=view();
 }
 root.oninput=e=>{
  const el=e.target;
  if(!el.matches('[data-mp-range]'))return;
  el.nextElementSibling.textContent=el.value;
  act(el.dataset.mpRange,+el.value);
  draw(true);
 };
 root.onclick=e=>{
  const panel=e.target.closest('[data-mp-field]');
  if(panel){
   const r=panel.getBoundingClientRect();
   const pos=x=>Math.min(1,Math.max(0,round(x)));
   act('pick',[pos((e.clientX-r.left)/r.width),pos(1-(e.clientY-r.top)/r.height)]);draw(false);
   return;
  }
  const b=e.target.closest('button[data-mp]');
  if(!b||b.disabled)return;
  const key=b.dataset.mp;
  act(key);draw(false);
  if(!e.detail)root.querySelector('[data-mp="'+key+'"]')?.focus({preventScroll:true});
 };
 draw(false);
}
window.CatGames.parts["more-prob"]={list,total,roll,round,pct,action,go,row,say,grid,off,undo,meter,ink,fish,slide,dock};
})();
