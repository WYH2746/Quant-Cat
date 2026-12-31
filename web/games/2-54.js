(()=>{
'use strict';
const {range,sum,clamp,fmt,btn,top,status,svg,specs,add,mount,setWindow,verdict,drop}=window.CatGames.parts["workshop-logic"];
function ice(n,layers){
 const cubes=[];
 for(let layer=n;layer>0;layer--){
  if(!layers.includes(layer))continue;
  const y0=10+10*(layer-1);
  for(let y=0;y<layer;y++)for(let x=0;x<layer;x++){
   cubes.push('<g transform="translate('+(60+9*(x-y))+' '+(y0+5*(x+y))+')"><path d="M-9 0L0 5L9 0V10L0 15L-9 10Z" fill="#427eae"/><path d="M-9 0L0 5V15L-9 10Z" fill="#74ccdf"/><path d="M-9 0L0 -5L9 0L0 5Z" fill="'+(layer===n?'#ffe3a0':'#ceedff')+'"/></g>');
  }
 }
 return svg(120,130,'<g stroke="#163e61" stroke-width=".8">'+cubes.join('')+'</g>','wlIce');
}
const startIndex=Object.keys(specs).length;
add('2-54','逐层盘点冰库',()=>({n:4,layers:[1,2,3,4]}),s=>{
 const squares=s.layers.map(i=>i**2),n=s.n,has=s.layers.includes(n);
 const total=sum(squares);
 return [top('点层号装卸冰块','共 '+total+' 块')+
  '<div class="wlStack">'+ice(6,s.layers)+'<div>'+range(6).map(i=>btn('layer:'+(i+1),'第 '+(i+1)+' 层　'+((i+1)**2)+' 块',s.layers.includes(i+1))).join('')+'</div></div>',
  '第 '+n+' 层'+(has?'放入':'取出')+'了 '+n+' × '+n+' ＝ '+n*n+' 块。'];
},(s,_,n)=>{
 s.n=n;
 if(s.layers.includes(n))s.layers=s.layers.filter(v=>v!==n);else s.layers.push(n);
});
 for(const [id,{title}] of Object.entries(specs).slice(startIndex))window.CatGames.register(id,title,mount);
})();
