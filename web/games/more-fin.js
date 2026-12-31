(()=>{
'use strict';
const f=(x,d=2)=>String(+x.toFixed(d)).replace('-','−');
const sign=(x,d=2)=>(+x.toFixed(d)>0?'＋':'')+f(x,d);
const phi=x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);
function norm(x){
 if(Math.abs(x)>=8)return x<0?0:1;
 let term=x,sum=x;
 for(let n=3;n<251;n+=2){term*=x*x/n;sum+=term;if(Math.abs(term)<1e-16*Math.abs(sum))break}
 return Math.min(1,Math.max(0,.5+phi(x)*sum));
}
// Non-dividend paying stock. Theta is per year of calendar time.
function prices(S=100,K=100,T=1,V=.2,r=.03){
 const v=V*Math.sqrt(T),B=K*Math.exp(-r*T),d1=Math.log(S/B)/v+v/2,d2=d1-v;
 const delta=norm(d1),p=norm(d2),gamma=phi(d1)/(S*v),theta=-S*V*V*phi(d1)/(2*v)-r*B*p;
 return {d1,d2,B,delta,p,gamma,theta,c:S*delta-B*p,put:B*norm(-d2)-S*norm(-d1)};
}
const tile=(...pairs)=>'<div class="mfTiles">'+pairs.map(([a,b])=>'<span>'+a+'<b>'+b+'</b></span>').join('')+'</div>';
const msg=s=>'<div class="gameStatus">'+s+'</div>';
const range=(name,start,min,max,step=1,unit='')=>({name,start,min,max,step,unit});
const pick=(name,start,...items)=>({name,start,items});
function bench(root,kit,title,defs,render,adjust){
 const state=defs.map(a=>a.start);
 const btn=(i,value,label,aria='')=>'<button type="button" data-mf="'+i+':'+value+'"'+(aria?' aria-label="'+aria+'"':'')+'>'+label+'</button>';
 const rows=defs.map(({name,start,min,max,step,items},i)=>{
  if(items)return '<div class="mfPick" role="group" aria-label="'+name+'">'+items.map((label,j)=>btn(i,j,label)).join('')+'</div>';
  return '<div class="mfTrack"><label>'+name+'<output></output></label><div>'+btn(i,'down','−','减小'+name)+
   '<input type="range" aria-label="'+name+'" data-mf-range="'+i+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+start+'">'+btn(i,'up','＋','增大'+name)+'</div></div>';
 }).join('');
 root.innerHTML='<div class="mfBox"><div class="mfTitle">'+kit.cat(1)+'<strong>'+title+'</strong></div>'+rows+'<div class="mfResult" role="status"></div></div>';
 const select=key=>root.querySelector(key);
 function draw(){
  adjust?.(state,defs);
  defs.forEach(({items,min,max,step,unit,name},i)=>{
   const val=state[i],button=act=>select('[data-mf="'+i+':'+act+'"]');
   if(items){items.forEach((_,j)=>button(j).setAttribute('aria-pressed',String(val===j)));return}
   const input=select('[data-mf-range="'+i+'"]'),s=f(val,4)+unit;
   input.min=min;input.max=max;input.step=step;input.value=val;
   input.setAttribute('aria-valuetext',s);input.setAttribute('aria-label',name);
   input.closest('.mfTrack').querySelector('label').firstChild.textContent=name;
   input.closest('.mfTrack').querySelector('output').textContent=s;
   button('down').disabled=val<=min;button('up').disabled=val>=max;
   button('down').setAttribute('aria-label','减小'+name);button('up').setAttribute('aria-label','增大'+name);
  });
  select('.mfResult').innerHTML=render(...state);
 }
 root.oninput=e=>{
  const i=e.target.dataset.mfRange;
  if(i!=null){state[i]=+e.target.value;draw()}
 };
 root.onclick=e=>{
  const b=e.target.closest('[data-mf]');if(!b||b.disabled)return;
  const [i,a]=b.dataset.mf.split(':'),{items,min,max,step}=defs[i];
  state[i]=items?+a:Math.max(min,Math.min(max,+(state[i]+(a==='up'?step:-step)).toFixed(6)));
  draw();
 };
 // Redrawing replaces chart nodes. Capture on the board so a drag can
 // cross those replacements, including when the pointer leaves the chart.
 let moving=null;
 function drag(e){
  if(!moving||moving.id!==e.pointerId)return;
  const {i,bounds,kind}=moving,{min,max,step}=defs[i];
  const u=(e.clientX-bounds.left)/bounds.width,v=(e.clientY-bounds.top)/bounds.height;
  let value;
  if(kind==='vector'){
   const x=u*250-126,y=Math.max(0,109-v*132);
   value=Math.hypot(x,y)<3?state[i]:x/Math.hypot(x,y);
  }else if(kind==='square')value=max*Math.max(u,1-v);
  else if(kind==='slope')value=Math.abs((260*u-130)*10/123);
  else value=min+(max-min)*(260*u-7)/246;
  const next=+Math.max(min,Math.min(max,min+step*Math.round((value-min)/step))).toFixed(6);
  if(next!==state[i]){state[i]=next;kit.explore?.();draw()}
 }
 root.onpointerdown=e=>{
  const el=e.target.closest('[data-mf-drag]');
  if(!el||moving||e.button!==0)return;
  e.preventDefault();
  moving={i:+el.dataset.mfDrag,id:e.pointerId,bounds:el.getBoundingClientRect(),kind:el.dataset.mfMode};
  root.setPointerCapture(e.pointerId);drag(e);
 };
 root.onpointermove=drag;
 root.onpointerup=root.onpointercancel=root.onlostpointercapture=e=>{
  if(moving?.id===e.pointerId)moving=null;
 };
 draw();
}
// Axes span the chosen scenario. A gold dot marks the current observation.
function plot(lo,hi,x,fn,unit='',dragId=null,compare=null,slope=null){
 const xs=Array.from({length:101},(_,i)=>lo+(hi-lo)*i/100);
 const sets=[fn,...(compare?[compare]:[])].map(func=>xs.map(v=>func(v)));
 const values=sets.flat().concat(fn(x),0),bottom=Math.min(...values),top=Math.max(...values);
 const X=v=>7+246*(v-lo)/(hi-lo),Y=v=>68-60*(v-bottom)/(top-bottom||1);
 const direct=dragId==null?'':'data-mf-drag="'+dragId+'" data-mf-mode="'+(slope?'slope':'price')+'"';
 const secant=slope?'<path d="M'+X(x-slope)+' '+Y(fn(x-slope))+'L'+X(x+slope)+' '+Y(fn(x+slope))+'" stroke="#ff936d" stroke-width="2"/>'+
  [x-slope,x+slope].map(v=>'<circle cx="'+X(v)+'" cy="'+Y(fn(v))+'" r="4.5" fill="#ff936d"/>').join(''):'';
 return '<svg class="mfChart" viewBox="0 0 260 76" '+direct+' aria-hidden="true"><path d="M7 '+Y(0)+'H253" stroke="#7496b2"/>'+
  sets.map((a,i)=>'<polyline fill="none" stroke="'+(i?'#f5a887':'#83edd5')+'" stroke-width="2" points="'+a.map((v,j)=>f(X(xs[j]))+','+f(Y(v))).join(' ')+'"/>').join('')+
  '<path d="M'+X(x)+' 4V72" stroke="#ffe7a2" stroke-dasharray="3 3"/><circle cx="'+X(x)+'" cy="'+Y(fn(x))+'" r="4" fill="#ffd26f"/>'+secant+'</svg>'+
  '<div class="mfAxis"><span>'+f(lo)+unit+'</span><span>'+f(hi)+unit+'</span></div>';
}
window.CatGames.parts["more-fin"]={f,sign,phi,norm,prices,tile,msg,range,pick,bench,plot};
})();
