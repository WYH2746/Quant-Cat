(()=>{
'use strict';
const {clamp,round,num,range,mint,gold,ice,pink,grid,ink,tip,win,line,dot,label,path,cat,button,reset,controls,picture,registry,add,play,cool,cx,cy,velocity}=window.CatGames.parts["workshop-math"];
const startIndex=Object.keys(registry).length;
add([17],'拖动时钟，查看温差变化',()=>({t:0}), (s,n,kit)=>{
 const t=s.t,y=cool(t),pts=range(65).map(i=>[cx(i*t/64),cy(i*t/64)]);
 const svg=line(36,25,36,131,ice)+line(36,131,cx(16),131,ice)+label(15,30,'24')+
  line(36,104.6,cx(16),104.6,gold,1.4,'4 4')+label(15,110,'6',gold)+
  range(5).map(i=>line(cx(4*i),131,cx(4*i),135,ice)+label(cx(4*i),151,4*i)).join('')+
  path(pts,mint,2.4)+dot(cx(t),cy(t))+cat(kit,cx(t),cy(t)-3,22)+label(273,21,'温差 / 度',ice,'end');
 return {svg,h:158,note:'过去 '+tip(num(t,2))+' 分钟，温差 '+(Math.abs(y-6)<1e-7?win('6 度'):tip(num(y,2)+' 度')),
  buttons:controls(button('minute','过 1 分钟',{off:t>=16}),button('half','温差减半',{off:t+4*Math.LN2>16,main:true}),reset())};
},(s,k)=>s.t=clamp(s.t+(k==='half'?4*Math.LN2:1),0,16),
 (s,x)=>s.t=clamp(round((x-36)/15,1),0,16),(s,x,y)=>s.t=clamp(round(s.t+(x+y)*.1,1),0,16));

// Draw the velocity vector at the stated point. The grid measures velocity,
// not the position one second later.
 for(const game of registry.slice(startIndex))window.CatGames.register('3-'+game.n,game.name,(root,q,kit)=>play(root,q,kit,game));
})();
