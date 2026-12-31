(()=>{
'use strict';
const {btn,group,mount,mass,readout}=window.CatGames.parts["harbor-games"];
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
window.CatGames.register("2-48","抽样称币",sampling);
window.CatGames.register("2-62","称贝壳",sampling);

})();
