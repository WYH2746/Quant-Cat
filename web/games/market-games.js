(()=>{
'use strict';
const pick=(a,rng=Math.random)=>a[Math.floor(rng()*a.length)];
const range=n=>Array.from({length:n},(_,i)=>i);
function shuffled(items,rng=Math.random){
 const a=items.slice();
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(rng()*(i+1));
  [a[i],a[j]]=[a[j],a[i]];
 }
 return a;
}
function trialRatio(value,denominator){
 // Display the exact mean when rounding to three decimals hides the quiz's fraction.
 if(Math.abs(value-Number(value.toFixed(3)))<1e-10)return String(Number(value.toFixed(3)));
 let n=Math.round(value*denominator),x=Math.abs(n),y=denominator;
 while(y){const z=x%y;x=y;y=z}
 return n/x+'/'+denominator/x;
}
const svg=(content,box='0 0 64 52')=>'<svg class="mkArt" aria-hidden="true" viewBox="'+box+'" xmlns="http://www.w3.org/2000/svg">'+content+'</svg>';
const path=(d,color,extra='')=>'<path d="'+d+'" fill="'+color+'" '+extra+'/>';
const coin=svg('<ellipse cx="32" cy="44" rx="20" ry="4" fill="#0b1b31"/><circle fill="#a15c33" cx="32" cy="25" r="21"/><circle fill="#ffd362" cx="32" cy="22" r="20"/><circle fill="#ea932c" cx="32" cy="22" r="15" stroke="#ffef9f" stroke-width="2"/>'+path('M31 9l4 8 9 2-7 6 2 9-8-4-8 4 2-9-7-6 9-2z','#ffe77b')+path('M9 8h5V3h3v5h5v3h-5v5h-3v-5H9z','#fffad3'));
const fish=svg('<ellipse cx="31" cy="42" rx="28" ry="3" fill="#0a1b34"/>'+path('M36 17Q28 4 16 9L20 19M43 26L59 13Q64 26 59 38L43 29','#ff9e69')+path('M3 26Q16 5 40 17L51 26Q31 51 3 26','#49c8ce')+path('M3 26Q18 32 49 27Q31 48 3 26','#fff1c2')+path('M23 25Q39 22 39 27L28 34','#f29058')+'<circle cx="16" cy="24" r="4" fill="#102444"/><circle cx="15" cy="23" r="1.5" fill="white"/>'+path('M26 15l3 5m5-4 3 4','none','stroke="#a0ffeb" stroke-width="3"'));
const nigiri=hot=>svg('<ellipse cx="32" cy="38" rx="30" ry="10" fill="#37678a"/><ellipse cx="32" cy="35" rx="30" ry="10" fill="#87d9dc"/><rect x="10" y="16" width="44" height="24" rx="10" fill="#ffebc8"/>'+path('M7 21Q7 8 18 8H44Q55 8 57 19L55 26Q30 20 7 27Z',hot?'#8ac948':'#fc825a')+path('M21 8L15 23M33 8L27 22M45 8L39 22','none','stroke="'+(hot?'#c3fb57':'#ffd3a3')+'" stroke-width="4"')+(hot?path('M31 7Q26 -1 38 0L43 8','#bdff5b'):''));
const btn=(id,text,style='',disabled=false,label='')=>'<button type="button" data-mk="'+id+'" class="'+style+'"'+(disabled?' disabled':'')+(label?' aria-label="'+label+'"':'')+'>'+text+'</button>';
const action=(...list)=>'<div class="gameActions">'+list.join('')+'</div>';
const status=s=>'<div class="gameStatus mkState" role="status">'+s+'</div>';
const info=s=>'<div class="mkInfo">'+s+'</div>';
const reset=()=>btn('reset','再来一局','gameGo');
const sample=n=>btn('batch','模拟 '+n+' 局','gameQuiet');
const score=(n,total,label='平均')=>n?info('实玩 '+n+' 局 · '+label+' '+fmt(total/n)+' 币'):'';
function fmt(x){return Number(x.toFixed(3))}
const numOptions=(id,label,values,chosen)=>'<label class="mkSelect">'+label+'<select data-mk="'+id+'" aria-label="'+label+'">'+values.map(([v,s])=>'<option value="'+v+'"'+(v===chosen?' selected':'')+'>'+s+'</option>').join('')+'</select></label>';
function add(keys,title,make){
 for(const key of keys)window.CatGames.register(key,typeof title==='function'?title(key):title,(root,q,kit)=>{
  const game=make(key,kit);
  const box=document.createElement('div');
  box.className='mkPlay';
  root.append(box);
  function paint(id){
   const focused=box.contains(document.activeElement);
   box.innerHTML=game.html();
   if(focused){
    if(id==='probe')id='lampField';
    const next=box.querySelector('[data-mk="'+id+'"]:not(:disabled)')||box.querySelector('button.gameGo:not(:disabled),button:not(:disabled)');
    next?.focus({preventScroll:true});
   }
  }
  const act=(id,val)=>{game.act(id,val);paint(id)};
  box.onclick=e=>{
   const b=e.target.closest('button[data-mk]');
   if(b&&!b.disabled)act(b.dataset.mk,b.dataset.mk==='probe'?box.querySelector('input').value:null);
  };
  box.onkeydown=e=>{
   if(e.key==='Enter'&&e.target.matches('input')){
    e.preventDefault();
    box.querySelector('[data-mk="probe"]').click();
   }
  };
  box.onchange=e=>{if(e.target.matches('select[data-mk]'))act(e.target.dataset.mk,e.target.value)};
  paint();
 });
}
window.CatGames.parts["market-games"]={pick,range,shuffled,trialRatio,svg,path,coin,fish,nigiri,btn,action,status,info,reset,sample,score,fmt,numOptions,add};
})();
