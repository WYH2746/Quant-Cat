(()=>{
'use strict';
const {span,sum,label,status,svg,cards}=window.CatGames.parts["logic-play"];
const dialTicks=cards.map(n=>{
 const a=n*Math.PI/6;
 return {n,x:50+Math.sin(a)*38,y:50-Math.cos(a)*38,h:Math.cos((n-6.5)*Math.PI/6)};
});
function sectors(t){
 const parts=[[],[],[]];
 for(const {n,h} of dialTicks)parts[h>.5?2:h<t?0:1].push(n);
 return parts;
}
function clock(root){
 const cuts=[-.84,-.48,0,.4];
 root.innerHTML='<div class="lpPlay"><div class="lpDial"></div><div class="gameActions"><span>上切线</span><input data-lp-cut type="range" min="0" max="3" value="0" step="1" aria-label="移动上切线"></div><div role="status" class="gameStatus"></div></div>';
 const range=root.querySelector('input'),dial=root.querySelector('.lpDial');
 const line=h=>{
  const y=50+h*38,w=Math.sqrt(46**2-(38*h)**2);
  return '<path d="M'+(50-w)+' '+y+'h'+2*w+'" stroke="#ffe8bb" stroke-width="1.2" transform="rotate(15 50 50)"/>';
 };
 function draw(){
  const t=cuts[+range.value],parts=sectors(t),scores=parts.map(sum);
  const labels=dialTicks.map(({n,x,y,h})=>{
   const color=h>.5?'#ffb66e':h<t?'#a6cef9':'#81f2c7';
   return '<circle cx="'+x+'" cy="'+y+'" r="5.8" fill="'+color+'"/><text x="'+x+'" y="'+(y+2.6)+'" text-anchor="middle" font-size="7.3" fill="#162640" font-weight="bold">'+n+'</text>';
  });
  dial.innerHTML=svg('<circle cx="50" cy="50" r="47" fill="#1a3559" stroke="#ffc866" stroke-width="2"/>'+line(.5)+line(t)+labels.join('')+'<circle cx="50" cy="50" r="1.5" fill="#ffeecc"/>')+
    '<div>'+['上','中','下'].map((word,i)=>'<strong>'+word+'　'+scores[i]+'</strong>').join('')+'</div>';
  range.setAttribute('aria-valuetext','上、中、下各为 '+scores.join('、'));
  root.querySelector('.gameStatus').textContent=new Set(scores).size===1?'三块的和相同！中间是 '+parts[1].join('、')+'。':'移动上切线，让三块的和一样大。';
 }
 range.oninput=draw;draw();
}
window.CatGames.register("2-45","切钟面",clock);

})();
