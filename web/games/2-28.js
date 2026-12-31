(()=>{
'use strict';
const {span,random,label,btn,row,status,grid,svg}=window.CatGames.parts["logic-play"];
const clip=(x,a,b)=>Math.max(a,Math.min(b,x));
function nearest(points){
 let dist=Infinity,pair;
 for(let i=0;i<points.length;i++)for(let j=0;j<i;j++){
  const d=Math.hypot(points[i][0]-points[j][0],points[i][1]-points[j][1]);
  if(d<dist){dist=d;pair=[j,i]}
 }
 return {dist,pair};
}
const lit=(point,center)=>Math.hypot(point[0]-center[0],point[1]-center[1])<=1.43+1e-9;
function square(root,q,kit){
 const search=q.key==='2-47',len=search?10:6;
 // Allow the light to extend past the edge of the deck without clipping it.
 const margin=search?30:12,extent=200+2*margin;
 let points,active=0,pointer=null,lines=false,spot=[1,1],record=0,moved=false;
 const px=x=>12+200*x/len,axis=n=>Array.from({length:n+1},(_,i)=>px(i*len/n));
 const mesh=n=>axis(n).map(x=>'<path stroke="#a6d5ed" stroke-width=".8" opacity=".7" stroke-dasharray="3 3" d="M'+x+' 12v200M12 '+x+'h200"/>').join('');
 const floor=span(10).map(i=>'<path fill="'+(i%2?'#255075':'#204769')+'" d="M12 '+(12+20*i)+'h200v20H12Z"/>').join('');
 root.innerHTML='<div class="lpPlay"><div class="lpDeck" tabindex="0" role="group" '+label(search?'移动探照灯，方向键微调':'五个点，数字键选点，方向键移动')+'></div><div class="gameStatus" role="status"></div>'+row(btn('grid',search?'分成 25 格':'分成 4 格'),btn('reset',search?'换一组':'重新摆','gameQuiet'))+'</div>';
 const panel=root.querySelector('.lpDeck'),grids=root.querySelector('[data-lp-act=grid]'),note=root.querySelector('.gameStatus');
 function reset(){
  if(search){
   // Two points per cell plus one extra. The grid overlay remains optional.
   const cell=random(25);
   points=span(25).flatMap(i=>{
    const slots=span(9),count=i===cell?3:2;
    return span(count).map(()=>{
     const [k]=slots.splice(random(slots.length),1);
     return [i%5*2+.25+.7*(k%3)+.1*Math.random(),Math.floor(i/5)*2+.25+.7*Math.floor(k/3)+.1*Math.random()];
    });
   });
   spot=[1,1];
  }else points=[[1,1],[5,1],[2.5,3],[1,5],[4,4.5]];
  record=0;active=0;moved=false;draw();
 }
 function draw(){
  let art=floor+(lines?mesh(search?5:2):'')+'<rect x="12" y="12" width="200" height="200" fill="none" stroke="#78c3dc" stroke-width="2"/>';
  if(search){
   const cover=points.filter(p=>lit(p,spot)).length;
   if(moved)record=Math.max(record,cover);
   const x=px(spot[0]),y=px(spot[1]);
   art+='<circle cx="'+x+'" cy="'+y+'" r="28.6" fill="#ffe46744" stroke="#ffe467" stroke-width="2"/><path d="M'+(x-5)+' '+y+'h10m-5 -5v10" stroke="#fff6b4" stroke-width="1.5"/>';
   art+=points.map(p=>'<circle cx="'+px(p[0])+'" cy="'+px(p[1])+'" r="3.6" fill="'+(lit(p,spot)?'#fff39e':'#c7e6fa')+'" stroke="#13233f"/>').join('');
   note.textContent=moved?'灯下有 '+cover+' 个标记，最多照到 '+record+' 个。':'拖动探照灯，试着照到 3 个标记。';
  }else{
   const {pair:[a,b],dist}=nearest(points);record=Math.max(dist,record);
   art+='<path d="M'+points[a].map(px).join(' ')+'L'+points[b].map(px).join(' ')+'" stroke="#ffcd6d" stroke-width="3.4"/>';
   art+=points.map(([x,y],i)=>'<circle cx="'+px(x)+'" cy="'+px(y)+'" r="10" fill="'+(i===active?'#ffda7c':'#8ee6dc')+'" stroke="#13233f" stroke-width="1.5"/><text x="'+px(x)+'" y="'+(px(y)+4.5)+'" font-size="13" text-anchor="middle" fill="#12213e">'+(i+1)+'</text>').join('');
   note.textContent='最近两点相距 '+dist.toFixed(2)+' 米。'+(!moved?'拖动五个点试试。':Math.abs(dist*dist-18)<1e-9?'精确值是 3√2 米。':dist<record?'最好 '+record.toFixed(2)+' 米。':'');
  }
  panel.innerHTML=svg(art,[12-margin,12-margin,extent,extent].join(' '));grids.setAttribute('aria-pressed',String(lines));
 }
 const at=e=>{
  const area=panel.getBoundingClientRect();
  return [e.clientX-area.left,e.clientY-area.top].map(x=>clip((extent*x/area.width-margin)*len/200,0,len));
 };
 function move(xy){
  if(search)spot=xy;
  else points[active]=xy.map(v=>Math.round(v*10)/10);
  moved=true;kit.explore();draw();
 }
 panel.onpointerdown=e=>{
  if(pointer!==null||e.button!==0)return;
  const xy=at(e);
  if(!search){
   const gap=points.map(([x,y])=>Math.hypot(x-xy[0],y-xy[1]));
   active=gap.indexOf(Math.min(...gap));
  }
  pointer=e.pointerId;panel.setPointerCapture(pointer);move(xy);
 };
 panel.onpointermove=e=>{if(e.pointerId===pointer)move(at(e))};
 panel.onlostpointercapture=panel.onpointercancel=panel.onpointerup=e=>{if(e.pointerId===pointer)pointer=null};
 panel.onkeydown=e=>{
  if(!search&&/^[1-5]$/.test(e.key)){active=Number(e.key)-1;draw();return}
  const keys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],index=keys.indexOf(e.key);
  if(index<0)return;
  e.preventDefault();
  const p=(search?spot:points[active]).slice(),axis=Math.floor(index/2);
  p[axis]=clip(p[axis]+(index%2?1:-1)*(e.shiftKey?1:.1),0,len);move(p);
 };
 grids.onclick=()=>{lines=!lines;draw()};
 root.querySelector('[data-lp-act=reset]').onclick=reset;reset();
}
window.CatGames.register("2-28","摆放五个点",square);
window.CatGames.register("2-47","移动探照灯",square);

})();
