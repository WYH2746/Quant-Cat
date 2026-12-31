(()=>{
'use strict';
const {range,colors,svg,btn,quiet,row,disabled,add,circle}=window.CatGames.parts["prob-play"];
function slices(a,b){
 const pieces=[Math.min(a,b),Math.abs(a-b),100-Math.max(a,b)];
 return {pieces,valid:Math.max(...pieces)<50};
}
add(['4-35','4-36'],'移动两个位置',(id,kit,root)=>{
 const rope=id==='4-36',max=rope?100:30;
 let a=rope?20:5,b=rope?65:21;
 function diagram(){
  if(!rope){
   const meet=Math.abs(a-b)<=10;
   const band='<path d="M0 80L80 0H240V160L160 240H0Z" fill="#328b87"/>';
   return svg('<path fill="#704456" d="M0 0H240V240H0z"/>'+band+
    '<path d="M0 80L80 0M240 160L160 240" stroke="#99e3c0" stroke-width="3"/>'+
    '<path d="M0 '+(240-b*8)+'H'+a*8+'V240" fill="none" stroke="#fbd785" stroke-width="2" stroke-dasharray="5"/>'+
    '<g font-size="20" font-weight="bold" fill="#fff"><text x="6" y="21">小白 ↑</text><text x="166" y="232">阿橘 →</text></g>'+
    '<circle r="8" fill="#ffdb8d" stroke="#183258" stroke-width="3" cx="'+a*8+'" cy="'+(240-b*8)+'"/>','240 240')+
    '<b>'+(meet?'碰面了，先到的等了 '+Math.abs(a-b)+' 分钟。':'错过了，两猫相差 '+Math.abs(a-b)+' 分钟。')+'</b>';
  }
  const {pieces,valid}=slices(a,b),base=Math.max(...pieces),i=pieces.indexOf(base),left=pieces[(i+1)%3],right=pieces[(i+2)%3];
  const side=(j,x,y,u,v)=>'<path stroke="'+colors[j]+'" d="M'+x+' '+y+' L'+u+' '+v+'" stroke-width="5" stroke-linecap="round"/>';
  const span=184/base,start=28;
  let lines=side(i,start,91,start+184,91);
  if(valid){
   const x=(left*left+base*base-right*right)/(2*base),y=Math.sqrt(Math.max(0,left*left-x*x));
   const scale=Math.min(span,78/y),lo=120-base*scale/2,hi=240-lo;
   lines=side(i,lo,91,hi,91)+side((i+1)%3,lo,91,lo+x*scale,91-y*scale)+side((i+2)%3,hi,91,lo+x*scale,91-y*scale);
  }else lines+=side((i+1)%3,start,75,start+left*span,75)+side((i+2)%3,start+184,75,start+184-right*span,75);
  let x=10;
  const rod=pieces.map((v,j)=>{const from=x;x+=2.2*v;return side(j,from,121,x,121)+'<text x="'+((from+x)/2)+'" y="143" font-size="14" text-anchor="middle" fill="'+colors[j]+'">'+(v>=9?v:'')+'</text>'}).join('');
  const cuts=[a,b].map(n=>'<circle cx="'+(10+2.2*n)+'" cy="121" r="6" stroke="#14304e" stroke-width="2" fill="#fff2bc"/>').join('');
  return svg(lines+rod+cuts,'240 148')+'<b>三段长 '+pieces.join('、')+'。'+(valid?'可以合拢。':base===50?'只能拉成直线。':'最长的一段太长了。')+'</b>';
 }
 const field=(key,name,v)=>'<label><span>'+name+'</span><input data-pp-cut="'+key+'" aria-label="'+name+'" type="range" min="0" max="'+max+'" value="'+v+'"><output>'+format(v)+'</output></label>';
 function format(v){return rope?v:'12:'+String(v).padStart(2,'0')}
 return {
  view(){
   return '<div class="ppGeo'+(rope?' ppCord':'')+'">'+diagram()+'</div><div class="ppSliders">'+field('a',rope?'第一刀':'阿橘',a)+field('b',rope?'第二刀':'小白',b)+'</div>'+
    row(quiet('fresh',rope?'换两个切点':'换个到达时间'));
  },
  act(){a=Math.floor(Math.random()*(max+1));b=Math.floor(Math.random()*(max+1))},
  bind(){
   const draw=()=>{
    const box=document.createElement('div');box.innerHTML=diagram();
    root.querySelector('.ppGeo svg').replaceChildren(...box.querySelector('svg').childNodes);
    root.querySelector('.ppGeo b').textContent=box.querySelector('b').textContent;
   };
   root.oninput=e=>{
    if(e.target.dataset.ppCut==='a')a=Number(e.target.value);else b=Number(e.target.value);
    e.target.nextElementSibling.textContent=format(+e.target.value);
    draw();
   };
   let held=null;
   function move(e){
    const svg=root.querySelector('.ppGeo svg'),r=svg.getBoundingClientRect();
    const x=(e.clientX-r.left)*240/r.width,y=(e.clientY-r.top)*(rope?148:240)/r.height;
    const value=v=>Math.min(max,Math.max(0,Math.round(v)));
    if(rope){
     const pos=value((x-10)/2.2);
     if(!held){
      if(y<95)return;
      const delta=Math.abs(pos-a)-Math.abs(pos-b);
      held=delta===0?(pos<a?'a':'b'):delta<0?'a':'b';
     }
     if(held==='a')a=pos;else b=pos;
    }else{
     held='both';a=value(x/8);b=value(30-y/8);
    }
    for(const input of root.querySelectorAll('[data-pp-cut]')){
     input.value=input.dataset.ppCut==='a'?a:b;
     input.nextElementSibling.textContent=format(+input.value);
    }
    draw();kit.explore();
   }
   root.onpointerdown=e=>{
    const board=e.target.closest('.ppGeo svg');
    if(!board||e.button!==0)return;
    board.setPointerCapture(e.pointerId);move(e);
   };
   root.onpointermove=e=>{if(held&&e.target.closest('.ppGeo svg')?.hasPointerCapture(e.pointerId))move(e)};
   root.onpointerup=root.onpointercancel=()=>{held=null};
  }
 };
});
})();
