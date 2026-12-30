// Tiny experiments on the actual question data. State is local to a single attempt.
(()=>{
'use strict';
const range=n=>Array.from({length:n},(_,i)=>i);
const sum=a=>a.reduce((n,x)=>n+x,0);
function shuffle(list){
 const a=list.slice();
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
const seq=n=>range(n).map(i=>i+1);
const up=(a,b)=>a-b;
const num=x=>String(x).replace('-','−');
const sign=x=>x>0?'＋'+x:num(x);
const button=(op,label,css='',extra='')=>`<button type="button" data-ap="${op}" class="${css}" ${extra}>${label}</button>`;
const picked=on=>'aria-pressed="'+!!on+'"';
const off=when=>when?'disabled':'';
const grid=(n,body,css='')=>`<div class="apRow ${css}" style="--cols:${n}">${body}</div>`;
const card=(n,css='')=>`<span class="apCard ${css}">${n}</span>`;
const bar=(text,other='')=>`<div class="apBar"><span>${text}</span>${other?'<strong>'+other+'</strong>':''}</div>`;
const spec=[];
const register=(ids,title,init,render,change)=>{for(const n of ids)spec.push({id:'7-'+n,n,title,init,render,change})};
function play(root,q,kit,game){
 const {init,render,change,n}=game;
 root.classList.add('apBoard');
 let s=init(n),past=[];
 function draw(focus){
  const {body,note='',actions='',again='重来',undo=true}=render(s,n,kit);
  root.innerHTML=body+'<div role="status" class="gameStatus"'+(note?'':' hidden')+'>'+note+'</div><div class="gameActions">'+
   (undo?button('undo','撤销','gameQuiet',off(!past.length)):'')+actions+button('start',again,'gameQuiet')+'</div>';
  if(focus){
   const next=root.querySelector('[data-ap="'+focus+'"]:enabled')||root.querySelector('.apRow button:enabled,.gameActions .gameGo:enabled')||root.querySelector('button:enabled');
   next?.focus({preventScroll:true});
  }
 }
 // A day range can be dragged in either direction. Capture only after a
 // horizontal drag, so a tap still selects an endpoint and scroll remains native.
 let drag=null;
 // A horizontal flick can otherwise swallow a quick tap on Undo in Chrome.
 // Leave vertical scrolling alone until a drag has actually started.
 if(days[n]||n===6||n===41)root.addEventListener('touchmove',e=>{
  if(drag?.active&&e.cancelable)e.preventDefault();
 },{passive:false});
 if(days[n]){
  const column=x=>Math.max(0,Math.min(days[n].length-1,Math.floor((x-drag.rect.left)/drag.rect.width*days[n].length)));
  root.onpointerdown=e=>{
   const day=e.target.closest('.apDay');
   if(!day||!e.isPrimary||e.button!==0)return;
   drag={x:e.clientX,id:e.pointerId,lo:Number(day.dataset.ap.split(':')[1]),rect:day.parentElement.getBoundingClientRect()};
  };
  root.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   if(!drag.active&&Math.abs(e.clientX-drag.x)<6)return;
   if(!drag.active){root.setPointerCapture(e.pointerId);drag.active=true;kit.explore()}
   const hi=column(e.clientX),r=bestDays(days[n],drag.lo,hi);
   root.querySelectorAll('.apDay').forEach((el,j)=>el.setAttribute('aria-pressed',String(j>=r.l&&j<=r.h)));
   root.querySelector('.apBar span').textContent=dayLabel(r)+'　'+sign(r.value)+' 币';
   root.querySelector('.gameStatus').hidden=true;
  };
  root.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   if(drag.active){
    const hi=column(e.clientX);
    if(past.length>=128)past.shift();
    past.push(s);s={...s,lo:drag.lo};chooseDays(s,hi,n);draw();
   }
   drag=null;
  };
  root.onpointercancel=root.onlostpointercapture=e=>{
   // On touch, transferring implicit capture from the day to the board also
   // fires lostpointercapture on the day. The board still owns this drag.
   if(e.type==='lostpointercapture'&&e.target!==root)return;
   if(!drag||drag.id!==e.pointerId)return;
   if(drag.active)draw();
   drag=null;
  };
 }
 if(n===6||n===41){
  // Keep the drop targets fixed while the yellow crate follows the pointer.
  root.onpointerdown=e=>{
   const tile=e.target.closest('.apBoxes .gold');
   if(!tile||!e.isPrimary||e.button!==0)return;
   const boxes=Array.from(tile.parentNode.children,t=>t.getBoundingClientRect());
   drag={tile,boxes,id:e.pointerId,x:e.clientX,slot:s.at};
   tile.setPointerCapture(e.pointerId);
  };
  root.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const {tile,boxes,x}=drag,dx=e.clientX-x;
   if(!drag.active&&Math.abs(dx)<5)return;
   drag.active=true;
   const first=boxes[0],start=boxes[s.at],delta=Math.min(4,Math.max(first.left-start.left,dx));
   const slot=Math.round(s.at+delta/(boxes[1].left-first.left));
   tile.style.transform='translate('+delta+'px,-9px)';
   if(drag.slot!==slot){
    tile.parentNode.children[drag.slot].classList.remove('apDrop');
    drag.slot=slot;
    if(slot<s.at)tile.parentNode.children[slot].classList.add('apDrop');
   }
  };
  root.onpointerup=root.onpointercancel=root.onlostpointercapture=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const {active,tile,boxes,slot}=drag;
   drag=null;
   tile.style.transform='';
   tile.parentNode.children[slot].classList.remove('apDrop');
   if(!active||e.type!=='pointerup'||e.clientY<boxes[0].top-42||e.clientY>boxes[0].bottom+42)return;
   kit.explore();
   act('insert:'+slot);
  };
 }
 root.onclick=e=>{
  const b=e.target.closest('[data-ap]');
  if(!b||b.disabled)return;
  act(b.dataset.ap,!e.detail);
 };
 function act(cmd,keyboard=false){
  const [op,index]=cmd.split(':');
  if(op==='start'){s=init(n);past=[]}
  else if(op==='undo'){if(!past.length)return;s=past.pop()}
  else{
   const next=typeof structuredClone==='function'?structuredClone(s):JSON.parse(JSON.stringify(s));
   if(change(next,op,Number(index),n)===false)return;
   if(past.length>=128)past.shift();
   past.push(s);s=next;
  }
  draw(keyboard?cmd:null);
 }
 draw();
}

// The crate being inserted is held outside the sorted prefix until it fits.
function insert(s,i){
 const price=s.row[s.at],prefix=s.row.slice(0,s.at);
 if(i<0||i>s.at||s.at===s.row.length)return false;
 if(prefix[i-1]>price||prefix[i]<price){
  s.error=prefix[i-1]>price?price+' 比 '+prefix[i-1]+' 便宜，应该放在它前面。':price+' 比 '+prefix[i]+' 贵，应该放在它后面。';
  return;
 }
 s.last=s.at-i;s.moves+=s.last;
 s.row.splice(s.at,1);s.row.splice(i,0,price);s.at++;s.error='';
}
register([6,41],'鱼箱插入排序',n=>({row:n===6?seq(8).reverse():shuffle(seq(8)),at:1,moves:0}),(s,n)=>{
 const done=s.at===8;
 const row=s.row.map((x,i)=>!done&&i<s.at?
  button('insert:'+i,x,'apCard mint','aria-label="插在 '+x+' 币的鱼箱前"'):card(x,done?'mint':s.at===i?'gold':'')).join('');
 return {body:bar(done?'已按价格排好':'把 '+s.row[s.at]+' 币的鱼箱插在哪箱前？','右移 '+s.moves+' 次')+grid(8,row,'apBoxes'),
  note:s.error||(s.at>1?done?'':s.last?'这次有 '+s.last+' 箱向右移。':'这次不用移动其他箱子。':''),
  actions:(done?'':button('insert:'+s.at,'放在末尾'))+(n===41?button('reverse','从贵到便宜'):''),again:n===41?'打乱':'重来'};
},(s,op,i)=>{if(op==='reverse'){s.row=seq(8).reverse();s.at=1;s.moves=0;s.error=''}else return insert(s,i)});

// Input runs stay sorted. Every append, including a copied tail, is one write.
function mergeStart(n,ordered=false){
 const a=n===7?[8,3,14,1,6,13,10,7,12,16,4,9,11,5,15,2]:ordered?seq(8):shuffle(seq(8));
 return {runs:a.map(x=>[x]),out:[],buffer:[],count:0,level:1};
}
function write(s,j){
 const a=s.runs[0],b=s.runs[1];if(!b)return false;
 const correct=!b.length||a[0]<b[0]?0:1;
 if(j!==correct){s.error='先写入较小的 '+s.runs[correct][0]+'，新的一组才能从小到大。';return}
 s.error='';s.buffer.push(s.runs[j].shift());s.count++;
 if(!a.length&&!b.length){
  s.out.push(s.buffer);s.buffer=[];s.runs.splice(0,2);
  if(!s.runs.length){s.runs=s.out;s.out=[];s.level++}
 }
}
function merge(s,op,j){
 if(s.runs.length<2)return false;
 if(op==='take')return write(s,j);
 const level=s.level,count=s.runs.length;
 do{
  const [a,b]=s.runs;write(s,!b.length||a[0]<b[0]?0:1);
 }while(level===s.level&&(op==='level'||s.runs.length===count));
}
register([7,42],'合并鱼箱和船号',n=>mergeStart(n),(s,n)=>{
 const done=s.runs.length===1,total=n===7?16:8;
 const runs=s.runs.slice(0,2).map((a,i)=>'<div class="apRun">'+(a.length?button('take:'+i,a[0],'apFront','aria-label="写入 '+a[0]+'"')+a.slice(1).map(x=>card(x)).join(''):'已取完')+'</div>').join('');
 const filled=s.out.flat().concat(s.buffer);
 return {body:bar(done?'全部排好':'第 '+s.level+' 层，先取小的','写入 '+s.count+' 次')+
  (done?'':runs)+grid(8,range(total).map(i=>card((done?s.runs[0]:filled)[i]??'·',done||i<filled.length?'mint':'')).join(''),'apBoxes'),
  note:s.error,actions:(done?'':button('pair','合完这组')+button('level','合完这层'))+(n===42?button('ordered','试试有序输入'):''),again:n===7?'重来':'打乱'};
},(s,op,i,n)=>{if(op==='ordered'){Object.assign(s,mergeStart(n,true));s.error=''}else return merge(s,op,i)});

// Splitting at a pivot exposes only comparisons between the pivot and its own run.
function partition(s,index){
 if(index<0||index>=s.a.length||s.fixed.includes(index))return false;
 const pivot=s.a[index];
 const lo=Math.max(-1,...s.fixed.filter(i=>i<index))+1,hi=Math.min(s.a.length,...s.fixed.filter(i=>i>index));
 const part=s.a.slice(lo,hi);
 if(part.length<2)return false;
 s.count+=part.length-1;
 s.last=part.length-1;s.pivot=pivot;
 if(s.result==null&&part.includes(3)&&part.includes(7)&&pivot>=3&&pivot<=7)s.result=pivot;
 const l=part.filter(x=>x<pivot),r=part.filter(x=>x>pivot);
 s.a.splice(lo,part.length,...l,pivot,...r);s.fixed.push(lo+l.length);
 if(l.length===1)s.fixed.push(lo);if(r.length===1)s.fixed.push(hi-1);
}
register([8,43],'自己挑快排基准',n=>({a:shuffle(seq(n===8?9:10)),fixed:[],count:0}),(s,n)=>{
 const pair=n===8,done=pair?!!s.result:s.fixed.length===s.a.length;
 const msg=pair&&done?([3,7].includes(s.result)?s.result+' 当基准，3 和 7 直接比较了。':s.result+' 把 3 和 7 分到了两组，不会再直接比较。'):
  s.last?'基准 '+s.pivot+' 和同组的 '+s.last+' 个数各比一次。':'';
 return {body:bar(done?'本局结束':'点一个数当基准','比较 '+s.count+' 次')+
  grid(5,s.a.map((x,i)=>button('pivot:'+i,x,(s.fixed.includes(i)?'apFixed ':'')+(pair&&[3,7].includes(x)?'apTarget':''),off(done||s.fixed.includes(i)))).join('')),note:msg,
  actions:done?'':button('lot','随机选','gameGo'),again:'打乱'};
},(s,op,i,n)=>{
 if(op==='lot'){
  let eligible=range(s.a.length).filter(j=>!s.fixed.includes(j));
  if(n===8){
   const t=s.a.indexOf(3);
   eligible=eligible.filter(j=>!s.fixed.some(f=>Math.min(j,t)<f&&f<Math.max(j,t)));
  }
  i=eligible[Math.floor(Math.random()*eligible.length)];
 }
 return partition(s,i);
});

function ticket(s,i){
 if(s.k<=1||i<0||i>=s.k)return false;
 const j=--s.k;
 [s.a[i],s.a[j]]=[s.a[j],s.a[i]];
 s.note=i===j?'选中了第 '+(i+1)+' 张，留在原位。':'第 '+(i+1)+' 张和第 '+(j+1)+' 张交换。';
}
register([9,44],'打乱船票',()=>({a:[...'橘白灰花黑'],k:5}),(s,n,kit)=>{
 const done=s.k===1,ids=[...'橘白灰花黑'];
 return {body:bar(done?'五张票都已排定':'选一张票放到第 '+s.k+' 位',done?'':s.k+' 种选法')+
 grid(5,s.a.map((x,i)=>button('ticket:'+i,kit.cat(ids.indexOf(x))+x+'票','apTicket'+(!done&&i===s.k-1?' apTarget':''),off(done||i>=s.k))).join(''))+(s.tags?grid(5,s.tags.map(t=>'<span>'+t+'</span>').join(''),'apTags'):''),
 note:s.note,actions:(done?'':button('lot','等概率抽一张','gameGo'))+(n===44?button('tag','抽号排序'):'')};
},(s,op,i)=>{
 if(op==='tag'){
  // Sample five distinct displayable keys without a rejection loop.
  const keys=shuffle(seq(999)).slice(0,5);
  const pairs=Array.from(keys,(key,i)=>({key,x:s.a[i]})).sort((a,b)=>a.key-b.key);
  s.a=pairs.map(t=>t.x);s.tags=pairs.map(t=>(t.key/1000).toFixed(3));s.k=1;s.note='按票下的随机数从小到大排。';
 }else return ticket(s,op==='lot'?Math.floor(Math.random()*s.k):i);
});

register([3],'去掉重复货号',()=>({a:[2,2,4,4,4,9],keep:[]}),(s)=>{
 const kept=s.keep.map(i=>s.a[i]),correct=s.a.map((x,i)=>x!==s.a[i-1]),done=s.checked&&correct.every((x,i)=>x===s.keep.includes(i));
 return {body:bar('点货号，留下要保留的箱子')+grid(s.a.length,s.a.map((x,i)=>button('keep:'+i,x,'',picked(s.keep.includes(i))+' aria-label="第 '+(i+1)+' 箱，货号 '+x+'"')).join('')),
 note:s.checked?(done?'每种货号都只留下了第一箱。':s.miss):kept.length?'已留　'+kept.join('、'):'',
 actions:button('check','核对','gameGo')+button('new','换一排')};
},(s,op,i)=>{
 s.checked=op==='check';
 if(op==='keep')s.keep=s.keep.includes(i)?s.keep.filter(j=>j!==i):[...s.keep,i].sort(up);
 if(op==='new'){s.a=range(7).map(()=>1+Math.floor(Math.random()*5)).sort(up);s.keep=[]}
 if(op==='check'){
  const j=s.a.findIndex((x,j)=>(x!==s.a[j-1])!==s.keep.includes(j));
  if(j>=0)s.miss='第 '+(j+1)+' 箱的货号 '+s.a[j]+(s.keep.includes(j)?' 在前面已经出现过。':' 是第一次出现。');
 }
});

function pairUp(s,i,n){
 if(s.used.includes(i))return false;
 if(s.first===i){s.first=null;return}
 if(s.first==null){s.first=i;return}
 const a=s.first,b=i;s.used.push(a,b);s.first=null;
 const [lo,hi]=s.w[a]<s.w[b]?[a,b]:[b,a];
 s.note=(lo+1)+' 号比 '+(hi+1)+' 号轻。'+(n===45?'轻箱比最轻纪录，重箱比最重纪录。':'');s.cost++;
 if(n===45){s.low=s.w[lo]<s.w[s.low]?lo:s.low;s.high=s.w[hi]>s.w[s.high]?hi:s.high;s.cost+=2}
 else{s.a.push(lo);s.b.push(hi)}
}
function scanRecord(s,key,index=1){
 const group=s[key];
 if(!group||index<1||index>=group.length)return false;
 const record=group[0],challenger=group.splice(index,1)[0];
 if((s.w[challenger]<s.w[record])===(key==='a'))group[0]=challenger;
 s.cost++;
 s.note=(record+1)+' 号和 '+(challenger+1)+' 号相比，'+(group[0]+1)+' 号更'+(key==='a'?'轻':'重')+'。';
}
register([11,45],'配对比轻重',n=>({w:shuffle(seq(n===11?16:17)),used:n===11?[]:[0],a:[],b:[],low:0,high:0,cost:0}),(s,n)=>{
 const picking=s.used.length<s.w.length,done=!picking&&(n===45||(s.a.length===1&&s.b.length===1));
 const list=(group,cl,key)=>{
  const tiles=group.map((i,j)=>picking||j===0?card(i+1,picking?'':'gold'):button(key+':'+j,i+1,'','aria-label="用 '+(i+1)+' 号和 '+(group[0]+1)+' 号比'+(key==='a'?'轻':'重')+'"')).join('');
  return '<div class="apTeam'+(picking?'':' comparing')+'"><strong>'+cl+'</strong>'+tiles+'</div>';
 };
 const groups=n===11?(s.a.length&&!done?list(s.a,'轻组','a')+list(s.b,'重组','b'):''):bar('最轻 '+(s.low+1)+' 号','最重 '+(s.high+1)+' 号');
 const buttons=s.w.map((_,i)=>n===45&&!i?'':button('box:'+i,i+1,'',picked(s.first===i)+' '+off(s.used.includes(i)))).join('');
 const summary=done?(n===11?'最轻是 '+(s.a[0]+1)+' 号，最重是 '+(s.b[0]+1)+' 号。':'每对先比一次，再和两项纪录各比一次。'):s.note;
 return {body:bar(done?'比完了':picking?(s.first==null?'点两箱比重量':'选另一箱和 '+(s.first+1)+' 号比'):'选一箱和同组的黄箱比','比较 '+s.cost+' 次')+
 (picking?grid(4,buttons):'')+groups,note:summary,
 actions:done?'':picking?button('pairs','配完剩余箱子'):button('finish','比完两组'),again:'换一批'};
},(s,op,i,n)=>{
 if(op==='box')return pairUp(s,i,n);
 if(op==='pairs'){
  for(const j of range(s.w.length))if(!s.used.includes(j)&&s.first!==j)pairUp(s,j,n);
  return;
 }
 if(op==='finish'){
  for(const key of ['a','b'])while(s[key].length>1)scanRecord(s,key);
  return;
 }
 return scanRecord(s,op,Number.isInteger(i)?i:1);
});

function updateReg(s,cmd){
 const {x,y}=s;
 const moves={xorX:['x',x^y],xorY:['y',x^y],add:['x',x+y],subY:['y',x-y],subX:['x',x-y],rev:['x',y-x]};
 const [key,value]=moves[cmd];
 if(!Number.isSafeInteger(value)||Math.abs(value)>99999){s.note='数值太大了，撤销后试试别的顺序。';return}
 s[key]=value;s.step++;s.note=key+' 从 '+num(key==='x'?x:y)+' 变成 '+num(value)+'。';
}
register([2,38],'交换寄存器',n=>({x:n===2?5:2,y:n===2?12:3,step:0}),(s,n)=>{
 const binary=n===2,win=binary?s.x===12&&s.y===5:s.x===3&&s.y===2;
 const display=(key,v)=>'<div class="apReg">'+key+' = '+num(v)+(binary?'<b>'+v.toString(2).padStart(4,'0')+'</b>':'')+'</div>';
 return {body:bar(binary?'初始 x＝5，y＝12':'初始 x＝2，y＝3',s.step?'第 '+s.step+' 步':'')+grid(2,display('x',s.x)+display('y',s.y))+
 grid(2,binary?button('xorX','x ← x ⊕ y')+button('xorY','y ← x ⊕ y'):button('add','x ← x ＋ y')+button('subY','y ← x − y')+button('subX','x ← x − y')+button('rev','x ← y − x')),
 note:win?'两个数交换成功。':s.note};
},(s,op)=>updateReg(s,op));

register([17],'用移位凑出七箱',()=>({v:1}),s=>({
 body:bar('每箱 x 币','目标 7x')+'<div class="apReg">'+num(s.v)+'x</div>'+
 grid(3,button('shift','左移一位')+button('plus','加 x')+button('minus','减 x')),
 note:s.v===7?'正好七箱。':s.note
}),(s,op)=>{
 const v=op==='shift'?s.v*2:op==='plus'?s.v+1:s.v-1;
 if(Math.abs(v)>99999){s.note='超出显示范围了，试试撤销。';return}
 s.note=num(s.v)+'x'+({shift:' × 2',plus:' ＋ x',minus:' − x'})[op]+' ＝ '+num(v)+'x';s.v=v;
});

function bestDays(a,lo,hi){
 const [l,h]=[lo,hi].sort(up);
 return {l,h,before:sum(a.slice(0,l)),after:sum(a.slice(0,h+1)),value:sum(a.slice(l,h+1))};
}
const days={15:[-3,5,-2,6,-8,4,2],48:[4,-7,6,-2,5,-10],62:[-8,-2,-5]};
const dayLabel=r=>r.l===r.h?'第 '+(r.l+1)+' 天':'第 '+(r.l+1)+' 至 '+(r.h+1)+' 天';
function chooseDays(s,i,n){
 s.hi=i;
 const value=bestDays(days[n],s.lo,i).value;
 s.best=s.best==null?value:Math.max(s.best,value);
}
register([15,48,62],'挑一段营业日',()=>({lo:null,hi:null,best:null}),(s,n)=>{
 const row=days[n],r=s.lo==null?null:bestDays(row,s.lo,s.hi??s.lo);
 const boxes=row.map((x,i)=>button('day:'+i,'<span>'+ (i+1)+' 日</span><b>'+sign(x)+'</b>','apDay '+(x>0?'gain':''),picked(r&&i>=r.l&&i<=r.h))).join('');
 const expr=r&&(n!==15?'累计收益相减，'+num(r.after)+' − '+(r.before<0?'('+num(r.before)+')':r.before)+' ＝ '+num(r.value):row.slice(r.l,r.h+1).map((x,j)=>j?sign(x):num(x)).join(' ')+' ＝ '+num(r.value));
 return {body:bar(!r?'拖选一段，或点起止两天':dayLabel(r)+'　'+sign(r.value)+' 币',s.best==null?'':'本局最高 '+num(s.best)+' 币')+
 grid(row.length,boxes,'apDays'),note:!r?'':s.hi==null?'再点同一天，就只选这一天。':expr+(n===62?'。程序用同一天的累计收益相减，等于一天也没选。':'')};
},(s,op,i,n)=>{
 if(s.lo===null||s.hi!==null){s.lo=i;s.hi=null;return}
 chooseDays(s,i,n);
});

function probe(s,i){
 if(i<s.l||i>s.h||s.found)return false;
 s.visited.push(i);
 const x=s.a[i];
 if(x===s.target)s.found=true;
 else if(x<s.target)s.l=i+1;else s.h=i-1;
 s.note='第 '+(i+1)+' 位是 '+x+(s.found?'，找到了。':x<s.target?'，目标在右边。':'，目标在左边。');
}
register([37],'查船号',()=>{
 let last=3;
 const a=range(15).map(()=>last+=1+Math.floor(Math.random()*9));
 return {a,target:a[Math.floor(Math.random()*15)],visited:[],l:0,h:14};
},s=>({body:bar('找 '+s.target+' 号船','已查 '+s.visited.length+' 次')+
 grid(5,s.a.map((x,i)=>button('peek:'+i,s.visited.includes(i)?x:'?',s.found&&x===s.target?'apTarget':'',off(s.found||i<s.l||i>s.h)+' aria-label="第 '+(i+1)+' 位"')).join('')),
 note:s.note,actions:s.found?'':button('mid','查中间','gameGo'),again:'换一排'}),(s,op,i)=>probe(s,op==='mid'?Math.floor((s.l+s.h)/2):i));

function wiring(mask){
 const seen=new Map();let clash=null;
 for(let i=1;i<=700;i++){
  const code=i&mask;
  if(seen.has(code))clash ||= [seen.get(code),i];else seen.set(code,i);
 }
 return {count:seen.size,clash};
}
const bits=(n,size)=>n.toString(2).padStart(size,'0');
register([16,20,50],'接线与二进制',n=>({value:n===16?12:0}),(s,n)=>{
 const v=s.value,len=n===16?6:10,active=bits(v,len).split('1').length-1;
 const lights=range(len).map(i=>{
  const exp=len-1-i,on=v&(1<<exp);
  return button('bit:'+exp,(n===16?'':'<small>第'+(exp+1)+'位</small>')+'<b>'+(n===16?Number(!!on):on?'●':'○')+'</b>'+(n===16?'':'<span>'+(1<<exp)+'</span>'),'apBit',picked(on)+' aria-label="从右数第 '+(exp+1)+' 位，权值 '+(1<<exp)+'"');
 }).join('');
 if(n===16){
  const line=(label,x)=>'<div class="apBinary">'+label+'<b>'+bits(x,6)+'</b></div>';
  return {body:bar('点一位，改变 n','n ＝ '+v)+grid(6,lights)+(v?line('n − 1',v-1)+line('按位与',v&(v-1)):''),
   note:!v?'0 不是 2 的幂，要先排除。':active===1?'只有一个 1，按位与后变成了 0。':'按位与消掉了最右边的 1，还剩 '+(active-1)+' 个 1。',undo:false};
 }
 if(n===20){
  const {count,clash}=wiring(v);
  return {body:bar('已接 '+active+' 盏灯','亮灯方式 '+count+' 种')+'<div class="apRule">每盏灯只接对应位是 1 的航标。</div>'+grid(5,lights),
   note:clash?clash[0]+' 号和 '+clash[1]+' 号故障时，亮灯情况相同。':'700 个航标都能区分。',undo:false};
 }
 const selected=range(len).filter(i=>v&(1<<i)).map(i=>1<<i);
 return {body:bar('照题目点亮检测灯','已亮 '+active+' 盏')+grid(5,lights),
 note:!v?'':selected.join(' ＋ ')+' ＝ '+v+(v>512?'，超出了航标范围。':''),undo:false};
},(s,op,i)=>{s.value^=1<<i});

const gcd=(a,b)=>b?gcd(b,a%b):a;
function frac(x,y){const d=gcd(x,y);return x%y?x/d+'/'+y/d:String(x/y)}
register([18],'设计硬币抽奖',()=>({n:2,picks:[]}),s=>{
 const count=2**s.n,w=s.picks.length;
 const results=range(count).map(i=>{
  const face=bits(i,s.n).replaceAll('0','反').replaceAll('1','正');
  return button('coin:'+i,face,'',picked(s.picks.includes(i)));
 }).join('');
 return {body:bar('每局抛几次？','中奖率 '+frac(w,count)+(w*16===5*count?' ✓':''))+
  grid(5,seq(5).map(i=>button('toss:'+i,i+' 次','',picked(s.n===i))).join(''))+
  bar('点选中奖的结果','已选 '+w+' 种')+grid(s.n>=4?3:Math.min(4,count),results,'apCoins'),
  undo:false};
},(s,op,i)=>{
 if(op==='toss'){if(s.n===i)return false;s.n=i;s.picks=[]}
 else s.picks=s.picks.includes(i)?s.picks.filter(x=>x!==i):s.picks.concat(i);
});

// Exact probability mass. Keep each old message with probability 1-p.
function replaceChance(list,k,d){
 return list.map(([x,y])=>{
  const a=x*(d-k),b=y*d,g=gcd(a,b);
  return [a/g,b/g];
 }).concat([[k,d]]);
}
register([10,60],'只留一条消息',()=>({p:[[1,1]],choice:0}), (s,n)=>{
 const i=s.p.length+1,done=i>8;
 const labels=s.p.map(([x,y],j)=>'<div class="apChance '+(n===10&&j===2?'third':'')+'"><span>第 '+(j+1)+' 条</span><i style="--prob:'+100*x/y+'%"></i><b>'+frac(x,y)+'</b></div>').join('');
 const rates=n===60?[[1,i-1],[1,i],[i-1,i+1],[1,i+1]]:[[1,i],[1,2]];
 const choices=new Map();
 for(const [k,d] of rates)if(!choices.has(frac(k,d)))choices.set(frac(k,d),[k,d]);
 const buttons=Array.from(choices,([value,[k,d]])=>button(k===1?'prob:'+d:'alt:'+d,value)).join('');
 return {body:bar('每条消息留下的概率',done?'读完 8 条':'第 '+i+' 条来了')+labels+
  (done?'':'<div class="apRule">用新消息替换的概率</div>'+grid(choices.size,buttons)),
  note:s.note};
},(s,op,d)=>{
 const n=s.p.length+1,k=op==='alt'?n-1:1;
 s.p=replaceChance(s.p,k,d);
 s.note='旧消息留下的概率都乘 '+frac(d-k,d)+'。'+(s.p.every(([x,y])=>x*n===y)?'现在机会相等。':'现在机会不同。');
});

register([49],'逐位判定抽奖',()=>({digits:'',trial:0}),s=>{
 const targets=['0101','1011','0110','1101'];
 const goal=targets[s.trial],p=goal.padEnd(Math.max(4,s.digits.length),'0'),u=s.digits.padEnd(p.length,'·');
 const diff=s.digits.split('').findIndex((d,i)=>d!==p[i]);
 const row=(name,x)=>'<div class="apBinary">'+name+'<b>'+(x.length>9?'…':'0.')+x.slice(-9).split('').map((c,i)=>i+Math.max(0,x.length-9)===diff?'<mark>'+c+'</mark>':c).join('')+'</b></div>';
 return {body:bar('目标概率 '+frac(parseInt(goal,2),16))+row('目标 p',p)+row('抛出 U',u),
  note:diff>=0?'第 '+(diff+1)+' 位第一次不同，'+(u[diff]<p[diff]?'U 更小，中奖。':'U 更大，没中奖。'):s.digits?'这几位都一样，还要继续。':'',
  actions:diff>=0?button('other','换个概率'):button('bit:0','写 0')+button('flip','抛硬币','gameGo')+button('bit:1','写 1')};
},(s,op,i)=>{
 if(op==='other'){s.trial=(s.trial+1)%4;s.digits=''}
 else s.digits+=String(op==='flip'?Math.floor(Math.random()*2):i);
});

register([63],'今天行权还是等明天',()=>({choices:[null,null],peek:false}),s=>{
 const rows=[0,10].map((x,i)=>'<div class="apPlan">'+(s.peek?'明天得 '+x+' 币':'明天未知')+
  grid(2,['今天拿 6 币','等明天'].map((t,j)=>button('p'+i+':'+j,t,'',picked(s.choices[i]===j))).join(''))+'</div>');
 const [a,b]=s.choices;
 const pay=[a===0?6:0,b===0?6:10];
 return {body:bar(s.peek?'让程序提前看明天':'今天只能做一个决定')+(s.peek?rows.join(''):rows[0]),
  note:a==null||b==null?'':(a!==b?'要提前知道明天才能这样选。':'')+'两种结果各占一半，平均得 ('+pay.join('＋')+') ÷ 2 ＝ '+sum(pay)/2+' 币。',
  actions:button('mode',s.peek?'回到今天':'试试偷看结果'),undo:false};
},(s,op,j)=>{
 if(op==='mode'){s.peek=!s.peek;s.choices=[null,null]}
 else if(!s.peek)s.choices=[j,j];else s.choices[+op[1]]=j;
});

function heat(a,r){return a.map((x,i)=>!i||i===a.length-1?x:x+r*((a[i-1]-x)+(a[i+1]-x)))}
const short=x=>num(Number(x.toFixed(3)));
const rod=n=>range(8*n+1).map(i=>i===4*n?12:0);
register([31,58],'温度实验',n=>({a:n===31?[8,12,4]:rod(1),space:1,time:1,step:0}),(s,n)=>{
 const middle=s.a.length>>1;
 const rgb=x=>x<0?'#578afe':x>12?'#ff5e8f':'hsl('+(190-163*x/12)+' 80% 62%)';
 const block=(i,x)=>'<i style="background:'+rgb(x)+'" title="'+short(x)+' 度"></i>';
 const metric=bar(s.step?'第 '+s.step+' 步':'','中间 '+short(s.a[middle])+' 度');
 const strip='<div class="apHeat">'+s.a.map((x,i)=>block(i,x)).join('')+'</div>';
 if(n===31){
  const points=s.a.map((x,i)=>{
   const label=['左边','中间','右边'][i],degree='<b>'+short(x)+'°</b>';
   const adj=(op,text)=>button(op+':'+i,text,'',off(op==='up'?x>=20:x<=0)+' aria-label="'+label+(op==='up'?'升温':'降温')+'"');
   return '<div class="apTherm">'+label+(s.step?degree:adj('up','＋')+degree+adj('down','−'))+'</div>';
  });
  return {body:strip+grid(3,points.join('')),note:s.note,
   actions:s.step?'':button('step','推进一步','gameGo')};
 }
 const r=.3*s.space*s.space/s.time;
 const option=(label,op,ns,chosen)=>'<div class="apMesh">'+label+grid(ns.length,ns.map(x=>button(op+':'+x,'×'+x,'',picked(chosen===x))).join(''))+'</div>';
 return {body:option('空间格数','space',[1,2],s.space)+option('时间步数','time',[1,2,4],s.time)+metric+strip,
  note:'Δt / Δx² ＝ '+short(r)+(s.step?'，'+(r>.5?'温度开始来回振荡。':'热量向两侧扩散。'):''),
  actions:button('step',s.step===6?'从头跑':'推进一步','gameGo')};
},(s,op,i,n)=>{
 if(op==='step'){
  if(n===58&&s.step>=6){s.a=rod(s.space);s.step=0;return}
  const r=n===31 ? .25 : .3*s.space*s.space/s.time;
  if(n===31){
   const [a,b,c]=s.a;
   const effect=x=>x===b?'和中间同温':'使中间'+(x>b?'升温 ':'降温 ')+Math.abs(x-b)*r+' 度';
   s.note='左边'+effect(a)+'，右边'+effect(c)+'。中间从 '+b+' 度变成 '+heat(s.a,r)[1]+' 度。';
  }
  s.a=heat(s.a,r);s.step++;
 }else if(op==='down'||op==='up')s.a[i]+=op==='down'?-1:1;
 else{s[op]=i;s.step=0;s.a=rod(s.space)}
});
if(typeof module!=='undefined'&&module.exports){
 module.exports={spec,insert,merge,mergeStart,partition,ticket,pairUp,updateReg,bestDays,probe,wiring,replaceChance,heat,days};return
}
for(const g of spec)window.CatGames.register(g.id,g.title,(root,q,kit)=>play(root,q,kit,g));
})();
