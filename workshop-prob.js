// Manipulate outcomes freely. Only genuinely random draws are called random.
// All boards are local to the current question, independent of answer state.
(()=>{
'use strict';
const seq=n=>Array.from({length:n},(_,i)=>i);
const sum=a=>a.reduce((x,y)=>x+y,0);
const draw=n=>Math.floor(Math.random()*n);
const shuffled=a=>{
 const b=a.slice();
 for(let i=b.length-1;i>0;--i){const j=draw(i+1);[b[i],b[j]]=[b[j],b[i]]}
 return b;
};
const value=x=>String(x).replace('-','−');
const btn=(key,label,css='',attr='')=>`<button type="button" data-wp="${key}" class="${css}" ${attr}>${label}</button>`;
const selected=b=>'aria-pressed="'+Boolean(b)+'"';
const label=text=>'aria-label="'+text+'"';
const grid=(n,content,css='')=>`<div class="wpGrid ${css}" style="--wp-cols:${n}">${content}</div>`;
const head=(name,score='')=>`<div class="wpHead"><b>${name}</b><strong>${score}</strong></div>`;
const status=text=>text?'<div class="gameStatus" role="status">'+text+'</div>':'';
const reg=(ids,name,init,view,change)=>{
 for(const id of ids)window.CatGames.register(id,name,(root,q,kit)=>{
  root.classList.add('wpBoard');
  let s=init(id),past=[],drag=null,suppress=false;
  function render(focus){
   const {body,note,tools='',undo=true}=view(s,id,kit);
   const back=past.length&&undo?btn('undo','撤销','gameQuiet'):'';
   root.innerHTML=body+status(note)+(back||tools?'<div class="gameActions">'+back+tools+'</div>':'');
   if(focus){
    const next=root.querySelector('[data-wp="'+focus+'"]:enabled')||root.querySelector('button:enabled');
    next?.focus({preventScroll:true});
   }
  }
  function move(key,focus){
   if(key==='undo'){
    if(!past.length)return;
    s=past.pop();
   }else{
    const [op,i,j]=key.split(':');
    const next=JSON.parse(JSON.stringify(s));
    if(change(next,op,Number(i),Number(j),id)===false)return;
    if(past.length===96)past.shift();
    past.push(s);s=next;
   }
   render(focus?key:'');
  }
  root.addEventListener('click',e=>{
   const b=e.target.closest('button[data-wp]');
   if(!b||b.disabled||suppress&&e.detail)return;
   move(b.dataset.wp,!e.detail);
  });
  if(id==='5-26'){
   root.addEventListener('input',e=>{
    if(!e.target.matches('[data-wp-tide]'))return;
    s.tide[+e.target.dataset.wpTide]=Number(e.target.value);
    s.folded=false;
    // Preserve the range and its native pointer capture during an edit.
    root.querySelector('.wpWater').innerHTML=water(s);
    root.querySelector('.wpRead').innerHTML=tideStatus(s);
    root.querySelector('.wpFold').disabled=!reflection(s.tide);
   });
  }
  if(['4-25','4-61','4-70'].includes(id)){
   // Drag or use two taps. The ghost doesn't hide the drop target from hit testing.
   root.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    suppress=false;
    const source=e.target.closest('[data-wp-drag]');
    if(!source)return;
    drag={source,x:e.clientX,y:e.clientY,id:e.pointerId};
    source.setPointerCapture(e.pointerId);
   });
   root.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(!drag.ghost){
     if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
     const ghost=document.createElement('div');
     ghost.className='wpGhost';ghost.innerHTML=drag.source.innerHTML;
     root.append(ghost);drag.ghost=ghost;suppress=true;
    }
    const r=root.getBoundingClientRect();
    drag.ghost.style.left=Math.max(20,Math.min(r.width-20,e.clientX-r.left))+'px';
    drag.ghost.style.top=(e.clientY-r.top)+'px';
    drag.target?.classList.remove('wpAim');
    const dst=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-wp-drop]');
    drag.target=dst&&root.contains(dst)?dst:null;
    drag.target?.classList.add('wpAim');
   });
   const stop=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const {ghost,target,source}=drag;drag=null;
    ghost?.remove();target?.classList.remove('wpAim');
    if(ghost&&target&&target!==source&&e.type==='pointerup'){
     kit.explore();move('drop:'+source.dataset.wpDrag+':'+target.dataset.wpDrop);
    }
   };
   for(const event of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(event,stop);
   root.addEventListener('touchmove',e=>{if(drag?.ghost&&e.cancelable)e.preventDefault()},{passive:false});
  }
  render();
 });
};
const fishIcon=(i=0)=>`<svg aria-hidden="true" viewBox="0 0 32 22" class="wpFish" fill="${['#ffc363','#85ddfa','#fb9b8c','#90ebc5','#edb0ef','#fff3ae'][i]}" shape-rendering="crispEdges">
 <path d="M2 4h4v2h3v2h2V6h3V4h5V2h5v2h4v3h2v8h-2v2h-5v2h-5v-2h-4v-2h-3v-2H9v2H6v2H2z"/>
 <path fill="#254062" d="M23 7h3v4h-3zM15 9h2v5h-2zM12 8h2v4h-2z"/><path fill="#fff" d="M18 5h5v2h-5zM5 7h2v3H5z"/></svg>`;
function flagLabel(a){
 const red=sum(a.slice(0,7)),white=sum(a.slice(8)),extra=a[7];
 if(red===white)return extra?'前七面打平，靠第八面红旗，阿橘赢了。':'第八面是蓝旗，双方最后打平。';
 if(red>white)return '阿橘前七面已领先，挂什么颜色都赢。';
 return red+extra===white?'第八面红旗刚好让阿橘追平。':'阿橘前七面落后，再挂一面也赢不了。';
}
reg(['4-2'],'两串鱼旗',()=>({flags:[1,0,1,0,0,1,0,0,0,1,0,0,1,1,0]}),(s,id,kit)=>{
 const a=s.flags;
 const row=(start,n)=>grid(8,seq(n).map(j=>{
  const i=start+j;
  return btn('flag:'+i,`<svg aria-hidden="true" viewBox="0 0 23 27"><path fill="${a[i]?'#ff958e':'#72caff'}" d="M1 2h21v15l-10 8L1 17z"/><path fill="#fff7d9" d="M0 1h23v3H0z"/><path fill="#213555" d="${a[i]?'M9 8h5v6H9z':'M6 10h11v3H6z'}"/></svg>`,
   'wpFlag'+(i===7?' wpExtra':''),label((start?'小白':'阿橘')+'第'+(j+1)+'面，'+(a[i]?'红':'蓝')+'旗'));
 }).join(''),'wpString');
 return {body:head('点旗子换色','红旗 '+sum(a.slice(0,8))+' 比 '+sum(a.slice(8)))+
  '<div class="wpRace">'+kit.cat(0)+row(0,8)+kit.cat(1)+row(8,7)+'</div>',note:flagLabel(a),undo:false,
  tools:btn('flip','红蓝全互换')+btn('shuffle','随机挂旗','gameQuiet')};
},(s,op,i)=>{
 if(op==='flag')s.flags[i]=1-s.flags[i];
 if(op==='flip')s.flags=s.flags.map(x=>1-x);
 if(op==='shuffle')s.flags=s.flags.map(()=>draw(2));
});

// Each physical card has an identity, even when its suit is repeated.
const hands={'4-6':[3,[2,2],'凑两对'],'4-7':[3,[3,2],'凑三枚和两枚'],'4-8':[4,[4,1],'集齐一种花纹'],'4-53':[3,[2,2,1],'凑两对和一张单牌']};
const marks=['★','♦','☾','✿'],markNames=['星','菱','月','花'];
function pattern(cards,copies){
 const counts=Array(12/copies).fill(0);
 for(const c of cards)counts[Math.floor(c/copies)]++;
 return counts.filter(Boolean).sort((a,b)=>b-a).join('＋');
}
function countsByPattern(id){
 const [copies,target]=hands[id],n=sum(target),freq={};
 const choose=(i,cards)=>{
  if(cards.length===n){const name=pattern(cards,copies);freq[name]=(freq[name]||0)+1;return}
  for(let j=i;j<=12-n+cards.length;j++)choose(j+1,cards.concat(j));
 };
 choose(0,[]);return freq;
}
reg(Object.keys(hands),'花纹配对',()=>({cards:[],count:false}),(s,id)=>{
 const [copies,target,title]=hands[id],n=sum(target),full=s.cards.length===n;
 const shape=pattern(s.cards,copies),unit=id==='4-6'||id==='4-7'?'枚':'张';
 const tiles=seq(12).map(i=>{
  const suit=Math.floor(i/copies),chosen=s.cards.includes(i);
  return btn('card:'+i,'<span>'+marks[suit]+'</span>'+(1+i%copies),'wpMark wpInk'+suit,
   selected(chosen)+' '+label(markNames[suit]+'纹 '+(1+i%copies)+' 号')+(full&&!chosen?' disabled':''));
 }).join('');
 const freq=s.count?countsByPattern(id):null;
 const note=full?(shape===target.join('＋')?'凑齐了，':'这手是 ')+shape+(s.count?'。'+sum(Object.values(freq))+' 种拿法中，'+freq[shape]+' 种是这种组合。':''):null;
 return {body:head(title,s.cards.length+' / '+n+' '+unit)+grid(copies,tiles),note,undo:false,
  tools:(full&&!s.count?btn('count','数同类拿法'):'')+btn('deal','随机摸'+n+unit,'gameQuiet')+(s.cards.length?btn('clear','清空','gameQuiet'):'')};
},(s,op,i,j,id)=>{
 const n=sum(hands[id][1]);
 if(op==='card'){
  const a=s.cards.indexOf(i);
  if(a>=0)s.cards.splice(a,1);
  else if(s.cards.length<n)s.cards.push(i);
 }
 if(op==='clear')s.cards=[];
 if(op==='deal')s.cards=shuffled(seq(12)).slice(0,n);
 s.count=op==='count';
});

// Keep the old order fixed. The last throw has one equally likely slot per rank.
reg(['4-20','4-59'],'鱼饵离靶心有多远',id=>({n:id==='4-20'?2:5,slot:-1,seen:[]}),(s,id)=>{
 const n=s.n,placed=s.slot>=0,small=n===2;
 const tiles=seq(n+1).map(i=>{
  const trial=placed?(i===s.slot?n+1:i+(i<s.slot?1:0)):0;
  const text=trial?String(trial):'＋';
  return btn('slot:'+i,text,'wpPlace',selected(i===s.slot)+' '+label('把最后一投排在从近到远第 '+(i+1)+' 位'));
 }).join('');
 const hits=s.seen.filter(i=>i>0).length;
 const note=placed?'第 '+(n+1)+' 投比第 1 投'+(s.slot?'远':'近')+'。'+(s.seen.length===n+1?(n+1)+' 个位置都试过，较远的有 '+hits+' 个。':''):'';
 const before='<div class="wpRankHint">第 1 投<i></i>'+(small?'第 2 投':'其余 '+(n-1)+' 投')+'</div>';
 return {body:head('把第 '+(n+1)+' 投放在哪儿？','近 → 远')+(!placed?before:'')+grid(n+1,tiles,'wpRanks'+(placed?' placed':'')),note,undo:false,
  tools:small?'':btn('size:5','前 5 投','gameQuiet',selected(n===5))+btn('size:6','前 6 投','gameQuiet',selected(n===6))+btn('size:7','前 7 投','gameQuiet',selected(n===7))};
},(s,op,i)=>{
 if(op==='size'){s.n=i;s.slot=-1;s.seen=[]}
 if(op==='slot'){s.slot=i;if(!s.seen.includes(i))s.seen.push(i)}
});

function quote(s,i){
 s.p.push(i);
 if(s.p.length===3){
  const code=s.p.join(''),good=s.p[0]<s.p[1]&&s.p[1]<s.p[2];
  s.msg=good?(s.found.includes(code)?'这组三连涨已经报过了。':'三次报价严格递增。'):
   new Set(s.p).size<3?'有两次价格相同，不能算连涨。':'价格没有一直涨。';
  if(good&&!s.found.includes(code))s.found.push(code);
 }
}
reg(['4-22'],'拍卖行连报价',()=>({p:[],found:[],msg:''}),s=>{
 const done=s.p.length===3;
 const chart=grid(3,seq(3).map(i=>'<div class="wpPrice"><b>'+(s.p[i]||'？')+'</b><i style="height:'+((s.p[i]||0)*9)+'px"></i></div>').join(''),'wpQuotes');
 const sortable=done&&new Set(s.p).size===3&&!s.found.includes(s.p.join(''));
 return {body:head('连报三次价','已找到 '+s.found.length+' 种连涨')+chart+
  (done?'':grid(5,seq(5).map(k=>btn('price:'+(k+1),(k+1)+'币')).join(''))),note:s.msg,
  tools:done?(sortable?btn('sort','从低到高排'):'')+btn('again','再报一组','gameGo'):''};
},(s,op,i)=>{
 if(op==='price')quote(s,i);
 if(op==='sort'){const a=s.p.slice().sort((x,y)=>x-y);s.p=[];a.forEach(x=>quote(s,x))}
 if(op==='again'){s.p=[];s.msg=''}
});

function shellBalance(a){
 const last=a.lastIndexOf(0);
 const tail=a.slice(last+1);
 return {last,blue:tail.filter(c=>c===1).length,white:tail.filter(c=>c===2).length};
}
const shell=c=>`<svg aria-hidden="true" class="wpShell" viewBox="0 0 28 26">
 <path d="M8 22 2 12Q0 8 5 8Q5 3 10 5Q14 0 18 5Q23 3 23 8Q28 8 26 12L20 22Z" stroke="#0c2136" stroke-width="1.4" fill="${['#fc898a','#69bcff','#fff6da'][c]}"/>
 <path d="M9 23h10M10 19 6 10M14 19V7M18 19l4-9" stroke="#4b3560" stroke-opacity=".54" stroke-width="2" fill="none"/></svg>`;
reg(['4-25','4-61'],'红贝后面还剩什么',id=>({a:id==='4-25'?[1,2,1,0,2,2]:[2,0,2,1,0,1,2,1,1,0,2,2],first:-1}),s=>{
 const {last,blue,white}=shellBalance(s.a);
 const buttons=s.a.map((c,i)=>btn('shell:'+i,shell(c)+
  '<span>'+(i+1)+'</span>','wpConch'+(i===last?' wpStop':i>last?' wpRemain':''),
  'data-wp-drag="'+i+'" data-wp-drop="'+i+'" '+selected(s.first===i)+' '+label('第 '+(i+1)+' 枚'+['红','蓝','白'][c]+'贝'))).join('');
 const desc=s.first<0?'交换两枚贝壳':'选另一枚和第 '+(s.first+1)+' 枚换';
 return {body:head(desc,'第 '+(last+1)+' 枚停')+grid(6,buttons),
  note:'摸完红贝，剩 '+blue+' 枚蓝贝、'+white+' 枚白贝。'+(blue&&white?'两色都在。':''),
  tools:btn('mix','重新打乱','gameQuiet')};
},(s,op,i,j)=>{
 if(op==='mix'){s.a=shuffled(s.a);s.first=-1;return}
 if(op==='shell'&&s.first<0){s.first=i;return}
 const other=op==='drop'?j:s.first;
 [s.a[i],s.a[other]]=[s.a[other],s.a[i]];s.first=-1;
});

function gaps(cards){
 const sorted=[-1,...cards.slice().sort((a,b)=>a-b),12];
 return sorted.slice(1).map((i,j)=>i-sorted[j]-1);
}
reg(['4-43'],'埋下三张金卡',()=>({cards:[],focus:-1}),s=>{
 const filled=s.cards.length===3,first=filled?Math.min(...s.cards):-1;
 const tiles=seq(12).map(i=>{
  const gold=s.cards.includes(i);
  const css='wpGold'+(i===first?' wpStop':'')+(i===s.focus?' wpAim':'');
  return btn('gold:'+i,'<b>'+(gold?'★':i+1)+'</b>',css,selected(gold)+' '+label('第 '+(i+1)+' 张'+(gold?'金卡':'普通卡')));
 }).join('');
 const watched=s.focus,look=watched>=0&&filled;
 const note=!filled?'':look?'第 '+(watched+1)+' 张普通卡'+(watched<first?'在所有金卡前，能翻到。':'在首张金卡后，翻不到。'):'四段普通卡各有 '+gaps(s.cards).join('、')+' 张。';
 return {body:head(filled?'选一张普通卡追踪':'埋下三张金卡',filled?'翻到第 '+(first+1)+' 张停':s.cards.length+' / 3')+grid(6,tiles),note,
  tools:btn('mix','洗牌','gameQuiet')+(s.cards.length?btn('clear','清空','gameQuiet'):'')};
},(s,op,i)=>{
 if(op==='gold'&&s.cards.length===3&&!s.cards.includes(i)){s.focus=s.focus===i?-1:i;return}
 s.focus=-1;
 if(op==='mix')s.cards=shuffled(seq(12)).slice(0,3);
 if(op==='clear')s.cards=[];
 if(op==='gold'){
  const p=s.cards.indexOf(i);if(p<0)s.cards.push(i);else s.cards.splice(p,1);
 }
});
const cats=['阿橘','小白','墨墨','花卷'];
reg(['4-45','4-46'],'收集猫咪款式',()=>({a:[]}), (s,id,kit)=>{
 const badges=id==='4-45',n=badges?3:4,set=new Set(s.a),done=badges?set.size===n:s.a.length===3;
 const pieces=seq(n).map(i=>{
  const count=s.a.filter(x=>x===i).length;
  const body=kit.cat(i)+'<span>× '+count+'</span>';
  return done?'<div class="wpStamp">'+body+'</div>':btn('cat:'+i,body,'wpStamp',label('指定'+cats[i]+'款，已收 '+count+' 枚'));
 }).join('');
 const duplicate=s.a.length>0&&s.a.slice(0,-1).includes(s.a.at(-1));
 const note=done?(badges?'集齐了！共拿 '+s.a.length+' 枚，其中 '+(s.a.length-3)+' 枚重复。':'三箱共开出 '+set.size+' 款贴纸。'):
  (s.a.length?(duplicate?'这一款重复了。':'新款！')+'下次随机抽到新款的机会是 '+(n-set.size)+'/'+n+'。':'');
 return {body:head(done?'收集完成':badges?'指定一枚纪念章':'指定一款贴纸',badges?'已拿 '+s.a.length+' 枚':'已开 '+s.a.length+' 箱')+grid(n,pieces),note,
  tools:done?btn('clear','再来一局','gameGo'):btn('random',badges?'随机拿一枚':'随机开一箱')};
},(s,op,i,j,id)=>{
 if(op==='clear')s.a=[];
 else s.a.push(op==='random'?draw(id==='4-45'?3:4):i);
});

function emptyCount(places){return 4-new Set(places.filter(n=>n!==-1)).size}
reg(['4-70'],'六条鱼换篓',()=>({places:Array(6).fill(-1),fish:0}),s=>{
 const empty=emptyCount(s.places),out=s.places.includes(-1);
 const fish=s.places.map((where,i)=>btn('fish:'+i,fishIcon(i)+'<span>'+(i+1)+'</span>','wpSwim',
  'data-wp-drag="'+i+'" '+selected(i===s.fish)+' '+label((i+1)+' 号鱼'+(where<0?'在水中':'在'+['甲','乙','丙','丁'][where]+'篓')))).join('');
 const traps=seq(4).map(j=>{
  const ids=seq(6).filter(i=>s.places[i]===j);
  const label=ids.length?ids.map(i=>i+1).join(' '):'空';
  return btn('bin:'+j,'<b>'+['甲','乙','丙','丁'][j]+'</b><span>'+label+'</span>','wpBin'+(ids.length?' wpStock':''),
   'data-wp-drop="'+j+'" '+selected(s.places[s.fish]===j));
 }).join('');
 return {body:head((s.fish+1)+' 号鱼去哪篓？',out?'水中 '+s.places.filter(x=>x<0).length+' 条':'空篓 '+empty+' 个')+grid(6,fish)+grid(4,traps),note:out||!empty?'':'六条鱼都没进'+'甲乙丙丁'[seq(4).find(j=>!s.places.includes(j))]+'篓。随机分配时，每条鱼避开这个篓的概率是 3/4。',
  tools:btn('scatter','随机入篓','gameQuiet')};
},(s,op,i,j)=>{
 if(op==='scatter'){s.places=s.places.map(()=>draw(4));return}
 if(op==='fish'){if(s.fish===i)return false;s.fish=i;return}
 const fish=op==='drop'?i:s.fish,bin=op==='drop'?j:i;
 if(s.places[fish]===bin)return false;
 s.places[fish]=bin;
 const next=s.places.indexOf(-1);s.fish=next>=0?next:fish;
});
function thirdLight(a){
 let lit=0;
 for(let i=0;i<a.length;i++)if(a[i]&&++lit===3)return i+1;
 return 0;
}
reg(['4-80'],'第五次点亮第三盏',()=>({a:[0,0,0,0,0],found:[]}),s=>{
 const end=thirdLight(s.a);
 const lamps=s.a.map((v,i)=>btn('light:'+i,'<span></span>第'+(i+1)+'次','wpLamp'+(end&&i>=end?' wpAfter':''),
  selected(v)+' '+label('第 '+(i+1)+' 次'+(v?'点亮':'没亮')))).join('');
 return {body:head('点灯修改结果','找到 '+s.found.length+' 种')+grid(5,lamps),
  note:end===5?'刚好第五次亮起第三盏。':end?'第 '+end+' 次就亮起第三盏了。':sum(s.a)?'五次只亮起 '+sum(s.a)+' 盏灯。':'',undo:false,
  tools:s.found.length?btn('show',s.show?'收起':'看已找到的排法','gameQuiet')+
   (s.show?'<div class="wpFound">'+s.found.map(a=>btn('load:'+a,a.split('').map(x=>x==='1'?'●':'○').join(''),'',label('重看 '+a.split('').map(x=>x==='1'?'亮':'灭').join('，')))).join('')+'</div>':''):''};
},(s,op,i)=>{
 if(op==='light'){
  s.a[i]=1-s.a[i];const key=s.a.join('');
  if(thirdLight(s.a)===5&&!s.found.includes(key))s.found.push(key);
 }else if(op==='load')s.a=String(i).padStart(5,'0').split('').map(Number);
 else if(op==='show')s.show=!s.show;
});

reg(['5-12'],'收网还是继续',()=>({nets:[],catch:0}),s=>{
 const end=s.nets.length&&s.nets.at(-1)<=2;
 const catchTiles=seq(5).map(i=>btn('net:'+(i+1),fishIcon(i)+(i+1),'wpSwim',label('这网 '+(i+1)+' 条'))).join('');
 const last=s.nets.at(-1);
 return {body:head(end?'收工了':'这一网有几条？',s.nets.length+' 网 · '+s.catch+' 条')+
  (end?'':grid(5,catchTiles)),note:s.nets.length?'最后一网 '+last+' 条，'+(end?'也算进总数。':'还要再撒一网。'):'',
  tools:end?btn('clear','再出海','gameGo'):btn('net:0','随机撒网','gameQuiet')};
},(s,op,i)=>{
 if(op==='clear'){s.nets=[];s.catch=0;return}
 const n=i||1+draw(5);s.nets.push(n);s.catch+=n;
});

const dials=['Sₙ²','Sₙ²−n','Sₙ²＋n','Sₙ−n'];
function reading(path,id,dial){
 const n=path.length-1,s=path[n];
 if(id==='5-10')return [s*s,s*s-n,s*s+n,s-n][dial];
 return id==='5-61'&&path.includes(1)?1:s;
}
function branches(path,id,dial){
 const s=path.at(-1),now=reading(path,id,dial);
 const up=reading(path.concat(s+1),id,dial),down=reading(path.concat(s-1),id,dial);
 return {now,up,down,avg:id==='5-60'?(3*up+down)/4:(up+down)/2};
}
function trace(path,id){
 const stop=id==='5-61',n=path.length-1,crop=Math.max(0,n-24),a=path.slice(crop);
 const lo=Math.min(-2,...a),hi=Math.max(2,...a),x=i=>13+234*i/Math.max(8,a.length-1),y=v=>10+72*(hi-v)/(hi-lo);
 const lines=a.map((s,i)=>x(i)+','+y(s)).join(' ');
 const stopAt=path.indexOf(1),frozen=stop&&stopAt>=0;
 return `<svg class="wpChart" viewBox="0 0 260 94" aria-hidden="true">
 <path stroke="#506b88" d="M4 ${y(0)}H256"/>
 ${stop?'<path stroke="#f8c777" stroke-dasharray="4 4" d="M4 '+y(1)+'H256"/>':''}
 <polyline points="${lines}" stroke="#79dce0" stroke-width="2.8" stroke-linejoin="round" fill="none"/>
 ${frozen?'<path stroke="#ffce62" stroke-width="4" d="M'+x(Math.max(0,stopAt-crop))+' '+y(1)+'H'+x(a.length-1)+'"/>':''}
 <circle cx="${x(a.length-1)}" cy="${y(a.at(-1))}" r="4" fill="#9ef9fd"/>
 ${frozen?'<circle cx="'+x(a.length-1)+'" cy="'+y(1)+'" r="4" fill="#ffce62"/>':''}</svg>`;
}
reg(['5-10','5-60','5-61'],'走一步，比较读数',()=>({path:[0],dial:0}), (s,id)=>{
 const dir=id==='5-60',choose=id==='5-10',p=s.path,t=p.at(-1);
 const {now,up,down,avg}=branches(p,id,s.dial);
 const picker=choose?grid(4,dials.map((name,i)=>btn('dial:'+i,name,'',selected(i===s.dial))).join('')):'';
 const forecast=dir?'下一步平均位置 '+value(avg)+' 格。':!choose&&p.includes(1)?'已在第 '+p.indexOf(1)+' 步停表。潮位还在变，读数停在 1。':
  '下一步读数可能是 '+value(down)+' 或 '+value(up)+'，平均 '+value(avg)+'。';
 return {body:head('第 '+(p.length-1)+' 步 · '+(dir?'位置 ':'潮位 ')+value(t),dir?'':'读数 '+value(now))+trace(p,id)+picker+
  grid(2,btn('step:-1',dir?'往西（25%）':'下降一格')+btn('step:1',dir?'往东（75%）':'上升一格')),note:p.length>1||s.dial!==0?forecast:'',
  tools:btn('random','随机走一步','gameQuiet')+(p.length>1?btn('clear','重来','gameQuiet'):'')};
},(s,op,i,j,id)=>{
 if(op==='dial'){if(s.dial===i)return false;s.dial=i}
 else if(op==='clear'){s.path=[0];s.dial=0}
 else s.path.push(s.path.at(-1)+(op==='step'?i:Math.random()<(id==='5-60'?0.75:0.5)?1:-1));
});

// A piecewise-linear sketch, not a discretized probability estimate. Split
// the exact segment where it first touches the line, even between handles.
function reflection(a){
 const i=a.findIndex(v=>v>=2);
 if(i===-1||i===a.length-1&&a[i]===2)return null;
 const t=i-1+(2-a[i-1])/(a[i]-a[i-1]);
 return [[t,2],...a.slice(i).map((v,j)=>[i+j,4-v])];
}
const xx=i=>23+52*i,yy=v=>12+18*(5-v);
function water(s){
 const flip=s.folded&&reflection(s.tide);
 const points=a=>a.map(([x,y])=>xx(x)+','+yy(y)).join(' ');
 const end=s.tide.at(-1);
 return `<svg viewBox="0 0 260 140" aria-hidden="true">
 <path stroke="#506b88" d="M20 ${yy(0)}H254"/><path stroke="#ffc75c" stroke-dasharray="5 3" d="M20 ${yy(2)}H254"/>
 <g font-size="13" fill="#c6eaf5"><text x="4" y="${yy(0)+4}">0</text><text x="4" y="${yy(2)+4}" fill="#ffc75c">2</text>
 ${seq(5).map(i=>'<text text-anchor="middle" x="'+xx(i)+'" y="137">'+i+'</text>').join('')}</g>
 <polyline points="${points(s.tide.map((v,i)=>[i,v]))}" stroke="#6ee7db" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
 ${s.tide.map((v,i)=>'<circle cx="'+xx(i)+'" cy="'+yy(v)+'" r="'+(i?5:3)+'" stroke="#d2fff2" fill="#178d97"/>').join('')}
 ${flip?'<polyline points="'+points(flip)+'" stroke="#ffb954" stroke-width="3" fill="none"/><circle cx="'+xx(4)+'" cy="'+yy(4-end)+'" r="5" fill="#ffd46a"/>':''}</svg>`;
}
function tideStatus(s){
 const end=s.tide.at(-1);
 if(!reflection(s.tide))return end===2?'最后才碰到 2，没有后段可翻。':'这条轨迹没碰到 2。';
 return s.folded?'原终点 '+value(end)+'，翻折后 '+value(4-end)+'。'+(end===2?'两个终点重合。':'两条轨迹都碰过 2。'):'这条轨迹碰过 2，终点是 '+value(end)+'。';
}
reg(['5-26'],'沿警戒线翻折潮位',()=>({tide:[0,1,3,1.5,0],folded:false}),s=>{
 const inputs=seq(4).map(j=>'<input type="range" min="-1" max="5" step="0.5" value="'+s.tide[j+1]+'" aria-label="时刻 '+(j+1)+' 的潮位" data-wp-tide="'+(j+1)+'" style="left:'+((xx(j+1)-20)/2.6)+'%">').join('');
 return {body:head('上下拖动潮位点','警戒线 2')+'<div class="wpPlot"><div class="wpWater">'+water(s)+'</div>'+inputs+'</div><div class="gameStatus wpRead" role="status">'+tideStatus(s)+'</div>',
  undo:false,tools:btn('fold',s.folded?'收起倒影':'从首次触线处翻折','wpFold',reflection(s.tide)?'':'disabled')};
},s=>{s.folded=!s.folded});

if(typeof module!=='undefined'&&module.exports)module.exports={hands,countsByPattern,thirdLight,gaps,branches,shellBalance,emptyCount,reflection};
})();
