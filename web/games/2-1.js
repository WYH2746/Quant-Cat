(()=>{
'use strict';

function optimal(n,coins){
 if(n===1)return [coins];
 const next=optimal(n-1,coins);
 const offer=Array(n).fill(0);
 const voters=next.map((value,j)=>({value,j})).sort((a,b)=>a.value-b.value);
 offer[0]=coins;
 for(const {value,j} of voters.slice(0,Math.ceil(n/2)-1)){
  offer[0]-=value+1;offer[j+1]=value+1;
 }
 return offer;
}
function votes(shares){
 const next=shares.length===1?[]:optimal(shares.length-1,shares.reduce((a,b)=>a+b,0));
 const yes=shares.map((value,i)=>!i||value>next[i-1]);
 return {next,yes,n:yes.filter(Boolean).length};
}
function coins(root,q,kit){
 const n=q.key==='2-55'?11:5,total=q.key==='2-55'?60:q.key==='2-38'?40:30;
 const seats=n===11?Array.from({length:n},(_,i)=>(i+1)+'号'):'甲乙丙丁戊';
 let skip=0,shares,selected=1,polled=false;
 const get=s=>root.querySelector(s);
 root.classList.add('crewGame');
 root.innerHTML=`<div class="crewHead"></div><div class="crewMates"></div>
 <div class="crewPay">
 <button aria-label="少给一枚" data-less>−</button><input type="range" min="0" step="1"><button aria-label="多给一枚" data-more>＋</button>
 </div><div class="gameStatus" role="status"></div>
 <div class="gameActions"><button class="gameQuiet" data-crew-reset>重来</button><button class="gameGo" data-vote>投票</button><button data-next-captain>换船长</button></div>`;
 const box=get('.crewMates'),slider=get('input');
 function start(){
  shares=Array(n-skip).fill(0);shares[0]=total;polled=false;selected=shares.length>1?1:0;
  box.style.setProperty('--cols',n-skip>5?6:Math.max(3,n-skip));
  box.innerHTML=shares.map((_,i)=>'<button data-crew-mate="'+i+'">'+kit.cat(skip+i)+'<span>'+seats[skip+i]+'</span><strong></strong><b></b></button>').join('');
  for(const btn of box.children)btn.onclick=()=>{
   const i=Number(btn.dataset.crewMate);if(!i)return;
   selected=i;
   if(!polled&&shares[0])pay(shares[i]+1);
   else show();
  };
  show();
 }
 function show(){
  const captain=seats[skip],need=Math.ceil(shares.length/2),r=votes(shares),pass=r.n>=need;
  get('.crewHead').textContent=captain+'当船长，拿 '+shares[0]+' 枚　'+(polled?r.n+' 票，'+(pass?'通过':'未通过'):'需 '+need+' 票');
  shares.forEach((value,i)=>{
   const btn=box.children[i],result=polled?(r.yes[i]?'赞成':'反对'):'';
   btn.disabled=!i;
   btn.setAttribute('aria-pressed',i===selected&&i!==0?'true':'false');
   btn.setAttribute('aria-label',seats[skip+i]+'，'+value+' 枚。'+(result||(!i?'船长':shares[0]?'给一枚':'调整分配')));
   btn.querySelector('strong').textContent=value;
   btn.querySelector('b').textContent=result;
   btn.dataset.ballot=polled?(r.yes[i]?'yes':'no'):'';
  });
  get('.crewPay').hidden=shares.length===1||polled;
  get('[data-next-captain]').hidden=!polled||pass;
  get('[data-next-captain]').textContent=seats[skip+1]+'接手';
  get('[data-vote]').textContent=polled?'改分配':'投票';
  const name=seats[skip+selected],value=shares[selected];
  slider.max=shares[0]+value;slider.value=value;slider.setAttribute('aria-label','给'+name+'的金币数');
  get('[data-less]').disabled=value===0;get('[data-more]').disabled=!shares[0];
  const gain=selected?value-r.next[selected-1]:0;
  const message=!polled?(shares[0]===total?'点一只猫，给它 1 枚。':'给'+name+' '+value+' 枚。'):
   gain>0?name+'这轮比下轮多拿 '+gain+' 枚，赞成。':gain<0?name+'下轮比这轮多拿 '+(-gain)+' 枚，反对。':name+'两轮拿得一样多，所以反对。';
  get('.gameStatus').textContent=shares.length===1?captain+'独得全部金币。':message;
 }
 function pay(value){
  const delta=value-shares[selected];
  if(!selected||polled||value<0||shares[0]<delta)return;
  shares[0]-=delta;shares[selected]=value;show();
 }
 get('[data-less]').onclick=()=>pay(shares[selected]-1);
 get('[data-more]').onclick=()=>pay(shares[selected]+1);
 slider.oninput=()=>pay(+slider.value);
 get('[data-vote]').onclick=()=>{polled=!polled;show()};
 get('[data-next-captain]').onclick=()=>{if(polled&&shares.length>1&&votes(shares).n<Math.ceil(shares.length/2)){skip++;start()}};
 get('[data-crew-reset]').onclick=()=>{skip=0;start()};
 start();
}
window.CatGames.register("2-1","分金币投票",coins);
window.CatGames.register("2-38","分金币投票",coins);
window.CatGames.register("2-55","分金币投票",coins);

})();
