/* Optional teaching tools. Ink and reading never award progress. */
(() => {
'use strict';
const html = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const glyph = name => window.sprite?.(name) || '';
const icons = {
 pen:'M3 21l5-1L21 7l-4-4L4 16z M14 6l4 4 M4 16l4 4',
 erase:'M3 14l11-11 7 7-11 11H9z M7 10l7 7 M10 21h11',
 undo:'M9 5L3 11l6 6M3 11h11q7 0 7 8',
 redo:'M15 5l6 6-6 6m6-6H10q-7 0-7 8',
 line:'M3 19l2 2L21 5l-2-2z', close:'M5 5l14 14M5 19L19 5',
 book:'M12 6Q6 3 2 5v14q4-2 10 1 6-3 10-1V5q-4-2-10 1v14M6 9l2 1m8 0l2-1',
 clean:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',
 image:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5'
};
const svg=k=>'<svg class="toolIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
const portrait = (n,label='') => '<span class="mate mate'+n+'" '+(label?'role="img" aria-label="'+html(label)+'"':'aria-hidden="true"')+'></span>';
function pop(title,kind,body){
 const d=document.createElement('dialog');
 d.className='study '+kind;
 const hid='studyTitle'+(++dialogNumber);
 d.setAttribute('aria-labelledby',hid);
 d.innerHTML='<div class="studyHeading">'+glyph('cat')+'<h2 id="'+hid+'">'+html(title)+'</h2><button autofocus class="shut" aria-label="关闭">'+svg('close')+'</button></div>'+body;
 document.body.append(d);
 d.querySelector('.shut').onclick=()=>d.close();
 d.addEventListener('close',()=>{if(!d.open)d.remove()});
 // Keep tool clicks separate from the game and the trading lab.
 d.addEventListener('click',event=>event.stopPropagation());
 d.showModal();
 return d;
}
let dialogNumber=0;
const promptBox=(q,open=false)=>'<details class="promptBox" '+(open?'open':'')+'><summary>原题</summary><p>'+html(q.q)+'</p></details>';

// Per-question vector strokes, separate from the much smaller game save.
// A failed write leaves a recoverable copy in the current tab.
const cache=new Map();
let connection;
function db(){
 if(!connection)connection=new Promise((resolve,reject)=>{
  const req=indexedDB.open('quant-cat.sketchbook',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('ink');
  req.onerror=req.onblocked=()=>reject(new Error('storage unavailable'));
  req.onsuccess=()=>resolve(req.result);
 });
 return connection;
}
function transaction(conn,mode,key,val){
 return new Promise((resolve,reject)=>{
  const tx=conn.transaction('ink',mode),store=tx.objectStore('ink');
  const op=mode==='readonly'?store.get(key):val.strokes.length?store.put(val,key):store.delete(key);
  tx.oncomplete=()=>resolve(op.result);
  tx.onerror=tx.onabort=()=>reject(tx.error);
 });
}
const prefix='quant-cat.sketch.v1.';
// Reject broken canvas dimensions and skip malformed strokes individually.
function validInk(data){
 if(!data||!Array.isArray(data.strokes))return null;
 const ratio=Number.isFinite(data.ratio)&&data.ratio>=.5&&data.ratio<=3?data.ratio:1.82;
 const strokes=data.strokes.filter(s=>s&&['pen','line','erase'].includes(s.tool)&&
  typeof s.color==='string'&&/^#[0-9a-f]{6}$/i.test(s.color)&&
  Number.isFinite(s.width)&&s.width>0&&s.width<=1600&&Array.isArray(s.pts)&&
  s.pts.length>=2&&s.pts.length%2===0&&s.pts.every(v=>Number.isFinite(v)&&Math.abs(v)<1e6));
 return data.strokes.length&&!strokes.length?null:{ratio,strokes};
}
async function readInk(key){
 if(cache.has(key))return validInk(cache.get(key));
 let local;
 try {local=validInk(JSON.parse(localStorage.getItem(prefix+key)));}catch{}
 try{
  const saved=await transaction(await db(),'readonly',key);
  return local||validInk(saved);
 }catch{return local||null}
}
async function writeInk(key,data){
 cache.set(key,data);
 try{
  await transaction(await db(),'readwrite',key,data);
  try{localStorage.removeItem(prefix+key)}catch{}
 }catch{
  try{
   // Keep a cleared page empty even if an older IndexedDB copy comes back.
   localStorage.setItem(prefix+key,JSON.stringify(data));
  }catch{return false}
 }
 // Keep only unsaved or in-flight work. Another tab may edit this page next.
 if(cache.get(key)===data)cache.delete(key);
 return true;
}
// Queue only editors of this question. Release after the last stroke commits.
async function reserveInk(key,d,status){
 const unlocked=()=>{};
 let locks;
 try{locks=window.navigator?.locks}catch{return unlocked}
 if(!locks)return unlocked;
 const stop=new AbortController();
 const cancel=()=>stop.abort();
 const leave=()=>{cancel();d.close()};
 d.addEventListener('close',cancel,{once:true});
 window.addEventListener('pagehide',leave,{once:true});
 const timer=setTimeout(()=>{status.textContent='另一页正在画这道题。等那边关掉草稿，这里就会自动打开。'},350);
 try{
  return await new Promise(resolve=>{
   locks.request(prefix+key,{signal:stop.signal},()=>
    new Promise(release=>resolve(release))
   ).catch(()=>resolve(unlocked));
  });
 }catch{return unlocked}
 finally{
  clearTimeout(timer);d.removeEventListener('close',cancel);
  window.removeEventListener('pagehide',leave);
 }
}
const colors=['#23375a','#c7453e','#107968','#6745b1','#b0640b'];
const colorNames=['墨蓝','珊瑚红','松绿','葡萄紫','焦糖'];
const tools=[['pen','画笔'],['line','直线'],['erase','橡皮'],['undo','撤销'],['redo','重做'],['clean','清空'],['image','导出图片']];
const inkButton=([t,label])=>'<button type="button" data-tool="'+t+'" title="'+label+'" aria-label="'+label+'">'+svg(t)+'<span>'+label+'</span></button>';
async function draw(q,firstLine='',caption='小铃的第一步'){
 const d=pop('猫爪草稿纸','drawing',promptBox(q,!window.matchMedia('(max-height:530px) and (orientation:landscape)').matches)+
  '<div class="inkBar"><div class="inkTools">'+tools.slice(0,3).map(inkButton).join('')+
  '<button type="button" data-tool="size" aria-label="切换笔尖粗细"><i></i><span>细</span></button></div>'+
  '<div class="inkColors">'+colors.map((v,i)=>'<button aria-label="'+colorNames[i]+'" title="'+colorNames[i]+'" style="--swatch:'+v+'" data-color="'+i+'"></button>').join('')+'</div>'+
  '<div class="inkOps">'+tools.slice(3).map(inkButton).join('')+'</div></div>'+
  '<div class="inkFrame">'+portrait(2)+'<div class="paper"><canvas tabindex="0" aria-label="手绘草稿区，支持鼠标、触控笔和手指"></canvas></div>'+portrait(1)+'</div>'+
  '<div class="inkFoot">'+portrait(4)+'<span role="status">正在翻开草稿…</span><button class="studyGo">完成</button></div>');
 const $=s=>d.querySelector(s);
 if(firstLine){
  const note=document.createElement('span');
  note.className='mkScratch';note.textContent=caption+'　'+firstLine;
  $('.promptBox summary').after(note);
 }
 const canvas=$('canvas'),ctx=canvas.getContext('2d'),status=$('.inkFoot [role=status]'),ops=$('.inkBar');
 const key=q.key;
 $('.studyGo').onclick=()=>d.close();
 canvas.inert=ops.inert=true;
 const release=await reserveInk(key,d,status);
 if(!d.open){release();return}
 status.textContent='正在翻开草稿…';
 let pending=Promise.resolve();
 const closeInk=()=>{
  finish();
  d.removeEventListener('close',closeInk);
  window.removeEventListener('pagehide',hideInk);
  pending.finally(release);
 };
 const hideInk=()=>{d.close();closeInk()};
 window.addEventListener('pagehide',hideInk);
 d.addEventListener('close',closeInk,{once:true});
 let active=null,pointer=null;
 const saved=await readInk(key);
 if(!d.open)return;
 let strokes=saved?.strokes||[],future=[];
 let ratio=saved?.ratio|| (window.innerWidth<600?1.03:1.82);
 const paper=$('.paper');
 paper.parentElement.style.setProperty('--ratio',ratio);
 const W=1600,H=Math.round(W/ratio);
 canvas.width=W;canvas.height=H;
 let tool='pen',color=0,size=0,revision=0;
 function line(c,stroke,p=stroke.pts){
  if(stroke.tool==='clean'){c.clearRect(0,0,W,H);return}
  c.globalCompositeOperation=stroke.tool==='erase'?'destination-out':'source-over';
  c.strokeStyle=stroke.color;c.lineWidth=stroke.width;c.lineCap=c.lineJoin='round';
  c.beginPath();c.moveTo(p[0],p[1]);
  if(p.length===2)c.lineTo(p[0]+.01,p[1]);
  else for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.stroke();c.globalCompositeOperation='source-over';
 }
 function restore(){
  ctx.clearRect(0,0,W,H);
  for(const s of strokes)line(ctx,s);
 }
 function update(){
  for(const b of d.querySelectorAll('[data-color]'))b.setAttribute('aria-pressed',String(+b.dataset.color===color&&tool!=='erase'));
  for(const b of d.querySelectorAll('.inkTools button:not([data-tool="size"])'))b.setAttribute('aria-pressed',String(b.dataset.tool===tool));
  $('[data-tool="undo"]').disabled=!strokes.length;
  $('[data-tool="redo"]').disabled=!future.length;
  $('[data-tool="clean"]').disabled=!strokes.length||strokes.at(-1).tool==='clean';
  const sz=$('[data-tool="size"]');
  sz.querySelector('i').style.setProperty('--n',[4,7,11][size]+'px');
  sz.querySelector('span').textContent=['细','中','粗'][size];
  canvas.style.cursor=tool==='erase'?'cell':'crosshair';
 }
 async function persist(){
  const id=++revision;
  update();
  status.textContent='保存中…';
  // Undo/redo remains available in this session, including after clearing the page.
  const start=strokes.findLastIndex(s=>s.tool==='clean')+1;
  pending=writeInk(key,{ratio,strokes:strokes.slice(start)});
  const ok=await pending;
  if(id!==revision)return;
  status.textContent=ok?(!strokes.length?'已撤销全部笔画，可以重做':start===strokes.length?'画布已清空，可以撤销':'已保存到本机 · '+q.key):'仅本次有效，请导出图片';
 }
 const point=e=>{
  const box=canvas.getBoundingClientRect();
  return [Math.round((e.clientX-box.left)*W/box.width),Math.round((e.clientY-box.top)*H/box.height)];
 };
 function move(e){
  if(e.pointerId!==pointer||!active)return;
  const p=active.pts;
  if(active.tool==='line'){
   p.splice(2,2,...point(e));restore();line(ctx,active);return;
  }
  const batch=e.getCoalescedEvents?.()||[];
  for(const a of batch.length?batch:[e]){
   const [x,y]=point(a),n=p.length;
   if(p[n-2]===x&&p[n-1]===y)continue;
   p.push(x,y);line(ctx,active,p.slice(-4));
  }
 }
 function finish(e){
  if(!active||e&&pointer!==e.pointerId)return;
  if(e?.type==='pointerup')move(e);
  if(active.tool!=='erase')window.CatMedals?.event('ink');
  strokes.push(active);active=null;pointer=null;future=[];persist();
 }
 canvas.onpointerdown=e=>{
  if(active||(![0,5].includes(e.button)))return;
  e.preventDefault();
  const mode=e.button===5?'erase':tool;
  pointer=e.pointerId;
  canvas.setPointerCapture(pointer);
  active={tool:mode,color:colors[color],width:Math.round((mode==='erase'?[15,28,45]:[2,4,7])[size]*W/canvas.getBoundingClientRect().width),pts:point(e)};
  line(ctx,active);
 };
 canvas.onpointermove=move;
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=finish;
 function savePNG(){
  const pic=document.createElement('canvas');pic.width=W;pic.height=H;
  const c=pic.getContext('2d');c.fillStyle='#fffaf0';c.fillRect(0,0,W,H);c.drawImage(canvas,0,0);
  const a=document.createElement('a');a.href=pic.toDataURL();a.download='Quant-Cat-'+key+'.png';a.click();
 }
 function action(t){
  if(active)return;
  if(t==='image'){savePNG();return;}
  if(t==='size'){size=(size+1)%3;}
  else if(['pen','line','erase'].includes(t))tool=t;
  else{
   if(t==='undo'&&strokes.length)future.push(strokes.pop());
   else if(t==='redo'&&future.length)strokes.push(future.pop());
   else if(t==='clean'&&strokes.length){strokes.push({tool:'clean'});future=[];}
   else return;
   restore();persist();return;
  }
  update();
 }
 ops.onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.hasAttribute('data-color')){color=+b.dataset.color;if(tool==='erase')tool='pen';update();}
  else action(b.dataset.tool);
 };
 d.onkeydown=e=>{
  if(!(e.ctrlKey||e.metaKey)||!['z','y'].includes(e.key.toLowerCase()))return;
  e.preventDefault();action(e.key.toLowerCase()==='y'||e.shiftKey?'redo':'undo');
 };
 restore();update();canvas.inert=ops.inert=false;
 status.textContent='';
}

// Each subgame uses its own captain's cheapest winning coalition.
// The vote threshold is ceil(n/2), counting the captain's vote.
function allocations(n,total){
 const rounds=[null,[total]];
 for(let i=2;i<=n;i++){
  const next=rounds[i-1];
  const team=next.map((v,k)=>({v,k})).sort((a,b)=>a.v-b.v).slice(0,Math.ceil(i/2)-1);
  const offer=next.map(()=>0);
  for(const {k,v} of team)offer[k]=v+1;
  rounds.push([total-offer.reduce((a,b)=>a+b,0),...offer]);
 }
 return rounds;
}
const changed=box=>box.dispatchEvent(new Event('trail-change',{bubbles:true}));
const pirates=new Set(['2-1','2-38','2-55']);
function comic(box,q,last,backLabel){
 const count=q.key==='2-55'?11:5,total=q.key==='2-55'?60:q.key==='2-38'?40:30;
 const stacks=allocations(count,total);
 const who=i=>count===5?'甲乙丙丁戊'[i]:(i+1)+'号';
 const names=['阿橘','白帆','小黑','灰灰','花卷'];
 const full=i=>count===5?who(i)+'·'+names[i]:who(i);
 let round=1,focus=0,plan=[],practice=false;
 // Keep all recipients if the player chose a complete proposal.
 const picked=String(last??'').split('、').map(Number);
 const exact=picked.length===count&&picked.every(x=>Number.isInteger(x)&&x>=0)&&picked.reduce((a,b)=>a+b,0)===total;
 const captain=last==null?NaN:parseInt(last,10);
 const canReplay=exact||Number.isInteger(captain)&&captain>=0&&captain<=total;
 function replay(){
  if(exact)return [...picked];
  const amount=[...stacks[count]];
  let diff=amount[0]-captain;
  amount[0]=captain;
  // A captain-only choice specifies a budget. Demonstrate one feasible allocation.
  for(let j=count-1;j>0&&diff<0;j--)if(amount[j]){amount[j]--;diff++}
  if(diff>0)amount[count-2]+=diff;
  return amount;
 }
 const example=canReplay?replay():null;
 const story=n=>{
  if(n===1)return [(count===5?'五':'十一')+'张选票，先看最后两只','如果船长下船，下一只猫会怎么分？从最后两只猫开始推，每次把一只资历更老的猫请回甲板。'];
  const a=count-n,need=Math.ceil(n/2);
  if(n===2)return ['两只猫，一票就够',who(a)+'投自己，刚好占一半。就算'+who(a+1)+'反对，'+who(a)+'也能留下全部 '+total+' 枚。这里的规则是“至少一半”。'];
  const cheap=stacks[n].flatMap((x,i)=>x&&i?[who(i+a)]:[]).join('、');
  if(n===3)return ['谁在等下一轮？',who(a+1)+'接手就能拿 '+total+' 枚，没法让它拿得更多。'+who(a+2)+'却只能拿 0 枚，给它 1 枚，它就会支持'+who(a)+'。加上自己，刚好两票。'];
  if(n===4)return ['一枚金币换谁的票？','四只猫仍然只要两票。如果'+who(a)+'下船，'+who(a+2)+'分不到钱，而'+who(a+3)+'已能拿到 1 枚。给'+who(a+2)+'一枚就够，给'+who(a+3)+'一枚却只能打平。'];
  return [n+' 只猫，要凑齐 '+need+' 票',who(a)+'先投自己，还差 '+(need-1)+' 票。下一轮拿 0 枚的是'+cheap+'，各给 1 枚就能通过。想再多留 1 枚，就会少一票。'];
 };
 function voice(i){
  const next=stacks[round-1],j=focus;
  if(round===1)return '我叫'+full(i)+'。'+(i===0?'我先提案。提案没过，我就得下船。':i===1?'要是'+who(0)+'下船，就由我提案。':i===count-1?'我资历最浅，但我的票也可能决定胜负。':'我只会支持比下一轮拿得更多的方案。');
  if(!j)return '我是本轮船长。提案被否决我就得下船，所以一定投自己一票。';
  const v=plan[j],r=next[j-1];
  return '我是'+full(i)+'。现在给我 '+v+' 枚，否决后我能拿 '+r+' 枚。'+(v>r?'多了 '+(v-r)+' 枚，我赞成！':v===r?'一样多，按约定我投反对票。':'下一轮更划算，我反对。');
 }
 function render(){
  const intro=round===1,start=intro?0:count-round,amount=intro?Array(count).fill(0):plan;
  const next=stacks[round-1],need=Math.ceil(round/2),votes=amount.filter((v,j)=>!j||v>next?.[j-1]).length;
  const passed=votes>=need,optimal=passed&&plan[0]===stacks[round][0];
  const [heading,desc]=story(round);
  const positions=amount.map((v,j)=>{
   const i=start+j,yes=!j||v>next?.[j-1];
   return `<div class="crewCard ${intro?'':yes?'inFavor':'oppose'}">
    <button class="catVote" data-mate="${j}" aria-label="询问${full(i)}" aria-pressed="${j===focus}">
     ${portrait(i%5)}<strong>${who(i)}${count===5?'<span class="name">·'+names[i]+'</span>':''}</strong>
     ${intro?'<small>'+(i===0?'先提案':i===count-1?'最年幼':'第 '+(i+1)+' 位')+'</small>':
        '<span class="coinNum">'+glyph('coin')+v+'</span><small>否决后 <br>'+(j?next[j-1]+' 枚':'下船')+'</small><em>'+(yes?'✓ 赞成':'× 反对')+'</em>'}
    </button>
    ${practice&&j?'<div class="give"><button data-pay="'+j+'" data-step="-1" aria-label="从'+who(i)+'收回一枚" '+(!v?'disabled':'')+'>−</button><button data-pay="'+j+'" data-step="1" aria-label="给'+who(i)+'一枚" '+(!plan[0]?'disabled':'')+'>＋</button></div>':''}
   </div>`;
  }).join('');
  const foot=practice?(optimal?'通过！已经是船长能留下的最多金币。':passed?'能通过。试着收回多给的金币，看哪一票还在。':'还差 '+(need-votes)+' 票。谁在下一轮会拿 0 枚？'):'';
  box.innerHTML=`<div class="comicTop"><span>${practice?'自由分配':'第 '+round+' 幕 / '+count}</span><strong>${portrait(5)}${total} 枚金币</strong></div>
  <div class="comicTitle">${practice?'你来当船长':heading}</div>
  <p class="comicDesc">${practice?(example&&plan.every((v,i)=>v===example[i])?(exact?'这是你选过的分法。':'按你选的 '+captain+' 枚试分一次。'):'')+'剩下的金币归船长。':desc}</p>
  <div class="crew ${amount.length>5?'many':''}" style="--cats:${Math.min(5,amount.length)}">${positions}</div>
  <div class="speech" aria-live="polite">${portrait((start+focus)%5)}<p>${voice(start+focus)}</p></div>
  <div class="voteLine">${intro?'按资历从左到右，否决后由下一位接手。':'<b class="'+(passed?'yay':'nay')+'">'+votes+' 票赞成 / 需要 '+need+' 票 · '+(passed?'通过':'否决')+'</b>'}${foot?'<span>'+foot+'</span>':''}</div>
  ${practice?'<div class="presets">'+(canReplay?'<button data-preset="replay">再试我的方案</button>':'')+'<button data-preset="zero">重新分</button><button data-preset="best">看最优分法</button>'+(count===5?'<button data-preset="short">少给一枚</button><button data-preset="extra">多给一枚</button>':'')+'</div>':''}
  <div class="stripNav">
  ${intro||practice?'':'<button data-turn="-1">上一幕</button>'}
  <button data-practice ${round===count&&!practice?'class="studyGo"':''}>${practice?'回看分法':'自己分金币'}</button>
  ${practice?'<button class="studyGo" data-turn="1" data-exit-comic>'+backLabel+'</button>':round!==count?'<button class="studyGo" data-turn="1">'+(intro?'从两只开始':'请回'+who(start-1))+'</button>':''}</div>`;
 }
 function go(n,play=false,preset='zero'){
  round=n;practice=play;plan=[...stacks[n]];
  if(practice){
   if(preset==='replay')plan=[...example];
   if(preset==='zero')plan=[total,...Array(n-1).fill(0)];
   if(preset==='short'){plan[0]++;plan[4]--;}
   if(preset==='extra'){plan[0]--;plan[3]++;}
  }
  focus=practice&&preset==='extra'?3:practice&&preset==='short'?4:round>2?plan.findIndex((v,i)=>i&&v>0):0;
  if(practice&&preset==='replay'){
   const best=stacks[n];
   const off=plan.findIndex((v,j)=>j>0&&v>best[j]);
   focus=off>0?off:plan.findIndex((v,j)=>j>0&&v<best[j]);
  }
  if(focus<0)focus=0;
  render();changed(box);
 }
 const trySplit=()=>go(count,true,canReplay?'replay':'zero');
 box.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const t=b.dataset;
  if(t.mate!==undefined){
   focus=+t.mate;
   box.querySelectorAll('[data-mate]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.mate===focus)));
   const i=(round===1?0:count-round)+focus;
   box.querySelector('.speech').innerHTML=portrait(i%5)+'<p>'+voice(i)+'</p>';
  }else if(t.pay){
   const j=+t.pay,a=+t.step;if(plan[j]+a<0||plan[0]-a<0)return;
   plan[j]+=a;plan[0]-=a;focus=j;render();
   const next=box.querySelector('[data-pay="'+j+'"][data-step="'+a+'"]');
   (next.disabled?box.querySelector('[data-mate="'+j+'"]'):next).focus({preventScroll:true});
  }else if(t.preset){
   go(count,true,t.preset);
   box.querySelector('[data-preset="'+t.preset+'"]').focus({preventScroll:true});
  }
  else if('practice'in t){if(practice)go(count);else trySplit();box.closest('dialog').scrollTop=0;}
  else if(t.turn){
   if(practice&&t.turn==='1'){box.closest('dialog').close();return;}
   go(round+Number(t.turn));box.closest('dialog').scrollTop=0;
  }
 });
 go(1);
 return {
  value:()=>practice?null:round,go:n=>go(n),
  label:n=>n===1?'第 1 幕 · 全员登船':'第 '+n+' 幕 · '+who(count-n)+'当船长',
  snapshot:()=>[plan.map((v,i)=>who(count-round+i)+' '+v).join('、'),box.querySelector('.comicDesc').textContent]
 };
}

const visuals={
 '1-4':'筛掉不可能的抛币结果','4-16':'看亮灯后剩几种鱼箱','4-18':'看看连抽几次会怎样',
 '3-61':'拖动切点，比较峰和谷','4-57':'看看何时撞号过半','5-11':'换个起点走木桥',
 '6-80':'拖动股价，拆开三档支付','7-48':'自己选一段营业日'
};
const fmt=x=>String(+x.toFixed(4));
function visualize(box,q){
 const id=q.key;
 box.innerHTML='<div class="demoHead">'+glyph('bulb')+visuals[id]+'</div><div class="demoView" aria-live="polite"></div><div class="demoControl"></div>';
 const display=box.querySelector('.demoView'),tools=box.querySelector('.demoControl');
 function range(label,min,max,step,v,show,points){
  tools.innerHTML=`<label>${label}<output></output><input type="range" aria-label="${label}" min="${min}" max="${max}" step="${step}" value="${v}"></label><div class="presets">${points.map(x=>'<button data-v="'+x+'">'+x+'</button>').join('')}</div>`;
  const input=tools.querySelector('input');
  const set=n=>{input.value=n;tools.querySelector('output').textContent=n;display.innerHTML=show(n);changed(box);};
  input.oninput=()=>set(+input.value);
  tools.onclick=e=>{if(e.target.dataset.v)set(+e.target.dataset.v)};
  set(v);
  if(display.querySelector('.mathGraph')){
   // The SVG is redrawn on each move. Capture on its stable parent.
   display.classList.add('draggableDemo');
   let drag=null;
   function point(e){
    const graph=display.querySelector('svg.mathGraph');
    const {x}=new DOMPoint(e.clientX,e.clientY).matrixTransform(graph.getScreenCTM().inverse());
    const k=Math.round(Math.min(1,Math.max(0,(x-20)/320))*(max-min)/step);
    const next=Number((min+step*k).toFixed(6));
    if(next!==+input.value){input.value=next;input.dispatchEvent(new Event('input',{bubbles:true}))}
   }
   display.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||!e.target.closest('.mathGraph'))return;
    drag=e.pointerId;display.setPointerCapture(drag);point(e);
   };
   display.onpointermove=e=>{if(e.pointerId===drag)point(e)};
   display.onlostpointercapture=display.onpointercancel=display.onpointerup=e=>{if(e.pointerId===drag)drag=null};
  }
  return {value:()=>+input.value,go:set,label:n=>label+' = '+n,
   snapshot:()=>{
    const n=+input.value,short={
     '4-18':2**n+'/'+(2**n+9),
     '4-57':'撞号 '+display.querySelector('b')?.textContent,
     '3-61':'斜率 '+fmt(3*n*n-3)+' · 二阶导数 '+fmt(6*n),
     '5-11':n*(10-n)+' 步',
     '6-80':display.querySelector('b')?.textContent+' 币'
    };
    return [short[id],display.querySelector('p').innerText];
   }};
 }
 const chart=(x0,x1,y0,y1,f,x,mark)=>{
  const X=n=>20+(n-x0)*320/(x1-x0),Y=n=>140-(n-y0)*126/(y1-y0);
  const curve=Array.from({length:161},(_,i)=>{const u=x0+(x1-x0)*i/160;return fmt(X(u))+','+fmt(Y(f(u)))}).join(' ');
  const axis=X(Math.max(x0,0));
  return `<svg class="mathGraph" viewBox="0 0 360 164" aria-label="${visuals[id]}" role="img">
   <path d="M12 ${Y(0)}H350 M${axis} 6V145" stroke="#7a9fbd" fill="none"/>
   <polyline points="${curve}" fill="none" stroke="#7df4d0" stroke-width="3" stroke-linejoin="round"/>
   ${mark.map(n=>'<text x="'+X(n)+'" y="159" text-anchor="middle" fill="#dae6ff" font-size="12">'+n+'</text>').join('')}
   <path d="M${X(x)} 140 V${Y(f(x))}" stroke="#ffdc7a" stroke-dasharray="3 3"/>
   <circle r="5" cx="${X(x)}" cy="${Y(f(x))}" fill="#ffd061" stroke="#79442a" stroke-width="2"/></svg>`;
 };
 if(id==='1-4'||id==='4-16'){
  const fish=id==='4-16',labels=fish?['金金','金银','银金','银银']:['正正','正反','反正','反反'];
  const filter=()=> {
   const b=tools.querySelector('button'),on=b.getAttribute('aria-pressed')==='true';
   display.innerHTML='<div class="pairs">'+labels.map((s,i)=>'<span class="'+(i===3&&on?'removed':i===0?'picked':'')+'">'+(fish?glyph(i===0?'fish2':'fish0'):glyph('coin'))+s+'</span>').join('')+'</div><p>'+ (on?'最后一种被排除。剩下三种仍然等可能，目标只占一种，所以是 1/3。':'还没有得到消息时，四种结果等可能，目标占 1/4。')+'</p>';
   b.textContent=on?'撤回这条消息':fish?'仪器亮灯了':'至少有一个正面';
   changed(box);
  };
  tools.innerHTML='<button class="studyGo" aria-pressed="false"></button>';
  tools.querySelector('button').onclick=e=>{const b=e.target;b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));filter()};
  filter();
  const value=()=>Number(tools.querySelector('button').getAttribute('aria-pressed')==='true');
  return {value,go:n=>{if(value()!==n)tools.querySelector('button').click()},
   label:n=>fish?(n?'仪器亮灯后':'还没看仪器'):(n?'听见“有正面”':'船长开口前'),
   snapshot:()=>[labels[0]+' · '+(value()?'1/3':'1/4'),display.querySelector('p').textContent]};

 }
 if(id==='4-18')return range('连续抽到金签的次数',0,9,1,3,n=>{
  const s=2**n,p=s/(s+9);
  return '<div class="chance"><i style="width:'+p*100+'%"></i></div><p>特殊筒和九个普通筒合计的相对权重为 <b>'+s+' ∶ 9</b>。知道抽签结果后，手中这个筒是特殊筒的概率为 '+s+'/'+(s+9)+'，约 '+(100*p).toFixed(1)+'%。</p>';
 },[0,1,3,6]);
 if(id==='4-57')return range('购买张数',1,21,1,6,n=>{
  let p=1;for(let k=1;k<n;k++)p*=1-k/20;
  // Rounding must not make a collision look certain before ticket 21.
  const digits=p>0&&p<.000005?10:3;
  return '<div class="chance"><i style="width:'+(1-p)*100+'%"></i></div><p>所有票号都不同的概率是 '+(100*p).toFixed(digits)+'%。至少撞一次的概率是 <b>'+(100*(1-p)).toFixed(digits)+'%</b>，'+(p<.5?'已经':'还没')+'超过一半。</p>';
 },[2,5,6,10]);
 if(id==='3-61')return range('横坐标 x',-2,2,.1,-1,x=>{
  const f=t=>t*t*t-3*t,m=3*x*x-3;
  const half=Math.min(.375,(2.5-Math.abs(f(x)))/Math.max(1,Math.abs(m)));
  const tangent=t=>fmt(180+80*(x+t))+' '+fmt(77-25.2*(f(x)+t*m));
  return chart(-2,2,-2.5,2.5,f,x,[-2,-1,0,1,2]).replace('</svg>',`<path d="M${tangent(Math.max(-half,-2-x))} L${tangent(Math.min(half,2-x))}" stroke="#ffcf55" stroke-width="2"/></svg>`)+
   '<p>斜率 '+fmt(m)+'，二阶导数 '+fmt(6*x)+'。<b>'+(x===-1?'切线水平，向下弯，是峰顶。':x===1?'切线水平，向上弯，是谷底。':m>0?'这一段向右上升。':'这一段向右下降。')+'</b></p>';
 },[-1,0,1]);
 if(id==='5-11')return range('起点所在格',0,10,1,3,n=>{
  const g=x=>x*(10-x);
  return '<div class="pier">'+Array.from({length:11},(_,i)=>'<span class="'+(n===i?'here':'')+'">'+(n===i?glyph('cat'):'')+i+'</span>').join('')+'</div><p>'+(n===0||n===10?'已经在桥头，不需要再走。':'先走一步，之后两边平均还要走 '+g(n-1)+' 或 '+g(n+1)+' 步。')+'<br><b>期望步数 '+(g(n)?'＝ 1 ＋ ('+g(n-1)+' ＋ '+g(n+1)+') / 2 ':'')+'＝ '+g(n)+'</b></p>';
 },[0,3,5,7,10]);
 if(id==='6-80')return range('到期股价',30,70,1,50,x=>{
  const pay=(s,k)=>Math.max(s-k,0),f=s=>pay(s,40)-2*pay(s,50)+pay(s,60);
  return chart(30,70,-1,11,f,x,[30,40,50,60,70])+'<p>买入 40 档、卖出两张 50 档、买入 60 档。到期支付<br><b>'+pay(x,40)+' − 2 × '+pay(x,50)+' ＋ '+pay(x,60)+' ＝ '+f(x)+'</b> 币。</p>';
 },[35,45,50,55,65]);
 if(id==='7-48'){
  const values=[4,-7,6,-2,5,-10],sum=i=>values.slice(0,i).reduce((a,b)=>a+b,0);
  let a=0,b=5;
  const paint=()=>{
   tools.innerHTML=values.map((v,j)=>'<button data-pos="'+j+'" aria-pressed="'+(j>=a&&j<=(b??a))+'">第'+(j+1)+'天<br>'+(v>0?'+':'')+v+'</button>').join('');
   display.innerHTML='<p>'+(b==null?'从第 '+(a+1)+' 天开始。再点一天作为终点。':'第 '+(a+1)+' 至 '+(b+1)+' 天，累计收益之差为 <b>'+sum(b+1)+' − ('+sum(a)+') ＝ '+(sum(b+1)-sum(a))+'</b> 币。')+'</p>';
   changed(box);
  };
  tools.className+=' runDays';
  tools.onclick=e=>{const t=e.target.closest('button');if(!t)return;const j=+t.dataset.pos;
   if(b!=null||j<a){a=j;b=null;}else b=j;
   paint();tools.querySelector('[data-pos="'+j+'"]').focus({preventScroll:true});
  };
  paint();
  return {
   value:()=>b==null?null:(a+1)+'-'+(b+1),
   go:s=>{[a,b]=s.split('-').map(i=>i-1);paint()},
   label:s=>'第 '+s.replace('-',' 至 ')+' 天',
   snapshot:()=>[(sum(b+1)-sum(a))+' 币',display.textContent]
  };
 }
}
// These short explanations already contain the entire calculation.
const briefOnly=q=>!!window.CatPlain?.[q.key]&&!!window.CatCompleteBrief?.includes(q.key);
function statesAnswer(line,answer){
 // The option may use a full-width slash or spaces around operators.
 const normal=s=>s.replace(/\s+/g,'').replaceAll('／','/');
 const text=normal(line).replace(/[。！？.!]$/u,'');
 answer=normal(answer);
 const tail=text.endsWith(answer)?text:text.replace(/ *(?:枚|度|天|只|币|分钟|次|种|人|元|步|面|格|轮|条|张|小时|年|秒|个)$/u,'');
 return !!answer&&tail.endsWith(answer)&&!/[\d.\-−/+×÷]/.test(tail.slice(0,-answer.length).slice(-1));
}
const parts=q=>window.CatLessonParts?.[q.key]||'';
const replaysChoice=q=>pirates.has(q.key)&&parts(q).includes('e');
const experimentLabel=q=>pirates.has(q.key)?'分金币':window.CatGames?.has(q.key)?(q.key==='2-3'?'看走法':'图解'):'动手试';
function activities(q){
 const views=parts(q);
 const button=(i,label)=>'<button type="button" data-open-lesson="'+i+'" aria-haspopup="dialog">'+label+'</button>';
 return (views.includes('c')?button(0,'漫画'):'')+(views.includes('e')?button(1,experimentLabel(q)):'');
}
// The same phrase can cross a formula span or a glossary button. Highlight
// only the text, keeping those controls and the original sentence intact.
function markParts(brief,phrases){
 const text=brief.textContent,ranges=[];
 let offset=0;
 for(const phrase of phrases){
  const at=text.indexOf(phrase,offset);
  if(at<0)return;
  offset=at+phrase.length;
  ranges.push([at,offset]);
 }
 const walker=document.createTreeWalker(brief,NodeFilter.SHOW_TEXT);
 const nodes=[];
 while(walker.nextNode())nodes.push(walker.currentNode);
 offset=0;
 for(const node of nodes){
  const start=offset;
  offset+=node.length;
  // Split from right to left so earlier offsets remain valid.
  for(let i=ranges.length-1;i>=0;i--){
   const [a,b]=ranges[i];
   if(a>=offset||b<=start)continue;
   const end=Math.min(b,offset)-start;
   if(end<node.length)node.splitText(end);
   const piece=a>start?node.splitText(a-start):node;
   const span=document.createElement('span');
   span.className='answerPart';
   piece.replaceWith(span);
   span.append(piece);
  }
 }
 return brief.querySelector('.answerPart')?.closest('.cpLine');
}
function answerSentence(brief,q,quiz){
 if(!brief)return;
 const phrases=quiz&&window.CatAnswerParts?.[q.key];
 if(phrases)return markParts(brief,phrases);
 const lines=brief.querySelectorAll(':scope > .cpLine');
 const last=lines[lines.length-1];
 if(last&&statesAnswer(last.textContent,q.options[0]))return last;
 return lines[window.CatAnswerLines?.[q.key]-1];
}
function markSolution(box,q){
 const brief=box.querySelector('.lnShort');
 if(!brief||window.CatCompareChoices?.includes(q.key))return false;
 const line=answerSentence(brief,q,true);
 if(line)line.classList.add('solvedAnswer');
 else{
  const result=document.createElement('div');
  result.className='solvedAnswer';
  result.textContent=q.options[0];
  brief.after(result);
 }
 return true;
}
function fillReading(box,q,short,quiz=false){
 const plain=window.CatPlain?.[q.key];
 const proof=short?'':q.explain.split(/\n+/).filter(Boolean).map(s=>'<p>'+html(s)+'</p>').join('');
 box.innerHTML='<section class="reading">'+
  (plain?'<p class="lead lnPlain cpBrief">'+(window.CatPlainView?.inline(plain,q.key)||html(plain))+'</p>':
  '<p class="lead">'+html(q.hint)+'</p>')+
  (short?'':'<div class="answerKey">答案　'+html(q.options[0])+'</div>')+
  (proof&&plain?'<div class="cpReadTools"><details class="cpStudyProof" data-cp-proof="'+html(q.key)+'"><summary>'+(quiz?'推导':'看完整推导')+'</summary>'+proof+'</details></div>':proof)+
  '</section>';
 const answer=answerSentence(box.querySelector('.lnPlain'),q,quiz);
 if(answer){
  box.querySelector('.answerKey')?.remove();
  answer.classList.add('answerKey');
 }
 if(proof)window.CatZoom?.lesson(box,q);
}
function lesson(q,last,options={}){
 const inline=options.inline;
 if(inline){
  fillReading(inline,q,briefOnly(q),true);
  const links=activities(q);
  if(links){
   const tools=inline.querySelector('.cpReadTools');
   if(tools)tools.insertAdjacentHTML('beforeend',links);
   else inline.querySelector('.reading').insertAdjacentHTML('beforeend','<div class="cpReadTools">'+links+'</div>');
  }
  return inline;
 }
 const parent=Array.from(document.querySelectorAll('dialog[open]')).at(-1);
 const backLabel=parent?.matches('.duDesk')?'回到对照课':parent?.matches('.reelDesk')?'回到剧场':parent?.matches('.newsroom')?'回到报社':parent?.matches('.chalkDesk')?'回到黑板':parent?.matches('.trailAlbum')?'回到实验册':parent?.matches('.caseDesk')?'回到错选回放':parent?.matches('.classroom')?'回到小猫举爪':parent?.matches('.mailDesk')?'回到来信':'回到题目';
 // The quiz already shows the explanation. Only open the requested activity.
 const single=options.activity;
 const views=single??options.parts??parts(q);
 const experiment=views.includes('e');
 const story=experiment&&pirates.has(q.key),demo=experiment&&visuals[q.key],figure=experiment&&window.CatFigures?.data.has(q.key);
 const d=pop(q.title,story?'comic':'lesson',
  '<div class="readBody">'+
  (story?'<section class="comicPanel"></section>':demo||figure?'<section class="experimentBox"></section>':'')+
  (single?'':'<div class="readingSlot"></div>')+promptBox(q)+
  (parent?'<button class="studyGo returnQ">'+backLabel+'</button>':'')+'</div>');
 d.classList.add('hasEpisode');
 const slot=d.querySelector('.readingSlot');
 if(slot){
  fillReading(slot,q,briefOnly(q)&&!parent&&!views);
  slot.replaceWith(slot.firstElementChild);
 }
 const lab=d.querySelector('.comicPanel,.experimentBox');
 const controls=story?comic(lab,q,last,backLabel):demo?visualize(lab,q):figure?window.CatDiagrams.draw(lab,q,{compact:!!single}):null;
 if(story||demo){
  const record=()=>window.CatMedals?.event('explore',q.key);
  lab.addEventListener('input',record);
  lab.addEventListener('click',e=>{
   const b=e.target.closest('button');
   if(b&&!b.disabled&&!b.hasAttribute('data-exit-comic'))record();
  },true);
 }
 window.CatMark?.lesson(d,q);
 const back=d.querySelector('.returnQ');
 if(back)back.onclick=()=>d.close();
 // Only build views that have a role in this question or were explicitly opened from an activity.
 const reading=d.querySelector('.reading');
 const card=views.includes('c')?window.CatManga?.bind(d,q,!!single):null;
 if(!lab&&!card){d.classList.add('readingOnly');return d}
 let experimentPage=null;
 if(lab){
  experimentPage=document.createElement('div');
  experimentPage.className='experimentPage';
  lab.before(experimentPage);experimentPage.append(lab);
  if(controls&&options.worksheet)window.CatTrail?.bind(d,q,lab,controls);
 }
 if(single){
  if(story){
   lab.tabIndex=-1;
   lab.addEventListener('click',e=>{
    if(e.target.closest('[data-turn],[data-practice]')&&d.open)lab.focus({preventScroll:true});
   });
  }
  return d;
 }
 const pages=[card,experimentPage,reading],labels=['漫画',experimentLabel(q),'讲解'];
 const nav=document.createElement('div');nav.className='storyNav';
 nav.setAttribute('role','group');
 nav.setAttribute('aria-label','讲解方式');
 const buttons=[];
 for(const i of [2,0,1]){
  if(!pages[i])continue;
  const b=document.createElement('button');
  b.dataset.strip=i;b.textContent=labels[i];b.onclick=()=>jump(i);
  nav.append(b);buttons[i]=b;
 }
 d.querySelector('.studyHeading').append(nav);
 function jump(n,focus=true){
  pages.forEach((page,i)=>{
   if(!page)return;
   page.hidden=i!==n;
   buttons[i].setAttribute('aria-pressed',String(n===i));
  });
  const target=n===1?lab:pages[n];
  if(focus){target.tabIndex=-1;target.focus({preventScroll:true})}
  d.scrollTop=0;
 }
 jump(pages[options.initial]?options.initial:2,false);
 if(story)lab.addEventListener('click',e=>{
  if(e.target.closest('[data-turn],[data-practice]')&&d.open)jump(1);
 });
 return d;
}
function originalComic(q){
 return lesson(q,null,{parts:parts(q).includes('e')?'ce':'c',initial:0});
}
function buttons(){
 return '<button data-learn>讲解</button>';
}
function quizTools(glossary,hide){
 const panel=(id,name)=>'<button data-show-panel="'+id+'" aria-controls="'+id+'">'+name+'</button>';
 return '<div id="moreStudy" role="group" aria-label="本题工具">'+
  '<button data-draw>画草稿</button>'+panel('qDraft','文字草稿')+
  (glossary?panel('qTerms','术语'):'')+
  '<button data-action="hide">'+(hide?'显示选项':'隐藏选项')+'</button></div>';
}
function mentor(q){
 const key=q.mentorKey||q.key;
 const [ask,hint,why]=window.CatMentor[key];
 const say=text=>window.CatPlainView?.phrase(text,key)||html(text);
 const [yes,no,rethink]=window.CatMentorChoices[key];
 const options=Math.random()<.5?[yes,no]:[no,yes];
 const d=pop('小猫举爪','mentor','<div class="mentorBody">'+promptBox(q,true)+
  '<div class="mentorLine"><span class="pupil" aria-hidden="true"></span><div><b>阿橘举爪</b><p>'+say(ask)+'</p></div></div>'+
  '<div class="mentorTry">'+
  '<div class="mentorPicks">'+options.map((s,i)=>'<button data-mentor-pick="'+i+'" aria-pressed="false"><b>'+'AB'[i]+'</b><span>'+html(s)+'</span></button>').join('')+'</div>'+
  '<div class="mentorClue" role="status" hidden>'+say(rethink)+'</div></div>'+
  '<p hidden class="tipLine" tabindex="-1">'+say(hint)+'</p>'+
  '<div class="mentorActions"><button data-mentor-hint aria-expanded="false">给点提示</button><button data-mentor-show class="studyGo">看示范回答 ↓</button></div>'+
  '<div hidden class="mentorLine reply" tabindex="-1"><div><div class="teachHead"><b>可以这样讲</b><button type="button" data-mentor-repeat>遮住再讲</button></div>'+
  (window.CatPlainView?.sample(why,key)||'<p>'+html(why)+'</p>')+'</div><span class="pupil mood2" aria-hidden="true"></span></div>'+
  '<button data-mentor-back>回去试一试</button></div>');
 const $=s=>d.querySelector(s);
 function show(el){
  el.focus({preventScroll:true});
  const top=d.querySelector('.studyHeading').getBoundingClientRect().bottom+8;
  const gap=$('[data-mentor-back]').getBoundingClientRect().bottom-d.getBoundingClientRect().bottom+12;
  d.scrollTop+=Math.min(el.getBoundingClientRect().top-top,Math.max(0,gap));
 }
 const picks=[...d.querySelectorAll('[data-mentor-pick]')];
 picks.forEach((b,i)=>b.onclick=()=>{
  const hit=options[i]===yes;
  picks.forEach((p,j)=>{
   p.setAttribute('aria-pressed',String(j===i));
   p.classList.toggle('mentorHit',hit&&j===i);
   p.classList.toggle('mentorMiss',!hit&&j===i);
   p.querySelector('b').textContent=j===i?(hit?'✓':'×'):'AB'[j];
  });
  $('.mentorClue').hidden=hit;
  if(hit){$('[data-mentor-show]').click();return}
  $('.pupil').className='pupil mood1';
  const gap=$('.mentorClue').getBoundingClientRect().bottom-d.getBoundingClientRect().bottom+14;
  if(gap>0)d.scrollTop+=gap;
 });
 $('[data-mentor-hint]').onclick=e=>{
  const tip=$('.tipLine');
  if(!tip.hidden)tip.querySelector('[data-cp-term][aria-expanded=true]')?.click();
  tip.hidden=!tip.hidden;
  $('.pupil').classList.toggle('mood1',!tip.hidden);
  e.currentTarget.textContent=tip.hidden?'给点提示':'收起提示';
  e.currentTarget.setAttribute('aria-expanded',String(!tip.hidden));
  if(!tip.hidden)show(tip);
 };
 $('[data-mentor-show]').onclick=()=>{
  $('.mentorActions').hidden=true;
  $('.tipLine').hidden=true;
  $('.mentorClue').hidden=true;
  $('[data-mentor-hint]').setAttribute('aria-expanded','false');
  $('[data-mentor-hint]').textContent='给点提示';
  picks.forEach((b,i)=>{
   b.disabled=true;
   if(options[i]===yes){
    b.classList.add('mentorHit');
    b.querySelector('b').textContent='✓';
   }
  });
  $('.pupil').className='pupil mood3';
  $('.mentorLine.reply').hidden=false;
  show($('.mentorLine.reply'));
 };
 $('[data-mentor-repeat]').onclick=()=>{
  for(const term of d.querySelectorAll('[data-cp-term][aria-expanded=true]'))term.click();
  $('.mentorLine.reply').hidden=true;
  $('.mentorActions').hidden=false;
  $('.pupil').className='pupil';
  picks.forEach((b,i)=>{
   b.disabled=false;
   b.classList.remove('mentorMiss','mentorHit');
   b.setAttribute('aria-pressed','false');
   b.querySelector('b').textContent='AB'[i];
  });
  picks[0].focus({preventScroll:true});
  const top=d.querySelector('.studyHeading').getBoundingClientRect().bottom+8;
  d.scrollTop+=Math.min(0,$('.mentorLine').getBoundingClientRect().top-top);
 };
 $('[data-mentor-back]').onclick=()=>d.close();
}
// A link explicitly labelled 完整推导 opens the proof. The normal reading tab stays brief.
function showProof(dialog){
 const full=dialog.querySelector('.reading .cpStudyProof');
 if(full)full.open=true;
 dialog.querySelector('[data-strip="2"]')?.click();
 if(!full)return;
 const head=dialog.querySelector('.studyHeading');
 const top=getComputedStyle(head).position==='sticky'?head.getBoundingClientRect().bottom:dialog.getBoundingClientRect().top;
 // On a short screen, leave the summary and the first few lines of proof in view.
 if(full.getBoundingClientRect().top+104>dialog.getBoundingClientRect().bottom)
  dialog.scrollTop+=full.getBoundingClientRect().top-top-8;
}
window.CatStudy={draw,lesson,parts,experimentLabel,activities,briefOnly,markSolution,replaysChoice,originalComic,showProof,buttons,quizTools,allocations,pop,mentor};
})();
