// Hands-on number, counting and sampling problems. No quiz choices are touched.
(()=>{
'use strict';
const range=n=>Array.from({length:n},(_,i)=>i);
const sum=a=>a.reduce((x,y)=>x+y,0);
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const fmt=(x,k=3)=>String(Number(x.toFixed(k))).replace('-','−');
const btn=(id,text,on=false,attrs='')=>'<button type="button" data-wl="'+id+'"'+(on?' aria-pressed="true"':'')+' '+attrs+'>'+text+'</button>';
const off=b=>b?'disabled':'';
const named=name=>'aria-label="'+name+'"';
const grid=(n,content,cls='')=>'<div class="wlTiles '+cls+'" style="--wlCols:'+n+'">'+content.join('')+'</div>';
const top=(left,right='')=>'<div class="wlBar"><span>'+left+'</span><strong>'+right+'</strong></div>';
const status=text=>text?'<div class="gameStatus" role="status">'+text+'</div>':'';
const svg=(w,h,body,cls='')=>'<svg aria-hidden="true" viewBox="0 0 '+w+' '+h+'" class="'+cls+'">'+body+'</svg>';
const go=(id,label)=>btn(id,label,false,'class="gameGo"');
const specs={};
function add(id,title,init,view,change){specs[id]={title,init,view,change}}
function mount(root,q,kit){
 const {init,view,change}=specs[q.key];
 let s=init(),past=[],drag=null;
 root.classList.add('wlBoard');
 function draw(focus){
  const [content,note='',actions='']=view(s,kit.cat);
  const controls=(past.length&&!['7-5','7-40','7-23'].includes(q.key)?btn('undo','撤销',false,'class="gameQuiet"'):'')+actions+
    (past.length&&!['7-5','7-40'].includes(q.key)?btn('reset','重来',false,'class="gameQuiet"'):'');
  root.innerHTML=content+status(note)+(controls?'<div class="gameActions">'+controls+'</div>':'');
  if(focus){
   const el=root.querySelector('[data-wl="'+focus+'"]:enabled')||root.querySelector('button:enabled');
   el?.focus({preventScroll:true});
  }
 }
 const remember=st=>{if(past.length>=100)past.shift();past.push(st)};
 function apply(cmd,focus){
  if(cmd==='undo'){if(!past.length)return;s=past.pop()}
  else if(cmd==='reset'){s=init();past=[]}
  else{
   const next=JSON.parse(JSON.stringify(s)),[op,val]=cmd.split(':');
   if(change(next,op,Number(val))===false)return;
   remember(s);s=next;
  }
  draw(focus?cmd:'');
 }
 root.onclick=e=>{
  const b=e.target.closest('button[data-wl]');
  if(!b||b.disabled)return;
  apply(b.dataset.wl,!e.detail);
 };
 // Drawing, dragging the test point and moving the quote window each make
 // one undoable edit. Keep the original touch target connected until release.
 if(['7-5','7-40','7-23','7-30'].includes(q.key)){
  const update=e=>{
   const {rect:r,kind,base}=drag;
   const x=clamp((e.clientX-r.left)/r.width,0,1),y=clamp((e.clientY-r.top)/r.height,0,1);
   s={...base};
   const plane=root.querySelector('[data-wl-plane]');
   if(kind==='window'){
    const n=s.prices.length,start=Math.floor((drag.x-r.left)/r.width*n);
    const held=drag.moved&&start<=base.last&&start>base.last-base.width;
    setWindow(s,held?base.last+Math.round((e.clientX-drag.x)*n/r.width):Math.floor(x*n));
    [...plane.children].forEach((el,i)=>el.classList.toggle('in',i<=s.last&&i>s.last-s.width));
   }
   if(kind==='test'){
    s.x=Math.round(x*100);s.y=Math.round((1-y)*100);
    const dot=plane.querySelector('circle'),cx=s.x*2.4,cy=120-s.y*1.2;
    dot.setAttribute('cx',cx);dot.setAttribute('cy',cy);
    plane.querySelector('[stroke-dasharray]').setAttribute('d','M'+cx+' 120V0M0 '+cy+'H240');
    root.querySelector('.wlBar span').textContent='横坐标 '+fmt(s.x/100);
    root.querySelector('.wlBar strong').textContent='高度 '+fmt(s.y/50,4);
    root.querySelector('.gameStatus').textContent=verdict(s);
   }
   if(kind==='map'){
    drop(s,x,y);
    plane.style.setProperty('--dotX',x*100+'%');plane.style.setProperty('--dotY',y*100+'%');
    plane.classList.add('wlDrop');
   }
  };
  root.onpointerdown=e=>{
   const area=e.target.closest('[data-wl-plane]');
   if(!e.isPrimary||e.button!==0||!area||drag)return;
   const kind=area.dataset.wlPlane;
   drag={id:e.pointerId,kind,base:s,rect:area.getBoundingClientRect(),x:e.clientX};
   root.setPointerCapture(e.pointerId);
   if(kind!=='window')update(e);
  };
  root.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   if(drag.kind==='window'&&!drag.moved&&Math.abs(e.clientX-drag.x)<5)return;
   drag.moved=true;update(e);
  };
  root.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   update(e);remember(drag.base);drag=null;kit.explore();draw();
  };
  root.onlostpointercapture=root.onpointercancel=e=>{
   if(!drag||e.target!==root||drag.id!==e.pointerId)return;
   s=drag.base;drag=null;draw();
  };
  root.addEventListener('touchmove',e=>{if(drag&&(drag.kind!=='window'||drag.moved)&&e.cancelable)e.preventDefault()},{passive:false});
 }
 draw();
}

function fives(n){
 let k=0;while(n>0&&n%5===0){k++;n/=5}return k;
}
const multiples=range(27).map(i=>5*(i+1));
add('2-8','拆出藏着的 5',()=>({extra:multiples.map(()=>0)}),s=>{
 const found=sum(s.extra);
 const cards=multiples.map((v,i)=>btn('factor:'+i,v+(s.extra[i]?'<small aria-label="已多取 '+s.extra[i]+' 个因子 5">'+'●'.repeat(s.extra[i])+'</small>':''),s.extra[i]>0,
  off(!!s.extra[i]&&s.extra[i]===fives(v)-1)));
 return [top('每个数先取出一个 5','已取 '+(27+found)+' 个')+grid(6,cards,'wlLedger'),
  found===6?'都找齐了。125 能拆出三个 5。':s.note||'还有哪些数能再拆出一个 5？'];
},(s,op,i)=>{
 const n=multiples[i],k=s.extra[i]+1;
 if(fives(n)>k){s.extra[i]++;s.note=n+' ＝ '+Array(k+1).fill(5).concat(n>5**(k+1)?[n/5**(k+1)]:[]).join(' × ')}
 else s.note=n+' ÷ 5 ＝ '+n/5+'，不能再整除 5。';
});

const bases=[1.2,Math.sqrt(1.5),1.5**(2/3),1.45,1.5**1.5,2.25];
const baseLabels=['1.2','√1.5','<span>1.5<sup>2/3</sup></span>','1.45','<span>1.5<sup>3/2</sup></span>','2.25'];
function raise(x,v){return v>1e5?1e6:Math.min(1e6,x**v)}
add('2-10','自己转动幂塔星盘',()=>({i:0,seq:[bases[0]]}),s=>{
 const v=s.seq.at(-1),limit=v>=1e6,step=s.seq.length-1;
 const trail=s.seq.slice(-4).map(x=>x>=1e6?'≥10⁶':fmt(x,5)).join(' → ');
 return [top('底数 x','目标 1.5')+grid(3,bases.map((_,i)=>btn('base:'+i,baseLabels[i],s.i===i)))+
  '<div class="wlRibbon">'+trail+'</div>',limit?'读数已超过显示范围。':step?'第 '+step+' 次，'+baseLabels[s.i]+' 的 '+fmt(s.seq.at(-2),5)+' 次方 ≈ '+fmt(v,5):'',
  limit?'':go('power:1','升一次')+btn('power:10','连按十次')];
},(s,op,i)=>{
 if(op==='base'){s.i=i;s.seq=[bases[i]];return}
 for(let j=0;j<i&&s.seq.at(-1)<1e6;j++)s.seq.push(raise(bases[s.i],s.seq.at(-1)));
});

const positions=[[50,50],[50,13],[85,36],[73,84],[27,84],[15,36]];
const handshake=(a,b)=>Math.min(a,b)*10+Math.max(a,b);
function degrees(edges){
 const d=[5,1,1,1,1,1];for(const k of edges){d[Math.floor(k/10)]++;d[k%10]++}return d;
}
add('2-46','六只猫的欢迎会',()=>({links:[],pick:0}),(s,cat)=>{
 const d=degrees(s.links);
 const lines=[1,2,3,4,5,...s.links].map(k=>{
  const [x,y]=positions[Math.floor(k/10)],[u,v]=positions[k%10];
  return '<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+(k<10?'#678fb3':'#ffd475')+'" stroke-width="1.6" '+(k<10?'stroke-dasharray="3 2"':'')+'/>';
 }).join('');
 const cats=positions.map(([x,y],i)=>btn('cat:'+i,cat(i)+'<b>'+(i?'':'船长 ')+d[i]+'</b>',s.pick===i&&!!i,
  'style="left:'+x+'%;top:'+y+'%" '+named((i?i+' 号猫':'船长')+'，握手 '+d[i]+' 次')+' '+off(!i))).join('');
 const same=d.find(n=>d.filter(v=>v===n).length>1);
 return [top('先试 6 只猫','握手 '+(5+s.links.length)+' 次')+
  '<div class="wlParty">'+svg(100,100,lines).replace('<svg ','<svg preserveAspectRatio="none" ')+cats+'</div>',
  s.pick?'再选一只猫，连线或取消连线。':'有 '+d.filter(n=>n===same).length+' 只猫都握了 '+same+' 次手。'];
},(s,_,i)=>{
 if(!s.pick||s.pick===i){s.pick=s.pick===i?0:i;return}
 const k=handshake(i,s.pick);
 if(s.links.includes(k))s.links=s.links.filter(v=>v!==k);else s.links.push(k);
 s.pick=0;
});

function ice(n,layers){
 const cubes=[];
 for(let layer=n;layer>0;layer--){
  if(!layers.includes(layer))continue;
  const y0=10+10*(layer-1);
  for(let y=0;y<layer;y++)for(let x=0;x<layer;x++){
   cubes.push('<g transform="translate('+(60+9*(x-y))+' '+(y0+5*(x+y))+')"><path d="M-9 0L0 5L9 0V10L0 15L-9 10Z" fill="#427eae"/><path d="M-9 0L0 5V15L-9 10Z" fill="#74ccdf"/><path d="M-9 0L0 -5L9 0L0 5Z" fill="'+(layer===n?'#ffe3a0':'#ceedff')+'"/></g>');
  }
 }
 return svg(120,130,'<g stroke="#163e61" stroke-width=".8">'+cubes.join('')+'</g>','wlIce');
}
add('2-54','逐层盘点冰库',()=>({n:4,layers:[1,2,3,4]}),s=>{
 const squares=s.layers.map(i=>i**2),n=s.n,has=s.layers.includes(n);
 const total=sum(squares);
 return [top('点层号装卸冰块','共 '+total+' 块')+
  '<div class="wlStack">'+ice(6,s.layers)+'<div>'+range(6).map(i=>btn('layer:'+(i+1),'第 '+(i+1)+' 层　'+((i+1)**2)+' 块',s.layers.includes(i+1))).join('')+'</div></div>',
  '第 '+n+' 层'+(has?'放入':'取出')+'了 '+n+' × '+n+' ＝ '+n*n+' 块。'];
},(s,_,n)=>{
 s.n=n;
 if(s.layers.includes(n))s.layers=s.layers.filter(v=>v!==n);else s.layers.push(n);
});

const pay=[12,9,15,8,6,10];
add('2-58','六只猫传工资条',()=>({r:20,at:0,clear:false}),(s,cat)=>{
 const value=sum(pay.slice(0,s.at+1))+s.r;
 return [top('私下多加的数 r','纸条上写着 '+(s.clear?value-s.r:value))+
  grid(4,[0,10,20,50].map(x=>btn('mask:'+x,x,s.r===x)))+
  grid(6,pay.map((v,i)=>btn('pass:'+i,cat(i)+'<b>'+v+'</b>',s.at===i,i<s.at?'class="wlPassed"':'')),'wlCats'),
  s.clear?'扣掉 '+s.r+' 后，六只猫共赚 '+(value-s.r)+' 币。':s.at===5?'纸条回到阿橘手里，T ＝ '+value+'。':'已加上前 '+(s.at+1)+' 只猫的日薪。',
  s.clear?'':s.at===5?go('clear','扣掉 r'):go('forward','往后传')];
},(s,op,i)=>{if(op==='mask')s.r=i;if(op==='pass')s.at=i;if(op==='forward')s.at++;s.clear=op==='clear'});


// Horner's method. The coefficients are usable in any order, including
// wrong orders. The register always shows exactly what that order computes.
const coeffs=[3,-2,5,-4,1,6,-3];
function fold(order){
 const log=[];
 for(const i of order)log.push((log.at(-1)||0)*2+coeffs[i]);
 return log;
}
for(const key of ['7-4','7-39'])add(key,'一只猫的累加器',()=>({order:[],n:3}),s=>{
 const trace=fold(s.order),k=trace.length,c=coeffs[s.order.at(-1)];
 const cards=range(s.n+1).map(i=>btn('term:'+i,fmt(coeffs[i]),false,off(s.order.includes(i))));
 const wrong=s.order.some((v,i)=>v!==i);
 const scale=key==='7-39'?grid(3,[2,3,6].map(n=>btn('degree:'+n,n+' 次式',n===s.n))):'';
 return [scale+top('按顺序读系数，x ＝ 2','已乘 '+Math.max(0,k-1)+' 次')+grid(s.n+1,cards)+
  (k?'<div class="wlRibbon">'+trace.map(x=>fmt(x)).join(' → ')+'</div>':''),
  wrong?'系数顺序变了，算的是另一个多项式。':k<2?'':fmt(trace[k-2])+' × 2 '+(c<0?'− ':'＋ ')+Math.abs(c)+' ＝ '+fmt(trace.at(-1))];
},(s,op,i)=>{
 if(op==='degree'){s.n=i;s.order=[]}else s.order.push(i);
});

function setWindow(s,last){
 const prev=s.last;
 s.last=clamp(last,s.fixed?s.width-1:0,s.prices.length-1);
 const price=s.prices,w=s.width;
 s.delta='';
 if(prev>=w-1&&s.last>=w-1&&Math.abs(prev-s.last)===1){
  const a=prev<s.last?prev-w+1:prev,b=prev<s.last?s.last:s.last-w+1;
  s.delta='移出 '+price[a]+'，加入 '+price[b]+'。';
 }
}
for(const key of ['7-5','7-40'])add(key,'拖动均价窗口',()=>key==='7-5'?
 {fixed:true,prices:[9,10,13,12,16,19],last:4,width:5}:
 {prices:[9,10,13,12,16,19,8,11],last:0,width:3},s=>{
 const w=s.width,j=s.last,lo=Math.max(j+1-w,0),arr=s.prices.slice(lo,j+1),total=sum(arr);
 const tiles=s.prices.map((v,i)=>'<span class="'+(i>=lo&&i<=j?'in':'')+'"><i style="height:'+v*2+'px"></i><b>'+v+'</b></span>');
 return [top(s.fixed?'最近 5 笔报价':'第 '+(j+1)+' 笔，共 '+Math.max(0,j+2-w)+' 个均价',arr.length===w?'均价 '+fmt(total/w,2)+' 币':'还差 '+(w-arr.length)+' 笔')+
  '<div data-wl-plane="window" class="wlQuotes">'+tiles.join('')+'</div>',
  (s.delta||'')+(arr.length===w?'合计 '+total+' 币。':''),
  s.fixed?(j===4?go('move:1','加入 19 币的新成交'):btn('move:-1','换回原来五笔')):
   btn('move:-1','上一笔',false,off(j===0))+btn('size:-1','−',false,named('缩短窗口')+' '+off(w===1))+
   '<b>'+w+' 笔</b>'+btn('size:1','＋',false,named('加长窗口')+' '+off(w===s.prices.length))+
   btn('move:1','下一笔',false,off(j===s.prices.length-1))];
},(s,op,i)=>{if(op==='size'){s.width+=i;s.delta=''}else setWindow(s,s.last+i)});

function coinRun(flip){
 let tossed=0;
 for(;;){
  const a=flip(),b=flip();tossed+=2;
  if(a||b)return {tossed,won:a&&b};
 }
}
add('7-19','两枚船签',()=>({coins:[true,false],rolls:0,result:'',stats:''}),s=>{
 const done=s.result==='出局'||s.result==='中奖';
 return [top('点硬币翻面','已抛 '+s.rolls+' 次')+
  '<div class="wlCoins">'+s.coins.map((v,i)=>btn('flip:'+i,(v?'正':'反'),v,named('翻第 '+(i+1)+' 枚'))).join('')+'</div>',
  (s.result?s.result+'。':'')+s.stats,go('settle',done?'另开一局':'抛这两枚')+btn('test','随机试 1000 局')];
},(s,op,i)=>{
 if(op==='test'){
  let wins=0,tosses=0;
  for(let j=0;j<1000;j++){const a=coinRun(()=>Math.random()<.5);wins+=Number(a.won);tosses+=a.tossed}
  s.stats='随机 1000 局中，中奖 '+wins+' 局，平均每局抛 '+fmt(tosses/1000)+' 次。';
 }else if(op==='flip'){
  s.coins[i]=!s.coins[i];
  if(s.result!=='上轮都是反面，再抛一轮'){s.rolls=0;s.result=''}
 }else{
  if(['出局','中奖'].includes(s.result))s.rolls=0;
  s.rolls+=2;
  const [a,b]=s.coins;s.result=a&&b?'中奖':a||b?'出局':'上轮都是反面，再抛一轮';
 }
});

const fish=[30,37,41,50];
function minnow(i){
 const colour=['#94d7ff','#ffb281','#a3ead4','#f8d783'][i%4];
 return svg(36,22,'<g shape-rendering="crispEdges"><path d="M4 8H7V5H12V3H22V6H26V9H28V6H32V4H35V18H31V16H28V13H25V16H21V18H11V16H6V14H3V9H4Z" fill="'+colour+'"/><path d="M9 8H12V11H9Z" fill="#10203c"/><path fill="#fff" opacity=".72" d="M8 13H16V15H22V16H11V15H8ZM15 6H17V11H15Z"/></g>','wlFish');
}
add('7-21','逐船决定是否行权',()=>({use:[false,false,false,false]}),s=>{
 const net=fish.map((v,i)=>s.use[i]?v-40:0),paid=sum(net);
 return [top('点鱼价，按 40 币买入','盈亏 '+fmt(paid)+' 币')+
  grid(4,fish.map((v,i)=>btn('buy:'+i,minnow(i)+v+' 币<b>'+(s.use[i]?(net[i]>0?'＋':'')+fmt(net[i]):'不买')+'</b>',s.use[i])),'wlContracts'),
  net.some(x=>x<0)?'鱼价低于 40 币，买入会亏钱。':s.use.some(Boolean)?'今天值 '+paid+' ÷ 4 × 0.96 ＝ '+fmt(paid/4*.96)+' 币。':''];
},(s,_,i)=>{s.use[i]=!s.use[i]});

function verdict(s){return (s.y<=s.x?'接受':'拒绝')+'。曲线高度为 '+fmt(s.x/50)+'，包络高度为 2。'}
function testPlane(s){
 const x=s.x*2.4,y=120-s.y*1.2;
 return svg(240,120,'<path d="M0 120L240 0V120Z" fill="#18595e"/>'+
  '<path d="M0 120L240 0" stroke="#74e3c8" stroke-width="2"/>'+
  '<path d="M'+x+' 120V0M0 '+y+'H240" stroke="#a6c9dd" stroke-dasharray="4 4"/>'+
  '<text x="11" y="24" fill="#e1eaff">拒绝</text><text x="192" y="108" fill="#adffeb">接受</text>'+
  '<circle cx="'+x+'" cy="'+y+'" r="6" stroke="#30233c" stroke-width="2" fill="#ffce6b"/>');
}
add('7-23','拖动抽样点',()=>({x:70,y:86,used:false}),s=>[
 top('横坐标 '+fmt(s.x/100),'高度 '+fmt(s.y/50,4))+
 '<div class="wlPlane" data-wl-plane="test">'+testPlane(s)+'</div>',
 verdict(s),
 btn('left','←',false,named('向左'))+btn('right','→',false,named('向右'))+btn('up','↑',false,named('升高'))+btn('down','↓',false,named('降低'))+btn('roll','重抽高度')
],(s,op)=>{
 if(op==='roll')s.y=Math.floor(Math.random()*10000)/100;
 if(op==='left'||op==='right')s.x=clamp(s.x+(op==='left'?-10:10),0,100);
 if(op==='down'||op==='up')s.y=clamp(s.y+(op==='down'?-10:10),0,100);
});

const rates=[2,5,10,20,40];
add('7-28','给风暴样本调权重',()=>({rate:20,pay:100,changed:false}),s=>{
 const avg=s.rate*s.pay/100;
 const squares=range(100).map(i=>'<i'+(i<s.rate?' class="storm"':'')+'></i>').join('');
 return [top('每 100 条模拟航线','风暴 '+s.rate+' 条')+
  '<div class="wlSea">'+squares+'</div>'+grid(5,rates.map(r=>btn('rate:'+r,r+'%',r===s.rate)))+
  top('风暴样本计入多少币？')+grid(5,[5,10,20,40,100].map(x=>btn('pay:'+x,x,x===s.pay))),
  '每条平均 '+fmt(avg)+' 币。'+(!s.changed?'原模型平均 2 币。':avg===2?'和原模型一样。':avg>2?'比原模型多 '+fmt(avg-2)+' 币。':'比原模型少 '+fmt(2-avg)+' 币。')];
},(s,op,i)=>{s[op]=i;s.changed=true});

const inside=([x,y])=>(x-.5)**2+(y-.5)**2<=.25;
function drop(s,x,y){
 s.points=s.points.concat([[x,y]]);s.random=false;
}
function field(points){
 const dots=['',''];
 for(const p of points)dots[Number(inside(p))]+='M'+(p[0]*160).toFixed(1)+' '+(p[1]*160).toFixed(1)+'h.1';
 return svg(160,160,'<circle cx="80" cy="80" r="79.5" stroke="#71d3d6" fill="#154956"/>'+
  dots.map((path,i)=>path?'<path d="'+path+'" stroke="'+(i?'#96ffcf':'#ffc078')+'" stroke-linecap="round" stroke-width="'+(points.length>500?2:4)+'"/>':'').join(''));
}
add('7-30','海图撒点',()=>({points:[],random:false}),s=>{
 const n=s.points.length,k=s.points.filter(inside).length;
 return [top(n?s.random?'均匀随机':'手动试点':'手点海图或随机撒点','圆内 '+k+' / '+n)+
  '<div class="wlMap" data-wl-plane="map">'+field(s.points)+'</div>',
  !n?'':s.random?'π ≈ 4 × '+k+' ÷ '+n+' ＝ '+fmt(4*k/n,4):'手动选的点不代表均匀抽样。',
  btn('spray:100','撒 100 点')+go('spray:2000','撒 2000 点')];
},(s,op,n)=>{
 if(op==='spray'){s.random=true;s.points=range(n).map(()=>[Math.random(),Math.random()])}
});

function heatStep(v,r){
 return v.map((x,i)=>i===0||i===v.length-1?0:x+r*(v[i-1]-2*x+v[i+1]));
}
function heatStart(size=5,source=2){
 const v=range(size).map(i=>i===source?10:0);
 return {v,size,at:0};
}
add('7-32','给网格加密',()=>({...heatStart(),scale:1}),s=>{
 const r=.4*(s.size===5?1:4)/s.scale;
 const bars=s.v.map((v,i)=>btn('heat:'+i,'<i style="height:'+clamp(Math.abs(v)*4,1,55)+'px;background:'+(v<0?'#75d4ff':'#ffa665')+'"></i><b>'+fmt(v,1)+'</b>',false,
  named('第 '+(i+1)+' 格，温度 '+fmt(v,2))+' '+off(i===0||i===s.size-1)));
 return [top('第 '+s.at+' 步','Δt / Δx² ＝ '+fmt(r))+
  grid(s.size,bars,'wlHeat')+grid(2,[5,9].map(x=>btn('space:'+x,x===5?'原间距':'间距减半',s.size===x)))+
  grid(4,[1,2,4,8].map(x=>btn('time:'+x,x===1?'原步长':'1/'+x,s.scale===x))),
  !s.at?'点一格加热到 10 度。':s.v.some(v=>v<0)?'出现了负温度。把时间步长调小再试。':'热量从热的格子向两边扩散。',
  s.at<4&&!s.v.some(v=>v<0)?go('step','走一步'):btn('space:'+s.size,'重新加热')];
},(s,op,i)=>{
 if(op==='step'){s.v=heatStep(s.v,.4*(s.size===5?1:4)/s.scale);s.at++;return}
 if(op==='time')s.scale=i;
 const size=op==='space'?i:s.size;
 Object.assign(s,heatStart(size,op==='heat'?i:(size-1)/2));
});

add('7-35','逐张找鱼票',()=>({n:6,where:3,seen:0,records:{}}),s=>{
 const done=s.seen===s.where;
 const found=Object.values(s.records);
 const tickets=range(s.n).map(j=>{
  const i=j+1,opened=i<=s.seen;
  return btn('hide:'+i,'<b>'+i+'</b>'+(opened?(s.where===i?minnow(3):'空'):'？'),s.where===i,named('目标放在第 '+i+' 张'));
 });
 return [top('点票号放目标','已查 '+s.seen+' 张')+grid(s.n,tickets,'wlTickets'),
  found.length?'已试 '+found.length+' 个位置，平均查 '+fmt(sum(found)/found.length,2)+' 张。':'',
  btn('count:-1','−',false,named('减少票数')+' '+off(s.n<=2))+'<b>'+s.n+' 张</b>'+btn('count:1','＋',false,named('增加票数')+' '+off(s.n>=8))+
  (done?btn('again','再找一次'):btn('one','翻一张')+go('scan','查到底'))];
},(s,op,i)=>{
 if(op==='count'){s.n+=i;s.where=Math.min(s.where,s.n);s.records={};s.seen=0}
 else if(op==='hide'){s.where=i;s.seen=0}
 else if(op==='again')s.seen=0
 else{s.seen=op==='scan'?s.where:Math.min(s.where,s.seen+1);if(s.seen===s.where)s.records[s.where]=s.seen}
});
if(typeof window!=='undefined'&&window.CatGames){
 for(const [id,{title}] of Object.entries(specs))window.CatGames.register(id,title,mount);
}
if(typeof module!=='undefined')module.exports={specs,fold,coinRun,inside,drop,setWindow,heatStep,heatStart,fives,raise,degrees,handshake};
})();
