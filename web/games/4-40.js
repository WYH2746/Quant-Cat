(()=>{
'use strict';
const {range,shuffle,colors,svg,btn,go,quiet,row,status,undo,again,pressed,disabled,add}=window.CatGames.parts["prob-play"];
function ropeState(pairs){
 const parts=[0,0,1,1,2,2],used=new Set();
 let loops=0;
 for(const [a,b] of pairs){
  if(a===b||used.has(a)||used.has(b)||!Number.isInteger(a)||!Number.isInteger(b)||Math.min(a,b)<0||Math.max(a,b)>5)return null;
  used.add(a);used.add(b);
  const before=parts[b];
  if(parts[a]===before)loops++;
  else for(const i of range(6))if(parts[i]===before)parts[i]=parts[a];
 }
 return {used,loops};
}
add(['4-40'],'打绳结',()=>{
 let pairs=[],selected=null;
 const point=i=>[i%2?246:34,28+Math.floor(i/2)*53];
 return {
  view(){
   const {used,loops}=ropeState(pairs);
   const ropes=range(3).map(i=>'<path d="M34 '+point(i*2)[1]+'q106 22 212 0" stroke="'+colors[i]+'" stroke-width="6" fill="none"/>').join('');
   const knots=pairs.map(([a,b],i)=>{
    const [x,y]=point(a),[u,v]=point(b);
    const cx=x===u?(x===34?79:201):140,cy=y===v?y-34:(y+v)/2;
    return '<path d="M'+x+' '+y+' Q'+cx+' '+cy+' '+u+' '+v+'" stroke="#ffeec4" stroke-dasharray="6 3" fill="none" stroke-width="3"/>';
   }).join('');
   return '<div class="ppRopes">'+svg(ropes+knots,'280 162')+range(6).map(i=>btn(i,'ABCDEF'[i],'style="left:'+point(i)[0]/2.8+'%;top:'+point(i)[1]/1.62+'%;--rope:'+colors[i>>1]+'" '+pressed(selected===i)+disabled(used.has(i)))).join('')+'</div>'+
    status((pairs.length?'已打 '+pairs.length+' 个结，围成 '+loops+' 个环。':'点两个绳头，把它们系在一起。'))+
    row(undo(pairs.length||selected!==null),go('random','随机打结',pairs.length===3),again());
  },
  act(a){
   if(a==='undo'){if(selected!==null)selected=null;else pairs.pop()}
   else if(a==='reset'){pairs=[];selected=null}
   else if(a==='random'){
    const {used}=ropeState(pairs),pool=shuffle(range(6).filter(i=>!used.has(i)&&i!==selected));
    pairs.push([selected??pool.pop(),pool.pop()]);selected=null;
   }else if(selected===null)selected=+a;
   else {if(selected!==+a)pairs.push([selected,+a]);selected=null}
  }
 };
});
})();
