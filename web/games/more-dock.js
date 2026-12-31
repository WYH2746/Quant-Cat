(()=>{
'use strict';
const fmt=(n,d=2)=>String(+n.toFixed(d)).replace('-','−');
const percent=x=>fmt(100*x,1)+'%';
const arr=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const mint='#6fedcc',gold='#ffd071',pink='#ff9792';
function sketch(art,h=96,w=300){
 return '<svg class="dnScene" viewBox="0 0 '+w+' '+h+'" aria-hidden="true">'+art+'</svg>';
}
function line(x,y,x2,y2,c='#4a6387',width=1.5){
 return '<path d="M'+x+' '+y+' L'+x2+' '+y2+'" stroke="'+c+'" fill="none" stroke-width="'+width+'"/>';
}
function dot(x,y,c,r=3){
 return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
}
function curve(points,c=mint,width=2){
 return '<polyline points="'+points.map(p=>p.join(',')).join(' ')+'" stroke="'+c+'" stroke-linejoin="round" fill="none" stroke-width="'+width+'"/>';
}
function caption(x,y,text,c='#e5f4ff'){
 return '<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="15" fill="'+c+'">'+text+'</text>';
}
function bars(list){
 const top=Math.max(1,...list.map(row=>Math.abs(row[1])));
 return list.map(([name,value,color,label])=>'<div class="dnBar"><span>'+name+'</span><i><b style="width:'+100*Math.abs(value)/top+'%;background:'+color+'"></b></i><strong>'+(label??fmt(value))+'</strong></div>').join('');
}
function roll(){
 return Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(Math.random()*2*Math.PI);
}
function lab(root,kit,inputs,buttons,update,gesture){
 const state=Object.fromEntries(inputs.map(([id,,,,value])=>[id,value]));
 root.classList.add('dnBoard');
 root.innerHTML='<div class="dnView"></div>'+inputs.map(([id,label,min,max,value,step=1])=>
  '<label class="dnSlide"><span>'+label+'</span><input type="range" aria-label="'+label+'" data-dn="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"><output></output></label>').join('')+
  '<div class="gameActions">'+buttons.map(([act,text])=>'<button data-dn-act="'+act+'">'+text+'</button>').join('')+'</div>'+
  '<div class="dnNote" role="status">'+kit.cat(0)+'<span></span></div>';
 const sliders=[...root.querySelectorAll('[data-dn]')],actions=[...root.querySelectorAll('[data-dn-act]')];
 function paint(action){
  const [scene,note,active,disabled=[]]=update(state,action);
  root.querySelector('.dnView').innerHTML=scene;
  root.querySelector('.dnNote span').textContent=note;
  for(const b of actions){
   b.disabled=disabled.includes(b.dataset.dnAct);
   if(active)b.setAttribute('aria-pressed',String(active===b.dataset.dnAct));
  }
  for(const s of sliders){
   s.value=state[s.dataset.dn];
   s.nextElementSibling.textContent=fmt(+s.value,4);
  }
 }
 for(const b of actions)b.onclick=()=>paint(b.dataset.dnAct);
 for(const s of sliders)s.oninput=()=>{state[s.dataset.dn]=+s.value;paint(s.dataset.dn)};
 paint('');
 if(!gesture)return;
 const view=root.querySelector('.dnView');
 view.classList.add('dnTouch');
 function move(e){
  const svg=view.querySelector('svg'),box=svg.getBoundingClientRect();
  const x=300*(e.clientX-box.left)/box.width;
  const y=svg.viewBox.baseVal.height*(e.clientY-box.top)/box.height;
  const [id,value]=gesture(x,y,state);
  const input=sliders.find(el=>el.dataset.dn===id);
  input.value=value;
  input.dispatchEvent(new Event('input',{bubbles:true}));
 }
 view.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  view.setPointerCapture(e.pointerId);move(e);
 };
 view.onpointermove=e=>{if(view.hasPointerCapture(e.pointerId))move(e)};
}
// A half-unit spatial lattice. With p/(1-p)=exp(2*mu*dx) its
// boundary-hitting probabilities agree with the drifted diffusion.
// For zero drift, one step contributes dx^2 units to expected time.
window.CatGames.parts["more-dock"]={fmt,percent,arr,mint,gold,pink,sketch,line,dot,curve,caption,bars,roll,lab};
})();
