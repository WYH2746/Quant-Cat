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
const targets=n=>n===20?[31,21,30]:[30,25,22,20];
function run(root,n,kit,experiment){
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
window.CatGames.parts["workshop-fin"]={clamp,fmt,signed,gain,btn,row,head,note,cells,choice,step,holdings,priceRow,exercise,cases,strike,targets,run};
})();
