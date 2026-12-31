// Chapter 6. Interactive model examples, independent of the answer controls.
(()=>{
'use strict';
const games=window.CatGames;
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
function parameter(root,q,kit){
 const labels=['股价','行权价','利率','波动率'],base=[100,100,5,20];
 const ref=prices(100,100,1,.2,.05);
 let last=0;
 bench(root,kit,'一年期的两张券，只改一个参数',[
  pick('参数',0,...labels),range('股价',100,80,120,1,' 币')
 ],(i,a)=>{
  const args=base.slice();args[i]=a;
  const bs=prices(args[0],args[1],1,args[3]/100,args[2]/100);
  const change=(v,w)=>f(v)+' ('+sign(v-w)+')';
  return tile(['看涨',change(bs.c,ref.c)],['看跌',change(bs.put,ref.put)])+
   msg('原先'+labels[i]+'为 '+base[i]+(i<2?' 币':'%')+'。括号里是调价前后的差额。');
 },(state,defs)=>{
  const i=state[0];
  if(i===last)return;
  const radius=i===2?5:i===3?15:20;
  defs[1]=range(labels[i],base[i],base[i]-radius,base[i]+radius,1,i<2?' 币':'%');
  state[1]=base[i];last=i;
 });
}
function calibrate(root,q,kit){
 if(q.n===8){
  bench(root,kit,'把股票平均终值调到与存款相同',[range('上涨概率',70,0,100,5,'%')],p=>{
   const avg=15+15*p/100;
   return '<div class="mfSplit"><span style="width:'+p+'%"></span></div>'+tile(['涨到 30',p+'%'],['跌到 15',(100-p)+'%'])+
    tile(['股票均值',f(avg)],['存款本息','21'])+msg(avg===21?'两边正好相等。':avg>21?'股票均值比存款多 '+f(avg-21)+' 币。':'股票均值比存款少 '+f(21-avg)+' 币。');
  });
 }else{
  bench(root,kit,'调节时间损耗，抵消波动收益',[range('Theta',0,-6,0,.5,' 币/年'),range('年化波动率',20,10,30,5,'%')],(theta,v)=>{
   const gain=.04*(50*v/100)**2/2,net=theta+gain;
   return tile(['波动收益',sign(gain)],['合计每年',sign(net)])+msg(!net?'两项刚好抵消。':'利率为零，配平后每年合计应为 0。');
  });
 }
}
function maturity(root,q,kit){
 const n=q.n,mode=n===13?'Delta':n===57?'Theta':'Gamma';
 const controls=[range('缩短期限的次数',0,0,7)];
 if(n===56||n===57)controls.push(range('股价',90,80,120,5,' 币'));
 bench(root,kit,'每次把剩余时间缩到原来的 ¼',controls,(steps,S=100)=>{
  const T=1/4**steps,calc=(s,t)=>prices(s,100,t)[mode.toLowerCase()],v=calc(S,T);
  const d=n===16||n===56?5:4;
  const response=n===56?tile(['看涨 Γ',f(v,d)],['看跌 Γ',f(v,d)]):
   tile([n===57?'Theta（币/年）':mode,f(v,d)],n===16?['和四倍期限相比',steps?f(v/calc(S,4*T),3)+' 倍':'—']:['剩一年时',f(calc(S,1),d)]);
  const period=steps===0?'1 年':steps<=4?f(T*365)+' 天':f(T*365*24)+' 小时';
  return plot(80,120,S,s=>calc(s,T),' 币',controls.length>1?1:null)+response+msg('剩 '+period+'，行权价 100。'+(controls.length>1?'拖动黄点改股价。':'股价固定在 100。'));
 });
}
function calendar(root,q,kit){
 bench(root,kit,'行权价 100，利率 5%，初始期限一年',[range('股价',100,50,150,5,' 币'),range('过了',1,1,90,1,' 天')],(S,d)=>{
  const start=prices(S,100,1,.2,.05),end=prices(S,100,1-d/365,.2,.05);
  return tile(['看涨变动',sign(end.c-start.c,5)],['看跌变动',sign(end.put-start.put,5)])+
   msg('这段时间里，行权款的现值增加了 '+f(end.B-start.B,4)+' 币。');
 });
}
function deltaNeutral(root,q,kit){
 const timed=q.n===59,controls=[range('股价变动',0,-5,5,.5,' 币')];
 if(timed)controls.push(range('经过',0,0,10,1,' 天'));
 bench(root,kit,timed?'例子里每天的时间损失是 0.4 币':'Delta 为零，比较涨跌两边的损益',controls,(x,d=0)=>{
  const value=v=>.4*(v*v-d);
  return plot(-5,5,x,value,' 币',0)+tile(...(timed?[['波动损益',sign(.4*x*x)],['时间损益',sign(-.4*d)]]:[['价差的平方',f(x*x)]]),['净损益',sign(value(x))])+
   msg(timed?'例中 Gamma 为 0.8，按二阶近似计算。':'波动损益 ≈ 0.8 × ('+f(x)+')² ÷ 2。');
 });
}
function volMix(root,q,kit){
 const mean=q.n===21?20:25;
 const knobs=[range('偏离幅度',5,0,mean-1,1,' 个百分点')];
 if(q.n===62)knobs.push(range('行权价',100,60,140,5,' 币'));
 bench(root,kit,'现价 100，利率为零，剩一年',knobs,(gap,K=100)=>{
  const price=v=>prices(100,K,1,v/100,0).c;
  const lo=mean-gap,hi=mean+gap,avg=(price(lo)+price(hi))/2,val=price(mean);
  return tile(['波动率 '+lo+'%',f(price(lo),4)],['波动率 '+hi+'%',f(price(hi),4)])+
   tile(['两个报价的均值',f(avg,4)],['固定在 '+mean+'%',f(val,4)])+
   msg('两种波动率各占一半。'+(Math.abs(avg-val)<.000005?'两种算法的报价相同。':'平均报价比固定报价'+(avg>val?'高出 ':'低了 ')+f(Math.abs(avg-val),5)+' 币。'));
 });
}

// The branch values move together to keep the forward fixed.
function spread(root,q,kit){
 const reciprocal=q.n===11;
 bench(root,kit,reciprocal?'换个例子，两种终价各占一半':'两种股价各占一半，平均终价不变',
 [range('两种终价各偏离',reciprocal?0:24,0,reciprocal?9:60,reciprocal?1:2,' 币')],d=>{
  const mean=reciprocal?10:60/.9,pay=x=>reciprocal?100/x:Math.max(x-50,0);
  const a=mean-d,b=mean+d,avg=(pay(a)+pay(b))/2;
  const row=x=>['终价 '+f(x),'收 '+f(pay(x))];
  return tile(row(a),row(b))+tile(['平均支付',f(avg)],reciprocal?['按均价支付','10']:['贴现到今天',f(.9*avg)])+
   msg(reciprocal?(d?'低价时多收的钱，比高价时少收的钱更多。':'平均终价是 10，100 除以 10 恰好也是 10。'):a<50?'低价时可以放弃行权，到期支付不会为负。':'两种终价都不低于 50，支付随终价一起变。');
 });
}
function swap(root,q,kit){
 bench(root,kit,'交出 1 股 B，换回 1 股 A',[range('A 股价',40,10,90,5,' 币'),range('B 股价',50,10,90,5,' 币'),pick('决定',0,'放弃交换','交 B 换 A')],(a,b,yes)=>{
  const diff=yes?a-b:0;
  return tile(['净收入',sign(diff)+' 币'],['折成 B',sign(diff/b,3)+' 股'])+
   msg(a===b?'两股等值。':yes?diff>0?'净收入除以 B 的股价，就得到股数。':'这次交换亏了钱，可以放弃。':a>b?'A 比 B 贵，试试交换。':'A 比 B 便宜，放弃就不亏。');
 });
}
// A and B are volatility vectors. The connecting segment is the difference.
function together(root,q,kit){
 bench(root,kit,'拖动 B 船，改变两船方向',[range('相关系数',0,-1,1,.1)],rho=>{
  const x=126+90*rho,y=109-90*Math.sqrt(1-rho*rho);
  const v=30*Math.sqrt(2-2*rho);
  const boat=(cx,cy,text,color)=>'<path d="M126 109L'+cx+' '+cy+'" stroke="'+color+'" stroke-width="3"/><path d="M'+(cx-8)+' '+(cy-3)+'h16l-4 7h-8z" fill="'+color+'"/><text x="'+cx+'" y="'+(cy+(text==='A'?18:-7))+'" fill="'+color+'" font-size="14" text-anchor="middle">'+text+'</text>';
  return '<svg class="mfVectors" viewBox="0 0 250 132" aria-hidden="true" data-mf-mode="vector" data-mf-drag="0">'+
   '<path d="M36 109a90 90 0 0 1 180 0" fill="none" stroke="#5f799c" stroke-dasharray="3 3"/>'+
   boat(216,109,'A','#ffd375')+boat(x,y,'B','#74d7eb')+
   '<path d="M216 109L'+x+' '+y+'" stroke="#ff887a" stroke-width="3" stroke-dasharray="5 2"/></svg>'+
   tile(['两股各自波动率','30%'],['比值波动率',f(v)+'%'])+
   msg(!v?'两股完全同步，价格比不变。':'红线越短，价格比的波动率越小。');
 });
}
function numeraire(root,q,kit){
 bench(root,kit,'改动相关性，试着让两种漂移相等',[range('相关系数',0,-1,1,.1),range('B 的波动率',20,5,30,5,'%')],(rho,b)=>{
  const variance=b*b/100,cov=30*b*rho/100,d=variance-cov;
  return tile(['B 的方差',f(variance)+'%'],['协方差',f(cov)+'%'])+
   tile(['以货币账户计价',f(d)+'%'],['以 B 股计价','0%'])+
   msg(Math.abs(d)<1e-8?'方差和协方差刚好抵消，两种漂移都为零。':'货币测度下的漂移等于 B 的方差减去协方差。');
 });
}
function settle(root,q,kit){
 bench(root,kit,'到期价 60 或 140，机会各半',[range('低价时贴现因子',.8,.75,1,.01),pick('利率',1,'利率相同','高价时固定为 0.90')],(a,mode)=>{
  const b=mode ? .9 : a;
  return tile(['期货报价','100'],['远期报价',f((60*a+140*b)/(a+b))])+
   msg('远期把两种终价按 '+f(a)+' 和 '+f(b)+' 加权。'+(a===b?'权重一样大。':'权重更大的一边更影响报价。'));
 });
}
function drift(root,q,kit){
 const model=q.n===36;
 if(model){
  bench(root,kit,'长期均值 4%，试试相同的冲击',[range('当前利率',1,0,9,1,'%'),pick('波动方式',0,'固定波动','按平方根波动'),pick('冲击方向',1,'向下','无冲击','向上')],(r,kind,shock)=>{
   const swing=kind?Math.sqrt(r)*.25:.5,pull=.1*(4-r);
   return tile(['往均值拉',sign(pull,3)],['随机冲击',sign((shock-1)*swing,3)])+
    msg('两项都按百分点计。走一步，利率约为 '+f(r+pull+(shock-1)*swing,3)+'%。');
  });
 }else{
  bench(root,kit,'同一时刻，把利率向上或向下推',[range('初始偏差',2,-3,3,.5,' 个百分点'),pick('反馈项',1,'减去 ar','不加反馈','加上 ar')],(d,k)=>{
   const rate=[-.4,0,.4][k],series=t=>d*Math.exp(rate*t);
   return plot(0,4,4,series,' 年')+tile(['一年后偏差',sign(series(1))],['四年后偏差',sign(series(4))])+
    msg('取 a = 0.4。两条路径受到同样的冲击，偏差单位为百分点。');
  });
 }
}
function rights(root,q,kit){
 bench(root,kit,'利率为零，第 2 天开盘前除息',[range('每股分红',20,0,40,5,' 币'),
  pick('期权类型',0,'看涨','看跌'),pick('期限',0,'第 1 天到期','第 2 天到期'),
  pick('行权日',0,'第 1 天行权','第 2 天行权')
 ],(div,put,late,day)=>{
  const pay=x=>Math.max(0,put?100-x:x-100);
  const us=day<=late?pay(day?110-div:110):'已到期';
  const eu=day===late?us:late?'还未到期':'已到期';
  return tile(['第 1 天股价','110'],['第 2 天股价',110-div])+
   tile(['欧式可收',eu],['美式可收',us])+
   msg('行权价 100。'+(day>late?'第 1 天已到期，第 2 天不能再行权。':day<late?'美式可以今天行权，欧式必须等到明天。':'到期当天两种期权都能行权。'));
 });
}
function premium(root,q,kit){
 bench(root,kit,'给提前行权的权利定价',[range('美式看跌比欧式贵',2,-2,7,.5,' 币')],v=>{
  const diff=54-46-v;
  return tile(['看涨减看跌',f(diff)+' 币'],['提前行权溢价',sign(v)+' 币'])+
   msg(v<0?'美式也能等到期，不能比欧式便宜。':v>4?'太贵了。提前拿到 50 币，现值最多增加 50 − 46 币。':'没有越界。美式看涨无需提前行权，价差只随看跌报价变动。');
 });
}
function returnStock(root,q,kit){
 bench(root,kit,'行权价 50，存款到期变成 55',[range('到期股价',60,20,90,5,' 币'),pick('还股办法',0,'市价买回','按 50 行权')],(S,ex)=>{
  const paid=ex?50:S,extra=paid-Math.min(50,S);
  return tile(['花掉',paid+' 币'],['还股后剩下',sign(55-paid)+' 币'])+
   msg(extra?'换个买法可少付 '+extra+' 币。':'已选较便宜的办法。再试试别的股价。');
 });
}
function hedge(root,q,kit){
 const fractional=q.n===48;
 const start=fractional ? .37 : .6;
 bench(root,kit,'例子里期权 Delta 为 '+start,[
  ...(fractional?[pick('拆股',0,'只许整股','允许拆股')]:[]),
  range('卖空股数',0,0,1,fractional ? 1 : .1,' 股')
 ],(...a)=>{
  const h=a.at(-1),d=start-h;
  return tile(['期权 Delta',f(start)],['组合 Delta',f(d)])+
   tile(['股价涨 1 币',sign(d)],['股价跌 1 币',sign(-d)])+
   msg(fractional&&!a[0]?'只能卖空 0 股或 1 股，都有风险。':Math.abs(d)<1e-6?'一阶损益抵消了，仍要算时间和曲率。':'调整卖空股数，让两边的一阶损益都归零。');
 },(s,defs)=>{
  if(!fractional)return;
  defs[1].step=s[0] ? .01 : 1;
  if(!s[0])s[1]=Math.round(s[1]);
 });
}
function martingale(root,q,kit){
 bench(root,kit,'一年本息为本金的 1.1 倍，涨跌机会各半',[
  pick('当前时刻',0,'第 0 年','第 1 年涨了','第 1 年跌了'),
  pick('换算方式',0,'不换算','折回第 0 年','按年数计息')
 ],(node,mode)=>{
  const current=[100,140,80][node],t=node?1:0,base=1.1**[0,-1,1][mode];
  const now=current*base**t,up=current*1.4*base**(t+1),down=current*.8*base**(t+1);
  const avg=(up+down)/2;
  return tile(['下年涨到',f(up)],['下年跌到',f(down)])+
   tile(['当前值',f(now)],['下年条件均值',f(avg)])+
   msg(Math.abs(now-avg)<1e-8?'两边相等。换条路径，看看还能否配平。':'均值比当前值多 '+f(avg-now)+' 币。');
 });
}
function weighted(root,q,kit){
 bench(root,kit,'现价 100，利率为零，剩一年',[range('行权价',100,60,140,5),range('波动率',20,5,60,5,'%')],(K,v)=>{
  const {delta,p}=prices(100,K,1,v/100,0);
  const line=(t,x)=>'<div class="mfMeter"><span>'+t+'</span><i style="--pct:'+100*x+'%"></i><b>'+f(x*100)+'%</b></div>';
  return line('行权概率',p)+line('行权路径占股票总价值的比例',delta)+
   msg('第二行按股价加权。终价越高，那条路径上的股票越值钱。');
 });
}
function diffuse(root,q,kit){
 bench(root,kit,'横轴是 x，行权价为 100',[range('剩余期限',0,0,4,.25,' 年'),range('波动率',20,10,40,5,'%')],(t,v)=>{
  const sigma=v/100,initial=x=>Math.max(0,Math.exp(x)-100);
  // x is the transformed coordinate, not the current spot.
  const smoothed=x=>t?prices(Math.exp(x+sigma*sigma*t/2),100,t,sigma,0).c:initial(x);
  const center=Math.log(100);
  return plot(center-.55,center+.55,center,smoothed,'',null,initial)+
   tile(['高斯核标准差',f(sigma*Math.sqrt(t),4)],['原折点处的值',f(smoothed(center))])+
   msg((t?'橙线是到期支付，绿线把附近的支付加权平均。':'期限为零时，两条线重合。把期限拉长，再看折点。'));
 });
}
function inverse(root,q,kit){
 bench(root,kit,'现价 1，一年后收取股价的倒数',[range('年利率',0,0,10,1,'%'),range('年化波动率',20,10,50,5,'%')],(r,v)=>{
  const growth=Math.exp(r/100),inv=Math.exp((v/100)**2)/growth;
  return tile(['平均终价',f(growth,4)],['平均支付',f(inv,4)],['今天的价格',f(inv/growth,4)])+
   msg('提高利率会抬高平均终价，还会让未来的钱折回今天时再打折。');
 });
}
function cancellation(root,q,kit){
 bench(root,kit,'行权款现值 100，剩一年',[range('股价',80,50,150,5),pick('比较',0,'比较密度','各乘一次股价','分别乘股价、现值')],(s,m)=>{
  const {d1,d2}=prices(s,100,1,.2,0),a=phi(d1)*(m?s:1),b=phi(d2)*[1,s,100][m];
  return tile([[ 'φ(d₁)','S φ(d₁)','S φ(d₁)'][m],f(a,5)],[['φ(d₂)','S φ(d₂)','B φ(d₂)'][m],f(b,5)])+
   msg(Math.abs(a-b)<1e-8?'两项相等。拖动股价，看看还能否相消。':'两项相差 '+f(Math.abs(a-b),5)+'。');
 });
}

function rebalance(root,q,kit){
 const ref=prices();
 bench(root,kit,'行权价 100，剩一年，利率 3%',[range('现在的股价',100,60,140,5,' 币'),pick('对冲办法',0,'保留原仓位','按新价格重配')],(s,rebuilt)=>{
  const bs=prices(s),book=rebuilt?bs:ref,short=book.delta,cash=book.B*book.p;
  return tile(['卖空股数',f(short,4)],['存款',f(cash,3)])+
   tile(['净值',f(bs.c-s*short+cash,3)],['剩余 Delta',f(bs.delta-short,4)])+
   msg(s===100?'原先股价 100，组合刚好配平。':rebuilt?'重配后，卖空所得正好够买期权和存款。':'股价变了，原先的仓位还没动。');
 });
}
function digital(root,q,kit){
 bench(root,kit,'行权价 100，年利率 3%，年化波动率 20%',[range('剩余天数',90,1,365,1,' 天'),range('股价离 100 有多远',5,.1,5,.1,' 币')],(days,h)=>{
  const t=days/365;
  const price=s=>Math.exp(-.03*t)*prices(s,100,t).p;
  const a=price(100-h),b=price(100+h);
  return plot(90,110,100,price,' 币',1,null,h)+tile(['股价 '+f(100-h),f(a,5)],['股价 '+f(100+h),f(b,5)])+
   msg('红点间的斜率为 '+f((b-a)/(2*h),5)+'。把红点拖近，估算卖空股数。');
 });
}
function carry(root,q,kit){
 bench(root,kit,'借 100 买货，一年后交割',[range('仓储费率',2,0,8,1,'%'),range('持货收益率',0,0,12,1,'%'),range('远期报价',102,90,115,1,' 币')],(u,y,F)=>{
  const cost=100*Math.exp((4+u-y)/100);
  return tile(['持货成本',f(cost,3)],['到期净收入',sign(F-cost,3)])+
   msg('融资利率为 4%。仓储要付钱，持货收益能抵掉一部分费用。');
 });
}
function variance(root,q,kit){
 bench(root,kit,'用正方形面积结算方差互换',[range('实现波动率',20,0,40,1,'%')],v=>{
  const cash=v*v-400;
  return '<div class="mfSquares" data-mf-drag="0" data-mf-mode="square"><div style="width:'+2*v+'px;height:'+2*v+'px"></div><div></div></div>'+
   tile(['实现方差',f((v/100)**2,4)],['约定方差','0.04'])+
   msg('面积差为 '+v+'² − 20²，'+(cash>=0?'净收 ':'净付 ')+Math.abs(cash)+' 币。');
 });
}
function allocate(root,q,kit){
 bench(root,kit,'调三支船队的仓位，让收益率达到 9%',[range('甲船 4%',0,-50,100,5,'%'),range('乙船 8%',50,-50,100,5,'%'),pick('相关性',0,'三船独立','甲乙相关系数 0.8')],(a,b,k)=>{
  const c=100-a-b,ret=(4*a+8*b+12*c)/100;
  // Volatilities in percentage points. The two cases change only covariance.
  const risk=Math.sqrt((.10*a)**2+(.15*b)**2+(.2*c)**2+2*.8*k*.10*a*.15*b);
  return tile(['丙船 12%',c+'%'],['预期收益率',f(ret)+'%'],['组合波动率',f(risk)+'%'])+
   msg((ret===9?'收益达标，试试能否降低波动。':'丙船补足总仓位，负数表示做空。')+'三船波动率依次为 10%、15%、20%。');
 });
}

games.register('6-1','调一项，比较两张券',parameter);
games.register('6-5','配平波动收益与时间损耗',calibrate);
games.register('6-8','调配两种天气的权重',calibrate);
games.register('6-11','保持均价，拉开终价',spread);
games.register('6-13','追踪平值 Delta',maturity);
games.register('6-16','把期限缩短到四分之一',maturity);
games.register('6-17','固定股价，让时间流逝',calendar);
games.register('6-18','推高或压低股价',deltaNeutral);
games.register('6-21','两种波动率的平均报价',volMix);
games.register('6-27','自己决定换不换股',swap);
games.register('6-28','改变两支船队的同步程度',together);
games.register('6-34','比较不同的结算权重',settle);
games.register('6-36','用一阵风测试利率模型',drift);
games.register('6-37','观察两条利率路径的距离',drift);
games.register('6-39','除息前后选行权日',rights);
games.register('6-41','给提前行权定价',premium);
games.register('6-42','买回一股还给出借人',returnStock);
games.register('6-45','用股票抵消一阶风险',hedge);
games.register('6-46','把不同年份的均值折回同一天',martingale);
games.register('6-48','拆股对冲',hedge);
games.register('6-49','比较行权概率和股票价值权重',weighted);
games.register('6-50','让到期折点扩散',diffuse);
games.register('6-51','比较倒数支付与现值',inverse);
games.register('6-53','找到始终相等的两项',cancellation);
games.register('6-55','按新股价重配空头与存款',rebalance);
games.register('6-56','看涨与看跌的 Gamma',maturity);
games.register('6-57','临期的时间损耗',maturity);
games.register('6-59','波动能否抵消时间损耗',deltaNeutral);
games.register('6-62','改变行权价，比较两种均价',volMix);
games.register('6-65','用两侧报价估算斜率',digital);
games.register('6-71','存货到期交割',carry);
games.register('6-74','保持平均股价时的最低期权价',spread);
games.register('6-83','用面积算方差互换',variance);
games.register('6-84','换个计价单位，看漂移如何变化',numeraire);
games.register('6-85','自由分配三船仓位',allocate);
})();
