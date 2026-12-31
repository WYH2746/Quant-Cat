(()=>{
'use strict';
const {range,gcd,frac,paint,svg,btn,go,quiet,row,status,disabled,add,circle}=window.CatGames.parts["prob-play"];
const inside=(x,start,span)=>(((x-start)%360)+360)%360<=span+1e-8;
const bestCover=(points,span)=>Math.max(...points.map(start=>points.filter(x=>inside(x,start,span)).length));
function netMarkers(points){
 // Move a crowded label radially, keeping its exact point on the rim marked.
 const used=[];
 return points.map(angle=>{
  const actual=circle(angle),radii=[75,54,92,34,14];
  const radius=radii.find(r=>{
   const [x,y]=circle(angle,r);
   return used.every(([a,b])=>Math.hypot(x-a,y-b)>18);
  })??75;
  const pos=circle(angle,radius);
  used.push(pos);
  return {pos,actual,radius};
 });
}
add(['4-5','4-52'],'转网捕鱼',(id,kit,root)=>{
 const flexible=id==='4-52';
 let n=4,span=180,points=[30,88,174,200],start=300,placed=false,drag=false;
 function scene(){
  const from=circle(start,88),to=circle(start+span,88);
  const net='<path d="M100 100L'+from+' A88 88 0 0 1 '+to+'Z" fill="#66e9bc44" stroke="#91ffd4" stroke-width="2"/>';
  return '<circle cx="100" cy="100" r="91" fill="#184968"/><circle cx="100" cy="100" r="75" stroke="#5792b0" stroke-width="2" fill="none"/>'+net+
   '<path d="M100 100L'+from+'" stroke="#ffdc75" stroke-width="4"/>'+
   netMarkers(points).map(({pos:[x,y],actual:[u,v],radius},i)=>{
    const deg=points[i];
    const stem=radius===75?'':'<path d="M'+u+' '+v+'L'+x+' '+y+'" stroke="#f7db8d"/><circle fill="#fff" cx="'+u+'" cy="'+v+'" r="3"/>';
    return stem+'<g transform="translate('+x+' '+y+')"><circle r="9" fill="'+(inside(deg,start,span)?'#92ffd5':'#ffb491')+'" stroke="#163551" stroke-width="2"/><text y="4" text-anchor="middle" font-size="12" fill="#182744">'+(i+1)+'</text></g>';
   }).join('')+
   '<text text-anchor="middle" font-size="17" font-weight="700" x="100" y="107" fill="#ffecae" stroke="#15405b" stroke-width="5" paint-order="stroke">'+points.filter(d=>inside(d,start,span)).length+' / '+n+'</text>';
 }
 function info(){
  if(!placed)return '拖动网，或点浮标对齐网边。';
  const count=points.filter(d=>inside(d,start,span)).length;
  if(count===n)return '一网全收！';
  const best=bestCover(points,span);
  return best<n&&count===best?'这组浮标最多只能罩住 '+best+' 枚。':'还有 '+(n-count)+' 枚在网外。';
 }
 function rotate(value){start=value>=0&&value<360?value:((value%360)+360)%360;placed=true}
 function fresh(){points=range(n).map(()=>Math.random()*360).sort((a,b)=>a-b);start=300;placed=false}
 return {
  view(){
   return (flexible?row(quiet('count',n+' 枚浮标 ↻'),quiet('span',frac(span,360)+' 圈 ↻')):'')+
   '<div class="ppNet" role="slider" tabindex="0" aria-label="顺时针转网" aria-valuemin="0" aria-valuemax="360" aria-valuenow="'+Math.round(start)+'">'+svg(scene(),'200 200')+'</div>'+
   status(info())+row(quiet('prev','↶ 退一枚'),go('random','重新撒标'),quiet('next','进一枚 ↷'));
  },
  act(a){
   if(a==='count')n=n===6?2:n+1;
   if(a==='span')span=span===180?120:span===120?90:180;
   if(a==='prev'||a==='next'){
    const sign=a==='prev'?-1:1;
    const delta=x=>{const d=((x-start)*sign+360)%360;return Math.min(d,360-d)<1e-7?360:d};
    rotate(points.reduce((best,x)=>delta(x)<delta(best)?x:best));
   }else if(a==='span')placed=false;
   else fresh();
  },
  bind(){
   const move=e=>{
    const zone=root.querySelector('.ppNet');
    if(!zone)return;
    const rect=zone.getBoundingClientRect(),x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2;
    if(x*x+y*y<80)return;
    const deg=(Math.atan2(x,-y)*180/Math.PI+360)%360;
    const gap=d=>Math.abs((deg-d+540)%360-180);
    const near=points.reduce((a,b)=>gap(a)<gap(b)?a:b);
    rotate(gap(near)<6?near:deg);
    zone.querySelector('svg').innerHTML=scene();
    zone.setAttribute('aria-valuenow',Math.round(start));
    root.querySelector('.gameStatus').textContent=info();kit.explore();
   };
   root.onpointerdown=e=>{
    const zone=e.target.closest('.ppNet');
    if(zone&&e.button===0){zone.setPointerCapture(e.pointerId);drag=e.pointerId;move(e)}
   };
   root.onpointermove=e=>{if(e.pointerId===drag)move(e)};
   root.onpointerup=root.onpointercancel=()=>{drag=false};
   root.onkeydown=e=>{
    if(!e.target.matches('.ppNet')||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();kit.explore();root.querySelector('[data-pp-act="'+(e.key==='ArrowLeft'?'prev':'next')+'"]').click();
    root.querySelector('.ppNet').focus({preventScroll:true});
   };
  }
 };
});
})();
