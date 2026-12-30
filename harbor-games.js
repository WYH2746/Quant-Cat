/* Interactive harbor puzzles. Each move produces a new snapshot. The same
   transitions drive keyboard play, touch, undo, and the rule tests. */
(()=>{
'use strict';
const names=['甲','乙','丙','丁'];
const bit=(m,i)=>(m>>i)&1;
const list=(m,separator='、')=>names.filter((_,i)=>bit(m,i)).join(separator);
const btn=(a,label,extra='',disabled=false,attrs='')=>
 '<button type="button" data-hg="'+a+'" class="'+extra+'"'+(disabled?' disabled':'')+attrs+'>'+label+'</button>';
const group=(...buttons)=>'<div class="gameActions hgRow">'+buttons.join('')+'</div>';
const pic=(w,h,draw)=>'<svg viewBox="0 0 '+w+' '+h+'" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+draw+'</svg>';

function mount(root,setup,step,draw,remember=()=>true,edit){
 let round=0,state=setup(round);
 const moves=[];
 root.classList.add('hg');
 root.innerHTML='<div class="hgFace"></div><div class="hgFoot"><button type="button" class="gameQuiet" data-hg="back">撤销</button><div class="gameStatus" role="status" aria-live="polite" aria-atomic="true" tabindex="-1"></div><button type="button" class="gameQuiet" data-hg="again">重来</button></div>';
 const get=sel=>root.querySelector(sel);
 const body=get('.hgFace'),status=get('.gameStatus');
 function render(action){
  const [content,message,success]=draw(state,action);
  body.innerHTML=content;
  status.textContent=message;
  status.classList.toggle('hgWin',!!success);
  get('[data-hg="back"]').disabled=!moves.length;
 }
 root.addEventListener('input',e=>{
  if(edit){state=edit(root,state);return}
  if(!e.target.matches('[data-hg-pressure]'))return;
  state={...state,p:+e.target.value};
  get('.hgGauge span').textContent=state.p+' 档';
  get('[data-hg="test"]').textContent='试第 '+state.p+' 档';
 });
 root.addEventListener('click',e=>{
  const button=e.target.closest('button[data-hg]');
  if(!button||button.disabled)return;
  const a=button.dataset.hg,focused=document.activeElement===button;
  if(a==='back'){
   if(!moves.length)return;
   state=moves.pop();
  }else if(a==='again'){
   moves.length=0;
   state=setup(++round);
  }else{
   const next=step(state,a);
   if(next===state)return;
   if(remember(a))moves.push(state);
   state=next;
  }
  render(a);
  if(focused){
   const target=get('[data-hg="'+a+'"]:not(:disabled)')||get('.hgFace .gameGo:not(:disabled)')||get('.hgFace button:not(:disabled)')||status;
   target.focus({preventScroll:true});
  }
 });
 render('');
}

// The two fixed-sample puzzles specify the draw, so players can change
// the suspected source and individual weights while watching the scale.
const mass=(counts,weights)=>counts.reduce((sum,n,i)=>sum+n*weights[i],0);
function mintStart(fake){
 return fake?{fake,counts:[1,2,3,4,5,6,7,8],bag:-1,grams:5,target:211}:
  {fake,counts:[1,3,9,27],weights:[10,10,10,10],target:425};
}
function mintMass(s){
 return mass(s.counts,s.fake?s.counts.map((_,i)=>i===s.bag?s.grams:6):s.weights);
}
function mintMove(s,a){
 if(s.fake){
  if(/^bag[0-7]$/.test(a)){
   const id=+a[3];
   return {...s,bag:s.bag===id?-1:id};
  }
  if(/^fake[57]$/.test(a)&&+a[4]!==s.grams)return {...s,grams:+a[4]};
 }else if(/^coin[0-3](9|10|11)$/.test(a)){
  const id=+a[4],g=+a.slice(5);
  if(s.weights[id]!==g){
   const weights=s.weights.slice();
   weights[id]=g;
   return {...s,weights};
  }
 }
 return s;
}
const pressed=on=>' aria-pressed="'+!!on+'"';
function satchel(n){
 return '<span class="hgSack">'+pic(48,45,
  '<path fill="#d1844c" stroke="#6b392e" stroke-width="2" d="M14 2L22 5L31 2L36 4L30 12Q46 21 44 35Q42 43 30 43H15Q3 41 4 31Q5 22 17 12Z"/>'+
  '<path fill="#ffce79" d="M18 12L16 5L22 7L30 5L27 12Q41 20 40 33Q36 40 18 39Q4 39 8 28Q10 19 18 12"/>'+
  '<path fill="#ef9560" d="M21 4L24 11L25 6Z"/><path stroke="#4c4061" stroke-width="4" stroke-linecap="round" d="M15 12H31"/>'+
  '<path stroke="#87ded2" stroke-width="2" d="M15 12H31"/>')+'<b>'+n+'</b></span>';
}
function readout(grams,caption){
 return '<div class="hgDigital"><strong>'+grams+' 克</strong><span>'+caption+'</span></div>';
}
function mintDraw(s){
 const grams=mintMass(s),diff=grams-s.target;
 let panel;
 if(s.fake){
  const bags=s.counts.map((n,i)=>btn('bag'+i,satchel(n),'',false,
   pressed(s.bag===i)+' aria-label="第 '+n+' 袋取 '+n+' 枚，设为假币"')).join('');
  const weights=[5,7].map(g=>btn('fake'+g,'假币 '+g+' 克','',false,pressed(g===s.grams))).join('');
  panel='<div class="hgBags">'+bags+'</div>'+group(weights);
 }else{
  panel=s.counts.map((n,i)=>'<div class="hgBatch">'+satchel(i+1)+'<span>×'+n+' 枚</span>'+
   [9,10,11].map(g=>btn('coin'+i+g,g+' 克','',false,pressed(s.weights[i]===g)+
    ' aria-label="第 '+(i+1)+' 袋，每枚 '+g+' 克"')).join('')+'</div>').join('');
 }
 const note=s.fake&&s.bag<0?'现在全是真币':diff?'比题目'+(diff>0?'多 ':'少 ')+Math.abs(diff)+' 克':'和题目的重量相同！';
 return ['<div class="hgMint">'+panel+readout(grams,'目标 '+s.target+' 克')+'</div>',note,!diff];
}
function mint(root,q){
 mount(root,()=>mintStart(q.key==='2-23'),mintMove,mintDraw);
}

// Enumerate all 3^5 possible sets of unit weights. The coin puzzle tests
// a single draw from scratch. The shell puzzle retains the combinations
// consistent with every previous reading, choosing a worst case each time.
function sampleStart(shell,round=0){
 const low=shell?7:9;
 const variants=Array.from({length:243},(_,k)=>Array.from({length:5},(_,i)=>low+Math.floor(k/3**i)%3));
 return {shell,round,max:shell?90:100,counts:[1,1,1,1,1],variants,tries:0,hit:null};
}
const sampleTotal=s=>s.counts.reduce((a,b)=>a+b,0);
function sampleSet(s,counts){
 if(s.hit||counts.length!==5||!counts.every(n=>Number.isInteger(n)&&n>=0&&n<=s.max))return s;
 return {...s,counts};
}
function sampleMove(s,a){
 if(s.hit){
  if(a!=='next'||s.shell&&s.variants.length===1)return s;
  return {...s,hit:null};
 }
 if(/^(more|less)[0-4]$/.test(a)){
  const counts=s.counts.slice();
  counts[+a[4]]+=a.startsWith('more')?1:-1;
  return sampleSet(s,counts);
 }
 if(a!=='weigh'||!sampleTotal(s))return s;
 const bins=new Map();
 for(const row of s.variants){
  const g=mass(s.counts,row);
  if(!bins.has(g))bins.set(g,[]);
  bins.get(g).push(row);
 }
 const largest=Math.max(...Array.from(bins.values(),rows=>rows.length));
 const ties=[...bins].filter(([,rows])=>rows.length===largest);
 const [grams,rows]=ties[(s.round+s.tries+Math.floor(ties.length/2))%ties.length];
 const hit={grams,rows,distinct:bins.size};
 return {...s,hit,variants:s.shell?rows:s.variants,tries:s.shell?s.tries+1:1};
}
function sampleNote(s){
 if(s.shell&&s.tries)return '已称 '+s.tries+' 次，剩 '+s.variants.length+' 种可能';
 return s.shell?'模拟最坏情况':'每箱取几枚？';
}
function sampleDraw(s){
 const {shell,hit,counts,max}=s;
 const tag=shell?'袋':'箱',unique=hit&&hit.rows.length===1;
 const columns=counts.map((n,i)=>{
  const name=(i+1)+' 号'+tag;
  const adjust=(up)=>btn((up?'more':'less')+i,up?'＋':'−','',up?n>=max:!n,
   ' aria-label="'+name+(up?'多':'少')+'取一枚"');
  const field='<input type="number" step="1" min="0" max="'+max+'" inputmode="numeric" value="'+n+'" aria-label="'+name+'取样数" data-hg-n="'+i+'">';
  const cell=hit?'<strong>'+n+' 枚</strong>':adjust(true)+field+adjust(false);
  return '<div class="hgLot"><span>'+name+'</span>'+cell+'</div>';
 }).join('');
 const total=sampleTotal(s),panel='<div class="hgLots">'+columns+'</div>';
 if(!hit){
  const controls=group('<b class="hgSum">共取 '+total+' 枚</b>',btn('weigh','试称','gameGo',!total));
  return [panel+controls,sampleNote(s)];
 }
 const caption=shell?'第 '+s.tries+' 次':'共取 '+total+' 枚';
 const display=readout(hit.grams,caption);
 const header=unique?'每枚重量（克）':'同一读数，不同的单枚重量（克）';
 const examples=hit.rows.slice(0,2).map(row=>'<div class="hgWeights">'+row.map((g,i)=>'<b'+(!unique&&hit.rows[0][i]!==hit.rows[1][i]?' class="hgDiff"':'')+'>'+g+'</b>').join('')+'</div>').join('');
 const next=shell&&unique?'':group(btn('next',shell?'继续取样':'换种取法','gameGo'));
 const note=shell?(unique?'称了 '+s.tries+' 次，五袋都确定了':'还剩 '+hit.rows.length+' 种可能'):
  (unique?'243 种组合全能分清':'243 种组合只有 '+hit.distinct+' 个读数');
 return [panel+display+'<div class="hgExamples">'+header+examples+'</div>'+next,note,unique];
}
function sampleEdit(root,s){
 const inputs=[...root.querySelectorAll('[data-hg-n]')];
 const invalid=inputs.some(el=>!el.validity.valid);
 const counts=inputs.map(el=>Number(el.value));
 const draft=invalid?s:sampleSet(s,counts);
 const total=sampleTotal(draft);
 root.querySelector('.hgSum').textContent=invalid?'共取 — 枚':'共取 '+total+' 枚';
 root.querySelector('[data-hg="weigh"]').disabled=invalid||!total;
 root.querySelector('.gameStatus').textContent=invalid?'每'+(s.shell?'袋':'箱')+'可取 0 到 '+s.max+' 枚':sampleNote(s);
 counts.forEach((n,i)=>{
  root.querySelector('[data-hg="less'+i+'"]').disabled=invalid||!n;
  root.querySelector('[data-hg="more'+i+'"]').disabled=invalid||n>=s.max;
 });
 return draft;
}
function sampling(root,q){
 root.addEventListener('focusin',e=>{if(e.target.matches('[data-hg-n]'))e.target.select()});
 mount(root,round=>sampleStart(q.key==='2-62',round),sampleMove,sampleDraw,undefined,sampleEdit);
}

// Locations are 0 (off the scale), 1 (left) and 2 (right). The heavy
// pearl can be any surviving candidate. Prefer the largest consistent
// branch, so an especially lucky weighing cannot demonstrate a guarantee.
function pearlStart(round){
 return {layout:Array(15).fill(0),ids:Array.from({length:15},(_,i)=>i),
  pick:1,tries:0,round,result:null};
}
const panCount=(s,n)=>s.layout.filter(x=>x===n).length;
function pearlMove(s,a){
 if(s.ids.length===1)return s;
 if(/^pan[12]$/.test(a))return s.pick===+a[3]?s:{...s,pick:+a[3]};
 if(/^bead([0-9]|1[0-4])$/.test(a)){
  const i=+a.slice(4),layout=s.layout.slice();
  layout[i]=layout[i]===s.pick?0:s.pick;
  return {...s,layout,result:null};
 }
 if(a==='clear'&&s.layout.some(Boolean))return {...s,layout:Array(15).fill(0),result:null};
 if(a!=='weigh'||s.result!==null||!s.layout.some(Boolean))return s;
 const left=panCount(s,1),right=panCount(s,2),tries=s.tries+1;
 // An arbitrarily small excess is legal. With unequal counts, the
 // fuller pan can therefore win no matter which pearl is heavy.
 if(left!==right)return {...s,tries,result:left>right?1:2};
 const groups=[1,2,0].map(result=>({result,ids:s.ids.filter(id=>s.layout[id]===result)}));
 const most=Math.max(...groups.map(g=>g.ids.length));
 const tied=groups.filter(g=>g.ids.length===most);
 return {...s,tries,...tied[(s.round+s.tries)%tied.length]};
}
function scales(left,right,result){
 const angle=result===1?-7:result===2?7:0;
 function pan(x,n,color){
  const pile=Array.from({length:n},(_,i)=>{
   const row=i<6?0:i<11?1:2;
   const start=[0,6,11][row],width=Math.min(6-row,n-start);
   const cx=10*(i-start-(width-1)/2),cy=37-9*row;
   return '<circle cx="'+cx+'" cy="'+cy+'" r="4.8" fill="#bbdcef" stroke="#34648c"/>'+
    '<circle cx="'+(cx-1.3)+'" cy="'+(cy-1.5)+'" r="2.3" fill="#fff"/>';
  }).join('');
  return '<g transform="translate('+x+' 24)"><g class="hgPlatter">'+
   '<path d="M-41 41L0 0L41 41" stroke="#edc680" stroke-width="2" fill="none"/>'+
   '<circle r="4" fill="#ffd992" stroke="#9b4137" stroke-width="2"/>'+pile+
   '<path d="M-47 41H47L35 52H-35Z" fill="'+color+'" stroke="#0d2241" stroke-width="2"/>'+
   '<path d="M-45 43H45" stroke="#fff6db" stroke-width="2"/></g></g>';
 }
 return '<div class="hgScales" style="--hg-angle:'+angle+'deg">'+pic(320,94,
  '<path fill="#325477" d="M135 78L152 28H168L185 78Z"/>'+
  '<path fill="#427191" d="M129 81L141 70H179L191 81Z"/>'+
  '<path fill="#6191ac" d="M128 81H192V85H128Z"/>'+
  '<path fill="#fdcd7c" d="M157 12L160 3L163 12Z"/>'+
  '<g class="hgBeam"><path fill="#bd7542" d="M54 21H266V28H54Z"/>'+
  '<path fill="#ffe093" d="M54 21H266V24H54Z"/>'+pan(54,left,'#ffb971')+pan(266,right,'#64dec7')+'</g>'+
  '<circle cx="160" cy="24" r="10" fill="#e49851" stroke="#ffdf95" stroke-width="3"/>'+
  '<circle cx="160" cy="24" r="4" fill="#794337"/>')+'</div>';
}
function pearlDraw(s){
 const left=panCount(s,1),right=panCount(s,2),done=s.ids.length===1;
 const label=['盘外','左盘','右盘'];
 const pan=(i,n)=>btn('pan'+i,'放'+label[i]+' '+n,'hgPan hgSide'+i,done,
   ' aria-pressed="'+(s.pick===i)+'" aria-label="放到'+label[i]+'，已有'+n+'颗"');
 const controls='<div class="hgTrays">'+pan(1,left)+
  (s.result===null?btn('weigh','称一称','gameGo',!left&&!right):btn('clear','清空盘子','',done))+
  pan(2,right)+'</div>';
 const rack='<div class="hgRack">'+s.layout.map((side,i)=>{
  const known=!s.ids.includes(i),num=i+1;
  const text=num+' 号，在'+label[side]+(known?'，已排除':done?'，是重珠':'，可能是重珠');
  return btn('bead'+i,'<span>'+num+'</span>','hgBead hgSide'+side+
   (known?' hgOrdinary':done?' hgHeavy':''),done,' aria-label="'+text+'"');
 }).join('')+'</div>';
 const outcome=s.result===null?'':['平衡','左重','右重'][s.result];
 let note=s.tries?'已称 '+s.tries+' 次，剩 '+s.ids.length+' 颗待查':'模拟最坏情况';
 if(outcome){
  note='第 '+s.tries+' 次 · '+outcome+' · '+(done?s.ids[0]+1+' 号最重':left!==right?'两盘颗数不同，仍有 '+s.ids.length+' 颗待查':'剩 '+s.ids.length+' 颗');
 }
 return [scales(left,right,s.result)+(done?'':controls)+rack,note,done];
}
function pearls(root){
 mount(root,pearlStart,pearlMove,pearlDraw,a=>!a.startsWith('pan'));
}

// Only the keeper on the current bank can add or unlock their own lock.
const boxStart=()=>({bank:0,locks:0,trips:0,open:false});
function boxMove(s,a){
 if(s.open)return s;
 if(a==='lock')return {...s,locks:s.locks^(1<<s.bank)};
 if(a==='send'&&s.locks)return {...s,bank:1-s.bank,trips:s.trips+1};
 if(a==='open'&&s.bank===1&&!s.locks)return {...s,open:true};
 return s;
}
function lockIcon(i){
 return '<span class="hgLock hgLock'+i+'">'+names[i]+'</span>';
}
function chest(root,q,kit){
 const sea=pic(340,119,`
  <path fill="#203d63" d="M0 0h340v119H0z"/><path fill="#2a5878" d="M0 47h340v36H0z"/>
  <g fill="#ffedb0"><circle cx="170" cy="26" r="16"/><path d="M85 11h3v3h-3zm45 22h3v3h-3zm106-9h3v3h-3zm34-12h3v3h-3zM14 33h3v3h-3z"/></g>
  <g fill="#a1d9ed"><path d="M80 33h11v-5h13v-6h13v6h7v5h8v4H80zm115-18h7v-5h11v5h11v4h-29z" opacity=".55"/>
   <path d="M106 9h2v9h-2zm-4 4h10v2h-10zm146 24h2v8h-2zm-3 3h8v2h-8z"/></g>
  <path fill="#123050" d="M0 43h57v7h19v7h20v5h18v4h121v-5h20v-5h10v-6h16v-6h59v41H0z"/>
  <path fill="#10637c" d="M0 66h340v53H0z"/><path stroke="#4595af" stroke-width="3" d="M0 67h340M78 78h28m97 18h34m-115 11h11m24-25h38m-90 13h11m122-16h11m9 25h30m-255 6h12"/>
  <path stroke="#f3d694" opacity=".8" stroke-width="3" d="M156 70h28m-17 6h19m-32 13h29m-22 11h23m-22 10h11"/>
  <g fill="#a86848" stroke="#16253e" stroke-width="3">
   <path d="M12 76h10v39H12zm41 0h10v29H53zm265 0h10v39h-10zm-41 0h10v29h-10z"/>
   <path d="M-2 74h73v13H-2zm344 0h-73v13h73z" fill="#e8ab6a"/>
  </g><path stroke="#fff1ad" stroke-width="3" d="M0 77h69m202 0h69"/>
 `);
 const ship=pic(84,52,`
  <g stroke="#231d3c" stroke-linejoin="round" stroke-width="2.4">
   <path d="M13 31V15h58v16" fill="#b96239"/><path d="M13 15V9q0-5 6-5h46q6 0 6 5v6z" fill="#f7a348"/>
   <path d="M19 5h5v27h-5zm41 0h5v27h-5z" fill="#ffdc6d"/>
   <path d="M1 30h82L72 45H12z" fill="#d35046"/>
  </g>
  <path stroke="#ffe0a1" stroke-width="3" d="M5 33h74M29 8h25"/>
  <path stroke="#81ddeb" stroke-width="3" d="M10 48h62"/>
 `);
 function draw(s,action){
  const here=names[s.bank],ready=s.bank&&!s.locks;
  const left=bit(s.locks,0),right=bit(s.locks,1);
  const bank=i=>'<div class="hgKeeper hgK'+i+(s.bank===i?' hgHere':'')+'">'+kit.cat(i)+'<strong>'+names[i]+'岸</strong></div>';
  const boat='<div class="hgBoat hgBoat'+s.bank+(action==='send'&&kit.motion()?' hgSail':'')+'">'+ship+'<div class="hgLocks">'+
    (s.open?'<span class="hgLetter">✉</span>':(left?lockIcon(0):'')+(right?lockIcon(1):''))+'</div></div>';
  const controls=s.open?'':group(
   btn('lock',here+(bit(s.locks,s.bank)?'取下锁':'挂上锁')),
   ready?btn('open','乙开箱','gameGo'):btn('send',s.bank?'寄回甲岸':'寄到乙岸','gameGo',!s.locks));
  return ['<div class="hgRiver">'+sea+bank(0)+bank(1)+boat+'</div>'+controls,
    s.open?'乙打开了箱子，共寄 '+s.trips+' 趟':s.trips+' 趟 · '+(s.locks?list(s.locks)+'的锁在箱上':'箱子没上锁'),s.open];
 }
 mount(root,boxStart,boxMove,draw);
}


// Work in minutes of single-ended burn, not physical length. Each quarter
// has a different fuel load. Reversing the flame uses the same local rate.
function burnStart(fog,round){
 const total=fog?40:48;
 const left=fog?[[6,14,8,12],[14,6,12,8],[10,14,7,9]][round%3]:[6,9,11,22];
 const stick=load=>({load,left:0,right:0,fire:0,fixed:0,ended:null});
 return {t:0,total,fog,cut:false,horn:false,sticks:[stick(left),stick(fog?[14,10,11,5]:[19,10,12,7])]};
}
const remaining=(s,w)=>s.total-w.left-w.right;
const heads=w=>bit(w.fire,0)+bit(w.fire,1);
function burnMove(s,a){
 if(s.horn)return s;
 const sticks=s.sticks.slice();
 if(a==='cut'&&s.fog&&!s.t&&!sticks[0].fire&&!s.cut){
  sticks[0]={...sticks[0],left:sticks[0].load[0]};
  return {...s,sticks,cut:true};
 }
 if(/^ignite[01][01]$/.test(a)){
  const i=+a[6],flag=1<<(+a[7]),w=sticks[i];
  if(remaining(s,w)<=0||(w.fixed&flag))return s;
  sticks[i]={...w,fire:w.fire^flag};
  return {...s,sticks};
 }
 if(a==='wait'){
  const dt=Math.min(...sticks.map(w=>heads(w)?remaining(s,w)/heads(w):Infinity));
  if(!isFinite(dt)||dt<=0)return s;
  return {...s,t:s.t+dt,sticks:sticks.map(w=>{
   const left=w.left+bit(w.fire,0)*dt,right=w.right+bit(w.fire,1)*dt;
   const fire=left+right>=s.total?0:w.fire;
   return {...w,left,right,fire,fixed:fire,ended:w.ended??(left+right>=s.total?s.t+dt:null)};
  })};
 }
 if(a==='horn'&&s.fog&&s.t)return {...s,horn:true};
 return s;
}
function position(load,used){
 let x=0;
 for(const mass of load){
  if(used<=mass)return x+used/mass*25;
  used-=mass;x+=25;
 }
 return 100;
}
function wick(s,w,i){
 const rest=remaining(s,w),start=position(w.load,w.left),end=position(w.load,s.total-w.right);
 const rope=pic(160,32,w.load.map((m,j)=>{
  const h=2+Math.round(m*.56);
  return '<rect x="'+(j*40)+'" y="'+(16-h/2)+'" width="40" height="'+h+'" rx="1" fill="'+(s.fog?'#efb766':'#d67552')+'"/>'+
   '<path d="M'+j*40+' '+(17-h/2)+'h40" stroke="#ffd58a" stroke-width="2"/>';
 }).join('')).replace('<svg ','<svg preserveAspectRatio="none" ');
 const flame=pic(22,32,`<path d="M8 2Q18 9 15 15L20 11Q26 31 11 31Q-3 31 2 16L6 20Q4 12 8 2" fill="#ff7339"/>
  <path d="M10 9Q17 18 12 21L17 18Q20 28 11 29Q2 29 5 21L8 24Q7 18 10 9" fill="#ffdf6e"/>
  <path d="M11 19Q16 28 11 28Q7 28 11 19" fill="#fff4c2"/>`);
 const blaze=x=>'<span class="hgBlaze" style="--hg-factor:'+(x/100)+'">'+flame+'</span>';
 function tip(j){
  const on=bit(w.fire,j),side=j?'右端':'左端';
  return btn('ignite'+i+j,on?'已点':'点'+side,'hgTip',!rest||s.horn||bit(w.fixed,j),
    ' aria-pressed="'+!!on+'" aria-label="'+names[i]+side+(on?'已点燃':'点火')+'"');
 }
 const ash=s.cut&&i===0?25:0;
 const body='<div class="hgFuse"><div class="hgAsh" style="--hg-factor:'+(ash/100)+'"></div><div class="hgRope" style="clip-path:inset(0 '+(100-end)+'% 0 '+start+'%)">'+rope+'</div>'+
   (bit(w.fire,0)?blaze(start):'')+(bit(w.fire,1)?blaze(end):'')+'</div>';
 return '<div class="hgWick"><strong>'+names[i]+'</strong>'+
  (rest?tip(0)+body+tip(1):'<div class="hgAshEnd">'+(!s.fog||s.horn?'第 '+w.ended+' 分钟烧完':'已烧完')+'</div>')+'</div>';
}
function burnDraw(s){
 const complete=s.sticks.every(w=>!remaining(s,w)),live=s.sticks.some(w=>w.fire);
 const gone=s.sticks.map((w,i)=>remaining(s,w)?'':names[i]).filter(Boolean).join('、');
 const rails=s.sticks.map((w,i)=>wick(s,w,i)).join('');
 let status=s.fog?'':s.t+' 分钟';
 if(gone&&s.fog)status=gone+(complete?'都':'')+'烧完了';
 else if(gone&&!complete){
  const left=s.sticks.findIndex(w=>remaining(s,w)>0);
  const fire=heads(s.sticks[left]);
  status=names[left]+['还没点燃','只有一头在烧','两头都在烧'][fire];
 }else if(complete)status='共用 '+s.t+' 分钟';
 else if(s.fog)status=s.cut?'甲剪掉了左边的 ¼':live?'火头已点燃':'两根引线都还没点燃';
 const cut=s.fog&&!s.t&&!s.sticks[0].fire&&!s.cut?btn('cut','剪去甲的 ¼','gameQuiet'):'';
 const horn=s.fog&&s.t?btn('horn','鸣笛',live?'':'gameGo'):'';
 const wait=!complete?btn('wait','等到有一根烧完','gameGo',!live):'';
 const success=s.fog?s.horn&&s.t===30&&!s.cut:s.sticks[0].ended===24&&s.sticks[1].ended===36;
 if(s.horn){
  const delay=s.t-30;
  status='第 '+s.t+' 分钟鸣笛，'+(delay?(delay>0?'晚了 ':'早了 ')+Math.abs(delay)+' 分钟':s.cut?'这次碰巧准时':'准时！');
  if(s.cut)status+='。剪下的那段能烧 '+s.sticks[0].load[0]+' 分钟，换根引线就可能不同。';
 }
 return ['<div class="hgWicks">'+rails+'</div>'+(!s.horn&&(cut||wait||horn)?group(cut,wait,horn):''),status,success];
}
function burn(root,q){
 mount(root,round=>burnStart(q.key==='2-56',round),burnMove,burnDraw);
}


// A quick flip changes light only. Waiting a long time makes the heat
// distribution match the current switches. Each guess is checked against
// a fixed hidden wiring, never against the solution's prescribed sequence.
function lampStart(single,hidden){
 return {single,hidden,on:0,hot:0,wait:false,inside:false,guess:null};
}
const signature=(s,i)=>bit(s.on,i)*2+bit(s.hot,i);
const thermal=['灭且凉','灭但热','亮但凉','亮且热'];
function possible(s){
 const observed=s.single?signature(s,s.hidden):1;
 return names.map((_,i)=>i).filter(i=>i<(s.single?4:3)&&signature(s,i)===observed);
}
function lampMove(s,a){
 const n=s.single?4:3;
 if(!s.inside){
  if(/^flip[0-3]$/.test(a)&&+a[4]<n)return {...s,on:s.on^(1<<(+a[4]))};
  if(a==='pause'&&s.on!==s.hot)return {...s,hot:s.on,wait:true};
  if(a==='enter')return {...s,inside:true};
 }else if(s.guess===null&&/^guess[0-3]$/.test(a)&&+a[5]<n&&possible(s).length===1){
  return {...s,guess:+a[5]};
 }
 return s;
}
function bulb(code,label){
 const lit=code>1,hot=code%2;
 return '<div class="hgBulb'+(lit?' hgLit':'')+'">'+pic(62,64,`
  <path d="M31 0v11" stroke="#8a9eac" stroke-width="3"/>
  <rect x="22" y="6" width="18" height="12" rx="3" fill="#839ab3" stroke="#0c1d38" stroke-width="2"/>
  <path stroke="#253955" stroke-width="2" d="M22 10h18M22 14h18"/>
  <path d="M24 17h14v5q0 3 5 6a17 17 0 1 1-24 0q5-3 5-6z" fill="${lit?'#ffe785':'#537291'}" stroke="${lit?'#fff1af':'#90abc6'}" stroke-width="2"/>
  <path d="M28 18v12l-4 5 7 5 7-5-4-5V18" stroke="${lit?'#f8a538':'#243f5f'}" stroke-width="2" fill="none"/>
  <path d="M18 39q0-4 4-8" stroke="white" stroke-width="3" stroke-linecap="round" fill="none" opacity=".65"/>
  ${hot?'<path d="M6 46q-4-6 0-12t0-12m50 24q4-6 0-12t0-12" stroke="#ff9776" stroke-linecap="round" stroke-width="2.8" fill="none"/>':''}
 `)+'<span>'+label+'</span><strong class="'+(hot?'hgHot':'')+'">'+thermal[code]+'</strong></div>';
}
function lampDraw(s){
 const n=s.single?4:3,keys=names.slice(0,n);
 const keyRow=keys.map((name,i)=>btn('flip'+i,'<strong>'+name+'</strong><span class="hgLever" aria-hidden="true"></span><span>'+(bit(s.on,i)?'开':'关')+'</span>','hgSwitch',false,' aria-pressed="'+!!bit(s.on,i)+'"')).join('');
 if(!s.inside)return [
  '<div class="hgSwitches">'+keyRow+'</div>'+group(btn('pause','等很久','',s.hot===s.on),btn('enter','进仓','gameGo')),
  s.hot?list(s.hot)+'之前开了很久':s.wait?'灯泡已经凉了':'起初灯泡都是凉的'
 ];
 const ids=possible(s),unique=ids.length===1,reveal=s.guess!==null||!unique;
 const mark=i=>bulb(signature(s,i),reveal?names[i]:'');
 const view=s.single&&!reveal?mark(s.hidden):s.single?[0,1,2,3].map(mark).join(''):[0,1,2].map(i=>mark((i+s.hidden)%3)).join('');
 const options=reveal?'':group(...keys.map((name,i)=>btn('guess'+i,name,'hgGuess',false,' aria-label="选开关'+name+'"')));
 let note;
 if(!reveal)note=s.single?'这盏灯由哪个开关控制？':'哪只开关的灯灭了还热？';
 else if(!unique&&s.single)note=ids.map(i=>names[i]).join('、')+'都能使灯'+thermal[signature(s,s.hidden)]+'，无法分辨。';
 else if(!ids.length)note='没有一盏灯既灭又热。';
 else if(!unique)note=ids.map(i=>names[i]).join('、')+'的灯都是灭的，也都有余温。';
 else if(s.guess===ids[0])note='对了！'+names[ids[0]]+(s.single?'控制这盏灯。':'的灯灭了但还有余温。');
 else note=names[s.guess]+'接的灯会'+thermal[signature(s,s.guess)]+'，'+names[ids[0]]+(s.single?'才控制这盏灯。':'的灯灭了但还有余温。');
 const header=s.single&&reveal?'<div class="hgTitle">同一盏灯，分别接在四个开关上</div>':'';
 return [header+'<div class="hgLamps">'+view+'</div>'+options,note,unique&&s.guess===ids[0]];
}
function lamps(root,q){
 const single=q.key==='2-43',n=single?4:3;
 const wire=Math.floor(Math.random()*n);
 mount(root,round=>lampStart(single,(wire+round)%n),lampMove,lampDraw);
}


// 'lo' is known safe, 'hi' known to break. Threshold 37 represents a
// completely safe range. Follow a worst-case branch for every choice;
// all observations in a run still admit a single fixed threshold.
function budget(lo,hi,balls){
 const steps=hi-lo-1;
 if(!steps)return 0;
 if(!balls)return Infinity;
 if(balls===1)return steps;
 return Math.ceil((Math.sqrt(1+8*steps)-1)/2);
}
const pressureStart=round=>({lo:0,hi:37,p:1,balls:2,tries:0,breakTies:round%2,last:null});
const finished=s=>!s.balls||s.hi===s.lo+1;
function pressureMove(s,a){
 const {lo,hi,balls,p}=s;
 if(a!=='test'||finished(s)||p<=lo||p>=hi)return s;
 const fail=budget(lo,p,balls-1),pass=budget(p,hi,balls);
 const crack=fail>pass||(fail===pass&&s.breakTies);
 const low=crack?lo:p,high=crack?p:hi;
 return {...s,lo:low,hi:high,p:low+1,balls:balls-Number(crack),tries:s.tries+1,last:p+' 档'+(crack?'碎了':'安全')};
}
function buoy(alive){
 const glass=alive?`<path d="M17 7h10v7a16 16 0 1 1-10 0z" fill="#4aafd8" stroke="#bcf1ff" stroke-width="2.5"/>
  <path d="M11 23a15 15 0 0 1 7-7" stroke="white" stroke-width="3" stroke-linecap="round" fill="none"/>
  <path fill="#176e9b" d="M12 35q16 3 23-11a13 13 0 0 1-23 11"/>
  <path d="M6 27h32" stroke="#f97e52" stroke-width="6"/><path d="M6 25h32" stroke="#ffd07a" stroke-width="2"/>
  <path d="M16 5h12v6H16z" fill="#e09040" stroke="#ffdb94" stroke-width="2"/>`:
  `<path d="M6 29l2-12 6 4-5 3 5 6zM19 12l6-6 2 7-8 5zM21 40l-6-6 11-9-2 9 5 6zM30 18l6-6 3 12-11 7 5-12z" fill="#5884aa" stroke="#b2d6df" stroke-width="1.8"/>`;
 return pic(44,48,glass);
}
function pressureDraw(s){
 const done=finished(s),success=s.hi===s.lo+1;
 const sky='<div class="hgTank">'+buoy(!!s.balls)+buoy(s.balls===2)+'<div><strong>'+s.tries+' 次</strong>'+(s.last||'模拟最坏情况')+'</div></div>';
 const gauge=done?'':'<div class="hgGauge"><span>'+s.p+' 档</span><input type="range" min="'+(s.lo+1)+'" max="'+(s.hi-1)+'" step="1" data-hg-pressure value="'+s.p+'" aria-label="水压档位"></div>'+group(btn('test','试第 '+s.p+' 档','gameGo'));
 const note=success?(s.hi===37?'36 档都安全':'第 '+s.hi+' 档起必碎'):!s.balls?'浮标用完了，还不能确定':s.hi===37?(s.lo?'前 '+s.lo+' 档都安全':'测试范围 1 至 36 档'):'首个危险档在 '+(s.lo+1)+' 至 '+s.hi+' 档';
 return [sky+gauge,note,success];
}
function pressure(root){
 mount(root,pressureStart,pressureMove,pressureDraw);
}

if(typeof module!=='undefined'&&module.exports){
 module.exports={mintStart,mintMove,mintMass,sampleStart,sampleSet,sampleMove,pearlStart,pearlMove,boxStart,boxMove,burnStart,burnMove,position,lampStart,lampMove,possible,signature,budget,pressureStart,pressureMove};
 return;
}
const games=window.CatGames;
games.register('2-6','点香',burn);
games.register('2-7','称珍珠',pearls);
games.register('2-14','寄箱子',chest);
games.register('2-16','拨开关',lamps);
games.register('2-23','试称船币',mint);
games.register('2-24','试水压',pressure);
games.register('2-29','试称硬币',mint);
games.register('2-43','拨开关',lamps);
games.register('2-48','抽样称币',sampling);
games.register('2-56','点引线',burn);
games.register('2-62','称贝壳',sampling);
})();
