(()=>{
'use strict';
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const near=(x,y=0)=>Math.abs(x-y)<1e-9;
const round=(x,n=6)=>Number(x.toFixed(n));
const fmt=(x,n=3)=>String(round(x,n)).replace('-','−');
const pair=([x,y])=>'('+fmt(x)+', '+fmt(y)+')';
function fraction(a,b){
 let x=Math.abs(a),y=b;
 while(y){const t=x%y;x=y;y=t}
 return fmt(a/x)+(b===x?'':'/'+b/x);
}
const curves={
 '3-15':{start:3,f:x=>x*x-7,df:x=>2*x},
 '3-41':{start:4,f:x=>x*x-17,df:x=>2*x},
 '3-42':{start:2,f:x=>x*x-5,df:x=>2*x},
 '3-65':{start:0,f:x=>x**3-2*x+2,df:x=>3*x*x-2}
};
function anchor(x,y){
 const z=(35-2*x-3*y)/6;
 return {x,y,z,length:Math.hypot(x,y,z)};
}
const call=(s,k)=>Math.max(s-k,0),put=(s,k)=>Math.max(k-s,0);
const gold='#ffd37a',blue='#91cafa',mint='#75e5c7',red='#ff9d92',ink='#162646';
const button=(id,name,style='',off=false,attr='')=>'<button type="button" data-mp-act="'+id+'" class="'+style+'" '+(off?'disabled':'')+' '+attr+'>'+name+'</button>';
const reset=()=>button('reset','重来','gameQuiet');
const group=(...items)=>'<div class="gameActions">'+items.join('')+'</div>';
const stat=(s,t='')=>'<div class="mpInfo">'+s+(t?'<br>'+t:'')+'</div>';
const tag=(s,c=gold)=>'<b style="color:'+c+'">'+s+'</b>';
const edit=(id,name,value,lo,hi,x,neg='−',pos='＋')=>'<div class="mpEdit"><span>'+name+'</span>'+
 button(id+'-',neg,'',x<=lo,'aria-label="'+name+' '+neg+'"')+'<strong>'+value+'</strong>'+
 button(id+'+',pos,'',x>=hi,'aria-label="'+name+' '+pos+'"')+'</div>';
function drawing(x0,x1,y0,y1,h=145){
 const X=x=>round(14+272*(x-x0)/(x1-x0),2),Y=y=>round(h-13-(h-26)*(y-y0)/(y1-y0),2);
 let bits='';
 const line=(a,b,c,d,t=blue,w=2,dash='')=>{bits+='<path d="M'+X(a)+' '+Y(b)+'L'+X(c)+' '+Y(d)+'" stroke="'+t+'" stroke-width="'+w+'" stroke-linecap="round" stroke-dasharray="'+dash+'"/>'};
 const dot=(x,y,t=gold,r=5)=>{bits+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="'+r+'" fill="'+t+'" stroke="'+ink+'" stroke-width="1.5"/>'};
 const text=(x,y,s,c=blue,align='middle',dy=0)=>{bits+='<text x="'+X(x)+'" y="'+(Y(y)+dy)+'" text-anchor="'+align+'" fill="'+c+'" font-size="14">'+s+'</text>'};
 const arrow=(x,y,c)=>{
  line(0,0,x,y,c,3);const a=Math.atan2(Y(y)-Y(0),X(x)-X(0));
  bits+='<path transform="translate('+X(x)+' '+Y(y)+') rotate('+(a*180/Math.PI)+')" fill="'+c+'" d="M3 0L-8 -5V5Z"/>';
 };
 const axes=()=>{if(y0<=0&&y1>=0)line(x0,0,x1,0,'#4c7396',1.4);if(x0<=0&&x1>=0)line(0,y0,0,y1,'#4c7396',1.4)};
 const svg=()=>'<svg viewBox="0 0 300 '+h+'" aria-hidden="true">'+bits+'</svg>';
 return {line,dot,text,arrow,axes,svg};
}
function register(keys,title,make){
 for(const key of keys.split(' '))window.CatGames.register(key,title,(root,q,kit)=>{
  root.classList.add('mpGame');
  root.innerHTML='<div class="mpBoard"></div><div class="mpRead" role="status"></div><div class="mpKeys"></div>';
  const board=root.children[0],read=root.children[1],keys=root.children[2];
  let state=make(key,kit),stamp;
  const draw=()=>{
   const {image='',info='',controls=''}=state.view();
   if(board.innerHTML!==image)board.innerHTML=image;
   if(read.innerHTML!==info)read.innerHTML=info;
   if(stamp!==controls){
    const focused=keys.contains(document.activeElement)?document.activeElement.dataset.mpAct:null;
    keys.innerHTML=controls;stamp=controls;
    if(focused)keys.querySelector('[data-mp-act="'+focused+'"]')?.focus({preventScroll:true});
   }
   board.classList.toggle('mpGrab',!!state.drag);
  };
  keys.onclick=e=>{
   const b=e.target.closest('[data-mp-act]');if(!b||b.disabled)return;
   if(b.dataset.mpAct==='reset')state=make(key,kit);else state.play(b.dataset.mpAct);
   draw();
  };
  let pointer=null;
  const move=e=>{
   if(!state.drag||e.pointerId!==pointer)return;
   const r=board.getBoundingClientRect();
   state.drag(clamp((e.clientX-r.left)/r.width,0,1),clamp((e.clientY-r.top)/r.height,0,1));draw();
  };
  board.onpointerdown=e=>{
   if(!state.drag||e.button!==0||pointer!==null)return;
   pointer=e.pointerId;board.setPointerCapture(pointer);kit.explore();move(e);
  };
  board.onpointermove=move;
  board.onpointercancel=board.onlostpointercapture=board.onpointerup=e=>{if(pointer===e.pointerId)pointer=null};
  draw();
 });
}
const at=(v,l,h,edge=14,total=300)=>l+(h-l)*clamp((v*total-edge)/(total-edge*2),0,1);
const delta=id=>id.endsWith('+')?1:-1;
function payoffGraph(knots,curves,s,base){
 const end=knots.at(-1),vals=[0,...curves.flatMap(r=>knots.map(r[0]))];
 let top=Math.max(...vals),bottom=Math.min(...vals);
 if(top===bottom){bottom=-1;top=1}
 const pad=.18*(top-bottom),g=drawing(0,end,bottom-pad,top+pad,126);
 g.axes();
 for(const k of knots.slice(1,-1)){
  g.line(k,bottom,k,top,'#426285',1,'4 5');g.text(k,bottom,k,blue,'middle',17);
 }
 for(const [pay,color,dash=''] of curves)knots.slice(1).forEach((x,i)=>g.line(knots[i],pay(knots[i]),x,pay(x),color,2.5,dash));
 g.line(s,bottom,s,top,'#e5f6ff88',1.5);
 for(const [pay,color] of curves)g.dot(s,pay(s),color);
 if(base)g.text(1,top,base,mint,'start',-3);
 return g.svg();
}
window.CatGames.parts["math-play"]={clamp,near,round,fmt,pair,fraction,curves,anchor,call,put,gold,blue,mint,red,ink,button,reset,group,stat,tag,edit,drawing,register,at,delta,payoffGraph};
})();
