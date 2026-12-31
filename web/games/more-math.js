(()=>{
'use strict';
const amber='#ffce72',blue='#72dafa',mint='#76e3c1',pink='#ff9e93';
const dec=(x,p=3)=>String(+x.toFixed(p)).replace('-','−');
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const rect=(x,y,w,h,c,o=1)=>'<rect x="'+x+'" y="'+y+'" width="'+Math.max(0,w)+'" height="'+Math.max(0,h)+'" rx="1" fill="'+c+'" opacity="'+o+'"/>';
const pilot=(kit,i,x,y,w)=>kit.cat(i).replace('<svg class="gameCat"','<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+w+'"');
const dot=(x,y,r,c,o=1)=>'<circle opacity="'+o+'" cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const line=(x,y,u,v,c='#65819d',w=1)=>'<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+c+'" stroke-width="'+w+'"/>';
const label=(x,y,s,c='#edf4ff')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle">'+s+'</text>';
const chart=(art,h=106)=>'<svg class="mmScene" viewBox="0 0 280 '+h+'" aria-hidden="true">'+art+'</svg>';
const trace=(fn,c=amber,n=100)=>'<polyline points="'+seq(n+1,i=>fn(i/n).map(x=>x.toFixed(2)).join(',')).join(' ')+'" stroke="'+c+'" stroke-width="2" stroke-linejoin="round" fill="none"/>';
const result=(art,status,ok=false)=>art+'<div class="mmResult'+(ok?' mmOk':'')+'" aria-live="polite">'+status+'</div>';
function bars(a,b,ta,tb){
 const low=Math.min(0,a,b),scale=156/(Math.max(0,a,b)-low||1),zero=72-low*scale;
 return chart([a,b].map((x,i)=>{
  const y=18+32*i;
  return label(33,y+4,[ta,tb][i])+rect(zero+Math.min(0,x)*scale,y-7,Math.abs(x)*scale,14,i?mint:amber)+label(253,y+4,dec(x,2));
 }).join('')+line(zero,4,zero,64),68);
}
// Controls stay in the DOM during redraws, preserving focus and touch captures.
// A knob is [label, initial, min, max, step, suffix] or [label, index, choices].
function bench(root,kit,knobs,draw,touch){
 const values=knobs.map(k=>k[1]);
 root.classList.add('mmBoard');
 root.innerHTML='<div class="mmWindow"></div>'+knobs.map(([name,start,min,max,step=1,suffix=''],i)=>
  Array.isArray(min)?'<div class="mmTabs" role="group" aria-label="'+name+'">'+min.map((s,j)=>'<button type="button" data-mm="'+i+'" data-pick="'+j+'">'+s+'</button>').join('')+'</div>':
  '<label class="mmKnob"><span>'+name+'<output></output></span><input type="range" aria-label="'+name+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+start+'" data-mm="'+i+'"></label>'
 ).join('');
 const pane=root.querySelector('.mmWindow');
 function paint(){
  pane.innerHTML=draw(...values);
  for(const el of root.querySelectorAll('[data-mm]')){
   const i=+el.dataset.mm,v=values[i];
   if(el.tagName==='BUTTON')el.setAttribute('aria-pressed',String(+el.dataset.pick===v));
   else{
    el.value=v;
    el.previousElementSibling.querySelector('output').textContent=dec(v,5)+(knobs[i][5]||'');
   }
  }
 }
 root.oninput=e=>{const el=e.target;if(el.matches('input[data-mm]')){values[+el.dataset.mm]=+el.value;paint()}};
 root.onclick=e=>{const b=e.target.closest('button[data-mm]');if(b){values[+b.dataset.mm]=+b.dataset.pick;paint()}};
 // Track the active pointer on the board, not the SVG replaced on redraw.
 if(touch){
  root.classList.add('mmDirect');
  let active=null;
  const move=e=>{
   if(e.pointerId!==active)return;
   const svg=pane.querySelector('.mmScene');
   const {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
   const edits=touch(x,y,values);
   for(const [index,raw]of Object.entries(edits)){
    const [,,lo,hi,d=1]=knobs[index];
    if(Array.isArray(lo))values[index]=raw;
    else values[index]=+Math.max(lo,Math.min(hi,lo+Math.round((raw-lo)/d)*d)).toFixed(5);
   }
   paint();
  };
  root.onpointerdown=e=>{
   if(!e.target.closest('.mmScene')||active!==null||e.button!==0)return;
   active=e.pointerId;root.setPointerCapture(active);
   kit.explore();move(e);
  };
  root.onpointermove=move;
  root.onpointerup=root.onpointercancel=root.onlostpointercapture=e=>{
   if(active===e.pointerId)active=null;
  };
 }
 paint();
}
// Change base and exponent separately. Their finite increments are not additive.
function pairMatrix(a,title,b,titleB,target=[],join='→'){
 const block=(m,x,word,t)=>label(x+49,15,word)+rect(x,23,98,65,'#203f62')+m.map((v,i)=>label(x+25+i%2*48,45+Math.floor(i/2)*30,dec(v,2),!t.length?amber:v===t[i]?mint:pink)).join('');
 return chart(block(a,15,title,[])+label(140,61,join)+block(b,167,titleB,target),96);
}
function ellipse(rx,ry,angle,c){
 return '<ellipse cx="140" cy="67" rx="'+rx+'" ry="'+ry+'" transform="rotate('+(-angle)+' 140 67)" fill="'+c+'" fill-opacity=".13" stroke="'+c+'" stroke-width="2"/>';
}
window.CatGames.parts["more-math"]={amber,blue,mint,pink,dec,seq,rect,pilot,dot,line,label,chart,trace,result,bars,bench,pairMatrix,ellipse};
})();
