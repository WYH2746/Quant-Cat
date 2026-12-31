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
const pressed=on=>' aria-pressed="'+!!on+'"';
function readout(grams,caption){
 return '<div class="hgDigital"><strong>'+grams+' 克</strong><span>'+caption+'</span></div>';
}
const signature=(s,i)=>bit(s.on,i)*2+bit(s.hot,i);
function possible(s){
 const observed=s.single?signature(s,s.hidden):1;
 return names.map((_,i)=>i).filter(i=>i<(s.single?4:3)&&signature(s,i)===observed);
}
window.CatGames.parts["harbor-games"]={names,bit,list,btn,group,pic,mount,mass,pressed,readout,signature,possible};
})();
