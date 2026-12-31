/* SVG math diagrams. Each mark has an equivalent button or range control. */
(() => {
'use strict';
const html=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const num=(v,p=6)=>{
 if(typeof v!=='number')return html(v);
 if(v===0)return '0';
 if(Math.abs(v)<1e-5||Math.abs(v)>=1e8)return v.toExponential(3).replace(/\.?0+e/,'e');
 return String(+v.toPrecision(p));
};
const fmt=n=>+n.toFixed(2);
// Use a relative error budget. Symmetric samples can differ in their last few
// bits, but an absolute tolerance would flatten genuine tails (e.g. 3-33).
function direction(from,to){
 const roundoff=64*Number.EPSILON*Math.max(Math.abs(from),Math.abs(to));
 return Math.abs(to-from)<=roundoff?0:Math.sign(to-from);
}
function revealControl(el){
 const d=el.closest('dialog');
 el.focus({preventScroll:true});
 const top=Math.max(d.getBoundingClientRect().top,d.querySelector('.studyHeading').getBoundingClientRect().bottom)+10;
 const bottom=d.getBoundingClientRect().bottom-10;
 const rect=el.getBoundingClientRect();
 if(rect.top<top||rect.bottom>bottom)d.scrollTop+=Math.min(rect.top-top,rect.bottom-bottom);
}
const glyph=k=>window.sprite?.(k)||'';
const svg=(body,w=420,h=178)=>`<svg class="qPicture" viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`;
const label=(x,y,text,anchor='middle',color='#cce2fa',size=14)=>`<text x="${fmt(x)}" y="${fmt(y)}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${html(text)}</text>`;
const line=(x,y,u,v,c='#537092',width=1.5,dash='')=>`<path d="M${fmt(x)} ${fmt(y)}L${fmt(u)} ${fmt(v)}" fill="none" stroke="${c}" stroke-width="${width}" stroke-dasharray="${dash}"/>`;
const dot=(x,y,r,c)=>`<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${r}" fill="${c}"/>`;
const mint='#75e6c9',gold='#ffd374',purple='#bba8ff';
function graph(points,{discrete=false,chart=false,bar=false}={}){
 const ys=points.map(p=>p.y);
 let lo=Math.min(...ys),hi=Math.max(...ys);
 if(bar){lo=Math.min(lo,0);hi=Math.max(hi,0);}
 if(lo===hi){const k=Math.max(Math.abs(hi)*.2,1);lo-=k;hi+=k}
 const left=76,w=322,top=18,h=125,n=points.length;
 const X=j=>left+(j+(bar?.5:0))*w/(bar?n:n-1),Y=v=>top+(hi-v)/(hi-lo)*h;
 const coords=ys.map((v,j)=>[fmt(X(j)),fmt(Y(v))]);
 // Keep nonzero tails visible, including the negative limit in 3-33.
 const tick=v=>{
  const text=num(v,4);
  return text.length<=7?text:v.toExponential(2).replace('e+','e');
 };
 const grid=[lo,(hi+lo)/2,hi].map(v=>line(left,Y(v),left+w,Y(v),'#335177',1,'4 4')+label(left-8,Y(v)+5,tick(v),'end','#b4cde9',tick(v).length>7?11:13)).join('');
 let back=grid+line(left,top,left,top+h);
 if(lo<=0&&hi>=0)back+=line(left,Y(0),left+w,Y(0),'#81a1bb',1.6);
 if(!chart&&points[0].x<0&&points[n-1].x>0){
  const x0=X(-points[0].x*(n-1)/(points[n-1].x-points[0].x));back+=line(x0,top,x0,top+h,'#6885a4');
 }
 const ticks=chart?points.map((_,i)=>i):[...new Set([0,Math.floor((n-1)/2),n-1])];
 back+=ticks.map(k=>label(X(k),166,chart?k+1:num(points[k].x),!chart&&k===n-1?'end':'middle')).join('');
 if(bar){
  const bw=Math.min(54,w/n*.61);
  back+=coords.map(([x,y],i)=>`<rect x="${fmt(x-bw/2)}" y="${Math.min(y,Y(0))}" width="${bw}" height="${Math.max(1,Math.abs(Y(0)-y))}" rx="3" fill="${ys[i]>=0?mint:'#ff9a8e'}" opacity=".76"/>`).join('');
 }else if(!discrete){
  back+=`<polyline points="${coords.map(c=>c.join(',')).join(' ')}" fill="none" stroke="${mint}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
 }
 if(discrete||chart&&!bar||n<=15&&!bar){
  back+=coords.map(([x,y])=>(discrete&&n<=54?line(x,y,x,Y(lo),'#4b8a99',2):'')+dot(x,y,discrete&&n>54?2.2:4,mint)).join('');
 }
 const mark=(i,col,rr)=>{
  const [x,y]=coords[i];
  return line(x,top,x,top+h,col,1.6,'4 4')+dot(x,y,rr+3,'#092139')+dot(x,y,rr,col)+dot(x,y,2.2,'#152845');
 };
 return {nearest:f=>Math.max(0,Math.min(n-1,Math.round((f*420-left)/w*(bar?n:n-1)-(bar?.5:0)))),
  draw:(i,ref,compact=false)=>svg(back+(ref!=null?mark(ref,purple,6):'')+mark(i,compact&&i===ref?purple:gold,7))};
}
function handlePointer(area,act){
 let pointer=null;
 const take=e=>{
  const pic=area.querySelector('svg');if(!pic)return;
  const r=pic.getBoundingClientRect();act((e.clientX-r.left)/r.width);
 };
 area.onpointerdown=e=>{if(e.button!==0)return;pointer=e.pointerId;area.setPointerCapture(pointer);take(e)};
 area.onpointermove=e=>{if(pointer===e.pointerId)take(e)};
 area.onpointerup=area.onpointercancel=area.onlostpointercapture=()=>{pointer=null};
}
// Only these lessons need two simultaneous readings. The experiment album
// still offers comparisons and predictions for every diagram.
const comparePoints=new Set([
 '2-26','3-2','3-50','3-55','4-21','4-49','4-64','4-71','4-76',
 '5-23','5-65','6-11','6-16','6-18','6-62'
]);
const compareTables=new Set([
 '2-11','2-42','3-52','3-57','3-68','3-71','3-73','4-96','7-54','7-55'
]);
function makeRange(box,d,record,compact){
 const points=window.CatFigures.samples(d),end=points.length-1;
 const initial=Math.min(end,Math.max(0,Math.round((d.start-d.min)/d.step)));
 const chart=graph(points,{discrete:d.discrete});
 const canCompare=!compact||comparePoints.has(d.key);
 const name=html(d.label);
 const pinButton=canCompare?'<button data-compare aria-pressed="false">固定此点作对照</button>':'';
 let idx=initial,ref=null,lastTarget=-1;
 box.innerHTML=`<div class="figHeader"><span>${html(d.axis)}</span><b class="figY"></b></div>
  <div class="figSurface touchPlot"></div>
  <div class="figRange">${compact?
   `<div class="figReadout"><span>${name}</span><output aria-live="off"></output><button data-origin hidden aria-label="重置${name}">重置</button></div>`:
   `<label>${name} <output></output></label>`}
  <div class="sliderRow"><button data-stepx="-1" aria-label="减小${compact?name:'参数'}">−</button>
  <input type="range" aria-label="${name}" min="${d.min}" max="${d.max}" step="${d.step}">
  <button data-stepx="1" aria-label="增大${compact?name:'参数'}">＋</button></div></div>
  ${compact?(canCompare?'<div class="figCmd">'+pinButton+'</div>':''):
   `<div class="figCmd">${pinButton}<button data-origin>恢复初值</button><button data-predict>猜一猜 ↗</button></div>
    <div class="figGuess" hidden tabindex="-1"></div>`}
  ${canCompare?'<p class="figDelta" aria-live="polite" hidden></p>':''}
  <div class="extraFig"></div><div class="figNote" aria-live="polite"></div>`;
 const $=s=>box.querySelector(s);
 const input=$('input'),surface=$('.figSurface'),guess=$('.figGuess');
 const reset=$('[data-origin]'),pinControl=$('[data-compare]'),line=$('.figDelta');
 function set(i,user=true){
  if(guess){box.classList.remove('guessing');guess.hidden=true;guess.replaceChildren()}
  idx=Math.min(end,Math.max(0,i));
  const {x,y}=points[idx];
  input.value=x;
  if(compact){
   input.setAttribute('aria-valuetext',num(x,9)+'，'+d.axis+' '+num(y,8));
   reset.hidden=idx===initial;
  }
  $('output').textContent=num(x,9);
  $('.figY').textContent=num(y,8);
  surface.innerHTML=chart.draw(idx,ref,compact);
  $('.figNote').textContent=d.note(x);
  $('[data-stepx="-1"]').disabled=!idx;
  $('[data-stepx="1"]').disabled=idx===end;
  if(pinControl){
   line.hidden=ref===null||compact&&idx===ref;
   if(!line.hidden){
    const pin=points[ref],change=y-pin.y;
    const delta=!direction(pin.y,y)?'不变':(change>0?'增加 ':'减少 ')+num(Math.abs(change));
    if(compact){
     const row=(label,from,to)=>'<span>'+html(label)+'　<b>'+from+'</b> → <b>'+to+'</b></span>';
     line.innerHTML=row(d.label,num(pin.x,9),num(x,9))+
      row(d.axis,num(pin.y,8),num(y,8))+'<span class="figChange">（'+delta+'）</span>';
    }else line.textContent='紫点 '+num(pin.x)+' → '+num(pin.y,8)+'　与紫点相比，纵轴读数'+delta;
   }else line.textContent='';
   pinControl.textContent=ref==null?(compact?'固定此点':'固定此点作对照'):'取消对照';
   pinControl.setAttribute('aria-pressed',String(ref!=null));
  }
  $('.extraFig').innerHTML=scene(d,x,y);
  if(user)record();
 }
 input.oninput=()=>set(Math.round((Number(input.value)-d.min)/d.step));
 box.querySelectorAll('[data-stepx]').forEach(b=>b.onclick=()=>{
  set(idx+Number(b.dataset.stepx));
  if(compact&&b.disabled)input.focus({preventScroll:true});
 });
 if(pinControl)pinControl.onclick=()=>{ref=ref===null?idx:null;set(idx)};
 reset.onclick=()=>{
  if(compact)input.focus({preventScroll:true});
  ref=null;set(initial);
 };
 if(guess)$('[data-predict]').onclick=()=>{
  const from=idx,a=points[from];
  // Prefer a visible step. Vary direction and include plateaus and ties.
  const gap=Math.max(1,Math.floor(end/6));
  let pool=points.map((_,i)=>i).filter(i=>Math.abs(from-i)>=gap);
  if(pool.length>1)pool=pool.filter(i=>i!==lastTarget);
  const target=pool[Math.floor(Math.random()*pool.length)],b=points[target];
  lastTarget=target;
  const sign=direction(a.y,b.y),words=['变小','不变','变大'];
  box.classList.add('guessing');guess.hidden=false;box.dispatchEvent(new Event('trail-change',{bubbles:true}));
  guess.innerHTML=`<div class="figQuiz">${window.CatManga?.face(0,1)||''}<div>
   <b>${html(d.label)}　${num(a.x,9)} → ${num(b.x,9)}</b>
   <p>「${html(d.axis)}」现在是 ${num(a.y,8)}。换到新位置，读数会怎样？</p>
   </div></div><div class="figPick">${words.map((s,j)=>'<button data-guess="'+(j-1)+'">'+s+'</button>').join('')}</div>
   <button data-give-up>回到图上</button>`;
  $('[data-give-up]').onclick=()=>{
   box.classList.remove('guessing');guess.hidden=true;guess.replaceChildren();
   box.dispatchEvent(new Event('trail-change',{bubbles:true}));
   revealControl($('[data-predict]'));
  };
  for(const button of guess.querySelectorAll('[data-guess]'))button.onclick=()=>{
   const hit=+button.dataset.guess===sign;
   box.classList.remove('guessing');ref=from;set(target);
   guess.hidden=false;
   guess.innerHTML=`<div class="figQuiz ${hit?'hit':'miss'}">${window.CatManga?.face(0,hit?2:3)||''}
    <div><b>${hit?'猜对啦！':'再看一眼两点的高度。'}读数${words[sign+1]}</b>
    <p>${num(a.x,9)} → ${num(b.x,9)}　读数 ${num(a.y,8)} → ${num(b.y,8)}</p></div></div>`;
   revealControl(guess);
  };
  revealControl(guess);
 };
 handlePointer(surface,f=>set(chart.nearest(f)));
 set(initial,false);
 // Expose the exact sampled coordinate, including fractional steps.
 return {
  value:()=>!box.classList.contains('guessing')?points[idx].x:null,
  go:x=>set(points.findIndex(p=>p.x===x)),
  label:x=>d.label+' = '+num(x,9),
  snapshot:()=>[d.axis+'  '+num(points[idx].y,8),$('.figNote').textContent]
 };
}
function matrix(m,caption){
 const description=caption?' role="img" aria-label="'+html(caption+'，'+m.map((row,i)=>'第 '+(i+1)+' 行，'+row.join('，')).join('。'))+'"':'';
 return '<div class="matrixGrid"'+description+' style="--nx:'+m[0].length+'">'+m.flat().map(x=>'<span class="'+(x==='黑'?'darkTile':x==='白'?'whiteTile':x==='×'?'holeTile':+x===0?'zeroTile':'')+'">'+html(x)+'</span>').join('')+'</div>';
}
function weigh(a,b,k){
 const delta=Math.sign(a-b)*17;
 let s=`<path d="M180 157L210 50L240 157Z" fill="#568699" stroke="#96dfcb" stroke-width="3"/>`;
 s+=line(78,52+delta,342,52-delta,gold,6)+dot(210,52,9,gold)+dot(210,52,4,'#613558');
 for(let j=0;j<2;j++){
  const x=j?342:78,y=52+(j?-delta:delta),color=k===j?gold:mint;
  s+=line(x,y,x-55,y+64,color,2)+line(x,y,x+55,y+64,color,2)+`<path d="M${x-61} ${y+62}h122q-60 46 -122 0" fill="${color}"/>`;
  s+=label(x,y-12,(j?'② ':'① ')+num(j?b:a),'middle',color,17);
 }
 return svg(s,420,165);
}
function strand(cases,idx,branch){
 const n=cases.length,w=420/n,h=branch?75:57;
 let out='';
 if(branch){
  out+=dot(210,10,8,gold);
  for(let j=0;j<n;j++){
   const x=(j+.5)*w;
   out+=`<path d="M210 10 Q210 24 ${x} 30 L${x} 53" stroke="${j===idx?gold:'#638fac'}" stroke-width="3" fill="none"/>`;
  }
 }else out+=line(w/2,33,420-w/2,33,'#77b1ce',3,'7 5');
 for(let j=0;j<n;j++){
  const x=(j+.5)*w,y=branch?53:33;
  out+=dot(x,y,18,j===idx?gold:'#355677')+label(x,y+5,j+1,'middle',j===idx?'#122744':'#eefbff',16);
 }
 return svg(out,420,h);
}
function makeCases(box,d,record,compact){
 const cases=d.cases,n=cases.length,type=d.type;
 const values=cases.map(c=>c[1]);
 const quantitative=values.every(Number.isFinite);
 const chart=quantitative&&['bars','plot'].includes(type)?graph(values.map((y,x)=>({x,y})),{chart:true,bar:type==='bars'}):null;
 const table=type==='matrix',tiles=type==='tiles';
 const canCompare=!compact||compareTables.has(d.key);
 // The case buttons already show the sequence or branches. When a scene
 // illustrates the objects themselves, a second row of stars adds no detail.
 const hasDiagram=!compact||chart||table||type==='scale'||tiles&&d.key==='2-40';
 const units={'1-3':'%','2-4':' 天','2-40':' 艘','4-9':' 种','4-17':' 枚','4-58':' 种','5-9':' 种抽法','5-33':' 种'};
 let active=0,pinned=null;
 const layout=cases.some(([name,v])=>name.length>9||!table&&String(v).length>12);
 const surface=hasDiagram?'<div class="figSurface"></div>':'';
 const showNumber=!compact||chart||type==='scale';
 const showValue=!table&&(!compact||d.key!=='4-36');
 box.innerHTML=`${compact&&table?'':surface}
  <div class="caseRow ${layout?'wideCases':''}" style="--cases:${n}">${cases.map(([name,v],i)=>
   `<button data-case="${i}" aria-pressed="false">${showNumber?'<small>'+(i+1)+'</small>':''}${html(name)}${showValue?'<strong>'+num(v,7)+(compact?units[d.key]||'':'')+'</strong>':''}</button>`).join('')}</div>
  ${canCompare?'<div class="figCmd"><button data-pin-case aria-pressed="false">固定这一格作对照</button></div>':''}
  ${compact&&table?surface:''}
  ${canCompare?'<div class="casePair" aria-live="polite" hidden></div>':''}
  <div class="extraFig"></div>
  <div class="figNote" aria-live="polite"></div>`;
 const area=box.querySelector('.figSurface');
 const buttons=box.querySelectorAll('[data-case]');
 const pair=box.querySelector('.casePair'),pin=box.querySelector('[data-pin-case]');
 function compare(){
  pin.setAttribute('aria-pressed',String(pinned!==null));
  pin.textContent=pinned===null?(compact?'固定这一组':'固定这一格作对照'):'取消对照';
  buttons.forEach((button,j)=>button.classList.toggle('referenceCase',pinned===j));
  pair.hidden=pinned===null||compact&&pinned===active;
  if(compact)area.hidden=!pair.hidden;
  box.querySelector('.figNote').hidden=pinned!==null&&pinned!==active;
  if(pair.hidden){pair.replaceChildren();return}
  if(pinned===active){pair.textContent='已固定第 '+(pinned+1)+' 格';return}
  const [name,value,why]=cases[pinned];
  // Never subtract different quantities just because both labels contain numbers.
  pair.innerHTML='<div><b>'+(compact?'':'对照 '+(pinned+1)+' · ')+html(name)+'</b>'+
   (table?matrix(value,compact&&'对照'):'<strong>'+num(value,7)+'</strong>')+'<p>'+html(why)+'</p></div>'+
   '<div><b>'+(compact?'':'当前 '+(active+1)+' · ')+html(cases[active][0])+'</b>'+
   (table?matrix(cases[active][1],compact&&'当前'):'<strong>'+num(cases[active][1],7)+'</strong>')+'<p>'+html(cases[active][2])+'</p></div>';
 }
 if(pin)pin.onclick=()=>{pinned=pinned===null?active:null;compare();record()};
 function set(i,user=true){
  active=i;
  const [name,v,why]=cases[i];
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
  if(area){
   if(chart)area.innerHTML=chart.draw(i);
   else if(table)area.innerHTML=matrix(v,compact&&name);
   else if(tiles){
    const size=Math.max(...values);
    area.innerHTML='<div class="tileSet" style="--columns:'+Math.min(5,size)+'">'+Array.from({length:size},(_,j)=>'<i class="'+(j<v?'on':'')+'">'+glyph(j<v?'star':'coin')+'</i>').join('')+'</div>'+
     (compact?'':'<div class="tileTotal">'+html(name)+'　<b>× '+num(v)+'</b></div>');
   }else if(type==='scale'&&n===2&&quantitative)area.innerHTML=weigh(values[0],values[1],i);
   else area.innerHTML=strand(cases,i,type!=='flow');
  }
  box.querySelector('.extraFig').innerHTML=scene(d,i,v,compact);
  box.querySelector('.figNote').textContent=why;
  if(pin)compare();
  if(user)record();
 }
 buttons.forEach((b,i)=>b.onclick=()=>set(i));
 if(chart){area.classList.add('touchPlot');handlePointer(area,f=>set(chart.nearest(f)))}
 else if(area&&!table&&!tiles)area.onclick=e=>{
  const r=area.querySelector('svg').getBoundingClientRect();
  set(Math.max(0,Math.min(n-1,Math.floor(n*(e.clientX-r.left)/r.width))));
 };
 set(0,false);
 return {
  value:()=>active,go:i=>set(i),
  label:i=>'第 '+(i+1)+' 格 · '+cases[i][0],
  snapshot:()=>[table?cases[active][1].map(row=>row.join(' ')).join('\n'):String(quantitative?num(values[active],7):values[active]),cases[active][2]]
 };
}
function draw(host,q,{compact=false}={}){
 const d=window.CatFigures.data.get(q.key);
 host.innerHTML=`<div class="demoHead">${glyph('bulb')}${html(d.title)}</div><div class="figApp${compact?' compactFig':''}"></div>`;
 const record=()=>{
  window.CatMedals?.event('explore',q.key);
  host.dispatchEvent(new Event('trail-change',{bubbles:true}));
 };
 return (d.type==='range'?makeRange:makeCases)(host.querySelector('.figApp'),d,record,compact);
}
window.CatDiagrams={draw};

// Extra manipulable sketches for problems where the object itself clarifies the math.
function scene(d,x,y,compact=false){
 const key=d.key;
 const strip=(title,body)=>'<div class="miniScene"><b>'+html(title)+'</b>'+body+'</div>';
 const row=(a,check)=>'<div class="pickGrid">'+a.map((v,i)=>'<i class="'+(check(i)?'lit':'')+'">'+v+'</i>').join('')+'</div>';
 const bar=(n,col,txt)=>'<i style="width:'+n+'%;background:'+col+'">'+html(txt)+'</i>';
 const split=(a,b,aText,bText)=>'<div class="splitLine">'+bar(a,mint,'')+bar(b,gold,'')+'</div><div class="splitCaption"><b>'+html(aText)+'</b><b>'+html(bText)+'</b></div>';
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 if(compact&&key==='4-17'){
  const badges=[['金'],['银','银','金'],['金','银','银','金']][x];
  return '<div class="figBadges">'+badges.map(v=>'<b'+(v==='银'?' class="silver"':'')+'>'+v+'</b>').join('')+'</div>';
 }
 if(compact&&key==='5-33'){
  // Each cell is one of the 16 equally likely ordered dice outcomes.
  return '<div class="figDice">'+repeat(16,i=>{
   const a=1+Math.floor(i/4),b=1+i%4,sum=a+b;
   const match=x===0?sum===8:x===1?sum===5:sum!==8&&sum!==5;
   return '<span'+(match?' class="lit"':'')+'>'+a+'＋'+b+'</span>';
  })+'</div>';
 }
 if(key==='2-35'||key==='2-50'){
  const legs=key==='2-35'?[-3,1,-2,6,-2]:[-3,1,-2,4],n=legs.length;
  let fuel=0,halt=false;
  const trail=repeat(n+1,i=>{
   const j=(x+i)%n;
   if(i)fuel+=legs[(j+n-1)%n];
   const tag=halt?'—':fuel+' 升',color=halt?'#7590a9':fuel<0?'#ff9e96':mint;
   if(fuel<0)halt=true;
   const u=37+i*345/n;
   return (i?line(u-345/n,30,u,30,color,2,'5 3'):'')+dot(u,30,19,color)+label(u,36,j+1,'middle','#102540',17)+label(u,74,tag,'middle',color,15);
  });
  return strip('从 '+(x%n+1)+' 号岛空箱出发 · 抵达下一岛时的余油',svg(trail,420,88));
 }
 if(key==='2-3'){
  const right=[[1,3],[3],[3,8,12],[8,12],[1,3,8,12]][x];
  const bank=r=>'<div class="bankCats">'+[1,3,8,12].filter(k=>right.includes(k)===r).map(i=>'<span>'+glyph('cat')+i+'</span>').join('')+(r===(x%2===0)?glyph('bulb'):'')+'</div>';
  return strip('走完这一步 · 已用 '+y+'钟','<div class="catBridge">'+bank(false)+'<div>'+(x%2?'←':'→')+'</div>'+bank(true)+'</div>');
 }
 if(key==='2-4'){
  const options=['3/1','3/2','3/3','4/1','4/4','5/2','5/3','5/4','5/5'];
  return strip('还可能靠岸的日期（月 / 日）',row(options,i=>x===0||x===1&&i<5||x===2&&[1,2,4].includes(i)||x===3&&i===4));
 }
 if(key==='2-6'){
  const amount=[Math.max(0,48-2*x),y];
  return strip('橙色部分已消耗 · 长度表示燃烧量',amount.map((v,i)=>'<div class="burnRow">'+(i?'乙':'甲')+'<div class="splitLine">'+bar(100-v/48*100,'#fc966a','')+bar(v/48*100,mint,'')+'</div><span>剩 '+v+'</span></div>').join(''));
 }
 if(key==='2-16')return strip('走进仓库的那一刻','<div class="glowRow">'+['亮灯','余温','冷灯'].map((s,i)=>'<i class="'+(x===i?'lit':'')+'">'+glyph('bulb')+s+'</i>').join('')+'</div>');
 if(key==='3-7'){
  const side=Math.sqrt(Math.max(0,y))*28,cx=90+x*31;
  return strip('左边是切面位置，右边是正方形截面',svg(`<circle cx="90" cy="73" r="62" fill="#295474" stroke="#83dfcf" stroke-width="2"/>`+line(cx,73-side*31/56,cx,73+side*31/56,gold,4)+line(90,73,90,73,'#fff',3)+`<rect x="${295-side/2}" y="${73-side/2}" width="${side}" height="${side}" fill="#386778" stroke="${gold}" stroke-width="3"/>`+label(90,158,'x = '+num(x))+label(295,158,'面积 '+num(y)),405,166));
 }
 if(key==='3-16')return strip('两块配重始终合计 12',split((12-x)*100/12,x*100/12,'x = '+num(12-x),'y = '+num(x)));
 if(key==='3-43'){
  const sx=204+x*20;return strip('锚点移动时，垂直距离保持不变',svg(line(26,120,392,120)+line(204,20,204,120,mint,2,'4 3')+line(204,20,sx,120,gold,3)+line(204,110,214,110)+line(214,110,214,120)+dot(sx,120,5,gold)+dot(204,20,5,mint)+label(x<0?222:186,75,'5')+label(sx,147,num(x))+label(205,166,'锚绳长 '+num(y)),420,175));
 }
 if(key==='4-23')return strip('每格代表珍珠的一种藏法，第一箱是你的初选',row(['初选箱','另箱甲','另箱乙','另箱丙'],i=>x===0?i===0:i!==0));
 if(key==='4-35'){
  const k=140*x/30;
  return strip('横纵轴是两只猫的到达时间 · 绿色区域能见到面',svg(`<rect x="128" y="9" width="140" height="140" fill="#50374e" stroke="#df98a1"/><polygon points="128,149 128,${149-k} ${268-k},9 268,9 268,${9+k} ${128+k},149" fill="#357c77" stroke="#86facc" stroke-width="2"/>`+line(128,149,268,9,gold,1.5,'4 3')+label(114,22,'30','end')+label(120,163,'0')+label(270,165,'30')+label(341,77,num(100*y,4)+'%','middle',mint,19)+label(341,101,'能碰面'),410,175));
 }
 if(key==='4-36'){
  const cuts=[[.65,.85],[.15,.35],[.15,.85],[.34,.67]][x],L=[cuts[0],cuts[1]-cuts[0],1-cuts[1]];
  return strip('试切一根绳 · 三段长度占比','<div class="splitLine rope">'+L.map((v,i)=>bar(v*100,[mint,gold,purple][i],Math.round(100*v)+'%')).join('')+'</div>');
 }
 if(key==='4-51')return strip('亮起的泊位满足当前条件',row([1,2,3,4,5,6,7,8],i=>[[2,4],[5,7],[6,8],[1,3]][x].includes(i+1)));
 if(key==='4-58')return strip('哪只箱子能让验箱员看到金鱼？',row([...d.cases[x][0]],i=>d.cases[x][0][i]==='金'));
 if(key==='5-1')return strip('第 '+x+' 天的天气',split(100*(1-y),100*y,'晴 '+num(100*(1-y),4)+'%','雾 '+num(100*y,4)+'%'));
 if(key==='5-10')return strip('从 '+x+' 出发，两条路机会相同',svg(line(210,30,100,91)+line(210,30,320,91)+dot(210,26,22,'#694d39')+label(210,32,x,'middle',gold,18)+label(115,55,'向左')+label(305,55,'向右')+label(98,114,'('+num(x-1)+')² = '+num((x-1)**2),'middle',mint,20)+label(322,114,'('+num(x+1)+')² = '+num((x+1)**2),'middle',mint,20),420,130));
 if(key==='7-5')return strip('五笔窗口 · 移走最早的 9 币',row(['9 出窗','原四笔共 51','加入 '+x],i=>i>0));
 if(key==='7-12')return strip('候选区间的长度 · 每次只留一半','<div class="lightStrip">'+repeat(32,i=>'<i class="'+(i<y?'lit':'')+'"></i>')+'</div>');
 if(key==='7-17')return strip('先取八箱，再拿走一箱',row(Array(8).fill(x),i=>i<7));
 if(key==='7-46')return strip('翻倍探灯 · 首个亮起的探测点为 '+y,row([1,2,4,8,16,32,64],i=>2**i===y));
 if(key==='1-1')return strip('三类题里，哪些练过了？',row(['定价','统计','算法'],j=>j<y));
 if(key==='1-3'){
  const paths=[[-1,-2],[-1,0],[1,0],[1,2]];
  const roads=paths.map(([a,b],i)=>{
   const live=x===1||x===0&&b!==0||x===2&&b===0;
   const col=live?(b===0?gold:mint):'#324461';
   return line(38,85,170,85+a*35,col,live?3:1)+line(170,85+a*35,321,85+b*35,col,live?3:1)+dot(321,85+b*35,6,col);
  });
  return strip('亮线是可能的路线，金色表示走回原点',svg(roads.join('')+dot(38,85,6,gold)+label(38,110,'出发')+label(364,21,'左两格')+label(364,90,'原点')+label(364,160,'右两格'),420,177));
 }
 if(key==='2-14'){
  const lock=(cx,txt,c)=>`<path d="M${cx-12} 41v-9a12 12 0 0 1 24 0v9" stroke="${c}" stroke-width="6" fill="none"/><rect x="${cx-22}" y="41" width="44" height="39" rx="5" fill="${c}"/>`+label(cx,67,txt,'middle','#12324a',18);
  return strip('每次过河，箱子上都有锁',svg(`<rect x="129" y="30" width="162" height="64" fill="#825241" stroke="#ba8658" stroke-width="3" rx="7"/>`+line(129,56,291,56,'#d8953f',3)+(x<2?lock(175,'甲',gold):'')+(x>0?lock(245,'乙',mint):'')+label(48,61,'甲岸')+label(372,61,'乙岸')+label(210,120,x===1?'← 返回甲岸':'寄到乙岸 →','middle',gold,17),420,128));
 }
 if(key==='2-19'||key==='2-52'){
  const answers=key==='2-19'?['全虾','混装','全蟹']:x===0?['全虾','混装','全蟹']:x===1?['全蟹','全虾','混装']:['？','？','非全虾'];
  return strip('上方是错标签，下方是实际内容',svg(repeat(3,i=>{
   const u=77+133*i,known=key==='2-52'||i<=x;
   return label(u,23,['混装','全蟹','全虾'][i],'middle','#fba899',17)+line(u-22,16,u+22,16,'#ff9999',2)+`<path d="M${u-54} 38h108l-9 55h-90Z" fill="#735142" stroke="#d8a979" stroke-width="3"/>`+label(u,74,known?answers[i]:'？','middle',gold,19);
  }),420,106));
 }
 if(key==='2-25'){
  const colors=['#ff9582',gold,mint,'#72afff',purple];
  return strip('每列一种颜色 · 按最分散的情况摆旗',svg(repeat(5,i=>{
   const u=28+80*i,n=Number(y[i]);
   return line(u,8,u,102,'#c3d6e6',3)+repeat(n,j=>`<path d="M${u} ${8+j*32}h49l-11 12 11 12h-49Z" fill="${colors[i]}"/>`)+label(u+20,124,n,'middle',colors[i],17);
  }),420,132));
 }
 if(key==='2-32'){
  return strip('颜色变了，水母总数仍然是 21',svg(y.split(' · ').map((v,i)=>label(32,24+34*i,['红','绿','蓝'][i])+repeat(+v,j=>dot(74+30*j,19+34*i,10,['#fe907d',mint,'#87bfff'][i]))).join(''),420,107));
 }
 if(key==='2-43')return strip('灯的两种状态分别传递线索',row(['亮着','熄灭','发热','凉的'],i=>i===(x%2)||i===2+Math.floor(x/2)));
 if(key==='2-49')return strip('报告的总余数是 1，缺哪一顶帽子？',row(['红 0','白 1','蓝 2'],i=>i===(4-x)%3));
 if(key==='4-2')return strip('再挂一面旗，哪些情况会赢？',row(['补红旗','补蓝旗'],i=>x===0||x===1&&i===0));
 if(key==='4-4')return strip('用 6 号座代表中间的一张空座',row(Array.from({length:12},(_,i)=>i+1),i=>i===[0,5,11][x]));
 if(key==='4-10')return strip('选中的猫都不会这项技能，连线代表缺这项技能的搭档',svg(repeat(x+1,i=>repeat(i,j=>i-j===1?line(56+i*76,44,56+j*76,44,gold,5):'<path d="M56 44Q132 -31 208 44" fill="none" stroke="#ffd374" stroke-width="3"/>'))+repeat(5,i=>dot(56+i*76,44,23,i<=x?gold:'#406483')+label(56+i*76,50,i+1,'middle',i<=x?'#1f2b3b':'#fff',17)),420,87));
 if(key==='5-2'||key==='5-58'){
  const four=key==='5-58',ports=four?['甲','乙','丙','丁']:['甲','乙','丙'];
  const next=four?[[1,3],[2],[1],[3]]:[[1,2],[0],[2]];
  const future=new Set(next[x].flatMap(j=>next[j]));
  const steps=[[x],next[x],Array.from(future)];
  return strip('亮起的港口表示这一步可能到达的地方',svg(repeat(3,j=>label(76,29+j*41,['出发','一步后','两步后'][j])+repeat(ports.length,i=>{
   const u=155+i*72,v=24+j*41,on=steps[j].includes(i);
   return dot(u,v,18,on?(i===x?gold:mint):'#294562')+label(u,v+6,ports[i],'middle',on?'#172842':'#a8c7e7',17);
  })),420,132));
 }
 if(key==='5-5'||key==='5-6'){
  const s=d.cases[x][0].split('＋').join(''),target=key==='5-5'?'红蓝红':'红蓝蓝';
  const lights=(word,v)=>repeat(word.length,i=>dot(166+81*i,v,17,word[i]==='红'?'#ee826c':'#71b9ff')+label(166+81*i,v+5,word[i],'middle','#092139',15));
  return strip('上排是要凑齐的灯号，下排是刚看到的灯号',svg(label(80,32,'目标')+lights(target,27)+label(80,81,'实际')+lights(s,76),420,107));
 }
 if(key==='7-2'||key==='7-38'){
  const pair=y.split('，');
  return strip('两个寄存器里的内容',svg(repeat(2,i=>{
   const u=114+i*192;
   return label(u,19,i?'y':'x')+`<rect x="${u-82}" y="30" width="164" height="48" rx="7" fill="#284864"/>`+label(u,61,pair[i],'middle',i?gold:mint,20)+(key==='7-2'?label(u,106,(+pair[i]).toString(2).padStart(4,'0').split('').join(' '),'middle','#bdeaff',18):'');
  }),420,key==='7-2'?117:94));
 }
 if(key==='7-4')return strip('从左到右，亮起的是已经用过的系数',row(['3','−2','＋5','−4'],i=>i<=x));
 if(key==='7-19')return strip('四种结果等可能，每格占 1/4',row(['正正','正反','反正','反反'],i=>i===x));

 if(key==='2-5'){
  const tickets=(n,cy,c)=>repeat(n,i=>{
   const px=30+i*21,off=i<2*x;
   return `<rect x="${px}" y="${cy}" width="16" height="23" rx="3" fill="${off?'#35526b':c}"/>`+
    (off?line(px+3,cy+18,px+13,cy+5,'#9db4c6',2):i%2===0?line(px,cy+27,px+37,cy+27,c,2):'');
  });
  return strip('灰色是作废的票 · 每条短线连起一对',svg(tickets(14,10,'#77c6ff')+tickets(10,55,'#f5ecd5')+label(369,28,(7-x)+' 对','middle','#77c6ff',17)+label(369,73,(5-x)+' 对','middle','#f5ecd5',17),420,96));
 }
 if(key==='2-28'){
  const a=50,b=10,w=132,c=a+w/2,h=b+w/2;
  const corners=[[a,b],[a+w,b],[a,b+w],[a+w,b+w]];
  const ps=x?[...corners,[c,h]]:[[71,32],[151,47],[82,107],[126,87],[172,130]];
  let s=`<rect x="${a}" y="${b}" width="${w}" height="${w}" fill="#23425e" stroke="#83dfcf" stroke-width="2"/>`;
  if(!x)s+='<rect x="116" y="76" width="66" height="66" fill="#765832"/>';
  s+=line(a,h,a+w,h,'#8fa5be',2,'5 4')+line(c,b,c,b+w,'#8fa5be',2,'5 4');
  s+=x?corners.map(([u,v])=>line(u,v,c,h,gold,2)).join(''):line(c,h,a+w,b+w,gold,2,'4 3');
  s+=ps.map(([u,v],i)=>dot(u,v,5.3,i>=3&&!x||i===4?gold:mint)).join('');
  return strip(x?'试把四点放在角上，一点放在中心':'把正方形分成四格，看哪一格放了两点',svg(s+label(294,52,x?'中心到任一角':'小格最长的对角线','middle',mint,16)+label(294,83,'3√2 米','middle',gold,23)+label(294,114,x?'最近的一对也这么远':'同格两点不会更远','middle','#deecfa',16),410,155));
 }
 if(key==='2-33'){
  const cell=i=>{const a=i<x,k=a?i:i-x,n=a?x:12-x;return [108+(k-(n-1)/2)*18,a?17:75]};
  let s='';
  for(let i=0;i<x;i++)for(let j=x;j<12;j++)s+=line(...cell(i),...cell(j),i%2?mint:purple,1,'3 4');
  s+=repeat(12,i=>{const [u,v]=cell(i);return dot(u,v,8.8,'#10253a')+dot(u,v,7.2,i<x?mint:gold);});
  return strip('两种颜色代表两堆 · 每条虚线是一对刚拆开的金币',svg(s+label(285,31,x+' × '+(12-x)+' ＝ '+y,'middle',gold,22)+label(285,66,'这次拆开 '+y+' 对','middle','#deecfa',16),400,96));
 }
 if(key==='2-45'){
  const cx=105,cy=91,r=81,colors=[gold,mint,purple],u=Math.cos(Math.PI/12),v=Math.sin(Math.PI/12);
  let s=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#243a58" stroke="#81a4c2" stroke-width="3"/>`;
  for(const offset of [-31,31]){
   const dx=Math.sqrt(r*r-offset*offset),px=cx-offset*v,py=cy+offset*u;
   s+=line(px-u*dx,py-v*dx,px+u*dx,py+v*dx,'#97aec4',1.8,'4 3');
  }
  s+=repeat(12,i=>{
   const t=i*Math.PI/6,k=i>=5&&i<=8?0:i>=11||i<3?1:2,px=cx+64*Math.sin(t),py=cy-64*Math.cos(t);
   return (k===x?dot(px,py,14,colors[k]):'')+label(px,py+5,i||12,'middle',k===x?'#172b44':colors[k],16);
  });
  return strip('两条分割线平行，每块的数字加起来都是 26',svg(s+label(300,63,['下方圆弧','上方圆弧','中间两段'][x],'middle',colors[x],18)+label(300,99,['5＋6＋7＋8','11＋12＋1＋2','3＋4＋9＋10'][x],'middle','#f8f1d6',19)+label(300,131,'＝ 26','middle',colors[x],20),410,184));
 }
 if(key==='2-47'){
  const enough=y>=2;
  let s=`<circle cx="106" cy="85" r="${x*52}" fill="#376b72" stroke="${gold}" stroke-width="2"/><rect x="54" y="33" width="104" height="104" fill="none" stroke="#e0ebf7" stroke-width="2"/>`;
  s+=line(106,85,158,33,gold,2,'4 3')+dot(106,85,4,gold)+[[54,33],[54,137],[158,33],[158,137]].map(([a,b])=>dot(a,b,5,enough?mint:'#ff8985')).join('');
  return strip('放大其中一个 2 米见方的小格',svg(s+label(296,51,'中心到角约 1.414 米','middle','#e0ebf7',16)+label(296,84,'光斑半径 '+num(x)+' 米','middle',gold,17)+label(296,119,enough?'四角都在光内':'角落还在光外','middle',enough?mint:'#ff9c96',18),414,170));
 }
 if(key==='2-59'){
  const coins=(n,front,cy,flipped=false)=>repeat(n,i=>{
   const up=flipped?i>=n-front:i<front;
   const px=24+(i%12)*17,py=cy+Math.floor(i/12)*17;
   return dot(px,py,7,up?gold:'#3b5a79')+(up?line(px,py-3,px,py+3,'#896821',2):'');
  });
  return strip('只看拿出的那一堆 · 金色表示正面朝上',svg(coins(x,4,13)+coins(x,y,63,true)+label(307,30,'翻前 4 枚正面','middle','#ecf5ff',16)+label(307,75,'翻后 '+y+' 枚正面','middle',gold,16)+label(205,116,'留在原地的另一堆，正面恒为 9 枚','middle',mint,16),408,127));
 }
 if(key==='3-11'){
  const yy=151-67*x,xx=24+67*x;
  let s='<path d="M24 151H158V17Z" fill="#245a6b" stroke="#86e7d4" stroke-width="2"/>';
  s+=line(24,151,24,10)+line(24,151,181,151)+line(24,yy,xx,yy,'#a2c7e6',1.5,'4 3');
  s+=line(xx,yy,158,yy,gold,4)+dot(xx,yy,4,gold)+dot(158,yy,4,gold);
  s+=label(12,157,'0')+label(158,170,'2')+label(12,21,'2')+label(40,16,'y')+label(180,170,'x');
  return strip('沿着三角帆移动金色横条',svg(s+label(299,48,'左端 x＝'+num(x),'middle',mint,17)+label(299,81,'右端 x＝2','middle','#e0ebf7',17)+label(299,118,'横条长 '+num(2-x),'middle',gold,20),416,178));
 }
 if(key==='3-12'){
  const rings=repeat(26,i=>{
   const r=(26-i)*2.9,heat=Math.exp(-2*(r/30)**2);
   return dot(100,84,r,'rgb('+Math.round(29+226*heat)+','+Math.round(52+183*heat)+','+Math.round(81+99*heat)+')');
  });
  const r=x*30;
  return strip('星云越靠外越暗，圈内的累计亮度仍在增加',svg(rings+`<circle cx="100" cy="84" r="${r}" fill="none" stroke="${gold}" stroke-width="2"/>`+line(100,84,100+r,84,gold,2)+dot(100,84,3,'#473329')+dot(100+r,84,3,gold)+label(292,53,'半径 '+num(x),'middle','#e0ebf7',17)+label(292,89,'圈内占 '+num(100*(1-Math.exp(-2*x*x)),7)+'%','middle',gold,18)+label(292,122,'周长 '+num(2*Math.PI*x,4),'middle',mint,16),406,169));
 }
 if(key==='3-21'){
  const X=90,Y=115,k=16,px=X+k*x,py=Y-2*k*x;
  let s=line(X-k*1.15,Y+2*k*1.15,X+k*3.3,Y-2*k*3.3,'#8cabcd',2,'4 3')+line(X,Y,X+5*k,Y,mint,3);
  s+=line(X,Y,px,py,gold,4)+line(px,py,X+5*k,Y,purple,3);
  if(Math.abs(x-1)<1e-8)s+='<path d="M102 91L110 95L114 87" fill="none" stroke="#f5f9ff" stroke-width="1.8"/>';
  s+=dot(X,Y,4,'#fff')+dot(X+5*k,Y,5,mint)+dot(px,py,5,gold)+label(170,137,'(5,0)','middle',mint,15);
  return strip('沿着虚线移动金点，让紫线最短',svg(s+label(305,36,'青色 · 原风速','middle',mint,16)+label(305,67,'金色 · 试选向量','middle',gold,16)+label(305,98,'紫色 · 剩余风速','middle',purple,16)+label(305,134,'剩余长度 '+num(Math.sqrt(y),4),'middle','#e0ebf7',17),414,164));
 }
 if(key==='3-23'){
  let s=line(30,159,207,159)+line(30,159,30,6)+line(30,159,192,159-57*x,mint,3);
  s+=[2,3,6].map((v,i)=>{
   const px=30+54*(i+1),py=159-19*v,fy=159-19*x*(i+1);
   return line(px,py,px,fy,gold,3)+dot(px,fy,3,mint)+dot(px,py,5,gold)+label(px,176,i+1);
  }).join('');
  return strip('青线是拟合直线，金色竖线是纵向误差',svg(s+label(14,164,'0')+label(14,50,'6')+label(307,54,'误差平方和','middle','#e0ebf7',17)+label(307,91,num(y,5),'middle',gold,23)+label(307,133,'最优斜率 13/7','middle',mint,16),410,185));
 }
 if(key==='3-25'){
  const pts=x?[[45,154],[97,50],[175,24],[123,128]]:[[45,154],[71,154],[71,128],[45,128]];
  const s=repeat(6,i=>line(45,154-26*i,175,154-26*i,'#365471',1)+line(45+26*i,24,45+26*i,154,'#365471',1))+
   `<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="#397a78" fill-opacity=".75" stroke="${mint}" stroke-width="2"/>`+
   line(...pts[0],...pts[1],gold,3)+line(...pts[0],...pts[3],purple,3)+dot(...pts[0],4,'#eef8ff')+dot(...pts[1],4,gold)+dot(...pts[3],4,purple);
  return strip('每个小格面积为 1，看看单位方块的形状',svg(s+label(291,49,x?'第一列 (2,4)':'第一列 (1,0)','middle',gold,16)+label(291,83,x?'第二列 (3,1)':'第二列 (0,1)','middle',purple,16)+label(291,125,x?'新面积 10':'原面积 1','middle',mint,19),406,170));
 }
 if(key==='3-35'){
  const t=x*Math.PI/180,px=36+95*Math.cos(t),py=119-95*Math.sin(t),cy=119-95*Math.tan(t);
  const s='<path d="M36 24A95 95 0 0 1 131 119" fill="none" stroke="#56829a" stroke-width="2"/>'+line(36,119,161,119)+line(36,119,36,10)+line(131,cy,131,119,purple,3)+line(36,119,131,cy,gold,3)+dot(36,119,4,mint)+dot(px,py,4,mint)+dot(131,cy,4,gold)+label(84,140,'1');
  return strip('单位圆上转动一根光线，延长到竖直切线',svg(s+label(281,44,'斜边 sec θ ≈ '+num(1/Math.cos(t),4),'middle',gold,16)+label(281,77,'竖边 tan θ ≈ '+num(Math.tan(t),4),'middle',purple,16)+label(281,114,'两边相加后再取对数','middle','#deeafb',16),412,151));
 }
 if(key==='3-36'){
  const h=20*Math.sqrt(Math.max(0,9-x*x)),cy=76-20*x;
  const s='<circle cx="90" cy="76" r="60" fill="#285067" stroke="#78dfcb" stroke-width="2"/>'+line(90,10,90,142,'#9cbbd4',1.5,'4 4')+line(90-h,cy,90+h,cy,gold,4)+dot(90+h,cy,3,gold)+dot(90-h,cy,3,gold)+
   `<rect x="${295-h}" y="${76-h}" width="${2*h}" height="${2*h}" stroke="${gold}" stroke-width="2" fill="#386c77"/>`+dot(295,76,3,mint);
  return strip('同一高度，两根圆管在各自方向上都截出等长的弦',svg(s+label(90,163,'高度 '+num(x)+' 米','middle',mint,16)+label(295,163,'截面边长 '+num(h/10,4)+' 米','middle',gold,16),410,175));
 }
 if(key==='3-39'||key==='3-72'){
  const angle=x*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle),unit=key.endsWith('-39'),px=102+67*c,py=90-67*s;
  let pic='<circle cx="102" cy="90" r="67" fill="#1b3856" stroke="#72afbd" stroke-width="2"/>'+line(22,90,182,90)+line(102,11,102,169);
  if(!unit)pic+=line(52,140,152,40,purple,2,'4 3')+line(52,40,152,140,purple,2,'4 3');
  pic+=line(px,90,px,py,mint,1.7,'4 3')+line(102,90,px,py,gold,3)+dot(px,py,5,gold)+dot(102,90,3,'#edf4fa')+label(186,95,'1')+label(102,15,unit?'i':'1');
  return strip(unit?'金点绕单位圆移动，朝正上方时就是 i':'虚线是两条特征方向，金色线段长度恒为 1',svg(pic+label(308,45,'角度 '+x+'°','middle',gold,18)+label(308,84,(unit?'实部 ':'横分量 ')+num(Math.abs(c)<1e-10?0:c,4),'middle',mint,16)+label(308,118,(unit?'虚部 ':'纵分量 ')+num(Math.abs(s)<1e-10?0:s,4),'middle',mint,16),410,179));
 }

 if(key==='4-1'){
  const ink=['#9bbdfa','#f7b476',purple,mint],names=['只有雾','只检修','两者都有','准点'];
  const qty=[30-x,20-x,x,50+x];
  const marks=repeat(100,i=>dot(19+(i%10)*14,14+Math.floor(i/10)*14,5.5,ink[i<30-x?0:i<50-2*x?1:i<50-x?2:3]));
  return strip('按 100 次出航折算 · 每点代表一次',svg(marks+repeat(4,i=>dot(215,25+i*35,7,ink[i])+label(235,31+i*35,names[i],'start',ink[i],17)+label(374,31+i*35,qty[i],'end',ink[i],18)),405,156));
 }
 if(key==='4-5'||key==='4-52'){
  const n=key==='4-5'?x:4,p=key==='4-5'?.5:x;
  const point=(r,a)=>[108+r*Math.sin(a),86-r*Math.cos(a)];
  const end=point(69,2*Math.PI*p);
  const arc='<path d="M108 86 L108 17 A69 69 0 0 1 '+end.join(' ')+' Z" fill="#195854" stroke="'+mint+'" stroke-width="2"/>';
  const spacing=2*69*Math.sin(Math.PI*p/n);
  const floats=repeat(n,i=>dot(...point(69,2*Math.PI*p*i/n),Math.min(i?4.6:6,.42*spacing),i?mint:gold));
  return strip('一种成功的布网位置 · 金点是起点',svg(dot(108,86,71,'#263f66')+arc+floats+label(292,54,n+' 个浮标','middle',gold,18)+label(292,87,'网宽 '+num(p*100,4)+'% 圆周','middle',mint,16)+label(292,119,'指定起点后，另 '+(n-1)+' 个入网'),408,170));
 }
 if(key==='4-9'){
  const sizes=[[1,1,1,1,1,1,1],[1,3,1,1,1],[3,1,3]][x];
  let k=0;
  const steps=repeat(8,i=>line(20+i*51,133-i*13,62+i*51,133-i*13,'#78a2c9',4)+label(41+i*51,154-i*13,i));
  const jumps=sizes.map(j=>{
   const a=41+k*51,b=133-k*13;k+=j;
   return '<path d="M'+a+' '+(b-6)+' q'+(25.5*j)+' '+(-24-13*j)+' '+(51*j)+' '+(-13*j)+'" fill="none" stroke="'+(j===3?gold:mint)+'" stroke-width="3"/>'+dot(41+k*51,127-k*13,4,j===3?gold:mint);
  }).join('');
  return strip('示例跳法 · 金色跳三级，绿色跳一级',svg(steps+jumps,430,162));
 }
 if(key==='4-20'){
  const rank=[[1,2,3],[1,3,2],[3,1,2]][x];
  return strip('按远近摆落点 · 数字是投掷顺序',svg(dot(103,84,78,'#32507b')+dot(103,84,53,'#456999')+dot(103,84,28,'#6a547c')+dot(103,84,6,'#fff2c0')+rank.map((v,i)=>{
   const [a,b]=[[122,84],[79,51],[65,137]][i],c=[gold,purple,mint][v-1];
   return dot(a,b,12,c)+label(a,b+5,v,'middle','#11253f',16)+label(290,51+i*39,['最近','居中','最远'][i]+'　 第 '+v+' 投','middle',c,17);
  }).join(''),410,171));
 }
 if(key==='4-29'){
  const start=x?5:2;
  const pos=(i,r=62)=>[106+r*Math.sin(Math.PI*i/4),88-r*Math.cos(Math.PI*i/4)];
  const spin=repeat(8,i=>{
   const [a,b]=pos(i);
   return dot(a,b,16,i>=6?'#e47b68':i===start?gold:'#386d7a')+label(a,b+5,i>=6?'辣':i===start?'起':'普','middle',i===start?'#19283d':'#fff6df',14);
  });
  const [a,b]=pos(start,38),[u,v]=pos(start+1,38);
  return strip('转盘示例 · 沿顺时针前进一格',svg(spin+line(a,b,u,v,gold,3)+dot(u,v,5,gold)+label(299,75,x?'跨入芥末区':'仍然安全','middle',x?'#ffac99':mint,19)+label(299,108,x?'危险起点只有这一个':'五个安全起点之一'),411,178));
 }
 if(key==='4-31'||key==='4-64'){
  const capacity=key==='4-31'?8:6;
  const boxes=repeat(capacity,i=>{
   const a=32+i*356/capacity,w=356/capacity-5;
   return '<rect x="'+a+'" y="13" width="'+w+'" height="40" rx="7" stroke="#79bde9" stroke-width="2" fill="'+(x>i?'#5ac6d1':'#203859')+'"/>'+label(a+w/2,39,i+1,'middle',x>i?'#133449':'#94b5d1',16);
  });
  return strip('冰仓里现有 '+x+' 箱 · 亮色表示有冰',svg(boxes+label(31,81,'空仓','start')+label(210,81,key==='4-31'?'增加和减少各一半':'增加 1/3，减少 2/3','middle',gold,16)+label(384,81,'满仓','end'),420,95));
 }
 if(key==='4-44'){
  const k=142*(1-x);
  return strip('前两杯水量的组合 · 绿色三角形不溢出',svg('<rect x="39" y="10" width="142" height="142" fill="#35466d" stroke="#91b8dc"/><polygon points="39,152 39,'+(152-k)+' '+(39+k)+',152" fill="#2e796f" stroke="'+mint+'" stroke-width="2"/>'+label(27,23,'1')+label(27,159,'0')+label(181,170,'1')+label(303,55,'剩余 '+num(1-x)+' 升','middle',gold,17)+label(303,92,'合格面积','middle',mint,15)+label(303,121,num(y),'middle',mint,19),410,178));
 }
 if(key==='5-24'){
  const zone=x===0?'M107 88 L107 12 A76 76 0 0 1 107 164 Z':'M107 88 L160.74 141.74 A76 76 0 0 1 107 164 Z';
  return strip('横轴是前三分钟增量，纵轴是后三分钟增量',svg(dot(107,88,76,'#253e60')+'<path d="'+zone+'" fill="#23776f" stroke="'+mint+'" stroke-width="2"/>'+line(21,88,193,88,'#7fadd1')+line(107,3,107,171,'#7fadd1')+line(48,29,166,147,gold,2,'4 3')+label(299,52,x?'x > 0 且 y < −x':'x > 0','middle',gold,18)+label(299,89,x?'45° / 360°':'180° / 360°','middle',mint,18)+label(299,124,'金色虚线为 y = −x'),414,177));
 }


 if(key==='6-8'){
  const arm=(a,k,price,col)=>line(90,69,250,a,col,1+6*k/100)+dot(250,a,24,col)+label(250,a+6,price,'middle','#132441',18)+label(298,a+6,k+'%','start',col,18);
  return strip('上涨和下跌各有多大机会？',svg(arm(30,x,30,mint)+arm(108,100-x,15,gold)+dot(90,69,26,purple)+label(90,75,20,'middle','#132441',18)+label(209,162,'股票均值 '+num(y)+'　存款 21','middle','#fff2c6',17),420,172));
 }
 if(key==='6-24'){
  const price=v=>40+(v-30)*8.5;
  return strip('43 和 57 保本，两个保本点之间的橙色区亏损',svg(line(40,63,380,63,mint,12)+line(price(43),63,price(57),63,'#ff9879',12)+[43,50,57].map(v=>line(price(v),51,price(v),75,'#ecf8ff',2)+label(price(v),98,v,'middle','#d5e3ff',16)).join('')+label(price(x),24,x,'middle',gold,18)+line(price(x),31,price(x),58,gold,2)+dot(price(x),63,7,gold)+label(210,129,'看跌收 '+Math.max(0,50-x)+'　看涨收 '+Math.max(0,x-50),'middle','#f0f9ff',18),420,142));
 }
 if(key==='6-26'){
  const u=42+(x-48)*84,v=113-86*y,w=x>50?27:113;
  return strip('绿线是数字券 · 金线是两张看涨组成的价差',svg(line(42,113,210,113,mint,4)+line(210,27,378,27,mint,4)+line(42,113,126,113,gold,2)+line(126,113,294,27,gold,3)+line(294,27,378,27,gold,2)+dot(210,27,6,mint)+dot(210,27,4,'#16284a')+dot(210,113,5,mint)+line(u,8,u,124,purple,2,'4 3')+dot(u,w,8,mint)+dot(u,v,5,gold)+label(22,32,'1')+label(22,118,'0')+repeat(5,i=>label(42+i*84,146,48+i,'middle','#dcecff',16)),420,153));
 }
 if(key==='6-68')return strip('同一笔钱分成 14 份 · 绿色归第一队',svg(repeat(14,i=>'<rect x="'+(9+i*29)+'" y="9" rx="5" width="24" height="32" fill="'+(i<x?mint:purple)+'"/>')+label(100,70,'第一队 '+x+' 份','middle',mint,18)+label(315,70,'第二队 '+(14-x)+' 份','middle',purple,18),420,82));
 if(key==='7-3'){
  const input=[2,2,4,4,4,9],result=[...new Set(input.slice(0,x))];
  const tape=(a,k,j)=>repeat(6,i=>{
   const cx=122+i*51,c=i===j?gold:i<a.length&&k===92?mint:'#334e70';
   return '<rect x="'+(cx-21)+'" y="'+(k-22)+'" width="42" height="42" rx="7" fill="'+c+'"/>'+label(cx,k+6,a[i]??'·','middle',c==='#334e70'?'#f7faff':'#12304c',19);
  });
  return strip('金色为当前读取位置，绿色为保留的货号',svg(label(49,37,'原序列','middle',gold,16)+tape(input,31,x-1)+label(49,98,'已写入','middle',mint,16)+tape(result,92,-1),420,122));
 }
 if(key==='7-8'){
  const cx=i=>50+i*80,yes=x===0||x===4;
  return strip('金色是最先选中的基准 · 关注第 3、第 7 箱',svg((yes?'<path d="M50 55Q210 -34 370 55" stroke="'+mint+'" stroke-width="3" fill="none"/>':line(cx(x),9,cx(x),106,'#ff9988',4,'5 4'))+repeat(5,i=>dot(cx(i),59,25,i===x?gold:yes||i<x?mint:purple)+label(cx(i),65,i+3,'middle','#17283d',19))+label(210,130,yes?'碰面！两端直接比较':'基准把两端分到不同组','middle',yes?mint:'#ffc8ae',18),420,142));
 }
 if(key==='7-15'){
  const a=[-3,5,-2,6,-8,4,2],begin=x===1?0:1;
  return strip('在第 '+x+' 天结束，最佳一段从第 '+(begin+1)+' 天开始',svg(repeat(7,i=>{
   const c=i>=begin&&i<x?mint:'#355071';
   return '<rect x="'+(9+i*58)+'" y="12" width="52" height="45" rx="6" fill="'+c+'"/>'+label(35+i*58,41,(a[i]>0?'+':'')+a[i],'middle',c===mint?'#182843':'#ebf5ff',19)+label(35+i*58,81,'第'+(i+1)+'天','middle','#d0e6ff',15);
  }),420,93));
 }
 if(key==='7-16'){
  const bits=(v,h)=>repeat(5,i=>{const on=(v>>(4-i))&1,cx=134+58*i;return dot(cx,h,17,on?mint:'#304a68')+label(cx,h+6,on,'middle',on?'#122744':'#dae7fd',17)});
  return strip(x?'同一列都为 1，最下面的灯才亮':'零要单独排除 · 此处只显示最低五位',svg(label(58,29,'n','middle',gold,17)+bits(x,23)+label(58,72,'n − 1','middle',gold,17)+bits(x-1,66)+line(24,92,399,92)+label(58,125,'按位与','middle',gold,17)+bits(y,119),420,144));
 }
 if(key==='7-50'){
  return strip('由右向左 · 金灯的权重才会计入编号',svg(repeat(10,i=>{
   const j=10-i,cx=30+i*40,on=[1,4,7,9].includes(j),known=j<=x;
   return label(cx,18,j,'middle',j===x?gold:'#ccdef1',15)+dot(cx,47,15,!known?'#203451':on?gold:'#476785')+label(cx,53,known?Number(on):'·','middle',known&&on?'#152641':'#ecf7ff',17)+label(cx,89,2**(j-1),'middle',on&&known?gold:'#9db5d1',15);
  })+label(210,123,'上排是灯号，下排是权重','middle','#dfeeff',16),420,136));
 }
 if(key==='7-61'){
  const pos=n=>[13+Math.min(11,19-n)*21,8+Math.min(7,n-1)*21];
  let cells=repeat(96,i=>'<rect x="'+(13+i%12*21)+'" y="'+(8+Math.floor(i/12)*21)+'" width="18" height="18" fill="'+(i===84?gold:'#304d70')+'" rx="3"/>');
  cells+=repeat(x,i=>{const [u,v]=pos(i+1);return dot(u+9,v+9,i+1===x?8:4,i+1===x?purple:mint)});
  return strip('沿绿点前进 · 金色目标在左下角',svg(cells+label(341,45,'第 '+Math.min(x,8)+' 行','middle',mint,17)+label(341,76,'第 '+Math.min(12,20-x)+' 列','middle',mint,17)+label(341,114,'当前 '+y,'middle',purple,17)+label(341,146,x===19?'已找到':x<8?'向下 ↓':'← 向左','middle',gold,18),420,184));
 }
 return '';
}
})();
/* Collectible medals. Solved questions always come from the original save.
   Learning actions use a separate record. Opening a lesson never checks an answer. */
(() => {
'use strict';
const storageKey='quant-cat.medals.v1';
let bank,progress,showDialog,jump;
const explored=new Set();
let drawn=false,repaired=false,equipped=-1,persisted=true;
let known=[],refreshGallery;
const medals=[
 ['橘港新星','完成入职大厅'],['黑帆船长','完成海盗码头'],['追星学者','完成星盘学院'],
 ['鱼市神算','完成概率鱼市'],['守灯人','完成潮汐灯塔'],['金秤掌柜','完成期权交易所'],['机房小天才','完成算法机房'],
 ['扬帆啦','答对任意一道题'],['百题飞鱼','答对 100 道不同的题'],['七海之冠','在七座岛各操作一次互动讲解'],
 ['线索猎手','动手探索 10 道不同的题'],['实验室长','完成全部 6 个实验室挑战'],['猫爪笔记','在画板上写下第一笔'],
 ['漂亮翻盘','重新进入一道错题，没看讲解就一次答对'],['满载而归','完成一次三题寻宝'],['量化大师','答对全部 464 道题']
];
const order=[7,12,10,13,0,1,2,3,4,5,6,14,11,8,9,15];
const badge=i=>`<i class="pinArt" style="--bx:${(i%4)*100/3}%;--by:${Math.floor(i/4)*100/3}%" aria-hidden="true"></i>`;
function load(){
 try{
  const raw=JSON.parse(localStorage.getItem(storageKey))||{};
  drawn=drawn||raw.drawn===true;repaired=repaired||raw.repaired===true;
  if(Number.isInteger(raw.equipped))equipped=raw.equipped;
  if(Array.isArray(raw.explored)){
   const allowed=new Set(bank.map(q=>q.key));
   for(const key of raw.explored)if(allowed.has(key))explored.add(key);
  }
 }catch{}
}
function save(changeBadge=false){
 try{
  // Do not discard a second tab's badges or explored questions.
  const choice=equipped;
  load();
  if(changeBadge)equipped=choice;
  localStorage.setItem(storageKey,JSON.stringify({drawn,repaired,equipped,explored:[...explored]}));
  persisted=true;
 }catch{persisted=false}
}
function totals(){
 const done=new Set(progress.won);
 const islands=new Set([...explored].map(k=>k.split('-')[0]));
 const chapter=Array.from({length:7},()=>[0,0]);
 for(const q of bank){
  chapter[q.ch-1][1]++;
  if(done.has(q.key))chapter[q.ch-1][0]++;
 }
 return [...chapter,[done.size,1],[done.size,100],[islands.size,7],[explored.size,10],[progress.labs.length,6],
    [Number(drawn),1],[Number(repaired),1],[progress.treasures,1],[done.size,bank.length]];
}
function update(silent=false){
 if(!bank)return;
 const unlocked=totals().map(([v,n])=>v>=n);
 const earned=!silent&&unlocked.some((v,i)=>v&&!known[i]);
 known=unlocked;
 if(!known[equipped])equipped=-1;
 const n=known.filter(Boolean).length;
 const button=document.querySelector('#medalCase');
 button.innerHTML=badge(equipped<0?15:equipped)+'<span>成就<small>'+n+'/16</small></span>';
 button.title=(equipped<0?'我的成就':'佩戴中 · '+medals[equipped][0])+' · 已获得 '+n+' 枚';
 if(silent)refreshGallery?.();
 else if(earned)button.querySelector('.pinArt')?.classList.add('pinEarned');
}
function event(kind,key){
 if(!bank)return;
 if(kind==='explore'){
  if(explored.has(key)||!bank.some(q=>q.key===key))return;
  explored.add(key);
 }else if(kind==='ink'&&!drawn)drawn=true;
 else if(kind==='repair'&&!repaired)repaired=true;
 else return;
 save();update();
}
window.addEventListener?.('storage',e=>{
 if(e.key===storageKey&&bank){load();update(true)}
});
function gallery(){
 const d=showDialog('橘港成就馆','trophyRoom','<div class="caseContents"></div>');
 const body=d.querySelector('.caseContents');
 const available=()=>bank.filter(q=>!explored.has(q.key)&&window.CatDifficulty?.allows(q.key)!==false);
 let selected=equipped>=0?equipped:order.find(i=>known[i])??7;
 let filter='all';
 function render(){
  const counts=totals(),n=known.filter(Boolean).length;
  const still=available();
  const open=known[selected],pair=counts[selected],active=equipped===selected;
  const rate=v=>Math.min(100,v[0]*100/v[1]);
  const shown=order.filter(i=>filter==='all'||known[i]===(filter==='lit'));
  body.innerHTML=`<section class="pinProfile">
   <div class="pinHero ${open?'':'dimmed'}">${badge(selected)}</div>
   <div class="pinDesc"><div class="pinRank">已获得 ${n} / 16　·　${active?'佩戴中':open?'已解锁':'未解锁'}</div>
    <h3>${medals[selected][0]}</h3><p>${medals[selected][1]}</p>
    <div class="pinMeter"><i style="width:${rate(pair)}%"></i></div>
    <small>${Math.min(pair[0],pair[1])} / ${pair[1]}</small>
    ${open?'<button class="studyGo" data-wear>'+(active?'摘下徽章':'佩戴徽章')+'</button>':''}
   </div></section>
   <div class="pinTrip"><div><b>互动足迹　${explored.size} / ${bank.length}</b><div class="islandProgress">${counts.slice(0,7).map((_,i)=>{
    const a=bank.filter(q=>q.ch===i+1),v=a.filter(q=>explored.has(q.key)).length;
    return '<i class="'+(v===a.length?'allLit':v?'someLit':'')+'" title="第 '+(i+1)+' 章 · '+v+' / '+a.length+'">'+(i+1)+'</i>';
   }).join('')}</div></div>
   ${still.length?'<button data-try>探索新题 →</button>':explored.size===bank.length?'<strong>全图鉴完成！</strong>':'<strong>这组题已探索</strong>'}</div>
   ${window.CatManga?.cardButton()||''}
   ${window.CatPuzzle?.door()||''}
   ${window.CatTrail?.door()||''}
   ${window.CatZoom?.door()||''}
   ${window.CatLens?.door()||''}
   <div class="pinFilters">${[['all','全部'],['lit','已点亮'],['off','待解锁']].map(([id,name])=>'<button data-filter="'+id+'" aria-pressed="'+(filter===id)+'">'+name+'</button>').join('')}</div>
   <div class="pinGrid">${shown.map(i=>`<button data-pin="${i}" class="${known[i]?'':'dimmed'}" aria-pressed="${i===selected}" aria-label="${medals[i][0]}，${known[i]?'已获得':'未解锁'}">${badge(i)}<b>${medals[i][0]}</b><span>${i===equipped?'★ 佩戴中':known[i]?'✓ 已获得':Math.min(counts[i][0],counts[i][1])+' / '+counts[i][1]}</span></button>`).join('')}</div>
   ${shown.length?'':'<p class="pinHelp">'+(filter==='lit'?'先答对一题，拿到第一枚徽章吧。':'16 枚徽章已经集齐！')+'</p>'}
   ${persisted?'':'<p role="status" class="pinHelp">当前浏览器无法保存新成就。</p>'}`;
 }
 refreshGallery=render;
 d.addEventListener('close',()=>{if(refreshGallery===render)refreshGallery=null},{once:true});
 body.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-zoom-album')){window.CatZoom.open();return;}
  if(b.hasAttribute('data-l-album')){window.CatLens.open('',b);return;}
  if(b.hasAttribute('data-open-album')){window.CatManga?.album();return;}
  if(b.hasAttribute('data-trail-album')){window.CatTrail.album();return;}
  if(b.hasAttribute('data-puzzle-album')){window.CatPuzzle.album();return;}
  if(b.hasAttribute('data-try')){
   const fresh=available();
   const touched=new Set([...explored].map(k=>Number(k.split('-')[0])));
   const first=fresh.find(q=>q.key===progress.last)||fresh.find(q=>!touched.has(q.ch)&&!progress.won.includes(q.key))||fresh.find(q=>!progress.won.includes(q.key))||fresh[0];
   d.close();if(first)jump(first.key);return;
  }
  if(b.hasAttribute('data-wear')){
   if(!known[selected])return;
   equipped=equipped===selected?-1:selected;save(true);update(true);
  }else if(b.dataset.filter){
   filter=b.dataset.filter;
   selected=order.find(i=>filter==='all'||known[i]===(filter==='lit'))??selected;
  }else if(b.dataset.pin!=null)selected=Number(b.dataset.pin);
  render();d.scrollTop=0;
  body.querySelector(b.dataset.filter?'[data-filter="'+filter+'"]':b.hasAttribute('data-wear')?'[data-wear]':'[data-pin="'+selected+'"]')?.focus({preventScroll:true});
 };
 render();
}
function start(questions,state,pop,go){
 bank=questions;progress=state;showDialog=pop;jump=go;load();update(true);
 document.querySelector('#medalCase').onclick=gallery;
}
window.CatMedals={start,update,event,seen:key=>explored.has(key)};
})();

