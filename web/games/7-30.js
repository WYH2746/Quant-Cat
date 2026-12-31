(()=>{
'use strict';
const {range,clamp,fmt,btn,top,status,svg,go,specs,add,mount,setWindow,verdict,drop}=window.CatGames.parts["workshop-logic"];
const inside=([x,y])=>(x-.5)**2+(y-.5)**2<=.25;
function field(points){
 const dots=['',''];
 for(const p of points)dots[Number(inside(p))]+='M'+(p[0]*160).toFixed(1)+' '+(p[1]*160).toFixed(1)+'h.1';
 return svg(160,160,'<circle cx="80" cy="80" r="79.5" stroke="#71d3d6" fill="#154956"/>'+
  dots.map((path,i)=>path?'<path d="'+path+'" stroke="'+(i?'#96ffcf':'#ffc078')+'" stroke-linecap="round" stroke-width="'+(points.length>500?2:4)+'"/>':'').join(''));
}
const startIndex=Object.keys(specs).length;
add('7-30','海图撒点',()=>({points:[],random:false}),s=>{
 const n=s.points.length,k=s.points.filter(inside).length;
 return [top(n?s.random?'均匀随机':'手动试点':'手点海图或随机撒点','圆内 '+k+' / '+n)+
  '<div class="wlMap" data-wl-plane="map">'+field(s.points)+'</div>',
  !n?'':s.random?'π ≈ 4 × '+k+' ÷ '+n+' ＝ '+fmt(4*k/n,4):'手动选的点不代表均匀抽样。',
  btn('spray:100','撒 100 点')+go('spray:2000','撒 2000 点')];
},(s,op,n)=>{
 if(op==='spray'){s.random=true;s.points=range(n).map(()=>[Math.random(),Math.random()])}
});
 for(const [id,{title}] of Object.entries(specs).slice(startIndex))window.CatGames.register(id,title,mount);
})();
