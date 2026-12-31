// Tiny hands-on experiments in the probability and algorithm chapters.
(()=>{
'use strict';
const games=window.CatGames;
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
function passage(root,q,kit){
 const n=q.n,clock=n===25||n===53,low=n===25?3:n===29?1:2,high=n===28?4:n===53?6:n===29?1:3;
 const sliders=n===25?[['a','两侧距离',1,6,3]]:n===53?[['a','上界',1,9,6],['b','下界距离',1,6,2]]:n===28?[['x','起点',-2,4,0,.5]]:[['mu','漂移',-1,1,.5,.25]];
 let trials=0,wins=0,ticks=0,path=[];
 lab(root,kit,sliders,[['one','走一趟'],['many','再跑 1000 趟']],(s,act)=>{
  const a=s.a??high,b=n===25?a:s.b??low,x=s.x??0,p=1/(1+Math.exp(-(s.mu??0)));
  const count=act==='many'?1000:act==='one'?1:0;
  if(!count){trials=wins=ticks=0;path=[x]}
  for(let i=0;i<count;i++){
   let y=x;if(!i)path=[x];
   while(y<a&&y>-b){y+=Math.random()<p ? .5 : -.5;ticks++;if(!i)path.push(y)}
   wins+=+(y===a);trials++;
  }
  const pos=v=>12+(a-v)*88/(a+b);
  const end=path.at(-1),pts=path.map((v,j)=>[39+244*j/Math.max(1,path.length-1),pos(v)]);
  const art=sketch(line(37,12,290,12,mint)+line(37,100,290,100,pink)+caption(18,18,'+'+a,mint)+caption(18,105,'−'+b,pink)+
   line(39,pos(x),287,pos(x),'#8aaeca',1)+curve(pts,gold)+dot(...pts.at(-1),end===a?mint:end===-b?pink:gold,5),115);
  const record=trials?(clock?trials+' 趟平均耗时 '+fmt(ticks*.25/trials):'先到 +'+a+'：'+wins+' / '+trials+' 趟（'+percent(wins/trials)+'）'):'';
  return [art,'用半格随机游走近似。'+(record|| (clock?'每步用时 ¼，碰线就停。':'先碰到上界算成功。'))];
 });
}
games.register('5-25','双线报警',passage);
games.register('5-28','哪盏灯先亮',passage);
games.register('5-29','顺风试航',passage);
games.register('5-53','两端停表',passage);
function cutoff(root,q,kit){
 const down=q.n===27;
 const chance=b=>down?b/(2+b):-Math.expm1(-b)/(Math.exp(3)-Math.exp(-b));
 lab(root,kit,[['b',down?'下界距离':'上界距离',1,down?50:12,1]],[],({b})=>{
  const p=chance(b),maximum=down?50:12,px=i=>18+i*260/maximum,py=v=>95-78*v/(down?1:.05);
  const art=sketch(line(18,11,18,95)+line(18,95,287,95)+curve(arr(maximum*5+1,i=>[px(i/5),py(chance(i/5))]))+
   line(px(b),py(p),px(b),95,gold)+dot(px(b),py(p),gold,5)+caption(148,114,(down?'先到 +2':'先到 −3')+' 的概率 '+percent(p)),122);
  return [art,down?'临时在 −'+b+' 加一条线。先碰到任意一条就停，平均要等 '+2*b+' 个时间单位。':'临时在 +'+b+' 加一条线。把它推远，先碰到 −3 的概率会涨多少？'];
 });
}
games.register('5-27','移走下方的停止线',cutoff);
games.register('5-30','放远顺风一侧的停止线',cutoff);
function commonTime(root,q,kit){
 const known=q.n===22;
 let noise=arr(5,roll);
 lab(root,kit,known?[['t','预测时刻',2,10,4],['h','已知潮位',-3,3,1.5,.5]]:[['s','第一枚章',1,10,2],['t','第二枚章',1,10,5]],known?[['sample','换一批潮位']]:[],(s,act)=>{
  if(act==='sample')noise=arr(5,roll);
  const x=t=>24+25*t;
  if(known){
   const dt=s.t-2,values=noise.map(z=>s.h+z*Math.sqrt(dt)),scale=41/Math.max(4,...values.map(Math.abs)),y=h=>54-h*scale;
   const art=line(16,y(0),288,y(0))+line(x(2),9,x(2),100)+line(x(s.t),9,x(s.t),100)+values.map(h=>line(x(2),y(s.h),x(s.t),y(h))+dot(x(s.t),y(h),mint)).join('')+
    line(x(2),y(s.h),x(s.t),y(s.h),gold,2.5)+dot(x(2),y(s.h),gold,5)+caption(150,118,'第 2 小时之后再过 '+dt+' 小时');
   return [sketch(art,125),'黄线是预测均值 '+fmt(s.h)+'。绿点是五次模拟读数，只有后 '+dt+' 小时会增加不确定性。'];
  }
  const a=Math.min(s.s,s.t),b=Math.max(s.s,s.t);
  return [sketch([s.s,s.t].map((t,i)=>line(x(0),20+37*i,x(t),20+37*i,gold,9)+line(x(0),20+37*i,x(a),20+37*i,mint,9)+caption(x(t),40+37*i,t+' 分')).join(''),83),
   '绿色的 '+a+' 分钟两次都经历了。其余 '+(b-a)+' 分钟只计一次。相关系数约 '+fmt(Math.sqrt(a/b),3)+'。'];
 },(x,y)=>[known?'t':y<41?'s':'t',(x-24)/25]);
}
games.register('5-22','从已知潮位再出发',commonTime);
games.register('5-64','重叠的潮时',commonTime);
function squareMeter(root,q,kit){
 lab(root,kit,[['x','潮位',-4,4,1,.25]],[['flip','换到相反潮位']],(s,a)=>{
  if(a==='flip')s.x=-s.x;
  const x=v=>150+31*v,y=v=>102-5.6*v*v;
  return [sketch(line(10,102,290,102)+line(150,6,150,109)+curve(arr(81,i=>[x(i/10-4),y(i/10-4)]),'#5598bf')+
   line(x(s.x),y(s.x),x(-s.x),y(s.x),gold)+dot(x(-s.x),y(s.x),gold,4)+dot(x(s.x),y(s.x),mint,6),112),
   '平方表显示 '+fmt(s.x**2,4)+'。正负潮位可以有同一个平方值。'];
 },x=>['x',(x-150)/31]);
}
games.register('5-23','潮位与平方表',squareMeter);
function sectors(root,q,kit){
 const seen=new Set();
 lab(root,kit,[['angle','方向 °',0,357.5,35,2.5]],[['turn','转 45°'],['draw','随机转']],(s,a)=>{
  if(a==='turn')s.angle=(s.angle+45)%360;
  if(a==='draw')s.angle=Math.floor(Math.random()*72)*5+2.5;
  const point=t=>[83+62*Math.cos(t*Math.PI/180),74-62*Math.sin(t*Math.PI/180)];
  const [u,v]=point(s.angle),x=(u-83)/62,y=(74-v)/62;
  const hit=x>1e-8&&x+y< -1e-8;
  if(s.angle%45)seen.add(Math.floor(s.angle/45));
  let chart='<circle cx="83" cy="74" r="62" fill="#1d4062"/>';
  for(let j=0;j<8;j++){
   const p=point(45*j),r=point(45*(j+1));
   if(seen.has(j))chart+='<path d="M83 74L'+p.join(' ')+' A62 62 0 0 0 '+r.join(' ')+'Z" fill="'+(j===6?'#237362':'#345881')+'"/>';
   chart+=line(83,74,...p);
  }
  chart+=line(83,74,u,v,gold,3)+dot(u,v,gold,5)+caption(219,35,'前段 '+fmt(x))+caption(219,63,'后段 '+fmt(y))+caption(219,91,'合计 '+fmt(x+y),hit?mint:gold)+caption(219,121,hit?'符合！':'未符合',hit?mint:pink);
  return [sketch(chart,148),'横轴是前段增量，纵轴是后段增量。转动指针，找出前段为正、合计为负的扇区。'];
 },(x,y)=>['angle',(Math.atan2(74-y,x-83)*180/Math.PI+360)%360]);
}
games.register('5-24','潮汐罗盘',sectors);
function magnifier(root,q,kit){
 const mul=q.n===31?t=>t:Math.sqrt;
 lab(root,kit,[['t','现在时刻',1,5,1],['b','当前潮位',-3,3,1,.5]],[['zero','潮位归零']],(s,a)=>{
  if(a==='zero')s.b=0;
  const now=s.b*mul(s.t),future=s.b*mul(s.t+1);
  const px=v=>150+124*v/Math.max(3,Math.abs(future));
  return [sketch(line(150,9,150,86)+line(150,22,px(now),22,gold,7)+dot(px(now),22,gold,5)+
   line(150,65,px(future),65,mint,7)+dot(px(future),65,mint,5)+caption(150,44,'当前读数 '+fmt(now),gold)+caption(150,87,'时刻 '+(s.t+1)+' 的预测值 '+fmt(future),mint)),
   '根据当前潮位预测，下一刻的潮位均值仍为 '+fmt(s.b)+'，但仪器的放大倍数从 '+fmt(mul(s.t))+' 变成了 '+fmt(mul(s.t+1))+'。'];
 });
}
games.register('5-31','调节时间放大镜',magnifier);
games.register('5-55','调节平方根刻度',magnifier);
function cubeMeter(root,q,kit){
 const fix=q.n===56;
 const inputs=[['b','潮位 B',-3,3,1,.5]];
 if(fix)inputs.push(['k','扣除系数 k',0,6,1,.5]);
 lab(root,kit,inputs,[['flip','潮位反向']],(s,a)=>{
  if(a==='flip')s.b=-s.b;
  // Symmetric increments of variance 1 have the same first three moments as N(0,1).
  const b=s.b,k=s.k??0,v=b**3,up=(b+1)**3,down=(b-1)**3,change=(up+down)/2-v-k*b;
  const scale=55/Math.max(1,up-v,v-down),y=z=>66-(z-v)*scale;
  return [sketch(line(55,66,255,66)+line(55,66,221,y(up),mint,3)+line(55,66,221,y(down),pink,3)+caption(29,71,fmt(v,3),gold)+caption(259,y(up)+4,fmt(up,3),mint)+caption(259,y(down)+4,fmt(down,3),pink)+dot(221,y((up+down)/2),gold,5),134),
   '潮位等概率升降 1，立方的平均变化是 '+fmt(3*b)+(fix?'。再减去 k×B，剩 '+fmt(change)+'。'+(k===3?'换个潮位也能抵消。':b===0?'再试一个非零潮位。':''):'。黄点是两个结果的平均。')];
 });
}
games.register('5-32','对称走一步',cubeMeter);
games.register('5-56','抵消立方漂移',cubeMeter);
function drift(root,q,kit){
 const dual=q.n===51;
 lab(root,kit,dual?[['a','平方项 a',0,3,0,.25],['b','指数项 b',2,6,3,.25]]:[['k','指数系数 k',-4,1,-1,.25]],[],s=>{
  const values=dual?[1-s.a,4.5-s.b]:[s.k,s.k*s.k/2,s.k+s.k*s.k/2];
  const labels=dual?['平方表','指数表']:['顺流','波动','合计'];
  const art=values.map((v,i)=>{
   const y=i*36+19,x=154+v*(dual?31:12);
   return caption(34,y+5,labels[i])+line(154,y-14,154,y+14)+line(154,y,x,y,v<0?pink:mint,5)+dot(x,y,gold,4)+caption(273,y+5,fmt(v,5));
  }).join('');
  const ok=dual?values.every(v=>v===0):s.k===-2;
  return [sketch(art,values.length*36+2),ok?'零点对齐，平均漂移消失了。':dual?'把两个漂移调到零。指数表显示每单位读数的漂移。':s.k===0?'读数恒为 1，分不清两个终点。':'两项都按每单位读数计算。试着让它们正好抵消。'];
 });
}
games.register('5-51','同时调平两台仪表',drift);
games.register('5-65','用波动抵消漂移',drift);
function generator(root,q,kit){
 let mode='repeat',sample=[];
 lab(root,kit,[],[['repeat','复用同一个数'],['fresh','每段独立抽'],['again','重抽']],(_,a)=>{
  if(a&&a!=='again')mode=a;
  if(!a||a==='again')sample=arr(7,()=>arr(6,roll));
  const paths=sample.map(row=>{
   let h=0;
   return [0,...row.map((v,i)=>mode==='repeat'?row[0]*Math.sqrt(i+1):(h+=v))];
  });
  const m=Math.max(1,...paths.flat().map(Math.abs));
  return [sketch(line(10,60,287,60)+paths.map((path,i)=>curve(path.map((v,t)=>[12+45*t,60-v*53/m]),[mint,gold,pink,'#8bb6ff'][i%4])).join(''),120),
   mode==='repeat'?'这里用 √t × Z。单看每个时刻都对，但第一次的方向决定了后面每一步。':'每一段都重新抽标准正态数，再累加。上一步涨，下一步也能跌。',mode];
 });
}
games.register('5-50','潮位发生器验收',generator);
function recursion(root,q,kit){
 const four=q.n===59;
 let type=four?'four':'linear';
 const buttons=four?[['down','展开一层'],['up','合上一层']]:[['one','每次 1 步'],['linear','每次 n 步'],['square','每次 n² 步']];
 let open=1;
 lab(root,kit,[['k','规模 2 的指数',1,7,4]],buttons,({k},act)=>{
  if(!four&&act)type=act;
  if(four)open=Math.max(0,Math.min(k,open+(act==='down'?1:act==='up'?-1:0)));
  const list=arr((four?open:k)+1,i=>{
   const size=2**(k-i),num=(four?4:2)**i;
   const cost=i===k?1:four?size*size*(k-i):type==='one'?1:type==='linear'?size:size*size;
   return [num+'×'+size,num*cost,i===k?gold:mint];
  });
  const total=list.reduce((z,r)=>z+r[1],0);
  return ['<div class="dnHeads">任务数 × 规模<span>本层步数</span></div>'+bars(list),
   'n = '+2**k+'，'+(four&&open<k?'已展开部分共 ':'全树共 ')+total+' 步。'+(four&&open<k?'还有 '+(k-open)+' 层。':'金色是最小任务。'),four?null:type,[open===k?'down':'',open===0?'up':'']];
 });
}
games.register('7-36','换一种合并成本',recursion);
games.register('7-59','展开四叉任务树',recursion);
function fib(root,q,kit){
 if(q.n===14){
  const calls=[1,1];for(let i=2;i<23;i++)calls.push(calls[i-1]+calls[i-2]+1);
  lab(root,kit,[['n','当前下标 n',2,21,3]],[['next','向后一项']],(s,a)=>{
   if(a==='next'&&s.n<21)s.n++;
   const n=s.n,ratio=calls[n+1]/calls[n];
   return [bars([['n−1',calls[n-1],gold],['n',calls[n],mint],['n+1',calls[n+1],pink]]),
    '每次递归都记一次调用。下一项的调用数是这一项的 '+fmt(ratio,4)+' 倍。',null,s.n===21?['next']:[]];
  });return;
 }
 let history=[1];
 const values=[0,1];for(let i=2;i<35;i++)values.push(values[i-1]+values[i-2]);
 lab(root,kit,[['goal','目标下标',3,32,13]],[['double','矩阵平方'],['plus','再乘 M'],['back','撤销'],['start','重来']],(s,a)=>{
  if(a==='goal'||a==='start')history=[1];
  const last=history.at(-1);
  if(a==='back')history.pop();
  if(a==='double')history.push(last*2);
  if(a==='plus')history.push(last+1);
  const k=history.at(-1);
  return ['<div class="dnMath">M 的 '+k+' 次方<div class="dnMatrix">'+[k+1,k,k,k-1].map(i=>'<b>'+values[i]+'</b>').join('')+'</div></div>',
   '下标 '+history.join(' → ')+'。'+(k===s.goal?'到达目标！右上角就是这一项。':'试试让下标翻倍。'),null,[last&&k*2>32?'double':'',k===32?'plus':'',k===1?'back':'']];
 });
}
games.register('7-14','计算递归调用数',fib);
games.register('7-47','少乘几次到目标',fib);
function normalize(root,q,kit){
 if(q.n===26){
  lab(root,kit,[['center','先减去',0,6,0,.5],['scale','再除以',.5,4,1,.5]],[],s=>{
   const mean=(3-s.center)/s.scale,sd=2/s.scale,z=(7-s.center)/s.scale;
   const k=126/Math.max(3,Math.abs(z),Math.abs(mean-sd)),x=v=>150+k*v;
   return [sketch(line(12,48,288,48)+line(x(-1),48,x(1),48,'#497995',15)+line(x(mean-sd),48,x(mean+sd),48,mint,5)+dot(x(mean),48,mint,6)+dot(x(z),48,gold,6)+caption(150,18,'均值 '+fmt(mean)+'　标准差 '+fmt(sd))+caption(150,82,'原来的 7 → '+fmt(z),gold)),
    (mean===0&&sd===1)?'对齐了！金点比新均值高两个标准差。':'让绿色的均值左右各一个标准差，正好盖住蓝色的 [−1, 1]。'];
  });return;
 }
 // Quantiles for the central 98% of the standard normal, found by
 // bisection on the normal CDF (Abramowitz & Stegun approximation).
 const cdf=z=>{
  const u=1/(1+.2316419*Math.abs(z));
  const tail=Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)*u*(.31938153+u*(-.356563782+u*(1.781477937+u*(-1.821255978+1.330274429*u))));
  return z<0?tail:1-tail;
 };
 lab(root,kit,[['p','百分位',1,99,50],['sd','放大倍数',1,9,1]],[],s=>{
  let lo=-4,hi=4;
  for(let j=0;j<24;j++){const z=(lo+hi)/2;if(cdf(z)<s.p/100)lo=z;else hi=z}
  const z=(lo+hi)/2,f=t=>80-70*Math.exp(-t*t/2);
  const points=arr(121,i=>[12+i*2.3,f(i/20-3)]);
  return [sketch(points.filter(p=>p[0]<=150+46*z).map(p=>line(p[0],80,...p,'#307887',2.5)).join('')+curve(points)+line(150+46*z,80,150+46*z,f(z),gold,3)+caption(150,102,'标准分位 '+fmt(z,3)+' → 潮位 '+fmt(12+s.sd*z,3),gold),113),
   '左边面积占 '+s.p+'%。把标准正态放大 '+s.sd+' 倍再加 12，方差变成 '+s.sd**2+'。'];
 },x=>['p',100*cdf((x-150)/46)]);
}
games.register('7-22','把百分位映到潮位',normalize);
games.register('7-26','校准样本刻度',normalize);
function averages(root,q,kit){
 const large=q.n===24,base=large?4096:25;
 let samples=[];
 lab(root,kit,[['m','批数',1,16,1]],[['reroll','重新模拟']],(s,a)=>{
  if(!a||a==='reroll')samples=arr(61,roll);
  const n=base*s.m,se=(large ? .6 : 1)/Math.sqrt(s.m),x=z=>150+z*40*se;
  const scene=line(150,6,150,80)+samples.map((z,i)=>dot(Math.min(294,Math.max(6,x(z))),13+9*(i%7),mint,2.9)).join('')+line(x(-1),84,x(1),84,gold,5);
  return [sketch(scene+caption(150,108,n+' 条　标准误 '+fmt(se,4),gold),117),
   (large?'每批 4096 条。':'每批 25 条，均值的方差为 '+fmt(se*se,4)+'。')+'每点模拟一次均值误差，按正态分布示意。'];
 });
}
games.register('7-24','给模拟加机器',averages);
games.register('7-53','合并模拟批次',averages);
function counterWind(root,q,kit){
 const paired=q.n===54;
 let mode='same',z=[],w=[];
 lab(root,kit,paired?[]:[['r','相关系数',-1,1,0,.1]],paired?[['same','照搬'],['opposite','逐项取反'],['fresh','独立抽'],['wind','换一阵风']]:[['wind','重新抽样']],(s,a)=>{
  if(!a||a==='wind'){z=arr(18,roll);w=arr(18,roll)}
  else if(paired)mode=a;
  const r=paired?(mode==='same'?1:mode==='fresh'?0:-1):s.r;
  const mate=z.map((v,i)=>v*r+w[i]*Math.sqrt(1-r*r));
  const mean=z.map((v,i)=>(v+mate[i])/2);
  const series=[z,mate,mean].map(row=>{
   let sum=0;
   return paired?[0,...row.map(v=>sum+=v)]:row;
  });
  const scale=47/Math.max(1,...series.flat().map(Math.abs));
  return [sketch(line(12,57,288,57)+series.map((row,k)=>curve(row.map((v,i)=>[12+276*i/(row.length-1),57-scale*v]),[pink,mint,gold][k],k===2?3:2)).join(''),113),
   paired?'金线是两条累计冲击的平均。'+(r===-1?'冲击能抵消，非线性收益未必完全抵消。':r===1?'两条路完全重合。':'两条路各走各的。'):
    '两组模拟各有 16 的方差。金线是配对平均，理论方差为 '+fmt(8*(1+r))+'。',paired?mode:null];
 });
}
games.register('7-25','配对平均',counterWind);
games.register('7-54','让风向相反',counterWind);
function bend(root,q,kit){
 lab(root,kit,[['mid','中间报价',4.2,6.2,5.2,.1]],[['orig','用题中报价']],(s,a)=>{
  if(a==='orig')s.mid=5;
  const y=v=>89-(v-4.2)*34,L=(s.mid-4.2)/2,R=(6.2-s.mid)/2;
  const points=[[35,y(4.2)],[150,y(s.mid)],[265,y(6.2)]];
  const scene=line(...points[0],...points[2],gold,2)+curve(points)+points.map((p,i)=>dot(...p,mint,5)+caption(p[0],p[1]-9,fmt([4.2,s.mid,6.2][i]))+caption(p[0],111,48+2*i)).join('');
  return [sketch(scene,120),'左右斜率分别是 '+fmt(L)+' 和 '+fmt(R)+'。两端连线没变，右斜率减去左斜率得 '+fmt(R-L)+'。'];
 },(x,y)=>['mid',4.2+(89-y)/34]);
}
games.register('7-29','改变中点，看斜率与弯曲程度',bend);
function rejection(root,q,kit){
 let mode='positive',samples=[];
 lab(root,kit,[],[['positive','保留正号'],['coin','独立抛硬币'],['draw','抽 500 个']],(_,a)=>{
  if(a==='draw'){
   samples=arr(500,()=>{
    let x;do{x=-Math.log(1-Math.random())}while(Math.random()>Math.exp(-((x-1)**2)/2));
    return [x,Math.random()<.5?-1:1];
   });
  }else if(a)mode=a;
  const counts=Array(24).fill(0);let neg=0;
  for(const [x,sign] of samples){
   const v=mode==='coin'?x*sign:x;
   if(v<0)neg++;
   counts[Math.max(0,Math.min(23,Math.floor(12+v*3)))]++;
  }
  const scale=79/Math.max(1,...counts);
  const scene=line(150,4,150,92)+line(6,92,294,92)+counts.map((n,i)=>n?line(12+i*12,92,12+i*12,92-scale*n,i<12?pink:mint,10):'').join('');
  return [sketch(scene+caption(78,114,'负数 '+neg,pink)+caption(222,114,'正数 '+(samples.length-neg),mint),122),
   samples.length?'切换符号规则时，使用同一批已接受的数。':'抽取候选值，直到有 500 个通过筛选。',mode];
 });
}
games.register('7-52','补上钟形曲线的左半边',rejection);
function envelope(root,q,kit){
 const target=x=>Math.sqrt(2/Math.PI)*Math.exp(-x*x/2),peak=Math.sqrt(2*Math.E/Math.PI);
 lab(root,kit,[['m','倍数 M',.5,2,1,.01],['x','检查位置',0,3,0,.05]],[],s=>{
  const y=v=>116-54*v,upper=x=>s.m*Math.exp(-x),x=12+92*s.x;
  const plot=f=>arr(121,i=>[12+2.3*i,y(f(i/40))]);
  const art=curve(plot(target),mint,3)+curve(plot(upper),gold,2.5)+line(x,6,x,116)+dot(x,y(upper(s.x)),gold,4)+dot(x,y(target(s.x)),mint,4);
  return [sketch(art,121),'这里至少要 '+fmt(target(s.x)*Math.exp(s.x),4)+' 倍。'+(s.m>=peak?'黄线已盖住整条绿线。':s.m<target(s.x)*Math.exp(s.x)?'这里黄线低于绿线。':'这里够高，其他位置还有缺口。')];
 },x=>['x',(x-12)/92]);
}
games.register('7-65','把包络线压低',envelope);
// 2-D Sobol sequence, second dimension generated by x+1. Include (0,0).
function coverage(root,q,kit){
 let sample=[];
 lab(root,kit,[['k','点数 2 的指数',3,8,4]],[['again','重抽左边']],(s,a)=>{
  if(!a||a==='again')sample=arr(256,()=>[Math.random(),Math.random()]);
  const n=2**s.k,grid=[];let x=0,y=0;
  for(let i=0;i<n;i++){
   grid.push([x/256,y/256]);
   const bit=31-Math.clz32((i+1)&-(i+1));
   let v=128;for(let j=0;j<bit;j++)v^=v>>1;
   x^=128>>bit;y^=v;
  }
  const charts=[sample.slice(0,n),grid].map((pts,i)=>{
   const x=10+150*i,c=i?gold:mint;
   const filled=new Set(pts.map(([u,v])=>Math.floor(4*u)+4*Math.floor(4*v)));
   return arr(5,j=>line(x+j*32,8,x+j*32,136)+line(x,8+j*32,x+128,8+j*32)).join('')+
    pts.map(([u,v])=>dot(x+128*u,136-128*v,c,2)).join('')+caption(x+64,156,(i?'Sobol':'随机')+' 空 '+(16-filled.size)+' 格',c);
  });
  return [sketch(charts.join(''),166),'各取 '+n+' 个点。右侧按固定规律铺开，点之间并不独立。'];
 });
}
games.register('7-55','铺满十六格',coverage);
function gridWalk(root,q,kit){
 const cells=arr(4,i=>arr(5,j=>!j?0:j===4?2:i===0?Math.max(j-2,0):null));
 const show=()=>{
  root.innerHTML='<div class="dnHeat">'+cells.map((row,i)=>'<span>τ='+i+'</span>'+row.map((v,j)=>{
   const locked=!j||j===4;
   return locked?'<span>'+v+'</span>':'<button data-cell="'+i+j+'"'+(v===null?'':' disabled')+'>'+(v===null?'·':fmt(v,3))+'</button>';
  }).join('')).join('')+'</div><div class="dnNote">'+kit.cat(2)+'<span>点空格传热。上一层正上方占一半，左上和右上各占四分之一。</span></div><div class="gameActions"><button class="gameQuiet" data-clear>重来</button></div>';
 };
 root.classList.add('dnBoard');show();
 root.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-clear')){for(let i=1;i<4;i++)cells[i].fill(null,1,4);show();return}
  const [i,j]=b.dataset.cell.split('').map(Number),row=cells[i-1],above=row.slice(j-1,j+2);
  const note=root.querySelector('.dnNote span');
  if(above.includes(null)){note.textContent='上一层还缺温度。先补齐上方三个格子。';return}
  cells[i][j]=(above[0]+2*above[1]+above[2])/4;
  show();root.querySelector('.dnNote span').textContent=cells.flat().includes(null)?'温度 = ('+above[0]+' + 2 × '+above[1]+' + '+above[2]+') ÷ 4 = '+cells[i][j]+'。':'从到期支付开始，沿剩余时间增加的方向填完了。';
 };
}
games.register('7-56','自己填热方程网格',gridWalk);
function heat(root,q,kit){
 const cn=q.n===67;
 lab(root,kit,[['v','新温度',0,12,8,.5],['r','步长比',.25,1.5,cn ? .5 : 1,.25]],[],s=>{
  const loss=12-s.v,calc=s.r*(cn?12+s.v:2*s.v);
  return [bars([['实际降温',loss,mint],['公式降温',calc,gold]]),
   (cn?'用新旧温度的平均值。':'只用新温度。')+(loss===calc?'两边相等！':loss<calc?'试着把新温度调低。':'试着把新温度调高。')];
 });
}
games.register('7-57','平衡隐式降温',heat);
games.register('7-67','平衡两层降温',heat);
function measureWindow(root,q,kit){
 // One example consistent with the two CDF values and the given density.
 // Work in twentieths so a dot on either edge is counted exactly.
 lab(root,kit,[['center','中心',1,3,1.3,.1],['width','窗口宽度',0,1,.8,.1]],[['two','对准 2'],['pin','只看一点']],(s,a)=>{
  if(a==='two')s.center=2;
  if(a==='pin')s.width=0;
  const middle=Math.round(s.center*20),radius=Math.round(s.width*10);
  const lo=middle-radius,hi=middle+radius,px=i=>12+(i-10)*4.6;
  const left=Math.max(15,lo),right=Math.min(65,hi);
  let mass=0;
  const strip=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
  let art=line(12,57,288,57)+strip(px(15),101,230,24,'#45688d')+strip(px(left),101,px(right)-px(left),24,mint);
  for(const [i,p] of [[20,.3],[40,.4],[60,.3]]){
   const hit=lo<=i&&i<=hi;
   if(hit)mass+=p;
   art+=line(px(i),57,px(i),57-p*71,hit?gold:'#6085a2',4)+dot(px(i),57-p*71,hit?gold:'#8ab5d5',5)+caption(px(i),77,i/20);
  }
  art+=line(px(lo),19,px(lo),127,gold,2)+line(px(hi),19,px(hi),127,gold,2);
  return [sketch(art+caption(150,14,'箱数落在窗口内：'+percent(mass),gold)+caption(150,149,'鱼长落在窗口内：'+percent((right-left)/50),mint),157),
   '示例中箱数是 1、2 或 3，鱼长在 0.75 到 3.25 厘米间均匀分布。'+(radius?'试试把窗口缩到一个点。':'箱数看点，鱼长看面积。')];
 },x=>['center',((x-12)/4.6+10)/20]);
}
games.register('4-90','移动窗口比较概率和密度',measureWindow);
function rareJump(root,q,kit){
 let u=arr(100,Math.random);
 lab(root,kit,[['h','步长 h',.01,.49,.1,.01]],[['draw','换 100 对']],(s,a)=>{
  if(a==='draw')u=arr(100,Math.random);
  const p=2*s.h,count=u.filter(z=>z<p).length;
  const scene=u.map((z,i)=>dot(16+i%20*14,12+Math.floor(i/20)*16,z<p?gold:'#375781',5)).join('');
  return [sketch(scene,89),count+' 对跨过门槛，每次贡献 '+fmt(1/p)+'。这批的平均值是 '+fmt(count/(100*p))+'，理论均值一直是 1。'];
 });
}
games.register('7-66','少数跳变的影响',rareJump);
})();
