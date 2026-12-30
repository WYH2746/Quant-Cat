// With equal speeds, a bounce preserves the order of the four crabs.
// Sort the four straight paths at each instant, even after they leave the pier.
(()=>{
'use strict';
function positions(starts,t){
 const rank=starts.map(({x,d},i)=>({x,d,i})).sort((a,b)=>a.x-b.x||a.d-b.d);
 const paths=starts.map(({x,d})=>({x:x+d*t,d})).sort((a,b)=>a.x-b.x||a.d-b.d);
 return paths.map(({x,d},j)=>({id:rank[j].i,x,d,off:x<=0||x>=8}));
}
const finish=starts=>Math.max(...starts.map(({x,d})=>d<0?x:8-x));
const random=()=>Array.from({length:4},()=>({x:8*Math.random(),d:Math.random()<.5?-1:1}));
if(typeof module!=='undefined'&&module.exports){module.exports={positions,finish};return}
const shells=['#ff866c','#ffcf54','#8beda4','#f7a1cf'];
function crab(i){
 return `<svg viewBox="0 0 40 30" aria-hidden="true">
 <g fill="${shells[i]}" stroke="#192643" stroke-width="1.7" stroke-linejoin="round">
 <path d="M11 15L3 13L1 8L3 4L6 9L9 5L10 10L8 12L14 13Z M29 15L37 13L39 8L37 4L34 9L31 5L30 10L32 12L26 13Z"/>
 <path d="M13 17H5L2 22L11 21L5 24L6 28L13 23L10 28L16 26V17M27 17H35L38 22L29 21L35 24L34 28L27 23L30 28L24 26V17"/>
 <path d="M9 19Q7 10 15 9H25Q33 10 31 19Q30 25 20 25Q10 25 9 19Z"/>
 <g fill="#fffcea"><circle cx="15" cy="8" r="4.4"/><circle cx="25" cy="8" r="4.4"/></g>
 <path d="M17 16Q20 20 23 16" fill="none"/></g>
 <g fill="#192643"><circle cx="16.5" cy="8" r="1.8"/><circle cx="26.5" cy="8" r="1.8"/></g>
 <path stroke="#f46261" stroke-width="2.5" d="M12 15h3m10 0h3"/></svg>`;
}
function play(root,q,kit){
 root.classList.add('pierGame');
 root.innerHTML=`<div class="pierBay">
 <div class="pierSky" aria-hidden="true"><i></i><b></b></div>
 <div class="pierTop"><span>点小蟹掉头，拖动换位</span><output></output></div>
 <div class="pierRail">
 <div class="pierWood">${Array.from({length:9},(_,i)=>'<span style="left:'+i*12.5+'%">'+i+'</span>').join('')}</div>
 ${shells.map((c,i)=>'<button type="button" data-crab="'+i+'" style="--crab:'+c+'">'+crab(i)+'<span></span></button>').join('')}
 </div></div>
 <div class="pierSeek"><input type="range" aria-label="回看小蟹的位置" min="0" step="any" value="0"></div>
 <div class="gameActions">
 <button type="button" class="gameQuiet" data-rewind>回起点</button>
 <button type="button" class="gameGo" data-run>出发</button>
 <button type="button" class="gameQuiet" data-shuffle>换一组</button>
 </div>
 <div class="pierMean"><button type="button" data-sample>随机跑 1,000 次</button><output role="status"></output></div>`;
 const get=s=>root.querySelector(s),buttons=[...root.querySelectorAll('[data-crab]')];
 const rail=get('.pierRail'),label=get('.pierTop span'),clock=get('.pierTop output'),run=get('[data-run]'),bar=get('input'),reset=get('[data-rewind]');
 const colors=['红','黄','绿','粉'];
 let starts=[{x:1,d:1},{x:3,d:-1},{x:4.5,d:1},{x:6.5,d:-1}],t=0,frame=0,drag=null,total=0,samples=0;
 const fmt=x=>Number(x.toFixed(2));
 function pause(){cancelAnimationFrame(frame);frame=0}
 function render(){
  const end=finish(starts),ended=t>=end,editing=!frame&&!t;
  const view=positions(starts,t),visible=view.filter(c=>!c.off);
  const width=rail.clientWidth;
  const str=editing?'点小蟹掉头，拖动换位':ended?'全部离桥':'桥上还有 '+visible.length+' 只';
  if(label.textContent!==str)label.textContent=str;
  clock.textContent=(t===end?fmt(t):Math.floor(t*100)/100).toFixed(2)+' 秒';
  run.textContent=frame?'暂停':t===0?'出发':ended?'再跑一次':'继续';
  reset.disabled=editing;
  bar.max=end;bar.value=t;
  bar.setAttribute('aria-valuetext',fmt(t)+' 秒');
  // Stack only near a collision, keeping each crab at its exact horizontal position.
  const levels=[];
  for(const {x,d,off,id} of view){
   const btn=buttons[id];
   btn.hidden=off;
   if(off)continue;
   let level=0;
   for(const other of levels)level=Math.max(level,other.level+1-Math.max(0,Math.abs(x-other.x)*width/8-27)/14);
   levels.push({x,level});
   btn.style.left=x*12.5+'%';
   btn.style.bottom=(level*35+21)+'px';
   btn.style.setProperty('--lift',level*35+'px');
   btn.dataset.dir=d;
   btn.disabled=!editing;
   btn.lastElementChild.textContent=d<0?'←':'→';
   btn.setAttribute('aria-label',colors[id]+'蟹，在 '+fmt(x)+' 米处，向'+(d<0?'左':'右')+(editing?'。点按掉头，左右键换位':''));
  }
 }
 function setX(i,x){starts[i].x=Math.min(7.9,Math.max(.1,Math.round(x*10)/10));render()}
 buttons.forEach((btn,i)=>{
  btn.addEventListener('pointerdown',e=>{
   if(e.button!==0||btn.disabled||drag)return;
   drag={id:e.pointerId,x:e.clientX,base:starts[i].x,moved:false};
   btn.setPointerCapture(e.pointerId);
  });
  btn.addEventListener('pointermove',e=>{
   if(!drag||e.pointerId!==drag.id||frame||t>0)return;
   const dx=e.clientX-drag.x;
   if(Math.abs(dx)>4)drag.moved=true;
   if(drag.moved){setX(i,drag.base+dx*8/rail.clientWidth);kit.explore()}
  });
  btn.addEventListener('pointerup',e=>{
   if(!drag||e.pointerId!==drag.id)return;
   if(!drag.moved&&!btn.disabled){starts[i].d*=-1;render()}
   drag=null;
  });
  btn.onlostpointercapture=btn.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null};
  btn.onclick=e=>{if(!e.detail&&!btn.disabled){starts[i].d*=-1;render()}};
  btn.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();kit.explore();setX(i,starts[i].x+(e.key==='ArrowLeft'?-.1:.1));
  };
 });
 bar.oninput=()=>{pause();drag=null;t=Number(bar.value);render()};
 reset.onclick=()=>{pause();t=0;render()};
 get('[data-shuffle]').onclick=()=>{pause();drag=null;t=0;starts=random();render()};
 run.onclick=()=>{
  drag=null;
  if(frame){pause();render();return}
  const end=finish(starts);
  if(t>=end)t=0;
  const origin=performance.now()-t*1000;
  function tick(now){
   t=Math.min(end,Math.max(0,(now-origin)/1000));
   frame=t<end?requestAnimationFrame(tick):0;render();
  }
  frame=requestAnimationFrame(tick);render();
 };
 get('[data-sample]').onclick=()=>{
  for(let i=0;i<1000;i++)total+=finish(random());
  samples+=1000;
  get('.pierMean output').textContent=samples.toLocaleString('zh-CN')+' 次平均 '+(total/samples).toFixed(2)+' 秒';
  get('[data-sample]').textContent='再跑 1,000 次';
 };
 const resize=new ResizeObserver(render);resize.observe(rail);
 render();
 return ()=>{pause();resize.disconnect()};
}
window.CatGames.register('4-50','小蟹过栈桥',play);
})();
