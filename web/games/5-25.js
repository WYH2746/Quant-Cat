(()=>{
'use strict';
const {fmt,percent,mint,gold,pink,sketch,line,dot,curve,caption,lab}=window.CatGames.parts["more-dock"];
function passage(root,q,kit){
 const n=q.n,clock=n===25||n===53,low=n===25?3:n===29?1:2,high=n===28?4:n===53?6:n===29?1:3;
 const sliders=n===25?[['a','两侧距离',1,6,3]]:n===53?[['a','上界',1,9,6],['b','下界距离',1,6,2]]:n===28?[['x','起点',-2,4,0,.5]]:[['mu','漂移',-1,1,.5,.25]];
 let trials=0,wins=0,ticks=0,path=[];
 lab(root,kit,sliders,[['one','走一趟'],['many','再跑 1000 趟']],(s,act)=>{
  const a=s.a??high,b=n===25?a:s.b??low,x=s.x??0,p=1/(1+Math.exp(-(s.mu??0)));
  const count=act==='many'?1000:act==='one'?1:0;
  if(!count){trials=wins=ticks=0;path=[x]}
  for(let i=0;i<count;i++){
   let y=x;if(!i)path=[x];
   while(y<a&&y>-b){y+=Math.random()<p ? .5 : -.5;ticks++;if(!i)path.push(y)}
   wins+=+(y===a);trials++;
  }
  const pos=v=>12+(a-v)*88/(a+b);
  const end=path.at(-1),pts=path.map((v,j)=>[39+244*j/Math.max(1,path.length-1),pos(v)]);
  const art=sketch(line(37,12,290,12,mint)+line(37,100,290,100,pink)+caption(18,18,'+'+a,mint)+caption(18,105,'−'+b,pink)+
   line(39,pos(x),287,pos(x),'#8aaeca',1)+curve(pts,gold)+dot(...pts.at(-1),end===a?mint:end===-b?pink:gold,5),115);
  const record=trials?(clock?trials+' 趟平均耗时 '+fmt(ticks*.25/trials):'先到 +'+a+'：'+wins+' / '+trials+' 趟（'+percent(wins/trials)+'）'):'';
  return [art,'用半格随机游走近似。'+(record|| (clock?'每步用时 ¼，碰线就停。':'先碰到上界算成功。'))];
 });
}
window.CatGames.register("5-25","双线报警",passage);
window.CatGames.register("5-28","哪盏灯先亮",passage);
window.CatGames.register("5-29","顺风试航",passage);
window.CatGames.register("5-53","两端停表",passage);

})();
