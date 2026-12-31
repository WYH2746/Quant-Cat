(()=>{
'use strict';
const {range,fmt,colors,svg,btn,go,quiet,row,status,disabled,add,circle}=window.CatGames.parts["prob-play"];
function mirrorCrabs(xs){return xs.map(x=>100-x)}
add(['4-96'],'小蟹翻木板',(_,kit,root)=>{
 let xs=[13,37,54,78],flipped=false;
 const crab=svg('<g fill="currentColor" stroke="#172844" stroke-width="1.6"><path d="M10 17L4 10L2 3L8 7L12 3L13 11L10 12L17 16ZM30 17L36 10L38 3L32 7L28 3L27 11L30 12L23 16Z"/><path d="M15 16L2 20L13 21L5 27L17 23M25 16L38 20L27 21L35 27L23 23"/><ellipse cx="20" cy="18" rx="11" ry="8"/><g fill="#fff"><circle cx="16" cy="11" r="4"/><circle cx="24" cy="11" r="4"/></g><path d="M16 10v3m8-3v3M17 18q3 4 6 0" fill="none"/></g>','40 30');
 const position=x=>fmt(x/100);
 const names=['红','蓝','黄','绿','紫'];
 function readout(){
  return '最左 '+position(Math.min(...xs))+'，最右 '+position(Math.max(...xs))+'。';
 }
 function lane(x,i){
  return '<label data-pp-lane="'+i+'" style="--crab:'+colors[i]+'"><input aria-label="'+names[i]+'蟹的位置" type="range" min="0" max="100" value="'+x+'" aria-valuetext="'+position(x)+'"><span style="left:'+x+'%">'+crab+'</span></label>';
 }
 return {
  view(){
   return '<div class="ppPier">'+xs.map(lane).join('')+'<div class="ppPierScale"><b>0</b><b>1</b></div></div>'+
    status(readout())+
    row(quiet('n','换成 '+(xs.length===5?2:xs.length+1)+' 只'),go('flip',flipped?'翻回来':'翻转木板'));
  },
  act(a){
   if(a==='flip'){xs=mirrorCrabs(xs);flipped=!flipped}
   else if(a==='n'){xs=range(xs.length===5?2:xs.length+1).map(()=>Math.floor(Math.random()*101));flipped=false}
  },
  bind(){
   root.oninput=e=>{
    const slider=e.target,i=Number(slider.parentElement.dataset.ppLane);
    xs[i]=+slider.value;slider.setAttribute('aria-valuetext',position(xs[i]));
    slider.nextElementSibling.style.left=xs[i]+'%';
    root.querySelector('.gameStatus').textContent=readout();
   };
  }
 };
});
})();
