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
 const hid='studyTitle'+(document.querySelectorAll('dialog.study[open]').length||'');
 d.setAttribute('aria-labelledby',hid);
 d.innerHTML='<div class="studyHeading">'+glyph('cat')+'<h2 id="'+hid+'">'+html(title)+'</h2><button autofocus class="shut" aria-label="关闭">'+svg('close')+'</button></div>'+body;
 document.body.append(d);
 d.querySelector('.shut').onclick=()=>d.close();
 d.addEventListener('close',()=>d.remove(),{once:true});
 // Keep tool clicks separate from the game and the trading lab.
 d.addEventListener('click',event=>event.stopPropagation());
 d.showModal();
 return d;
}
const promptBox=(q,open=false)=>'<details class="promptBox" '+(open?'open':'')+'><summary>查看题目 · '+html(q.title)+'</summary><p>'+html(q.q)+'</p></details>';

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
async function draw(q){
 const d=pop('猫爪草稿纸','drawing',promptBox(q,true)+
  '<div class="inkBar"><div class="inkTools">'+tools.slice(0,3).map(inkButton).join('')+
  '<button type="button" data-tool="size" aria-label="切换笔尖粗细"><i></i><span>细</span></button></div>'+
  '<div class="inkColors">'+colors.map((v,i)=>'<button aria-label="'+colorNames[i]+'" title="'+colorNames[i]+'" style="--swatch:'+v+'" data-color="'+i+'"></button>').join('')+'</div>'+
  '<div class="inkOps">'+tools.slice(3).map(inkButton).join('')+'</div></div>'+
  '<div class="inkFrame">'+portrait(2)+'<div class="paper"><canvas tabindex="0" aria-label="手绘草稿区，支持鼠标、触控笔和手指"></canvas></div>'+portrait(1)+'</div>'+
  '<div class="inkFoot">'+portrait(4)+'<span role="status">正在翻开草稿…</span><button class="studyGo">完成</button></div>');
 const $=s=>d.querySelector(s);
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
  status.textContent=ok?(start===strokes.length?'画布已清空，可以撤销':'已保存到本机 · '+q.key):'仅本次有效，请导出图片';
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
 status.textContent=strokes.length?'已打开这道题的草稿':'落笔就能画，松手自动保存';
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
const pirates=new Set(['2-1','2-38','2-55']);
function comic(box,q,last){
 const count=q.key==='2-55'?11:5,total=q.key==='2-55'?60:q.key==='2-38'?40:30;
 const stacks=allocations(count,total);
 const who=i=>count===5?'甲乙丙丁戊'[i]:(i+1)+'号';
 const names=['阿橘','白帆','小黑','灰灰','花卷'];
 const full=i=>count===5?who(i)+'·'+names[i]:who(i);
 let round=1,focus=0,plan=[],practice=false;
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
  const foot=practice?(optimal?'通过！已经是船长能留下的最多金币。':passed?'能通过。试着收回多给的金币，看哪一票还在。':'还差 '+(need-votes)+' 票。谁在下一轮会拿 0 枚？'):'点一下头像，听听它怎么想。';
  box.innerHTML=`<div class="comicTop"><span>${practice?'自由分配':'第 '+round+' 幕 / '+count}</span><strong>${portrait(5)}${total} 枚金币</strong></div>
  <div class="comicTitle">${practice?'你来当船长':heading}</div>
  <p class="comicDesc">${practice?'给船员加减金币，余下的都归船长。让提案通过，再想想还能不能多留一枚。':desc}</p>
  <div class="crew ${amount.length>5?'many':''}" style="--cats:${Math.min(5,amount.length)}">${positions}</div>
  <div class="speech" aria-live="polite">${portrait((start+focus)%5)}<p>${voice(start+focus)}</p></div>
  <div class="voteLine">${intro?'按资历从左到右，否决后由下一位接手。':'<b class="'+(passed?'yay':'nay')+'">'+votes+' 票赞成 / 需要 '+need+' 票 · '+(passed?'通过':'否决')+'</b>'}<span>${foot}</span></div>
  ${practice?'<div class="presets"><button data-preset="zero">重新分</button><button data-preset="best">看最优分法</button>'+(count===5?'<button data-preset="short">少给一枚</button><button data-preset="extra">多给一枚</button>':'')+'</div>':''}
  <div class="stripNav"><button data-turn="-1" ${intro?'disabled':''}>上一幕</button>
  <button data-practice>${practice?'回到漫画':'自己分金币'}</button>
  <button class="studyGo" data-turn="1">${practice?'回到题目':intro?'从两只开始':round===count?'试试分配':'请回'+who(start-1)}</button></div>`;
 }
 function go(n,play=false,preset='zero'){
  round=n;practice=play;plan=[...stacks[n]];
  if(practice){
   if(preset==='zero')plan=[total,...Array(n-1).fill(0)];
   if(preset==='short'){plan[0]++;plan[4]--;}
   if(preset==='extra'){plan[0]--;plan[3]++;}
  }
  focus=practice&&preset==='extra'?3:practice&&preset==='short'?4:round>2?plan.findIndex((v,i)=>i&&v>0):0;
  if(focus<0)focus=0;
  render();
 }
 const trySplit=()=>go(count,true,count===5&&last===total-3?'extra':count===5&&last===total-1?'short':'zero');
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
  }else if(t.preset)go(count,true,t.preset);
  else if('practice'in t){if(practice)go(count);else trySplit();box.closest('dialog').scrollTop=0;}
  else if(t.turn){
   if(practice&&t.turn==='1'){box.closest('dialog').close();return;}
   if(practice)go(count);
   else if(round===count&&t.turn==='1')trySplit();
   else go(round+Number(t.turn));box.closest('dialog').scrollTop=0;
  }
 });
 go(1);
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
  const set=n=>{input.value=n;tools.querySelector('output').textContent=n;display.innerHTML=show(n);};
  input.oninput=()=>set(+input.value);
  tools.onclick=e=>{if(e.target.dataset.v)set(+e.target.dataset.v)};
  set(v);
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
  };
  tools.innerHTML='<button class="studyGo" aria-pressed="false"></button>';
  tools.querySelector('button').onclick=e=>{const b=e.target;b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));filter()};
  filter();return;
 }
 if(id==='4-18')return range('连续抽到金签的次数',0,9,1,3,n=>{
  const s=2**n,p=s/(s+9);
  return '<div class="chance"><i style="width:'+p*100+'%"></i></div><p>特殊筒和九个普通筒合计的相对权重为 <b>'+s+' ∶ 9</b>。知道抽签结果后，手中这个筒是特殊筒的概率为 '+s+'/'+(s+9)+'，约 '+(100*p).toFixed(1)+'%。</p>';
 },[0,1,3,6]);
 if(id==='4-57')return range('购买张数',1,21,1,6,n=>{
  let p=1;for(let k=1;k<n;k++)p*=1-k/20;
  return '<div class="chance"><i style="width:'+(1-p)*100+'%"></i></div><p>所有票号都不同的概率是 '+(100*p).toFixed(3)+'%。至少撞一次的概率是 <b>'+(100*(1-p)).toFixed(3)+'%</b>，'+(p<.5?'已经':'还没')+'超过一半。</p>';
 },[2,5,6,10]);
 if(id==='3-61')return range('横坐标 x',-2,2,.1,-1,x=>{
  const f=t=>t*t*t-3*t,m=3*x*x-3;
  return chart(-2,2,-2.5,2.5,f,x,[-2,-1,0,1,2]).replace('</svg>',`<path d="M${180+80*x-30} ${77-25.2*(f(x)-.375*m)}l60 ${-18.9*m}" stroke="#ffcf55" stroke-width="2"/></svg>`)+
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
  };
  tools.className+=' runDays';
  tools.onclick=e=>{const t=e.target.closest('button');if(!t)return;const j=+t.dataset.pos;
   if(b!=null||j<a){a=j;b=null;}else b=j;paint()};
  paint();
 }
}
function lesson(q,last){
 const story=pirates.has(q.key),demo=visuals[q.key],figure=window.CatFigures?.data.has(q.key);
 const d=pop(story?'海盗猫的分金大会':q.title,story?'comic':'lesson',
  '<div class="readBody">'+promptBox(q)+
  (story?'<section class="comicPanel"></section>':demo||figure?'<section class="experimentBox"></section>':'')+
  '<section class="reading"><h3>'+glyph('bulb')+'一起推一遍</h3><p class="lead">'+html(q.hint)+'</p>'+
  q.explain.split(/\n+/).filter(Boolean).map(s=>'<p>'+html(s)+'</p>').join('')+
  '<div class="answerKey">答案　'+html(q.options[0])+'</div></section>'+
  '<button class="studyGo returnQ">回到题目</button></div>');
 if(story)comic(d.querySelector('.comicPanel'),q,last);
 if(demo)visualize(d.querySelector('.experimentBox'),q);
 if(figure)window.CatDiagrams.draw(d.querySelector('.experimentBox'),q);
 if(story||demo){
  const box=d.querySelector('.experimentBox,.comicPanel');
  const record=()=>window.CatMedals?.event('explore',q.key);
  box.addEventListener('input',record);
  box.addEventListener('click',e=>{
   const b=e.target.closest('button');
   if(b&&!b.disabled&&b.textContent!=='回到题目')record();
  },true);
 }
 window.CatManga?.bind(d,q);
 d.querySelector('.returnQ').onclick=()=>d.close();
}
function buttons(q){
 const manga=window.CatEpisodes?.[q.key]&&window.CatManga,pirate=pirates.has(q.key),label=manga||pirate?'看猫猫漫画':visuals[q.key]||window.CatFigures?.data.has(q.key)?'互动讲解':'看详细讲解';
 return '<div class="studyTools"><button data-draw>'+svg('pen')+'画草稿</button><button data-learn class="'+(manga?'withComic':pirate?'pirateBtn':'')+'">'+(manga?manga.cover(q):pirate?portrait(0):svg('book'))+label+'</button></div>';
}
window.CatStudy={draw,lesson,buttons,allocations,pop};
})();
