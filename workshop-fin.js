// Small cash-flow experiments for chapter 6. No trade or price leaves the board.
(()=>{
'use strict';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const fmt=(x,d=2)=>String(+x.toFixed(d)).replace('-','−');
const signed=x=>(x>0?'＋':'')+fmt(x,3);
const gain=x=>Math.abs(x)<.0001?'正好够付':x<0?'还差 '+fmt(-x,3)+' 币':'多出 '+fmt(x,3)+' 币';
const btn=(id,text,attr='')=>'<button type="button" data-wf="'+id+'" '+attr+'>'+text+'</button>';
const row=(...items)=>'<div class="wfRow">'+items.join('')+'</div>';
const head=(text,right='')=>'<div class="wfHead">'+text+(right?'<strong>'+right+'</strong>':'')+'</div>';
const note=s=>'<div role="status" class="gameStatus">'+s+'</div>';
const cells=(...pairs)=>'<div class="wfCells">'+pairs.map(([a,b])=>'<span>'+a+'<strong>'+b+'</strong></span>').join('')+'</div>';
const choice=(key,values,labels,current)=>row(...values.map((v,i)=>btn(key+':'+v,labels[i],'aria-pressed="'+(v===current)+'"')));
const step=(key,label,v,value,min,max,delta=1)=>{
 const change=i=>btn(key+':'+(v+i*delta),i<0?'−':'＋','aria-label="'+(i<0?'减少':'增加')+label+'"'+((i<0?v<=min:v>=max)?' disabled':''));
 return '<div class="wfStep"><span>'+label+'</span>'+change(-1)+'<strong>'+value+'</strong>'+change(1)+'</div>';
};
const holdings=(id,label,n,min=-4,max=4)=>step(id,label,n,n===0?'0 张':(n>0?'买入 ':'卖空 ')+Math.abs(n)+' 张',min,max);
const priceRow=x=>head('到期股价')+choice('x',cases,cases,x);
const exercise=(x,k)=>[Math.max(x-k,0),Math.max(k-x,0)];
const cases=[30,40,50,60,70];

// Use a common, illustrative strike of 50 when only its present value is given.
function parity(n,s){
 const {x}=s,[call,put]=exercise(x,50);
 if(n===2){
  const diff=52+s.quote-(8+49);
  const msg=diff?('乙今天比甲'+(diff>0?'贵 ':'便宜 ')+fmt(Math.abs(diff))+' 币。'):'今天两边也同价。';
  return head('假设行权价为 50')+step('quote','看跌报价',s.quote,s.quote+' 币',0,12)+priceRow(x)+
   '<div class="wfTable"><span>两种买法</span><span>今天花</span><span>到期值</span>'+
   '<span>甲 看涨＋存款</span><b>8＋49</b><b>'+call+'＋50</b>'+
   '<span>乙 股票＋看跌</span><b>52＋'+s.quote+'</b><b>'+x+'＋'+put+'</b></div>'+
   note('到期都值 '+(call+50)+' 币。'+msg);
 }
 if(n===40){
  const {stock,div,loan}=s;
  const cost=48*stock-3*div-41*loan;
  const net=stock*x-loan*50,goal=call-put;
  const matched=stock&&loan&&div;
  const summary=matched?'股价怎么变，两边都一样。':stock&&!div?'组合还会收到分红，期权不会。':!stock?'先买一股，才能交出分红。':'借款要到期才还。';
  return head('配出同样的收付','假设行权价为 50')+
   row(...[['stock','买一股','付 48'],['div','卖分红权','收 3'],['loan','借款','收 41']].map(([id,label,amount])=>btn(id+':'+(1-s[id]),label+'<b>'+amount+'</b>','class="wfCard" aria-pressed="'+!!s[id]+'" '+(id==='div'&&!stock?'disabled':''))))+
   priceRow(x)+cells(['期权到期收',signed(goal)],['组合到期收',signed(net)],['今天净付',fmt(cost)])+note(summary);
 }
 const value=z=>{const [a,b]=exercise(z,50);return a*s.c+b*s.p};
 const matches=cases.every(z=>value(z)===z-50);
 return head('用期权复制“到期付 50 买一股”')+
  holdings('c','看涨券',s.c,-1,1)+holdings('p','看跌券',s.p,-1,1)+priceRow(x)+
  cells(['到期股价减 50',signed(x-50)],['期权净收',signed(value(x))])+
  note(matches?'涨跌都配平了。今天买股花 48，借到 46，净付 2 币。':value(x)===x-50?'这个股价对上了，换个股价再试。':'到期收付不同。');
}

function early(n,s){
 if(n===3){
  // Keep the option and short one share instead of exercising it today.
  const cash=s.cash*50/48,due=s.buy===0?s.x:50;
  return head('卖空一股，今天收到 60')+step('cash','存入银行',s.cash,s.cash+' 币',42,54)+
   cells(['今天留在手里',fmt(60-s.cash)],['到期存款',fmt(cash,3)])+priceRow(s.x)+
   choice('buy',[0,1],['市价买回','行权买回'],s.buy)+
   note('还股要花 '+due+' 币，存款'+gain(cash-due)+'。');
 }
 const result=year=>100*(1+s.rate/100)**(3-year);
 return head('例：股价一直为 0，按 100 卖出')+
  step('rate','年利率',s.rate,s.rate+'%',0,10,2)+
  head('行权后存钱，到第 3 年末取出本息')+
  '<div class="wfYears">'+[0,1,2,3].map(t=>btn('year:'+t,'<span style="height:'+Math.round(12+(result(t)-100)*1.35)+'px"></span>'+(t?'第'+t+'年末':'今天'),'aria-pressed="'+(s.year===t)+'"')).join('')+'</div>'+
  note('到期共 '+fmt(result(s.year))+' 币，含利息 '+fmt(result(s.year)-100)+' 币。');
}

function strike(s){
 const [lowC,lowP]=exercise(s.spot,40),[c,p]=exercise(s.spot,s.k);
 const move=(x,base)=>x===base?'不变':(x>base?'多得 ':'少得 ')+Math.abs(x-base);
 return head('同一天行权，和行权价 40 比')+
  step('spot','当天股价',s.spot,s.spot+' 币',20,80,5)+step('k','行权价',s.k,s.k+' 币',20,80,5)+
  cells(['看涨可得',c+' 币'],['看跌可得',p+' 币'])+
  note('看涨'+move(c,lowC)+'，看跌'+move(p,lowP)+'。');
}

// Each step is a continuous move. Sell on the first hit even if the chosen
// endpoint would overshoot. The stock path is a scenario, not a sample.
function barrier(n,s,kit){
 const a=n===10?1:2,limit=15*a,den=n===10?6:10,payout=n===10?5:6;
 const last=s.path.at(-1),done=last===limit||last===0;
 const pts=s.path.slice(-10);
 const xy=pts.map((v,i)=>[16+i*268/Math.max(5,pts.length-1),76-57*v/limit]);
 const [x,y]=xy.at(-1);
 const cost=6*a*s.shares/den;
 const share=n===10?['0','1/6','1/3','1/2','2/3','5/6','1'][s.shares]:fmt(s.shares/10);
 const adjust=s.path.length===1?step('shares','先买股票',s.shares,share+' 股',0,den):head('买入 '+share+' 股','买入花 '+fmt(cost)+' 币');
 const plot='<div class="wfTrail"><svg viewBox="0 0 300 84" aria-hidden="true"><path d="M0 19h300" stroke="#ffce70" stroke-width="2" stroke-dasharray="4 5"/><polyline points="'+xy.map(p=>p.join(',')).join(' ')+'" stroke="#77dfc1" fill="none" stroke-width="3" stroke-linejoin="round"/><circle cx="'+x+'" cy="'+y+'" r="4" fill="#fff"/></svg><span style="left:'+x/3+'%;top:'+y*100/84+'%">'+kit.cat(n===10?0:3)+'</span></div>';
 return adjust+head(last?'股价 '+last+' 币':'股价趋近 0','触发价 '+limit)+plot+
  (!done?row(btn('move:'+(-2*a),'跌 '+2*a,last<=2*a?'disabled':''),btn('move:'+(4*a),'涨 '+4*a),btn('miss','始终没碰线')):'')+
  note(last===0?'股票价值趋近 0，合约也不用付钱。':done?
    '首次碰线卖得 '+fmt(limit*s.shares/den)+' 币，'+gain(limit*s.shares/den-payout)+'。':
    s.path.length>1?'持股市值 '+fmt(last*s.shares/den)+' 币。':'买入要花 '+fmt(cost)+' 币。')+
  (s.path.length>1?row(btn('undo','退一步','class="gameQuiet"'),btn('reset','重新配股','class="gameQuiet"')):'');
}

// For equal probabilities the two prices below have weights D/(D_low + D_high).
function weighted(s){
 const low=s.low/10,high=s.high/10,weight=high/(high+low),forward=80*(1-weight)+120*weight;
 return head('例：两种终价各占一半')+step('low','终价 80 的 D',s.low,fmt(low),6,10)+step('high','终价 120 的 D',s.high,fmt(high),6,10)+
  head('远期报价里的权重')+'<div class="wfWeights"><b style="width:'+100*(1-weight)+'%">80 占 '+fmt(100*(1-weight),1)+'%</b><b>120 占 '+fmt(100*weight,1)+'%</b></div>'+
  cells(['期货报价','100'],['远期报价',fmt(forward)])+
  note(high===low?'两种终价的权重相等。':high<low?'高终价的 D 较小，权重低于一半。':'高终价的 D 较大，权重超过一半。');
}
function settlement(s){
 const interest=10*(s.save-s.borrow)/100;
 return head('例：提前一年结算，收付各占一半')+
  step('save','收 10 币存入',s.save,s.save+'%',0,12,2)+step('borrow','付 10 币借入',s.borrow,s.borrow+'%',0,12,2)+
  cells(['存款到期收',fmt(10+s.save/10)],['借款到期还',fmt(10+s.borrow/10)])+
  note('比起到期才结算，平均'+(interest?'净'+(interest>0?'多收 ':'少收 ')+fmt(Math.abs(interest)/2)+' 币':'不增不减')+'。');
}

function duration(s){
 const dy=(s.rate-3)/100;
 const linear=100-400*dy,bow=1000*dy*dy;
 return head('债价从 100 币出发')+step('rate','收益率',s.rate,s.rate+'%',0,6,.5)+
  row(btn('flip','试试反方向',!dy?'disabled':''),btn('curve:'+(1-s.curve),'加上凸性','aria-pressed="'+!!s.curve+'"'))+
  cells(['久期影响',signed(linear-100)],['凸性修正',s.curve?signed(bow):'未计入'],['估计价格',fmt(linear+s.curve*bow,3)])+
  (dy&&s.curve?note('反向变动同样多，凸性仍加回 '+fmt(bow,3)+' 币。'):'');
}
function bonds(n,s){
 if(n===87){
  const first=-s.a*.5*s.bp,second=-s.b*.2*s.bp;
  return head('每张债券市值 1,000 币')+holdings('a','久期 5 年',s.a,-5,5)+holdings('b','久期 2 年',s.b,-5,5)+
    step('bp','利率变动',s.bp,signed(s.bp)+' 基点',-5,5)+cells(['5 年那笔',signed(first)],['2 年那笔',signed(second)],['合计约',signed(first+second)])+
    (s.a*5+s.b*2===0&&s.a?note('两笔利率风险正好抵消。'):s.a+s.b===0&&s.a?note('市值抵消了，利率风险还在。'):'');
 }
 const tickets=holdings('a',n===70?'8% 固定债':'固定债',s.a)+holdings('b','浮息债',s.b);
 if(n===33){
  const fixed=350*s.a,floating=50*s.b;
  return tickets+cells(['固定债贡献',signed(fixed)],['浮息债贡献',signed(floating)],['金额久期',fmt(fixed+floating)])+
    (s.a===3&&s.b===-2?note('除以现价 100，修正久期为 '+fmt((fixed+floating)/100)+' 年。'):'');
 }
 const principal=100*(s.a+s.b),interest=4*s.a+s.b*s.resetRate/2,goal=8-s.resetRate/2;
 const ok=principal===100&&s.b===-1,z=1.04;
 const d=(s.a*(2/z**2+104/z**3)+s.b*52/z**2)/100;
 return head('每张面值 100，试配反向浮息债')+tickets+step('resetRate','下期浮息年率',s.resetRate,s.resetRate+'%',0,20,2)+
  '<div class="wfTable wfBond"><span></span><span>首期息</span><span>末期息</span><span>本金</span>'+
   '<span>目标</span><b>4</b><b>'+fmt(goal)+'</b><b>100</b>'+
   '<span>组合</span><b>'+4*(s.a+s.b)+'</b><b>'+fmt(interest)+'</b><b>'+principal+'</b></div>'+
  (ok?note('两期都配平。现价 100 币，修正久期约 '+fmt(d,3)+' 年。'):principal===100&&interest===goal?note('这一档配平了，换个浮息年率试试。'):'');
}

const targets=n=>n===20?[31,21,30]:[30,25,22,20];
function volatility(n,s){
 const market=targets(n),values=s.split?s.rates:market.map(()=>s.rate);
 const labels=n===20?['低','中','高']:['40','50','60','70'];
 const x=i=>(i+.5)*300/market.length,y=v=>23+(35-v)*3.5;
 const line=vs=>vs.map((v,i)=>x(i)+','+y(v)).join(' ');
 const matched=market.filter((v,i)=>v===values[i]).length;
 return head(n===20?'行权价从低到高':'例：四档行权价','对上 '+matched+' / '+market.length+' 档')+
  choice('split',[0,1],['共用波动率','逐档调节'],s.split)+
  '<div class="wfSurface"><svg viewBox="0 0 300 105" aria-hidden="true"><polyline points="'+line(market)+'" stroke="#ffd67c" stroke-dasharray="5 5" fill="none" stroke-width="2"/>'+
  '<polyline points="'+line(values)+'" stroke="#7ae2d9" fill="none" stroke-width="3"/>'+
  values.map((v,i)=>'<circle cx="'+x(i)+'" cy="'+y(market[i])+'" r="5" fill="#ffd67c"/><circle cx="'+x(i)+'" cy="'+y(v)+'" r="8" fill="#193454" stroke="#7ae2d9" stroke-width="3"/><text x="'+x(i)+'" y="'+(y(v)-10)+'" fill="#affff8" text-anchor="middle" font-size="14">'+v+'%</text><text x="'+x(i)+'" y="100" text-anchor="middle" fill="#e0edff" font-size="14">'+labels[i]+'</text>').join('')+
  '</svg></div><div class="wfTargets">'+market.map((v,i)=>btn('snap:'+i,v+'%','aria-label="对准第 '+(i+1)+' 档的 '+v+'%"')).join('')+'</div>'+
   note(matched===market.length?'每档都和市场吻合了。':'拖动蓝线，或点金色数字对准市场。');
}

function experiment(n){
 switch(n){
  case 2:return ['试报看跌价',{x:40,quote:3},s=>parity(n,s)];
  case 3:return ['存钱等到期',{cash:45,x:60,buy:0},s=>early(n,s)];
  case 10:case 76:return ['触线卖股',{shares:0,path:[n===10?6:12]},(s,kit)=>barrier(n,s,kit)];
  case 20:case 61:return ['调出市场波动率',{split:0,rate:26,rates:targets(n).map(()=>26)},s=>volatility(n,s)];
  case 32:return ['让收益率转向',{rate:3,curve:0},duration];
  case 33:case 70:return ['拼出反向浮息债',{a:0,b:0,resetRate:8},s=>bonds(n,s)];
  case 35:return ['给终价分配权重',{low:9,high:9},weighted];
  case 38:return ['行权收付实验',{spot:50,k:40},strike];
  case 40:return ['用股票复制期权组合',{x:60,stock:0,div:0,loan:0},s=>parity(n,s)];
  case 43:return ['提前收取行权款',{rate:6,year:3},s=>early(n,s)];
  case 72:return ['存款和补款',{save:4,borrow:4},settlement];
  case 82:return ['用看涨和看跌合成买股',{x:40,c:0,p:0},s=>parity(n,s)];
  case 87:return ['配平两笔利率风险',{a:1,b:0,bp:1},s=>bonds(n,s)];
 }
}
function run(root,n,kit){
 let [,s,render]=experiment(n);
 root.classList.add('wf');
 function draw(focus,direction){
  root.innerHTML=render(s,kit);
  if(focus){
   const [action]=focus.split(':'),buttons=[...root.querySelectorAll('button:enabled')];
   const options=buttons.filter(b=>b.dataset.wf.split(':')[0]===action);
   const next=options.find(b=>b.dataset.wf===focus)||
    options.find(b=>Math.sign(Number(b.dataset.wf.split(':')[1])-s[action])===direction)||
    options[0]||buttons[0];
   next?.focus({preventScroll:true});
  }
 }
 function adjust(i,v){
  if(s.split)s.rates[i]=v;
  else s.rate=v;
 }
 root.onclick=e=>{
  const b=e.target.closest('button[data-wf]');
  if(!b||b.disabled)return;
  const [key,val]=b.dataset.wf.split(':'),v=Number(val),cmd=b.dataset.wf,direction=Math.sign(v-s[key]);
  if(key==='move')s.path.push(Math.min(n===10?15:30,s.path.at(-1)+v));
  else if(key==='miss')s.path.push(0);
  else if(key==='undo')s.path.pop();
  else if(key==='reset')s=experiment(n)[1];
  else if(key==='flip')s.rate=6-s.rate;
  else if(key==='snap')adjust(v,targets(n)[v]);
  else{
   s[key]=v;
   if(key==='stock'&&!v)s.div=0;
  }
  draw(!e.detail?cmd:null,direction);
 };
 if(n===20||n===61){
  let drag;
  const move=e=>{
   const {box,index}=drag;
   adjust(index,clamp(Math.round(35-((e.clientY-box.top)*105/box.height-23)/3.5),18,35));
   draw();
  };
  root.onpointerdown=e=>{
   const plot=e.target.closest('.wfSurface');
   if(!plot||e.button!==0||!e.isPrimary)return;
   const box=plot.getBoundingClientRect(),len=s.rates.length;
   drag={id:e.pointerId,box,index:clamp(Math.floor((e.clientX-box.left)/box.width*len),0,len-1)};
   root.setPointerCapture(e.pointerId);
   kit.explore();move(e);
  };
  root.onpointermove=e=>{if(drag?.id===e.pointerId)move(e)};
  root.onpointerup=root.onlostpointercapture=root.onpointercancel=e=>{
   if(drag?.id===e.pointerId&&e.target===root)drag=null;
  };
 }
 draw();
}
for(const n of [2,3,10,20,32,33,35,38,40,43,61,70,72,76,82,87]){
 const [name]=experiment(n);
 window.CatGames.register('6-'+n,name,(root,q,kit)=>run(root,n,kit));
}
})();
