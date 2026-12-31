(()=>{
'use strict';
const {clamp,round,num,range,mint,gold,ice,pink,grid,ink,tip,line,rect,dot,label,path,button,reset,controls,picture,registry,add,play,cool,cx,cy}=window.CatGames.parts["workshop-math"];
function section(r,x){return Math.max(0,4*(r*r-x*x))}
function layers(r,count){
 const dx=2*r/count;
 return range(count).reduce((a,i)=>a+dx*section(r,-r+(i+.5)*dx),0);
}
function sliceAt(s,pos){s.u=clamp(Math.round(pos),-20,20);s.count=0}
const startIndex=Object.keys(registry).length;
add([7,36],'拖动切面，查看截面边长',()=>({u:-16,count:0}), (s,n)=>{
 const pipe=n===36,r=pipe?3:2,t=r*s.u/20,d=Math.sqrt(section(r,t)),v=d/(2*r);
 let svg='';
 if(s.count){
  const dx=2*r/s.count,w=256/s.count;
  for(let j=0;j<s.count;j++){
   const x=-r+(j+.5)*dx,a=section(r,x),h=100*a/(4*r*r);
   svg+=rect(22+w*j,137-h,w-.65,h,j===s.selected?gold:'#48aead');
  }
  svg+=path(range(101).map(j=>[22+256*j/100,137-100*section(r,(j-50)*r/50)/(4*r*r)]),ice,1.5)+
   label(22,155,'−'+r)+label(278,155,r)+label(150,155,pipe?'高度 z':'位置 x')+label(150,21,s.count+' 片的截面积',mint);
  const volume=section(r,-r+(s.selected+.5)*dx)*dx;
  return {svg,h:161,note:'第 '+(s.selected+1)+' 片约 '+tip(num(volume,3))+' 立方米<br>每片取中点，合计约 '+tip(num(layers(r,s.count),2))+' 立方米',
   buttons:controls(button('single','看切面'),button('less','片数减半',{off:s.count===2}),button('more','片数翻倍',{off:s.count===64}))};
 }
 if(!pipe){
  // Oblique projection of four longitudinal edges and the active face.
  const corners=(z,f=Math.sqrt(Math.max(0,1-z*z)))=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>[150+112*z+a*22*f,79+b*47*f+a*13*f]);
  const samples=range(65).map(i=>corners((i-32)/32));
  for(let i=0;i<4;i++)svg+=path(samples.map(pts=>pts[i]),'#5baac6',1.3);
  for(let k=-7;k<=7;k++)svg+=path(corners(k/8),'#68d3f275',1,'#55cbff09',true);
  svg+=path(corners(t/r),gold,2,'#ffca5266',true)+line(38,79,262,79,ice,1,'3 4')+dot(150+112*t/r,79);
 }else{
  // Side view and matching plan view at the selected elevation.
  const half=52*v,y=74-52*t/r;
  svg+=dot(76,74,'#22638a',52,ice)+line(24,74,128,74,ice,1,'3 4')+
   line(76-half,y,76+half,y,gold,4)+dot(76,y)+
   rect(159,74-half,132,half*2,'#5ab9ff65')+rect(225-half,8,half*2,132,'#59ffe464')+
   rect(225-half,74-half,2*half,2*half,'#ffd375ac')+
   label(76,156,'侧面')+label(225,156,'俯视交叠',gold);
 }
 const height=pipe?200:180,x=150+112*t/r;
 svg+=line(38,height-25,262,height-25,ice,2)+dot(x,height-25,gold,7)+label(14,height-20,'−'+r)+label(282,height-20,r);
 const note=(pipe?'z':'x')+' ＝ '+tip(num(t))+' 米，面积 '+tip(num(d*d,3))+' 平方米'+
  '<br>正方形边长 '+num(d)+' 米';
 return {svg,h:height,note,buttons:controls(button('centre','切正中'),button('stack','叠 4 片',{main:true}))};
},(s,key)=>{
 if(key==='centre')sliceAt(s,0);
 else if(key==='single')s.count=0;
 else{
  const p=s.count?(s.selected+.5)/s.count:(s.u+20)/40;
  s.count=key==='stack'?4:key==='more'?Math.min(s.count*2,64):Math.max(2,s.count/2);
  s.selected=clamp(Math.floor(p*s.count),0,s.count-1);
 }
},(s,x,y,n)=>{
 if(s.count)s.selected=clamp(Math.floor((x-22)/256*s.count),0,s.count-1);
 else sliceAt(s,n===36&&y<150?(74-y)/52*20:(x-150)/112*20);
},(s,dx,dy)=>{
 if(s.count)s.selected=clamp(s.selected+dx+dy,0,s.count-1);
 else sliceAt(s,s.u+dx+dy);
});

// The speed decreases, so rectangle areas using the two ends bracket
// distance. Round the outside bounds away from the actual curve.
 for(const game of registry.slice(startIndex))window.CatGames.register('3-'+game.n,game.name,(root,q,kit)=>play(root,q,kit,game));
})();
