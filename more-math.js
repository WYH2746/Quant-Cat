// Chapter 3: every exercise redraws from the player's own choices.
(()=>{
'use strict';
const games=window.CatGames;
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
function selfPower(root,q,kit){
 const chain=q.key==='3-31',base=chain?Math.exp(2):2;
 bench(root,kit,[['一起移动',0,['只动底数','只动指数','一起动']],['步长 h',2,['0.001','0.01','0.1','0.5']]],(mode,i)=>{
  const h=[.001,.01,.1,.5][i],u=chain?Math.log(base+h):base+h;
  const power=(mode===1?2:u)**(mode===0?2:u),delta=power-4;
  const boxes=[mode===1?2:u,mode===0?2:u].map((v,j)=>rect(19+114*j,28-24*j,102,36,[mint,amber][j],.2)+label(70+114*j,51-24*j,(j?'指数 ':'底数 ')+dec(v,5),[mint,amber][j])).join('');
  return result(chart(boxes+pilot(kit,4,244,26,32)+line(18,79,262,79)+rect(18,73,244*delta/6,12,mint)+dot(18+244*delta/6,79,5,amber),92),
   (chain?'x＝e²＋h，':'x＝2＋h，')+'h＝'+h+'。'+'<br>读数增加 '+dec(delta,6)+'，除以 h 得 '+dec(delta/h,5)+'。');
 });
}
games.register('3-1','把底数和指数分开动',selfPower);
games.register('3-31','换刻度看变化率',selfPower);

function strips(root,q,kit){
 const [a,b,fn,unit]=({
  '3-5':[0,1,x=>x*Math.exp(x),'光能'],
  '3-6':[0,2,x=>2*x/(1+x*x),'吨'],
  '3-34':[1,Math.E,Math.log,'克'],
  '3-35':[0,Math.PI/4,x=>1/Math.cos(x),'光能']
 })[q.key];
 const individual=new Map();
 let preset=0,parts=0,last=0;
 const scale=92/Math.max(...seq(101,i=>fn(a+(b-a)*i/100)));
 bench(root,kit,[['等分',4,2,60,1,' 段'],['取样位置',0,['左端','中点','右端']]],(n,which)=>{
  if(which>=0||n!==parts){
   if(which>=0){individual.clear();preset=which}
   else if(parts!==n){
    const lastOffset=individual.get(last);
    last=Math.min(last,n-1);individual.clear();individual.set(last,lastOffset);
   }
   parts=n;
  }
  const w=(b-a)/n;let sum=0;
  const blocks=seq(n,i=>{
   const point=individual.get(i)??preset/2;
   const x=a+w*(i+point),h=fn(x);sum+=w*h;
   return rect(8+264*i/n,100-scale*h,264/n-.8,h*scale,i%2?mint:blue,.45)+dot(8+264*(i+point)/n,100-scale*h,individual.has(i)?4:2.7,individual.has(i)?pink:mint);
  }).join('');
  return result(chart(line(8,100,272,100)+blocks+trace(t=>[8+264*t,100-scale*fn(a+(b-a)*t)])),
   (individual.size?'第 '+(last+1)+' 段取样于 '+dec(a+w*(last+individual.get(last)),4):'每段宽约 '+dec(w,4))+(q.key==='3-35'?' 弧度':'')+'，'+n+' 段合计约 '+dec(sum,5)+' '+unit+'。');
 },(x,y,[n])=>{
  const at=Math.min(n,Math.max(0,(x-8)*n/264));
  last=Math.min(n-1,Math.floor(at));
  individual.set(last,at-last);
  return {1:-1};
 });
}
games.register('3-5','沿水道分段收光',strips);
games.register('3-6','给堤坝分段称重',strips);
games.register('3-34','分段收集灯沙',strips);
games.register('3-35','把转角切成小段',strips);

function positiveOnly(root,q,kit){
 // Deterministic midpoint quadrature across the visible part of the bell.
 const samples=seq(1600,i=>{const x=(i-799.5)/160;return [x,Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)/160]});
 bench(root,kit,[['只留 Z 大于',-1,-2,2,.1],['平均方法',0,['除以全部条数','除以保留条数']]],(cut,kept)=>{
  let s=0,p=0;
  for(const [x,w] of samples)if(x>cut){p+=w;s+=x*w}
  const mean=s/(kept?p:1),mark=140+mean*40;
  const hist=seq(70,i=>{const x=(i-34.5)/10,h=76*Math.exp(-x*x/2);return rect(i*4,98-h,3.4,h,x>cut?mint:'#415975')}).join('');
  return result(chart(hist+line(140+40*cut,17,140+40*cut,99,blue,2)+line(mark,18,mark,100,amber,2)+label(mark,13,dec(mean,4),amber)),
   '留下约 '+dec(p*100,1)+'%。'+(kept?'只算留下的记录':'把被删的记录按 0 计入')+'，均值约 '+dec(mean,4)+'。');
 },x=>({0:(x-140)/40}));
}
games.register('3-9','筛选顺风记录',positiveOnly);
function sail(root,q,kit){
 bench(root,kit,[['切成',4,2,40,1,' 层'],['选中帆高',25,0,100,1,'%']],(n,pos)=>{
  const w=2/n,j=Math.min(n-1,Math.floor(pos*n/100)),at=(j+.5)*w;
  let sum=0;
  const bands=seq(n,i=>{
   const y=(i+.5)*w;sum+=w*y*(2-y);
   return rect(32+60*y,126-(i+1)*60*w,(2-y)*60,60*w-.5,i===j?amber:mint,i===j?1:.18+y*.38);
  }).join('');
  return result(chart(bands+pilot(kit,0,36,10,32)+line(32,126,152,6)+line(152,6,152,126)+line(32,126,152,126)+label(216,38,'第 '+(j+1)+' 层',amber)+label(216,65,'宽 '+dec(2-at))+label(216,90,'密度 '+dec(at)),134),
   '按每层中点估算，这层重 '+dec(w*at*(2-at),5)+'，整张帆重 '+dec(sum,5)+'。');
 },(x,y)=>({1:(126-y)/1.2}));
}
games.register('3-11','给三角帆切片称重',sail);
function rings(root,q,kit){
 bench(root,kit,[['圆环内半径',0,0,1.8,.05],['环宽',.2,.05,.5,.05]],(a,w)=>{
  const b=a+w,area=Math.PI*(b*b-a*a),flux=Math.PI/2*(Math.exp(-2*a*a)-Math.exp(-2*b*b));
  const cloud=seq(32,i=>dot(76,72,64-i*2,blue,.27*Math.exp(-2*((64-i*2)/30)**2))).join('');
  return result(chart(cloud+'<circle cx="76" cy="72" r="'+(a+b)*15+'" stroke="'+amber+'" stroke-width="'+w*30+'" opacity=".74" fill="none"/>'+pilot(kit,3,198,4,26)+label(211,43,'环面积 '+dec(area))+label(211,70,'内缘亮度 '+dec(Math.exp(-2*a*a)))+label(211,96,'外缘亮度 '+dec(Math.exp(-2*b*b))),144),
   '这一圈贡献的亮度约为 '+dec(flux,5)+'。');
 },(x,y)=>({0:Math.hypot(x-76,y-72)/30}));
}
games.register('3-12','圈出星云的光',rings);

function water(root,q,kit){
 const tank=q.key==='3-18',rate=tank?(t,y)=>6-2*y:(t,y)=>-4*t*y;
 bench(root,kit,[['起始'+(tank?'水量':'密度'),tank?1:2,0,6,.5],['经过时间',.5,0,2,.05]],(start,t)=>{
  const at=tank?u=>3+(start-3)*Math.exp(-2*u):u=>start*Math.exp(-2*u*u);
  const y=at(t),dy=rate(t,y);
  const art=rect(10,6,69,92,'#26466a')+rect(10,98-15*y,69,15*y,tank?blue:mint,.75)+
   (tank?line(8,53,82,53,amber,2):seq(Math.round(y*6),i=>dot(17+i%6*11,91-Math.floor(i/6)*15,3,amber)).join(''))+
   line(99,98,272,98)+line(99,8,99,98)+trace(u=>[99+173*u,98-at(2*u)*15],mint)+dot(99+86.5*t,98-15*y,5,amber);
  return result(chart(art),(tank?'水量 ':'密度 ')+dec(y,4)+'，'+(tank?'净流入速度 ':'密度变化率 ')+dec(dy,4)+'。'+(start===(tank?0:3)?'起点符合题意。':''));
 },(x,y)=>x<91?{0:(98-y)/15}:{1:2*(x-99)/173});
}
games.register('3-18','调水量找平衡',water);
games.register('3-44','改变鱼群的起始密度',water);

function fitSpring(root,q,kit){
 const twin=q.key==='3-67';
 bench(root,kit,[['系数 A',1,-3,4],['系数 B',1,-3,4]],(a,b)=>{
  const f=t=>Math.exp(-2*t)*(a+b*(twin?Math.exp(-t):t));
  const pos=twin?a+b:a,speed=twin?-2*a-3*b:b-2*a;
  const scale=49/Math.max(1,...seq(101,i=>Math.abs(f(3*i/100))));
  return result('<div class="mmFormula">'+(twin?'A exp(−2t) ＋ B exp(−3t)':'(A ＋ Bt) exp(−2t)')+'</div>'+
   chart(line(10,56,272,56)+trace(t=>[10+260*t,56-f(3*t)*scale],blue)+dot(10,56-pos*scale,4,amber),112),
   '起点 '+dec(pos)+'，初速 '+dec(speed)+'。'+(pos===(twin?1:0)&&speed===(twin?0:1)?'两项都吻合。':''),pos===(twin?1:0)&&speed===(twin?0:1));
 });
}
games.register('3-19','调出指针的初始速度',fitSpring);
games.register('3-67','调两种衰减的比例',fitSpring);
function wave(root,q,kit){
 bench(root,kit,[['试探形式',0,['A sin t','At sin t','At cos t']],['系数 A',1,-1,1,.1]],(mode,a)=>{
  const value=x=>mode===0?0:mode===1?2*a*Math.cos(x):-2*a*Math.sin(x);
  const ok=mode===1&&a===.5;
  return result(chart(line(6,50,274,50)+trace(t=>[6+t*268,50-22*Math.cos(10*t)],amber)+trace(t=>[6+t*268,50-22*value(10*t)],blue)+seq(11,i=>dot(6+26.8*i,50-22*Math.cos(i),2.4,amber)).join('')+label(76,110,'目标 cos t',amber)+label(202,110,'代入 y″＋y',blue),116),
   ok?'两条曲线重合。':'代入后得到 '+(mode===0||!a?'0':mode===1?dec(2*a)+' cos t':dec(-2*a)+' sin t')+'。',ok);
 });
}
games.register('3-20','让波浪和外力对齐',wave);
function mast(root,q,kit){
 const wind=q.key==='3-48';
 const knobs=wind?[['恒定偏移 c',0,-2,5,.5],['起始摆幅',2,.5,3,.5]]:[['衰减率 a',.5,0,2,.25],['角频率 b',1,0,4,.25]];
 bench(root,kit,knobs,(x,y)=>{
  const center=wind?x:0,amp=wind?y:1,a=wind?1:x,b=wind?2:y;
  const pos=t=>center+amp*Math.exp(-a*t)*Math.cos(b*t);
  const map=v=>wind?74-v*9:53-v*45;
  const ok=wind?5*x===15:a===1&&b===2;
  return result((wind?'':'<div class="mmFormula">试 y＝exp(−at) cos(bt)</div>')+
   chart(line(8,map(center),272,map(center),blue)+trace(u=>[8+264*u,map(pos(6*u))])+trace(u=>[8+264*u,map(center-amp*Math.exp(-a*6*u))],mint),wind?124:106),
   wind?'把 H(t) 整体平移后，方程左边变成 '+dec(5*x)+'。':ok?'把 r＝−a＋bi 代入 r²＋2r＋5，恰好得零。':'取 r＝−a＋bi，r²＋2r＋5＝'+dec(a*a-b*b-2*a+5)+(2*b*(1-a)>=0?'＋':'')+dec(2*b*(1-a))+'i。',ok);
 });
}
games.register('3-47','调出桅杆的摆动',mast);
games.register('3-48','找恒风下的新平衡点',mast);

function tidal(root,q,kit){
 bench(root,kit,[['仪器数',3,2,5,1,' 台'],['共同相关系数 ρ',0,-1,1,.05]],(n,r)=>{
  const v=n+n*(n-1)*r;
  const cells=seq(n,i=>seq(n,j=>{
   const dx=25+(5-n)*11+i*22,dy=3+(5-n)*11+j*22;
   return rect(dx,dy,20,20,i===j?amber:r<0?pink:blue,i===j?1:.55+.45*Math.abs(r))+label(dx+10,dy+15,i===j?'1':'ρ','#142840');
  }).join('')).join('');
  return result(chart(cells+label(210,30,'求和后的方差')+label(210,59,n+'＋'+n*(n-1)+'ρ')+label(210,86,'＝ '+dec(v),v<0?pink:mint),116),
   v<0?'方差不能为负。这组读数不可能出现。':!v?'和的方差为零，标准化后的读数总和恒为零。':'对角线给出 '+n+'，其余 '+n*(n-1)+' 项各给出 '+dec(r)+'。',!v);
 });
}
games.register('3-27','把三台仪器调到极限',tidal);

function pairMatrix(a,title,b,titleB,target=[],join='→'){
 const block=(m,x,word,t)=>label(x+49,15,word)+rect(x,23,98,65,'#203f62')+m.map((v,i)=>label(x+25+i%2*48,45+Math.floor(i/2)*30,dec(v,2),!t.length?amber:v===t[i]?mint:pink)).join('');
 return chart(block(a,15,title,[])+label(140,61,join)+block(b,167,titleB,target),96);
}
function cholesky(root,q,kit){
 bench(root,kit,[['首行 (c, 0) 的 c',1,1,4],['次行 (a, b) 的 a',0,-3,3],['正对角元 b',1,1,4]],(c,a,b)=>{
  const v=[c*c,c*a,c*a,a*a+b*b],target=[4,2,2,10];
  const ok=v.every((x,i)=>x===target[i]);
  return result(pairMatrix([c,0,a,b],'L',v,'LLᵀ',target),
   ok?'四个内积全部吻合。':c!==2?'首行的长度平方是 '+c*c+'，目标是 4。':c*a!==2?'两行的内积是 '+c*a+'，目标是 2。':'次行的长度平方是 '+(a*a+b*b)+'，目标是 10。',ok);
 });
}
games.register('3-30','拼出两行噪声系数',cholesky);

function plough(root,q,kit){
 bench(root,kit,[['出车前已下雪',1,.1,2,.01,' 小时'],['清雪能力 k',5,2,12,.1]],(a,k)=>{
  const d1=k*Math.log1p(1/a),d2=k*Math.log1p(1/(a+1));
  const scale=177/Math.max(7,d1,d2);
  const snow=[d1,d2].map((d,j)=>{
   const y=24+47*j,x=68+d*scale,finish=68+[6,3][j]*scale;
   return label(31,y+10,'第'+(j+1)+'小时')+rect(68,y,177,13,'#d9ecff')+rect(68,y,d*scale,13,blue)+
    line(finish,y-7,finish,y+20,amber,3)+pilot(kit,1,x-16,y-23,22)+rect(x-14,y-5,18,12,pink)+dot(x-10,y+8,4,'#18314a')+dot(x,y+8,4,'#18314a');
  }).join('');
  const ok=Math.abs(d1-6)<.05&&Math.abs(d2-3)<.05;
  return result(chart(snow,101),'前后两小时分别走了 '+dec(d1,2)+'、'+dec(d2,2)+' 千米。'+(ok?'两段都已接近目标。':'黄线分别是 6、3 千米。'),ok);
 },(x,y,[a,k])=>{
  const target=Math.max(.05,(x-68)/177*Math.max(7,k*Math.log1p(1/a)));
  return y<47?{0:1/Math.expm1(target/k)}:{1:target/Math.log1p(1/(a+1))};
 });
}
games.register('3-37','把两趟雪车开到黄线',plough);
function compound(root,q,kit){
 bench(root,kit,[['每季增长率',-10,-50,40,1,'%'],['季度数',4,2,12]],(r,n)=>{
  const x=r/100,a=(1+x)**n,b=1+n*x;
  const scale=86/(Math.max(1,a)-Math.min(0,b)),Y=z=>96-(z-Math.min(0,b))*scale;
  const marks=seq(n+1,i=>dot(10+260*i/n,Y((1+x)**i),3,amber)+dot(10+260*i/n,Y(1+i*x),2,mint)).join('');
  return result(chart(line(10,Y(0),270,Y(0))+trace(t=>[10+260*t,Y((1+x)**(t*n))])+line(10,Y(1),270,Y(b),mint,2)+marks+label(75,119,'复利 '+dec(a),amber)+label(207,119,'简单估算 '+dec(b),mint),126),
   '从 1 开始，过 '+n+' 季，两者相差 '+dec(a-b,5)+'。');
 });
}
games.register('3-40','让两种增长方式赛跑',compound);

function sensors(root,q,kit){
 bench(root,kit,[['误差方差',0,['方差都是 1','甲 1，乙 4']],['甲的权重',50,0,100,5,'%']],(mode,p)=>{
  const v=mode?4:1,w=p/100,ols=(1+v)/4,own=w*w+v*(1-w)**2;
  return result('<div class="mmFormula">两台仪器独立测量同一个量，误差均值为零。</div>'+bars(ols,own,'等权方差','你的方差'),
   '乙的权重为 '+(100-p)+'%。'+(Math.abs(ols-own)<1e-8?'两种估计的方差相同。':ols>own?'调整权重后，估计更稳定。':'等权估计更稳定。'),own<ols-1e-8);
 });
}
games.register('3-52','给两台仪器分配权重',sensors);
function cofactor(root,q,kit){
 const A=[[2,1,0],[1,3,2],[0,1,4]];
 const picked=new Set();
 root.classList.add('mmBoard');
 root.innerHTML='<div class="mmFormula">沿第一行展开，点列头取项</div><div class="mmGrid">'+A.flatMap((row,i)=>row.map((x,j)=>i?'<span>'+x+'</span>':'<button type="button" aria-pressed="false" data-col="'+j+'">'+x+'</button>')).join('')+'</div><div class="mmResult" aria-live="polite">还没有取项。</div>';
 const terms=A[0].map((entry,j)=>{
  const [x,y]=[0,1,2].filter(i=>i!==j);
  return (j%2?-1:1)*entry*(A[1][x]*A[2][y]-A[1][y]*A[2][x]);
 });
 root.onclick=e=>{
  const b=e.target.closest('[data-col]');if(!b)return;
  const j=+b.dataset.col;
  if(picked.has(j))picked.delete(j);else picked.add(j);
  for(const node of root.querySelectorAll('button'))node.setAttribute('aria-pressed',String(picked.has(+node.dataset.col)));
  for(const [i,cell]of root.querySelectorAll('.mmGrid span').entries())cell.classList.toggle('mmOut',i%3===j);
  const cols=[0,1,2].filter(i=>i!==j),[x,y]=cols;
  const calc=(j%2?'−':'＋')+A[0][j]+'×('+A[1][x]+'×'+A[2][y]+'−'+A[1][y]+'×'+A[2][x]+')';
  root.querySelector('.mmResult').innerHTML='第 '+(j+1)+' 项 '+calc+'<br>已选 '+picked.size+' 项，合计 '+dec([...picked].reduce((s,i)=>s+terms[i],0))+'。';
 };
}
games.register('3-53','自己选列展开行列式',cofactor);
function rotateNoise(root,q,kit){
 bench(root,kit,[['R 的右上角',1,-3,3],['乘法',0,['乘 R','乘 Rᵀ']]],(u,p)=>{
  const m=1+u*u,target=[1,u,u,m],actual=p?target:[m,u,u,1];
  return result('<div class="mmFormula">R 的两行是 (1, '+dec(u)+') 和 (0, 1)</div>'+pairMatrix(target,'目标 RᵀR',actual,'得到的协方差',target,'对比'),
   !u?'此时 R 是单位矩阵，两种做法都行。':p?'第一行的长度平方为 1，目标吻合。':'第一行的长度平方变成 '+m+'，目标却是 1。',!!u&&!!p);
 });
}
games.register('3-57','调上三角矩阵，比较乘法顺序',rotateNoise);
function ellipse(rx,ry,angle,c){
 return '<ellipse cx="140" cy="67" rx="'+rx+'" ry="'+ry+'" transform="rotate('+(-angle)+' 140 67)" fill="'+c+'" fill-opacity=".13" stroke="'+c+'" stroke-width="2"/>';
}
function directions(root,q,kit){
 bench(root,kit,[['第一轴放大',1,1,4,.5,' 倍'],['第二轴放大',1,1,4,.5,' 倍'],['旋转',0,0,90,15,'°']],(x,y,r)=>{
  const ok=x===2&&y===3&&r===45;
  return result(chart(line(72,67,208,67)+line(140,5,140,129)+ellipse(30,45,45,amber)+ellipse(x*15,y*15,r,blue)+label(33,18,'目标',amber)+label(245,18,'试造',blue),134),
   '主轴方差 '+dec(x*x)+'、'+dec(y*y)+'。'+(ok?'两道轮廓重合。':'目标方差是 4、9，目标转角 45°。'),ok);
 });
}
games.register('3-58','缩放再旋转，把浪圈对齐',directions);
function boat(root,q,kit){
 bench(root,kit,[['第一帧',1,0,4,.5,' 秒'],['间隔 h',2,['0.01','0.1','0.5','1','2']]],(t,i)=>{
  const h=[.01,.1,.5,1,2][i],s=x=>x*x+3*x,s0=s(t),s1=s(t+h);
  const px=x=>23+x*4.2;
  const ship=(x,y,c)=>'<path d="M'+(x-11)+' '+y+'h22l-5 7h-12z" fill="'+c+'"/>'+line(x,y,x,y-17,c,1.5)+'<path d="M'+x+' '+(y-17)+'l9 12h-9z" fill="'+c+'"/>';
  return result(chart(rect(2,2,13,90,amber,.5)+line(15,38,272,38)+line(15,80,272,80)+ship(px(s0),31,amber)+ship(px(s1),73,mint)+line(px(s0),45,px(s1),45,pink,3),94),
   '离岸 '+dec(s0)+' 米 → '+dec(s1,5)+' 米。<br>间隔 '+h+' 秒，平均速度 '+dec((s1-s0)/h)+' 米/秒。');
 },(x,y,[t])=>{
  const s=Math.max(0,(x-23)/4.2),at=Math.sqrt(2.25+s)-1.5;
  if(y<44)return {0:at};
  const h=[.01,.1,.5,1,2],diff=v=>Math.abs(v-(at-t));
  return {1:h.indexOf(h.reduce((m,v)=>diff(v)<diff(m)?v:m))};
 });
}
games.register('3-59','自己拍两帧航程',boat);

function peaks(root,q,kit){
 const f=x=>x*x*x-3*x;
 bench(root,kit,[['中心',0,['看 −1','看 ＋1']],['左右各走',.4,.1,1,.05]],(index,h)=>{
  const x=index?1:-1,X=t=>140+t*64,Y=t=>57-f(t)*21;
  const points=[x-h,x,x+h].map((t,i)=>dot(X(t),Y(t),5,i===1?amber:mint)).join('');
  return result(chart(line(5,57,275,57)+trace(t=>[X(4*t-2),Y(4*t-2)],blue)+points+line(X(x-h),Y(x-h),X(x+h),Y(x+h),mint),114),
   '从左到右的读数为 '+[x-h,x,x+h].map(t=>dec(f(t),4)).join('、')+'。');
 },(x,y)=>{
  const t=(x-140)/64;
  return {0:t<0?0:1,1:Math.abs(Math.abs(t)-1)};
 });
}
games.register('3-61','从驻点向两边探路',peaks);
function mirror(root,q,kit){
 bench(root,kit,[['固定 x',1,0,3,.5],['上下各移 h',.5,.05,1,.05]],(x,h)=>{
  const slope=y=>2*x*y+y**3,a=slope(1-h),b=slope(1+h);
  return result('<div class="mmFormula">横向斜率 2xy＋y³</div>'+bars(a,b,'y＝'+dec(1-h),'y＝'+dec(1+h)),
   '两处斜率相差 '+dec(b-a,5)+'，除以高度差 '+dec(2*h)+' 得 '+dec((b-a)/(2*h),5)+'。');
 });
}
games.register('3-62','用两根调节杆量斜率变化',mirror);

function signs(root,q,kit){
 const knobs=['Q 第一列','Q 第二列','R 第一行','R 第二行'];
 const s=[1,1,1,1];
 root.classList.add('mmBoard');
 root.innerHTML='<div class="mmWindow"></div><div class="mmFormula">点一行或一列变号</div><div class="mmPairs">'+knobs.map((k,i)=>'<button data-sign="'+i+'" type="button">'+k+'</button>').join('')+'</div>';
 function paint(){
  const [a,b,c,d]=s,ok=a*c===1&&b*d===1;
  for(const [i,el]of root.querySelectorAll('button').entries())el.setAttribute('aria-pressed',String(s[i]<0));
  root.querySelector('.mmWindow').innerHTML=result(pairMatrix([a,0,0,b],'Q',[2*c,c,0,3*d],'R',[],'×'),
   'QR 的两行是 ('+dec(2*a*c)+', '+dec(a*c)+')、(0, '+dec(3*b*d)+')。<br>'+(ok?'乘积和原来一样。':'乘积变了。'),ok&&s.some(x=>x<0));
 }
 root.onclick=e=>{const b=e.target.closest('[data-sign]');if(b){s[+b.dataset.sign]*=-1;paint()}};
 paint();
}
games.register('3-68','翻转罗盘，留住乘积',signs);
function faultyCov(root,q,kit){
 bench(root,kit,[['左上角 a',1,-2,2],['两个非对角元 b',0,-2,2],['右下角 c',1,-2,2]],(a,b,c)=>{
  const det=a*c-b*b,pass=a>=0&&det>=0,ok=pass&&c<0;
  return result(chart(label(72,27,a)+label(112,27,b)+label(72,60,b)+label(112,60,c)+line(49,7,49,73,blue,2)+line(135,7,135,73,blue,2)+label(205,28,'行列式 '+dec(det))+label(205,60,pass?'程序通过':'程序拦截',pass?mint:pink),80),
   ok?'漏检了！第二个变量的方差是 '+dec(c)+'，不能为负。':pass?'这组数据合法，试试能否让程序漏检。':'程序拦下了这组数据。',ok);
 });
}
games.register('3-73','找一个能骗过检查的矩阵',faultyCov);
function calibrate(root,q,kit){
 bench(root,kit,[['输入 x₁',0,-2,5],['输入 x₂',0,-2,5]],(a,b)=>{
  const u=3*a+b,v=4*b,z=2*u+v;
  const box=(x,n,k,y,c)=>rect(x,22,68,60,'#244566')+label(x+34,15,n)+label(x+34,45,k,c)+label(x+34,70,y,c);
  const ok=u===5&&z===18;
  return result(chart(box(2,'输入',a,b,blue)+label(88,54,'→')+box(106,'乘 U',u,v,amber)+label(192,54,'→')+box(210,'再乘 L',u,z,ok?mint:pink),90),
   ok?'两个输出都对上了。':'目标是 5 和 18。'+(u===5?'上格已对上。':z===18?'下格已对上。':''),ok);
 });
}
games.register('3-74','调两格输入，校准输出',calibrate);
function sizes(root,q,kit){
 bench(root,kit,[['U 的行数',2,1,5],['保留的方向数',1,1,4],['V 的行数',4,1,5]],(m,r,n)=>{
  const block=(x,u,v,name)=>label(x,15,name+' '+u+'×'+v)+seq(u,i=>seq(v,j=>rect(x-6*v+12*j,26+12*i,10,10,amber,name==='D'&&i!==j?.15:.65)).join('')).join('');
  const ok=m===4&&r===2&&n===2;
  return result(chart(block(47,m,r,'U')+block(140,r,r,'D')+block(233,n,r,'V'),92),
   'UDVᵀ 是 '+m+'×'+n+'。'+(r>Math.min(m,n)?'方向数超过可用维数。':ok?'大小和秩都吻合。':r!==2?'需要保留两个非零方向。':'目标是 4 行 2 列。'),ok);
 });
}
games.register('3-76','拼好三张矩阵的尺寸',sizes);
function bell(root,q,kit){
 bench(root,kit,[['横向方差',1,1,16],['纵向方差',1,1,16]],(a,b)=>{
  const area=Math.sqrt(a*b),peak=1/(2*Math.PI*area);
  return result(chart(ellipse(14*Math.sqrt(a),14*Math.sqrt(b),0,blue)+dot(140,67,3,amber)+label(35,16,'等高线',blue)+rect(221,10,21,114,'#294866')+rect(221,124-114/area,21,114/area,amber)+label(259,122,'峰高',amber),132),
   '标准差为 '+dec(Math.sqrt(a))+'、'+dec(Math.sqrt(b))+'，中心密度约 '+dec(peak,6)+'。');
 },(x,y)=>({0:((x-140)/14)**2,1:((y-67)/14)**2}));
}
games.register('3-77','调宽误差云，观察峰高',bell);
})();
