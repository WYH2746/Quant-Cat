(()=>{
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const round=(x,n=3)=>Number(x.toFixed(n));
const num=(x,n)=>String(round(x,n)).replace('-','−');
const range=n=>Array.from({length:n},(_,i)=>i);
const plus=x=>x<0?' − '+num(-x):' ＋ '+num(x);
const mint='#83f1de',gold='#ffd375',ice='#a5d7fd',pink='#ff9b99',grid='#305071',ink='#112941';
const pair=(x,y)=>'('+num(x)+', '+num(y)+')';
const tip=t=>'<b>'+t+'</b>';
const win=t=>'<strong>'+t+'</strong>';
const line=(x,y,a,b,c=grid,w=1,dash='')=>`<path d="M${x} ${y} L${a} ${b}" stroke="${c}" fill="none" stroke-width="${w}" stroke-dasharray="${dash}"/>`;
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const dot=(x,y,c=gold,r=5,stroke=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="1.5"/>`;
const label=(x,y,t,c=ice,a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}" fill="${c}" font-size="15" font-weight="bold">${t}</text>`;
const path=(pts,c,w=2,fill='none',close=false)=>`<path d="M${pts.map(pt=>pt.join(' ')).join('L')}${close?'Z':''}" stroke="${c}" stroke-width="${w}" fill="${fill}" stroke-linejoin="round"/>`;
const cat=(kit,x,y,size=31)=>kit.cat(0).replace('<svg class="gameCat"','<svg x="'+(x-size/2)+'" y="'+(y-size)+'" width="'+size+'" height="'+size+'"');
const button=(action,text,opts={})=>`<button type="button" data-wm="${action}"${opts.off?' disabled':''}${opts.on==null?'':' aria-pressed="'+!!opts.on+'"'}${opts.name?' aria-label="'+opts.name+'"':''} class="${opts.main?'gameGo':opts.quiet?'gameQuiet':''}">${text}</button>`;
const reset=()=>button('reset','重来',{quiet:true});
const undo=able=>button('undo','撤销',{off:!able,quiet:true});
const adjust=(key,name,value,lo,hi,display=num(value))=>`<div class="wmDial">${button(key+'-','−',{off:value<=lo,name:'减小'+name})}<span>${name} ${tip(display)}</span>${button(key+'+','＋',{off:value>=hi,name:'增大'+name})}</div>`;
const controls=(...cells)=>'<div class="wmControls">'+cells.join('')+'</div>';
const picture=(body,h)=>`<svg viewBox="0 0 300 ${h}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const registry=[];
function add(ids,name,start,render,change,tap,arrow){
 for(const n of ids)registry.push({n,name,start,render,change,tap,arrow});
}
function play(root,q,kit,game){
 const {n,name,start,render,change,tap,arrow}=game;
 let s=start(n);
 root.classList.add('wmLab');
 root.innerHTML='<div class="wmScene"></div><div class="gameStatus" role="status"></div><div class="wmDeck"></div>';
 const scene=root.firstElementChild,status=scene.nextElementSibling,deck=root.lastElementChild;
 const draw=()=>{
  const v=render(s,n,kit);
  if(v.svg!=null)scene.innerHTML=picture(v.svg,v.h);else scene.innerHTML=v.body;
  status.innerHTML=v.note||'';status.hidden=!v.note;
  // Retain the same DOM node on touch and keyboard repeats where possible.
  if(deck._buttons!==v.buttons){
   const held=deck.contains(document.activeElement)?document.activeElement.dataset.wm:'';
   deck.innerHTML=v.buttons;deck._buttons=v.buttons;
   if(held)(deck.querySelector('[data-wm="'+held+'"]:enabled')||deck.querySelector('button:enabled'))?.focus({preventScroll:true});
  }
  if(tap)scene.setAttribute('aria-label',v.aria||name);
 };
 root.onclick=e=>{
  const b=e.target.closest('[data-wm]');if(!b||b.disabled)return;
  const key=b.dataset.wm;
  if(key==='reset')s=start(n);else change(s,key,n);
  draw();
 };
 if(tap){
  scene.classList.add('wmDrag');
  scene.tabIndex=0;scene.setAttribute('role','group');
  let held=null;
  // Do not let the browser treat a release as a fling and swallow the next tap.
  scene.addEventListener('touchmove',e=>{if(held!=null&&e.cancelable)e.preventDefault()},{passive:false});
  const point=e=>{
   const box=scene.getBoundingClientRect();
   if(!box.width)return;
   tap(s,(e.clientX-box.left)*300/box.width,(e.clientY-box.top)*300/box.width,n);
   kit.explore();draw();
  };
  scene.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   held=e.pointerId;scene.setPointerCapture(held);point(e);
  };
  scene.onpointermove=e=>{if(held===e.pointerId)point(e)};
  scene.onpointerup=scene.onpointercancel=scene.onlostpointercapture=e=>{if(held===e.pointerId)held=null};
  scene.onkeydown=e=>{
   const offset={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
   if(!offset)return;
   e.preventDefault();e.stopPropagation();arrow(s,...offset,n);kit.explore();draw();
  };
 }
 draw();
}

// Both solids have square cross sections. Quarter-turn the cutting plane
// in the second exercise to show the overlap of the two perpendicular pipes.
const cool=t=>24*Math.exp(-t/4);
const cx=t=>36+15*t,cy=t=>131-4.4*cool(t);
function velocity(s,x,y){s.x=clamp(Math.round(x),-3,3);s.y=clamp(Math.round(y),-2,2)}
window.CatGames.parts["workshop-math"]={clamp,round,num,range,plus,mint,gold,ice,pink,grid,ink,pair,tip,win,line,rect,dot,label,path,cat,button,reset,undo,adjust,controls,picture,registry,add,play,cool,cx,cy,velocity};
})();
