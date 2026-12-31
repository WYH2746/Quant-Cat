(()=>{
'use strict';
const {round,num,range,mint,gold,ice,pink,grid,ink,tip,win,line,rect,label,path,cat,button,reset,undo,controls,picture,registry,add,play}=window.CatGames.parts["workshop-math"];
function snow(times){
 const speed=t=>12/(2+t);
 let lower=0,upper=0;
 for(let i=1;i<times.length;i++){
  const dt=times[i]-times[i-1];
  lower+=speed(times[i])*dt;upper+=speed(times[i-1])*dt;
 }
 return [Math.floor(lower*1000)/1000,Math.ceil(upper*1000)/1000];
}
const startIndex=Object.keys(registry).length;
add([8],'分段估计扫雪车的路程',()=>({cuts:[0,2],past:[]}), (s,n,kit)=>{
 const [lo,hi]=snow(s.cuts),scale=t=>25+126*t,Y=t=>126-14*12/(2+t);
 let svg='',areas='';
 for(let i=1;i<s.cuts.length;i++){
  const a=s.cuts[i-1],b=s.cuts[i],x=scale(a),w=scale(b)-x;
  svg+=rect(x,Y(a),w,126-Y(a),'#e8aa506b')+rect(x,Y(b),w,126-Y(b),'#38d9c56b')+line(x,Y(a),x,126,grid);
  if(w>=44&&s.cuts.length>2)areas+=`<button type="button" class="wmSplit" data-wm="split${i}" style="left:${x/3}%;width:${w/3}%" aria-label="平分第 ${i} 段">＋</button>`;
 }
 svg+=path(range(61).map(i=>[scale(i/30),Y(i/30)]),gold)+cat(kit,40,43,29)+
  label(12,47,'6')+label(287,88,'3')+label(25,144,'0')+label(151,144,'1')+label(260,144,'2 小时')+label(276,19,'千米/小时',ice,'end');
 return {body:picture(svg,150)+areas,note:win(num(lo))+' ＜ 路程 ＜ '+tip(num(hi))+' 千米',
  buttons:controls(undo(s.past.length),button('all',s.cuts.length===2?'平分时段':'每段平分',{off:s.cuts.length>32,main:true}),reset())};
},(s,key)=>{
 if(key==='undo'){if(s.past.length)s.cuts=s.past.pop();return}
 const cut=+key.slice(5),old=s.cuts,all=key==='all';
 s.past.push(old);
 s.cuts=old.flatMap((x,i)=>i&&(all||cut===i)?[(old[i-1]+x)/2,x]:[x]);
});
 for(const game of registry.slice(startIndex))window.CatGames.register('3-'+game.n,game.name,(root,q,kit)=>play(root,q,kit,game));
})();
