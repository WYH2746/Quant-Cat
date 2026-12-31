// Optional, local experiments for questions in chapter 3.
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
function section(r,x){return Math.max(0,4*(r*r-x*x))}
function layers(r,count){
 const dx=2*r/count;
 return range(count).reduce((a,i)=>a+dx*section(r,-r+(i+.5)*dx),0);
}
function sliceAt(s,pos){s.u=clamp(Math.round(pos),-20,20);s.count=0}
add([7,36],'拖动切面，查看截面边长',()=>({u:-16,count:0}), (s,n)=>{
 const pipe=n===36,r=pipe?3:2,t=r*s.u/20,d=Math.sqrt(section(r,t)),v=d/(2*r);
 let svg='';
 if(s.count){
  const dx=2*r/s.count,w=256/s.count;
  for(let j=0;j<s.count;j++){
   const x=-r+(j+.5)*dx,a=section(r,x),h=100*a/(4*r*r);
   svg+=rect(22+w*j,137-h,w-.65,h,j===s.selected?gold:'#48aead');
  }
  svg+=path(range(101).map(j=>[22+256*j/100,137-100*section(r,(j-50)*r/50)/(4*r*r)]),ice,1.5)+
   label(22,155,'−'+r)+label(278,155,r)+label(150,155,pipe?'高度 z':'位置 x')+label(150,21,s.count+' 片的截面积',mint);
  const volume=section(r,-r+(s.selected+.5)*dx)*dx;
  return {svg,h:161,note:'第 '+(s.selected+1)+' 片约 '+tip(num(volume,3))+' 立方米<br>每片取中点，合计约 '+tip(num(layers(r,s.count),2))+' 立方米',
   buttons:controls(button('single','看切面'),button('less','片数减半',{off:s.count===2}),button('more','片数翻倍',{off:s.count===64}))};
 }
 if(!pipe){
  // Oblique projection of four longitudinal edges and the active face.
  const corners=(z,f=Math.sqrt(Math.max(0,1-z*z)))=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>[150+112*z+a*22*f,79+b*47*f+a*13*f]);
  const samples=range(65).map(i=>corners((i-32)/32));
  for(let i=0;i<4;i++)svg+=path(samples.map(pts=>pts[i]),'#5baac6',1.3);
  for(let k=-7;k<=7;k++)svg+=path(corners(k/8),'#68d3f275',1,'#55cbff09',true);
  svg+=path(corners(t/r),gold,2,'#ffca5266',true)+line(38,79,262,79,ice,1,'3 4')+dot(150+112*t/r,79);
 }else{
  // Side view and matching plan view at the selected elevation.
  const half=52*v,y=74-52*t/r;
  svg+=dot(76,74,'#22638a',52,ice)+line(24,74,128,74,ice,1,'3 4')+
   line(76-half,y,76+half,y,gold,4)+dot(76,y)+
   rect(159,74-half,132,half*2,'#5ab9ff65')+rect(225-half,8,half*2,132,'#59ffe464')+
   rect(225-half,74-half,2*half,2*half,'#ffd375ac')+
   label(76,156,'侧面')+label(225,156,'俯视交叠',gold);
 }
 const height=pipe?200:180,x=150+112*t/r;
 svg+=line(38,height-25,262,height-25,ice,2)+dot(x,height-25,gold,7)+label(14,height-20,'−'+r)+label(282,height-20,r);
 const note=(pipe?'z':'x')+' ＝ '+tip(num(t))+' 米，面积 '+tip(num(d*d,3))+' 平方米'+
  '<br>正方形边长 '+num(d)+' 米';
 return {svg,h:height,note,buttons:controls(button('centre','切正中'),button('stack','叠 4 片',{main:true}))};
},(s,key)=>{
 if(key==='centre')sliceAt(s,0);
 else if(key==='single')s.count=0;
 else{
  const p=s.count?(s.selected+.5)/s.count:(s.u+20)/40;
  s.count=key==='stack'?4:key==='more'?Math.min(s.count*2,64):Math.max(2,s.count/2);
  s.selected=clamp(Math.floor(p*s.count),0,s.count-1);
 }
},(s,x,y,n)=>{
 if(s.count)s.selected=clamp(Math.floor((x-22)/256*s.count),0,s.count-1);
 else sliceAt(s,n===36&&y<150?(74-y)/52*20:(x-150)/112*20);
},(s,dx,dy)=>{
 if(s.count)s.selected=clamp(s.selected+dx+dy,0,s.count-1);
 else sliceAt(s,s.u+dx+dy);
});

// The speed decreases, so rectangle areas using the two ends bracket
// distance. Round the outside bounds away from the actual curve.
function snow(times){
 const speed=t=>12/(2+t);
 let lower=0,upper=0;
 for(let i=1;i<times.length;i++){
  const dt=times[i]-times[i-1];
  lower+=speed(times[i])*dt;upper+=speed(times[i-1])*dt;
 }
 return [Math.floor(lower*1000)/1000,Math.ceil(upper*1000)/1000];
}
add([8],'分段估计扫雪车的路程',()=>({cuts:[0,2],past:[]}), (s,n,kit)=>{
 const [lo,hi]=snow(s.cuts),scale=t=>25+126*t,Y=t=>126-14*12/(2+t);
 let svg='',areas='';
 for(let i=1;i<s.cuts.length;i++){
  const a=s.cuts[i-1],b=s.cuts[i],x=scale(a),w=scale(b)-x;
  svg+=rect(x,Y(a),w,126-Y(a),'#e8aa506b')+rect(x,Y(b),w,126-Y(b),'#38d9c56b')+line(x,Y(a),x,126,grid);
  if(w>=44&&s.cuts.length>2)areas+=`<button type="button" class="wmSplit" data-wm="split${i}" style="left:${x/3}%;width:${w/3}%" aria-label="平分第 ${i} 段">＋</button>`;
 }
 svg+=path(range(61).map(i=>[scale(i/30),Y(i/30)]),gold)+cat(kit,40,43,29)+
  label(12,47,'6')+label(287,88,'3')+label(25,144,'0')+label(151,144,'1')+label(260,144,'2 小时')+label(276,19,'千米/小时',ice,'end');
 return {body:picture(svg,150)+areas,note:win(num(lo))+' ＜ 路程 ＜ '+tip(num(hi))+' 千米',
  buttons:controls(undo(s.past.length),button('all',s.cuts.length===2?'平分时段':'每段平分',{off:s.cuts.length>32,main:true}),reset())};
},(s,key)=>{
 if(key==='undo'){if(s.past.length)s.cuts=s.past.pop();return}
 const cut=+key.slice(5),old=s.cuts,all=key==='all';
 s.past.push(old);
 s.cuts=old.flatMap((x,i)=>i&&(all||cut===i)?[(old[i-1]+x)/2,x]:[x]);
});

const cool=t=>24*Math.exp(-t/4);
const cx=t=>36+15*t,cy=t=>131-4.4*cool(t);
add([17],'拖动时钟，查看温差变化',()=>({t:0}), (s,n,kit)=>{
 const t=s.t,y=cool(t),pts=range(65).map(i=>[cx(i*t/64),cy(i*t/64)]);
 const svg=line(36,25,36,131,ice)+line(36,131,cx(16),131,ice)+label(15,30,'24')+
  line(36,104.6,cx(16),104.6,gold,1.4,'4 4')+label(15,110,'6',gold)+
  range(5).map(i=>line(cx(4*i),131,cx(4*i),135,ice)+label(cx(4*i),151,4*i)).join('')+
  path(pts,mint,2.4)+dot(cx(t),cy(t))+cat(kit,cx(t),cy(t)-3,22)+label(273,21,'温差 / 度',ice,'end');
 return {svg,h:158,note:'过去 '+tip(num(t,2))+' 分钟，温差 '+(Math.abs(y-6)<1e-7?win('6 度'):tip(num(y,2)+' 度')),
  buttons:controls(button('minute','过 1 分钟',{off:t>=16}),button('half','温差减半',{off:t+4*Math.LN2>16,main:true}),reset())};
},(s,k)=>s.t=clamp(s.t+(k==='half'?4*Math.LN2:1),0,16),
 (s,x)=>s.t=clamp(round((x-36)/15,1),0,16),(s,x,y)=>s.t=clamp(round(s.t+(x+y)*.1,1),0,16));

// Draw the velocity vector at the stated point. The grid measures velocity,
// not the position one second later.
const vx=x=>150+37*x,vy=y=>88-32*y;
function velocity(s,x,y){s.x=clamp(Math.round(x),-3,3);s.y=clamp(Math.round(y),-2,2)}
add([10],'拖动速度箭头',()=>({x:0,y:0}),(s,n,kit)=>{
 const a=vx(s.x),b=vy(s.y);
 let svg=range(7).map(i=>line(vx(i-3),24,vx(i-3),152)+label(vx(i-3),171,num(i-3))).join('')+
  range(5).map(i=>line(39,vy(i-2),261,vy(i-2))+label(18,vy(i-2)+5,num(i-2))).join('')+
  line(39,88,261,88,ice)+line(150,24,150,152,ice)+label(279,93,'x')+label(150,16,'y');
 svg+=line(150,88,a,88,mint,3)+line(a,88,a,b,pink,3)+line(150,88,a,b,gold,2)+dot(a,b,gold,8)+cat(kit,150,84,21);
 const note=s.x||s.y?'横速 '+num(s.x)+'，纵速 '+num(s.y)+'<br>每秒变化 '+num(4*s.x)+plus(6*s.y)+' ＝ '+tip(num(4*s.x+6*s.y)):'横速 0，纵速 0';
 return {svg,h:178,note,buttons:controls(button('x','只动 x'),button('y','只动 y'),button('both','同时动'))};
},(s,k)=>velocity(s,k==='y'?0:3,k==='x'?0:-1),
 (s,x,y)=>velocity(s,(x-150)/37,(88-y)/32),(s,x,y)=>velocity(s,s.x+x,s.y+y));

function axes(s,x,y){s.axes[s.axis]=[clamp(Math.round(x),0,5),clamp(Math.round(y),0,5)]}
function area(s){const [[x,y],[a,b]]=s.axes;return x*b-y*a}
add([25],'在格点上放好两个方向',()=>({axes:[[1,0],[0,1]],axis:0}),(s)=>{
 const [u,v]=s.axes,det=area(s),orange=u[0]===2&&u[1]===4,green=v[0]===3&&v[1]===1;
 const span=Math.max(5,u[0]+v[0],u[1]+v[1]),scale=170/span;
 const X=i=>65+i*scale,Y=j=>192-j*scale;
 let svg=range(span+1).map(i=>line(X(i),22,X(i),192)+line(65,Y(i),235,Y(i))+
  (i>5?'':label(X(i),210,i)+label(49,Y(i)+4,i))).join('');
 svg+=path([[65,192],[X(u[0]),Y(u[1])],[X(u[0]+v[0]),Y(u[1]+v[1])],[X(v[0]),Y(v[1])]],ice,1,'#50c4ef31',true);
 for(const i of [1-s.axis,s.axis]){
  const [x,y]=s.axes[i],c=i?mint:gold;
  svg+=line(65,192,X(x),Y(y),c,3)+dot(X(x),Y(y),c,s.axis===i?9:6);
 }
 const note=orange&&green?win('方向翻转，面积放大 '+Math.abs(det)+' 倍。'):
  (s.axis?green:orange)?win(s.axis?'绿点就位，换橙点。':'橙点就位，换绿点。'):
   '在图上放好 '+tip(s.axis?'(0, 1)':'(1, 0)')+' 变换后的点';
 return {svg,h:216,note,buttons:controls(button('u','橙 '+pair(...u),{on:!s.axis}),button('v','绿 '+pair(...v),{on:!!s.axis}))};
},(s,k)=>s.axis=k==='v'?1:0,
 (s,x,y)=>{
  const [u,v]=s.axes,span=Math.max(5,u[0]+v[0],u[1]+v[1]);
  axes(s,(x-65)*span/170,(192-y)*span/170);
 },(s,x,y)=>axes(s,s.axes[s.axis][0]+x,s.axes[s.axis][1]+y));


// Integer probes find counterexamples even at b = ±6. The origin
// must not be reported as one: the question only tests nonzero vectors.
const loss=(b,x,y)=>4*x*x+2*b*x*y+9*y*y;
function probe(s,x,y){s.x=clamp(Math.round(x),-4,4);s.y=clamp(Math.round(y),-3,3)}
add([28],'拖动光点找损失不为正的位置',()=>({x:1,y:1,b:4}),s=>{
 const X=x=>150+x*30,Y=y=>108-y*30;
 let svg=line(20,108,280,108,ice)+line(150,9,150,207,ice)+label(290,112,'x')+label(167,17,'y');
 for(let y=-3;y<=3;y++)for(let x=-4;x<=4;x++){
  const v=loss(s.b,x,y);
  svg+=dot(X(x),Y(y),x===0&&y===0?ink:v<0?pink:v===0?gold:'#39788b',v<=0?6:4,v<=0?ice:ink);
 }
 svg+=dot(X(s.x),Y(s.y),'none',11,gold);
 const v=loss(s.b,s.x,s.y),zero=!s.x&&!s.y;
 const note=zero?'题目不检查原点。':'Q'+pair(s.x,s.y)+' ＝ '+tip(num(v))+(v<=0?'，找到反例！':'，找使 Q≤0 的点');
 return {svg,h:216,note,buttons:controls(adjust('b','b',s.b,-8,8),button('flip','反转 b',{off:!s.b}))};
},(s,k)=>s.b=k==='flip'?-s.b:clamp(s.b+(k==='b+'?1:-1),-8,8),
 (s,x,y)=>probe(s,(x-150)/30,(108-y)/30),(s,x,y)=>probe(s,s.x+x,s.y+y));

// Choose the coefficients independently. A correct variance is a circle;
// the second constraint picks two points because ±V have the same law.
function mix(s,a,b){s.a=clamp(Math.round(a),-10,10);s.b=clamp(Math.round(b),-10,10)}
function stats(a,b){
 const variance=(a*a+b*b)/100;
 return {variance,rho:variance?a/(10*Math.sqrt(variance)):null};
}
add([56],'拖动系数点，让方差为 1、相关系数为 −0.8',()=>({a:6,b:4}),s=>{
 const {variance,rho}=stats(s.a,s.b),x=150+s.a*9,y=104-s.b*9,hit=s.a===-8&&Math.abs(s.b)===6;
 let svg=range(11).map(i=>line(60+18*i,14,60+18*i,194)+line(60,14+18*i,240,14+18*i)).join('');
 svg+=line(48,104,252,104,ice)+line(150,9,150,199,ice)+dot(150,104,'#2d7d8926',90,mint)+
  label(267,109,'a')+label(164,15,'b')+label(42,95,'−1')+label(251,95,'1')+label(130,194,'−1')+
  line(150,104,x,y,gold,2)+dot(x,y,gold,8);
 const note='Y ＝ '+tip(num(s.a/10)+'U'+plus(s.b/10)+'V')+'<br>方差 '+num(variance)+'，相关系数 '+(rho==null?'未定义':num(rho,2))+(hit?win('　吻合'):'');
 return {svg,h:210,note,buttons:controls(button('flip','反转 V 的系数',{off:!s.b}),reset())};
},s=>s.b=-s.b,(s,x,y)=>mix(s,(x-150)/9,(104-y)/9),(s,x,y)=>mix(s,s.a+x,s.b+y));

// Elementary row operations on the two matrices. Reordering the inputs
// changes the pivot, not the rank.
function elimination(n,swap,k){
 const [a,b,c,d]=n===29?[2,3,6,11]:swap?[1,0,0,1]:[0,1,1,0];
 return [a,b,c-k*a,d-k*b];
}
add([29,75],'让左下角变成 0',()=>({k:0,swap:false}), (s,n,kit)=>{
 const [a,b,c,d]=elimination(n,s.swap,s.k);
 const body='<div class="wmMatrix">'+kit.cat(n===29?2:0)+'<div><span>'+a+'</span><span>'+b+'</span><b class="'+(c?'':'wmOk')+'">'+num(c)+'</b><span>'+num(d)+'</span></div></div>';
 const note=!s.k&&!s.swap?'让左下角变成 0。':!a?'左上角是 0，左下角的 1 不会变。':!c?win('左下角已消成 0。'):'左下角还剩 '+tip(num(c))+'。';
 return {body,note,buttons:controls(adjust('k','第二行减去第一行的',s.k,0,6,num(s.k)+' 倍'))+(n===75?controls(button('swap',s.swap?'换回原顺序':'交换两行')):'')};
},(s,k)=>{if(k==='swap'){s.swap=!s.swap;s.k=0}else s.k=clamp(s.k+(k==='k+'?1:-1),0,6)});

// Matching both rows at once makes the block that stays fixed visible.
function readings(a,b){return [2*a+b,3*b]}
function gauge(name,value,target){
 const width=value*100/27,goal=target*100/27;
 return '<div class="wmGauge"><span>'+name+'</span><i><em style="width:'+width+'%" class="'+(value===target?'wmOk':'')+'"></em><b style="left:'+goal+'%"></b></i><b>'+value+' / '+target+'</b></div>';
}
add([51],'把两行调到目标值',()=>({a:0,b:0}),s=>{
 const [u,v]=readings(s.a,s.b);
 const body=gauge('2β₁＋β₂',u,7)+gauge('3β₂',v,9);
 return {body,note:u===7&&v===9?win('两行都对上了。'):v===9?'调 β₁ 不会改变第二行。':'',
 buttons:controls(adjust('a','β₁',s.a,0,7),adjust('b','β₂',s.b,0,9))};
},(s,k)=>s[k[0]]=clamp(s[k[0]]+(k[1]==='+'?1:-1)*(k[0]==='a'?.5:1),0,k[0]==='a'?7:9));

function wind(a,b){return [5*a,2*a+b]}
add([49],'调整一次项和常数项',()=>({a:0,b:0}),s=>{
 const [m,c]=wind(s.a,s.b);
 const Y=y=>114-y*2.6;
 const svg=line(32,114,270,114,grid)+line(32,12,32,161,ice)+
  line(32,Y(0),252,Y(20),mint,4)+label(216,35,'目标 10t',mint)+
  line(32,Y(c),252,Y(2*m+c),gold,2)+dot(32,Y(c))+dot(252,Y(2*m+c))+
  label(18,119,'0')+label(280,119,'t');
 const note='试 y＝'+(s.a?s.a+'t'+(s.b?plus(s.b/5):''):num(s.b/5))+'，左边得到 '+tip((m?m+'t':'')+(m?(c?plus(c):''):num(c)))+(m===10&&!c?win('　吻合'):'');
 return {svg,h:168,note,buttons:controls(adjust('a','t 的系数',s.a,0,3),adjust('b','常数',s.b,-6,2,num(s.b/5)))};
},(s,k)=>{
 const a=k[0]==='a';
 s[k[0]]=clamp(s[k[0]]+(k[1]==='+'?1:-1),a?0:-6,a?3:2);
});


// Follow the slope at the current point for a step of the player's choice.
// The exact integral curve is a separate reference, never used for stepping.
function sail([x,y],step){return [x+step,y+step*(x-y)/(x+y)]}
const coast=x=>Math.sqrt(2*x*x+4)-x;
add([45],'沿当前斜率航行',()=>({pts:[[0,2]],ref:false}),(s,n,kit)=>{
 const [x,y]=s.pts.at(-1),slope=(x-y)/(x+y),X=a=>27+61*a,Y=b=>191-b*46;
 let svg='';
 for(let j=1;j<=3;j+=.5)for(let i=0;i<=4;i+=.5){
  const m=(i-j)/(i+j);
  svg+=line(X(i-.13),Y(j-.13*m),X(i+.13),Y(j+.13*m),'#5c849f',1.7);
 }
 svg+=line(X(0),Y(0),X(4),Y(0),ice)+line(X(0),Y(0),X(0),Y(3.4),ice)+
  range(5).map(i=>label(X(i),209,i)).join('')+range(3).map(i=>label(12,Y(i+1)+5,i+1)).join('');
 if(s.ref)svg+=path(range(81).map(i=>[X(i/20),Y(coast(i/20))]),mint,2);
 svg+=path(s.pts.map(([a,b])=>[X(a),Y(b)]),gold,2.5)+s.pts.map(([a,b])=>dot(X(a),Y(b),gold,3)).join('');
 svg+=line(X(x),Y(y),X(Math.min(4,x+.75)),Y(y+slope*Math.min(4-x,.75)),gold,2,'4 3')+cat(kit,X(x),Y(y),30);
 return {svg,h:216,note:'船在 '+tip(pair(x,y))+'，斜率 '+num(slope)+(s.ref?'<br>同一横坐标的真实高度为 '+win(num(coast(x)))+'。':''),
  buttons:controls(...[1,.5,.25].map(step=>button('step'+step,'走 '+step,{off:x+step>4})))+
   controls(button('trace',s.ref?'收起轨迹':'对照真航线',{on:s.ref}),undo(s.pts.length>1),reset())};
},(s,k)=>{
 if(k==='trace')s.ref=!s.ref;
 else if(k==='undo'){if(s.pts.length>1)s.pts.pop()}
 else{const step=+k.slice(4),p=s.pts.at(-1);if(p[0]+step<=4)s.pts.push(sail(p,step))}
});

// For f(x) = x² − 2 the secant update simplifies to (ab+2)/(a+b).
// The bisection readout is bracket length; the other two are point errors.
const methodNames=['二分','割线','牛顿'];
function initialRace(){return {pairs:[[1,2],[1,2],[1,2]],counts:[0,0,0]}}
function error(s,i){
 const [a,b]=s.pairs[i];
 return i?Math.abs(b-Math.SQRT2):b-a;
}
function race(s,i){
 if(error(s,i)<1e-9)return;
 const [a,b]=s.pairs[i],mid=(a+b)/2;
 s.pairs[i]=i===2?[b,(b+2/b)/2]:i===1?[b,(a*b+2)/(a+b)]:mid*mid>2?[a,mid]:[mid,b];
 s.counts[i]++;
}
function scientific(v){
 if(v<1e-9)return '＜10⁻⁹';
 if(v>.001)return num(v,4);
 const [a,b]=v.toExponential(1).split('e-');return a+'×10'+('⁻'+'⁰¹²³⁴⁵⁶⁷⁸⁹'[+b]);
}
add([66],'比较三种算法的误差',initialRace,(s,n,kit)=>{
 const body='<div class="wmRaceTitle">求 √2，起点 1、2，牛顿法从 2 起</div>'+methodNames.map((name,i)=>{
  const d=error(s,i),width=100*clamp(-Math.log10(d)/9,0,1);
  return '<div class="wmRace">'+button('m'+i,name+' · '+s.counts[i],{off:d<1e-9})+
   '<div><span>'+(i?'误差':'区间长')+' '+scientific(d)+'</span><div><i style="left:'+width+'%">'+kit.cat(i)+'</i></div></div></div>';
 }).join('');
 return {body,buttons:controls(button('each','各走一步',{main:true,off:s.counts.every((_,i)=>error(s,i)<1e-9)}),reset())};
},(s,k)=>{if(k==='each')methodNames.forEach((_,i)=>race(s,i));else race(s,+k[1])});

if(typeof module!=='undefined'&&module.exports)module.exports={registry,section,layers,snow,cool,velocity,axes,area,loss,stats,elimination,readings,wind,sail,coast,initialRace,error,race};
if(typeof window!=='undefined'&&window.CatGames){
 for(const game of registry)window.CatGames.register('3-'+game.n,game.name,(root,q,kit)=>play(root,q,kit,game));
}
})();
