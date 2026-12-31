(()=>{
'use strict';
const range=n=>Array.from({length:n},(_,i)=>i);
const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){
 const b=a.slice();
 for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
 return b;
}
const sum=a=>a.reduce((x,y)=>x+y,0);
const gcd=(a,b)=>b?gcd(b,a%b):a;
function frac(a,b){
 const d=gcd(Math.abs(a),b);
 return d===b?String(a/b):a/d+'/'+b/d;
}
const fmt=n=>+n.toFixed(2);
const toggle=(a,i)=>a.includes(i)?a.filter(j=>j!==i):a.concat(i);
function combos(n,k,min=0){
 if(k===0)return [[]];
 return range(n-k+1-min).flatMap(j=>combos(n,k-1,j+min+1).map(xs=>[min+j,...xs]));
}
function paint(tokens,from,to){
 if(from===to||tokens[from]==null||tokens[to]==null)return null;
 return tokens.map((v,i)=>i===from?tokens[to]:v);
}
function route(shifts,mode){
 const track=[mode==='tide'?2:0];
 for(const step of shifts)track.push(track.at(-1)+step);
 const hit=track.findIndex(y=>mode==='tide'?y===0:y<0);
 const reflected=hit<0?[]:track.map((v,i)=>
  mode==='tide'?(i<hit?-v:v):mode==='ice'?(i>hit?-2-v:v):(i<=hit?-v:v+2));
 return {track,hit,reflected};
}
function trials(start,max,p,d,repeat=1000,rng=Math.random){
 let high=0,steps=0;
 for(let i=0;i<repeat;i++){
  let x=start;
  while(x>0&&x<max){x+=rng()<p/d?1:-1;steps++}
  high+=Number(x===max);
 }
 return {high,mean:fmt(steps/repeat)};
}
const colors=['#ff8d72','#80d2ff','#fbc465','#8eecce','#c3abf1','#f78eca'];
const svg=(body,box)=>'<svg viewBox="0 0 '+box+'" aria-hidden="true">'+body+'</svg>';
const boat=svg('<path fill="#e78856" d="M2 22H38L32 30H9Z"/><path fill="#fff8c8" d="M18 1V20H2Z"/><path fill="#65cbda" d="M21 6V20H35Z"/><path fill="#ffda86" d="M18 1h2v22h-2z"/>','40 32');
const btn=(action,title,opts='')=>'<button type="button" data-pp-act="'+action+'" '+opts+'>'+title+'</button>';
const go=(act,label,disabled=false)=>btn(act,label,'class="gameGo"'+(disabled?' disabled':''));
const quiet=(act,label,disabled=false)=>btn(act,label,'class="gameQuiet"'+(disabled?' disabled':''));
const row=(...els)=>'<div class="gameActions">'+els.join('')+'</div>';
const grid=(n,items)=>'<div class="ppGrid" style="--pp-cols:'+n+'">'+items.join('')+'</div>';
const status=s=>'<div class="gameStatus" role="status">'+s+'</div>';
const undo=(n,text='撤销')=>quiet('undo',text,!n);
const again=(text='重来')=>quiet('reset',text);
const pressed=v=>'aria-pressed="'+Boolean(v)+'"';
const disabled=v=>v?' disabled':'';
function add(ids,title,init){
 for(const id of ids)window.CatGames.register(id,typeof title==='function'?title(id):title,(root,q,kit)=>{
  root.classList.add('ppGame');
  const game=init(id,kit,root);
  function update(){
   const active=document.activeElement,focused=root.contains(active)&&active.dataset.ppAct;
   root.innerHTML=game.view();
   if(focused)root.querySelector('[data-pp-act="'+focused+'"]:enabled')?.focus({preventScroll:true});
  }
  root.addEventListener('click',e=>{
   const b=e.target.closest('[data-pp-act]');
   if(!b||b.disabled||!root.contains(b))return;
   game.act(b.dataset.ppAct);update();
  });
  game.bind?.(update);
  update();
  return game.dispose;
 });
}
function circle(deg,r=75){
 const rad=deg*Math.PI/180;
 return [100+r*Math.sin(rad),100-r*Math.cos(rad)];
}
window.CatGames.parts["prob-play"]={range,pick,shuffle,sum,gcd,frac,fmt,toggle,combos,paint,route,trials,colors,svg,boat,btn,go,quiet,row,grid,status,undo,again,pressed,disabled,add,circle};
})();
